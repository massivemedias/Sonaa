/* LE POINT D'ENTRÉE DU COMPTE : bouton, menu, panneau.

   POURQUOI CE FICHIER N'EXISTAIT PAS, ET CE QUE ÇA DIT. Tout le reste était
   là : la connexion par lien magique, la connexion par Google, le pseudonyme
   non réversible, l'état de session partagé, les droits de modération, la
   mémoire de l'action interrompue. Six pièces sur sept.

   La septième est la seule que le visiteur voit. Sans elle, un site
   entièrement équipé pour recevoir des contributions n'en recevait aucune,
   parce qu'aucune porte n'était dessinée. C'est le motif de l'absence qu'on ne
   remarque pas, appliqué à une fonctionnalité entière.

   CE QUE CE COMPOSANT NE FAIT PAS. Il n'invente aucun moyen de connexion, il
   n'écrit rien en base, il ne calcule pas de pseudonyme. Il appelle ce qui
   existe. S'il grossissait, ce serait le signe qu'on lui a fait porter une
   décision qui appartient ailleurs. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { PROPOSITIONS_OUVERTES } from '../lib/config.ts';
import { ancreCourante } from '../lib/chemins.ts';
import { useSession } from '../lib/useSession.ts';
import {
  EVENEMENT_NOUVEAU_MOT_DE_PASSE,
  EVENEMENT_RETOUR,
  MOT_DE_PASSE_MIN,
  changerMotDePasse,
  connexionGoogle,
  connexionOAuth,
  fournisseursActifs,
  type FournisseurOAuth,
  completerProfil,
  connexionMotDePasse,
  creerCompte,
  demanderNouveauMotDePasse,
  envoyerLienMagique,
  lireIdentite,
  lireRetourDeConnexion,
  memoriserIntention,
  profilDejaComplete,
  seDeconnecter
} from '../lib/auth.ts';
import { EVENEMENT_CONNEXION, MOTIF_ECOUTE } from '../lib/porte-ecoute.ts';
import { monPseudonyme, suisJeModerateur } from '../lib/proposals.ts';
import { monArtiste, urlAvatar } from '../lib/sets.ts';
import { toutesLesVilles, villeDattache } from '../lib/villes.ts';
import type { Ville } from '../lib/ville-active.ts';
import { SelecteurVille } from './SelecteurVille.tsx';
import { t } from '../langue/langue.ts';
import { ChoixLangue } from './ChoixLangue.tsx';
import { ChoixTheme } from './ChoixTheme.tsx';
import { MenuHamburger } from './MenuHamburger.tsx';
import { FaIcon } from './FaIcon.tsx';
import {
  faArrowRightFromBracket,
  faCalendarPlus,
  faGavel,
  faHeadphones,
  faLightbulb,
  faMagnifyingGlass,
  faShieldHalved,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { faApple, faFacebook, faGoogle } from '@fortawesome/free-brands-svg-icons';
import { EVENEMENT_RECHERCHE } from './RechercheGlobale.tsx';
import './auth-button.css';

/* L'ENDROIT EXACT QUITTÉ, capturé AVANT tout départ.

   Google redirige, le lien magique passe par une boîte mail : les deux
   quittent la page. Ce qui n'est pas écrit avant le départ n'existe plus au
   retour. On capture donc le fragment complet, qui porte le genre ouvert. */
//ms comment : Exact place the visitor leaves, to come back to it
const iciMeme = (): string => ancreCourante() || '#/';

/* ═══ L'INSCRIPTION D'ABORD, POUR QUI N'EST JAMAIS VENU ═══

   Mika, le 9 octobre 2026 : « les gens s'enregistrent avec Google, c'est
   facile, mais il faudrait qu'ils puissent s'enregistrer avec le courriel
   aussi ». Ils le pouvaient depuis le 10 septembre, et personne ne le
   faisait : quatorze comptes Google, six par courriel, aucun depuis le
   24 septembre, et aucune tentative d'inscription dans les journaux du jour.
   Le panneau s'ouvrait sur « Connexion », un champ de mot de passe, et
   « Creer un compte » en bouton secondaire a cote de « Se connecter » : qui
   n'avait pas de compte lisait une porte fermee.

   Le panneau porte donc deux onglets, et un navigateur qui ne s'est jamais
   connecte ouvre sur « Creer un compte ». Celui qui l'a deja fait ouvre sur
   « Se connecter ». Google reste en haut des deux : il cree le compte comme
   il connecte. */
//ms comment : Where this browser remembers that an account was used
const CLE_DEJA_CONNECTE = 'sonaa-deja-connecte';
//ms comment : Whether an account was already used in this browser
const dejaConnecteIci = (): boolean => {
  try {
    return localStorage.getItem(CLE_DEJA_CONNECTE) === '1';
  } catch {
    return false;
  }
};
//ms comment : Form shown first: sign in, or sign up for a newcomer
const modeDOuverture = (): 'mdp' | 'creer' => (dejaConnecteIci() ? 'mdp' : 'creer');

/* LE NOM QU'ON SE VOIT A SOI-MEME, ET LUI SEUL.

   DEFAUT SIGNALE SUR CAPTURE IPHONE : le bouton affichait « d78765f0 », c'est
   a dire le PSEUDONYME HACHE. Il est parfait pour signer une proposition
   publique, il ne dit rien a la personne qui vient de se connecter : personne
   ne se reconnait dans une empreinte.

   TROIS SOURCES, DANS CET ORDRE. Google fournit le prenom dans les metadonnees
   du compte, c'est la meilleure. Sinon le premier mot du nom complet, quand
   seul celui-la est fourni. Sinon, pour une connexion par lien magique ou rien
   n'est fourni, la partie de l'adresse avant l'arobase.

   LA LIMITE EST LA PARTIE IMPORTANTE. Ce nom ne sert QU'AU BOUTON ET AU MENU
   DE LA PERSONNE ELLE-MEME. Il ne part nulle part, il n'est stocke nulle part,
   il n'entre dans aucune proposition ni aucun commentaire : ailleurs, le
   pseudonyme hache reste la seule identite visible, exactement comme avant.
   C'est ce qui distingue « se reconnaitre » de « se faire reconnaitre ». */
//ms comment : Name shown to the visitor only, null when unknown
const nomAffiche = (session: { user?: { email?: string; user_metadata?: Record<string, unknown> } } | null): string | null => {
  const u = session?.user;
  if (!u) return null;
  const m = u.user_metadata ?? {};
  //ms comment : A useful word, or null
  const mot = (v: unknown): string | null => {
    if (typeof v !== 'string') return null;
    const t = v.trim();
    return t === '' ? null : (t.split(/\s+/)[0] ?? null);
  };
  const prenom = mot(m['given_name']) ?? mot(m['first_name']) ?? mot(m['full_name']) ?? mot(m['name']);
  if (prenom) return prenom;
  const avantArobase = typeof u.email === 'string' ? u.email.split('@')[0] : null;
  return avantArobase && avantArobase !== '' ? avantArobase : null;
};

//ms comment : The account button and its panel
export function AuthButton() {
  const { session, chargement } = useSession();
  //ms comment : Whether it is open
  const [ouvert, setOuvert] = useState(false);
  //ms comment : True when the menu is open
  const [menu, setMenu] = useState(false);
  //ms comment : Public name of the member
  const [pseudo, setPseudo] = useState<string | null>(null);
  //ms comment : Whether the visitor is a moderator
  const [moderateur, setModerateur] = useState(false);
  //ms comment : Email typed
  const [email, setEmail] = useState('');
  //ms comment : First name typed
  const [prenom, setPrenom] = useState('');
  //ms comment : Last name typed
  const [nom, setNom] = useState('');
  //ms comment : Sending state for the quick post-login identity form
  const [identiteEnvoi, setIdentiteEnvoi] = useState<'repos' | 'envoi'>('repos');
  //ms comment : Error message for the quick post-login identity form
  const [identiteErreur, setIdentiteErreur] = useState<string | null>(null);
  //ms comment : Existing home city id for the signed-in user (undefined while unchecked)
  const [villeExistante, setVilleExistante] = useState<string | null | undefined>(undefined);
  //ms comment : Cached cities loaded only when the completion popup opens
  const [villes, setVilles] = useState<readonly Ville[]>([]);
  //ms comment : City chosen in the completion popup
  const [villeChoisie, setVilleChoisie] = useState<Ville | null>(null);
  //ms comment : Optional artist or DJ name typed in the completion popup
  const [nomArtiste, setNomArtiste] = useState('');
  //ms comment : Password typed
  const [motDePasse, setMotDePasse] = useState('');
  //ms comment : Where the sending is: idle, sending or sent
  const [envoi, setEnvoi] = useState<'repos' | 'envoi' | 'parti'>('repos');
  /* LE PANNEAU A QUATRE VISAGES. `mdp` : adresse et mot de passe, pour
     entrer ou creer son compte, sans courriel. `lien` : le lien magique,
     en second parce qu'il coute un envoi sur un quota partage. `oubli` :
     le courriel de nouveau mot de passe. `nouveau` : on arrive de ce
     courriel, et on choisit le mot de passe. Voir auth.ts. */
  //ms comment : Form shown: password, sign up, link by email, forgotten or new password
  const [mode, setMode] = useState<'mdp' | 'creer' | 'lien' | 'oubli' | 'nouveau'>('mdp');
  /* LA CONFIRMATION, quelques secondes sous le bouton du compte : Alexandre,
     le 14 septembre 2026, ne voyait pas qu'il venait d'etre connecte. */
  //ms comment : Short message shown after signing in
  const [confirmation, setConfirmation] = useState<string | null>(null);
  /* POURQUOI ON DEMANDE. Ouvert par le bouton du coin, le panneau dit a quoi
     sert un compte ; ouvert par un appui sur lecture, il dit que c'est pour
     ecouter. La phrase vient de l'evenement, voir porte-ecoute.ts. */
  //ms comment : Why the visitor is asked to sign in
  const [motif, setMotif] = useState<string | null>(null);
  //ms comment : Message shown to the visitor
  const [message, setMessage] = useState<string | null>(null);
  //ms comment : The box of the button and its panel
  const boite = useRef<HTMLDivElement | null>(null);
  //ms comment : The form
  const formulaire = useRef<HTMLFormElement | null>(null);

  const connecte = session !== null;
  const userId = session?.user.id ?? null;
  const identite = connecte ? lireIdentite(session?.user.user_metadata) : null;
  const dejaComplet = Boolean(
    identite?.complete &&
      (profilDejaComplete(session?.user.user_metadata) || (typeof villeExistante === 'string' && villeExistante !== '')),
  );
  const pretVerif = villeExistante !== undefined || Boolean(identite && !identite.complete);
  const manqueIdentite = Boolean(connecte && !chargement && mode !== 'nouveau' && pretVerif && !dejaComplet);

  //ms comment : Checks whether the signed-in member already saved a city and artist name
  useEffect(() => {
    if (!userId) {
      setVilleExistante(undefined);
      setVilleChoisie(null);
      setNomArtiste('');
      return;
    }
    if (identite?.complete && profilDejaComplete(session?.user.user_metadata)) {
      setVilleExistante('ok');
      return;
    }
    let vivant = true;
    void Promise.all([villeDattache(), monArtiste()])
      .then(([villeId, artiste]) => {
        if (!vivant) return;
        setVilleExistante(villeId ?? null);
        if (artiste?.nom) setNomArtiste((avant) => (avant.trim() ? avant : artiste.nom));
      })
      .catch(() => {
        if (vivant) setVilleExistante(null);
      });
    return () => {
      vivant = false;
    };
  }, [userId, identite?.complete, session?.user.user_metadata]);

  //ms comment : Prefills known name and loads cities lazily when the quick profile popup opens
  useEffect(() => {
    if (!manqueIdentite || !identite) return;
    setIdentiteErreur(null);
    setPrenom((avant) => (avant.trim() ? avant : identite.prenom));
    setNom((avant) => (avant.trim() ? avant : identite.nom));
    if (villes.length === 0) {
      let vivant = true;
      void toutesLesVilles()
        .then((liste) => {
          if (vivant) setVilles(liste);
        })
        .catch(() => undefined);
      return () => {
        vivant = false;
      };
    }
    return undefined;
  }, [manqueIdentite, identite?.prenom, identite?.nom, villes.length]);

  //ms comment : Preselects the member's saved city once the cities list is loaded
  useEffect(() => {
    if (!manqueIdentite || villeChoisie !== null || !villeExistante || villeExistante === 'ok' || villes.length === 0) return;
    const trouvee = villes.find((v) => v.id === villeExistante);
    if (trouvee) setVilleChoisie(trouvee);
  }, [manqueIdentite, villeChoisie, villeExistante, villes]);

  //ms comment : Remembers that an account was used here
  useEffect(() => {
    if (!connecte) return;
    try {
      localStorage.setItem(CLE_DEJA_CONNECTE, '1');
    } catch {
      /* navigation privee : on rouvrira sur l'inscription, sans dommage */
    }
  }, [connecte]);

  /* LE PORTRAIT DU PROFIL, DANS LE COIN. Mika, le 8 septembre 2026 : « je
     veux que l'image de mon profil s'affiche pareil en haut a droite en
     mobile et desktop ». Le bouton montrait une initiale sur telephone et le
     nom ailleurs ; avec un portrait, c'est le portrait, partout, et le nom
     reste dans le menu. Sans portrait, rien ne change. Le profil previent
     quand le portrait change (sonaa:profil-modifie), pour qu'on n'ait pas a
     recharger la page pour se voir. */
  //ms comment : Picture of the member
  const [avatar, setAvatar] = useState<string | null>(null);
  //ms comment : Reads the picture, and again when it changes
  useEffect(() => {
    if (!connecte) {
      setAvatar(null);
      return;
    }
    let vivant = true;
    //ms comment : Reads the picture of the member
    const lire = (): void => {
      void monArtiste().then((a) => {
        if (vivant) setAvatar(urlAvatar(a?.avatar_path));
      });
    };
    lire();
    window.addEventListener('sonaa:profil-modifie', lire);
    return () => {
      vivant = false;
      window.removeEventListener('sonaa:profil-modifie', lire);
    };
  }, [connecte]);

  /* LE PSEUDONYME VIENT DU SERVEUR, jamais de l'adresse : le dériver ici le
     rendrait réversible, donc ce ne serait plus un pseudonyme. */
  //ms comment : Reads the public name and the rights of the member
  useEffect(() => {
    if (!connecte) {
      setPseudo(null);
      setModerateur(false);
      return;
    }
    void monPseudonyme().then(setPseudo);
    void suisJeModerateur().then(setModerateur);
  }, [connecte]);

  /* Un menu qui ne se ferme pas au clic extérieur reste ouvert derrière ce
     qu'on voulait atteindre, et c'est le motif de la couche invisible. */
  //ms comment : Closes the menu when the visitor clicks elsewhere
  useEffect(() => {
    if (!menu) return undefined;
    //ms comment : Closes the menu for a click outside
    const dehors = (e: MouseEvent): void => {
      if (boite.current && !boite.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', dehors);
    return () => document.removeEventListener('mousedown', dehors);
  }, [menu]);

  /* LES POINTS D'ENTREE CONTEXTUELS OUVRENT CE MEME PANNEAU.

     Sous une liste de morceaux, dans le fil de discussion : partout ou une
     action exige un compte, le bouton local emet cet evenement plutot que de
     dessiner son propre panneau. Deux panneaux de connexion finiraient par
     diverger, c'est le motif des grandeurs ecrites deux fois applique a une
     interface. */
  //ms comment : Other parts of the site can open this panel
  useEffect(() => {
    //ms comment : Opens the panel with the reason given
    const demande = (e: Event): void => {
      const detail = (e as CustomEvent<unknown>).detail;
      /* LE MOTIF DIT POURQUOI ON DEMANDE : ecouter, ou une phrase passee par
         l'appelant (aimer et commenter une mixtape, depuis le 18 octobre
         2026). */
      setMotif(detail === MOTIF_ECOUTE ? t.usageEcoute : typeof detail === 'string' && detail !== '' ? detail : null);
      setMessage(null);
      setMode(modeDOuverture());
      setOuvert(true);
    };
    //ms comment : Opens the panel to choose a new password
    const nouveau = (): void => {
      setMode('nouveau');
      setMessage(null);
      setOuvert(true);
    };
    window.addEventListener(EVENEMENT_CONNEXION, demande);
    window.addEventListener(EVENEMENT_NOUVEAU_MOT_DE_PASSE, nouveau);
    return () => {
      window.removeEventListener(EVENEMENT_CONNEXION, demande);
      window.removeEventListener(EVENEMENT_NOUVEAU_MOT_DE_PASSE, nouveau);
    };
  }, []);

  /* L'ECHEC DE CONNEXION S'AFFICHE ICI, ET NULLE PART AILLEURS.

     Le panneau est le seul endroit qui porte a la fois la phrase et le moyen
     de recommencer. Un bandeau ailleurs dans la page dirait ce qui s'est passe
     sans donner de suite ; ici, la personne lit « ce lien a expire » et le
     champ pour en redemander un est juste dessous.

     DEUX CHEMINS, PARCE QUE L'ORDRE N'EST PAS GARANTI. Ce composant peut se
     monter avant ou apres la reprise de session, qui nettoie l'adresse. On
     lit donc au montage, ET on ecoute : le premier des deux qui trouve
     l'echec le rend, le second trouve un cache et ne le rejoue pas. */
  //ms comment : Shows here why signing in failed
  useEffect(() => {
    //ms comment : Opens the panel with a message
    const montrer = (phrase: string): void => {
      setMessage(phrase);
      setOuvert(true);
    };
    const auMontage = lireRetourDeConnexion();
    if (auMontage) montrer(auMontage);
    //ms comment : Shows a failure that comes later
    const plusTard = (e: Event): void => {
      const phrase = (e as CustomEvent<string>).detail;
      if (typeof phrase === 'string' && phrase !== '') montrer(phrase);
    };
    window.addEventListener(EVENEMENT_RETOUR, plusTard);
    return () => window.removeEventListener(EVENEMENT_RETOUR, plusTard);
  }, []);

  //ms comment : Closes with the Escape key
  useEffect(() => {
    if (!ouvert && !menu) return undefined;
    //ms comment : Escape closes the window
    const echap = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        setOuvert(false);
        setMenu(false);
      }
    };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [ouvert, menu]);

  //ms comment : Signs in with Google
  const parGoogle = useCallback(async () => {
    setMessage(null);
    const r = await connexionGoogle({ route: iciMeme() });
    if (!r.ok) setMessage(r.message);
  }, []);

  /* FACEBOOK ET APPLE, quand ils sont actives dans Supabase : leurs boutons
     n'apparaissent qu'a ce moment-la. Voir fournisseursActifs dans auth.ts. */
  //ms comment : Services that can be used to sign in
  const [actifs, setActifs] = useState<ReadonlySet<FournisseurOAuth>>(new Set(['google']));
  //ms comment : Asks the server which services are ready
  useEffect(() => {
    if (!ouvert) return;
    let vivant = true;
    void fournisseursActifs().then((a) => {
      if (vivant) setActifs(a);
    });
    return () => {
      vivant = false;
    };
  }, [ouvert]);
  //ms comment : Signs in with one of those services
  const parFournisseur = useCallback(async (f: FournisseurOAuth) => {
    setMessage(null);
    const r = await connexionOAuth(f, { route: iciMeme() });
    if (!r.ok) setMessage(r.message);
  }, []);

  //ms comment : Sends a link by email
  const parCourriel = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.trim()) return;
      setEnvoi('envoi');
      setMessage(null);
      memoriserIntention({ route: iciMeme() });
      const r = await envoyerLienMagique(email.trim());
      if (r.ok) {
        setEnvoi('parti');
      } else {
        setEnvoi('repos');
        setMessage(r.message);
      }
    },
    [email]
  );

  /* ENTRER OU CREER, MEME FORMULAIRE, DEUX BOUTONS. Pas d'etape « as-tu deja
     un compte ? » : la personne sait ce qu'elle veut, elle appuie sur le bon
     bouton, et un compte deja pris le dit avec la sortie. */
  //ms comment : Signs in or signs up with a password
  const parMotDePasse = useCallback(
    async (creer: boolean) => {
      /* LE BOUTON NE FAIT JAMAIS RIEN EN SILENCE. Signale par Alexandre le
         14 septembre 2026 : « Créer un compte ... ça ne fait rien quand je
         clique ». Il cliquait avec un champ vide ou un mot de passe trop
         court, et cette fonction sortait sans un mot. Le formulaire porte
         deja les regles (adresse, huit signes) : on lui fait montrer ce qui
         manque, comme au bouton d'envoi. */
      if (formulaire.current && !formulaire.current.reportValidity()) return;
      if (creer && (!prenom.trim() || !nom.trim())) {
        setMessage(t.identiteRequise);
        return;
      }
      if (!email.trim() || !motDePasse) {
        setMessage(t.motDePasseTropCourt(MOT_DE_PASSE_MIN));
        return;
      }
      setEnvoi('envoi');
      setMessage(null);
      const r = creer
        ? await creerCompte(email, motDePasse, { prenom: prenom.trim(), nom: nom.trim() })
        : await connexionMotDePasse(email, motDePasse);
      setEnvoi('repos');
      if (r.ok) {
        setMotDePasse('');
        if (creer) {
          setPrenom('');
          setNom('');
        }
        setOuvert(false);
        setMode('mdp');
        setConfirmation(creer ? t.compteCree : null);
        window.setTimeout(() => setConfirmation(null), 6000);
      } else setMessage(r.message);
    },
    [email, motDePasse, prenom, nom]
  );

  //ms comment : Saves first name, last name, city, and optional artist name from the quick popup
  const parIdentite = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!prenom.trim() || !nom.trim()) {
        setIdentiteErreur(t.identiteRequise);
        return;
      }
      if (!villeChoisie) {
        setIdentiteErreur(t.villeRequise);
        return;
      }
      setIdentiteEnvoi('envoi');
      setIdentiteErreur(null);
      const r = await completerProfil({
        prenom,
        nom,
        villeId: villeChoisie.id,
        nomArtiste,
      });
      setIdentiteEnvoi('repos');
      if (r.ok) {
        setVilleExistante(villeChoisie.id);
        setPrenom('');
        setNom('');
        setNomArtiste('');
        setVilleChoisie(null);
      } else {
        setIdentiteErreur(r.message);
      }
    },
    [prenom, nom, villeChoisie, nomArtiste]
  );

  //ms comment : Sends the email for a forgotten password
  const parOubli = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.trim()) return;
      setEnvoi('envoi');
      setMessage(null);
      const r = await demanderNouveauMotDePasse(email);
      setEnvoi('repos');
      setMessage(r.ok ? t.lienReinitParti : r.message);
    },
    [email]
  );

  //ms comment : Saves the new password
  const parNouveau = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setEnvoi('envoi');
      setMessage(null);
      const r = await changerMotDePasse(motDePasse);
      setEnvoi('repos');
      if (r.ok) {
        setMotDePasse('');
        setMode('mdp');
        setOuvert(false);
      } else setMessage(r.message);
    },
    [motDePasse]
  );

  /* CET EFFET EST DECLARE AVANT LE RETOUR ANTICIPE, ET IL LE FAUT.

     DEFAUT REEL, TROUVE PAR UNE ERREUR DE CONSOLE : il vivait apres, ce qui
     veut dire que React voyait seize crochets pendant la reprise de session
     et dix-sept une fois la session connue. « Rendered more hooks than during
     the previous render », et toute la vue Parcourir disparaissait, page
     blanche. Le defaut ne se declenchait que sur un certain enchainement de
     rendus, ce qui explique qu'il ait survecu plusieurs passes.

     La regle n'a pas d'exception : aucun crochet apres un `return`
     conditionnel. L'effet sort tot quand la boite n'est pas encore la, ce qui
     est le comportement voulu et ne coute rien.

     LA RESERVE EST UNE POSITION MESUREE, PLUS UNE LARGEUR RECONSTRUITE.

     TROISIEME FOIS QUE MIKA SIGNALE LA MEME CHOSE, la loupe collee au nom de
     compte, et les deux premieres corrections traitaient un symptome.

     D'abord `--authb-l` valait 112 px en dur alors que le bouton connecte en
     fait 128 : on a mesure la largeur. Le defaut est revenu, a trois pixels
     cette fois, et la mesure explique pourquoi.

     LE BOUTON N'OCCUPE PAS SEULEMENT SA LARGEUR. Il est en position fixe avec
     son propre decalage a droite, quatorze pixels plus la colonne du lecteur
     et la marge de securite de l'ecran. Publier sa largeur obligeait chaque
     feuille de style a RECONSTRUIRE sa position en ajoutant une marge
     devinee, `largeur + 0.6rem`. Cette marge devinee etait plus petite que le
     decalage reel du bouton : la reserve tombait donc a l'interieur de lui, et
     il ne restait que trois pixels.

     ON PUBLIE DONC LA DISTANCE ENTRE LE BORD DROIT DE LA PAGE ET LE BORD
     GAUCHE DU BOUTON. Ce seul nombre contient deja la largeur, le decalage,
     la colonne du lecteur et la marge de securite, sans qu'aucune feuille
     n'ait a les additionner. `reserve + 0.6rem` redevient ce que ca dit :
     un espace de 0,6 rem entre la loupe et le bouton.

     clientWidth ET NON innerWidth : innerWidth compte la barre de defilement,
     que la mise en page ne voit pas. Six pixels d'ecart, soit deux fois le
     defaut qu'on repare.

     ON ECOUTE AUSSI LE REDIMENSIONNEMENT DE LA FENETRE : le bouton peut garder
     exactement la meme taille pendant que son bord gauche se deplace, et un
     observateur de taille ne se declenche alors jamais. */
  //ms comment : Tells the page how much room the button takes
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    //ms comment : Measures that room
    const publier = (): void => {
      const gauche = el.getBoundingClientRect().left;
      const reserve = Math.ceil(document.documentElement.clientWidth - gauche);
      if (reserve > 0) document.documentElement.style.setProperty('--authb-reserve', `${reserve}px`);
    };
    publier();
    const obs = new ResizeObserver(publier);
    obs.observe(el);
    window.addEventListener('resize', publier);
    return () => {
      obs.disconnect();
      window.removeEventListener('resize', publier);
    };
  }, [connecte]);

  /* TANT QU'ON NE SAIT PAS, ON N'AFFIRME RIEN. Afficher « Se connecter »
     pendant la reprise de session ferait clignoter le bouton à chaque
     chargement, devant quelqu'un qui EST connecté. */
  if (chargement) return <div className="authb authb-attente" aria-hidden="true" />;


  return (
    <div className="authb" ref={boite}>
      {/* ═══ LES TROIS REGLAGES DE LA PAGE, AU MEME ENDROIT ═══
       *
       * La langue et le theme vivaient en fin de rangee du menu, apres un
       * separateur. Le raisonnement etait bon : ce sont des reglages et non
       * des destinations, donc ils ne devaient pas se melanger aux liens. Il
       * etait bon et il s'arretait a mi-chemin, parce qu'il les laissait dans
       * la rangee des liens quand meme. Constate sur capture : sous le menu,
       * « FR | EN » et le soleil tombaient a la ligne, seuls, en bas a gauche,
       * a l'oppose exact du seul autre reglage de la page.
       *
       * Ils sont maintenant colles au compte, dans le coin haut droit. Trois
       * reglages ensemble : la langue dans laquelle on lit, le theme dans
       * lequel on regarde, et le compte sous lequel on ecrit.
       *
       * ILS SONT DANS LA MEME BOITE QUE LE COMPTE, ET C'EST CE QUI GARANTIT LE
       * RESTE. La reserve publiee plus haut mesure le bord gauche de cette
       * boite ; les poser a cote, dans un conteneur voisin, aurait fait que la
       * loupe de recherche vienne se coller par-dessus eux. */}
      {/* LA LOUPE, EN PREMIER DANS LA BOITE : le meme bouton, au meme
          endroit, sur toutes les pages. Voir RechercheGlobale. */}
      <button
        type="button"
        className="authb-bouton authb-loupe"
        onClick={() => window.dispatchEvent(new Event(EVENEMENT_RECHERCHE))}
        aria-label={t.ouvrirLaRecherche}
      >
        <FaIcon icon={faMagnifyingGlass} />
      </button>
      <ChoixTheme />
      <ChoixLangue />
      {connecte && confirmation && (
        <p className="authb-confirmation" role="status">{confirmation}</p>
      )}
      {connecte ? (
        <>
          <button
            className={`authb-bouton authb-compte${avatar ? ' authb-compte-portrait' : ''}`}
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-haspopup="menu"
            aria-label={nomAffiche(session) ?? pseudo ?? undefined}
          >
            {avatar && <img className="authb-portrait" src={avatar} alt="" />}
            {/* SUR TELEPHONE, L'INITIALE SEULE ; AILLEURS, LE NOM ENTIER.

                Un nom coupe au milieu, « maudite... », n'est ni un nom ni une
                icone. Une initiale est un signe COMPLET, et le nom entier
                reste dans le menu, ou la place ne manque pas. */}
            <span className="authb-entier">{nomAffiche(session) ?? pseudo ?? '…'}</span>
            <span className="authb-initiale" aria-hidden="true">
              {(nomAffiche(session) ?? pseudo ?? '?').slice(0, 1)}
            </span>
          </button>
          {/* ═══ LE MENU DU COMPTE, refait le 18 octobre 2026 ═══ Mika : « le
              menu est moche ». Une tete (le portrait, le nom, membre ou
              moderateur), puis les destinations avec leur icone, et la
              deconnexion a part, sous un filet. */}
          {menu && (
            <div className="authb-menu" role="menu">
              <div className="authb-menu-tete">
                <span className="authb-menu-portrait" aria-hidden="true">
                  {avatar ? <img src={avatar} alt="" /> : (nomAffiche(session) ?? pseudo ?? '?').slice(0, 1).toUpperCase()}
                </span>
                <span className="authb-menu-qui">
                  <strong>{nomAffiche(session) ?? pseudo ?? '…'}</strong>
                  <span className={moderateur ? 'authb-menu-role authb-menu-role-modo' : 'authb-menu-role'}>
                    {moderateur ? t.moderateurBadge : t.membreSonaa}
                  </span>
                </span>
              </div>
              <a href="#/profil" role="menuitem" onClick={() => setMenu(false)}>
                <FaIcon icon={faUser} className="authb-menu-icone" />
                {t.monProfil}
              </a>
              <a href="#/profil/sets" role="menuitem" onClick={() => setMenu(false)}>
                <FaIcon icon={faHeadphones} className="authb-menu-icone" />
                {t.mesMixtapesMenu}
              </a>
              <a href="#/profil/evenements" role="menuitem" onClick={() => setMenu(false)}>
                <FaIcon icon={faCalendarPlus} className="authb-menu-icone" />
                {t.ajouterUneSoiree}
              </a>
              {PROPOSITIONS_OUVERTES && (
                <a href="#/propositions" role="menuitem" onClick={() => setMenu(false)}>
                  <FaIcon icon={faLightbulb} className="authb-menu-icone" />
                  {t.mesPropositions}
                </a>
              )}
              {moderateur && (
                <>
                  <hr className="authb-menu-filet" />
                  <a href="#/admin" role="menuitem" onClick={() => setMenu(false)}>
                    <FaIcon icon={faShieldHalved} className="authb-menu-icone" />
                    {t.adminMenu}
                  </a>
                  {PROPOSITIONS_OUVERTES && (
                    /* #/admin n'a jamais existe : la route s'appelle #/moderation
                       depuis le premier jour, et ce lien retombait donc sur la
                       page d'accueil. Meme panne que #/profil avant lui, au meme
                       endroit. */
                    <a href="#/moderation" role="menuitem" onClick={() => setMenu(false)}>
                      <FaIcon icon={faGavel} className="authb-menu-icone" />
                      {t.moderationMenu}
                    </a>
                  )}
                </>
              )}
              <hr className="authb-menu-filet" />
              <button
                role="menuitem"
                className="authb-menu-sortie"
                onClick={() => {
                  setMenu(false);
                  void seDeconnecter();
                }}
              >
                <FaIcon icon={faArrowRightFromBracket} className="authb-menu-icone" />
                {t.deconnexion}
              </button>
            </div>
          )}
        </>
      ) : (
        /* SUR TELEPHONE, UN ROND ET UNE ICONE, COMME LE COMPTE CONNECTE. Le
           mot entier faisait 111 px en francais, et la barre du haut ne
           tenait plus a 320 px : il recouvrait le logo. Le mot reste dans le
           bouton pour l'ordinateur, et dans son nom pour qui lit l'ecran. */
        <button
          className="authb-bouton authb-entrer"
          onClick={() => {
            setMotif(null);
            setMessage(null);
            setMode(modeDOuverture());
            setOuvert(true);
          }}
          aria-label={t.seConnecter}
        >
          <FaIcon icon={faUser} className="authb-entrer-icone" />
          <span className="authb-entrer-mot">{t.seConnecter}</span>
        </button>
      )}
      <MenuHamburger />

      {ouvert && (!connecte || mode === 'nouveau') && (
        <div className="authb-voile" onClick={() => setOuvert(false)}>
          {/* PAR-DESSUS, PAS UNE PAGE À PART : la carte reste visible derrière,
              donc on ne perd pas l'endroit où l'on se trouvait. */}
          <div
            className="authb-panneau"
            role="dialog"
            aria-modal="true"
            aria-label={t.connexion}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="authb-fermer" onClick={() => setOuvert(false)} aria-label={t.fermer}>
              ×
            </button>
            {mode === 'mdp' || mode === 'creer' ? (
              <>
                <div className="authb-onglets" role="tablist" aria-label={t.connexion}>
                  <button type="button" role="tab" aria-selected={mode === 'creer'} onClick={() => { setMode('creer'); setMessage(null); }}>
                    {t.creerUnCompte}
                  </button>
                  <button type="button" role="tab" aria-selected={mode === 'mdp'} onClick={() => { setMode('mdp'); setMessage(null); }}>
                    {t.seConnecter}
                  </button>
                </div>
                <p className="authb-usage">{motif ?? (mode === 'creer' ? t.usageInscription : t.usageConnexion)}</p>
              </>
            ) : (
              <>
                <h2>{mode === 'nouveau' ? t.nouveauMotDePasse : t.connexion}</h2>
                {mode !== 'nouveau' && <p className="authb-usage">{motif ?? t.usageConnexion}</p>}
              </>
            )}

            {mode === 'nouveau' ? (
              <form onSubmit={(e) => void parNouveau(e)}>
                <label htmlFor="authb-mdp">{t.nouveauMotDePasse}</label>
                <input
                  id="authb-mdp"
                  type="password"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  autoComplete="new-password"
                  minLength={MOT_DE_PASSE_MIN}
                  required
                />
                <button type="submit" disabled={envoi === 'envoi'}>
                  {envoi === 'envoi' ? t.envoiEnCours : t.enregistrerMotDePasse}
                </button>
              </form>
            ) : (
              <>
                {/* GOOGLE EN PREMIER, ET C'EST DE L'ARITHMÉTIQUE : le lien par
                    courriel est plafonné pour le site entier. Google n'a pas
                    cette limite. Il est la dans les deux onglets : il cree le
                    compte comme il connecte. */}
                <div className="authb-fournisseurs">
                  <button className="authb-google" onClick={() => void parGoogle()}>
                    <FaIcon icon={faGoogle} className="authb-logo" />
                    {t.continuerGoogle}
                  </button>
                  {actifs.has('facebook') && (
                    <button className="authb-google authb-facebook" onClick={() => void parFournisseur('facebook')}>
                      <FaIcon icon={faFacebook} className="authb-logo" />
                      {t.continuerFacebook}
                    </button>
                  )}
                  {actifs.has('apple') && (
                    <button className="authb-google authb-apple" onClick={() => void parFournisseur('apple')}>
                      <FaIcon icon={faApple} className="authb-logo" />
                      {t.continuerApple}
                    </button>
                  )}
                </div>
                <div className="authb-ou"><span>{mode === 'creer' ? t.ouAvecTonCourriel : t.ou}</span></div>

                {mode === 'mdp' && (
                  <form ref={formulaire} onSubmit={(e) => { e.preventDefault(); void parMotDePasse(false); }}>
                    <label htmlFor="authb-email">{t.tonAdresse}</label>
                    <input
                      id="authb-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.exempleCourriel}
                      autoComplete="email"
                      required
                    />
                    <label htmlFor="authb-mdp">{t.motDePasse}</label>
                    <input
                      id="authb-mdp"
                      type="password"
                      value={motDePasse}
                      onChange={(e) => setMotDePasse(e.target.value)}
                      autoComplete="current-password"
                      minLength={MOT_DE_PASSE_MIN}
                      required
                    />
                    <button type="submit" className="authb-principal" disabled={envoi === 'envoi'}>
                      {envoi === 'envoi' ? t.envoiEnCours : t.seConnecter}
                    </button>
                    {message && <p className="authb-message" role="alert">{message}</p>}
                    <div className="authb-liens">
                      <button type="button" className="authb-lien" onClick={() => { setMode('oubli'); setMessage(null); }}>
                        {t.motDePasseOublie}
                      </button>
                      <button type="button" className="authb-lien" onClick={() => { setMode('lien'); setMessage(null); }}>
                        {t.lienALaPlace}
                      </button>
                    </div>
                  </form>
                )}

                {mode === 'creer' && (
                  <form ref={formulaire} className="authb-creation" onSubmit={(e) => { e.preventDefault(); void parMotDePasse(true); }}>
                    {message && <p className="authb-message" role="alert">{message}</p>}
                    <div className="authb-nom-ligne">
                      <div className="authb-nom-champ">
                        <label htmlFor="authb-prenom">{t.prenom}</label>
                        <input
                          id="authb-prenom"
                          type="text"
                          value={prenom}
                          onChange={(e) => setPrenom(e.target.value)}
                          autoComplete="given-name"
                          maxLength={80}
                          required
                        />
                      </div>
                      <div className="authb-nom-champ">
                        <label htmlFor="authb-nom">{t.nomFamille}</label>
                        <input
                          id="authb-nom"
                          type="text"
                          value={nom}
                          onChange={(e) => setNom(e.target.value)}
                          autoComplete="family-name"
                          maxLength={80}
                          required
                        />
                      </div>
                    </div>
                    <label htmlFor="authb-email">{t.tonAdresse}</label>
                    <input
                      id="authb-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.exempleCourriel}
                      autoComplete="email"
                      required
                    />
                    <label htmlFor="authb-mdp">{t.motDePasse}</label>
                    <input
                      id="authb-mdp"
                      type="password"
                      value={motDePasse}
                      onChange={(e) => setMotDePasse(e.target.value)}
                      autoComplete="new-password"
                      minLength={MOT_DE_PASSE_MIN}
                      required
                    />
                    <button type="submit" className="authb-principal" disabled={envoi === 'envoi'}>
                      {envoi === 'envoi' ? t.envoiEnCours : t.creerMonCompte}
                    </button>
                    <p className="authb-aide">{t.creerCompteUsage}</p>
                  </form>
                )}

                {mode === 'oubli' && (
                  <form onSubmit={(e) => void parOubli(e)}>
                    <label htmlFor="authb-email">{t.tonAdresse}</label>
                    <input
                      id="authb-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.exempleCourriel}
                      autoComplete="email"
                      required
                    />
                    <button type="submit" disabled={envoi === 'envoi'}>
                      {envoi === 'envoi' ? t.envoiEnCours : t.nouveauMotDePasse}
                    </button>
                    <div className="authb-liens">
                      <button type="button" className="authb-lien" onClick={() => { setMode('mdp'); setMessage(null); }}>
                        {t.motDePasseALaPlace}
                      </button>
                    </div>
                  </form>
                )}

                {mode === 'lien' && (envoi === 'parti' ? (
                  <p className="authb-parti">{t.lienParti}</p>
                ) : (
                  <form onSubmit={(e) => void parCourriel(e)}>
                    <label htmlFor="authb-email">{t.tonAdresse}</label>
                    <input
                      id="authb-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.exempleCourriel}
                      autoComplete="email"
                      required
                    />
                    <button type="submit" disabled={envoi === 'envoi'}>
                      {envoi === 'envoi' ? t.envoiEnCours : t.recevoirLien}
                    </button>
                    <div className="authb-liens">
                      <button type="button" className="authb-lien" onClick={() => { setMode('mdp'); setMessage(null); }}>
                        {t.motDePasseALaPlace}
                      </button>
                    </div>
                  </form>
                ))}
              </>
            )}

            {message && mode !== 'mdp' && mode !== 'creer' && <p className="authb-message" role="alert">{message}</p>}

            {/* LA LIGNE SUR LES DONNÉES EST UNE PROMESSE, pas une mention
                légale : elle dit ce que le site fait, et le site le tient. */}
            <p className="authb-donnees">{t.promesseDonnees}</p>
          </div>
        </div>
      )}

      {manqueIdentite && (
        <div className="authb-voile">
          <div className="authb-panneau" role="dialog" aria-modal="true" aria-label={t.identiteTitre}>
            <h2>{t.identiteTitre}</h2>
            <p className="authb-usage">{t.identiteTexte}</p>
            <form onSubmit={(e) => void parIdentite(e)}>
              <div className="authb-nom-ligne">
                <div className="authb-nom-champ">
                  <label htmlFor="authb-id-prenom">{t.prenom}</label>
                  <input
                    id="authb-id-prenom"
                    type="text"
                    value={prenom}
                    onChange={(e) => {
                      setPrenom(e.target.value);
                      setIdentiteErreur(null);
                    }}
                    autoComplete="given-name"
                    autoFocus
                    maxLength={80}
                    required
                  />
                </div>
                <div className="authb-nom-champ">
                  <label htmlFor="authb-id-nom">{t.nomFamille}</label>
                  <input
                    id="authb-id-nom"
                    type="text"
                    value={nom}
                    onChange={(e) => {
                      setNom(e.target.value);
                      setIdentiteErreur(null);
                    }}
                    autoComplete="family-name"
                    maxLength={80}
                    required
                  />
                </div>
              </div>
              <div className="authb-ville">
                <SelecteurVille
                  villes={villes}
                  choisie={villeChoisie}
                  onChoisir={(v) => {
                    setVilleChoisie(v);
                    setIdentiteErreur(null);
                  }}
                  etiquette={t.villeLibelle}
                />
              </div>
              <label htmlFor="authb-id-artiste">{t.nomArtisteFacultatif}</label>
              <input
                id="authb-id-artiste"
                type="text"
                value={nomArtiste}
                onChange={(e) => {
                  setNomArtiste(e.target.value);
                  setIdentiteErreur(null);
                }}
                placeholder={t.exempleArtiste}
                maxLength={80}
              />
              {identiteErreur && <p className="authb-message" role="alert">{identiteErreur}</p>}
              <button type="submit" className="authb-principal" disabled={identiteEnvoi === 'envoi'}>
                {identiteEnvoi === 'envoi' ? t.envoiEnCours : t.continuer}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
