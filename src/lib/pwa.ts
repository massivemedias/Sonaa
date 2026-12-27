/* Le service worker, l'état du réseau, et la mémoire des visites.

   Trois choses très simples, réunies ici pour que l'interface n'ait à
   connaître ni l'API du service worker ni le format de ce qu'on stocke. */

import { registerSW } from 'virtual:pwa-register';

/* ------------------------------------------------ mise à jour disponible */

//ms comment : Something that follows the updates
type Ecouteur = (disponible: boolean) => void;
//ms comment : Everything that follows them
const ecouteurs = new Set<Ecouteur>();
//ms comment : True when an update waits
let miseAJourPrete = false;
//ms comment : How to install it
let appliquer: ((recharger?: boolean) => Promise<void>) | null = null;

//ms comment : Follows the updates, and returns how to stop
export function surMiseAJour(e: Ecouteur): () => void {
  ecouteurs.add(e);
  e(miseAJourPrete);
  return () => ecouteurs.delete(e);
}

/** Applique la version en attente et recharge. Déclenché par la bannière.

    TROIS CHEMINS, DU PLUS PROPRE AU PLUS BRUTAL, et le dernier aboutit
    toujours.

    Le chemin normal passe par la bibliothèque : elle demande au worker en
    attente de prendre la main, et recharge quand il l'a prise. Il marche, il
    est mesuré : sur deux versions réellement servies, le contenu passe de
    l'une à l'autre en moins d'une seconde.

    Mais il repose sur un événement du navigateur, `controllerchange`, et
    signalé par Mika : « je clique, rien ne se passe ». Un bouton de mise à
    jour qui échoue en silence est pire que pas de bouton du tout, parce qu'on
    juge ensuite des corrections sur une version qu'on n'a jamais chargée.

    On ajoute donc deux filets. D'abord on parle NOUS-MÊMES au worker en
    attente : si l'événement de la bibliothèque ne part pas, le message, lui,
    part. Ensuite, si la page est toujours là trois secondes plus tard, on
    recharge de force. Une seconde de trop vaut mieux qu'une version périmée
    qu'on croit à jour. */
//ms comment : Installs the update and loads the page again
export async function appliquerLaMiseAJour(): Promise<void> {
  const filet = window.setTimeout(() => {
    window.location.reload();
  }, 3000);

  /* Le message direct, en plus de celui de la bibliothèque : deux façons de
     dire la même chose au même worker, et il suffit qu'une passe. */
  try {
    if ('serviceWorker' in navigator) {
      const r = await navigator.serviceWorker.getRegistration();
      r?.waiting?.postMessage({ type: 'SKIP_WAITING' });
    }
  } catch {
    /* Sans registration accessible, le filet de trois secondes reste. */
  }

  try {
    await appliquer?.(true);
  } catch {
    /* Idem : on ne laisse pas une exception annuler le rechargement. */
  }
  void filet; // annulé de fait par le rechargement, jamais par nous.
}

/* SORTIE DE SECOURS : ?nocache=1

   Le service worker sert une version en cache et n'installe la suivante
   qu'apres confirmation. C'est le comportement voulu, mais il a un cout :
   tant que personne ne clique sur la banniere, on regarde une vieille
   version, et on peut juger une correction qu'on n'a jamais chargee.

   Cette porte ouvre la version reelle sans passer par la banniere : elle
   desinscrit le service worker, vide les caches, et recharge sur une URL
   propre. A garder meme quand tout va bien : le jour ou l'on doute de ce
   qu'on regarde, il faut pouvoir en sortir sans ouvrir les outils du
   navigateur. */
//ms comment : Empties what the browser kept, when the address asks for it
export async function purgerSiDemande(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('nocache') !== '1') return false;

  try {
    if ('serviceWorker' in navigator) {
      const enregistres = await navigator.serviceWorker.getRegistrations();
      await Promise.all(enregistres.map((r) => r.unregister()));
    }
    if ('caches' in window) {
      const cles = await caches.keys();
      await Promise.all(cles.map((k) => caches.delete(k)));
    }
  } catch {
    /* Si la purge echoue, on recharge quand meme : une page servie par un
       cache recalcitrant vaut mieux qu'une page bloquee sur une erreur. */
  }

  /* On retire le parametre avant de recharger, sinon la purge se rejoue a
     chaque visite et le mode hors ligne ne s'installe jamais. */
  params.delete('nocache');
  const reste = params.toString();
  window.location.replace(
    window.location.pathname + (reste ? '?' + reste : '') + window.location.hash
  );
  return true;
}

//ms comment : Starts the part that works without a connection
export function enregistrerLeServiceWorker(): void {
  /* En développement, aucun service worker : un cache qui survit aux
     rechargements pendant qu'on modifie le code fait perdre plus de temps
     qu'il n'en fait gagner. Et pour un robot de moteur de recherche, aucun
     service worker non plus : il doit toujours recevoir la page HTML
     pre-rendue du serveur, jamais la coquille mise en cache. */
  if (import.meta.env.DEV) return;
  if (typeof navigator !== 'undefined' && /bot|crawl|spider|slurp|googleother|inspectiontool|lighthouse/i.test(navigator.userAgent)) {
    return;
  }

  appliquer = registerSW({
    /* On demande au service worker de verifier une mise a jour toutes les
       dix minutes, en plus du controle au chargement. Sans cela, un onglet
       laisse ouvert peut servir la meme version pendant des jours. */
    onRegisteredSW(_url, r) {
      if (!r) return;
      window.setInterval(() => void r.update(), 10 * 60 * 1000);
    },
    onNeedRefresh() {
      miseAJourPrete = true;
      for (const e of ecouteurs) e(true);
    },
    onOfflineReady() {
      /* Rien à annoncer : le site marchait déjà. Une bulle « prêt hors
         ligne » à la première visite interrompt sans rien apprendre. */
    },
  });
}

/* --------------------------------------------------------- état du réseau */

//ms comment : Something that follows the connection
type EcouteurReseau = (enLigne: boolean) => void;
//ms comment : Everything that follows it
const ecouteursReseau = new Set<EcouteurReseau>();

//ms comment : Follows the connection, and returns how to stop
export function surEtatDuReseau(e: EcouteurReseau): () => void {
  ecouteursReseau.add(e);
  e(navigator.onLine);
  return () => ecouteursReseau.delete(e);
}

if (typeof window !== 'undefined') {
  const dire = () => {
    for (const e of ecouteursReseau) e(navigator.onLine);
  };
  window.addEventListener('online', dire);
  window.addEventListener('offline', dire);
}

/* ------------------------------------------------------- nombre de visites */

//ms comment : Where the number of visits is kept
const CLE_VISITES = 'sonaa-visites';
//ms comment : Where a refusal to install is kept
const CLE_INSTALL_REFUSEE = 'sonaa-installation-refusee';

/** Incrémente et rend le compte de visites. Appelé une fois au démarrage. */
//ms comment : Adds one to the visits
export function compterLaVisite(): number {
  try {
    const n = Number(localStorage.getItem(CLE_VISITES) ?? '0') + 1;
    localStorage.setItem(CLE_VISITES, String(n));
    return n;
  } catch {
    return 1; // Navigation privée : on ne proposera jamais l'installation.
  }
}

//ms comment : Number of visits
export function nombreDeVisites(): number {
  try {
    return Number(localStorage.getItem(CLE_VISITES) ?? '0');
  } catch {
    return 0;
  }
}

//ms comment : Whether the visitor refused to install
export function installationRefusee(): boolean {
  try {
    return localStorage.getItem(CLE_INSTALL_REFUSEE) === 'oui';
  } catch {
    return false;
  }
}

/** Un refus est définitif. Redemander à chaque visite est ce qui rend ces
    invites détestées ; on ne pose la question qu'une fois. */
//ms comment : Keeps the refusal
export function memoriserLeRefus(): void {
  try {
    localStorage.setItem(CLE_INSTALL_REFUSEE, 'oui');
  } catch {
    /* sans stockage, on ne peut pas mémoriser : on s'abstiendra plutôt que
       d'insister, la condition de visites ne sera jamais remplie non plus. */
  }
}

/* ------------------------------------------------------- déjà installée ? */

//ms comment : Whether the site is already installed as an app
export function dejaInstallee(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    /* Safari iOS n'implémente pas display-mode et expose ce drapeau. */
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

//ms comment : Whether it is an iPhone or an iPad
export function estIOS(): boolean {
  const ua = navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    /* iPadOS se présente comme un Mac depuis la version 13 ; le point
       tactile est ce qui le distingue d'un vrai Mac. */
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}
