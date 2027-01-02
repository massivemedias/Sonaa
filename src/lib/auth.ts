/* Connexion par lien magique, et reprise de l'action interrompue.

   CONTRAINTE QUI COMMANDE TOUT CE FICHIER : le service d'envoi de courriels
   est limité à deux messages par heure POUR LE PROJET ENTIER, tous
   utilisateurs confondus. Trois conséquences, toutes assumées ici :

   1. On ne redemande jamais une connexion qu'on peut éviter. La session est
      persistée et renouvelée automatiquement (voir supabase.ts).
   2. On ne perd jamais ce que la personne a écrit. Un formulaire rempli puis
      envoyé au néant parce qu'il fallait se connecter coûterait un second
      lien, donc la moitié du quota horaire. L'intention est mise de côté
      avant l'envoi et rejouée au retour.
   3. Quand la limite est atteinte, on le dit franchement, avec le délai,
      plutôt que d'afficher « une erreur est survenue » devant quelqu'un qui
      réessaiera aussitôt et aggravera la situation.

   Ce fichier ne connaît rien du fournisseur d'envoi. Passer du SMTP intégré
   à Resend se fait entièrement dans la console Supabase : le quota change,
   le code non. C'est pour cela que la limite n'est écrite nulle part ici en
   dur, on relaie le délai que le serveur renvoie. */

import { t } from '../langue/langue.ts';
import { supabase } from './supabase.ts';

//ms comment : Where the unfinished action is kept in the browser
const CLE_INTENTION = 'sonaa-intention-contribution';

/** Ce qu'on était en train de faire quand la connexion s'est imposée.

    `quand` est posé par `memoriserIntention`, jamais par l'appelant : c'est
    lui qui permet de ne pas rejouer une intention abandonnée. */
//ms comment : What the visitor was doing before signing in
export interface Intention {
  //ms comment : Page to come back to
  readonly route: string;
  //ms comment : Text already typed
  readonly brouillon?: unknown;
  //ms comment : When it happens
  readonly quand?: number;
}

/** Au-delà de ce délai, une intention n'est plus une intention, c'est un
    souvenir. Une heure, comme la durée de vie d'un lien de connexion : passé
    ce point la personne a renoncé, et la ramener quelque part qu'elle a
    quitté il y a deux jours serait une surprise, pas un service. */
//ms comment : After this time the unfinished action is forgotten, in milliseconds
const DUREE_INTENTION = 60 * 60 * 1000;

//ms comment : Keeps what the visitor was doing
export function memoriserIntention(intention: Intention): void {
  try {
    localStorage.setItem(CLE_INTENTION, JSON.stringify({ ...intention, quand: Date.now() }));
  } catch {
    /* Navigation privée, stockage plein : on continue sans reprise. Perdre
       la reprise est regrettable, empêcher la connexion serait pire. */
  }
}

/** Lit l'intention mise de côté et l'efface. Rejouable une seule fois, et
    seulement si elle est encore fraîche. */
//ms comment : Reads the unfinished action once, and erases it
export function reprendreIntention(): Intention | null {
  try {
    const brut = localStorage.getItem(CLE_INTENTION);
    if (!brut) return null;
    localStorage.removeItem(CLE_INTENTION);
    const intention = JSON.parse(brut) as Intention;
    const quand = typeof intention.quand === 'number' ? intention.quand : 0;
    if (quand === 0 || Date.now() - quand > DUREE_INTENTION) return null;
    return intention;
  } catch {
    return null;
  }
}

/** Adresse de retour après le clic sur le lien.

    Toujours #/propositions, jamais la page de départ. La raison est que la
    fiche d'un genre n'existe pas dans l'adresse : elle est un état de la vue
    3D, qui ne survit pas au rechargement provoqué par le retour de
    connexion. Revenir « au même endroit » rendrait donc l'atlas nu, la
    modale fermée et le formulaire perdu. La route des propositions, elle,
    est stable : elle sait relire l'intention mise de côté et rouvrir le
    formulaire tel qu'il était. */
//ms comment : Address where the sign in link comes back
function adresseDeRetour(): string {
  return window.location.origin + window.location.pathname + '#/propositions';
}

//ms comment : Answer to a request to sign in
export type ResultatEnvoi =
  | { ok: true }
  | { ok: false; message: string; limiteAtteinte: boolean };

/** Envoie le lien magique. N'invente pas de compte : `confirm email` étant
    désactivé côté projet, une première connexion crée le compte et la
    suivante le retrouve, sans étape supplémentaire. */
//ms comment : Sends a sign in link by email
export async function envoyerLienMagique(email: string): Promise<ResultatEnvoi> {
  if (!supabase) {
    return { ok: false, message: 'La connexion n’est pas disponible ici.', limiteAtteinte: false };
  }
  const adresse = email.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adresse)) {
    return { ok: false, message: 'Cette adresse ne ressemble pas à une adresse courriel.', limiteAtteinte: false };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: adresse,
    options: { emailRedirectTo: adresseDeRetour() },
  });

  if (!error) return { ok: true };

  /* La limite d'envoi porte un code stable ; le message, lui, varie et est
     en anglais. On teste le code d'abord, le texte seulement en repli. */
  const code = (error as { code?: string }).code ?? '';
  const texte = error.message ?? '';
  const limite =
    code === 'over_email_send_rate_limit' ||
    /rate limit/i.test(texte) ||
    /after \d+ seconds/i.test(texte);

  if (limite) {
    const secondes = Number(texte.match(/after (\d+) seconds?/i)?.[1] ?? 0);

    /* Deux limites distinctes remontent sous le même code, et les confondre
       produit une phrase qui se contredit. La courte est un simple
       anti-rebond sur une adresse, de l'ordre de la minute ; la longue est
       le quota d'envoi du site entier. Annoncer « quelques liens par heure »
       à quelqu'un qui doit patienter trente secondes l'inquiète pour rien.
       Dans les deux cas on dit la même chose sur le fond : ce n'est pas de
       sa faute, et voici quand réessayer. */
    const courte = secondes > 0 && secondes <= 120;

    const message = courte
      ? `Un lien vient déjà d'être demandé pour cette adresse. Patiente ` +
        `${delaiEnFrancais(secondes)} avant d'en redemander un, pense à regarder ` +
        `dans les indésirables, le premier est peut-être déjà arrivé.`
      /* LA SORTIE AVANT L'EXCUSE.

         Le message expliquait bien la situation, et il laissait la personne
         devant une porte fermée avec un delai. Or il existe une autre porte,
         sans quota, immediate, et elle etait mentionnee nulle part : Google.

         L'ordre des phrases compte donc. Ce qu'on peut FAIRE tout de suite
         vient en premier ; l'explication et le delai viennent apres, pour qui
         tient a l'autre chemin. Un message d'erreur qui commence par une
         excuse fait lire une excuse ; commencer par une issue fait agir. */
      : `Trop de liens de connexion ont été envoyés depuis SONAA dans la dernière ` +
        `heure. Deux solutions : connecte-toi avec Google, c'est immédiat et sans ` +
        `limite, ou réessaie le lien par courriel dans ` +
        `${secondes > 0 ? delaiEnFrancais(secondes) : 'une heure'}. ` +
        `Ce n'est pas ta faute, le quota est celui du site entier. Et si tu t'` +
        `es déjà connecté sur cet appareil, ta session est peut-être encore ` +
        `valable : recharge la page avant de redemander un lien.`;

    return { ok: false, limiteAtteinte: true, message };
  }

  return { ok: false, limiteAtteinte: false, message: texte || "L'envoi a échoué." };
}

//ms comment : Writes a waiting time in words
function delaiEnFrancais(secondes: number): string {
  if (secondes < 60) return `${secondes} secondes`;
  const minutes = Math.ceil(secondes / 60);
  return minutes === 1 ? 'une minute' : `${minutes} minutes`;
}

/* ═══ QUAND LA CONNEXION ECHOUE, SUPABASE REPOND DANS LE FRAGMENT ═══

   DEFAUT MESURE LE 6 SEPTEMBRE 2026, sur l'adresse exacte que Supabase
   renvoie pour un lien perime :

     https://sonaa.ca/#error=access_denied&error_code=otp_expired
       &error_description=Email+link+is+invalid+or+has+expired

   On arrivait sur la grille des familles, deconnecte, SANS UN MOT. Le code de
   nettoyage ne lisait que `window.location.search` ; le fragment lui etait
   invisible. Et le routeur ne reconnait pas « #error=... », donc il retombait
   sur sa vue par defaut. La personne voyait une page normale et croyait avoir
   rate son clic.

   CE N'EST PAS UN CAS RARE. Un lien magique ne vaut qu'une fois et il expire.
   Les antivirus de messagerie et les apercus de boite mail suivent les liens
   AVANT que la personne ne clique, ce qui consomme le jeton. Elle clique
   ensuite sur un lien deja brule. C'est le mode d'echec le plus courant de ce
   moyen de connexion, et c'etait celui qu'on ne disait pas.

   DEUX FORMES A LIRE, PAS UNE. Supabase remplace parfois la route entiere
   (« #error=... ») et la garde parfois (« #/propositions?error=... »). On
   traite les deux, plus le cas ou l'erreur arrive dans la requete. */

//ms comment : Names that carry an error in the address
const CLES_DECHEC = ['error', 'error_code', 'error_description'] as const;

/** Le code d'echec porte par une adresse de retour, ou null. Fonction pure :
    elle prend les deux morceaux d'adresse au lieu de lire l'horloge du
    navigateur, ce qui est la seule facon de la verifier. */
//ms comment : Error code found in the address, or null
export function echecDansLAdresse(recherche: string, fragment: string): string | null {
  //ms comment : Reads one part of the address
  const dans = (brut: string): URLSearchParams | null => {
    const net = brut.replace(/^[#?]/, '');
    if (net === '') return null;
    const point = net.indexOf('?');
    if (point >= 0) return new URLSearchParams(net.slice(point + 1));
    /* Un fragment qui commence par « / » est une route, pas des parametres. */
    return net.startsWith('/') ? null : new URLSearchParams(net);
  };
  for (const source of [dans(recherche), dans(fragment)]) {
    if (!source) continue;
    const code = source.get('error_code') ?? source.get('error');
    if (code) return code;
  }
  return null;
}

/** La phrase a montrer pour un code d'echec. On ne relaie pas
    `error_description` : elle est en anglais et decrit le protocole, pas la
    situation. */
//ms comment : Sentence shown for an error code
export function phraseDeLEchec(code: string): string {
  if (code === 'otp_expired') return t.lienPerime;
  if (code === 'access_denied') return t.connexionRefusee;
  return t.connexionEchouee;
}

/** L'evenement qui porte l'echec jusqu'au panneau de connexion, pour le cas
    ou le nettoyage arrive apres que le bouton se soit monte. */
//ms comment : Event that carries the error to the sign in panel
export const EVENEMENT_RETOUR = 'sonaa:retour-connexion';

//ms comment : Sentence of the error found on the way back
let phraseDeRetour: string | null = null;
//ms comment : True once the address has been read
let retourDejaLu = false;

/** Lit l'echec dans l'adresse, l'efface, et le rend. Idempotente : appelable
    par le bouton au montage ET par la reprise de session, dans n'importe quel
    ordre, sans que la personne voie le message deux fois ni zero fois. */
//ms comment : Reads the error in the address, erases it and returns its sentence
export function lireRetourDeConnexion(): string | null {
  if (retourDejaLu) return phraseDeRetour;
  retourDejaLu = true;

  const code = echecDansLAdresse(window.location.search, window.location.hash);
  if (!code) return null;

  phraseDeRetour = phraseDeLEchec(code);
  effacerLesTracesDechec();
  window.dispatchEvent(new CustomEvent(EVENEMENT_RETOUR, { detail: phraseDeRetour }));
  return phraseDeRetour;
}

//ms comment : Removes the error from the address
function effacerLesTracesDechec(): void {
  const params = new URLSearchParams(window.location.search);
  for (const c of CLES_DECHEC) params.delete(c);

  /* Le fragment : on garde la route s'il y en avait une, on le vide sinon.
     Laisser « #error=... » ferait qu'un rechargement rejoue le message pour
     une connexion qui n'est plus en cours. */
  const brut = window.location.hash.replace(/^#/, '');
  const point = brut.indexOf('?');
  let fragment = window.location.hash;
  if (point >= 0) fragment = `#${brut.slice(0, point)}`;
  else if (brut !== '' && !brut.startsWith('/')) fragment = '';

  const reste = params.toString();
  window.history.replaceState(
    null,
    '',
    window.location.pathname + (reste ? `?${reste}` : '') + fragment
  );
}

/** Nettoie l'URL des paramètres laissés par le retour de connexion.

    supabase-js lit `?code=` au démarrage puis n'en a plus besoin. Le laisser
    traîner ferait qu'un rechargement ou un partage de l'adresse rejouerait
    un code déjà consommé, avec une erreur à la clé.

    ON LIT L'ECHEC AVANT D'EFFACER QUOI QUE CE SOIT : cette fonction s'appelle
    depuis la reprise de session, qui peut arriver avant le montage du bouton
    de connexion. Effacer sans lire, c'est ce qui rendait l'echec muet. */
//ms comment : Removes from the address what the sign in left there
export function nettoyerUrlDeRetour(): void {
  lireRetourDeConnexion();
  const params = new URLSearchParams(window.location.search);
  if (!params.has('code')) return;
  params.delete('code');
  const reste = params.toString();
  const propre = window.location.pathname + (reste ? `?${reste}` : '') + window.location.hash;
  window.history.replaceState(null, '', propre);
}

/* LA CONNEXION PAR GOOGLE, QUI N'AVAIT JAMAIS ETE APPELEE.

   Le fournisseur est configure cote Supabase depuis le debut, verifie a la
   main dans la console. Cote site, aucun appel : la fonctionnalite existait
   a moitie, et la moitie qui manquait est la seule que le visiteur voit.
   C'est le motif de l'absence qu'on ne remarque pas, sous sa forme la plus
   couteuse, une porte d'entree entiere.

   TROIS DIFFERENCES AVEC LE LIEN MAGIQUE, et elles comptent toutes.

   Pas de quota. Le lien magique est limite a deux envois par heure POUR LE
   PROJET ENTIER, ce qui commande tout le reste de ce fichier. Google n'a pas
   cette contrainte : c'est donc le chemin a proposer EN PREMIER, non par gout
   mais parce que l'autre est une ressource rare.

   Pas de retour differe. Le lien magique quitte le site, passe par une boite
   mail, et revient plus tard. Google revient tout de suite. L'intention est
   quand meme mise de cote AVANT le depart : la redirection est un depart, et
   ce qui n'est pas ecrit avant ne survit pas.

   Le retour vise l'endroit exact ou l'on etait, fragment compris. Sans le
   `hash`, on reviendrait a l'accueil apres s'etre connecte depuis un genre
   ouvert, ce qui est precisement ce qu'on veut eviter. */
//ms comment : Signs in with Google
export async function connexionGoogle(intention?: Intention): Promise<ResultatEnvoi> {
  return connexionOAuth('google', intention);
}

/* ═══ FACEBOOK ET APPLE, PAR LE MEME CHEMIN QUE GOOGLE ═══

   Mika, le 11 octobre 2026 : « il faut pouvoir se connecter avec Facebook
   et aussi Apple ». Supabase les connait comme Google : un fournisseur
   OAuth, active dans la console avec ses identifiants. Le chemin ci-dessous
   (pre-vol, puis depart) est donc le meme pour les trois, seul le nom
   change. Tant qu'un fournisseur n'est pas active, son bouton n'existe pas
   (voir fournisseursActifs) : un bouton qui mene a une erreur est pire que
   pas de bouton. */
//ms comment : Services that can be used to sign in
export type FournisseurOAuth = 'google' | 'facebook' | 'apple';

//ms comment : Name of each service
const NOM_FOURNISSEUR: Record<FournisseurOAuth, string> = { google: 'Google', facebook: 'Facebook', apple: 'Apple' };

//ms comment : The reading of the open services, done once
let actifs: Promise<ReadonlySet<FournisseurOAuth>> | null = null;

/** Les fournisseurs actives dans la console Supabase, lus une fois par
    visite sur la route publique des reglages. Google par defaut si la
    lecture echoue : c'est le seul qui l'a toujours ete. */
//ms comment : Services open in the settings of the database
export function fournisseursActifs(): Promise<ReadonlySet<FournisseurOAuth>> {
  actifs ??= (async () => {
    const url = import.meta.env.VITE_SUPABASE_URL ?? '';
    const cle = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
    try {
      const r = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: cle } });
      const j = (await r.json()) as { external?: Record<string, boolean> };
      const ext = j.external ?? {};
      return new Set((['google', 'facebook', 'apple'] as const).filter((f) => ext[f] === true));
    } catch {
      return new Set<FournisseurOAuth>(['google']);
    }
  })();
  return actifs;
}

//ms comment : Signs in with one of these services
export async function connexionOAuth(fournisseur: FournisseurOAuth, intention?: Intention): Promise<ResultatEnvoi> {
  const client = supabase;
  if (!client) return { ok: false, limiteAtteinte: false, message: 'Service indisponible.' };

  if (intention) memoriserIntention(intention);

  /* ON NE PART PLUS EN AVEUGLE, ET VOICI POURQUOI.

     Constate sur capture : le bouton envoyait sur une page blanche affichant
     {"code":400,"error_code":"validation_failed","msg":"Unsupported provider:
     missing OAuth secret"}. Du JSON brut, sans retour possible, pour une
     personne qui voulait juste se connecter.

     LE CODE DE CE FICHIER CROYAIT POURTANT GERER LE CAS : il relayait
     `error.message` en commentant qu'une case a cocher manquait dans la
     console. Mais `signInWithOAuth` ne fait pas de requete, il fait une
     NAVIGATION. Le 400 arrive donc dans la barre d'adresse, pas dans une
     variable, et ce `if (error)` n'a jamais pu se declencher. Une gestion
     d'erreur qui ne s'execute sur aucun chemin reel n'est pas une gestion
     d'erreur.

     On demande donc l'adresse SANS partir, on la sonde, et on ne part que si
     elle repond. Le serveur autorise la lecture de sa reponse depuis notre
     origine, verifie en-tetes en main : le pre-vol peut donc lire l'echec au
     lieu de le subir. */
  const { data, error } = await client.auth.signInWithOAuth({
    provider: fournisseur,
    options: {
      redirectTo: window.location.origin + window.location.pathname + window.location.hash,
      skipBrowserRedirect: true
    }
  });

  if (error) return { ok: false, limiteAtteinte: false, message: error.message };
  if (!data?.url) {
    return {
      ok: false,
      limiteAtteinte: false,
      message: t.fournisseurIndisponible(NOM_FOURNISSEUR[fournisseur])
    };
  }

  try {
    /* `redirect: 'manual'` : quand tout va bien le serveur repond une
       redirection vers Google, que le navigateur nous rend opaque. C'est
       precisement le signal qu'on cherche, et il se distingue sans ambiguite
       d'un 400 lisible. */
    const sonde = await fetch(data.url, { method: 'GET', redirect: 'manual', credentials: 'omit' });
    if (sonde.type !== 'opaqueredirect' && sonde.status >= 400) {
      let message = t.fournisseurIndisponible(NOM_FOURNISSEUR[fournisseur]);
      try {
        const corps = (await sonde.json()) as { msg?: string };
        if (typeof corps.msg === 'string' && corps.msg.includes('OAuth')) {
          message = fournisseur === 'google' ? t.googleNonConfiguree : t.fournisseurIndisponible(NOM_FOURNISSEUR[fournisseur]);
        }
      } catch {
        /* Reponse illisible : le message general suffit, il dit quoi faire. */
      }
      return { ok: false, limiteAtteinte: false, message };
    }
  } catch {
    /* PANNE DE RESEAU PENDANT LA SONDE : on laisse partir quand meme. La
       sonde est une precaution, pas une porte. La transformer en condition
       d'acces ferait qu'un reseau capricieux empecherait une connexion qui
       aurait marche. */
  }

  window.location.assign(data.url);
  return { ok: true };
}

//ms comment : Signs out
export async function seDeconnecter(): Promise<void> {
  await supabase?.auth.signOut();
}

/* ═══ LE MOT DE PASSE, PARCE QUE LE COURRIEL EST UNE RESSOURCE RARE ═══

   Mika, le 10 septembre 2026 : « un user va s'inscrire aujourd'hui et
   publier son set ». Ce jour-la, Google repondait encore « missing OAuth
   secret », et le lien magique est plafonne a deux envois par heure pour le
   site entier. Un inscrit qui tombe sur le quota ne s'inscrit pas.

   Le projet a « confirm email » desactive : une inscription par mot de passe
   cree donc un compte VERIFIE sur-le-champ, sans envoyer un seul courriel.
   C'est le seul chemin qui ne depend ni d'un secret a poser, ni d'un quota.
   Le lien magique reste, en second : il sert a qui prefere, et a qui a
   oublie son mot de passe.

   LA PROMESSE « aucun mot de passe, jamais » du panneau tombe avec cette
   fonction, et le texte du panneau tombe avec elle. Ce qui reste vrai, et
   qui compte : l'adresse n'est affichee nulle part, le pseudonyme public
   n'est pas reversible. */

/** Huit signes, pas six : c'est le minimum que Supabase accepte de
    configurer, et le seuil sous lequel un mot de passe se devine. */
//ms comment : Shortest password allowed
export const MOT_DE_PASSE_MIN = 8;

//ms comment : First and last name captured on sign-up or right after sign-in
export interface Identite {
  //ms comment : Given name
  readonly prenom: string;
  //ms comment : Family name
  readonly nom: string;
}

//ms comment : Resolved identity state extracted from auth user metadata
export interface EtatIdentite {
  //ms comment : Given name found, empty when missing
  readonly prenom: string;
  //ms comment : Family name found, empty when missing
  readonly nom: string;
  //ms comment : True when both first and last names are present
  readonly complete: boolean;
}

//ms comment : Extracts first and last name from auth user metadata
export function lireIdentite(meta?: Record<string, unknown> | null): EtatIdentite {
  const m = meta ?? {};
  //ms comment : Reads a trimmed string field from metadata
  const champ = (k: string): string => (typeof m[k] === 'string' ? m[k].trim() : '');
  let prenom = champ('first_name') || champ('given_name');
  let nom = champ('last_name') || champ('family_name');
  if (!prenom || !nom) {
    const complet = champ('full_name') || champ('name');
    if (complet) {
      const parts = complet.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        if (!prenom) prenom = parts[0] ?? '';
        if (!nom) nom = parts.slice(1).join(' ');
      } else if (parts.length === 1 && !prenom) {
        prenom = parts[0] ?? '';
      }
    }
  }
  return { prenom, nom, complete: prenom.length > 0 && nom.length > 0 };
}

//ms comment : Whether an email looks right
const adresseValide = (email: string): boolean => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());

/** Entre avec le mot de passe. Le message d'echec ne distingue pas
    « adresse inconnue » de « mauvais mot de passe » : Supabase ne le fait
    pas non plus, et c'est ce qui empeche de tester des adresses. */
//ms comment : Signs in with a password
export async function connexionMotDePasse(email: string, motDePasse: string): Promise<ResultatEnvoi> {
  if (!supabase) return { ok: false, limiteAtteinte: false, message: t.serviceIndisponible };
  if (!adresseValide(email)) return { ok: false, limiteAtteinte: false, message: t.adresseInvalide };
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: motDePasse });
  if (!error) return { ok: true };
  const code = (error as { code?: string }).code ?? '';
  if (code === 'invalid_credentials' || /invalid login/i.test(error.message)) {
    return { ok: false, limiteAtteinte: false, message: t.identifiantsFaux };
  }
  if (code === 'email_not_confirmed') {
    return { ok: false, limiteAtteinte: false, message: t.courrielNonConfirme };
  }
  return { ok: false, limiteAtteinte: false, message: error.message || t.connexionEchouee };
}

/** Cree le compte et ouvre la session dans la foulee. Une adresse deja
    prise est dite comme telle, avec la sortie : se connecter, ou redemander
    un mot de passe. */
//ms comment : Creates an account and signs in, optionally saving first and last name
export async function creerCompte(email: string, motDePasse: string, identite?: Identite): Promise<ResultatEnvoi> {
  if (!supabase) return { ok: false, limiteAtteinte: false, message: t.serviceIndisponible };
  const prenom = identite?.prenom.trim() ?? '';
  const nom = identite?.nom.trim() ?? '';
  if (identite && (!prenom || !nom || prenom.length > 80 || nom.length > 80)) {
    return { ok: false, limiteAtteinte: false, message: t.identiteRequise };
  }
  if (!adresseValide(email)) return { ok: false, limiteAtteinte: false, message: t.adresseInvalide };
  if (motDePasse.length < MOT_DE_PASSE_MIN) {
    return { ok: false, limiteAtteinte: false, message: t.motDePasseTropCourt(MOT_DE_PASSE_MIN) };
  }
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password: motDePasse,
    ...(identite ? { options: { data: { first_name: prenom, last_name: nom, full_name: `${prenom} ${nom}` } } } : {}),
  });
  if (error) {
    const code = (error as { code?: string }).code ?? '';
    if (code === 'user_already_exists' || /already registered/i.test(error.message)) {
      return { ok: false, limiteAtteinte: false, message: t.compteExiste };
    }
    if (code === 'weak_password') {
      return { ok: false, limiteAtteinte: false, message: t.motDePasseTropCourt(MOT_DE_PASSE_MIN) };
    }
    return { ok: false, limiteAtteinte: false, message: error.message || t.connexionEchouee };
  }
  /* QUAND LA CONFIRMATION EST ACTIVEE COTE PROJET, Supabase repond un
     utilisateur sans identite pour une adresse deja prise, au lieu d'une
     erreur, pour ne pas dire qui est inscrit. On le lit comme tel. Et sans
     session, c'est qu'un courriel de confirmation est parti. */
  const identites = data.user?.identities ?? [];
  if (data.user && identites.length === 0) {
    return { ok: false, limiteAtteinte: false, message: t.compteExiste };
  }
  if (!data.session) return { ok: false, limiteAtteinte: false, message: t.confirmationPartie };
  if (identite && data.user?.id) {
    try {
      await supabase.from('profiles').upsert({ user_id: data.user.id, prenom, nom }, { onConflict: 'user_id' });
    } catch {
      /* ignore si la migration profiles.prenom/nom n'est pas encore appliquee */
    }
  }
  return { ok: true };
}

//ms comment : Returns true when the user has already completed the profile prompt
export function profilDejaComplete(meta?: Record<string, unknown> | null): boolean {
  return Boolean(meta && meta['profil_complete'] === true);
}

//ms comment : Required and optional fields collected by the quick post-login completion form
export interface ProfilCompletion {
  //ms comment : Given name
  readonly prenom: string;
  //ms comment : Family name
  readonly nom: string;
  //ms comment : Selected city id from the villes table
  readonly villeId: string;
  //ms comment : Optional artist or DJ name
  readonly nomArtiste?: string;
}

//ms comment : Saves first name, last name, city, and optional artist name for the signed-in member
export async function completerProfil(donnees: ProfilCompletion): Promise<ResultatEnvoi> {
  if (!supabase) return { ok: false, limiteAtteinte: false, message: t.serviceIndisponible };
  const p = donnees.prenom.trim();
  const n = donnees.nom.trim();
  const villeId = donnees.villeId.trim();
  const artiste = (donnees.nomArtiste ?? '').trim();
  if (!p || !n || p.length > 80 || n.length > 80) {
    return { ok: false, limiteAtteinte: false, message: t.identiteRequise };
  }
  if (!villeId) {
    return { ok: false, limiteAtteinte: false, message: t.villeRequise };
  }
  const { data, error } = await supabase.auth.updateUser({
    data: { first_name: p, last_name: n, full_name: `${p} ${n}`, profil_complete: true },
  });
  if (error) return { ok: false, limiteAtteinte: false, message: error.message };
  const uid = data.user?.id;
  if (!uid) return { ok: false, limiteAtteinte: false, message: t.connexionEchouee };
  const { error: errProfil } = await supabase
    .from('profiles')
    .upsert({ user_id: uid, prenom: p, nom: n, home_city_id: villeId }, { onConflict: 'user_id' });
  if (errProfil) return { ok: false, limiteAtteinte: false, message: errProfil.message };
  if (artiste && artiste.length <= 80) {
    const { error: errArtiste } = await supabase
      .from('artistes')
      .upsert({ user_id: uid, nom: artiste }, { onConflict: 'user_id' });
    if (errArtiste) return { ok: false, limiteAtteinte: false, message: errArtiste.message };
    window.dispatchEvent(new Event('sonaa:profil-modifie'));
  }
  return { ok: true };
}

//ms comment : Saves first and last name on the signed-in user metadata and profile row
export async function enregistrerIdentite(prenom: string, nom: string): Promise<ResultatEnvoi> {
  if (!supabase) return { ok: false, limiteAtteinte: false, message: t.serviceIndisponible };
  const p = prenom.trim();
  const n = nom.trim();
  if (!p || !n || p.length > 80 || n.length > 80) {
    return { ok: false, limiteAtteinte: false, message: t.identiteRequise };
  }
  const { data, error } = await supabase.auth.updateUser({
    data: { first_name: p, last_name: n, full_name: `${p} ${n}` },
  });
  if (error) return { ok: false, limiteAtteinte: false, message: error.message };
  if (data.user?.id) {
    try {
      await supabase.from('profiles').upsert({ user_id: data.user.id, prenom: p, nom: n }, { onConflict: 'user_id' });
    } catch {
      /* ignore si la migration profiles.prenom/nom n'est pas encore appliquee */
    }
  }
  return { ok: true };
}

/** Envoie le courriel qui permet de choisir un nouveau mot de passe. Il
    compte dans le quota d'envoi, comme un lien magique : c'est pour cela
    qu'il n'est propose qu'en second. Le retour vise le profil, ou le
    panneau saura qu'on vient changer son mot de passe. */
//ms comment : Sends the email to choose a new password
export async function demanderNouveauMotDePasse(email: string): Promise<ResultatEnvoi> {
  if (!supabase) return { ok: false, limiteAtteinte: false, message: t.serviceIndisponible };
  if (!adresseValide(email)) return { ok: false, limiteAtteinte: false, message: t.adresseInvalide };
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin + window.location.pathname + '#/profil',
  });
  if (!error) return { ok: true };
  const code = (error as { code?: string }).code ?? '';
  const limite = code === 'over_email_send_rate_limit' || /rate limit/i.test(error.message);
  return { ok: false, limiteAtteinte: limite, message: limite ? t.quotaCourriel : error.message };
}

/** Pose le nouveau mot de passe sur la session ouverte par le lien. */
//ms comment : Sets the new password
export async function changerMotDePasse(motDePasse: string): Promise<ResultatEnvoi> {
  if (!supabase) return { ok: false, limiteAtteinte: false, message: t.serviceIndisponible };
  if (motDePasse.length < MOT_DE_PASSE_MIN) {
    return { ok: false, limiteAtteinte: false, message: t.motDePasseTropCourt(MOT_DE_PASSE_MIN) };
  }
  const { error } = await supabase.auth.updateUser({ password: motDePasse });
  if (error) return { ok: false, limiteAtteinte: false, message: error.message };
  return { ok: true };
}

/** L'evenement par lequel le panneau apprend qu'on arrive d'un lien de
    nouveau mot de passe : il s'ouvre alors sur le champ qui va bien. */
//ms comment : Event that opens the panel to choose a new password
export const EVENEMENT_NOUVEAU_MOT_DE_PASSE = 'sonaa:nouveau-mot-de-passe';

if (supabase) {
  supabase.auth.onAuthStateChange((evenement) => {
    if (evenement === 'PASSWORD_RECOVERY') {
      window.dispatchEvent(new Event(EVENEMENT_NOUVEAU_MOT_DE_PASSE));
    }
  });
}
