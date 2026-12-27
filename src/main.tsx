import { StrictMode, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/google-sans-flex/wdth.css';
import '@fontsource-variable/big-shoulders-display';
import '@fontsource-variable/geist-mono';
import './design/tokens.css';
import './design/base.css';
import './design/v2.css';
import './design/verre.css';
import './design/parallaxe.css';
import './design/retro.css';
import './design/grain.css';
import { MotionRacine } from './design/mouvement.tsx';
import { LecteurProvider } from './lecture/LecteurContexte.tsx';
import { MARCHAND_ACTIF } from './config.ts';
import { compterLaVisite, enregistrerLeServiceWorker, purgerSiDemande } from './lib/pwa.ts';
import { ancreCourante, ancreEnClair, ancreSuperflue, cheminAligne, hashDuChemin } from './lib/chemins.ts';
import { demarrerMesure } from './lib/mesure.ts';
import { PwaLayer } from './atlas/PwaLayer.tsx';
import { AuthButton } from './atlas/AuthButton.tsx';
import { ouvrirLeStyle } from './atlas/ouvrir-genre.ts';

/* LA PURGE PASSE AVANT TOUT LE RESTE, ET ELLE N'ÉTAIT APPELÉE NULLE PART.

   `?nocache=1` est la sortie de secours : elle désinscrit le service worker,
   vide les caches et recharge sur une URL propre. Elle était écrite,
   documentée, exportée, et jamais appelée : le paramètre ne faisait donc
   strictement rien, alors qu'il annonçait le contraire. C'est exactement le
   genre de porte de secours dont on ne s'aperçoit qu'elle est murée que le
   jour où l'on en a besoin.

   Elle s'exécute AVANT l'enregistrement du worker, sinon on réinstallerait
   celui qu'on vient de retirer. Le chemin normal, lui, reste entièrement
   synchrone : le worker doit prendre la main le plus tôt possible. */
/* Une ancre chiffree par l'app se remet en clair avant toute lecture. */
//ms comment : Address that was encoded by an old Sonaa Studio
const enClair = ancreEnClair(window.location.hash);
if (enClair) window.history.replaceState(null, '', window.location.pathname + window.location.search + enClair);
compterLaVisite();
/* La mesure des pages vues, pour les statistiques : voir lib/mesure.ts. */
demarrerMesure();
/* UN CHEMIN LISIBLE DEVIENT UNE ANCRE. /styles/techno/dub-techno/ est une
   page reelle (voir scripts/prerender.ts) ; l'app, elle, route sur l'ancre.
   On la pose avant de lire l'adresse, le chemin reste dans la barre. */
if (!window.location.hash) {
  const ancre = hashDuChemin(window.location.pathname);
  if (ancre) window.history.replaceState(null, '', window.location.pathname + window.location.search + ancre);
}
/* ET LE CHEMIN SUIT L'ANCRE. Le lien copie dans la barre d'adresse est
   celui qu'on colle sur Facebook, qui ne lit pas l'ancre : il doit nommer
   la page ouverte, pas celle par ou l'on est entre. Voir chemins.ts. */
//ms comment : Last page seen
let derniereAncre = '';
//ms comment : Makes the address match the page
function alignerLeChemin(): void {
  const precedent = window.location.pathname;
  const ancre = ancreCourante();
  const chemin = cheminAligne(ancre, precedent);
  const montree = ancreSuperflue(ancre, chemin) ? '' : window.location.hash;
  if (chemin !== precedent || montree !== window.location.hash) window.history.replaceState(window.history.state, '', chemin + window.location.search + montree);
  derniereAncre = ancre;
  const canonique = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonique && !document.head.querySelector('meta[name="sonaa-introuvable"]')) {
    /* Si la coquille de la racine (canonique /) a ete servie pour une autre
       adresse, ou si la navigation vient de changer de page, le canonique
       suit l'adresse officielle de la page ouverte. */
    if (chemin !== precedent || (canonique.getAttribute('href') === 'https://sonaa.ca/' && chemin !== '/')) {
      const officiel = /^\/(sons|mixtapes)\/$/.test(chemin) ? '/tracks/' : chemin.replace(/^\/sons\//, '/mixtapes/');
      canonique.setAttribute('href', `https://sonaa.ca${officiel}`);
    }
  }
}
alignerLeChemin();
window.addEventListener('hashchange', alignerLeChemin);
/* LE BOUTON PRECEDENT VERS UNE PAGE SANS ANCRE (l'accueil, /studio/) : le
   navigateur n'annonce pas toujours un changement d'ancre. On l'annonce a sa
   place, sinon l'adresse change et la page reste. */
//ms comment : Tells the site that the page changed
const annoncer = (): void => {
  window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: window.location.href, newURL: window.location.href }));
};
window.addEventListener('popstate', () => {
  window.setTimeout(() => {
    if (ancreCourante() !== derniereAncre) annoncer();
  });
});
/* Et « Sonaa Studio » clique depuis /studio/ remonte en haut, sans ajouter une
   deuxieme fois la meme page a l'historique. */
document.addEventListener('click', (e) => {
  if (window.location.hash || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = e.target instanceof Element ? e.target.closest('a')?.getAttribute('href') : null;
  if (!href || href !== ancreCourante()) return;
  e.preventDefault();
  annoncer();
});
if (new URLSearchParams(window.location.search).get('nocache') === '1') {
  /* La page va se recharger : on n'enregistre pas le worker qu'on vient de
     retirer. Le reste de l'application démarre quand même, la purge peut
     échouer et il vaut mieux une page vivante qu'un écran blanc. */
  void purgerSiDemande();
} else {
  enregistrerLeServiceWorker();
}

/* Vue alternative accessible. Chemin de première classe, pas un repli. */
//ms comment : The index
const IndexPage = lazy(() =>
  import('./atlas/IndexPage.tsx').then((module) => ({ default: module.IndexPage }))
);

/* LA BILLETTERIE : achat, billet, organisateur et porte. Voir ADR-129. */
//ms comment : The ticket pages
const BilletteriePage = lazy(() =>
  import('./billetterie/BilletteriePage.tsx').then((module) => ({ default: module.BilletteriePage }))
);
//ms comment : The page for the advertisers
const AnnoncerPage = lazy(() =>
  import('./atlas/AnnoncerPage.tsx').then((module) => ({ default: module.AnnoncerPage }))
);
/* SONAA STUDIO (ADR-136) : le logiciel et ses quarante-cinq plugins. */
//ms comment : The Sonaa Studio pages
const StudioPage = lazy(() =>
  import('./studio/StudioPage.tsx').then((module) => ({ default: module.StudioPage }))
);
//ms comment : The credits
const CreditsPage = lazy(() =>
  import('./atlas/CreditsPage.tsx').then((module) => ({ default: module.CreditsPage }))
);

//ms comment : The page about the site
const AProposPage = lazy(() =>
  import('./atlas/AProposPage.tsx').then((module) => ({ default: module.AProposPage }))
);

/* Contribution. Chargée à la demande : le client Supabase et ces écrans ne
   doivent rien coûter à qui vient seulement écouter l'atlas. */
//ms comment : The suggestions
const PropositionsPage = lazy(() =>
  import('./atlas/PropositionsPage.tsx').then((module) => ({ default: module.PropositionsPage }))
);

//ms comment : The moderation
const ModerationPage = lazy(() =>
  import('./atlas/ModerationPage.tsx').then((module) => ({ default: module.ModerationPage }))
);

//ms comment : The timeline
const ChronologyView = lazy(() =>
  import('./atlas/ChronologyView.tsx').then((module) => ({ default: module.ChronologyView }))
);

/* CHARGEE A LA DEMANDE, comme la chronologie : la carte de chaleur embarque
   son pavage et sa feuille de style, et personne qui ouvre l'atlas ne doit
   les payer. */
//ms comment : The heat map
const HeatmapView = lazy(() =>
  import('./atlas/HeatmapView.tsx').then((module) => ({ default: module.HeatmapView }))
);

/* L'ARBRE, quatrieme vue : l'atlas entier en accordeon deploye. Meme regle
   que les deux precedentes, chargee a la demande. */
//ms comment : The tree
const AccordeonView = lazy(() =>
  import('./atlas/AccordeonView.tsx').then((module) => ({ default: module.AccordeonView }))
);

/* PARCOURIR : la presentation refaite au doigt, en rectangles nommes. Elle
   embarque son propre moteur de lecture, donc elle se charge a la demande
   comme les autres vues secondaires. */
//ms comment : The view to browse the styles
const ParcourirView = lazy(() =>
  import('./atlas/ParcourirView.tsx').then((module) => ({ default: module.ParcourirView }))
);

//ms comment : The profile
const ProfilPage = lazy(() =>
  import('./atlas/ProfilPage.tsx').then((module) => ({ default: module.ProfilPage }))
);

//ms comment : The mixes
const SetsPage = lazy(() =>
  import('./atlas/SetsPage.tsx').then((module) => ({ default: module.SetsPage }))
);

/* ═══ LA COUCHE MARCHANDE ═══ Phase 0, 17 septembre 2026. Les quatre ecrans
   sont differes comme les autres : personne qui vient lire l'atlas ne doit
   payer le panier, et le panier ne coute presque rien tant qu'il est vide. */
//ms comment : The tracks to buy
const TracksPage = lazy(() =>
  import('./marchand/TracksPage.tsx').then((m) => ({ default: m.TracksPage }))
);

/* CE QUE LES DEUX ADRESSES RENDENT TANT QUE RIEN NE SE VEND. Le drapeau est
   dans src/config.ts ; les deux ecrans de vente restent charges a la demande
   et reviennent en le remettant a `true`. */
//ms comment : The page shown while the shop is closed
const MarchandFerme = lazy(() =>
  import('./marchand/MarchandFerme.tsx').then((m) => ({ default: m.MarchandFerme }))
);

/* LES LABELS : la fiche d'un label et la liste de tous. Voir
   atlas/LabelPage.tsx. Differee : elle tire le corpus et les fiches. */
//ms comment : The page of a label
const LabelPage = lazy(() => import('./atlas/LabelPage.tsx').then((m) => ({ default: m.LabelPage })));
//ms comment : The clubs and festivals
const LieuxPage = lazy(() => import('./atlas/LieuxPage.tsx').then((m) => ({ default: m.LieuxPage })));
//ms comment : The cart
const PanierEcran = lazy(() =>
  import('./marchand/PanierEcran.tsx').then((m) => ({ default: m.PanierEcran }))
);
//ms comment : The conditions
const ConditionsPage = lazy(() =>
  import('./atlas/PagesLegales.tsx').then((m) => ({ default: m.ConditionsPage }))
);
//ms comment : The privacy page
const ConfidentialitePage = lazy(() =>
  import('./atlas/PagesLegales.tsx').then((m) => ({ default: m.ConfidentialitePage }))
);
//ms comment : The legal notice
const MentionsPage = lazy(() =>
  import('./atlas/PagesLegales.tsx').then((m) => ({ default: m.MentionsPage }))
);

/* LE CALENDRIER EST CHARGE A LA DEMANDE, comme les autres pages. Il tire la
   liste des styles et parle a la passerelle : rien de tout cela n'a de raison
   de peser sur qui vient seulement lire l'atlas. */
/* LA BARRE DU BAS ET LE MINI LECTEUR NE SONT PAS DIFFERES : ils sont sur
   toutes les pages, petits, et un menu qui arrive apres la page est un menu
   qui saute. */
import { MiniLecteur } from './atlas/MiniLecteur.tsx';
import { RechercheGlobale } from './atlas/RechercheGlobale.tsx';

/* UN MORCEAU DE CODE QUI N'EXISTE PLUS SE RECHARGE, IL NE PLANTE PAS. Une
   page ouverte depuis hier demande un fichier que la publication de ce matin
   a remplace : le navigateur ne le trouve plus. Vite le signale ; on
   recharge, et la page revient a jour. Sans cela, la premiere navigation
   apres une publication montrait un ecran blanc. */
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault();
  window.location.reload();
});

//ms comment : The news
const NewsPage = lazy(() => import('./atlas/NewsPage.tsx').then((m) => ({ default: m.NewsPage })));
//ms comment : The admin
const AdminPage = lazy(() => import('./atlas/AdminPage.tsx').then((m) => ({ default: m.AdminPage })));

//ms comment : The calendar
const CalendrierPage = lazy(() =>
  import('./atlas/CalendrierPage.tsx').then((module) => ({ default: module.CalendrierPage }))
);
/* L'ACCUEIL, A LA RACINE DEPUIS LE 8 OCTOBRE 2026. Voir src/accueil/. */
//ms comment : The home page
const Accueil = lazy(() => import('./accueil/Accueil.tsx').then((m) => ({ default: m.Accueil })));

/* LES DECKS SONT PARTIS SUR MAUDITEMACHINE.COM le 4 octobre 2026, ou ils
   sont devenus une machine en trois dimensions a cote du MM-RYTM et du
   MM-ARP (ADR-101). Une adresse publiee ne se retire pas, elle se redirige :
   #/decks et l'ancienne #/platines menent la-bas, directement sur la
   machine (?m=dj ouvre le site sur MM-DECKS, depuis le 4 octobre). */
//ms comment : Address of the decks, now on another site
const ADRESSE_DES_DECKS = 'https://mauditemachine.com/?m=dj';
//ms comment : Whether the address asks for the decks
const versLesDecks = (): boolean => /^#\/(decks|platines)\b/.test(window.location.hash);
if (versLesDecks()) window.location.replace(ADRESSE_DES_DECKS);
window.addEventListener('hashchange', () => {
  if (versLesDecks()) window.location.replace(ADRESSE_DES_DECKS);
});

//ms comment : Element where the site is drawn
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Élément racine introuvable.');
}

//ms comment : Every page of the site
type Route = 'accueil' | 'labels' | 'clubs' | 'index' | 'credits' | 'apropos' | 'propositions' | 'moderation' | 'chronologie' | 'heatmap' | 'arbre' | 'parcourir' | 'profil' | 'tracks' | 'boutique' | 'panier' | 'conditions' | 'confidentialite' | 'mentions' | 'calendrier' | 'news' | 'admin' | 'annoncer' | 'billetterie' | 'studio';

//ms comment : Page asked by the address
const routeOf = (): Route => {
  if (window.location.hash.startsWith('#/index')) return 'index';
  if (window.location.hash.startsWith('#/credits')) return 'credits';
  if (window.location.hash.startsWith('#/a-propos')) return 'apropos';
  if (window.location.hash.startsWith('#/propositions')) return 'propositions';
  if (window.location.hash.startsWith('#/moderation')) return 'moderation';
  if (window.location.hash.startsWith('#/chronologie')) return 'chronologie';
  if (window.location.hash.startsWith('#/heatmap')) return 'heatmap';
  if (window.location.hash.startsWith('#/arbre')) return 'arbre';
  if (window.location.hash.startsWith('#/parcourir')) return 'parcourir';
  /* #/profil existait dans le menu du compte depuis longtemps et ne menait
     nulle part : la route manquait, le clic retombait sur la carte. */
  if (window.location.hash.startsWith('#/profil')) return 'profil';
  if (window.location.hash.startsWith('#/calendrier')) return 'calendrier';
  if (window.location.hash.startsWith('#/news')) return 'news';
  if (window.location.hash.startsWith('#/admin')) return 'admin';
  if (window.location.hash.startsWith('#/annoncer')) return 'annoncer';
  if (/^#\/(billets?|organisateur|porte)\b/.test(window.location.hash)) return 'billetterie';
  /* LES EMPLOIS ONT QUITTE LE SITE le 26 decembre 2026 (ADR-139) : un vieux
     lien ouvre l'accueil. */
  if (window.location.hash.startsWith('#/emplois')) return 'accueil';
  if (ancreCourante().startsWith('#/studio')) return 'studio';
  /* TRACKS, ET SES DEUX ANCIENS NOMS QUI Y MENENT TOUJOURS : #/sets, puis
     #/mixtapes jusqu'au 26 decembre 2026 (ADR-144). Ils sont dans des liens
     partages et dans les pages deja indexees. Une adresse publiee ne se
     retire pas, elle se redirige. */
  if (/^#\/(tracks|mixtapes|sets)/.test(window.location.hash)) return 'tracks';
  /* La vente, fermee : voir src/config.ts. */
  if (window.location.hash.startsWith('#/boutique')) return 'boutique';
  if (window.location.hash.startsWith('#/labels')) return 'labels';
  if (window.location.hash.startsWith('#/clubs')) return 'clubs';
  if (window.location.hash.startsWith('#/panier')) return 'panier';
  if (window.location.hash.startsWith('#/conditions')) return 'conditions';
  if (window.location.hash.startsWith('#/confidentialite')) return 'confidentialite';
  if (window.location.hash.startsWith('#/mentions')) return 'mentions';
  /* LA CARTE EN TROIS DIMENSIONS EST SUPPRIMEE (Mika, le 9 novembre 2026 :
     « je veux plus la voir »). Son ancienne adresse, #/carte, mene aux
     styles, qui montrent le meme corpus en pages qui se lisent. */
  if (window.location.hash.startsWith('#/carte')) {
    window.history.replaceState(null, '', '#/parcourir');
    return 'parcourir';
  }
  /* LA RACINE MENE A L'ACCUEIL depuis le 8 octobre 2026. Elle menait au
     calendrier depuis le 7 septembre (« ce qu'on vient chercher en arrivant,
     c'est ce qui se joue ce soir ») ; Mika veut maintenant une porte qui
     montre toutes les pieces, le calendrier en premier. Il garde son
     adresse, #/calendrier, et sa place en tete du menu. Toute ancre
     inconnue tombe aussi ici, comme elle tombait sur le calendrier. */
  return 'accueil';
};

/* Aucune vue ne porte plus de scene WebGL depuis la suppression de la carte
   en trois dimensions : un changement de route ne recharge jamais la page. */
//ms comment : The whole site
function App() {
  //ms comment : Page shown
  const [route, setRoute] = useState<Route>(routeOf);
  //ms comment : The same, read by the listeners
  const routeRef = useRef(route);
  routeRef.current = route;

  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reacts when the value changes
    const auChangement = (): void => {
      const next = routeOf();
      const actuelle = routeRef.current;
      if (next === actuelle) return;
      setRoute(next);
    };
    window.addEventListener('hashchange', auChangement);
    return () => window.removeEventListener('hashchange', auChangement);
  }, []);

  /* UNE PAGE NOUVELLE S'OUVRE EN HAUT. Mika, le 2 octobre 2026 : « quand on
     change de bouton en bas, des fois le menu remonte et ca casse la
     navigation ». La page suivante gardait la position de defilement de la
     precedente : de News descendu a 1500 px, le calendrier s'ouvrait a
     391 px, au milieu de rien. Sur iPhone, Safari redeploie alors sa barre
     d'adresse en cours de route, et la barre du bas saute avec elle. Avant
     la peinture, pour que la page n'apparaisse jamais ailleurs qu'en haut. */
  //ms comment : True until the first change of page
  const premiereRoute = useRef(true);
  //ms comment : Starts a new page at the top
  useLayoutEffect(() => {
    if (premiereRoute.current) {
      premiereRoute.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <StrictMode>
    <MotionRacine>
    <LecteurProvider>
      <Suspense fallback={null}>
        {route === 'index' ? (
          <IndexPage />
        ) : route === 'credits' ? (
          <CreditsPage />
        ) : route === 'apropos' ? (
          <AProposPage />
        ) : route === 'propositions' ? (
          <PropositionsPage />
        ) : route === 'moderation' ? (
          <ModerationPage />
        ) : route === 'chronologie' ? (
          <ChronologyView onOpen={ouvrirLeStyle} />
        ) : route === 'heatmap' ? (
          <HeatmapView onOpen={ouvrirLeStyle} />
        ) : route === 'arbre' ? (
          <AccordeonView onOpen={ouvrirLeStyle} />
        ) : route === 'profil' ? (
          <ProfilPage />
        ) : route === 'tracks' ? (
          <SetsPage />
        ) : route === 'boutique' ? (
          MARCHAND_ACTIF ? <TracksPage /> : <MarchandFerme />
        ) : route === 'labels' ? (
          <LabelPage />
        ) : route === 'clubs' ? (
          <LieuxPage />
        ) : route === 'panier' ? (
          MARCHAND_ACTIF ? <PanierEcran /> : <MarchandFerme />
        ) : route === 'conditions' ? (
          <ConditionsPage />
        ) : route === 'confidentialite' ? (
          <ConfidentialitePage />
        ) : route === 'mentions' ? (
          <MentionsPage />
        ) : route === 'calendrier' ? (
          <CalendrierPage />
        ) : route === 'accueil' ? (
          <Accueil />
        ) : route === 'news' ? (
          <NewsPage />
        ) : route === 'admin' ? (
          <AdminPage />
        ) : route === 'billetterie' ? (
          <BilletteriePage />
        ) : route === 'annoncer' ? (
          <AnnoncerPage />
        ) : route === 'studio' ? (
          <StudioPage />
        ) : (
          <ParcourirView />
        )}
      </Suspense>
      {/* Hors de toute page : on doit pouvoir se connecter depuis n'importe
          quelle vue, pas seulement depuis l'atlas. */}
      <AuthButton />
      {/* LE SON VIT ICI, HORS DES ROUTES : c'est ce qui lui permet de rester
          quand la page change. La barre d'onglets du bas est retiree depuis
          le 9 novembre 2026 : au telephone, tout passe par le menu hamburger
          (ADR-116). */}
      <MiniLecteur />
      <RechercheGlobale />
      {/* Hors du Suspense : un bandeau « hors ligne » doit pouvoir s'afficher
          même si le chunk de la page en cours n'a pas pu être chargé. */}
      <PwaLayer />
    </LecteurProvider>
    </MotionRacine>
  </StrictMode>
  );
}

createRoot(rootElement).render(<App />);
/* Force rebuild 1786862135 */
