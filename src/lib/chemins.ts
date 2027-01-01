/* LES ADRESSES LISIBLES DU SITE, POUR LES MOTEURS DE RECHERCHE ET POUR LES
 * GENS QUI PARTAGENT UN LIEN.
 *
 * Mika, le 14 septembre 2026 : « fais du referencement de fou, je veux du
 * monde sur le site ». Le site vivait sur des ancres (#/parcourir/2/12) :
 * pour un moteur de recherche, tout le site etait UNE page, la racine, et
 * rien de ce qui fait sa valeur (219 fiches de styles, les cours, les
 * soirees, les sets) n'existait.
 *
 * Chaque style a donc un chemin, /styles/techno/dub-techno/, que la
 * construction du site rend en vraie page HTML (scripts/prerender.ts) avec
 * son contenu. Quand l'app demarre sur ce chemin sans ancre, elle traduit
 * le chemin en ancre et continue comme avant : le chemin reste dans la
 * barre d'adresse, l'ancre le suit. Une seule table de correspondance, ici,
 * partagee par l'app et par le pre-rendu : un slug qui differerait entre
 * les deux ferait des pages que l'app ne saurait pas ouvrir. */

/* LA TABLE EST LUE, PAS CALCULEE, ET C'EST TOUT L'INTERET.
 *
 * Elle etait construite ici a partir de `structures.ts`, donc du corpus. Or
 * `main.tsx` appelle `hashDuChemin` au demarrage : le corpus entier, 1254 Ko
 * minifies, entrait dans le bundle d'entree de chaque page pour une fonction
 * qui ne lit que des noms de dossiers. Mesure le 21 septembre 2026 : 72 pour
 * cent du poids de l'entree.
 *
 * La table fait maintenant onze kilo-octets et se regenere a chaque build
 * (scripts/generer-chemins-styles.ts). Le corpus reste dans le morceau que la
 * page des styles charge a la demande. */
import CHEMINS_STYLES from '../data/chemins-styles.json';
import { aSonGuide } from '../studio/rtfm/guides.ts';
import { familleEstValide, guideParId, guideParSlug, pluginDeLAdresse } from '../studio/seo-guides.ts';
import { cheminFestival2027, filtre2027DuSegment } from './festivals-2027-chemins.ts';

//ms comment : Valid event family slugs matching the 14 families without importing the corpus
const FAMILLES_SOIREES_SLUGS = new Set([
  'disco',
  'house',
  'techno',
  'minimal',
  'trance',
  'psy',
  'industrial',
  'roots',
  'breaks',
  'bass',
  'electro',
  'hardcore',
  'ambient',
  'downtempo',
]);

//ms comment : Address of the site
export const ORIGINE = 'https://sonaa.ca';

/** « Dub Techno » devient « dub-techno » : minuscules, sans accent, un tiret
    entre les mots, rien d'autre. */
//ms comment : Turns a name into a piece of address
export function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' et ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

//ms comment : The address of a style
export interface CheminStyle {
  //ms comment : Path of the page or file
  readonly chemin: string;
  //ms comment : Part of the address after the #
  readonly hash: string;
  //ms comment : Number of its family
  readonly fi: number;
  //ms comment : Number of the style, null for a family
  readonly gl: number | null;
}

/** Tous les chemins de styles : les familles puis chaque genre. Lus dans la
    table, dont l'ordre est celui du corpus au moment du build. */
//ms comment : Addresses of every family and style
export function cheminsDesStyles(): CheminStyle[] {
  return Object.entries(CHEMINS_STYLES as Record<string, string>).map(([chemin, hash]) => {
    const bouts = hash.slice('#/parcourir/'.length).split('/');
    const fi = Number(bouts[0]);
    const gl = bouts.length > 1 ? Number(bouts[1]) : null;
    return { chemin, hash, fi, gl };
  });
}

/** LES MEMES PAGES EN ANGLAIS vivent sous /en/ : /en/styles/techno/dub-techno/.
    Meme ancre, meme contenu de l'app, la langue de l'interface en plus
    (langue.ts lit ce prefixe quand rien n'a ete choisi). */
//ms comment : Start of the English addresses
export const PREFIXE_ANGLAIS = '/en';

//ms comment : Language of an address
export function langueDuChemin(chemin: string): 'fr' | 'en' {
  return chemin === PREFIXE_ANGLAIS || chemin.startsWith(`${PREFIXE_ANGLAIS}/`) ? 'en' : 'fr';
}

//ms comment : Routes that have a pre-rendered English twin under /en/
const ROUTES_AVEC_EN = /^\/(?:$|styles\/|soirees\/|news\/|labels\/|clubs\/|festivals\/|studio\/)/;

//ms comment : Language imposed by a URL path and anchor, or null on the bare root
export function langueDeLAdresse(chemin: string, hash = ''): 'fr' | 'en' | null {
  if (langueDuChemin(chemin) === 'en') return 'en';
  const estRacine = chemin === '' || chemin === '/';
  const estAncreRacine = !hash.startsWith('#/') || hash === '#/' || /^#\/accueil(?:[/?]|$)/.test(hash);
  if (estRacine && estAncreRacine) return null;
  return 'fr';
}

/* L'AIDE ET LA COMMANDE (ADR-154) ont un nom d'adresse par langue. */
//ms comment : Studio pages whose address differs in English: page, French slug, English slug
const PAGES_STUDIO = [
  { page: 'aide', fr: 'aide', en: 'help' },
  { page: 'obtenir', fr: 'obtenir', en: 'get' },
  { page: 'morceau', fr: 'premiere-track', en: 'first-track' },
] as const;

/* « TON PREMIER MORCEAU » S'APPELLE « TA PREMIERE TRACK » depuis le 31
   decembre 2026 (Mika). L'adresse d'avant a ete donnee : elle ouvre la meme page. */
//ms comment : Older addresses of Studio pages that still open them: old slug, new slug
const ANCIENNES_PAGES_STUDIO: Readonly<Record<string, string>> = { 'premier-morceau': 'premiere-track' };

//ms comment : Studio page for a slug, in French or English, older slugs included
function pageStudioDuNom(nom: string | undefined): (typeof PAGES_STUDIO)[number] | undefined {
  const vrai = nom === undefined ? undefined : (ANCIENNES_PAGES_STUDIO[nom] ?? nom);
  return PAGES_STUDIO.find((x) => x.fr === vrai || x.en === vrai);
}

//ms comment : Returns the twin path for the target language, handling Studio guide slugs
export function cheminDansLangue(chemin: string, cible: 'fr' | 'en'): string {
  const sansPrefixe = langueDuChemin(chemin) === 'en' ? chemin.slice(PREFIXE_ANGLAIS.length) || '/' : chemin || '/';
  const nu = sansPrefixe.endsWith('/') ? sansPrefixe.replace(/\/+$/, '/') : `${sansPrefixe}/`;
  const studioGuide = nu.match(/^\/studio\/([a-z0-9-]+)\/$/);
  if (studioGuide) {
    const g = guideParSlug(studioGuide[1] ?? '');
    if (g) return cible === 'en' ? `${PREFIXE_ANGLAIS}/studio/${g.slugEn}/` : `/studio/${g.slugFr}/`;
    const p = pageStudioDuNom(studioGuide[1]);
    if (p) return cible === 'en' ? `${PREFIXE_ANGLAIS}/studio/${p.en}/` : `/studio/${p.fr}/`;
  }
  const fest2027 = nu.match(/^\/festivals\/2027\/([a-z0-9-]+)\/$/);
  if (fest2027) {
    const f = filtre2027DuSegment(fest2027[1] ?? '');
    if (f) return cheminFestival2027(f, cible);
  }
  if (cible === 'fr') return nu;
  const estSoireeUnitaire = /^\/soirees\/[a-z-]+\/[0-9a-f-]{36}\/$/.test(nu);
  if (ROUTES_AVEC_EN.test(nu) && !estSoireeUnitaire) return `${PREFIXE_ANGLAIS}${nu}`;
  return `${PREFIXE_ANGLAIS}/`;
}

/** L'ancre qui correspond a un chemin, ou null si le chemin n'est pas un
    chemin du site. Le pre-rendu ecrit ces chemins ; l'app les relit. */
//ms comment : Page for an address, or null when it is not one of ours
export function hashDuChemin(chemin: string): string | null {
  /* LA BARRE FINALE EST AJOUTEE SI ELLE MANQUE. Les adresses ecrites par le
     pre-rendu la portent toujours, et l'hebergeur redirige vers elle, mais
     un lien copie a la main ou un service worker qui sert la coquille peut
     arriver sans : la traduction repondait alors null et la page tombait sur
     le calendrier. */
  const nu = langueDuChemin(chemin) === 'en' ? chemin.slice(PREFIXE_ANGLAIS.length) || '/' : chemin;
  const c = nu.endsWith('/') ? nu.replace(/\/+$/, '/') : `${nu}/`;
  if (c === '/styles/') return '#/parcourir';
  /* LES LABELS, depuis le 1er octobre 2026 : /labels/ et /labels/<slug>/. */
  if (c === '/labels/') return '#/labels';
  if (c === '/clubs/') return '#/clubs';
  /* UNE PAGE PAR VILLE DE L'ATLAS, depuis le 13 novembre 2026 :
     /clubs/berlin-de/ ouvre l'atlas sur Berlin. */
  const club = c.match(/^\/clubs\/([a-z]+-[a-z]{2})\/$/);
  if (club) return `#/clubs?city=${club[1]}`;
  /* UNE PAGE PAR LIEU ET PAR FESTIVAL, depuis le 19 decembre 2026 :
     /clubs/<ville>/<lieu>/ et /festivals/<festival>/ ouvrent l'atlas sur la
     fiche. Les noms de lieux et de festivals sont les plus cherches du
     domaine (Igloofest, Piknic Electronik, Berghain). */
  const lieu = c.match(/^\/clubs\/([a-z]+-[a-z]{2})\/([a-z0-9-]+)\/$/);
  if (lieu) return `#/clubs?city=${lieu[1]}&lieu=${lieu[2]}`;
  if (c === '/festivals/') return '#/clubs?type=festival';
  const fest2027 = c.match(/^\/festivals\/2027\/([a-z0-9-]+)\/$/);
  if (fest2027) {
    const f = filtre2027DuSegment(fest2027[1] ?? '');
    if (f) {
      return f.genre === 'pays'
        ? `#/clubs?type=festival&pays2027=${f.code}`
        : `#/clubs?type=festival&mois2027=${f.mois}`;
    }
  }
  const festival = c.match(/^\/festivals\/([a-z0-9-]+)\/$/);
  if (festival) return `#/clubs?festival=${festival[1]}`;
  const label = c.match(/^\/labels\/([a-z0-9-]+)\/$/);
  if (label) return `#/labels/${label[1]}`;
  const style = (CHEMINS_STYLES as Record<string, string>)[c];
  if (style) return style;
  /* /soirees/montreal-ca/, /soirees/montreal-ca/techno/ (une famille) et
     /soirees/montreal-ca/<id>/ (une soiree) ouvrent tous le calendrier de la
     ville ; une famille connue est passee en parametre pour garder son filtre. */
  const soireeFamille = c.match(/^\/soirees\/([a-z-]+)\/([a-z]+)\/$/);
  if (soireeFamille && FAMILLES_SOIREES_SLUGS.has(soireeFamille[2] ?? '')) {
    return `#/calendrier?city=${soireeFamille[1]}&famille=${soireeFamille[2]}`;
  }
  const soiree = c.match(/^\/soirees\/([a-z-]+)\/(?:[^/]+\/)?$/);
  if (soiree) return `#/calendrier?city=${soiree[1]}`;
  if (c.startsWith('/soirees/')) return '#/calendrier';
  /* LES MIXTAPES ONT DEUX CHEMINS, ET C'EST VOULU. /mixtapes/ est le nom
     depuis le 17 septembre 2026 ; /sons/ etait le sien depuis le 14 et se
     trouve dans les 780 pages deja soumises a Google et a Bing. Les deux
     ouvrent la meme page, et le pre-rendu dit laquelle est la bonne par un
     canonique. Retirer une adresse publiee coute une semaine de reindexation
     pour rien. */
  /* LES ARTISTES, depuis le 27 octobre 2026 : /artistes/<compte>/. */
  const artiste = c.match(/^\/artistes\/([0-9a-f-]{36})\/$/);
  if (artiste) return `#/mixtapes/a/${artiste[1]}`;
  const mixtape = c.match(/^\/(?:mixtapes|sons)\/([0-9a-f-]{36})\/$/);
  if (mixtape) return `#/mixtapes/${mixtape[1]}`;
  /* LA SECTION S'APPELLE TRACKS depuis le 26 decembre 2026 (Mika, ADR-144) :
     elle tient les mixtapes et les morceaux. La liste est a /tracks/, un
     morceau a /tracks/<id>/ ; une mixtape garde son adresse. */
  const morceau = c.match(/^\/tracks\/([0-9a-f-]{36})\/$/);
  if (morceau) return `#/tracks/${morceau[1]}`;
  if (c === '/tracks/' || c === '/mixtapes/' || c === '/sons/') return '#/tracks';
  if (c === '/panier/') return '#/panier';
  if (c === '/conditions/') return '#/conditions';
  if (c === '/confidentialite/') return '#/confidentialite';
  if (c === '/mentions/') return '#/mentions';
  if (c === '/annoncer/') return '#/annoncer';
  if (c === '/studio/') return '#/studio';
  /* LES PAGES SEO DE SONAA STUDIO (ADR-146) : guides, familles et fiches
     plugins. Une seule table partagee avec scripts/prerender.ts. */
  const studioFamille = c.match(/^\/studio\/famille\/([a-z-]+)\/$/);
  if (studioFamille && familleEstValide(studioFamille[1] ?? '')) return `#/studio/famille/${studioFamille[1]}`;
  const studioPlugin = c.match(/^\/studio\/plugin\/([a-z-]+)\/$/);
  const pluginLu = studioPlugin && pluginDeLAdresse(studioPlugin[1] ?? '');
  if (pluginLu) return `#/studio/plugin/${pluginLu}`;
  const studioPage = c.match(/^\/studio\/([a-z-]+)\/$/)?.[1];
  const pageLue = pageStudioDuNom(studioPage);
  if (pageLue) return `#/studio/${pageLue.page}`;
  /* LE RTFM (ADR-155) : son accueil, et une page par guide deja ecrit. */
  if (c === '/studio/rtfm/') return '#/studio/rtfm';
  const rtfm = c.match(/^\/studio\/rtfm\/([a-z0-9-]+)\/$/);
  if (rtfm && aSonGuide(rtfm[1] ?? '')) return `#/studio/rtfm/${rtfm[1]}`;
  const studioGuide = c.match(/^\/studio\/([a-z0-9-]+)\/$/);
  if (studioGuide) {
    const g = guideParSlug(studioGuide[1] ?? '');
    if (g) return `#/studio/guide/${g.id}`;
  }
  /* Les emplois ont quitte le site (ADR-139) : leurs vieilles adresses, encore
     dans des moteurs, ouvrent l'accueil. */
  if (c.startsWith('/emplois/')) return '#/';
  if (c === '/news/') return '#/news';
  /* LES NEWS PAR MARQUE, depuis le 27 octobre 2026 : /news/marques/,
     /news/marques/<marque>/ et /news/marques/<marque>/<machine>/. */
  if (c === '/news/marques/') return '#/news/marques';
  const marque = c.match(/^\/news\/marques\/([a-z0-9-]+)\/(?:([a-z0-9-]+)\/)?$/);
  if (marque) return `#/news/marques/${marque[1]}${marque[2] ? `/${marque[2]}` : ''}`;
  return null;
}

/* ═══ ET DANS L'AUTRE SENS : LE CHEMIN D'UNE ANCRE ═══

   Mika, le 27 octobre 2026 : une mixtape partagee sur Facebook affichait la
   couverture de l'evenement au lieu de la mixtape. Le lien copie dans la
   barre d'adresse etait sonaa.ca/#/mixtapes/<id>, et un robot de partage
   ne lit jamais ce qui suit le croisillon : pour lui, c'etait l'accueil.

   La page a partager existe pourtant, /mixtapes/<id>/, avec son titre et sa
   pochette (scripts/prerender.ts). L'app y met donc le chemin a chaque
   changement d'ancre, et l'adresse copiee porte toujours la page ouverte. */

//ms comment : Anchor of each style, made once
let ancresDesStyles: Map<string, string> | null = null;

/** Le chemin de la page qu'ouvre une ancre, ou la racine si l'ancre n'a pas
    de page a elle. Le calendrier rend la racine en francais, et /en/soirees/
    en anglais. */
//ms comment : Address of the page opened by an anchor, in the chosen language
export function cheminDuHash(hash: string, cible: 'fr' | 'en' = 'fr'): string {
  const [base = '', query = ''] = hash.split('?');
  //ms comment : Strips trailing slashes so ChatGPT links like #/calendrier/ or #/clubs/ resolve cleanly
  const basePropre = base.replace(/\/+$/, '');
  const versLangue = (cheminFr: string): string => (cible === 'en' ? cheminDansLangue(cheminFr, 'en') : cheminFr);
  if (basePropre === '#/calendrier') {
    const q = new URLSearchParams(query);
    const ville = q.get('city');
    const famille = q.get('famille');
    if (ville && /^[a-z]+-[a-z]{2}$/.test(ville) && famille && FAMILLES_SOIREES_SLUGS.has(famille)) {
      return versLangue(`/soirees/${ville}/${famille}/`);
    }
    if (cible === 'en') {
      if (ville && /^[a-z]+-[a-z]{2}$/.test(ville)) return `${PREFIXE_ANGLAIS}/soirees/${ville}/`;
      return `${PREFIXE_ANGLAIS}/soirees/`;
    }
  }
  const artiste = base.match(/^#\/(?:tracks|mixtapes|sets)\/a\/([0-9a-f-]{36})(?:\/|$)/);
  if (artiste) return versLangue(`/artistes/${artiste[1]}/`);
  const mixtape = base.match(/^#\/(?:mixtapes|sets)\/([0-9a-f-]{36})(?:\/|$)/);
  if (mixtape) return versLangue(`/mixtapes/${mixtape[1]}/`);
  const morceau = base.match(/^#\/tracks\/([0-9a-f-]{36})(?:\/|$)/);
  if (morceau) return versLangue(`/tracks/${morceau[1]}/`);
  if (/^#\/(?:tracks|mixtapes|sets)\/?$/.test(base)) return versLangue('/tracks/');
  const style = base.match(/^#\/parcourir(?:\/(\d+)(?:\/(\d+))?)?(?:\/|$)/);
  if (style) {
    if (!style[1]) return versLangue('/styles/');
    ancresDesStyles ??= new Map(Object.entries(CHEMINS_STYLES as Record<string, string>).map(([chemin, ancre]) => [ancre, chemin]));
    return versLangue(ancresDesStyles.get(`#/parcourir/${style[1]}/${style[2] ?? ''}`.replace(/\/$/, '')) ?? ancresDesStyles.get(`#/parcourir/${style[1]}`) ?? '/styles/');
  }
  const label = base.match(/^#\/labels(?:\/([a-z0-9-]+))?(?:\/|$)/);
  if (label) return versLangue(label[1] ? `/labels/${label[1]}/` : '/labels/');
  const marque = base.match(/^#\/news\/marques(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?)?(?:\/|$)/);
  if (marque) return versLangue(`/news/marques/${marque[1] ? `${marque[1]}/` : ''}${marque[2] ? `${marque[2]}/` : ''}`);
  /* L'atlas ouvert sur une ville a sa page a lui : /clubs/<ville>/. */
  if (basePropre === '#/clubs') {
    const q = new URLSearchParams(query);
    const ville = q.get('city');
    const fest = q.get('festival');
    const lieu = q.get('lieu');
    const pays2027 = q.get('pays2027');
    const mois2027 = q.get('mois2027');
    if (pays2027 && /^[A-Z]{2}$/.test(pays2027)) return cheminFestival2027({ genre: 'pays', code: pays2027 }, cible);
    if (mois2027 && /^\d{4}-\d{2}$/.test(mois2027)) return cheminFestival2027({ genre: 'mois', mois: mois2027 }, cible);
    if (fest && /^[a-z0-9-]+$/.test(fest)) return versLangue(`/festivals/${fest}/`);
    if (q.get('type') === 'festival') return versLangue('/festivals/');
    if (lieu && ville && /^[a-z]+-[a-z]{2}$/.test(ville) && /^[a-z0-9-]+$/.test(lieu)) return versLangue(`/clubs/${ville}/${lieu}/`);
    if (ville && /^[a-z]+-[a-z]{2}$/.test(ville)) return versLangue(`/clubs/${ville}/`);
  }
  const studioFamille = base.match(/^#\/studio\/famille\/([a-z-]+)(?:\/|$)/);
  if (studioFamille && familleEstValide(studioFamille[1] ?? '')) return versLangue(`/studio/famille/${studioFamille[1]}/`);
  const studioPlugin = base.match(/^#\/studio\/plugin\/([a-z-]+)(?:\/|$)/);
  const pluginLu = studioPlugin && pluginDeLAdresse(studioPlugin[1] ?? '');
  if (pluginLu) return versLangue(`/studio/plugin/${pluginLu}/`);
  /* un chapitre est dans la page de son guide, un plugin sans guide dans l'accueil */
  const rtfm = base.match(/^#\/studio\/rtfm(?:\/([a-z0-9-]+))?(?:\/|$)/);
  if (rtfm) return versLangue(aSonGuide(rtfm[1] ?? '') ? `/studio/rtfm/${rtfm[1]}/` : '/studio/rtfm/');
  const studioGuide = base.match(/^#\/studio\/guide\/([a-z0-9-]+)(?:\/|$)/);
  if (studioGuide) {
    const g = guideParId(studioGuide[1] ?? '');
    if (g) return cible === 'en' ? `${PREFIXE_ANGLAIS}/studio/${g.slugEn}/` : `/studio/${g.slugFr}/`;
  }
  const studioPage = PAGES_STUDIO.find((x) => x.page === base.match(/^#\/studio\/([a-z]+)(?:\/|$)/)?.[1]);
  if (studioPage) return versLangue(`/studio/${studioPage.fr}/`);
  const simple = base.match(/^#\/(news|tracks|panier|conditions|confidentialite|mentions|annoncer|clubs|studio)(?:\/|$)/);
  if (simple) return versLangue(`/${simple[1]}/`);
  return versLangue('/');
}

/** Le chemin a mettre dans la barre pour l'ancre en cours. Celui qui y est
    reste quand il mene a la meme page : /sons/<id>/, /en/styles/... ou la
    page d'une soiree ouverte depuis un moteur ne sont pas des erreurs. */
//ms comment : Address to show for the current page, preserving the active language
export function cheminAligne(hash: string, cheminActuel: string, cible?: 'fr' | 'en'): string {
  if (!hash && (cheminActuel === '' || cheminActuel === '/')) return cheminActuel;
  const lang = cible ?? langueDuChemin(cheminActuel);
  const vouluFr = cheminDuHash(hash, 'fr');
  const actuelFr = cheminDuHash(hashDuChemin(cheminActuel) ?? '', 'fr');
  if (actuelFr === vouluFr && (cible === undefined || langueDuChemin(cheminActuel) === cible || (cheminActuel === '/' && hash === ''))) {
    return cheminActuel;
  }
  return cheminDuHash(hash, lang);
}

/* LES PAGES DE SONAA STUDIO N'ONT PAS D'ANCRE DANS LA BARRE (Mika, le 26
   decembre 2026, ADR-148) : sonaa.ca/studio/ et non sonaa.ca/studio/#/studio.
   L'ancre ne part que si le chemin la redonne exactement ; #/studio/synthes,
   #/studio/stop/<jeton> et #/studio/connexion gardent la leur. */
//ms comment : True when the address already says the page without an anchor
export function ancreSuperflue(hash: string, chemin: string): boolean {
  return hash.startsWith('#/studio') && hashDuChemin(chemin) === hash;
}

/** L'ancre de la page ouverte, qu'elle soit dans la barre ou que le chemin la
    dise seul. Tout ce qui demande « ou est-on ? » sur une page de Sonaa Studio
    passe par ici, jamais par `location.hash`. */
//ms comment : Anchor of the open page
export function ancreDe(hash: string, chemin: string): string {
  if (hash) return hash;
  const ancre = hashDuChemin(chemin);
  return ancre && ancreSuperflue(ancre, chemin) ? ancre : '';
}

//ms comment : The same, for the current window
export const ancreCourante = (): string => ancreDe(window.location.hash, window.location.pathname);

/* UNE ANCRE CHIFFREE. Les Sonaa Studio jusqu'a la 1.1.889 ouvrent
   #%2Fstudio%2Fconnexion%3Fport..., et l'app ne route que sur #/. Rend
   l'ancre en clair, ou null si elle n'a pas a changer. */
//ms comment : Reads an anchor that was encoded, or null
export function ancreEnClair(ancre: string): string | null {
  if (!/^#%2f/i.test(ancre)) return null;
  try { return decodeURIComponent(ancre); } catch { return null; }
}
