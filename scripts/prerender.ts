/* LE PRE-RENDU : UNE VRAIE PAGE HTML PAR CHOSE QUE LE SITE SAIT.
 *
 * Mika, le 14 septembre 2026 : « fais du referencement de fou, je veux du
 * monde sur le site ». Le site est une application a ancres : pour un
 * moteur de recherche, sonaa.ca etait une seule page. Ce script tourne
 * apres `vite build` et ecrit dans dist/ :
 *
 *   /styles/                            les 14 familles
 *   /styles/<famille>/                  une famille et ses genres
 *   /styles/<famille>/<genre>/          la fiche complete d'un genre :
 *                                       description, morceaux, fiche
 *                                       technique, artistes, le cours entier
 *   /soirees/<ville>/                   les soirees a venir d'une ville
 *   /soirees/<ville>/<id>/              une soiree, avec ses donnees
 *                                       structurees MusicEvent
 *   /sons/                              les sets publies
 *   /sons/<id>/                         un set, MusicRecording
 *   /sitemap.xml, /robots.txt
 *
 * Chaque page est le index.html du build, avec le titre, la description, le
 * canonique et le contenu ecrits dedans, plus une ligne qui pose l'ancre :
 * l'app demarre par-dessus a la meme adresse (voir src/lib/chemins.ts) et
 * remplace le contenu par la vraie page. Ce que Google lit est ce que la
 * personne voit, a la meme adresse : pas de redirection, pas de doublon.
 *
 * Les soirees et les sets viennent de la base, avec la cle publique : si
 * elle manque (build local sans .env), ces pages sont simplement absentes
 * et le script le dit. Rien n'est invente. */

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { TAILLE_CARTE, fabriquerCarte } from './lib/image-de-partage.ts';
import {
  calculerLastmodEtDiff,
  construireIndexNow,
  construireSitemaps,
  empreinteContenu,
  type TableEmpreintes,
} from './lib/sitemaps.ts';
import { fileURLToPath } from 'node:url';
import { FAMILIES, STRUCTURES, type Genre } from '../src/atlas/structures.ts';
import { ORIGINE, PREFIXE_ANGLAIS, ancreSuperflue, cheminsDesStyles, slug } from '../src/lib/chemins.ts';
import { derniereDateSoirees, formaterDateCourte } from '../src/lib/resume-ville-soirees.ts';
import { ranger, vocabulaire } from '../src/lib/correspondance-styles.ts';
import { MARCHAND_ACTIF } from '../src/config.ts';
import { estLabelMince } from './lib/labels-minces.ts';
import { actuSansReeditions, avecSortiesVerifiees, cleDeLabel, labelsDuStyle, lieuMaisonMere, type ActuDuLabel, type EntreeLabel, type FicheLabel, type SortiesVerifieesDuLabel } from '../src/lib/labels.ts';
import { LIEUX_ET_FESTIVALS, PAYS_LIEUX, VILLES_CLUBS } from '../src/data/lieux-et-festivals.ts';
import { moisFestivals2027, paysFestivals2027 } from '../src/lib/festivals-2027.ts';
import { cheminFestival2027 } from '../src/lib/festivals-2027-chemins.ts';
import {
  FAMILLE_MOTIF_ID,
  TOP_30_STYLES,
  extraireOrigineCourte,
  formaterMotifTexte,
  legendeMotifTexte,
  titreStyleSeo,
} from '../src/lib/motif-texte.ts';
import {
  labelsVoisins,
  machinesPourStyle,
  stylesPourMachine,
  type GenreMaillage,
  type LabelMaillage,
  type MarqueMaillage,
} from '../src/lib/maillage.ts';
import { MARQUES, type GroupeMarque } from '../src/data/marques.ts';
import { STUDIO_PAGE_EN, STUDIO_PAGE_FR } from '../src/langue/studio-page.ts';
import { STUDIO_SEO_EN, STUDIO_SEO_FR, type QuestionReponse } from '../src/langue/studio-seo.ts';
import { CONTACT_EN, CONTACT_FR } from '../src/langue/contact.ts';
import { PREMIER_MORCEAU_EN, PREMIER_MORCEAU_FR } from '../src/langue/premier-morceau.ts';
import { DISCORD_STUDIO, etatDuStudio } from '../src/lib/studio.ts';
import { FAMILLES_STUDIO, PLUGINS, mesureDe, nomDuPlugin } from '../src/studio/plugins.ts';
import {
  ANCIENS_PLUGINS,
  GUIDES_STUDIO,
  STYLES_PAR_FAMILLE_STUDIO,
  STYLES_STUDIO_ACCUEIL,
  cheminDuGuide,
  familleDuPlugin,
  guideParId,
  guidePourFamilleStyle,
  guidesPourPlugin,
} from '../src/studio/seo-guides.ts';
import { RTFM_EN, RTFM_FR } from '../src/langue/rtfm.ts';
import { chargerGuide } from '../src/studio/rtfm/charger.ts';
import { GUIDES_RTFM, aSaPage, aSonGuide } from '../src/studio/rtfm/guides.ts';
import { FAMILLES } from '../src/studio/rtfm/familles.ts';
import { MANUELS } from '../src/studio/rtfm/manuel.ts';
import { REPERES } from '../src/studio/rtfm/reperes.ts';
import { FAMILLES_RTFM, nomDuGuide } from '../src/studio/rtfm/registre.ts';
import { guideEnHtml } from './lib/rtfm-html.ts';
import type { Motif } from '../src/lib/rythmes.ts';
import type { Reglage, TutoDeStyle } from '../src/lib/tuto-sons.ts';

//ms comment : Folder of the built site
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
//ms comment : Number of styles in the corpus
const NB_GENRES = STRUCTURES.reduce((n, s) => n + s.genres.length, 0);
//ms comment : Root folder of the project
const RACINE = fileURLToPath(new URL('..', import.meta.url));
//ms comment : Rhythm lessons, in French
const COURS = JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/cours.json', import.meta.url)), 'utf8')) as Record<string, Cours>;
//ms comment : The same lessons, in English
const COURS_EN = JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/cours-en.json', import.meta.url)), 'utf8')) as Record<string, Cours>;
//ms comment : Drum patterns, by style
const RYTHMES = JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/rythmes.json', import.meta.url)), 'utf8')) as Record<string, Motif>;

/* LE MOTIF RYTHMIQUE EN TEXTE (ADR-113). La page l'anime sur une toile, que
   les moteurs ne lisent pas ; ici il est ecrit comme un producteur le note,
   une ligne par piste, X pour une frappe accentuee, x pour une frappe douce,
   un point pour un silence, par groupes d'un temps. « acid house drum
   pattern » est une recherche que les gens font. */
//ms comment : Writes a drum pattern as text, because search engines cannot read the canvas
function motifEnTexte(id: string, langue: 'fr' | 'en', nomAffiche?: string): string {
  const m = RYTHMES[id];
  if (!m) return '';
  const grille = formaterMotifTexte(m, langue);
  const legende = legendeMotifTexte(langue);
  const titre = nomAffiche
    ? langue === 'fr'
      ? `${nomAffiche} : motif de batterie (drum pattern)`
      : `${nomAffiche} drum pattern`
    : langue === 'fr'
      ? 'Le motif rythmique (drum pattern)'
      : 'The drum pattern';
  const mesure = langue === 'fr' ? 'mesure' : 'bar';
  return `<h2>${h(titre)}</h2><p>${m.bpm} BPM, ${mesure} ${h(m.mesure)}${langue === 'fr' ? ' :' : ':'} ${h(m.resume[langue].toLowerCase())}. ${h(m.racine[langue])}</p><pre>${h(grille)}</pre><p>${h(legende)}</p>`;
}

//ms comment : Renders a full HTML table of all 257 genres for /styles/ and /en/styles/
function tableauGenresHtml(langue: 'fr' | 'en'): string {
  const fr = langue === 'fr';
  const L = (c: string): string => (fr ? c : cheminEn(c));
  const lignes = FAMILIES.flatMap((f, fi) =>
    (STRUCTURES[fi]?.genres ?? []).map((g) => {
      const cGenre = L(cheminDuGenre.get(g.id) ?? '/styles/');
      const cFam = L(`/styles/${slug(f.label)}/`);
      const origine = extraireOrigineCourte(RYTHMES[g.id]?.racine?.[langue]);
      const bpm = g.bpmRange ? `${g.bpmRange[0]}-${g.bpmRange[1]}` : '-';
      const annee = g.annee > 0 ? String(g.annee) : '-';
      return `<tr><td><a href="${cGenre}">${h(g.label)}</a></td><td><a href="${cFam}">${h(f.label)}</a></td><td>${annee}</td><td>${bpm}</td><td>${h(origine)}</td></tr>`;
    })
  ).join('');
  return `<h2>${fr ? `Tableau complet des ${NB_GENRES} genres` : `All ${NB_GENRES} genres at a glance`}</h2><table><thead><tr><th>${fr ? 'Genre' : 'Genre'}</th><th>${fr ? 'Famille' : 'Family'}</th><th>${fr ? 'Année' : 'Year'}</th><th>BPM</th><th>${fr ? 'Origine' : 'Origin'}</th></tr></thead><tbody>${lignes}</tbody></table>`;
}

//ms comment : Renders related festivals matching a genre or family label
function festivalsDuStyleHtml(genreLabel: string, familleLabel: string, langue: 'fr' | 'en'): string {
  const fr = langue === 'fr';
  const L = (c: string): string => (fr ? c : cheminEn(c));
  const cible = genreLabel.toLowerCase();
  const fam = familleLabel.toLowerCase();
  const liste = LIEUX_ET_FESTIVALS.filter(
    (l) =>
      l.type === 'festival' &&
      !l.inactif &&
      l.styles.some((st) => st.toLowerCase() === cible || st.toLowerCase() === fam)
  )
    .sort((a, b) => b.capacite - a.capacite)
    .slice(0, 6);
  if (liste.length === 0) return '';
  const items = liste
    .map((f) => {
      const quand = f.prochaineEdition?.debut ? f.prochaineEdition.debut.slice(0, 4) : fr ? 'date à venir' : 'date TBA';
      return `<li><a href="${L(`/festivals/${f.id}/`)}">${h(f.nom)}</a> (${h(f.ville[langue])}, ${quand})</li>`;
    })
    .join('');
  return `<h2>${fr ? 'Festivals qui jouent ce style' : 'Festivals featuring this style'}</h2><ul>${items}</ul><p><a href="${L('/soirees/')}">${fr ? 'Voir les soirées à venir' : 'Browse upcoming events'}</a></p>`;
}
/* LE TUTO DES SONS, EN TEXTE (ADR-132) : les memes gestes et les memes
   reglages que sur la page, sans les sons. */
//ms comment : Folder of the sound tutorials
const DOSSIER_TUTOS = fileURLToPath(new URL('../src/data/tutos/', import.meta.url));
//ms comment : The sound tutorials, by style
const TUTOS = new Map(readdirSync(DOSSIER_TUTOS).map((f) => [f.replace('.json', ''), JSON.parse(readFileSync(`${DOSSIER_TUTOS}${f}`, 'utf8')) as TutoDeStyle]));
//ms comment : Writes a sound tutorial as text, with the same moves and settings as the page
function tutoEnTexte(id: string, langue: 'fr' | 'en'): string {
  const tuto = TUTOS.get(id);
  if (!tuto) return '';
  const deuxPoints = langue === 'fr' ? ' :' : ':';
  //ms comment : A setting written with its unit
  const valeur = (r: Reglage): string => {
    if (typeof r.valeur !== 'number') return r.valeur[langue];
    const n = r.valeur.toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA');
    return r.unite ? `${n}${r.unite === '%' && langue === 'en' ? '' : ' '}${r.unite}` : n;
  };
  const sons = tuto.sons.map((s) => {
    const etapes = s.etapes.map((e) => {
      const reglages = e.reglages.map((r) => `${r.nom[langue]}${deuxPoints} ${valeur(r)}`);
      return `<li><strong>${h(e.titre[langue])}</strong>. ${h(e.geste[langue])} ${h(e.ecoute[langue])} (${h(reglages.join(langue === 'fr' ? ' ; ' : '; '))})</li>`;
    });
    return `<h3>${h(s.nom[langue])}</h3><p>${h(s.intro[langue])}</p><ol>${etapes.join('')}</ol><ul>${s.verifier.map((v) => `<li>${h(v[langue])}</li>`).join('')}</ul>`;
  });
  return (
    `<h2>${langue === 'fr' ? 'Les sons, pas à pas' : 'The sounds, step by step'}</h2><p>${h(tuto.intro[langue])} ${tuto.bpm} BPM.</p>${sons.join('')}` +
    `<p>${h(tuto.ensemble[langue])}</p><p>Sources${deuxPoints} ${h(tuto.sources.join(' · '))}</p>`
  );
}
//ms comment : Artists of the corpus
const ARTISTES = (JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/artistes.json', import.meta.url)), 'utf8')) as { parGenre: Record<string, string[]> }).parGenre;

//ms comment : One lesson: its title and its steps
interface Cours {
  //ms comment : Tempo
  tempo: string; rythme: string; basse: string; sons: string; arrangement: string; mix: string;
  //ms comment : Steps
  etapes: string[]; reperes: string[]; sources: string[];
  //ms comment : Tools used
  outils?: { nom: string; type: string; pourquoi: string }[]; sourcesOutils?: string[];
}

//ms comment : Tag of the page where the text goes
const CONTENEUR = '<div id="root">';
//ms comment : The empty page produced by the build, used as a model
const gabarit = readFileSync(join(DIST, 'index.html'), 'utf8');
if (!gabarit.includes(CONTENEUR)) throw new Error('dist/index.html : conteneur root introuvable');

//ms comment : Protects the signs that mean something in HTML
const h = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
//ms comment : Cuts a text at the end of a word
const couper = (s: string, n: number): string => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);
//ms comment : Date of today
const aujourdhui = new Date().toISOString().slice(0, 10);
//ms comment : Writes a date for a reader
const jourLisible = (iso: string, loc: 'fr-CA' | 'en-CA'): string =>
  new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

//ms comment : One page to write
interface Page {
  //ms comment : Path of the page or file
  chemin: string;
  //ms comment : Part of the address after the #
  hash: string;
  //ms comment : Title
  titre: string;
  //ms comment : Description text
  description: string;
  //ms comment : Body text
  corps: string;
  //ms comment : Structured data for search engines
  jsonld: unknown[];
  //ms comment : Picture
  image?: string | undefined;
  /** Les dimensions de l'image quand on les connait : Facebook affiche
      l'apercu des le premier partage au lieu d'attendre de l'avoir mesuree. */
  //ms comment : Size of the picture, when known, so that Facebook shows it at the first share
  imageTaille?: readonly [number, number] | undefined;
  /** 'en' pour une page sous /en/ ; le francais est la langue par defaut. */
  //ms comment : Language of the text
  langue?: 'en' | undefined;
  /** Le chemin de la meme page dans l'autre langue, pour hreflang. */
  //ms comment : Address of the same page in the other language
  alterne?: string | undefined;
  /* HORS INDEX ET HORS PLAN DU SITE. Le panier n'a rien a dire a un moteur :
     il est vide pour tout le monde sauf pour celui qui l'a rempli. */
  //ms comment : True to keep the page out of search engines
  noindex?: boolean | undefined;
  /* UNE AUTRE PAGE FAIT AUTORITE. Les anciennes adresses /sons/ restent
     servies, parce qu'elles sont indexees et partagees, mais elles disent
     elles-memes que la bonne adresse est /tracks/. Elles sortent du plan du
     site : un plan ne liste que des canoniques. */
  //ms comment : Main address of the page
  canonique?: string | undefined;
}

//ms comment : Every page already written
const pages: Page[] = [];
//ms comment : Content fingerprint recorded for each written path
const hashParChemin = new Map<string, string>();

//ms comment : Writes one page on the disk, with its title, its picture and its text
function ecrire(p: Page): void {
  const url = ORIGINE + p.chemin;
  /* Une page sans image prend la carte de repli : sans og:image, Facebook
     prend le logotype du corps et le pose sur du gris. */
  const repli = p.langue === 'en' ? REPLI.en : REPLI.fr;
  const image = p.image ?? repli ?? undefined;
  const taille = p.image ? p.imageTaille : repli ? TAILLE_CARTE : undefined;
  const meta = [
    `<title>${h(p.titre)}</title>`,
    `<meta name="description" content="${h(p.description)}" />`,
    `<link rel="canonical" href="${h(ORIGINE + (p.canonique ?? p.chemin))}" />`,
    p.noindex
      ? `<meta name="robots" content="noindex, follow" />`
      : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta property="og:title" content="${h(p.titre)}" />`,
    `<meta property="og:description" content="${h(p.description)}" />`,
    `<meta property="og:url" content="${h(url)}" />`,
    `<meta property="og:type" content="article" />`,
    image ? `<meta property="og:image" content="${h(image)}" />` : '',
    image && taille ? `<meta property="og:image:width" content="${taille[0]}" />\n    <meta property="og:image:height" content="${taille[1]}" />` : '',
    image ? `<meta property="og:image:alt" content="${h(p.titre)}" />` : '',
    p.alterne ? `<meta property="og:locale:alternate" content="${p.langue === 'en' ? 'fr_FR' : 'en_CA'}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${h(p.titre)}" />`,
    `<meta name="twitter:description" content="${h(p.description)}" />`,
    image ? `<meta name="twitter:image" content="${h(image)}" />\n    <meta name="twitter:image:alt" content="${h(p.titre)}" />` : '',
    /* LES DEUX LANGUES SE DECLARENT L'UNE L'AUTRE : sans cela, un moteur
       prend la page anglaise pour un doublon de la francaise. */
    ...(p.alterne
      ? [
          `<link rel="alternate" hreflang="${p.langue === 'en' ? 'fr' : 'en'}" href="${h(ORIGINE + p.alterne)}" />`,
          `<link rel="alternate" hreflang="${p.langue === 'en' ? 'en' : 'fr'}" href="${h(url)}" />`,
          `<link rel="alternate" hreflang="x-default" href="${h(ORIGINE + (p.langue === 'en' ? p.alterne : p.chemin))}" />`,
        ]
      : []),
    ...p.jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].filter(Boolean).join('\n    ');
  /* L'ANCRE EST POSEE AVANT QUE L'APP NE LISE L'ADRESSE. Le chemin reste, elle
     le suit. L'app sait aussi le faire seule (chemins.ts), pour le cas ou le
     service worker sert son propre index.html a la place de cette page. Les
     pages de Sonaa Studio s'en passent : leur adresse reste nue (ADR-148). */
  const amorce = ancreSuperflue(p.hash, p.chemin) ? '' : `<script>if(!location.hash){history.replaceState(null,'',location.pathname+location.search+${JSON.stringify(p.hash)})}</script>`;
  /* LE GABARIT EST NETTOYE AVANT L'INJECTION, pas apres : les balises de la
     racine (description, Open Graph, Twitter, canonical, robots) partent, y
     compris celles ecrites sur plusieurs lignes, puis les notres prennent la
     place du titre. Nettoyer apres effacait aussi ce qu'on venait d'ecrire. */
  let html = gabarit
    .replace(/<meta\s+name="(?:description|robots)"\s+content="[^"]*"\s*\/>\n?/g, '')
    .replace(/<link\s+rel="canonical"[^>]*>\n?/g, '')
    .replace(/<meta\s+property="og:(?:title|description|url|type|image|image:width|image:height|image:alt|locale:alternate)"\s+content="[^"]*"\s*\/>\n?/g, '')
    .replace(/<meta\s+name="twitter:[^"]*"\s+content="[^"]*"\s*\/>\n?/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '');
  /* LES ECRANS DE DEMARRAGE D'iOS RESTENT A LA RACINE. Vingt-six balises,
     5,3 Ko, soit presque la moitie de l'en-tete d'une page de label, et iOS
     ne les lit qu'au lancement de l'app installee, qui part toujours de « / »
     (start_url du manifeste). Recopiees dans 3 650 pages, elles pesaient
     19 Mo a chaque deploiement (mesure le 10 novembre 2026). */
  if (p.chemin !== '/' && p.chemin !== '') {
    html = html.replace(/<link\s+rel="apple-touch-startup-image"[^>]*>\n?/g, '');
  }
  html = html.replace(/<title>[^<]*<\/title>/, () => meta);
  if (p.langue === 'en') {
    html = html.replace(/<html\s+lang="fr"/, '<html lang="en"').replace('property="og:locale" content="fr_FR"', 'property="og:locale" content="en_CA"');
  }
  /* LE CONTENU ENTRE DANS LE CONTENEUR DE L'APP, devant l'ecran de
     chargement : React remplace tout au montage, les moteurs lisent tout
     avant. */
  html = html.replace('<div id="root">', `${amorce}<div id="root"><main class="prerendu">${p.corps}</main>`);
  const dossier = join(DIST, p.chemin);
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, 'index.html'), html, 'utf8');
  hashParChemin.set(p.chemin, empreinteContenu(p.titre, p.description, p.corps));
  pages.push(p);
}

//ms comment : Appends cross-link HTML to an already written pre-rendered page and refreshes its content fingerprint
function ajouterAuCorps(p: Page, ajout: string): void {
  if (!ajout) return;
  p.corps += ajout;
  const fichier = join(DIST, p.chemin, 'index.html');
  if (existsSync(fichier)) {
    const html = readFileSync(fichier, 'utf8');
    writeFileSync(fichier, html.replace('</main>', () => `${ajout}</main>`), 'utf8');
  }
  hashParChemin.set(p.chemin, empreinteContenu(p.titre, p.description, p.corps));
}

/* ═══ LES CARTES DE PARTAGE ═══ Mika, le 31 octobre 2026, devant l'apercu
   Facebook d'une page de soirees : « l'image est sacrement pourrie ». Voir
   scripts/lib/image-de-partage.ts. La grille de chaque carte est celle du
   motif de rythme du premier style de la famille qui en a un. */
//ms comment : Drawing used on the share card of a family
const motifDeFamille = (id: string): { motif: Motif | undefined; nomDuMotif: string | undefined } => {
  const fi = FAMILIES.findIndex((f) => f.id === id);
  const g = (STRUCTURES[fi]?.genres ?? []).find((x) => RYTHMES[x.id]);
  return { motif: g ? RYTHMES[g.id] : undefined, nomDuMotif: g?.label };
};
//ms comment : Number of styles, for the texts
const NOMBRE_DE_STYLES = STRUCTURES.reduce((n, s) => n + s.genres.length, 0);
//ms comment : Share card used when a page has no picture of its own
const REPLI = {
  fr: await fabriquerCarte({ titre: 'SONAA', logo: true, phrase: `${NOMBRE_DE_STYLES} styles de musique électronique, et où les danser`, ...motifDeFamille('house') }, DIST, ORIGINE, 'pages', 'sonaa-fr'),
  en: await fabriquerCarte({ titre: 'SONAA', logo: true, phrase: `${NOMBRE_DE_STYLES} electronic music styles, and where to dance to them`, ...motifDeFamille('house') }, DIST, ORIGINE, 'pages', 'sonaa-en'),
};
if (!REPLI.fr || !REPLI.en) console.warn('Carte de repli non fabriquee : les pages sans image partent sans og:image.');

/* ═══ LES STYLES ═══ */

//ms comment : Top of a page: the path back to the home page
const entete = (fil: { nom: string; href: string }[]): string =>
  `<nav class="sr-fil" aria-label="Fil d’Ariane">${[{ nom: 'SONAA', href: '/' }, ...fil]
    .map((x) => `<a href="${h(x.href)}">${h(x.nom)}</a>`)
    .join(' › ')}</nav>`;

//ms comment : The same path, in the format of the search engines
const filAriane = (fil: { nom: string; href: string }[]): unknown => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ nom: 'SONAA', href: '/' }, ...fil].map((x, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: x.nom,
    item: ORIGINE + x.href,
  })),
});

//ms comment : Pages of the styles
const styles = cheminsDesStyles();
/* LES LABELS D'UN STYLE, en liens vers leurs pages : les memes que la fiche
   du style montre (voir labelsDuStyle). */
//ms comment : Short list of the labels, empty when the file is missing
const INDEX_LABELS = existsSync(fileURLToPath(new URL('../src/data/labels-index.json', import.meta.url)))
  ? (JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/labels-index.json', import.meta.url)), 'utf8')) as EntreeLabel[])
  : [];
//ms comment : Links to the labels of a style, skipping empty slugs and capping to 10 chosen entries
function labelsEnLiens(g: { tracks: readonly { release?: { label?: string | null } | null }[]; labelsHistoriques: readonly string[]; labelsActuels: readonly string[] | null }): string {
  return labelsDuStyle(
    g.tracks.map((tr) => tr.release?.label),
    [...g.labelsHistoriques, ...(g.labelsActuels ?? [])],
    INDEX_LABELS.filter((e) => Boolean(e.s && e.s.trim()))
  )
    .slice(0, 10)
    .map((l) => (l.entree && l.entree.s ? `<a href="/labels/${h(l.entree.s)}/">${h(l.nom)}</a>` : h(l.nom)))
    .join(', ');
}

//ms comment : Renders 5 style links for Studio pages in French or English
function liensStylesStudioHtml(
  liste: readonly (readonly [string, string])[],
  langue: 'fr' | 'en',
  titre: string
): string {
  const prefixe = langue === 'en' ? PREFIXE_ANGLAIS : '';
  return `<h2>${h(titre)}</h2><ul>${liste.map(([c, nom]) => `<li><a href="${prefixe}${c}">${h(nom)}</a></li>`).join('')}</ul>`;
}

//ms comment : Renders up to 6 active clubs matching a style or family label
function clubsDuStyleHtml(genreLabel: string, familleLabel: string, langue: 'fr' | 'en'): string {
  const fr = langue === 'fr';
  const L = (c: string): string => (fr ? c : `${PREFIXE_ANGLAIS}${c}`);
  const cible = genreLabel.toLowerCase();
  const fam = familleLabel.toLowerCase();
  const liste = LIEUX_ET_FESTIVALS.filter(
    (l) =>
      l.type === 'club' &&
      !l.inactif &&
      Boolean(l.villeSlug) &&
      l.styles.some((st) => st.toLowerCase() === cible || st.toLowerCase() === fam)
  )
    .sort((a, b) => b.capacite - a.capacite)
    .slice(0, 6);
  if (liste.length === 0) return '';
  const items = liste
    .map((c) => `<li><a href="${L(`/clubs/${c.villeSlug}/${c.id}/`)}">${h(c.nom)}</a> (${h(c.ville[langue])})</li>`)
    .join('');
  return `<h2>${fr ? 'Clubs où entendre ce style' : 'Clubs playing this style'}</h2><ul>${items}</ul>`;
}

//ms comment : Lightweight genre list built once for brand/machine cross-linking
const GENRES_MAILLAGE: readonly GenreMaillage[] = FAMILIES.flatMap((f, fi) =>
  (STRUCTURES[fi]?.genres ?? []).map((g) => ({
    id: g.id,
    label: g.label,
    family: f.id,
    chemin: `/styles/${slug(f.label)}/${slug(g.label)}/`,
    machines: g.machines,
  }))
);
//ms comment : Tool names indexed by genre ID from French lessons
const OUTILS_PAR_GENRE: Record<string, string[]> = Object.fromEntries(
  Object.entries(COURS).map(([id, c]) => [id, (c.outils ?? []).map((o) => o.nom)])
);

//ms comment : Address of the page of each style
const cheminDuGenre = new Map<string, string>();
for (const s of styles) if (s.gl !== null) cheminDuGenre.set((STRUCTURES[s.fi]?.genres[s.gl] as Genre).id, s.chemin);

/* LES CARTES DES STYLES. Mika, le 31 octobre 2026 : « fais pareil pour les
   pages de style avec leur rythme ». Chaque style a sa carte : son nom, la
   devise de son motif, sa grille et ses instruments. La carte passe devant
   la pochette du morceau de reference, qui ne disait pas de quel style on
   parle. Chaque famille a la sienne, avec la grille de son premier style.
   Six a la fois. */
//ms comment : Puts a capital at the start
const capitale = (x: string): string => x.charAt(0).toLocaleUpperCase('fr') + x.slice(1);
//ms comment : Share card of each style, by language
const CARTES_DE_STYLE = new Map<string, string>();
//ms comment : Share cards still to draw
const fabrications: (() => Promise<void>)[] = [];
for (const langue of ['fr', 'en'] as const) {
  FAMILIES.forEach((f, fi) => {
    const n = STRUCTURES[fi]?.genres.length ?? 0;
    fabrications.push(async () => {
      const phrase = langue === 'fr' ? `${n} styles, leur histoire et leur rythme` : `${n} styles, their history and their rhythm`;
      const url = await fabriquerCarte({ titre: f.label, phrase, ...motifDeFamille(f.id) }, DIST, ORIGINE, 'styles', `famille-${slug(f.label)}-${langue}`);
      if (url) CARTES_DE_STYLE.set(`${langue}:famille:${f.id}`, url);
    });
    for (const g of STRUCTURES[fi]?.genres ?? []) {
      const motif = RYTHMES[g.id];
      if (!motif) continue;
      fabrications.push(async () => {
        const url = await fabriquerCarte({ titre: g.label, phrase: capitale(motif.devise[langue]), motif, nomDuMotif: motif.instruments[langue] }, DIST, ORIGINE, 'styles', `${g.id}-${langue}`);
        if (url) CARTES_DE_STYLE.set(`${langue}:${g.id}`, url);
      });
    }
  });
}
for (let i = 0; i < fabrications.length; i += 6) await Promise.all(fabrications.slice(i, i + 6).map((f) => f()));
//ms comment : Share card of a style in one language
const carteDeStyle = (langue: 'fr' | 'en', cle: string): { image?: string; imageTaille?: readonly [number, number] } => {
  const image = CARTES_DE_STYLE.get(`${langue}:${cle}`);
  return image ? { image, imageTaille: TAILLE_CARTE } : {};
};

ecrire({
  chemin: '/styles/',
  hash: '#/parcourir',
  alterne: `${PREFIXE_ANGLAIS}/styles/`,
  titre: `Genres de musique électronique : ${NB_GENRES} styles, années, BPM et origines · SONAA`,
  description:
    `Les ${NB_GENRES} genres de musique électronique classés en 14 familles : tableau complet avec année, BPM, origine, morceaux de référence et motifs de batterie.`,
  corps: `${entete([{ nom: 'Atlas', href: '/styles/' }])}<h1>Genres de musique électronique</h1><p>${NB_GENRES} genres, 14 familles, écrits et vérifiés à la main.</p><ul>${FAMILIES.map(
    (f, fi) => `<li><a href="/styles/${slug(f.label)}/">${h(f.label)}</a> : ${STRUCTURES[fi]?.genres.length ?? 0} genres</li>`
  ).join('')}</ul>${tableauGenresHtml('fr')}`,
  jsonld: [filAriane([{ nom: 'Atlas', href: '/styles/' }])],
});

for (const s of styles) {
  const famille = FAMILIES[s.fi];
  const struct = STRUCTURES[s.fi];
  if (!famille || !struct) continue;
  const cheminFamille = `/styles/${slug(famille.label)}/`;
  if (s.gl === null) {
    const desc = (famille.description ?? '').trim();
    ecrire({
      chemin: s.chemin,
      hash: s.hash,
      /* LA VERSION ANGLAISE EXISTE, ELLE DOIT ETRE DITE (13 novembre 2026) :
         sans hreflang, les quatorze pages de famille passaient pour des
         doublons de leurs jumelles /en/. */
      alterne: `${PREFIXE_ANGLAIS}${s.chemin}`,
      ...carteDeStyle('fr', `famille:${famille.id}`),
      titre: `${famille.label} : les ${struct.genres.length} genres, leur histoire et comment les produire · SONAA`,
      description: couper(desc || `La famille ${famille.label} de la musique électronique : ${struct.genres.length} genres, avec leur histoire, leurs morceaux et un cours de production pour chacun.`, 158),
      corps: `${entete([{ nom: 'Atlas', href: '/styles/' }, { nom: famille.label, href: cheminFamille }])}<h1>${h(famille.label)}</h1>${desc ? `<p>${h(desc)}</p>` : ''}${FAMILLE_MOTIF_ID[famille.id] ? motifEnTexte(FAMILLE_MOTIF_ID[famille.id]!, 'fr', famille.label) : ''}<h2>Les genres</h2><ul>${struct.genres
        .map((g) => `<li><a href="${cheminDuGenre.get(g.id) ?? '#'}">${h(g.label)}</a>${g.annee > 0 ? ` (${g.annee})` : ''}${g.description ? ` : ${h(couper(g.description, 160))}` : ''}</li>`)
        .join('')}</ul>`,
      jsonld: [filAriane([{ nom: 'Atlas', href: '/styles/' }, { nom: famille.label, href: cheminFamille }])],
    });
    continue;
  }
  const g = struct.genres[s.gl] as Genre;
  const cours = COURS[g.id];
  const artistes = ARTISTES[g.id] ?? [];
  const voisins = struct.genres.filter((x) => x.id !== g.id).slice(0, 8);
  /* LA FILIATION, EN LIENS : d'ou le genre vient, ce qu'il a donne. C'est
     le coeur de l'atlas et c'est ce qui relie les pages entre elles. */
  const parentLocal = g.parent >= 0 ? struct.genres[g.parent] : undefined;
  const parents: { label: string; href: string | null }[] = [
    ...(parentLocal ? [{ label: parentLocal.label, href: cheminDuGenre.get(parentLocal.id) ?? null }] : []),
    ...g.externalParents.map((x) => {
      const fam = FAMILIES[x.family];
      const trouve = STRUCTURES[x.family]?.genres.find((y) => y.label === x.label);
      return { label: `${x.label}${fam && fam.label !== x.label ? ` (${fam.label})` : ''}`, href: trouve ? (cheminDuGenre.get(trouve.id) ?? null) : fam ? `/styles/${slug(fam.label)}/` : null };
    }),
  ];
  const enfants = g.children.map((i) => struct.genres[i]).filter((x): x is Genre => !!x);
  const lien = (x: { label: string; href: string | null }) => (x.href ? `<a href="${x.href}">${h(x.label)}</a>` : h(x.label));
  const filiation =
    (parents.length ? `<h3>Vient de</h3><ul>${parents.map((x) => `<li>${lien(x)}</li>`).join('')}</ul>` : '') +
    (enfants.length ? `<h3>A donné</h3><ul>${enfants.map((x) => `<li>${lien({ label: x.label, href: cheminDuGenre.get(x.id) ?? null })}</li>`).join('')}</ul>` : '');
  /* LES QUESTIONS QUE LES GENS TAPENT, avec la reponse courte que la page
     tient deja : c'est la forme que les moteurs reprennent en extrait. */
  const questions: [string, string][] = [];
  if (g.description) questions.push([`Qu’est-ce que le ${g.label} ?`, couper(g.description, 300)]);
  if (g.bpmRange) questions.push([`À quel tempo joue-t-on le ${g.label} ?`, `Entre ${g.bpmRange[0]} et ${g.bpmRange[1]} BPM.${cours ? ` ${couper(cours.tempo, 240)}` : ''}`]);
  if (g.artistesCles.length) questions.push([`Quels sont les artistes clés du ${g.label} ?`, g.artistesCles.join(', ') + '.']);
  if (g.machines.length || cours?.outils?.length)
    questions.push([`Avec quoi produit-on du ${g.label} ?`, [...g.machines, ...(cours?.outils ?? []).map((o) => o.nom)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 10).join(', ') + '.']);
  const faq = questions.length ? `<h2>Questions fréquentes</h2>${questions.map(([q, r]) => `<h3>${h(q)}</h3><p>${h(r)}</p>`).join('')}` : '';
  const faqLd = questions.length
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) }
    : null;
  const titre = titreStyleSeo(g.label, g.bpmRange, 'fr', TOP_30_STYLES.has(g.id));
  const description = couper(g.description || `${g.label}, un genre de la famille ${famille.label}.`, 158);
  const brut = g.tracks.find((t) => t.cover)?.cover;
  const cover = brut ? (brut.startsWith('http') ? brut : `${ORIGINE}/${brut.replace(/^\/+/, '')}`) : undefined;
  const fiche = [
    g.bpmRange ? `<li>Tempo : ${g.bpmRange[0]} à ${g.bpmRange[1]} BPM</li>` : '',
    g.annee > 0 ? `<li>Apparition : ${g.yearStart ? '' : 'vers '}${g.annee}</li>` : '',
    g.machines.length ? `<li>Machines : ${h(g.machines.join(', '))}</li>` : '',
    g.sonorites.length ? `<li>Le son : ${h(g.sonorites.join(', '))}</li>` : '',
    labelsEnLiens(g) ? `<li>Labels : ${labelsEnLiens(g)}</li>` : '',
    g.artistesCles.length ? `<li>Artistes clés : ${h(g.artistesCles.join(', '))}</li>` : '',
  ].join('');
  const rubriques = cours
    ? (
        [
          ['Tempo et groove', cours.tempo], ['La rythmique', cours.rythme], ['La basse', cours.basse],
          ['Les sons', cours.sons], ['L’arrangement', cours.arrangement], ['Le mix', cours.mix],
        ] as [string, string][]
      )
        .map(([t, x]) => `<h3>${h(t)}</h3><p>${h(x)}</p>`)
        .join('') +
      (cours.outils?.length
        ? `<h3>Les plugins et machines</h3><ul>${cours.outils.map((o) => `<li><strong>${h(o.nom)}</strong> (${h(o.type)}) : ${h(o.pourquoi)}</li>`).join('')}</ul>`
        : '') +
      `<h3>Pour commencer</h3><ol>${cours.etapes.map((e) => `<li>${h(e)}</li>`).join('')}</ol>` +
      `<h3>À écouter en travaillant</h3><ul>${cours.reperes.map((r) => `<li>${h(r)}</li>`).join('')}</ul>` +
      `<p>Sources : ${h([...cours.sources, ...(cours.sourcesOutils ?? [])].filter((x, i, a) => a.indexOf(x) === i).join(' · '))}</p>`
    : '';
  ecrire({
    chemin: s.chemin,
    hash: s.hash,
    titre,
    description,
    ...carteDeStyle('fr', g.id),
    image: carteDeStyle('fr', g.id).image ?? cover,
    corps:
      `${entete([{ nom: 'Atlas', href: '/styles/' }, { nom: famille.label, href: cheminFamille }, { nom: g.label, href: s.chemin }])}` +
      `<h1>${h(g.label)}</h1>` +
      `<p>${h(famille.label)}${g.annee > 0 ? ` · ${g.annee}` : ''}${g.bpmRange ? ` · ${g.bpmRange[0]} à ${g.bpmRange[1]} BPM` : ''}${g.aliases.length ? ` · aussi appelé ${h(g.aliases.join(', '))}` : ''}</p>` +
      (g.description ? `<p>${h(g.description)}</p>` : '') +
      (g.tracks.length ? `<h2>${g.tracks.length} morceaux de référence</h2><ol>${g.tracks.map((t) => `<li>${h(t.artist)} : ${h(t.title)}${t.year ? ` (${t.year})` : ''}</li>`).join('')}</ol>` : '') +
      (fiche ? `<h2>Fiche technique</h2><ul>${fiche}</ul>` : '') +
      motifEnTexte(g.id, 'fr', g.label) +
      festivalsDuStyleHtml(g.label, famille.label, 'fr') +
      clubsDuStyleHtml(g.label, famille.label, 'fr') +
      (artistes.length ? `<h2>Artistes du style</h2><p>${h(artistes.slice(0, 30).join(', '))}</p>` : '') +
      (cours ? `<h2>Produire ce style</h2><p>Un cours écrit pour SONAA, en français, à partir des sources citées : un point de départ, pas une recette.</p>${rubriques}` : '') +
      tutoEnTexte(g.id, 'fr') +
      (filiation ? `<h2>La filiation</h2>${filiation}` : '') +
      faq +
      (voisins.length ? `<h2>Dans la même famille</h2><ul>${voisins.map((v) => `<li><a href="${cheminDuGenre.get(v.id) ?? '#'}">${h(v.label)}</a></li>`).join('')}</ul>` : '') +
      (() => {
        const gId = guidePourFamilleStyle(famille.label);
        const gDef = guideParId(gId)!;
        return `<p>Produire ce style avec <a href="/studio/">Sonaa Studio</a> (bêta gratuite sur Mac et Windows, clips des ${NB_GENRES} styles) : <a href="${cheminDuGuide(gDef, 'fr')}">${h(STUDIO_SEO_FR.guides[gId].h1)}</a>.</p>`;
      })() +
      `<p><a href="${s.chemin}${s.hash}">Écouter ${h(g.label)} dans l’atlas</a> · <a href="${PREFIXE_ANGLAIS}${s.chemin}" hreflang="en">This page in English</a></p>`,
    alterne: `${PREFIXE_ANGLAIS}${s.chemin}`,
    jsonld: [
      ...(faqLd ? [faqLd] : []),
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: `${g.label} : histoire, morceaux et cours de production`,
        description,
        inLanguage: 'fr',
        image: cover ? [cover] : undefined,
        author: { '@type': 'Organization', name: 'SONAA', url: ORIGINE },
        publisher: { '@type': 'Organization', name: 'SONAA', url: ORIGINE },
        mainEntityOfPage: ORIGINE + s.chemin,
        dateModified: aujourdhui,
        about: { '@type': 'MusicGenre', name: g.label },
      },
      filAriane([{ nom: 'Atlas', href: '/styles/' }, { nom: famille.label, href: cheminFamille }, { nom: g.label, href: s.chemin }]),
    ],
  });
}

/* ═══ LES MEMES STYLES EN ANGLAIS ═══ Sous /en/, avec la description et le
   texte de production ecrits en anglais (textes-en.json), les listes qui
   n'ont pas de langue (morceaux, machines, artistes), et le lien vers le
   cours complet, qui reste en francais. */

//ms comment : Texts of the styles in English
const EN = JSON.parse(readFileSync(join(RACINE, 'src/data/textes-en.json'), 'utf8')) as Record<string, { description: string; production: string }>;
//ms comment : Top of a page in English
const enteteEn = (fil: { nom: string; href: string }[]): string =>
  `<nav class="sr-fil" aria-label="Breadcrumb">${[{ nom: 'SONAA', href: '/' }, ...fil].map((x) => `<a href="${h(x.href)}">${h(x.nom)}</a>`).join(' › ')}</nav>`;
//ms comment : Address of a page in English
const cheminEn = (chemin: string) => `${PREFIXE_ANGLAIS}${chemin}`;

ecrire({
  chemin: cheminEn('/styles/'),
  hash: '#/parcourir',
  langue: 'en',
  alterne: '/styles/',
  titre: `Electronic music genres: ${NB_GENRES} styles, years, BPM & origins · SONAA`,
  description: `All ${NB_GENRES} electronic music genres across 14 families: full table with emergence year, BPM, origin, key tracks and drum patterns.`,
  corps: `${enteteEn([{ nom: 'Atlas', href: cheminEn('/styles/') }])}<h1>Electronic music genres</h1><p>${NB_GENRES} genres, 14 families, written and checked by hand.</p><ul>${FAMILIES.map(
    (f, fi) => `<li><a href="${cheminEn(`/styles/${slug(f.label)}/`)}">${h(f.label)}</a>: ${STRUCTURES[fi]?.genres.length ?? 0} genres</li>`
  ).join('')}</ul>${tableauGenresHtml('en')}`,
  jsonld: [filAriane([{ nom: 'Atlas', href: cheminEn('/styles/') }])],
});

for (const s of styles) {
  const famille = FAMILIES[s.fi];
  const struct = STRUCTURES[s.fi];
  if (!famille || !struct) continue;
  const cheminFamille = cheminEn(`/styles/${slug(famille.label)}/`);
  if (s.gl === null) {
    ecrire({
      chemin: cheminEn(s.chemin),
      hash: s.hash,
      langue: 'en',
      alterne: s.chemin,
      titre: `${famille.label}: ${struct.genres.length} genres, their history and how to produce them · SONAA`,
      ...carteDeStyle('en', `famille:${famille.id}`),
      description: `The ${famille.label} family of electronic music: ${struct.genres.length} genres, each with its history, reference tracks and a production guide.`,
      corps: `${enteteEn([{ nom: 'Atlas', href: cheminEn('/styles/') }, { nom: famille.label, href: cheminFamille }])}<h1>${h(famille.label)}</h1>${FAMILLE_MOTIF_ID[famille.id] ? motifEnTexte(FAMILLE_MOTIF_ID[famille.id]!, 'en', famille.label) : ''}<h2>The genres</h2><ul>${struct.genres
        .map((g) => `<li><a href="${cheminEn(cheminDuGenre.get(g.id) ?? '/styles/')}">${h(g.label)}</a>${g.annee > 0 ? ` (${g.annee})` : ''}${EN[g.id] ? `: ${h(couper(EN[g.id]?.description ?? '', 160))}` : ''}</li>`)
        .join('')}</ul>`,
      jsonld: [filAriane([{ nom: 'Atlas', href: cheminEn('/styles/') }, { nom: famille.label, href: cheminFamille }])],
    });
    continue;
  }
  const g = struct.genres[s.gl] as Genre;
  const en = EN[g.id];
  if (!en) continue;
  const coursEn = COURS_EN[g.id];
  const artistes = ARTISTES[g.id] ?? [];
  const voisins = struct.genres.filter((x) => x.id !== g.id).slice(0, 8);
  const parentLocal = g.parent >= 0 ? struct.genres[g.parent] : undefined;
  const parentsEn: { label: string; href: string | null }[] = [
    ...(parentLocal ? [{ label: parentLocal.label, href: cheminDuGenre.get(parentLocal.id) ? cheminEn(cheminDuGenre.get(parentLocal.id)!) : null }] : []),
    ...g.externalParents.map((x) => {
      const fam = FAMILIES[x.family];
      const trouve = STRUCTURES[x.family]?.genres.find((y) => y.label === x.label);
      return {
        label: `${x.label}${fam && fam.label !== x.label ? ` (${fam.label})` : ''}`,
        href: trouve && cheminDuGenre.get(trouve.id) ? cheminEn(cheminDuGenre.get(trouve.id)!) : fam ? cheminEn(`/styles/${slug(fam.label)}/`) : null,
      };
    }),
  ];
  const enfantsEn = g.children.map((i) => struct.genres[i]).filter((x): x is Genre => !!x);
  const lienEn = (x: { label: string; href: string | null }) => (x.href ? `<a href="${x.href}">${h(x.label)}</a>` : h(x.label));
  const filiationEn =
    (parentsEn.length ? `<h3>Came from</h3><ul>${parentsEn.map((x) => `<li>${lienEn(x)}</li>`).join('')}</ul>` : '') +
    (enfantsEn.length ? `<h3>Led to</h3><ul>${enfantsEn.map((x) => `<li>${lienEn({ label: x.label, href: cheminDuGenre.get(x.id) ? cheminEn(cheminDuGenre.get(x.id)!) : null })}</li>`).join('')}</ul>` : '');
  const brut = g.tracks.find((t) => t.cover)?.cover;
  const cover = brut ? (brut.startsWith('http') ? brut : `${ORIGINE}/${brut.replace(/^\/+/, '')}`) : undefined;
  const titre = titreStyleSeo(g.label, g.bpmRange, 'en', TOP_30_STYLES.has(g.id));
  const description = couper(en.description, 158);
  const fiche = [
    g.bpmRange ? `<li>Tempo: ${g.bpmRange[0]} to ${g.bpmRange[1]} BPM</li>` : '',
    g.annee > 0 ? `<li>First appeared: ${g.yearStart ? '' : 'around '}${g.annee}</li>` : '',
    g.machines.length ? `<li>Machines: ${h(g.machines.join(', '))}</li>` : '',
    g.sonorites.length ? `<li>The sound: ${h(g.sonorites.join(', '))}</li>` : '',
    labelsEnLiens(g) ? `<li>Labels: ${labelsEnLiens(g)}</li>` : '',
    g.artistesCles.length ? `<li>Key artists: ${h(g.artistesCles.join(', '))}</li>` : '',
  ].join('');
  const questions: [string, string][] = [
    [`What is ${g.label}?`, couper(en.description, 300)],
    ...(g.bpmRange ? [[`What tempo is ${g.label} played at?`, `Between ${g.bpmRange[0]} and ${g.bpmRange[1]} BPM.${coursEn ? ` ${couper(coursEn.tempo, 240)}` : ''}`] as [string, string]] : []),
    ...(g.artistesCles.length ? [[`Who are the key ${g.label} artists?`, g.artistesCles.join(', ') + '.'] as [string, string]] : []),
    ...(g.machines.length || coursEn?.outils?.length
      ? [[`What gear and plugins are used to produce ${g.label}?`, [...g.machines, ...(coursEn?.outils ?? []).map((o) => o.nom)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 10).join(', ') + '.'] as [string, string]]
      : []),
  ];
  const rubriquesEn = coursEn
    ? (
        [
          ['Tempo and groove', coursEn.tempo],
          ['Drums and rhythm', coursEn.rythme],
          ['Bass', coursEn.basse],
          ['Sounds and synthesis', coursEn.sons],
          ['Arrangement', coursEn.arrangement],
          ['Mix and mastering', coursEn.mix],
        ] as [string, string][]
      )
        .map(([t, x]) => `<h3>${h(t)}</h3><p>${h(x)}</p>`)
        .join('') +
      (coursEn.outils?.length
        ? `<h3>Plugins and hardware</h3><ul>${coursEn.outils.map((o) => `<li><strong>${h(o.nom)}</strong> (${h(o.type)}): ${h(o.pourquoi)}</li>`).join('')}</ul>`
        : '') +
      `<h3>Getting started</h3><ol>${coursEn.etapes.map((e) => `<li>${h(e)}</li>`).join('')}</ol>` +
      `<h3>Reference listening</h3><ul>${coursEn.reperes.map((r) => `<li>${h(r)}</li>`).join('')}</ul>` +
      `<p>Sources: ${h([...coursEn.sources, ...(coursEn.sourcesOutils ?? [])].filter((x, i, a) => a.indexOf(x) === i).join(' · '))}</p>`
    : '';
  ecrire({
    chemin: cheminEn(s.chemin),
    hash: s.hash,
    langue: 'en',
    alterne: s.chemin,
    titre,
    description,
    ...carteDeStyle('en', g.id),
    image: carteDeStyle('en', g.id).image ?? cover,
    corps:
      `${enteteEn([{ nom: 'Atlas', href: cheminEn('/styles/') }, { nom: famille.label, href: cheminFamille }, { nom: g.label, href: cheminEn(s.chemin) }])}` +
      `<h1>${h(g.label)}</h1>` +
      `<p>${h(famille.label)}${g.annee > 0 ? ` · ${g.annee}` : ''}${g.bpmRange ? ` · ${g.bpmRange[0]} to ${g.bpmRange[1]} BPM` : ''}${g.aliases.length ? ` · also known as ${h(g.aliases.join(', '))}` : ''}</p>` +
      `<p>${h(en.description)}</p>` +
      (g.tracks.length ? `<h2>${g.tracks.length} reference tracks</h2><ol>${g.tracks.map((t) => `<li>${h(t.artist)}: ${h(t.title)}${t.year ? ` (${t.year})` : ''}</li>`).join('')}</ol>` : '') +
      (fiche ? `<h2>At a glance</h2><ul>${fiche}</ul>` : '') +
      motifEnTexte(g.id, 'en', g.label) +
      festivalsDuStyleHtml(g.label, famille.label, 'en') +
      clubsDuStyleHtml(g.label, famille.label, 'en') +
      `<h2>Producing ${h(g.label)}</h2><p>${h(en.production)}</p>${rubriquesEn}` +
      tutoEnTexte(g.id, 'en') +
      (filiationEn ? `<h2>Lineage</h2>${filiationEn}` : '') +
      (artistes.length ? `<h2>Artists</h2><p>${h(artistes.slice(0, 30).join(', '))}</p>` : '') +
      `<h2>Frequently asked</h2>${questions.map(([q, r]) => `<h3>${h(q)}</h3><p>${h(r)}</p>`).join('')}` +
      (voisins.length ? `<h2>In the same family</h2><ul>${voisins.map((v) => `<li><a href="${cheminEn(cheminDuGenre.get(v.id) ?? '/styles/')}">${h(v.label)}</a></li>`).join('')}</ul>` : '') +
      (() => {
        const gId = guidePourFamilleStyle(famille.label);
        const gDef = guideParId(gId)!;
        return `<p>Produce this style with <a href="${cheminEn('/studio/')}">Sonaa Studio</a> (free beta for Mac and Windows, clips for all ${NB_GENRES} styles): <a href="${cheminDuGuide(gDef, 'en')}">${h(STUDIO_SEO_EN.guides[gId].h1)}</a>.</p>`;
      })() +
      `<p><a href="${cheminEn(s.chemin)}${s.hash}">Listen to ${h(g.label)} in the atlas</a> · <a href="${s.chemin}" hreflang="fr">Cette page en français</a></p>`,
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: questions.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) },
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: `${g.label}: history, key tracks and how to produce it`,
        description,
        inLanguage: 'en',
        image: cover ? [cover] : undefined,
        author: { '@type': 'Organization', name: 'SONAA', url: ORIGINE },
        publisher: { '@type': 'Organization', name: 'SONAA', url: ORIGINE },
        mainEntityOfPage: ORIGINE + cheminEn(s.chemin),
        dateModified: aujourdhui,
        about: { '@type': 'MusicGenre', name: g.label },
      },
      filAriane([{ nom: 'Atlas', href: cheminEn('/styles/') }, { nom: famille.label, href: cheminFamille }, { nom: g.label, href: cheminEn(s.chemin) }]),
    ],
  });
}

/* ═══ LES SOIREES ET LES SETS, DEPUIS LA BASE ═══ */

//ms comment : Address of the database
const SUPABASE_URL = process.env['VITE_SUPABASE_URL'];
//ms comment : Public key of the database
const SUPABASE_KEY = process.env['VITE_SUPABASE_ANON_KEY'];

//ms comment : One party
interface Soiree {
  //ms comment : Unique identifier
  id: string; titre: string; debut: string; fin: string | null; lieu: string | null; adresse: string | null;
  //ms comment : Web link
  lien: string | null; affiche: string | null; artistes: string[] | null; genres: string[] | null;
  //ms comment : Organizer
  organisateur: string | null; description: string | null; ville_id: string; prix: string | null; created_at: string;
  //ms comment : True when added by hand
  manuelle?: boolean | undefined;
}
//ms comment : A city of the calendar
interface Ville { id: string; slug: string; name: string; country_code: string; timezone: string; ra_area_id: number | null }
//ms comment : An artist who has a page on the site
interface ArtisteDuSite { user_id: string; nom: string; bio: string | null; lieu: string | null; avatar_path: string | null; banniere_path: string | null; liens: Record<string, string> | null; n_sets: number }
//ms comment : A mix or a track put online by a member
interface Set { id: string; user_id: string; titre: string; description: string | null; duree_s: number | null; cover_path: string | null; artiste_nom: string | null; created_at: string; genre_ids: string[] | null; nature: string | null }

//ms comment : Reads a table of the database, empty when it fails
async function lire<T>(chemin: string): Promise<T[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return [];
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${chemin}`, { headers: { apikey: SUPABASE_KEY } });
    if (!r.ok) return [];
    return (await r.json()) as T[];
  } catch {
    return [];
  }
}

//ms comment : True once the downloads of Sonaa Studio are open (ADR-152); without an answer, not yet
const STUDIO_SORTI = await (async (): Promise<boolean> => {
  if (!SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/sortie_studio`, { method: 'POST', headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' }, body: '{}' });
    return r.ok && (await r.json()) !== null;
  } catch {
    return false;
  }
})();
//ms comment : Whether a date carries its time zone
const aFuseau = (iso: string): boolean => /(?:Z|[+-]\d{2}:\d{2})$/.test(iso);
//ms comment : Writes a date for a reader, in the time zone of the city
const quandLisible = (iso: string, fuseau: string, loc: 'fr-CA' | 'en-CA' = 'fr-CA'): string => {
  const d = new Date(aFuseau(iso) ? iso : `${iso}Z`);
  return new Intl.DateTimeFormat(loc, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: aFuseau(iso) ? fuseau : 'UTC',
  }).format(d);
};

//ms comment : Text without long dashes
const sansTirets = (x: string | null | undefined): string | null =>
  x ? x.replace(/[\u2013\u2014]/g, '-') : null;

//ms comment : Cities of the calendar
const villesConnues = await lire<Ville>('villes?select=id,slug,name,country_code,timezone,ra_area_id&is_active=eq.true');
//ms comment : Date sixty days from now
const dans60Jours = new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString();
/* PAR TRANCHES DE MILLE : Supabase ne rend jamais plus de mille lignes par
   lecture, et Ticketmaster en verse plusieurs centaines depuis qu'il lit les
   vingt villes (ADR-118). Une seule lecture aurait coupe en silence les
   soirees les plus lointaines. */
//ms comment : Events of our own table, read a thousand at a time
const soireesManuellesBrutes: Soiree[] = [];
for (let depart = 0; depart < 10000; depart += 1000) {
  const tranche = await lire<Soiree>(
    `soirees_manuelles?select=id,titre,debut,fin,lieu,adresse,lien,affiche,artistes,genres,organisateur,description,ville_id,prix,created_at&publiee=eq.true&debut=gte.${new Date().toISOString()}&debut=lte.${dans60Jours}&order=debut.asc,id.asc&limit=1000&offset=${depart}`
  );
  soireesManuellesBrutes.push(...tranche);
  if (tranche.length < 1000) break;
}
//ms comment : The same events, marked as ours
const soireesManuelles = soireesManuellesBrutes.map((s): Soiree => ({ ...s, manuelle: true }));

//ms comment : Past manual events from the last 90 days kept alive with noindex and canonical to their city
const ilYa90Jours = new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString();
const soireesPasseesManuelles: Soiree[] = [];
for (let depart = 0; depart < 2000; depart += 1000) {
  const tranche = await lire<Soiree>(
    `soirees_manuelles?select=id,titre,debut,fin,lieu,adresse,lien,affiche,artistes,genres,organisateur,description,ville_id,prix,created_at&publiee=eq.true&debut=gte.${ilYa90Jours}&debut=lt.${new Date().toISOString()}&order=debut.desc,id.asc&limit=1000&offset=${depart}`
  );
  soireesPasseesManuelles.push(...tranche.map((s): Soiree => ({ ...s, manuelle: true })));
  if (tranche.length < 1000) break;
}

/* LES SOIREES DE RESIDENT ADVISOR, VILLE PAR VILLE. Sans elles, seules les
   villes qui ont une ligne dans soirees_manuelles recevaient une page
   /soirees/<ville>/, et dix-neuf villes actives sur vingt-trois restaient
   absentes du plan du site. On interroge la passerelle pour chaque ville
   active, on dedoublonne avec soirees_manuelles, et chaque ville comme chaque
   croisement ville x famille recoit sa page en francais et en anglais. */
//ms comment : An event as Resident Advisor gives it
interface SoireeRA {
  //ms comment : Unique identifier
  id: string;
  //ms comment : Title
  titre: string;
  //ms comment : Date
  date?: string;
  //ms comment : Start
  debut?: string | null;
  //ms comment : Venue
  lieu?: string | null;
  //ms comment : Address
  adresse?: string | null;
  //ms comment : Artists
  artistes?: string[];
  //ms comment : Styles
  genres?: string[];
  //ms comment : Poster picture
  affiche?: string | null;
  //ms comment : Web link
  lien?: string | null;
}
//ms comment : Events read at Resident Advisor
const soireesRA: Soiree[] = [];
for (let i = 0; i < villesConnues.length; i += 6) {
  await Promise.all(
    villesConnues.slice(i, i + 6).map(async (v) => {
      if (!v.ra_area_id) return;
      try {
        const u = `https://sonaa-sets.massivemedias.workers.dev/api/agenda?zone=${v.ra_area_id}&du=${aujourdhui}&au=${dans60Jours.slice(0, 10)}&pages=3`;
        const r = await fetch(u, { headers: { Origin: ORIGINE } });
        if (!r.ok) return;
        const j = (await r.json()) as { soirees?: SoireeRA[] };
        const deja = soireesManuelles.filter((m) => m.ville_id === v.id);
        for (const x of j.soirees ?? []) {
          const debut = x.debut ?? x.date;
          if (!debut || !x.titre) continue;
          const jour = debut.slice(0, 10);
          const cleTitre = slug(x.titre);
          if (deja.some((m) => m.debut.slice(0, 10) === jour && slug(m.titre) === cleTitre)) continue;
          soireesRA.push({
            id: `ra-${x.id}`,
            titre: sansTirets(x.titre) ?? x.titre,
            debut,
            fin: null,
            lieu: sansTirets(x.lieu),
            adresse: sansTirets(x.adresse),
            lien: x.lien ?? null,
            affiche: x.affiche ?? null,
            artistes: (x.artistes ?? []).map((a) => sansTirets(a) ?? a),
            genres: x.genres ?? [],
            organisateur: sansTirets(x.lieu),
            description: null,
            ville_id: v.id,
            prix: null,
            created_at: aujourdhui,
            manuelle: false,
          });
        }
      } catch {
        /* Si la passerelle ne repond pas pour une ville, on continue avec ce qu'on a. */
      }
    })
  );
}
//ms comment : Every event, by date
const soirees: Soiree[] = [...soireesManuelles, ...soireesRA].sort((a, b) => a.debut.localeCompare(b.debut));
/* LA FAMILLE D'UNE SOIREE, depuis ses styles en texte libre (« HARD TECHNO »,
   « Deep House ») : le meme rangement que pour les artistes. Une soiree peut
   tenir de plusieurs familles ; elle apparait dans chacune. */
//ms comment : Words that lead to a style or a family
const VOC = vocabulaire(STRUCTURES.flatMap((x) => x.genres.map((g) => ({ id: g.id, label: g.label }))), FAMILIES.map((f) => ({ id: f.id, label: f.label })));
//ms comment : Family of each style
const FAMILLE_DU_GENRE = new Map<string, string>();
FAMILIES.forEach((f, fi) => (STRUCTURES[fi]?.genres ?? []).forEach((g) => FAMILLE_DU_GENRE.set(g.id, f.id)));
//ms comment : Families of an event, found from its free styles
const famillesDeLaSoiree = (s: Soiree): string[] => {
  const out = new Set<string>();
  for (const nom of s.genres ?? []) {
    const cible = ranger(nom, VOC);
    if (!cible) continue;
    const id = cible.sorte === 'famille' ? cible.id : FAMILLE_DU_GENRE.get(cible.id);
    if (id) out.add(id);
  }
  return [...out];
};

/* CE QUE GOOGLE ATTEND D'UN EVENEMENT, ET QU'ON PEUT DIRE SANS INVENTER.
   Search Console, le 15 septembre 2026 : endDate, organizer, et dans
   l'offre price, priceCurrency et validFrom manquaient. La fin d'une soiree
   qui n'en annonce pas est posee six heures apres le debut, ce qui est une
   nuit de club ; l'organisateur inconnu devient la salle ; l'offre n'existe
   que si un prix se lit, en monnaie du pays. Un prix invente vaudrait
   pire qu'un champ vide. */
//ms comment : Currency of each country
const MONNAIE: Record<string, string> = { CA: 'CAD', US: 'USD', GB: 'GBP', CH: 'CHF', MX: 'MXN', BR: 'BRL', JP: 'JPY', AU: 'AUD' };
//ms comment : Currency of a country, the euro when unknown
const monnaieDe = (pays: string): string => MONNAIE[pays] ?? 'EUR';
//ms comment : Price as a number, 0 when free, null when it cannot be read
const prixLisible = (p: string | null): number | null => {
  if (!p) return null;
  if (/gratuit|free|libre/i.test(p)) return 0;
  const m = p.replace(',', '.').match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
};
//ms comment : Supposed end of an event: six hours later
const finPresumee = (debut: string): string => new Date(new Date(aFuseau(debut) ? debut : `${debut}Z`).getTime() + 6 * 3600 * 1000).toISOString();
//ms comment : Uses the announced end date only when it is valid and not before startDate
const finEvenement = (debut: string, fin: string | null): string => {
  if (!fin) return finPresumee(debut);
  const td = new Date(aFuseau(debut) ? debut : `${debut}Z`).getTime();
  const tf = new Date(aFuseau(fin) ? fin : `${fin}Z`).getTime();
  return !Number.isNaN(td) && !Number.isNaN(tf) && tf >= td ? fin : finPresumee(debut);
};
//ms comment : An event in the format Google expects
const evenementDe = (s: Soiree, v: Ville, cheminVille: string): unknown => {
  const prix = prixLisible(s.prix);
  const urlPropre = s.manuelle ? ORIGINE + `${cheminVille}${s.id}/` : (s.lien ?? ORIGINE + cheminVille);
  return {
    '@context': 'https://schema.org',
    '@type': 'MusicEvent',
    name: s.titre,
    startDate: s.debut,
    endDate: finEvenement(s.debut, s.fin),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: s.lieu ?? v.name, address: s.adresse ?? `${v.name}, ${v.country_code}` },
    image: s.affiche ? [s.affiche] : undefined,
    description: s.description ? couper(s.description, 300) : undefined,
    organizer: { '@type': 'Organization', name: s.organisateur ?? s.lieu ?? v.name, ...(s.lien ? { url: s.lien } : {}) },
    performer: (s.artistes ?? []).length ? (s.artistes ?? []).map((a) => ({ '@type': 'MusicGroup', name: a })) : { '@type': 'MusicGroup', name: s.titre },
    offers:
      prix !== null
        ? {
            '@type': 'Offer',
            price: prix,
            priceCurrency: monnaieDe(v.country_code),
            url: urlPropre,
            availability: 'https://schema.org/InStock',
            validFrom: s.created_at.slice(0, 10),
          }
        : undefined,
    url: urlPropre,
  };
};

if (soirees.length > 0) {
  const villesAvecSoirees = villesConnues.filter((v) => soirees.some((s) => s.ville_id === v.id));
  const carteSoirees = (titre: string, phrase: string, familleId: string, cle: string): Promise<string | null> =>
    fabriquerCarte({ titre, phrase, ...motifDeFamille(familleId) }, DIST, ORIGINE, 'soirees', cle);
  const [carteIndex, carteIndexEn] = await Promise.all([
    carteSoirees('Soirées électroniques', 'Ville par ville, ce soir et les prochains jours', 'techno', 'toutes'),
    carteSoirees('Electronic music events', 'City by city, tonight and upcoming nights', 'techno', 'toutes-en'),
  ]);
  ecrire({
    chemin: '/soirees/',
    alterne: cheminEn('/soirees/'),
    image: carteIndex ?? undefined,
    imageTaille: carteIndex ? TAILLE_CARTE : undefined,
    hash: '#/calendrier',
    titre: 'Les soirées de musique électronique, ville par ville · SONAA',
    description: `Le calendrier des soirées électroniques dans ${villesAvecSoirees.length} villes : techno, house, drum and bass, trance. Relevé chaque jour, avec la salle, l’heure et les billets.`,
    corps: `${entete([{ nom: 'Soirées', href: '/soirees/' }])}<h1>Les soirées de musique électronique</h1><ul>${villesAvecSoirees
      .map((v) => `<li><a href="/soirees/${v.slug}/">${h(v.name)}</a> : ${soirees.filter((s) => s.ville_id === v.id).length} soirées à venir</li>`)
      .join('')}</ul>`,
    jsonld: [filAriane([{ nom: 'Soirées', href: '/soirees/' }])],
  });
  ecrire({
    chemin: cheminEn('/soirees/'),
    langue: 'en',
    alterne: '/soirees/',
    image: carteIndexEn ?? undefined,
    imageTaille: carteIndexEn ? TAILLE_CARTE : undefined,
    hash: '#/calendrier',
    titre: `Electronic music events and club nights in ${villesAvecSoirees.length} cities · SONAA`,
    description: `Upcoming electronic music events across ${villesAvecSoirees.length} cities: techno, house, drum and bass, trance, ambient. Updated daily with venues, lineups and tickets.`,
    corps: `${enteteEn([{ nom: 'Events', href: cheminEn('/soirees/') }])}<h1>Electronic music events, city by city</h1><ul>${villesAvecSoirees
      .map((v) => `<li><a href="${cheminEn(`/soirees/${v.slug}/`)}">${h(v.name)}</a>: ${soirees.filter((s) => s.ville_id === v.id).length} upcoming events</li>`)
      .join('')}</ul>`,
    jsonld: [filAriane([{ nom: 'Events', href: cheminEn('/soirees/') }])],
  });

  const cartesParVille = new Map<string, { fr: string | null; en: string | null }>();
  for (let i = 0; i < villesAvecSoirees.length; i += 6) {
    await Promise.all(
      villesAvecSoirees.slice(i, i + 6).map(async (v) => {
        const [fr, en] = await Promise.all([
          carteSoirees(v.name, 'Les soirées électroniques de ce soir et des prochains jours', 'techno', v.slug),
          carteSoirees(v.name, 'Tonight and upcoming electronic music nights', 'techno', `${v.slug}-en`),
        ]);
        cartesParVille.set(v.slug, { fr, en });
      })
    );
  }

  const ligneSoireeFr = (s: Soiree, v: Ville, cheminVille: string): string => {
    const titreHtml = s.manuelle ? `<a href="${cheminVille}${s.id}/">${h(s.titre)}</a>` : `<strong>${h(s.titre)}</strong>`;
    return `<li>${titreHtml} : ${h(quandLisible(s.debut, v.timezone, 'fr-CA'))}${s.lieu ? `, ${h(s.lieu)}` : ''}${s.artistes?.length ? `, avec ${h(s.artistes.slice(0, 4).join(', '))}` : ''}</li>`;
  };
  const ligneSoireeEn = (s: Soiree, v: Ville, cheminVille: string): string => {
    const titreHtml = s.manuelle ? `<a href="${cheminVille}${s.id}/">${h(s.titre)}</a>` : `<strong>${h(s.titre)}</strong>`;
    return `<li>${titreHtml}: ${h(quandLisible(s.debut, v.timezone, 'en-CA'))}${s.lieu ? `, ${h(s.lieu)}` : ''}${s.artistes?.length ? `, with ${h(s.artistes.slice(0, 4).join(', '))}` : ''}</li>`;
  };

  for (const v of villesConnues) {
    const liste = soirees.filter((s) => s.ville_id === v.id);
    if (liste.length === 0) continue;
    const cheminVille = `/soirees/${v.slug}/`;
    const cheminVilleEn = cheminEn(cheminVille);
    const cartesVille = cartesParVille.get(v.slug) ?? { fr: null, en: null };
    /* UNE PAGE PAR FAMILLE ET PAR VILLE, quand elle a au moins deux dates :
       « soirées techno à Montréal », c'est ce que les gens tapent. */
    const parFamille = new Map<string, Soiree[]>();
    for (const s of liste) for (const f of famillesDeLaSoiree(s)) parFamille.set(f, [...(parFamille.get(f) ?? []), s]);
    const famillesIci = FAMILIES.filter((f) => (parFamille.get(f.id)?.length ?? 0) >= 2);
    const liensFamilles = famillesIci.length
      ? `<h2>Par style</h2><ul>${famillesIci.map((f) => `<li><a href="${cheminVille}${slug(f.label)}/">Soirées ${h(f.label.toLowerCase())} à ${h(v.name)}</a> : ${parFamille.get(f.id)?.length ?? 0}</li>`).join('')}</ul>`
      : '';
    const liensFamillesEn = famillesIci.length
      ? `<h2>By style</h2><ul>${famillesIci.map((f) => `<li><a href="${cheminVilleEn}${slug(f.label)}/">${h(f.label)} events in ${h(v.name)}</a>: ${parFamille.get(f.id)?.length ?? 0}</li>`).join('')}</ul>`
      : '';
    const releveFr = formaterDateCourte(aujourdhui, v.timezone, 'fr-CA');
    const releveEn = formaterDateCourte(aujourdhui, v.timezone, 'en-CA');
    for (const f of famillesIci) {
      const sous = parFamille.get(f.id) ?? [];
      const cheminFamille = `${cheminVille}${slug(f.label)}/`;
      const cheminFamilleEn = cheminEn(cheminFamille);
      const derniereFam = derniereDateSoirees(sous.map((s) => s.debut));
      const jusquAuFamFr = derniereFam ? formaterDateCourte(derniereFam, v.timezone, 'fr-CA') : releveFr;
      const jusquAuFamEn = derniereFam ? formaterDateCourte(derniereFam, v.timezone, 'en-CA') : releveEn;
      const resumeFamFr =
        sous.length === 1
          ? `1 soirée ${f.label.toLowerCase()} à venir à ${v.name} (${jusquAuFamFr}), relevé le ${releveFr}.`
          : `${sous.length} soirées ${f.label.toLowerCase()} à venir à ${v.name} jusqu’au ${jusquAuFamFr}, relevé le ${releveFr}.`;
      const resumeFamEn =
        sous.length === 1
          ? `1 upcoming ${f.label.toLowerCase()} event in ${v.name} (${jusquAuFamEn}), updated ${releveEn}.`
          : `${sous.length} upcoming ${f.label.toLowerCase()} events in ${v.name} through ${jusquAuFamEn}, updated ${releveEn}.`;
      ecrire({
        chemin: cheminFamille,
        alterne: cheminFamilleEn,
        hash: `#/calendrier?city=${v.slug}&famille=${f.id}`,
        titre: `Soirée ${f.label.toLowerCase()} ${v.name} : ${sous.length} dates à venir · SONAA`,
        description: `${sous.length} soirées ${f.label.toLowerCase()} à ${v.name} dans les 60 prochains jours, avec la salle, l’heure, les artistes et les billets. Relevé chaque jour.`,
        image: cartesVille.fr ?? sous.find((s) => s.affiche)?.affiche ?? undefined,
        imageTaille: cartesVille.fr ? TAILLE_CARTE : undefined,
        corps: `${entete([{ nom: 'Soirées', href: '/soirees/' }, { nom: v.name, href: cheminVille }, { nom: f.label, href: cheminFamille }])}<h1>Soirées ${h(f.label.toLowerCase())} à ${h(v.name)}</h1><p class="cal-resume-ville" data-resume-ville="1">${h(resumeFamFr)}</p><p><a href="/styles/${slug(f.label)}/">Ce qu’est la ${h(f.label.toLowerCase())}</a>, et ses genres.</p><ul>${sous
          .map((s) => ligneSoireeFr(s, v, cheminVille))
          .join('')}</ul><p><a href="${cheminVille}">Toutes les soirées à ${h(v.name)}</a> · <a href="${cheminFamilleEn}" hreflang="en">In English</a></p>`,
        jsonld: [filAriane([{ nom: 'Soirées', href: '/soirees/' }, { nom: v.name, href: cheminVille }, { nom: f.label, href: cheminFamille }]), ...sous.slice(0, 50).map((s) => evenementDe(s, v, cheminVille))],
      });
      ecrire({
        chemin: cheminFamilleEn,
        langue: 'en',
        alterne: cheminFamille,
        hash: `#/calendrier?city=${v.slug}&famille=${f.id}`,
        titre: `${f.label} events in ${v.name}: ${sous.length} upcoming nights · SONAA`,
        description: `${sous.length} upcoming ${f.label.toLowerCase()} events and club nights in ${v.name} over the next 60 days, with venues, hours, lineups and tickets. Updated daily.`,
        image: cartesVille.en ?? sous.find((s) => s.affiche)?.affiche ?? undefined,
        imageTaille: cartesVille.en ? TAILLE_CARTE : undefined,
        corps: `${enteteEn([{ nom: 'Events', href: cheminEn('/soirees/') }, { nom: v.name, href: cheminVilleEn }, { nom: f.label, href: cheminFamilleEn }])}<h1>${h(f.label)} events in ${h(v.name)}</h1><p class="cal-resume-ville" data-resume-ville="1">${h(resumeFamEn)}</p><p><a href="${cheminEn(`/styles/${slug(f.label)}/`)}">Explore ${h(f.label)}</a> and its subgenres.</p><ul>${sous
          .map((s) => ligneSoireeEn(s, v, cheminVille))
          .join('')}</ul><p><a href="${cheminVilleEn}">All events in ${h(v.name)}</a> · <a href="${cheminFamille}" hreflang="fr">En français</a></p>`,
        jsonld: [filAriane([{ nom: 'Events', href: cheminEn('/soirees/') }, { nom: v.name, href: cheminVilleEn }, { nom: f.label, href: cheminFamilleEn }]), ...sous.slice(0, 50).map((s) => evenementDe(s, v, cheminVille))],
      });
    }
    const evenement = (s: Soiree): unknown => evenementDe(s, v, cheminVille);
    const derniereVille = derniereDateSoirees(liste.map((s) => s.debut));
    const jusquAuVilleFr = derniereVille ? formaterDateCourte(derniereVille, v.timezone, 'fr-CA') : releveFr;
    const jusquAuVilleEn = derniereVille ? formaterDateCourte(derniereVille, v.timezone, 'en-CA') : releveEn;
    const resumeVilleFr =
      liste.length === 1
        ? `1 soirée électronique à venir à ${v.name} (${jusquAuVilleFr}), relevé le ${releveFr}.`
        : `${liste.length} soirées électroniques à venir à ${v.name} jusqu’au ${jusquAuVilleFr}, relevé le ${releveFr}.`;
    const resumeVilleEn =
      liste.length === 1
        ? `1 upcoming electronic music event in ${v.name} (${jusquAuVilleEn}), updated ${releveEn}.`
        : `${liste.length} upcoming electronic music events in ${v.name} through ${jusquAuVilleEn}, updated ${releveEn}.`;
    ecrire({
      chemin: cheminVille,
      alterne: cheminVilleEn,
      image: cartesVille.fr ?? undefined,
      imageTaille: cartesVille.fr ? TAILLE_CARTE : undefined,
      hash: `#/calendrier?city=${v.slug}`,
      titre: `Soirées électro à ${v.name} : ${liste.length} dates à venir · SONAA`,
      description: `${liste.length} soirées de musique électronique à ${v.name} dans les 60 prochains jours : techno, house, drum and bass, avec la salle, l’heure et les billets.`,
      corps: `${entete([{ nom: 'Soirées', href: '/soirees/' }, { nom: v.name, href: cheminVille }])}<h1>Soirées électroniques à ${h(v.name)}</h1><p class="cal-resume-ville" data-resume-ville="1">${h(resumeVilleFr)}</p>${liensFamilles}<h2>Toutes les dates</h2><ul>${liste
        .map((s) => ligneSoireeFr(s, v, cheminVille))
        .join('')}</ul><p>${VILLES_CLUBS.some((c) => c.slug === v.slug) ? `<a href="/clubs/${v.slug}/">Les clubs de ${h(v.name)}</a> · ` : ''}<a href="${cheminVilleEn}" hreflang="en">Electronic music events in ${h(v.name)} (English)</a></p>`,
      jsonld: [filAriane([{ nom: 'Soirées', href: '/soirees/' }, { nom: v.name, href: cheminVille }]), ...liste.slice(0, 50).map(evenement)],
    });
    ecrire({
      chemin: cheminVilleEn,
      langue: 'en',
      alterne: cheminVille,
      image: cartesVille.en ?? undefined,
      imageTaille: cartesVille.en ? TAILLE_CARTE : undefined,
      hash: `#/calendrier?city=${v.slug}`,
      titre: `${v.name} electronic & EDM events: ${liste.length} upcoming nights · SONAA`,
      description: `${liste.length} upcoming electronic music events in ${v.name} over the next 60 days: techno, house, drum and bass, trance, with venues, hours and tickets.`,
      corps: `${enteteEn([{ nom: 'Events', href: cheminEn('/soirees/') }, { nom: v.name, href: cheminVilleEn }])}<h1>Electronic music events in ${h(v.name)}</h1><p class="cal-resume-ville" data-resume-ville="1">${h(resumeVilleEn)}</p>${liensFamillesEn}<h2>All upcoming dates</h2><ul>${liste
        .map((s) => ligneSoireeEn(s, v, cheminVille))
        .join('')}</ul><p>${VILLES_CLUBS.some((c) => c.slug === v.slug) ? `<a href="${cheminEn(`/clubs/${v.slug}/`)}">Clubs in ${h(v.name)}</a> · ` : ''}<a href="${cheminVille}" hreflang="fr">Soirées électroniques à ${h(v.name)} (français)</a></p>`,
      jsonld: [filAriane([{ nom: 'Events', href: cheminEn('/soirees/') }, { nom: v.name, href: cheminVilleEn }]), ...liste.slice(0, 50).map(evenement)],
    });
    for (const s of liste.filter((x) => x.manuelle)) {
      const quand = quandLisible(s.debut, v.timezone);
      ecrire({
        chemin: `${cheminVille}${s.id}/`,
        hash: `#/calendrier?city=${v.slug}`,
        titre: `${s.titre} · ${s.lieu ?? v.name} · ${quand} · SONAA`,
        description: couper(`${s.titre}, ${quand}${s.lieu ? ` à ${s.lieu}` : ''}, ${v.name}.${s.artistes?.length ? ` Avec ${s.artistes.join(', ')}.` : ''}${s.description ? ` ${s.description}` : ''}`, 158),
        image: s.affiche ?? undefined,
        corps:
          `${entete([{ nom: 'Soirées', href: cheminVille }, { nom: v.name, href: cheminVille }, { nom: s.titre, href: `${cheminVille}${s.id}/` }])}<h1>${h(s.titre)}</h1>` +
          `<p>${h(quand)}${s.lieu ? ` · ${h(s.lieu)}` : ''}${s.adresse ? ` · ${h(s.adresse)}` : ''}</p>` +
          (s.artistes?.length ? `<p>Avec ${h(s.artistes.join(', '))}</p>` : '') +
          (s.genres?.length ? `<p>Styles : ${h(s.genres.join(', '))}</p>` : '') +
          (s.description ? `<p>${h(s.description)}</p>` : '') +
          (s.lien ? `<p><a href="${h(s.lien)}" rel="noopener">Billets et détails</a></p>` : '') +
          `<p><a href="${cheminVille}">Toutes les soirées à ${h(v.name)}</a></p>`,
        jsonld: [evenement(s)],
      });
    }
  }
}

//ms comment : Ended manual events redirect softly to their city calendar via canonical + noindex
for (const s of soireesPasseesManuelles) {
  const v = villesConnues.find((x) => x.id === s.ville_id);
  if (!v) continue;
  const cheminVille = `/soirees/${v.slug}/`;
  const quand = quandLisible(s.debut, v.timezone);
  ecrire({
    chemin: `${cheminVille}${s.id}/`,
    hash: `#/calendrier?city=${v.slug}`,
    canonique: cheminVille,
    noindex: true,
    titre: `${s.titre} (terminée) · ${v.name} · SONAA`,
    description: couper(`Cette soirée (${quand}) est terminée. Découvre les prochaines soirées électroniques à ${v.name}.`, 158),
    corps:
      `${entete([{ nom: 'Soirées', href: cheminVille }, { nom: v.name, href: cheminVille }, { nom: s.titre, href: `${cheminVille}${s.id}/` }])}<h1>${h(s.titre)}</h1>` +
      `<p>Cette soirée est terminée (${h(quand)}). <a href="${cheminVille}">Découvre les prochaines soirées à ${h(v.name)}</a>.</p>`,
    jsonld: [filAriane([{ nom: 'Soirées', href: '/soirees/' }, { nom: v.name, href: cheminVille }])],
  });
}

//ms comment : Mixes and tracks put online by the members
const sets = await lire<Set>('sets_publics?select=id,user_id,titre,description,duree_s,cover_path,artiste_nom,created_at,genre_ids,nature&order=created_at.desc&limit=500');
if (sets.length > 0) {
  const pochette = (c: string | null): string | undefined =>
    c ? `${SUPABASE_URL}/storage/v1/object/public/covers/${c}` : undefined;
  const dureeIso = (s: number | null): string | undefined => (s ? `PT${Math.floor(s / 60)}M${s % 60}S` : undefined);

  /* ═══ L'IMAGE DE PARTAGE, EN JPEG ═══ Les pochettes sont deposees en WebP,
     et la documentation de Facebook ne cite que JPEG, PNG et GIF. Mika, le
     27 octobre 2026 : « fais la copie JPEG des pochettes ». Chaque mixtape
     recoit donc une image de 1200 sur 630, le format de l'apercu : la
     pochette entiere au centre, sur un fond fait d'elle-meme, floute et
     assombri, pour qu'aucun cadrage ne coupe son texte. Le nom porte une
     empreinte du chemin de la pochette : une pochette changee change
     d'adresse, et Facebook ne ressert pas l'ancienne de son cache. Si la
     pochette ne se lit pas, la page garde le WebP. */
  const TAILLE_OG = [1200, 630] as const;
  const MARGE_OG = 40;
  /** L'image de partage d'une image source, ecrite sous /og/<dossier>/ ;
      son adresse publique, ou null si la source ne se lit pas. */
  const fabriquerImage = async (source: string, chemin: string, dossier: string, cle: string): Promise<string | null> => {
    try {
      const r = await fetch(source);
      if (!r.ok) return null;
      const brut = Buffer.from(await r.arrayBuffer());
      const [l, ht] = TAILLE_OG;
      const fond = await sharp(brut).resize(l, ht, { fit: 'cover' }).blur(36).modulate({ brightness: 0.4 }).toBuffer();
      const devant = await sharp(brut).resize(l - 2 * MARGE_OG, ht - 2 * MARGE_OG, { fit: 'inside' }).toBuffer();
      const nom = `${cle}-${createHash('sha1').update(chemin).digest('hex').slice(0, 8)}.jpg`;
      mkdirSync(join(DIST, 'og', dossier), { recursive: true });
      await sharp(fond).composite([{ input: devant, gravity: 'center' }]).jpeg({ quality: 84, mozjpeg: true }).toFile(join(DIST, 'og', dossier, nom));
      return `${ORIGINE}/og/${dossier}/${nom}`;
    } catch {
      return null;
    }
  };
  /* Six a la fois : assez pour ne pas attendre, pas assez pour se faire
     refuser par le stockage. */
  const parSix = async <T,>(liste: readonly T[], f: (x: T) => Promise<void>): Promise<void> => {
    for (let i = 0; i < liste.length; i += 6) await Promise.all(liste.slice(i, i + 6).map(f));
  };
  const imagesDePartage = new Map<string, string>();
  await parSix(sets, async (s) => {
    const source = pochette(s.cover_path);
    const image = source && s.cover_path ? await fabriquerImage(source, s.cover_path, 'mixtapes', s.id) : null;
    if (image) imagesDePartage.set(s.id, image);
  });

  /* ═══ TRACKS, ET SES ANCIENS NOMS QUI Y MENENT ═══
   *
   * Tracks depuis le 26 decembre 2026 (ADR-144) : la liste est a /tracks/, un
   * morceau a /tracks/<id>/, une mixtape garde /mixtapes/<id>/. La section
   * s'appelait Sons jusqu'au 17 septembre 2026, puis Mixtapes. Ses 4 adresses
   * etaient dans le plan du site soumis a Google et a Bing trois jours plus
   * tot. GitHub Pages ne sait pas repondre 301 : la seule redirection
   * possible est une page qui se sert elle-meme et qui DIT, par un
   * canonique, ou est la bonne. C'est ce que fait `jumelle` ci-dessous. Les
   * anciennes adresses restent donc servies, gardent leur contenu lisible
   * pour qui arrive dessus, et sortent du plan du site. */
  const jumelle = (p: Page, anciennes: readonly string[]): void => {
    ecrire(p);
    for (const chemin of anciennes) ecrire({
      ...p,
      chemin,
      canonique: p.chemin,
      /* Le corps porte le lien vers la bonne adresse, en tete : un visiteur
         qui arrive par un vieux lien doit pouvoir cliquer, pas seulement
         etre compris par un robot. */
      corps: `<p><a href="${p.chemin}">${h(p.titre.replace(/ · SONAA$/, ''))}</a></p>${p.corps}`,
    });
  };

  const adresseDuSon = (s: Set): string => `/${s.nature === 'morceau' ? 'tracks' : 'mixtapes'}/${s.id}/`;
      const listeDesSons = (l: readonly Set[]): string =>
    `<ul>${l.map((s) => `<li><a href="${adresseDuSon(s)}">${h(s.titre)}</a> par ${h(s.artiste_nom ?? 'sans nom')}</li>`).join('')}</ul>`;
  const morceaux = sets.filter((s) => s.nature === 'morceau');
  const mixtapes = sets.filter((s) => s.nature !== 'morceau');
  jumelle({
    chemin: '/tracks/',
    hash: '#/tracks',
    titre: 'Tracks : les morceaux et les mixtapes des artistes de SONAA · SONAA',
    description: `${sets.length} sons déposés par les membres de SONAA, morceaux et mixtapes, à écouter en entier, classés par style.`,
    corps: `${entete([{ nom: 'Tracks', href: '/tracks/' }])}<h1>Tracks</h1>${morceaux.length ? `<h2>Les morceaux</h2>${listeDesSons(morceaux)}` : ''}${mixtapes.length ? `<h2>Les mixtapes</h2>${listeDesSons(mixtapes)}` : ''}`,
    jsonld: [filAriane([{ nom: 'Tracks', href: '/tracks/' }])],
  }, ['/mixtapes/', '/sons/']);
  for (const s of sets) {
    const genres = (s.genre_ids ?? []).map((id) => STRUCTURES.flatMap((x) => x.genres).find((x) => x.id === id)?.label ?? id);
    const morceau = s.nature === 'morceau';
    const chemin = adresseDuSon(s);
    jumelle({
      chemin,
      hash: `#${chemin.slice(0, -1)}`,
      titre: `${s.titre} par ${s.artiste_nom ?? 'un membre de SONAA'} : ${morceau ? 'morceau' : 'mixtape'} à écouter · SONAA`,
      description: couper(`${s.titre}, ${morceau ? 'un morceau' : 'une mixtape'} de ${s.artiste_nom ?? 'un membre de SONAA'}${s.duree_s ? ` (${Math.round(s.duree_s / 60)} min)` : ''}${genres.length ? `, ${genres.join(', ')}` : ''}.${s.description ? ` ${s.description}` : ''}`, 158),
      image: imagesDePartage.get(s.id) ?? pochette(s.cover_path),
      imageTaille: imagesDePartage.has(s.id) ? TAILLE_OG : undefined,
      corps: `${entete([{ nom: 'Tracks', href: '/tracks/' }, { nom: s.titre, href: chemin }])}<h1>${h(s.titre)}</h1><p>${h(s.artiste_nom ?? '')}${s.duree_s ? ` · ${Math.round(s.duree_s / 60)} min` : ''}${genres.length ? ` · ${h(genres.join(', '))}` : ''}</p>${s.description ? `<p>${h(s.description)}</p>` : ''}<p><a href="${chemin}#${chemin.slice(0, -1)}">Écouter ${morceau ? 'ce morceau' : 'cette mixtape'}</a></p>`,
      jsonld: [
        {
          '@context': 'https://schema.org',
          '@type': 'MusicRecording',
          name: s.titre,
          byArtist: { '@type': 'MusicGroup', name: s.artiste_nom ?? 'SONAA' },
          duration: dureeIso(s.duree_s),
          genre: genres,
          image: pochette(s.cover_path),
          datePublished: s.created_at.slice(0, 10),
          url: `${ORIGINE}${chemin}`,
        },
      ],
    }, morceau ? [] : [`/sons/${s.id}/`]);
  }
  /* ═══ LES ARTISTES, depuis le 27 octobre 2026 ═══ Mika : « fais pareil
     pour les profils d'artistes ». La page publique d'un artiste vivait
     sous #/mixtapes/a/<compte>, une ancre qu'aucun robot de partage ne lit.
     Elle a maintenant son chemin, /artistes/<compte>/, et son image de
     partage : la banniere si l'artiste en a une, sinon son portrait, sur le
     meme fond floute que les pochettes. */
  const artistes = await lire<ArtisteDuSite>('artistes_publics?select=user_id,nom,bio,lieu,avatar_path,banniere_path,liens,n_sets&order=dernier_set.desc&limit=500');
  const portrait = (c: string | null): string | undefined =>
    c ? `${SUPABASE_URL}/storage/v1/object/public/avatars/${c}` : undefined;
  const imagesDArtistes = new Map<string, string>();
  await parSix(artistes, async (a) => {
    const chemin = a.banniere_path ?? a.avatar_path;
    const source = portrait(chemin);
    const image = source && chemin ? await fabriquerImage(source, chemin, 'artistes', a.user_id) : null;
    if (image) imagesDArtistes.set(a.user_id, image);
  });
  if (artistes.length > 0) {
    const pageTracks = pages.find((p) => p.chemin === '/tracks/');
    if (pageTracks) {
      ajouterAuCorps(pageTracks, `<h2>Les artistes</h2><ul>${artistes.map((a) => `<li><a href="/artistes/${a.user_id}/">${h(a.nom)}</a></li>`).join('')}</ul>`);
    }
  }
  for (const a of artistes) {
    const siens = sets.filter((s) => s.user_id === a.user_id);
    const n = siens.length || a.n_sets;
    const liens = Object.values(a.liens ?? {}).filter((u) => /^https:\/\//.test(u));
    ecrire({
      chemin: `/artistes/${a.user_id}/`,
      hash: `#/mixtapes/a/${a.user_id}`,
      titre: `${a.nom} : ${n > 1 ? `${n} sons` : 'un son'} à écouter · SONAA`,
      description: couper(`${a.nom}${a.lieu ? `, ${a.lieu}` : ''}. ${a.bio ? a.bio : `${n > 1 ? `${n} sons` : 'Un son'} à écouter en entier sur SONAA.`}`, 158),
      image: imagesDArtistes.get(a.user_id) ?? portrait(a.banniere_path ?? a.avatar_path),
      imageTaille: imagesDArtistes.has(a.user_id) ? TAILLE_OG : undefined,
      corps:
        `${entete([{ nom: 'Tracks', href: '/tracks/' }, { nom: a.nom, href: `/artistes/${a.user_id}/` }])}<h1>${h(a.nom)}</h1>` +
        (a.lieu ? `<p>${h(a.lieu)}</p>` : '') +
        (a.bio ? `<p>${h(a.bio)}</p>` : '') +
        (siens.length ? `<h2>Ses tracks</h2><ul>${siens.map((s) => `<li><a href="${adresseDuSon(s)}">${h(s.titre)}</a></li>`).join('')}</ul>` : '') +
        `<p><a href="/artistes/${a.user_id}/#/mixtapes/a/${a.user_id}">Écouter sur SONAA</a></p>`,
      jsonld: [
        filAriane([{ nom: 'Tracks', href: '/tracks/' }, { nom: a.nom, href: `/artistes/${a.user_id}/` }]),
        {
          '@context': 'https://schema.org',
          '@type': 'MusicGroup',
          name: a.nom,
          ...(a.bio ? { description: a.bio } : {}),
          ...(a.avatar_path ? { image: portrait(a.avatar_path) } : {}),
          ...(liens.length ? { sameAs: liens } : {}),
          url: `${ORIGINE}/artistes/${a.user_id}/`,
        },
      ],
    });
  }
}

/* ═══ LA COUCHE MARCHANDE ═══ Sa page s'appelle #/boutique depuis le
   26 decembre 2026, quand /tracks/ est devenu la section des sons (ADR-144).
   Elle n'a pas de page pre-rendue : la vente n'existe pas, et rien ne doit
   laisser croire a un moteur qu'on y achete quelque chose (Mika, le
   21 septembre 2026). Le jour ou MARCHAND_ACTIF passe a `true`, lui ecrire la
   sienne ici, a /boutique/, et la dire a chemins.ts. */

/* LE PANIER A TOUJOURS ETE HORS INDEX : il est vide pour tout le monde sauf
   pour celui qui l'a rempli. Tant que rien ne se vend, il ne dit meme plus
   qu'il est un panier, il dit qu'il n'y a rien a acheter. */
ecrire({
  chemin: '/panier/',
  hash: '#/panier',
  noindex: true,
  titre: MARCHAND_ACTIF ? 'Panier · SONAA' : 'Bientôt · SONAA',
  description: MARCHAND_ACTIF
    ? 'Ton panier sur SONAA.'
    : 'Il n’y a rien à acheter sur SONAA pour l’instant.',
  corps: MARCHAND_ACTIF
    ? `${entete([{ nom: 'Panier', href: '/panier/' }])}<h1>Panier</h1><p>Ton panier est vide.</p>`
    : `${entete([{ nom: 'Bientôt', href: '/panier/' }])}<h1>Bientôt</h1><p>Il n’y a rien à acheter sur SONAA pour l’instant. Cette adresse restera la même le jour où la vente ouvrira.</p><p><a href="/">Voir les soirées</a></p>`,
  jsonld: [],
});

//ms comment : Legal pages
const LEGALES: readonly { chemin: string; hash: string; titre: string; description: string; sections: readonly (string | { titre: string; corps: string })[] }[] = [
  {
    chemin: '/conditions/',
    hash: '#/conditions',
    titre: 'Conditions d’utilisation · SONAA',
    description: 'Les conditions d’utilisation de SONAA : le service, le compte, ce que tu déposes, la vente, les responsabilités.',
    sections: ['Ce qu’est le service', 'Le compte', 'Ce que tu déposes', 'La vente', 'Responsabilités', 'Droit applicable'],
  },
  {
    chemin: '/confidentialite/',
    hash: '#/confidentialite',
    titre: 'Politique de confidentialité · SONAA',
    description: 'Ce que SONAA collecte, à quoi cela sert, ce qui est partagé, combien de temps, et tes droits.',
    sections: ['Ce qui est collecté', 'À quoi cela sert', 'Ce qui est partagé', 'Combien de temps', 'Tes droits', 'Nous écrire'],
  },
  {
    chemin: '/mentions/',
    hash: '#/mentions',
    titre: 'Mentions légales · SONAA',
    description: 'L’éditeur de SONAA, son hébergement, son contact, ses liens d’affiliation et la propriété intellectuelle.',
    sections: [
      'L’éditeur',
      'L’hébergement',
      'Contact',
      /* LA SECTION DEJA ECRITE, en clair pour les robots aussi : le contrat
         des Partenaires Amazon exige sa phrase sur le site. Meme texte que
         mentionsAffiliationCorps dans src/langue/langue.ts. */
      {
        titre: 'Liens d’affiliation',
        corps:
          'Les liens « Voir chez » des cours et des pages de marques mènent à des boutiques partenaires : Plugin Boutique, Reverb (par le réseau Awin) et Amazon.ca. Un achat fait par eux rapporte une petite commission à SONAA, sans frais pour l’acheteur. En tant que Partenaire Amazon, SONAA réalise un bénéfice sur les achats remplissant les conditions requises.',
      },
      {
        titre: 'Cartographie',
        corps:
          'Les cartes interactives de SONAA sont rendues avec MapLibre GL à partir des tuiles vectorielles d’OpenFreeMap (© OpenMapTiles). Les données géographiques proviennent d’OpenStreetMap (© les contributeurs d’OpenStreetMap, sous licence ODbL).',
      },
      'Propriété intellectuelle',
    ],
  },
];
//ms comment : Text shown while a legal page is being written
const EN_REDACTION = 'Texte juridique en rédaction, à recevoir de l’avocat.';
for (const l of LEGALES) {
  ecrire({
    chemin: l.chemin,
    hash: l.hash,
    titre: l.titre,
    description: l.description,
    corps:
      `${entete([{ nom: l.titre.replace(/ · SONAA$/, ''), href: l.chemin }])}<h1>${h(l.titre.replace(/ · SONAA$/, ''))}</h1><p>${EN_REDACTION}</p>` +
      l.sections
        .map((x) => (typeof x === 'string' ? { titre: x, corps: EN_REDACTION } : x))
        .map((x) => `<h2>${h(x.titre)}</h2><p>${h(x.corps)}</p>`)
        .join(''),
    jsonld: [filAriane([{ nom: l.titre.replace(/ · SONAA$/, ''), href: l.chemin }])],
  });
}

/* ═══ ANNONCEZ SUR SONAA ═══ La page que Mika envoie aux magasins (ADR-128).
   Une vraie adresse, /annoncer/, pour qu'un lien colle dans un courriel
   s'ouvre sur elle. Les chiffres en direct ne vivent que dans l'app. */
ecrire({
  chemin: '/annoncer/',
  hash: '#/annoncer',
  titre: 'Annoncer sur SONAA',
  description: 'Un encart au mois sur SONAA, posé là où la page parle déjà de ce que tu vends : cours de production, pages de marques, calendrier des soirées. Sans cookie ni pistage.',
  corps:
    `${entete([{ nom: 'Annoncer sur SONAA', href: '/annoncer/' }])}<h1>Annoncer sur SONAA</h1>` +
    '<p>Un encart au mois, posé là où la page parle déjà de ce que tu vends : les synthés dans les cours de production, une marque sur sa page, ta ville dans le calendrier.</p>' +
    '<h2>Les emplacements</h2><p>L’accueil, les cours de production, les pages de marques et le calendrier d’une ville.</p>' +
    '<h2>Le format</h2><p>Une image de 1200 × 400 px, un lien, et une phrase en français et en anglais.</p>' +
    '<h2>Sans pistage</h2><p>Le ciblage vient de la page, jamais du visiteur. Aucun cookie, aucun profil, aucun script de régie.</p>',
  jsonld: [filAriane([{ nom: 'Annoncer sur SONAA', href: '/annoncer/' }])],
});

/* ═══ SONAA STUDIO ═══ La page du logiciel (ADR-136), dans les deux langues :
   les 52 plugins, chacun avec sa phrase, sortent des textes de la page. Le
   nom affiche est celui de `PLUGINS`. */
//ms comment : Plugins of Sonaa Studio
const nomsStudio = PLUGINS;

//ms comment : What each plugin is, in the words of the app
const CATALOGUE_RTFM = JSON.parse(readFileSync(fileURLToPath(new URL('../src/studio/rtfm/donnees/catalogue.json', import.meta.url)), 'utf8')) as { nom: string; fr: string[]; en: string[] }[];

//ms comment : Shared Organization schema for SONAA, embedded on pages referencing it
const SCHEMA_ORG = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${ORIGINE}/#org`,
  name: 'SONAA',
  url: `${ORIGINE}/`,
  logo: `${ORIGINE}/brand/sonaa-logo.png`,
  foundingLocation: 'Montréal',
  founder: { '@type': 'Person', name: 'Michael Sanchez', alternateName: 'Maudite Machine' },
  sameAs: ['https://www.instagram.com/sonaa.ca/', 'https://github.com/massivemedias/Sonaa'],
};
//ms comment : Compact inline publisher reference so standalone SoftwareApplication nodes never dangle
const PUBLISHER_ORG = {
  '@type': 'Organization',
  '@id': `${ORIGINE}/#org`,
  name: 'SONAA',
  url: `${ORIGINE}/`,
};

//ms comment : Sonaa Studio in the format of the search engines
const schemaStudioApp = (langue: 'fr' | 'en'): unknown => {
  const x = langue === 'fr' ? STUDIO_PAGE_FR : STUDIO_PAGE_EN;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${ORIGINE}/studio/#app`,
    name: 'Sonaa Studio',
    url: `${ORIGINE}${langue === 'fr' ? '/studio/' : cheminEn('/studio/')}`,
    operatingSystem: 'macOS 11+, Windows',
    softwareRequirements:
      langue === 'fr'
        ? 'Mac Apple Silicon ou Intel (macOS 11+) ou PC Windows'
        : 'Apple Silicon or Intel Mac (macOS 11+) or Windows PC',
    applicationCategory: 'MultimediaApplication',
    applicationSubCategory: 'Digital Audio Workstation',
    inLanguage: ['fr', 'en', 'es'],
    description: x.phrase,
    image: `${ORIGINE}/studio/partage-${langue}.jpg`,
    screenshot: `${ORIGINE}/studio/partage-${langue}.jpg`,
    featureList: [
      langue === 'fr' ? '52 instruments et effets intégrés en 7 familles' : '52 built-in instruments and effects across 7 families',
      langue === 'fr' ? 'Plugins externes VST3, CLAP et Audio Units sur Mac' : 'VST3, CLAP and Audio Units (Mac) third-party plugins',
      langue === 'fr' ? 'Vues Live (clips) et Track (arrangement) sans coupure' : 'Seamless Live (clip) and Track (arrangement) views',
      langue === 'fr' ? 'Support MPE sur Wave, Tandem et Touch' : 'MPE support on Wave, Tandem and Touch',
      langue === 'fr' ? 'Boîte à rythmes 16 pistes / 64 pas et Cargo 64 pads' : '16-track 64-step Drum Box and 64-pad Cargo',
      langue === 'fr' ? 'Deux platines DJ Decks et séparation 4 voix Editor' : 'Decks dual turntables and 4-stem Editor',
      langue === 'fr' ? 'Clips pour les 257 styles de l’atlas et 329 sons/boucles' : 'Clips for all 257 atlas styles and 329 sounds and loops',
      langue === 'fr' ? 'Export WAV, AIFF et FLAC, publication vers sonaa.ca/tracks/' : 'WAV, AIFF and FLAC export plus direct publish to sonaa.ca/tracks/',
    ],
    publisher: PUBLISHER_ORG,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CAD',
      availability: STUDIO_SORTI ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
      availabilityStarts: '2027-01-02',
      availabilityEnds: '2027-01-29',
    },
  };
};

//ms comment : Questions and answers in the format of the search engines
const schemaFaq = (items: readonly QuestionReponse[]): unknown => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.r },
  })),
});

//ms comment : Questions and answers written on the page
const listeFaqHtml = (titre: string, items: readonly QuestionReponse[]): string =>
  `<h2>${h(titre)}</h2><dl>${items.map((item) => `<dt>${h(item.q)}</dt><dd>${h(item.r)}</dd>`).join('')}</dl>`;

/** Sonaa Studio en tete de l'accueil : son nom, sa date, une phrase et le lien
    vers sa page et ses guides phares (ADR-141, ADR-146). */
//ms comment : Sonaa Studio at the top of the home page: name, date, sentence and links
const studioEnTete = (langue: 'fr' | 'en'): string => {
  const x = langue === 'fr' ? STUDIO_PAGE_FR : STUDIO_PAGE_EN;
  const seo = langue === 'fr' ? STUDIO_SEO_FR : STUDIO_SEO_EN;
  const phares = ['daw-gratuit', 'plugins-integres', 'vst3-clap-au', 'boite-a-rythmes'] as const;
  const liens = phares
    .map((id) => {
      const g = guideParId(id)!;
      return `<li><a href="${cheminDuGuide(g, langue)}">${h(seo.guides[id].h1)}</a></li>`;
    })
    .join('');
  return `<h1>Sonaa Studio, ${etatDuStudio(langue, STUDIO_SORTI)}</h1><p>${h(x.phrase)} <a href="${langue === 'fr' ? '/studio/' : cheminEn('/studio/')}">${h(x.programme)}</a></p><ul>${liens}</ul>`;
};

for (const langue of ['fr', 'en'] as const) {
  const x = langue === 'fr' ? STUDIO_PAGE_FR : STUDIO_PAGE_EN;
  const seo = langue === 'fr' ? STUDIO_SEO_FR : STUDIO_SEO_EN;
  const etat = etatDuStudio(langue, STUDIO_SORTI);
  const chemin = langue === 'fr' ? '/studio/' : cheminEn('/studio/');
  const prefixeStudio = langue === 'fr' ? '/studio' : cheminEn('/studio');
  const tete = langue === 'fr' ? entete : enteteEn;
  const fil = [{ nom: 'Sonaa Studio', href: chemin }];
  const appLd = schemaStudioApp(langue);
  const rtfm = langue === 'fr' ? RTFM_FR : RTFM_EN;

  /* Page principale /studio/ et /en/studio/ */
  ecrire({
    chemin,
    langue: langue === 'en' ? 'en' : undefined,
    alterne: langue === 'fr' ? cheminEn('/studio/') : '/studio/',
    hash: '#/studio',
    titre: langue === 'en' ? `Free DAW for Mac & Windows: Sonaa Studio (${etat}) · SONAA` : `DAW gratuit Mac et Windows : Sonaa Studio (${etat}) · SONAA`,
    description: x.phrase,
    image: `${ORIGINE}/studio/partage-${langue}.jpg`,
    imageTaille: [1200, 630],
    corps:
      `${tete(fil)}<h1>Sonaa Studio, ${etat}</h1><p>${h(x.phrase)}</p>` +
      [x.vues, x.synthes, x.batteries, x.platines, x.effets, x.habits].map((c) => `<h2>${h(c.titre)}</h2><p>${h(c.texte)}</p>`).join('') +
      `<h2>${h(seo.explorerTitre)}</h2>` +
      FAMILLES_STUDIO.map(
        ([famille, plugins]) =>
          `<h3><a href="${prefixeStudio}/famille/${famille}/">${h(x.familles[famille])}</a></h3>` +
          `<ul>${plugins.map(([s, nom]) => `<li><a href="${prefixeStudio}/plugin/${s}/"><strong>${h(nom)}</strong></a> : ${h(x.plugins[s])}</li>`).join('')}</ul>`
      ).join('') +
      `<h2>${h(seo.guidesTitre)}</h2><ul><li><a href="${prefixeStudio}/rtfm/">${h(rtfm.nom)}</a> ${h(rtfm.phrase)}</li><li><a href="${prefixeStudio}/${langue === 'fr' ? 'premiere-track' : 'first-track'}/">${h((langue === 'fr' ? PREMIER_MORCEAU_FR : PREMIER_MORCEAU_EN).titre)}</a></li>${GUIDES_STUDIO.map((g) => `<li><a href="${cheminDuGuide(g, langue)}">${h(seo.guides[g.id].h1)}</a> : ${h(seo.guides[g.id].description)}</li>`).join('')}</ul>` +
      liensStylesStudioHtml(STYLES_STUDIO_ACCUEIL, langue, seo.stylesLies) +
      `<h2>${h(x.boiteTitre)}</h2><ul>${x.boite.map(([quoi, detail]) => `<li><strong>${h(quoi)}</strong> ${h(detail)}</li>`).join('')}</ul>` +
      listeFaqHtml(seo.faqTitre, seo.faq) +
      `<p><a href="${prefixeStudio}/${langue === 'fr' ? 'obtenir' : 'get'}/">${h((langue === 'fr' ? CONTACT_FR : CONTACT_EN).commande.menu)}</a> · <a href="${prefixeStudio}/${langue === 'fr' ? 'aide' : 'help'}/">${h((langue === 'fr' ? CONTACT_FR : CONTACT_EN).aide.menu)}</a></p>`,
    jsonld: [
      filAriane(fil),
      appLd,
      schemaFaq(seo.faq),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: x.programme,
        numberOfItems: nomsStudio.length,
        itemListElement: nomsStudio.map(([s, nom], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: nom,
          url: `${ORIGINE}${prefixeStudio}/plugin/${s}/`,
        })),
      },
    ],
  });

  /* L'aide et la commande a 0 $ (ADR-154) */
  const mots = langue === 'fr' ? CONTACT_FR : CONTACT_EN;
  const cheminAide = { fr: '/studio/aide/', en: cheminEn('/studio/help/') };
  const cheminObtenir = { fr: '/studio/obtenir/', en: cheminEn('/studio/get/') };
  const autre = langue === 'fr' ? 'en' : 'fr';
  const filAide = [...fil, { nom: mots.aide.titre, href: cheminAide[langue] }];
  ecrire({
    chemin: cheminAide[langue],
    langue: langue === 'en' ? 'en' : undefined,
    alterne: cheminAide[autre],
    hash: '#/studio/aide',
    titre: mots.aide.titreSeo,
    description: mots.aide.chapeau,
    image: `${ORIGINE}/studio/partage-${langue}.jpg`,
    imageTaille: [1200, 630],
    corps:
      `${tete(filAide)}<h1>${h(mots.aide.titre)}</h1><p>${h(mots.aide.chapeau)}</p><h2>${h(mots.aide.installer)}</h2>` +
      mots.aide.etapes.map((s) => `<h3>${h(s.nom)}</h3><ol>${s.suite.map((e) => `<li>${h(e)}</li>`).join('')}</ol>`).join('') +
      `<h2>${h(mots.aide.manuelTitre)}</h2><p>${h(mots.aide.manuelTexte)}</p>` +
      `<p><a href="${prefixeStudio}/rtfm/">${h(mots.aide.manuelBouton)}</a></p>` +
      listeFaqHtml(mots.aide.pannesTitre, mots.aide.pannes) +
      liensStylesStudioHtml(STYLES_STUDIO_ACCUEIL, langue, seo.stylesLies) +
      `<h2>${h(mots.aide.discordTitre)}</h2><p>${h(mots.aide.discordTexte)}</p><p><a href="${DISCORD_STUDIO}">${h(mots.aide.discordBouton)}</a></p>`,
    jsonld: [filAriane(filAide), schemaFaq(mots.aide.pannes)],
  });
  const filObtenir = [...fil, { nom: mots.commande.titre, href: cheminObtenir[langue] }];
  ecrire({
    chemin: cheminObtenir[langue],
    langue: langue === 'en' ? 'en' : undefined,
    alterne: cheminObtenir[autre],
    hash: '#/studio/obtenir',
    titre: mots.commande.titreSeo,
    description: `${mots.commande.chapeau} ${mots.commande.sansCarte}`,
    image: `${ORIGINE}/studio/partage-${langue}.jpg`,
    imageTaille: [1200, 630],
    corps:
      `${tete(filObtenir)}<h1>${h(mots.commande.titre)}</h1><p>${h(mots.commande.chapeau)}</p>` +
      `<h2>${h(mots.commande.recu)}</h2><p>${h(mots.commande.produit)} : ${h(mots.commande.zero)}. ${h(mots.commande.sansCarte)}</p>` +
      `<h2>${h(mots.commande.suiteTitre)}</h2><ol>${(STUDIO_SORTI ? mots.commande.suiteApres : mots.commande.suiteAvant).map((e) => `<li>${h(e)}</li>`).join('')}</ol>` +
      listeFaqHtml(mots.commande.questionsTitre, mots.commande.questions) +
      liensStylesStudioHtml(STYLES_STUDIO_ACCUEIL, langue, seo.stylesLies) +
      `<p><a href="${cheminAide[langue]}">${h(mots.aide.menu)}</a></p>`,
    jsonld: [filAriane(filObtenir), appLd, schemaFaq(mots.commande.questions)],
  });

  /* Ta premiere track et la demo filmee (ADR-158) */
  const pas = langue === 'fr' ? PREMIER_MORCEAU_FR : PREMIER_MORCEAU_EN;
  const cheminPas = { fr: '/studio/premiere-track/', en: cheminEn('/studio/first-track/') };
  const filPas = [...fil, { nom: pas.titre, href: cheminPas[langue] }];
  const film = `${ORIGINE}/studio/premier/film-${langue}`;
  //ms comment : The page that leads to a first track, film included
  const pagePas: Page = {
    chemin: cheminPas[langue],
    langue: langue === 'en' ? 'en' : undefined,
    alterne: cheminPas[autre],
    hash: '#/studio/morceau',
    titre: pas.titreSeo,
    description: pas.film,
    image: `${film}.jpg`,
    imageTaille: [1200, 675],
    corps:
      `${tete(filPas)}<h1>${h(pas.titre)}</h1><p>${h(pas.chapeau)}</p>` +
      `<p><a href="/studio/premier/film-${langue}.mp4">${h(pas.film)}</a></p>` +
      `<ol>${pas.etapes.map((e) => `<li><h2>${h(e.nom)}</h2><p>${h(e.texte)}</p></li>`).join('')}</ol>` +
      listeFaqHtml(pas.suiteTitre, pas.suite) +
      liensStylesStudioHtml(STYLES_STUDIO_ACCUEIL, langue, seo.stylesLies) +
      `<p><a href="${prefixeStudio}/rtfm/">${h(mots.aide.manuelBouton)}</a> · <a href="${cheminAide[langue]}">${h(mots.aide.menu)}</a></p>`,
    jsonld: [
      filAriane(filPas),
      {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: pas.titreSeo.replace(' · SONAA', ''),
        description: pas.film,
        thumbnailUrl: [`${film}.jpg`],
        uploadDate: '2026-12-31T12:00:00-05:00',
        duration: 'PT1M28S',
        contentUrl: `${film}.mp4`,
        inLanguage: langue,
      },
    ],
  };
  ecrire(pagePas);
  /* Son adresse du premier jour (« ton premier morceau ») a ete donnee : elle
     sert la meme page et dit, par un canonique, ou est la bonne. */
  if (langue === 'fr') ecrire({ ...pagePas, chemin: '/studio/premier-morceau/', canonique: cheminPas.fr, alterne: undefined });

  /* 12 guides SEO par langue (24 pages) */
  for (const g of GUIDES_STUDIO) {
    const gt = seo.guides[g.id];
    const ch = cheminDuGuide(g, langue);
    const alt = cheminDuGuide(g, langue === 'fr' ? 'en' : 'fr');
    const filG = [...fil, { nom: gt.h1, href: ch }];
    const prefixeLang = langue === 'fr' ? '' : PREFIXE_ANGLAIS;
    ecrire({
      chemin: ch,
      langue: langue === 'en' ? 'en' : undefined,
      alterne: alt,
      hash: `#/studio/guide/${g.id}`,
      titre: gt.titreSeo,
      description: gt.description,
      image: `${ORIGINE}/studio/partage-${langue}.jpg`,
      imageTaille: [1200, 630],
      corps:
        `${tete(filG)}<h1>${h(gt.h1)}</h1><p>${h(gt.chapeau)}</p>` +
        gt.sections.map((s) => `<h2>${h(s.titre)}</h2><p>${h(s.texte)}</p>`).join('') +
        `<h2>${h(seo.pluginsInclus)}</h2><ul>${g.plugins.map((s) => `<li><a href="${prefixeStudio}/plugin/${s}/"><strong>${h(nomDuPlugin(s))}</strong></a> : ${h(x.plugins[s])}</li>`).join('')}</ul>` +
        listeFaqHtml(seo.faqTitre, gt.faq) +
        `<h2>${h(seo.stylesLies)}</h2><ul>${g.styles.map(([sc, sn]) => `<li><a href="${prefixeLang}${sc}">${h(sn)}</a></li>`).join('')}<li><a href="${prefixeStudio}/famille/${g.famille}/">${h(x.familles[g.famille])}</a></li><li><a href="${chemin}">${h(seo.retourStudio)}</a></li></ul>` +
        `<h2>${h(seo.guidesLies)}</h2><ul>${GUIDES_STUDIO.filter((o) => o.id !== g.id).slice(0, 6).map((o) => `<li><a href="${cheminDuGuide(o, langue)}">${h(seo.guides[o.id].h1)}</a></li>`).join('')}</ul>`,
      jsonld: [filAriane(filG), appLd, schemaFaq(gt.faq)],
    });
  }

  /* 7 pages familles par langue (14 pages) */
  for (const [famille, plugins] of FAMILLES_STUDIO) {
    const ft = seo.familles[famille];
    const ch = `${prefixeStudio}/famille/${famille}/`;
    const alt = `${langue === 'fr' ? cheminEn('/studio') : '/studio'}/famille/${famille}/`;
    const filF = [...fil, { nom: x.familles[famille], href: ch }];
    ecrire({
      chemin: ch,
      langue: langue === 'en' ? 'en' : undefined,
      alterne: alt,
      hash: `#/studio/famille/${famille}`,
      titre: ft.titreSeo,
      description: ft.description,
      image: `${ORIGINE}/studio/partage-${langue}.jpg`,
      imageTaille: [1200, 630],
      corps:
        `${tete(filF)}<h1>${h(ft.h1)}</h1><p>${h(ft.chapeau)}</p>` +
        `<ul>${plugins.map(([s, nom]) => `<li><a href="${prefixeStudio}/plugin/${s}/"><strong>${h(nom)}</strong></a> : ${h(x.plugins[s])}</li>`).join('')}</ul>` +
        listeFaqHtml(seo.faqTitre, ft.faq) +
        liensStylesStudioHtml(STYLES_PAR_FAMILLE_STUDIO[famille], langue, seo.stylesLies) +
        `<h2>${h(seo.toutesFamilles)}</h2><ul>${FAMILLES_STUDIO.filter(([f]) => f !== famille).map(([f]) => `<li><a href="${prefixeStudio}/famille/${f}/">${h(x.familles[f])}</a></li>`).join('')}<li><a href="${chemin}">${h(seo.retourStudio)}</a></li></ul>`,
      jsonld: [
        filAriane(filF),
        appLd,
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: ft.h1,
          numberOfItems: plugins.length,
          itemListElement: plugins.map(([s, nom], i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: nom,
            url: `${ORIGINE}${prefixeStudio}/plugin/${s}/`,
          })),
        },
        schemaFaq(ft.faq),
      ],
    });
  }

  /* 52 fiches plugins par langue (104 pages) */
  for (const [slugP, nom] of nomsStudio) {
    const famille = familleDuPlugin(slugP);
    const nomFamille = x.familles[famille];
    const desc = x.plugins[slugP];
    const slogan = (x.slogans as Record<string, string | undefined>)[slugP];
    const ch = `${prefixeStudio}/plugin/${slugP}/`;
    const alt = `${langue === 'fr' ? cheminEn('/studio') : '/studio'}/plugin/${slugP}/`;
    const filP = [...fil, { nom: nomFamille, href: `${prefixeStudio}/famille/${famille}/` }, { nom, href: ch }];
    const dim = mesureDe(slugP);
    const voisins = (FAMILLES_STUDIO.find(([f]) => f === famille)?.[1] ?? []).filter(([s]) => s !== slugP);
    const guidesLies = guidesPourPlugin(slugP);
    const fiche: Page = {
      chemin: ch,
      langue: langue === 'en' ? 'en' : undefined,
      alterne: alt,
      hash: `#/studio/plugin/${slugP}`,
      titre: seo.pluginTitreSeo(nom, nomFamille),
      description: couper(seo.pluginDescription(nom, desc, nomFamille), 158),
      image: `${ORIGINE}/studio/plugins/${slugP}-retro-${langue}.webp`,
      imageTaille: [dim.width, dim.height],
      corps:
        `${tete(filP)}<h1>${h(nom)}</h1>` +
        `<p>${h(slogan ? `${slogan} ${desc}` : `${desc} ${seo.pluginSousTitre(nom, nomFamille)}`)}</p>` +
        (aSaPage(slugP) ? `<p><a href="${prefixeStudio}/rtfm/${slugP}/">${h(rtfm.lireLeGuide(nom))}</a></p>` : '') +
        `<h2>${h(seo.ficheTitre)}</h2><dl>` +
        `<dt>${h(seo.ficheFamille)}</dt><dd><a href="${prefixeStudio}/famille/${famille}/">${h(nomFamille)}</a></dd>` +
        `<dt>${h(seo.ficheSystemes)}</dt><dd>${h(seo.ficheSystemesVal)}</dd>` +
        `<dt>${h(seo.fichePlugins)}</dt><dd>${h(seo.fichePluginsVal)}</dd>` +
        `<dt>${h(seo.ficheExport)}</dt><dd>${h(seo.ficheExportVal)}</dd>` +
        `<dt>${h(seo.ficheDispo)}</dt><dd>${h(seo.ficheDispoVal)}</dd>` +
        `</dl>` +
        liensStylesStudioHtml(STYLES_PAR_FAMILLE_STUDIO[famille], langue, seo.stylesLies) +
        `<h2>${h(seo.memeFamille)}</h2><ul>${voisins.map(([s, n]) => `<li><a href="${prefixeStudio}/plugin/${s}/">${h(n)}</a></li>`).join('')}<li><a href="${chemin}">${h(seo.retourStudio)}</a></li></ul>` +
        `<h2>${h(seo.guidesLies)}</h2><ul>${guidesLies.map((g) => `<li><a href="${cheminDuGuide(g, langue)}">${h(seo.guides[g.id].h1)}</a></li>`).join('')}</ul>`,
      jsonld: [
        filAriane(filP),
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `${nom} (Sonaa Studio)`,
          applicationCategory: 'MultimediaApplication',
          applicationSubCategory: nomFamille,
          operatingSystem: 'macOS 11+, Windows',
          description: desc,
          image: `${ORIGINE}/studio/plugins/${slugP}-retro-${langue}.webp`,
          isPartOf: { '@id': `${ORIGINE}/studio/#app` },
          publisher: PUBLISHER_ORG,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'CAD',
            availability: STUDIO_SORTI ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
            availabilityStarts: '2027-01-02',
            availabilityEnds: '2027-01-29',
          },
        },
      ],
    };
    ecrire(fiche);
    // L'adresse d'un plugin qui a change de nom : la meme fiche, qui dit ou est la bonne
    for (const [ancien, neuf] of Object.entries(ANCIENS_PLUGINS))
      if (neuf === slugP) ecrire({ ...fiche, chemin: `${prefixeStudio}/plugin/${ancien}/`, alterne: undefined, canonique: ch });
  }

  /* LE RTFM (ADR-155) : son accueil, puis chaque guide deja ecrit. */
  const autreStudio = langue === 'fr' ? cheminEn('/studio') : '/studio';
  const filRtfm = [...fil, { nom: 'RTFM', href: `${prefixeStudio}/rtfm/` }];
  //ms comment : The family pages are linked from the manual's home, so no page is more than four clicks away
  const fiches = new Map(CATALOGUE_RTFM.map((p) => [p.nom, p[langue]]));
  ecrire({
    chemin: `${prefixeStudio}/rtfm/`,
    langue: langue === 'en' ? 'en' : undefined,
    alterne: `${autreStudio}/rtfm/`,
    hash: '#/studio/rtfm',
    titre: rtfm.titreSeo,
    description: rtfm.description,
    image: `${ORIGINE}/studio/rtfm/partage-${langue}.jpg`,
    imageTaille: [1200, 630],
    corps:
      `${tete(filRtfm)}<h1>${h(rtfm.nom)}</h1><p>${h(rtfm.phrase)}</p>${GUIDES_RTFM.map((slug) => `<h2><a href="${prefixeStudio}/rtfm/${slug}/">${h(nomDuGuide(slug))}</a></h2><p>${h((fiches.get(nomDuGuide(slug)) ?? []).join(' '))}</p>`).join('')}<ul>${FAMILLES.map((f) => `<li><a href="${prefixeStudio}/rtfm/${f.slug}/">${h(f.titre[langue === 'en' ? 1 : 0])}</a> : ${h(f.phrase[langue === 'en' ? 1 : 0])}</li>`).join('')}</ul><h2>${h(rtfm.tous)}</h2><p>${h(rtfm.tousTexte)}</p>` +
      FAMILLES_RTFM.map(
        ([famille, plugins]) =>
          `<h3>${h(x.familles[famille])}</h3><ul>${plugins
            .filter((p) => !aSonGuide(p.slug))
            .map((p) => {
              const vers = aSaPage(p.slug) ? `${prefixeStudio}/rtfm/${p.slug}/` : p.fiche ? `${prefixeStudio}/plugin/${p.fiche}/` : null;
              return `<li>${vers ? `<a href="${vers}">${h(p.nom)}</a>` : h(p.nom)} : ${h((fiches.get(p.nom) ?? []).join(' '))}</li>`;
            })
            .join('')}</ul>`
      ).join('') +
      liensStylesStudioHtml(STYLES_STUDIO_ACCUEIL, langue, seo.stylesLies),
    jsonld: [filAriane(filRtfm)],
  });
  /* Les effets : la page d'une famille, puis chacun de ses effets a son adresse */
  const L = langue === 'en' ? 1 : 0;
  for (const f of FAMILLES) {
    const titreF = f.titre[L];
    const filF = [...filRtfm, { nom: titreF, href: `${prefixeStudio}/rtfm/${f.slug}/` }];
    const page = (slugE: string, titre: string, description: string, corps: string, fil2: typeof filF): void =>
      ecrire({
        chemin: `${prefixeStudio}/rtfm/${slugE}/`,
        langue: langue === 'en' ? 'en' : undefined,
        alterne: `${autreStudio}/rtfm/${slugE}/`,
        hash: `#/studio/rtfm/${slugE}`,
        titre: `${titre}, RTFM | Sonaa Studio`,
        description: couper(description, 158),
        image: `${ORIGINE}/studio/rtfm/partage-${langue}.jpg`,
        imageTaille: [1200, 630],
        corps,
        jsonld: [filAriane(fil2)],
      });
    page(
      f.slug,
      `${titreF}, ${f.effets.map((e) => e.nom).join(', ')}`,
      f.phrase[L],
      `${tete(filF)}<h1>${h(titreF)}</h1><p>${h(f.phrase[L])}</p><ul>${f.effets.map((e) => `<li><a href="${prefixeStudio}/rtfm/${e.slug}/">${h(e.nom)}</a> : ${h(e.quoi[L])}</li>`).join('')}</ul>`,
      filF
    );
    for (const e of f.effets) {
      const manuel = MANUELS[e.slug];
      const reperes = REPERES[e.slug];
      const filE = [...filF, { nom: e.nom, href: `${prefixeStudio}/rtfm/${e.slug}/` }];
      page(
        e.slug,
        e.nom,
        `${e.nom}. ${e.quoi[L]}`,
        `${tete(filE)}<h1>${h(e.nom)}</h1><p>${h(e.quoi[L])}</p>` +
          (manuel ? `<ol>${manuel.debut.map((d) => `<li>${h(d[L])}</li>`).join('')}</ol>` : '') +
          `<p>${h(e.astuce[L])}</p>` +
          (reperes ? `<ul>${[...reperes.haut, ...reperes.bas].map((r) => `<li>${h(r.nom[L])} : ${h(r.quoi[L])}</li>`).join('')}</ul>` : '') +
          (manuel
            ? manuel.groupes
                .map((g) => `<h2>${h(g.titre[L])}</h2><dl>${g.reglages.map((r) => `<dt>${h(r.nom[L])}</dt><dd>${h(r.quoi[L])}${r.usage ? ` ${h(r.usage[L])}` : ''}${r.choix ? ` ${h(r.choix.map((c) => `${c.nom} : ${c.quoi[L]}`).join(' '))}` : ''}</dd>`).join('')}</dl>`)
                .join('') + `<dl>${manuel.recettes.map(([nom, quoi]) => `<dt>${h(nom[L])}</dt><dd>${h(quoi[L])}</dd>`).join('')}</dl>`
            : ''),
        filE
      );
    }
  }
  for (const slugG of GUIDES_RTFM) {
    const { guide, reglages } = await chargerGuide(slugG, langue);
    const nom = nomDuGuide(slugG);
    const ch = `${prefixeStudio}/rtfm/${slugG}/`;
    const filG = [...filRtfm, { nom, href: ch }];
    const image = `${ORIGINE}/studio/rtfm/${slugG}/partage-${langue}.jpg`;
    ecrire({
      chemin: ch,
      langue: langue === 'en' ? 'en' : undefined,
      alterne: `${autreStudio}/rtfm/${slugG}/`,
      hash: `#/studio/rtfm/${slugG}`,
      titre: guide.titreSeo,
      description: guide.description,
      image,
      imageTaille: [1200, 630],
      corps: `${tete(filG)}${guideEnHtml(nom, guide, `/studio/rtfm/${slugG}/`, langue, reglages)}${liensStylesStudioHtml(STYLES_PAR_FAMILLE_STUDIO[familleDuPlugin(slugG as Parameters<typeof familleDuPlugin>[0])], langue, seo.stylesLies)}`,
      jsonld: [
        filAriane(filG),
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: guide.titreSeo,
          description: guide.description,
          image,
          inLanguage: langue,
          url: ORIGINE + ch,
          about: { '@id': `${ORIGINE}/studio/#app` },
          author: { '@id': `${ORIGINE}/#org` },
          publisher: { '@id': `${ORIGINE}/#org` },
        },
        schemaFaq(guide.chapitres.flatMap((c) => c.blocs.flatMap((b) => (b.type === 'questions' ? b.items.map(([q, r]) => ({ q, r })) : [])))),
      ],
    });
  }
}

/* ═══ LES DEMOS POUR LES LABELS ═══ (ADR-134) Une vraie adresse pour
   qu'un lien partage par un artiste ou un label s'ouvre sur elle. Les demos
   elles-memes ne sont jamais pre-rendues : elles ne se lisent qu'avec un
   compte. Le radar (/labels/radar/) n'a pas de page : il est prive, et la
   404 de secours l'ouvre quand meme. */
ecrire({
  chemin: '/labels/demos/',
  hash: '#/labels/demos',
  titre: 'Envoyer une démo aux labels de musique électronique',
  description: 'Dépose un morceau, choisis vingt secondes : les labels vérifiés le trouvent par style et reçoivent ton contact quand ils le retiennent.',
  corps:
    `${entete([{ nom: 'Labels', href: '/labels/' }, { nom: 'Démos', href: '/labels/demos/' }])}<h1>Démos pour les labels</h1>` +
    '<p>Les artistes déposent un morceau et choisissent un extrait de vingt secondes. Les labels vérifiés les trouvent par style, retiennent ce qui leur plaît et reçoivent alors le contact.</p>' +
    '<h2>Pour les artistes</h2><p>Envoie ta démo au radar, que tous les labels vérifiés parcourent, ou en privé à un label qui écoute sur SONAA. Tu vois quand un label l’écoute et quand il la retient.</p>' +
    '<h2>Pour les labels</h2><p>Chaque compte label est vérifié à la main. Le radar se filtre par style, BPM et tonalité ; retenir une démo débloque le morceau entier et le contact de l’artiste.</p>',
  jsonld: [filAriane([{ nom: 'Labels', href: '/labels/' }, { nom: 'Démos', href: '/labels/demos/' }])],
});

/* ═══ LES NEWS, DEPUIS LA MOISSON ═══ Le fichier est refait deux fois par
   jour et le site republie avec : la page change a chaque passe, ce qui est
   exactement ce qu'un moteur aime. */

//ms comment : One news article
interface Article { source: string; titre: string; lien: string; date: string | null; image: string | null; resume: string }
/* Les titres restent dans la langue du magazine depuis le 3 octobre 2026. */
//ms comment : Title of an article; it stays in the language of the magazine
const titreFr = (a: Article): string => a.titre;
//ms comment : Summary of an article
const resumeFr = (a: Article): string => a.resume;
//ms comment : Path of the file of news
const cheminNews = join(DIST, 'news.json');
if (existsSync(cheminNews)) {
  const livre = JSON.parse(readFileSync(cheminNews, 'utf8')) as { articles: Article[] };
  const articles = livre.articles.filter((a) => a.image).slice(0, 80);
  ecrire({
    chemin: '/news/',
    alterne: cheminEn('/news/'),
    hash: '#/news',
    titre: 'News : production musicale, DJing et scène électronique, relues matin et soir · SONAA',
    description: 'Ce qui se dit en ce moment dans la musique électronique : les machines et logiciels qui sortent, les techniques de production, le monde du DJing, la scène. Vingt magazines relus matin et soir.',
    image: articles[0]?.image ?? undefined,
    corps: `${entete([{ nom: 'News', href: '/news/' }])}<h1>News</h1><p>Vingt magazines de la musique électronique, relus matin et soir ; chaque titre mène à son site. Les news de chaque marque et de chaque machine sont <a href="/news/marques/">rangées par marque</a>.</p><ul>${articles
      .map((a) => `<li><a href="${h(a.lien)}" rel="noopener">${h(titreFr(a))}</a>${resumeFr(a) ? ` : ${h(resumeFr(a))}` : ''}</li>`)
      .join('')}</ul>`,
    jsonld: [filAriane([{ nom: 'News', href: '/news/' }])],
  });
  ecrire({
    chemin: cheminEn('/news/'),
    langue: 'en',
    alterne: '/news/',
    hash: '#/news',
    titre: 'Electronic music news: synths, studio gear, DJing and club scene · SONAA',
    description: 'What is happening right now in electronic music: new synths, drum machines, plugins, production techniques, DJ gear and club culture from twenty magazines, updated twice daily.',
    image: articles[0]?.image ?? undefined,
    corps: `${enteteEn([{ nom: 'News', href: cheminEn('/news/') }])}<h1>Electronic music news</h1><p>Twenty electronic music magazines, read morning and evening. News for each synth manufacturer and plugin developer are <a href="${cheminEn('/news/marques/')}">indexed by brand and machine</a>.</p><ul>${articles
      .map((a) => `<li><a href="${h(a.lien)}" rel="noopener">${h(a.titre)}</a>${a.resume ? `: ${h(a.resume)}` : ''}</li>`)
      .join('')}</ul>`,
    jsonld: [filAriane([{ nom: 'News', href: cheminEn('/news/') }])],
  });
}

/* ═══ L'ACCUEIL ═══ La racine garde sa propre tete (index.html) ; elle
   recoit seulement, devant l'ecran de chargement, de quoi lire et suivre :
   un moteur qui arrive par la porte doit trouver les couloirs. */
{
  const familles = FAMILIES.map((f) => `<li><a href="/styles/${slug(f.label)}/">${h(f.label)}</a></li>`).join('');
  const famillesEn = FAMILIES.map((f) => `<li><a href="${cheminEn(`/styles/${slug(f.label)}/`)}">${h(f.label)}</a></li>`).join('');
  const villes = pages
    .filter((p) => /^\/soirees\/[a-z-]+\/$/.test(p.chemin))
    .map((p) => `<li><a href="${p.chemin}">${h(p.titre.replace(/ · SONAA$/, ''))}</a></li>`)
    .join('');
  const villesEn = pages
    .filter((p) => /^\/en\/soirees\/[a-z-]+\/$/.test(p.chemin))
    .map((p) => `<li><a href="${p.chemin}">${h(p.titre.replace(/ · SONAA$/, ''))}</a></li>`)
    .join('');
  /* ═══ LES VINGT PROCHAINES SOIREES DE MONTREAL, DANS LE HTML ═══
   *
   * Mika, le 21 septembre 2026 : « a l'arrivee sur la racine, la liste met du
   * temps a apparaitre ». Elle attendait le bundle, puis le montage de React,
   * puis deux allers-retours pour deviner la ville, puis la requete. Ecrite
   * ici, elle est lisible AVANT que la moindre ligne de JavaScript s'execute.
   *
   * MONTREAL SEULEMENT, ET C'EST ASSUME : c'est la ville de loin la plus
   * demandee, et une page statique ne peut pas en servir vingt-trois. Les
   * autres se chargent comme avant, sans rien perdre. */
  const avecSoirees = villesConnues.filter((v) => soirees.some((x) => x.ville_id === v.id));
  const montreal = avecSoirees.find((v) => v.slug === 'montreal-ca') ?? avecSoirees[0];
  const prochaines = montreal
    ? soirees
        .filter((x) => x.ville_id === montreal.id)
        .slice(0, 20)
        .map((x) => {
          const titreHtml = x.manuelle ? `<a href="/soirees/${montreal.slug}/${x.id}/">${h(x.titre)}</a>` : `<strong>${h(x.titre)}</strong>`;
          return `<li>${titreHtml} : ${h(quandLisible(x.debut, montreal.timezone))}${x.lieu ? `, ${h(x.lieu)}` : ''}</li>`;
        })
        .join('')
    : '';
  const prochainesEn = montreal
    ? soirees
        .filter((x) => x.ville_id === montreal.id)
        .slice(0, 20)
        .map((x) => {
          const titreHtml = x.manuelle ? `<a href="/soirees/${montreal.slug}/${x.id}/">${h(x.titre)}</a>` : `<strong>${h(x.titre)}</strong>`;
          return `<li>${titreHtml}: ${h(quandLisible(x.debut, montreal.timezone, 'en-CA'))}${x.lieu ? `, ${h(x.lieu)}` : ''}</li>`;
        })
        .join('')
    : '';

  /* LE MEME TITRE QUE L'ACCUEIL (src/accueil/Accueil.tsx) : ce bloc se lit
     avant le script, et l'accueil le remplace ensuite. Qu'ils commencent par
     la meme phrase evite de voir une page devenir une autre. Sonaa Studio en
     premier depuis le 26 decembre 2026 (ADR-139), puis les soirees. */
  const corps =
    studioEnTete('fr') +
    `<h2>Ce soir, on sort où ?</h2><p>Les soirées électro de ta ville, et de quoi comprendre ce qu’on y entend : l’histoire des ${NB_GENRES} styles de la musique électronique, les sorties des labels et les news du studio.</p>` +
    (prochaines
      ? `<h2>Les prochaines soirées à ${h(montreal?.name ?? '')}</h2><ul>${prochaines}</ul><p><a href="/soirees/${montreal?.slug ?? ''}/">Tout le calendrier de ${h(montreal?.name ?? '')}</a></p>`
      : '') +
    `<h2>Les soirées ailleurs</h2><ul>${villes}</ul><h2>Les styles</h2><ul><li><a href="/styles/">Tous les styles</a></li>${familles}</ul><h2>Et aussi</h2><ul><li><a href="/studio/">Sonaa Studio : 52 plugins et DAW gratuit</a></li><li><a href="/clubs/">Les clubs par ville</a></li><li><a href="/festivals/">Les festivals de musique électronique</a></li><li><a href="/labels/">Les labels</a></li><li><a href="/labels/demos/">Envoyer une démo aux labels</a></li><li><a href="/tracks/">Tracks : les morceaux et les mixtapes des artistes</a></li><li><a href="/news/">Les news</a></li><li><a href="/news/marques/">Les news par marque et par machine</a></li><li><a href="/annoncer/">Annoncer sur SONAA</a></li><li><a href="/conditions/">Conditions d’utilisation</a></li><li><a href="/confidentialite/">Politique de confidentialité</a></li><li><a href="/mentions/">Mentions légales</a></li><li><a href="${PREFIXE_ANGLAIS}/" hreflang="en">SONAA in English</a></li></ul>`;

  ecrire({
    chemin: `${PREFIXE_ANGLAIS}/`,
    langue: 'en',
    alterne: '/',
    hash: '',
    titre: `Sonaa Studio & SONAA · Electronic music DAW, events calendar and atlas of ${NB_GENRES} styles`,
    description: `Sonaa Studio, free beta on January 2, 2027 for Mac and Windows (52 built-in plugins, VST3, CLAP, Audio Units). Plus electronic events and the atlas of ${NB_GENRES} genres.`,
    corps:
      studioEnTete('en') +
      `<h2>Where to tonight?</h2><p>Electronic music events in your city, and everything to understand what you hear: the history of ${NB_GENRES} electronic music styles, record labels and studio gear news.</p>` +
      (prochainesEn
        ? `<h2>Upcoming events in ${h(montreal?.name ?? '')}</h2><ul>${prochainesEn}</ul><p><a href="${cheminEn(`/soirees/${montreal?.slug ?? ''}/`)}">Full calendar for ${h(montreal?.name ?? '')}</a></p>`
        : '') +
      `<h2>Events in other cities</h2><ul>${villesEn}</ul><h2>Electronic music styles</h2><ul><li><a href="${cheminEn('/styles/')}">All ${NB_GENRES} styles</a></li>${famillesEn}</ul><h2>More on SONAA</h2><ul><li><a href="${cheminEn('/studio/')}">Sonaa Studio: 52 plugins and free DAW</a></li><li><a href="${cheminEn('/clubs/')}">Clubs by city</a></li><li><a href="${cheminEn('/festivals/')}">Electronic music festivals</a></li><li><a href="${cheminEn('/labels/')}">Record labels</a></li><li><a href="/tracks/">Tracks: originals and mixtapes by artists</a></li><li><a href="${cheminEn('/news/')}">Electronic music news</a></li><li><a href="${cheminEn('/news/marques/')}">News by synth brand and machine</a></li><li><a href="/" hreflang="fr">SONAA en français</a></li></ul>`,
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': 'https://sonaa.ca/en/#site',
        url: 'https://sonaa.ca/en/',
        name: 'SONAA',
        inLanguage: 'en',
        description: `Sonaa Studio (free DAW beta January 2, 2027), electronic music events calendar and genealogical atlas of ${NB_GENRES} electronic music styles, with a production course for each style.`,
        publisher: { '@id': `${ORIGINE}/#org` },
      },
      SCHEMA_ORG,
      schemaStudioApp('en'),
    ],
  });

  /* ═══ LA REQUETE PART AVANT LE BUNDLE ═══
   *
   * Elle partait apres : telechargement du bundle, montage de React, deux
   * allers-retours pour deviner la ville, PUIS l'agenda. Mesure le
   * 21 septembre 2026, le premier octet de soiree arrivait a 1584 ms sur une
   * connexion rapide, et l'essentiel de ce delai etait de l'attente.
   *
   * Ce fragment tient dans le HTML, il s'execute donc pendant que le bundle
   * se telecharge, et il range la promesse. `src/lib/agenda.ts` la reprend si
   * l'adresse correspond, et refait une requete normale sinon : une derive
   * entre cette copie et `fenetreDe` coute l'optimisation, jamais un defaut.
   *
   * ZONE 40, MONTREAL, pour la meme raison que la liste ci-dessus. */
  const precharge = `<script>(function(){try{
var p=function(n){return String(n).padStart(2,'0')};
var f=function(d){return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds())+'.000'};
var a=new Date();a.setHours(0,0,0,0);
var b=new Date(a);b.setDate(b.getDate()+90);b.setHours(23,59,59,999);
var u='https://sonaa-sets.massivemedias.workers.dev/api/agenda?zone=40&du='+encodeURIComponent(f(a))+'&au='+encodeURIComponent(f(b))+'&pages=8';
window.__precharge={};window.__precharge[u]=fetch(u);
}catch(e){}})();</script>`;

  /* ═══ PAS D'ECRAN DE CHARGEMENT SUR LA RACINE ═══
   *
   * Il couvrait la fenetre entiere, donc la liste ci-dessus, deja ecrite dans
   * le HTML et lisible avant tout JavaScript. Mika, le 21 septembre 2026 :
   * « retire l'ecran de chargement sur la racine ». Un ecran d'attente pose
   * par-dessus un contenu qui est la n'attend plus rien, il le cache.
   *
   * Les autres pages le gardent : leur bloc pre-rendu est un pis-aller pour
   * les moteurs, pas une page presentable, alors que la racine porte une
   * vraie liste de soirees. */
  const ouvre = gabarit.indexOf(CONTENEUR);
  if (ouvre === -1) throw new Error('racine : conteneur introuvable, la decoupe de index.html a change');
  /* ON COMPTE LES BALISES POUR TROUVER LA FERMETURE DU CONTENEUR. L'ecran de
     chargement en contient lui-meme deux ou trois ; couper au premier
     </div> venu laisserait des fragments ouverts dans la page. */
  let profondeur = 1;
  let i = ouvre + CONTENEUR.length;
  while (profondeur > 0 && i < gabarit.length) {
    const prochainOuvre = gabarit.indexOf('<div', i);
    const prochainFerme = gabarit.indexOf('</div>', i);
    if (prochainFerme === -1) break;
    if (prochainOuvre !== -1 && prochainOuvre < prochainFerme) {
      profondeur += 1;
      i = prochainOuvre + 4;
    } else {
      profondeur -= 1;
      i = prochainFerme + 6;
    }
  }
  if (profondeur !== 0) throw new Error('racine : fermeture du conteneur introuvable');
  const hreflangRacine =
    `<link rel="canonical" href="https://sonaa.ca/" />\n    ` +
    `<link rel="alternate" hreflang="fr" href="https://sonaa.ca/" />\n    ` +
    `<link rel="alternate" hreflang="en" href="https://sonaa.ca/en/" />\n    ` +
    `<link rel="alternate" hreflang="x-default" href="https://sonaa.ca/" />`;
  const racine = (
    gabarit.slice(0, ouvre) +
    `${precharge}${CONTENEUR}<main class="prerendu">${corps}</main></div>` +
    gabarit.slice(i)
  ).replace('<link rel="canonical" href="https://sonaa.ca/" />', hreflangRacine);
  writeFileSync(join(DIST, 'index.html'), racine, 'utf8');
}

/* ═══ LES LABELS ═══

   Une vraie page par label, comme pour les styles : un moteur de recherche
   lit le nom, l'histoire, les disques les plus connus et les morceaux que
   l'atlas en contient, sans attendre l'application. Voir LabelPage.tsx et
   scripts/moissonner-labels.ts. */

/* L'ACTUALITE D'UN LABEL (ses dernieres sorties, les news qui le nomment)
   vit dans son propre fichier, refait plus souvent que la fiche : voir
   scripts/lib/actu-labels.ts. Elle est fondue ici dans la fiche, et la page
   la lit dans fiche.json avec le reste. */
//ms comment : Latest news of the labels
const ACTU_LABELS = existsSync(fileURLToPath(new URL('../src/data/labels-actu.json', import.meta.url)))
  ? (JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/labels-actu.json', import.meta.url)), 'utf8')) as Record<string, ActuDuLabel>)
  : {};
/* Les sorties relevees a la main sur Bandcamp ou Beatport : voir
   avecSortiesVerifiees dans src/lib/labels.ts. */
//ms comment : Releases checked by hand
const SORTIES_VERIFIEES = existsSync(fileURLToPath(new URL('../src/data/labels-sorties-verifiees.json', import.meta.url)))
  ? (JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/labels-sorties-verifiees.json', import.meta.url)), 'utf8')) as Record<string, SortiesVerifieesDuLabel>)
  : {};
//ms comment : Full cards of the labels
const FICHES_LABELS = existsSync(fileURLToPath(new URL('../src/data/labels.json', import.meta.url)))
  ? (JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/labels.json', import.meta.url)), 'utf8')) as FicheLabel[])
      .filter((f) => !f.horsElectronique)
      .map((f): FicheLabel => ({ ...f, ...avecSortiesVerifiees(actuSansReeditions(ACTU_LABELS[f.slug]), SORTIES_VERIFIEES[f.slug]) }))
  : [];
//ms comment : Every track of the corpus, by title and artist
const morceauxParCle = new Map<string, { titre: string; artiste: string; annee: number | null; genre: string; chemin: string }[]>();
FAMILIES.forEach((f, fi) => {
  STRUCTURES[fi]?.genres.forEach((g) => {
    for (const tr of g.tracks) {
      const l = tr.release?.label;
      if (!l) continue;
      const k = cleDeLabel(l);
      const liste = morceauxParCle.get(k) ?? [];
      if (!liste.some((x) => x.titre === tr.title && x.artiste === tr.artist)) {
        liste.push({ titre: tr.title, artiste: tr.artist, annee: tr.release?.year ?? tr.year, genre: g.label, chemin: `/styles/${slug(f.label)}/${slug(g.label)}/` });
      }
      morceauxParCle.set(k, liste);
    }
  });
});

//ms comment : Labels with a valid non-empty URL slug (prevents overwriting /labels/index.html)
const FICHES_LABELS_VALIDES = FICHES_LABELS.filter((f) => Boolean(f.slug && f.slug.trim()));
//ms comment : Styles associated with each label slug from corpus tracks and historical/current lists
const stylesParLabelSlug = new Map<string, { label: string; chemin: string }[]>();
const indexParCle = new Map<string, string>();
for (const e of INDEX_LABELS) {
  if (!e.s || !e.s.trim()) continue;
  for (const k of e.k) if (k) indexParCle.set(k, e.s);
}
for (const s of styles) {
  if (s.gl === null) continue;
  const g = STRUCTURES[s.fi]?.genres[s.gl] as Genre | undefined;
  if (!g) continue;
  const noms = new Set<string>([
    ...g.labelsHistoriques,
    ...(g.labelsActuels ?? []),
    ...g.tracks.map((tr) => tr.release?.label ?? ''),
  ]);
  for (const nom of noms) {
    const cle = cleDeLabel(nom);
    const ls = indexParCle.get(cle);
    if (!ls) continue;
    const liste = stylesParLabelSlug.get(ls) ?? [];
    if (!liste.some((x) => x.chemin === s.chemin)) {
      liste.push({ label: g.label, chemin: s.chemin });
      stylesParLabelSlug.set(ls, liste);
    }
  }
}
//ms comment : Precomputed thin-label flag per valid label slug so directories link indexable pages cleanly
const minceParSlug = new Map<string, boolean>();
for (const f of FICHES_LABELS_VALIDES) {
  const morceaux = f.cles.flatMap((k) => morceauxParCle.get(k) ?? []);
  const resume = f.resume.fr ?? f.resume.en ?? f.profil ?? '';
  minceParSlug.set(f.slug, (!resume && f.sorties.length === 0) || estLabelMince(f, morceaux.length));
}
//ms comment : Indexable labels prepared for neighbor cross-linking
const CANDIDATS_LABELS: readonly LabelMaillage[] = FICHES_LABELS_VALIDES
  .filter((f) => !minceParSlug.get(f.slug))
  .map((f) => ({
    slug: f.slug,
    nom: f.nom,
    pays: f.pays,
    styles: (stylesParLabelSlug.get(f.slug) ?? []).map((x) => x.label),
    poids: (f.sorties.length ?? 0) + (f.recentes?.length ?? 0),
  }));
//ms comment : Quick lookup from label slug to whether it has a pre-rendered English page
const labelAEn = new Map<string, boolean>(FICHES_LABELS_VALIDES.map((f) => [f.slug, Boolean(f.resume.en)]));

if (FICHES_LABELS_VALIDES.length > 0) {
  const labelsIndexables = FICHES_LABELS_VALIDES.filter((f) => !minceParSlug.get(f.slug));
  ecrire({
    chemin: '/labels/',
    alterne: cheminEn('/labels/'),
    hash: '#/labels',
    titre: `Les labels de musique électronique : ${labelsIndexables.length} labels, leur histoire et leurs disques · SONAA`,
    description: `${labelsIndexables.length} labels de musique électronique : leur histoire, leurs disques les plus connus et leurs morceaux dans l’atlas.`,
    corps: `${entete([{ nom: 'Labels', href: '/labels/' }])}<h1>Les labels</h1><p><a href="/labels/demos/">Envoyer une démo aux labels vérifiés</a>.</p><ul>${labelsIndexables.map((f) => `<li><a href="/labels/${h(f.slug)}/">${h(f.nom)}</a>${f.pays ? `, ${h(f.pays)}` : ''}${f.annee ? `, ${f.annee}` : ''}</li>`).join('')}</ul>`,
    jsonld: [filAriane([{ nom: 'Labels', href: '/labels/' }])],
  });
  ecrire({
    chemin: cheminEn('/labels/'),
    langue: 'en',
    alterne: '/labels/',
    hash: '#/labels',
    titre: `Electronic music record labels: ${labelsIndexables.length} labels, history and key releases · SONAA`,
    description: `${labelsIndexables.length} electronic music record labels: their history, founders, most collected Discogs releases and reference tracks in the SONAA atlas.`,
    corps: `${enteteEn([{ nom: 'Labels', href: cheminEn('/labels/') }])}<h1>Electronic music record labels</h1><ul>${labelsIndexables.map((f) => `<li><a href="${f.resume.en ? cheminEn(`/labels/${h(f.slug)}/`) : `/labels/${h(f.slug)}/`}">${h(f.nom)}</a>${f.pays ? `, ${h(f.pays)}` : ''}${f.annee ? `, ${f.annee}` : ''}</li>`).join('')}</ul>`,
    jsonld: [filAriane([{ nom: 'Labels', href: cheminEn('/labels/') }])],
  });
}

//ms comment : Number of label pages kept out of search engines
let nLabelsMinces = 0;
for (const f of FICHES_LABELS_VALIDES) {
  const morceaux = f.cles.flatMap((k) => morceauxParCle.get(k) ?? []);
  const lieuFr = lieuMaisonMere(f.ville, f.pays, f.quebec, 'fr');
  const lieuEn = lieuMaisonMere(f.ville, f.pays, f.quebec, 'en');
  const faits = [lieuFr, f.annee ? `fondé en ${f.annee}` : null, f.fondateurs.length > 0 ? `par ${f.fondateurs.join(', ')}` : null].filter(Boolean).join(', ');
  const resume = f.resume.fr ?? f.resume.en ?? f.profil ?? '';
  const aPageEn = Boolean(f.resume.en);
  const stylesLabel = (stylesParLabelSlug.get(f.slug) ?? []).slice(0, 8);
  const voisinsLbl = labelsVoisins(
    { slug: f.slug, nom: f.nom, pays: f.pays, styles: stylesLabel.map((x) => x.label), poids: f.sorties.length },
    CANDIDATS_LABELS,
    7
  );
  const blocStylesFr = stylesLabel.length > 0
    ? `<h2>Styles associés</h2><ul>${stylesLabel.map((st) => `<li><a href="${h(st.chemin)}">${h(st.label)}</a></li>`).join('')}</ul>`
    : '';
  const blocStylesEn = stylesLabel.length > 0
    ? `<h2>Related styles</h2><ul>${stylesLabel.map((st) => `<li><a href="${h(cheminEn(st.chemin))}">${h(st.label)}</a></li>`).join('')}</ul>`
    : '';
  const blocVoisinsFr = voisinsLbl.length > 0
    ? `<h2>Labels voisins</h2><ul>${voisinsLbl.map((v) => `<li><a href="/labels/${h(v.slug)}/">${h(v.nom)}</a></li>`).join('')}</ul>`
    : '';
  const blocVoisinsEn = voisinsLbl.length > 0
    ? `<h2>Related labels</h2><ul>${voisinsLbl.map((v) => `<li><a href="${labelAEn.get(v.slug) ? cheminEn(`/labels/${h(v.slug)}/`) : `/labels/${h(v.slug)}/`}">${h(v.nom)}</a></li>`).join('')}</ul>`
    : '';
  const fil = [
    { nom: 'Labels', href: '/labels/' },
    { nom: f.nom, href: `/labels/${f.slug}/` },
  ];
  const premiere = resume.split(/(?<=\.)\s/)[0] ?? '';
  const memeAsLabel = [f.wiki.fr, f.wiki.en, f.discogs].filter(Boolean);
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: f.nom,
    ...(f.annee ? { foundingDate: String(f.annee) } : {}),
    ...(f.fondateurs.length > 0 ? { founder: f.fondateurs.map((n) => ({ '@type': 'Person', name: n })) } : {}),
    ...(f.site ? { url: f.site } : {}),
    ...(memeAsLabel.length > 0 ? { sameAs: memeAsLabel } : {}),
  };
  const page = {
    chemin: `/labels/${f.slug}/`,
    alterne: aPageEn ? cheminEn(`/labels/${f.slug}/`) : undefined,
    hash: `#/labels/${f.slug}`,
    /* TITRES COURTS ET DESCRIPTIONS UNIQUES (19 decembre 2026). Les titres
       passaient 65 signes et Google les reecrivait ; des centaines de
       resumes commencent par la meme phrase generique, d'ou des
       descriptions en double : le nom et les faits passent devant. */
    titre: `${f.nom} : label${lieuFr ? ` (${lieuFr})` : ''}${f.annee ? `, ${f.annee}` : ''} · SONAA`,
    description: couper(premiere && premiere.includes(f.nom) ? resume : `${f.nom}, label${faits ? ` (${faits})` : ''}. ${resume || 'Son histoire, ses disques les plus connus et ses morceaux dans l’atlas des musiques électroniques.'}`, 158),
    corps: `${entete(fil)}<h1>${h(f.nom)}</h1>${faits ? `<p>${h(faits)}.</p>` : ''}${resume ? `<p>${h(resume)}</p>` : ''}${
      morceaux.length > 0
        ? `<h2>Dans l’atlas</h2><ul>${morceaux.map((m) => `<li>${h(m.titre)}, ${h(m.artiste)}${m.annee ? ` (${m.annee})` : ''} : <a href="${h(m.chemin)}">${h(m.genre)}</a></li>`).join('')}</ul>`
        : ''
    }${
      (f.recentes?.length ?? 0) > 0
        ? `<h2>Les dernières sorties</h2><ol>${(f.recentes ?? []).map((s) => `<li>${h(s.artiste)}, ${h(s.titre)}${s.annee ? ` (${s.annee})` : ''}</li>`).join('')}</ol>`
        : ''
    }${
      (f.news?.length ?? 0) > 0
        ? `<h2>Dans les news</h2><ul>${(f.news ?? []).map((n) => `<li><a href="${h(n.lien)}" rel="noopener">${h(n.titre)}</a></li>`).join('')}</ul>`
        : ''
    }${
      f.sorties.length > 0
        ? `<h2>Les sorties les plus connues</h2><ol>${f.sorties.map((s) => `<li>${h(s.artiste)}, ${h(s.titre)}${s.annee ? ` (${s.annee})` : ''}</li>`).join('')}</ol>`
        : ''
    }${blocStylesFr}${blocVoisinsFr}<p><a href="/labels/">Tous les labels</a>${aPageEn ? ` · <a href="${cheminEn(`/labels/${f.slug}/`)}" hreflang="en">In English</a>` : ''}</p>`,
    jsonld: [filAriane(fil), orgLd],
  };
  /* UNE PAGE MINCE NE S'INDEXE PAS. Avec les petits labels, des fiches n'ont
     ni presentation ni sortie connue : un nom et un morceau. Elles restent
     servies, mais un moteur qui en lirait sept cents jugerait le site sur
     elles. */
  /* Mika, le 31 decembre 2026 (« Oui, cache-les ») : pareil pour celles qui
     n'ont qu'une phrase de gabarit. La regle est dans lib/labels-minces.ts ;
     une fiche revient toute seule des qu'elle a un vrai texte ou des sorties. */
  //ms comment : True when search engines must skip this label, in both languages
  const mince = (!resume && f.sorties.length === 0) || estLabelMince(f, morceaux.length);
  if (mince) nLabelsMinces++;
  ecrire({ ...page, noindex: mince });
  if (aPageEn && f.resume.en) {
    const faitsEn = [lieuEn, f.annee ? `founded in ${f.annee}` : null, f.fondateurs.length > 0 ? `by ${f.fondateurs.join(', ')}` : null].filter(Boolean).join(', ');
    const filEn = [
      { nom: 'Labels', href: cheminEn('/labels/') },
      { nom: f.nom, href: cheminEn(`/labels/${f.slug}/`) },
    ];
    const premiereEn = f.resume.en.split(/(?<=\.)\s/)[0] ?? '';
    ecrire({
      chemin: cheminEn(`/labels/${f.slug}/`),
      langue: 'en',
      alterne: `/labels/${f.slug}/`,
      hash: `#/labels/${f.slug}`,
      titre: `${f.nom}: record label${lieuEn ? ` (${lieuEn})` : ''}${f.annee ? `, ${f.annee}` : ''} · SONAA`,
      description: couper(premiereEn && premiereEn.includes(f.nom) ? f.resume.en : `${f.nom}, record label${faitsEn ? ` (${faitsEn})` : ''}. ${f.resume.en || 'Label history, key releases and reference tracks in the SONAA electronic music atlas.'}`, 158),
      corps: `${enteteEn(filEn)}<h1>${h(f.nom)}</h1>${faitsEn ? `<p>${h(faitsEn)}.</p>` : ''}<p>${h(f.resume.en)}</p>${
        morceaux.length > 0
          ? `<h2>In the atlas</h2><ul>${morceaux.map((m) => `<li>${h(m.titre)}, ${h(m.artiste)}${m.annee ? ` (${m.annee})` : ''}: <a href="${h(cheminEn(m.chemin))}">${h(m.genre)}</a></li>`).join('')}</ul>`
          : ''
      }${
        (f.recentes?.length ?? 0) > 0
          ? `<h2>Recent releases</h2><ol>${(f.recentes ?? []).map((s) => `<li>${h(s.artiste)}, ${h(s.titre)}${s.annee ? ` (${s.annee})` : ''}</li>`).join('')}</ol>`
          : ''
      }${
        (f.news?.length ?? 0) > 0
          ? `<h2>In the news</h2><ul>${(f.news ?? []).map((n) => `<li><a href="${h(n.lien)}" rel="noopener">${h(n.titre)}</a></li>`).join('')}</ul>`
          : ''
      }${
        f.sorties.length > 0
          ? `<h2>Most collected releases</h2><ol>${f.sorties.map((s) => `<li>${h(s.artiste)}, ${h(s.titre)}${s.annee ? ` (${s.annee})` : ''}</li>`).join('')}</ol>`
          : ''
      }${blocStylesEn}${blocVoisinsEn}<p><a href="${cheminEn('/labels/')}">All record labels</a> · <a href="/labels/${f.slug}/" hreflang="fr">En français</a></p>`,
      jsonld: [filAriane(filEn), orgLd],
      noindex: mince,
    });
  }
  /* LA FICHE SEULE, A COTE DE SA PAGE. Avec plus de mille labels, le fichier
     entier pese plusieurs mega-octets : la page d'un label ne charge que la
     sienne (voir chargerFiche dans LabelPage.tsx). */
  const json = `${JSON.stringify(f)}\n`;
  const ecrireFiche = (s: string): void => {
    mkdirSync(join(DIST, 'labels', s), { recursive: true });
    writeFileSync(join(DIST, 'labels', s, 'fiche.json'), json, 'utf8');
  };
  ecrireFiche(f.slug);
  /* L'adresse d'une graphie fondue dans ce label reste servie, avec ce
     label pour canonique : un lien deja partage ne tombe pas sur une 404. */
  for (const a of f.anciens ?? []) {
    ecrire({ ...page, alterne: undefined, chemin: `/labels/${a}/`, canonique: page.chemin });
    ecrireFiche(a);
  }
}

/* ═══ LES NEWS PAR MARQUE ET PAR MACHINE ═══
 *
 * Mika, le 27 octobre 2026, devant le constat que trop peu de monde passe
 * par sonaa.ca : la plus grande reserve de pages utiles du site, c'est
 * l'archive des news par marque (src/data/marques.ts, table actu_marques),
 * refaite deux fois par jour. Chaque marque et chaque machine y gagne une
 * vraie page : quelqu'un qui cherche « Analog Rytm news » ou « Digitakt
 * firmware » tombe sur la sienne, avec les derniers articles, videos et
 * discussions, et l'app prend le relais.
 *
 * UNE PAGE MINCE NE S'ECRIT PAS. Une machine n'a sa page qu'a partir de
 * trois elements ; une marque en dessous de trois reste servie mais hors
 * index, comme les petits labels plus haut. */
//ms comment : A news about a brand
interface ActuPrerendu {
  //ms comment : Web link
  lien: string;
  //ms comment : Style (identifier or full entry)
  genre: 'article' | 'video' | 'discussion';
  //ms comment : Title
  titre: string;
  //ms comment : Where this comes from
  source: string;
  //ms comment : Date
  date: string | null;
  //ms comment : Picture
  image: string | null;
  //ms comment : Brands
  marques: string[];
  //ms comment : Products
  produits: string[];
}
//ms comment : Every news about the brands
const actusMarques: ActuPrerendu[] = [];
for (let depuis = 0; depuis < 50_000; depuis += 1000) {
  const lot = await lire<ActuPrerendu>(
    `actu_marques?select=lien,genre,titre,source,date,image,marques,produits&order=date.desc.nullslast&limit=1000&offset=${depuis}`
  );
  actusMarques.push(...lot);
  if (lot.length < 1000) break;
}

if (actusMarques.length > 0) {
  const NOM_DU_RAYON: Record<GroupeMarque, string> = {
    synthes: 'Synthés, boîtes à rythmes et samplers',
    dj: 'Matériel DJ',
    logiciels: 'Éditeurs de logiciels',
    plugins: 'Plugins',
  };
  const NOM_DU_RAYON_EN: Record<GroupeMarque, string> = {
    synthes: 'Synthesizers, drum machines and samplers',
    dj: 'DJ gear',
    logiciels: 'DAWs and music software',
    plugins: 'Plugins and virtual instruments',
  };
  const NOM_DU_GENRE = { article: 'article', video: 'vidéo', discussion: 'discussion' } as const;
  const NOM_DU_GENRE_EN = { article: 'article', video: 'video', discussion: 'discussion' } as const;
  const jour = (iso: string | null, loc: 'fr-CA' | 'en-CA' = 'fr-CA'): string =>
    iso ? new Date(iso).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Toronto' }) : '';
  const ligne = (a: ActuPrerendu): string =>
    `<li><a href="${h(a.lien)}" rel="noopener">${h(a.titre)}</a> (${NOM_DU_GENRE[a.genre]}, ${h(a.source)}${a.date ? `, ${jour(a.date, 'fr-CA')}` : ''})</li>`;
  const ligneEn = (a: ActuPrerendu): string =>
    `<li><a href="${h(a.lien)}" rel="noopener">${h(a.titre)}</a> (${NOM_DU_GENRE_EN[a.genre]}, ${h(a.source)}${a.date ? `, ${jour(a.date, 'en-CA')}` : ''})</li>`;
  const parMarque = new Map<string, ActuPrerendu[]>();
  const parProduit = new Map<string, ActuPrerendu[]>();
  for (const a of actusMarques) {
    for (const m of a.marques) parMarque.set(m, [...(parMarque.get(m) ?? []), a]);
    for (const p of a.produits) parProduit.set(p, [...(parProduit.get(p) ?? []), a]);
  }
  const SEUIL = 3;
  /* « de Korg », mais « d’Elektron » et « d’Arturia ». */
  const de = (nom: string): string => (/^[aeiouyhéèêàâîôû]/i.test(nom) ? `d’${nom}` : `de ${nom}`);
  const filMarques = { nom: 'Marques', href: '/news/marques/' };
  const filMarquesEn = { nom: 'Brands', href: cheminEn('/news/marques/') };

  /* L'annuaire. */
  ecrire({
    chemin: '/news/marques/',
    alterne: cheminEn('/news/marques/'),
    hash: '#/news/marques',
    titre: `News par marque : ${MARQUES.length} constructeurs, éditeurs et fabricants de plugins · SONAA`,
    description: `Les news de ${MARQUES.length} marques de la musique électronique (Elektron, Roland, Korg, Moog, Ableton, FabFilter...) : articles, vidéos et discussions, machine par machine, relus deux fois par jour.`,
    corps: `${entete([{ nom: 'News', href: '/news/' }, filMarques])}<h1>Les news par marque</h1><p>Constructeurs, éditeurs et fabricants de plugins : pour chacun, les articles, les vidéos et les discussions, machine par machine.</p>${(
      Object.keys(NOM_DU_RAYON) as GroupeMarque[]
    )
      .map(
        (g) =>
          `<h2>${NOM_DU_RAYON[g]}</h2><ul>${MARQUES.filter((m) => m.groupe === g)
            .sort((a, b) => a.nom.localeCompare(b.nom))
            .map((m) => `<li><a href="/news/marques/${m.id}/">${h(m.nom)}</a> : ${h(m.produits.slice(0, 5).map((p) => p.nom).join(', '))}</li>`)
            .join('')}</ul>`
      )
      .join('')}`,
    jsonld: [filAriane([{ nom: 'News', href: '/news/' }, filMarques])],
  });
  ecrire({
    chemin: cheminEn('/news/marques/'),
    langue: 'en',
    alterne: '/news/marques/',
    hash: '#/news/marques',
    titre: `Synth, DJ gear and plugin news by brand: ${MARQUES.length} manufacturers · SONAA`,
    description: `News across ${MARQUES.length} electronic music brands (Elektron, Roland, Korg, Moog, Ableton, FabFilter...): articles, videos and forum discussions indexed machine by machine, updated twice daily.`,
    corps: `${enteteEn([{ nom: 'News', href: cheminEn('/news/') }, filMarquesEn])}<h1>News by brand and machine</h1><p>Synth manufacturers, software developers and plugin makers: articles, videos and community discussions indexed machine by machine.</p>${(
      Object.keys(NOM_DU_RAYON_EN) as GroupeMarque[]
    )
      .map(
        (g) =>
          `<h2>${NOM_DU_RAYON_EN[g]}</h2><ul>${MARQUES.filter((m) => m.groupe === g)
            .sort((a, b) => a.nom.localeCompare(b.nom))
            .map((m) => `<li><a href="${cheminEn(`/news/marques/${m.id}/`)}">${h(m.nom)}</a>: ${h(m.produits.slice(0, 5).map((p) => p.nom).join(', '))}</li>`)
            .join('')}</ul>`
      )
      .join('')}`,
    jsonld: [filAriane([{ nom: 'News', href: cheminEn('/news/') }, filMarquesEn])],
  });

  for (const m of MARQUES) {
    const siennes = parMarque.get(m.id) ?? [];
    const machines = m.produits
      .map((p) => ({ p, actus: parProduit.get(`${m.id}:${p.id}`) ?? [] }))
      .filter((x) => x.actus.length >= SEUIL);
    const filMarque = [{ nom: 'News', href: '/news/' }, filMarques, { nom: m.nom, href: `/news/marques/${m.id}/` }];
    const filMarqueEn = [{ nom: 'News', href: cheminEn('/news/') }, filMarquesEn, { nom: m.nom, href: cheminEn(`/news/marques/${m.id}/`) }];
    const exemples = (machines.length > 0 ? machines.map((x) => x.p.nom) : m.produits.map((p) => p.nom)).slice(0, 4).join(', ');
    const cheminM = `/news/marques/${m.id}/`;
    const cheminMEn = cheminEn(cheminM);
    const stylesM = stylesPourMachine(m.nom, null, m.groupe, GENRES_MAILLAGE, OUTILS_PAR_GENRE, 7);
    const blocStylesMFr = `<h2>Styles qui utilisent ${h(m.nom)}</h2><ul>${stylesM.map((g) => `<li><a href="${h(g.chemin)}">${h(g.label)}</a></li>`).join('')}</ul>`;
    const blocStylesMEn = `<h2>Styles using ${h(m.nom)}</h2><ul>${stylesM.map((g) => `<li><a href="${h(cheminEn(g.chemin))}">${h(g.label)}</a></li>`).join('')}</ul>`;
    ecrire({
      chemin: cheminM,
      alterne: cheminMEn,
      hash: `#/news/marques/${m.id}`,
      titre: `${m.nom} : news, vidéos et discussions (${exemples}) · SONAA`,
      description: couper(
        `Toutes les news ${m.nom} : ${siennes.length} articles, vidéos et discussions sur ${exemples}, rassemblés depuis les magazines, YouTube et les forums, deux fois par jour.`,
        158
      ),
      image: siennes.find((a) => a.image)?.image ?? undefined,
      corps: `${entete(filMarque)}<h1>${h(m.nom)} : les news</h1><p>${h(NOM_DU_RAYON[m.groupe])}. Les articles, les vidéos et les discussions qui parlent ${h(de(m.nom))}, rassemblés deux fois par jour. <a href="${h(m.site)}" rel="noopener">Site officiel</a>.</p>${
        machines.length > 0
          ? `<h2>Les machines</h2><ul>${machines.map((x) => `<li><a href="/news/marques/${m.id}/${x.p.id}/">${h(m.nom)} ${h(x.p.nom)}</a> (${x.actus.length})</li>`).join('')}</ul>`
          : ''
      }${siennes.length > 0 ? `<h2>Les dernières news</h2><ul>${siennes.slice(0, 40).map(ligne).join('')}</ul>` : ''}${blocStylesMFr}<p>Utilise tes plugins et machines MIDI dans <a href="/studio/">Sonaa Studio</a> : <a href="/studio/daw-vst3-clap-audio-units/">VST3, CLAP et Audio Units</a>.</p><p><a href="/news/marques/">Toutes les marques</a></p>`,
      jsonld: [filAriane(filMarque), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${m.nom} : news`, about: { '@type': 'Brand', name: m.nom, url: m.site } }],
      noindex: siennes.length < SEUIL,
    });
    ecrire({
      chemin: cheminMEn,
      langue: 'en',
      alterne: cheminM,
      hash: `#/news/marques/${m.id}`,
      titre: `${m.nom}: news, videos and discussions (${exemples}) · SONAA`,
      description: couper(
        `All ${m.nom} news: ${siennes.length} articles, videos and forum discussions covering ${exemples}, gathered twice daily from magazines, YouTube and synth communities.`,
        158
      ),
      image: siennes.find((a) => a.image)?.image ?? undefined,
      corps: `${enteteEn(filMarqueEn)}<h1>${h(m.nom)} news</h1><p>${h(NOM_DU_RAYON_EN[m.groupe])}. Articles, videos and community discussions about ${h(m.nom)}, updated twice daily. <a href="${h(m.site)}" rel="noopener">Official website</a>.</p>${
        machines.length > 0
          ? `<h2>Gear and software</h2><ul>${machines.map((x) => `<li><a href="${cheminEn(`/news/marques/${m.id}/${x.p.id}/`)}">${h(m.nom)} ${h(x.p.nom)}</a> (${x.actus.length})</li>`).join('')}</ul>`
          : ''
      }${siennes.length > 0 ? `<h2>Latest news</h2><ul>${siennes.slice(0, 40).map(ligneEn).join('')}</ul>` : ''}${blocStylesMEn}<p>Run your plugins and MIDI gear inside <a href="${cheminEn('/studio/')}">Sonaa Studio</a>: <a href="${cheminEn('/studio/vst3-clap-au-daw/')}">VST3, CLAP and Audio Units</a>.</p><p><a href="${cheminEn('/news/marques/')}">All brands</a></p>`,
      jsonld: [filAriane(filMarqueEn), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${m.nom} news`, about: { '@type': 'Brand', name: m.nom, url: m.site } }],
      noindex: siennes.length < SEUIL,
    });

    for (const { p, actus } of machines) {
      const nom = `${m.nom} ${p.nom}`;
      const cheminP = `/news/marques/${m.id}/${p.id}/`;
      const cheminPEn = cheminEn(cheminP);
      const fil = [...filMarque, { nom: p.nom, href: cheminP }];
      const filEn = [...filMarqueEn, { nom: p.nom, href: cheminPEn }];
      const genres = (['video', 'article', 'discussion'] as const).map((g) => ({ g, liste: actus.filter((a) => a.genre === g) }));
      const stylesP = stylesPourMachine(m.nom, p.nom, m.groupe, GENRES_MAILLAGE, OUTILS_PAR_GENRE, 7);
      const blocStylesPFr = `<h2>Styles qui utilisent ${h(nom)}</h2><ul>${stylesP.map((g) => `<li><a href="${h(g.chemin)}">${h(g.label)}</a></li>`).join('')}</ul>`;
      const blocStylesPEn = `<h2>Styles using ${h(nom)}</h2><ul>${stylesP.map((g) => `<li><a href="${h(cheminEn(g.chemin))}">${h(g.label)}</a></li>`).join('')}</ul>`;
      ecrire({
        chemin: cheminP,
        alterne: cheminPEn,
        hash: `#/news/marques/${m.id}/${p.id}`,
        titre: `${nom} : news, vidéos, mises à jour et discussions · SONAA`,
        description: couper(
          `Tout sur ${nom} : ${actus.length} articles, vidéos et discussions (mises à jour, tests, astuces, jams), rassemblés depuis les magazines, YouTube et les forums.`,
          158
        ),
        image: actus.find((a) => a.image)?.image ?? undefined,
        corps: `${entete(fil)}<h1>${h(nom)}</h1><p>Les articles, les vidéos et les discussions qui parlent ${h(de(nom))}, rassemblés deux fois par jour.</p>${genres
          .filter((x) => x.liste.length > 0)
          .map(
            (x) =>
              `<h2>${x.g === 'video' ? 'Les vidéos' : x.g === 'article' ? 'Les articles' : 'Les discussions'}</h2><ul>${x.liste.slice(0, 30).map(ligne).join('')}</ul>`
          )
          .join('')}${blocStylesPFr}<p>Utilise tes plugins et machines MIDI dans <a href="/studio/">Sonaa Studio</a> : <a href="/studio/daw-vst3-clap-audio-units/">VST3, CLAP et Audio Units</a>.</p><p><a href="/news/marques/${m.id}/">Toutes les news ${h(m.nom)}</a></p>`,
        jsonld: [filAriane(fil), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${nom} : news`, about: { '@type': 'Thing', name: nom } }],
      });
      ecrire({
        chemin: cheminPEn,
        langue: 'en',
        alterne: cheminP,
        hash: `#/news/marques/${m.id}/${p.id}`,
        titre: `${nom}: news, videos, firmware updates and discussions · SONAA`,
        description: couper(
          `Everything on ${nom}: ${actus.length} articles, videos and community discussions (firmware updates, reviews, tips, jams) gathered from magazines, YouTube and forums.`,
          158
        ),
        image: actus.find((a) => a.image)?.image ?? undefined,
        corps: `${enteteEn(filEn)}<h1>${h(nom)}</h1><p>Articles, videos and community discussions about ${h(nom)}, updated twice daily.</p>${genres
          .filter((x) => x.liste.length > 0)
          .map(
            (x) =>
              `<h2>${x.g === 'video' ? 'Videos' : x.g === 'article' ? 'Articles' : 'Discussions'}</h2><ul>${x.liste.slice(0, 30).map(ligneEn).join('')}</ul>`
          )
          .join('')}${blocStylesPEn}<p>Run your plugins and MIDI gear inside <a href="${cheminEn('/studio/')}">Sonaa Studio</a>: <a href="${cheminEn('/studio/vst3-clap-au-daw/')}">VST3, CLAP and Audio Units</a>.</p><p><a href="${cheminMEn}">All ${h(m.nom)} news</a></p>`,
        jsonld: [filAriane(filEn), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${nom} news`, about: { '@type': 'Thing', name: nom } }],
      });
    }
  }
}

//ms comment : Patches emitted style pages with real emitted machine/brand links and matching city-family events
{
  const cheminsEmis = new Set(pages.map((p) => p.chemin));
  const ciblesMachines: MarqueMaillage[] = [];
  for (const m of MARQUES) {
    if (cheminsEmis.has(`/news/marques/${m.id}/`)) {
      ciblesMachines.push({ marqueId: m.id, marqueNom: m.nom, label: m.nom });
    }
    for (const p of m.produits) {
      if (cheminsEmis.has(`/news/marques/${m.id}/${p.id}/`)) {
        ciblesMachines.push({ marqueId: m.id, marqueNom: m.nom, produitId: p.id, produitNom: p.nom, label: `${m.nom} ${p.nom}` });
      }
    }
  }
  const pageParChemin = new Map(pages.map((p) => [p.chemin, p]));
  for (const s of styles) {
    if (s.gl === null) continue;
    const famille = FAMILIES[s.fi];
    const g = STRUCTURES[s.fi]?.genres[s.gl] as Genre | undefined;
    if (!famille || !g) continue;
    const outils = OUTILS_PAR_GENRE[g.id] ?? [];
    const matchMachines = machinesPourStyle(g.machines, outils, ciblesMachines, 6);
    const soireesFam = VILLES_CLUBS
      .filter((v) => cheminsEmis.has(`/soirees/${v.slug}/${slug(famille.label)}/`))
      .slice(0, 6);
    for (const lang of ['fr', 'en'] as const) {
      const fr = lang === 'fr';
      const L = (c: string): string => (fr ? c : cheminEn(c));
      const p = pageParChemin.get(L(s.chemin));
      if (!p) continue;
      let ajout = '';
      if (matchMachines.length > 0) {
        ajout += `<h2>${fr ? 'Machines et marques liées' : 'Related gear and brands'}</h2><ul>${matchMachines
          .map((x) => {
            const href = L(`/news/marques/${x.marqueId}/${x.produitId ? `${x.produitId}/` : ''}`);
            return `<li><a href="${href}">${h(x.label)}</a></li>`;
          })
          .join('')}</ul>`;
      }
      if (soireesFam.length > 0) {
        ajout += `<h2>${fr ? `Soirées ${h(famille.label.toLowerCase())} par ville` : `${h(famille.label)} nights by city`}</h2><ul>${soireesFam
          .map((v) => `<li><a href="${L(`/soirees/${v.slug}/${slug(famille.label)}/`)}">${fr ? `Soirées ${h(famille.label.toLowerCase())} à ${h(v.nom.fr)}` : `${h(famille.label)} events in ${h(v.nom.en)}`}</a></li>`)
          .join('')}</ul>`;
      }
      if (ajout) ajouterAuCorps(p, ajout);
    }
  }
}

/* ═══ LES CLUBS ET LES FESTIVALS (/clubs/) ═══ */

//ms comment : The clubs
const clubsPre = LIEUX_ET_FESTIVALS.filter((l) => l.type === 'club');
//ms comment : The festivals
const festivalsPre = LIEUX_ET_FESTIVALS.filter((l) => l.type === 'festival');
//ms comment : Names of the countries, by code
const paysNomMap = new Map(PAYS_LIEUX.map((p) => [p.code, p]));

ecrire({
  chemin: '/clubs/',
  alterne: cheminEn('/clubs/'),
  hash: '#/clubs',
  titre: `Atlas des clubs et festivals de musique électronique : ${VILLES_CLUBS.length} villes et ${PAYS_LIEUX.length} pays · SONAA`,
  description: couper(
    `Carte interactive mondiale des ${clubsPre.length} meilleurs clubs de musique électronique dans ${VILLES_CLUBS.length} villes et des ${festivalsPre.length} grands festivals (1 000+ personnes) dans ${PAYS_LIEUX.length} pays.`,
    158
  ),
  corps:
    `${entete([{ nom: 'Atlas · Clubs & Festivals', href: '/clubs/' }])}` +
    `<h1>Atlas des clubs et festivals</h1>` +
    `<p>${clubsPre.length} clubs de référence dans les ${VILLES_CLUBS.length} villes du calendrier SONAA et ${festivalsPre.length} grands festivals électroniques (1 000+ personnes) classés dans ${PAYS_LIEUX.length} pays.</p>` +
    `<h2>Les meilleurs clubs par ville</h2>` +
    VILLES_CLUBS.map((v) => {
      const cs = clubsPre.filter((c) => c.villeSlug === v.slug);
      const lienCal = v.aCalendrier ? ` (<a href="/soirees/${v.slug}/">Calendrier des soirées</a>)` : '';
      return `<h3><a href="/clubs/${v.slug}/">${h(v.nom.fr)}</a>${lienCal}</h3><ul>${cs
        .map((c) => `<li><strong><a href="/clubs/${v.slug}/${c.id}/">${h(c.nom)}</a></strong> (${c.capacite.toLocaleString('fr-CA')} places${c.annee ? `, depuis ${c.annee}` : ''}) : ${h(c.description.fr)}</li>`)
        .join('')}</ul>`;
    }).join('') +
    `<h2>Les meilleurs festivals par pays (1 000+ personnes)</h2>` +
    PAYS_LIEUX.map((p) => {
      const fs = festivalsPre.filter((f) => f.paysCode === p.code);
      return `<h3>${h(p.nom.fr)}</h3><ul>${fs
        .map((f) => `<li><strong><a href="/festivals/${f.id}/">${h(f.nom)}</a></strong> (${h(f.ville.fr)}, ${f.capacite.toLocaleString('fr-CA')} places${f.mois ? `, ${h(f.mois.fr)}` : ''}) : ${h(f.description.fr)}</li>`)
        .join('')}</ul>`;
    }).join(''),
  jsonld: [
    filAriane([{ nom: 'Clubs & Festivals', href: '/clubs/' }]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Clubs et festivals de musique électronique · SONAA',
      url: `${ORIGINE}/clubs/`,
    },
  ],
});

ecrire({
  chemin: cheminEn('/clubs/'),
  langue: 'en',
  alterne: '/clubs/',
  hash: '#/clubs',
  titre: `Atlas of electronic music clubs and festivals: ${VILLES_CLUBS.length} cities and ${PAYS_LIEUX.length} countries · SONAA`,
  description: couper(
    `Interactive world map of ${clubsPre.length} essential electronic music clubs across ${VILLES_CLUBS.length} cities and ${festivalsPre.length} major festivals (1,000+ capacity) across ${PAYS_LIEUX.length} countries.`,
    158
  ),
  corps:
    `${enteteEn([{ nom: 'Atlas · Clubs & Festivals', href: cheminEn('/clubs/') }])}` +
    `<h1>Atlas of clubs and festivals</h1>` +
    `<p>${clubsPre.length} essential clubs across SONAA’s ${VILLES_CLUBS.length} cities and ${festivalsPre.length} major electronic festivals (1,000+ capacity) across ${PAYS_LIEUX.length} countries.</p>` +
    `<h2>Best clubs by city</h2>` +
    VILLES_CLUBS.map((v) => {
      const cs = clubsPre.filter((c) => c.villeSlug === v.slug);
      const pays = paysNomMap.get(v.paysCode);
      const lienCal = v.aCalendrier ? ` (<a href="${cheminEn(`/soirees/${v.slug}/`)}">Upcoming nights</a>)` : '';
      return `<h3><a href="${cheminEn(`/clubs/${v.slug}/`)}">${h(v.nom.en)}</a>${pays ? `, ${h(pays.nom.en)}` : ''}${lienCal}</h3><ul>${cs
        .map((c) => `<li><strong><a href="${cheminEn(`/clubs/${v.slug}/${c.id}/`)}">${h(c.nom)}</a></strong> (${c.capacite.toLocaleString('en-CA')} capacity${c.annee ? `, since ${c.annee}` : ''}): ${h(c.description.en)}</li>`)
        .join('')}</ul>`;
    }).join('') +
    `<h2>Best festivals by country (1,000+ capacity)</h2>` +
    PAYS_LIEUX.map((p) => {
      const fs = festivalsPre.filter((f) => f.paysCode === p.code);
      return `<h3>${h(p.nom.en)}</h3><ul>${fs
        .map((f) => `<li><strong><a href="${cheminEn(`/festivals/${f.id}/`)}">${h(f.nom)}</a></strong> (${h(f.ville.en)}, ${f.capacite.toLocaleString('en-CA')} capacity${f.mois ? `, ${h(f.mois.en)}` : ''}): ${h(f.description.en)}</li>`)
        .join('')}</ul>`;
    }).join(''),
  jsonld: [
    filAriane([{ nom: 'Clubs & Festivals', href: cheminEn('/clubs/') }]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Electronic music clubs and festivals · SONAA',
      url: `${ORIGINE}/en/clubs/`,
    },
  ],
});

/* ═══ UNE PAGE DE CLUBS PAR VILLE (/clubs/<ville>/), 13 novembre 2026 ═══

   Mika : « je veux plus de referencement ». La page /clubs/ tenait les vingt
   villes sur une seule adresse, et une recherche « clubs techno Berlin »
   n'avait aucune page qui lui reponde en propre. Chaque ville a maintenant
   la sienne, en francais et en anglais : ses clubs du plus grand au plus
   petit, ses salles, ses festivals, et le lien vers son calendrier. Les
   donnees structurees disent NightClub pour un club et MusicVenue pour une
   salle, avec la position : c'est ce que lisent les moteurs de cartes. */

//ms comment : A club in the format of the search engines
const lieuLd = (c: (typeof clubsPre)[number], v: (typeof VILLES_CLUBS)[number], langue: 'fr' | 'en'): unknown => ({
  '@type': c.estSalle ? 'MusicVenue' : 'NightClub',
  name: c.nom,
  description: c.description[langue],
  ...(c.site ? { url: c.site } : {}),
  ...(c.capacite ? { maximumAttendeeCapacity: c.capacite } : {}),
  ...(c.annee ? { foundingDate: String(c.annee) } : {}),
  geo: { '@type': 'GeoCoordinates', latitude: c.latitude, longitude: c.longitude },
  address: { '@type': 'PostalAddress', addressLocality: v.nom[langue], addressCountry: v.paysCode },
});

for (const v of VILLES_CLUBS) {
  const cheminFr = `/clubs/${v.slug}/`;
  const cheminAn = cheminEn(cheminFr);
  const deLaVille = clubsPre.filter((c) => c.villeSlug === v.slug).sort((a, b) => b.capacite - a.capacite);
  const clubs = deLaVille.filter((c) => !c.estSalle);
  const salles = deLaVille.filter((c) => c.estSalle);
  const fests = festivalsPre.filter((f) => f.villeSlug === v.slug);
  const pays = paysNomMap.get(v.paysCode);
  const autres = VILLES_CLUBS.filter((x) => x.slug !== v.slug);
  const tete = clubs.slice(0, 2).map((c) => c.nom).join(', ');
  const styles = [...new Set(clubs.flatMap((c) => c.styles))].slice(0, 4);

  const ligneFr = (c: (typeof clubsPre)[number]): string =>
    `<li><strong><a href="/clubs/${v.slug}/${c.id}/">${h(c.nom)}</a></strong> (${h(c.ville.fr)}, ${c.capacite.toLocaleString('fr-CA')} places${c.annee ? `, depuis ${c.annee}` : ''}${c.styles.length ? ` · ${h(c.styles.join(', '))}` : ''}) : ${h(c.description.fr)}</li>`;
  const ligneEn = (c: (typeof clubsPre)[number]): string =>
    `<li><strong><a href="${cheminEn(`/clubs/${v.slug}/${c.id}/`)}">${h(c.nom)}</a></strong> (${h(c.ville.en)}, ${c.capacite.toLocaleString('en-CA')} capacity${c.annee ? `, since ${c.annee}` : ''}${c.styles.length ? ` · ${h(c.styles.join(', '))}` : ''}): ${h(c.description.en)}</li>`;

  ecrire({
    chemin: cheminFr,
    alterne: cheminAn,
    hash: `#/clubs?city=${v.slug}`,
    titre: `Clubs techno et électro à ${v.nom.fr} : ${clubs.length} adresses · SONAA`,
    description: couper(
      `Les ${clubs.length} clubs${salles.length ? ` et ${salles.length} salles` : ''} de musique électronique à ${v.nom.fr}${tete ? ` : ${tete}` : ''}${styles.length ? `, en ${styles.join(', ').toLowerCase()}` : ''}, avec capacité, histoire et prochaines soirées.`,
      158
    ),
    corps:
      `${entete([{ nom: 'Clubs & Festivals', href: '/clubs/' }, { nom: v.nom.fr, href: cheminFr }])}` +
      `<h1>Les clubs de musique électronique à ${h(v.nom.fr)}</h1>` +
      `<p>${clubs.length} clubs et bars musicaux${salles.length ? `, ${salles.length} salles de concert` : ''}${fests.length ? ` et ${fests.length} festivals` : ''} à ${h(v.nom.fr)}${pays ? ` (${h(pays.nom.fr)})` : ''}, classés du plus grand au plus petit. ${v.aCalendrier ? `<a href="/soirees/${v.slug}/">Les soirées à venir à ${h(v.nom.fr)}</a>.` : ''}</p>` +
      (clubs.length ? `<h2>Les clubs et bars musicaux</h2><ol>${clubs.map(ligneFr).join('')}</ol>` : '') +
      (salles.length ? `<h2>Les salles de concert</h2><ul>${salles.map(ligneFr).join('')}</ul>` : '') +
      (fests.length ? `<h2>Les festivals</h2><ul>${fests.map((f) => `<li><strong><a href="/festivals/${f.id}/">${h(f.nom)}</a></strong> (${f.capacite.toLocaleString('fr-CA')} personnes${f.mois ? `, ${h(f.mois.fr)}` : ''}) : ${h(f.description.fr)}</li>`).join('')}</ul>` : '') +
      `<h2>Les clubs dans les autres villes</h2><ul>${autres.map((x) => `<li><a href="/clubs/${x.slug}/">${h(x.nom.fr)}</a></li>`).join('')}</ul>` +
      `<p><a href="/clubs/">L’atlas complet des clubs et festivals</a> · <a href="${cheminAn}" hreflang="en">Clubs in ${h(v.nom.en)} (English)</a></p>`,
    jsonld: [
      filAriane([{ nom: 'Clubs & Festivals', href: '/clubs/' }, { nom: v.nom.fr, href: cheminFr }]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Clubs de musique électronique à ${v.nom.fr}`,
        url: `${ORIGINE}${cheminFr}`,
        numberOfItems: deLaVille.length,
        itemListElement: deLaVille.map((c, i) => ({ '@type': 'ListItem', position: i + 1, item: lieuLd(c, v, 'fr') })),
      },
    ],
  });

  ecrire({
    chemin: cheminAn,
    langue: 'en',
    alterne: cheminFr,
    hash: `#/clubs?city=${v.slug}`,
    titre: `${v.nom.en} clubs: ${clubs.length} techno, house & electronic venues · SONAA`,
    description: couper(
      `The ${clubs.length} electronic music clubs${salles.length ? ` and ${salles.length} concert venues` : ''} in ${v.nom.en}${tete ? `: ${tete}` : ''}${styles.length ? `, for ${styles.join(', ').toLowerCase()}` : ''}, with capacity, history and upcoming nights.`,
      158
    ),
    corps:
      `${enteteEn([{ nom: 'Clubs & Festivals', href: cheminEn('/clubs/') }, { nom: v.nom.en, href: cheminAn }])}` +
      `<h1>Electronic music clubs in ${h(v.nom.en)}</h1>` +
      `<p>${clubs.length} clubs and music bars${salles.length ? `, ${salles.length} concert venues` : ''}${fests.length ? ` and ${fests.length} festivals` : ''} in ${h(v.nom.en)}${pays ? ` (${h(pays.nom.en)})` : ''}, ranked by capacity. ${v.aCalendrier ? `<a href="${cheminEn(`/soirees/${v.slug}/`)}">Upcoming electronic music events in ${h(v.nom.en)}</a>.` : ''}</p>` +
      (clubs.length ? `<h2>Clubs and music bars</h2><ol>${clubs.map(ligneEn).join('')}</ol>` : '') +
      (salles.length ? `<h2>Concert venues</h2><ul>${salles.map(ligneEn).join('')}</ul>` : '') +
      (fests.length ? `<h2>Festivals</h2><ul>${fests.map((f) => `<li><strong><a href="${cheminEn(`/festivals/${f.id}/`)}">${h(f.nom)}</a></strong> (${f.capacite.toLocaleString('en-CA')} capacity${f.mois ? `, ${h(f.mois.en)}` : ''}): ${h(f.description.en)}</li>`).join('')}</ul>` : '') +
      `<h2>Clubs in other cities</h2><ul>${autres.map((x) => `<li><a href="${cheminEn(`/clubs/${x.slug}/`)}">${h(x.nom.en)}</a></li>`).join('')}</ul>` +
      `<p><a href="${cheminEn('/clubs/')}">The full atlas of clubs and festivals</a> · <a href="${cheminFr}" hreflang="fr">Clubs à ${h(v.nom.fr)} (français)</a></p>`,
    jsonld: [
      filAriane([{ nom: 'Clubs & Festivals', href: cheminEn('/clubs/') }, { nom: v.nom.en, href: cheminAn }]),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: `Electronic music clubs in ${v.nom.en}`,
        url: `${ORIGINE}${cheminAn}`,
        numberOfItems: deLaVille.length,
        itemListElement: deLaVille.map((c, i) => ({ '@type': 'ListItem', position: i + 1, item: lieuLd(c, v, 'en') })),
      },
    ],
  });
}

/* ═══ UNE PAGE PAR FESTIVAL ET PAR LIEU (19 decembre 2026) ═══

   Mika : « fais du SEO complet ». La recherche de mots-cles (Semrush, base
   Canada, decembre 2026) dit ou sont les gens : « igloofest » 22 200
   recherches par mois, « piknic electronik » 9 900, « berghain » 5 400,
   « mutek » 3 600, contre 90 pour « techno montreal ». Ce sont les NOMS des
   festivals et des clubs qu'on cherche, et l'atlas en tenait plus de mille
   sans une seule adresse a leur nom : ils n'existaient que dans une liste.

   Chaque festival a donc /festivals/<id>/ et chaque club ou salle
   /clubs/<ville>/<id>/, en francais et en anglais. Les donnees structurees
   disent Festival (un Event) seulement quand une prochaine edition est datee
   avec sa source : un evenement sans date serait refuse par Google, et une
   date inventee serait pire. Les autres fiches portent le lieu (Place). */

//ms comment : Page of a style, by its name
const cheminDuStyleNomme = new Map<string, string>();
for (const s of styles) {
  const bout = s.chemin.split('/').filter(Boolean).pop();
  if (bout && !cheminDuStyleNomme.has(bout)) cheminDuStyleNomme.set(bout, s.chemin);
}
//ms comment : List of styles, with links when they have a page
const stylesEnLiens = (liste: readonly string[], langue: 'fr' | 'en'): string =>
  liste
    .map((st) => {
      const c = cheminDuStyleNomme.get(slug(st));
      return c ? `<a href="${h(langue === 'en' ? cheminEn(c) : c)}">${h(st)}</a>` : h(st);
    })
    .join(', ');
//ms comment : Next edition of a festival, null when it is over or unknown
const editionAVenirPre = (f: (typeof festivalsPre)[number]): { debut: string; fin: string; source: string } | null =>
  f.prochaineEdition && f.prochaineEdition.fin >= aujourdhui ? f.prochaineEdition : null;
//ms comment : Address of a festival
const cheminFestival = (f: { id: string }): string => `/festivals/${f.id}/`;
//ms comment : Address of a club
const cheminLieu = (c: { id: string; villeSlug?: string | undefined }): string => `/clubs/${c.villeSlug}/${c.id}/`;
//ms comment : Name reduced to compare
const normNom = (s: string): string => slug(s).replace(/-/g, '');

/* L'ANNEE DU TITRE est celle des prochaines editions datees : en decembre,
   on cherche deja « festivals 2027 ». */
//ms comment : Next editions of the festivals, by date
const editionsDatees = festivalsPre
  .map((f) => ({ f, e: editionAVenirPre(f) }))
  .filter((x): x is { f: (typeof festivalsPre)[number]; e: { debut: string; fin: string; source: string } } => x.e !== null)
  .sort((a, b) => a.e.debut.localeCompare(b.e.debut));
//ms comment : Years of those editions
const anneesEditions = editionsDatees.map((x) => Number(x.e.debut.slice(0, 4)));
//ms comment : Year written in the title: the most frequent one
const anneeFestivals = anneesEditions.length
  ? [...new Set(anneesEditions)].sort((a, b) => anneesEditions.filter((y) => y === b).length - anneesEditions.filter((y) => y === a).length)[0]
  : Number(aujourdhui.slice(0, 4));

//ms comment : A festival in the format of the search engines
const festivalLd = (f: (typeof festivalsPre)[number], langue: 'fr' | 'en'): unknown => {
  const e = editionAVenirPre(f);
  const pays = paysNomMap.get(f.paysCode);
  const lieu = {
    '@type': 'Place',
    name: f.ville[langue],
    address: { '@type': 'PostalAddress', addressLocality: f.ville[langue], addressCountry: f.paysCode },
    geo: { '@type': 'GeoCoordinates', latitude: f.latitude, longitude: f.longitude },
  };
  if (!e) {
    return { '@context': 'https://schema.org', ...lieu, name: f.nom, description: f.description[langue], ...(f.site ? { url: f.site } : {}), ...(pays ? { containedInPlace: { '@type': 'Country', name: pays.nom[langue] } } : {}) };
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'Festival',
    name: `${f.nom} ${e.debut.slice(0, 4)}`,
    startDate: e.debut,
    endDate: e.fin,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: lieu,
    description: f.description[langue],
    url: ORIGINE + (langue === 'en' ? cheminEn(cheminFestival(f)) : cheminFestival(f)),
    ...(f.site ? { sameAs: f.site } : {}),
    ...(f.capacite ? { maximumAttendeeCapacity: f.capacite } : {}),
    organizer: { '@type': 'Organization', name: f.nom, ...(f.site ? { url: f.site } : {}) },
    ...(REPLI[langue] ? { image: [REPLI[langue]] } : {}),
  };
};

for (const f of festivalsPre) {
  const pays = paysNomMap.get(f.paysCode);
  const e = editionAVenirPre(f);
  const ePassee = f.prochaineEdition && f.prochaineEdition.fin < aujourdhui ? f.prochaineEdition : null;
  const voisins = festivalsPre.filter((x) => x.paysCode === f.paysCode && x.id !== f.id).sort((a, b) => b.capacite - a.capacite).slice(0, 8);
  const clubsVille = f.villeSlug ? clubsPre.filter((c) => c.villeSlug === f.villeSlug).sort((a, b) => b.capacite - a.capacite).slice(0, 8) : [];
  const villeClub = f.villeSlug ? VILLES_CLUBS.find((v) => v.slug === f.villeSlug) : undefined;
  for (const langue of ['fr', 'en'] as const) {
    const fr = langue === 'fr';
    const L = (c: string): string => (fr ? c : cheminEn(c));
    const chemin = L(cheminFestival(f));
    const loc = fr ? 'fr-CA' : 'en-CA';
    const fil = [
      { nom: 'Festivals', href: L('/festivals/') },
      { nom: f.nom, href: chemin },
    ];
    const quandTxt = e
      ? fr
        ? `du ${jourLisible(e.debut, loc)} au ${jourLisible(e.fin, loc)}`
        : `from ${jourLisible(e.debut, loc)} to ${jourLisible(e.fin, loc)}`
      : f.mois
        ? fr ? `date à venir (${f.mois.fr.toLowerCase()})` : `date TBA (${f.mois.en})`
        : fr ? 'date à venir' : 'date TBA';
    const faits = [
      `${f.ville[langue]}${pays ? `, ${pays.nom[langue]}` : ''}`,
      fr ? `${f.capacite.toLocaleString(loc)} personnes` : `${f.capacite.toLocaleString(loc)} capacity`,
      f.annee ? (fr ? `depuis ${f.annee}` : `since ${f.annee}`) : null,
      quandTxt,
    ].filter(Boolean).join(' · ');
    const titre = e
      ? fr
        ? `${f.nom} ${e.debut.slice(0, 4)} (${f.ville.fr}) : dates et infos · SONAA`
        : `${f.nom} ${e.debut.slice(0, 4)} (${f.ville.en}): dates and info · SONAA`
      : fr
        ? `${f.nom} : festival électronique à ${f.ville.fr} · SONAA`
        : `${f.nom}: electronic festival in ${f.ville.en} · SONAA`;
    const description = couper(
      e
        ? fr
          ? `${f.nom} ${e.debut.slice(0, 4)} ${quandTxt} à ${f.ville.fr}. ${f.description.fr}`
          : `${f.nom} ${e.debut.slice(0, 4)} ${quandTxt} in ${f.ville.en}. ${f.description.en}`
        : fr
          ? `${f.nom}, festival à ${f.ville.fr}${pays ? ` (${pays.nom.fr})` : ''}. ${f.description.fr}`
          : `${f.nom}, festival in ${f.ville.en}${pays ? ` (${pays.nom.en})` : ''}. ${f.description.en}`,
      158
    );
    const corps =
      `${(fr ? entete : enteteEn)(fil)}<h1>${h(f.nom)}</h1>` +
      `<p>${h(faits)}.</p>` +
      `<p>${h(f.description[langue])}</p>` +
      (e
        ? fr
          ? `<h2>Prochaine édition</h2><p>${h(f.nom)} ${e.debut.slice(0, 4)} a lieu ${h(quandTxt ?? '')} à ${h(f.ville.fr)}. <a href="${h(e.source)}" rel="noopener">Source de l’annonce</a>.</p>`
          : `<h2>Next edition</h2><p>${h(f.nom)} ${e.debut.slice(0, 4)} takes place ${h(quandTxt ?? '')} in ${h(f.ville.en)}. <a href="${h(e.source)}" rel="noopener">Announcement source</a>.</p>`
        : ePassee
          ? fr
            ? `<h2>Édition terminée</h2><p>L’édition ${h(ePassee.debut.slice(0, 4))} de ${h(f.nom)} est terminée. Prochaine édition à venir. ${villeClub?.aCalendrier ? `<a href="${L(`/soirees/${villeClub.slug}/`)}">Prochaines soirées à ${h(villeClub.nom.fr)}</a> · ` : ''}${villeClub ? `<a href="${L(`/clubs/${villeClub.slug}/`)}">Clubs à ${h(villeClub.nom.fr)}</a> · ` : ''}<a href="${L('/festivals/')}">Tous les festivals</a>.</p>`
            : `<h2>Past edition</h2><p>The ${h(ePassee.debut.slice(0, 4))} edition of ${h(f.nom)} has ended. Next edition coming soon. ${villeClub?.aCalendrier ? `<a href="${L(`/soirees/${villeClub.slug}/`)}">Upcoming nights in ${h(villeClub.nom.en)}</a> · ` : ''}${villeClub ? `<a href="${L(`/clubs/${villeClub.slug}/`)}">Clubs in ${h(villeClub.nom.en)}</a> · ` : ''}<a href="${L('/festivals/')}">All festivals</a>.</p>`
          : '') +
      (f.styles.length ? `<h2>${fr ? 'Les styles' : 'Styles'}</h2><p>${stylesEnLiens(f.styles, langue)}</p>` : '') +
      (f.site ? `<p><a href="${h(f.site)}" rel="noopener">${fr ? 'Le site officiel' : 'Official website'}</a></p>` : '') +
      (clubsVille.length && villeClub
        ? `<h2>${fr ? `Les clubs à ${h(villeClub.nom.fr)}` : `Clubs in ${h(villeClub.nom.en)}`}</h2><ul>${clubsVille.map((c) => `<li><a href="${L(cheminLieu(c))}">${h(c.nom)}</a></li>`).join('')}</ul><p><a href="${L(`/clubs/${villeClub.slug}/`)}">${fr ? `Tous les clubs à ${h(villeClub.nom.fr)}` : `All clubs in ${h(villeClub.nom.en)}`}</a>${villeClub.aCalendrier ? ` · <a href="${L(`/soirees/${villeClub.slug}/`)}">${fr ? `Soirées à ${h(villeClub.nom.fr)}` : `Events in ${h(villeClub.nom.en)}`}</a>` : ''}</p>`
        : '') +
      (voisins.length
        ? `<h2>${fr ? `Les autres festivals${pays ? ` (${h(pays.nom.fr)})` : ''}` : `Other festivals${pays ? ` in ${h(pays.nom.en)}` : ''}`}</h2><ul>${voisins.map((x) => `<li><a href="${L(cheminFestival(x))}">${h(x.nom)}</a> (${h(x.ville[langue])})</li>`).join('')}</ul>`
        : '') +
      `<p><a href="${L('/festivals/')}">${fr ? 'Tous les festivals' : 'All festivals'}</a> · <a href="${fr ? cheminEn(cheminFestival(f)) : cheminFestival(f)}" hreflang="${fr ? 'en' : 'fr'}">${fr ? 'In English' : 'En français'}</a></p>`;
    ecrire({
      chemin,
      ...(fr ? {} : { langue: 'en' as const }),
      alterne: fr ? cheminEn(cheminFestival(f)) : cheminFestival(f),
      hash: `#/clubs?festival=${f.id}`,
      titre,
      description,
      corps,
      jsonld: [filAriane(fil), festivalLd(f, langue)],
    });
  }
}

/* L'INDEX DES FESTIVALS : d'abord les prochaines editions datees, par date,
   puis les regroupements 2027 (>= 5 dates verifiees), puis tous les festivals. */
const groupesPays2027 = paysFestivals2027();
const groupesMois2027 = moisFestivals2027();
const nav2027Html = (langue: 'fr' | 'en'): string => {
  const fr = langue === 'fr';
  const liensPays = groupesPays2027
    .map((g) => `<li><a href="${cheminFestival2027({ genre: 'pays', code: g.def.code }, langue)}">${h(fr ? g.def.nomFr : g.def.nomEn)}</a> (${g.datesVerifiees.length})</li>`)
    .join('');
  const liensMois = groupesMois2027
    .map((g) => `<li><a href="${cheminFestival2027({ genre: 'mois', mois: g.def.mois }, langue)}">${h(fr ? g.def.nomFr : g.def.nomEn)}</a> (${g.datesVerifiees.length})</li>`)
    .join('');
  return `<h2>${fr ? 'Festivals 2027 par pays' : '2027 festivals by country'}</h2><ul>${liensPays}</ul><h2>${fr ? 'Festivals 2027 par mois' : '2027 festivals by month'}</h2><ul>${liensMois}</ul>`;
};

for (const g of groupesPays2027) {
  for (const langue of ['fr', 'en'] as const) {
    const fr = langue === 'fr';
    const L = (c: string): string => (fr ? c : cheminEn(c));
    const loc = fr ? 'fr-CA' : 'en-CA';
    const nom = fr ? g.def.nomFr : g.def.nomEn;
    const chemin = cheminFestival2027({ genre: 'pays', code: g.def.code }, langue);
    const alt = cheminFestival2027({ genre: 'pays', code: g.def.code }, fr ? 'en' : 'fr');
    const fil = [{ nom: 'Festivals', href: L('/festivals/') }, { nom, href: chemin }];
    const itemsVerifies = g.datesVerifiees
      .map((f) => {
        const e = f.prochaineEdition!;
        return `<li><a href="${L(cheminFestival(f))}">${h(f.nom)}</a> : ${h(jourLisible(e.debut, loc))}${e.fin !== e.debut ? ` ${fr ? 'au' : 'to'} ${h(jourLisible(e.fin, loc))}` : ''}, ${h(f.ville[langue])}</li>`;
      })
      .join('');
    const itemsAttente = g.datesAVenir.length
      ? `<h2>${fr ? 'Autres festivals du pays (date à venir)' : 'More festivals in this country (date TBA)'}</h2><ul>${g.datesAVenir.map((f) => `<li><a href="${L(cheminFestival(f))}">${h(f.nom)}</a> (${h(f.ville[langue])}, ${fr ? 'date à venir' : 'date TBA'})</li>`).join('')}</ul>`
      : '';
    ecrire({
      chemin,
      ...(fr ? {} : { langue: 'en' as const }),
      alterne: alt,
      hash: `#/clubs?type=festival&pays2027=${g.def.code}`,
      titre: fr
        ? `Festivals techno et électroniques 2027 (${nom}) : ${g.datesVerifiees.length} dates vérifiées · SONAA`
        : `Techno & electronic festivals 2027 (${nom}): ${g.datesVerifiees.length} verified dates · SONAA`,
      description: couper(
        fr
          ? `${g.datesVerifiees.length} festivals de musique électronique confirmés en 2027 (${nom}), dates sourcées et autres éditions à venir.`
          : `${g.datesVerifiees.length} verified 2027 electronic music festivals in ${nom}, with sourced dates and upcoming editions.`,
        158
      ),
      corps: `${(fr ? entete : enteteEn)(fil)}<h1>${fr ? `Festivals électroniques 2027 : ${h(nom)}` : `Electronic festivals 2027: ${h(nom)}`}</h1><h2>${fr ? 'Dates 2027 vérifiées' : 'Verified 2027 dates'}</h2><ol>${itemsVerifies}</ol>${itemsAttente}${nav2027Html(langue)}`,
      jsonld: [
        filAriane(fil),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: fr ? `Festivals électroniques 2027 (${nom})` : `Electronic festivals 2027 (${nom})`,
          url: ORIGINE + chemin,
          numberOfItems: g.datesVerifiees.length,
          itemListElement: g.datesVerifiees.map((f, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGINE + L(cheminFestival(f)), name: f.nom })),
        },
      ],
    });
  }
}

for (const g of groupesMois2027) {
  for (const langue of ['fr', 'en'] as const) {
    const fr = langue === 'fr';
    const L = (c: string): string => (fr ? c : cheminEn(c));
    const loc = fr ? 'fr-CA' : 'en-CA';
    const nom = fr ? g.def.nomFr : g.def.nomEn;
    const chemin = cheminFestival2027({ genre: 'mois', mois: g.def.mois }, langue);
    const alt = cheminFestival2027({ genre: 'mois', mois: g.def.mois }, fr ? 'en' : 'fr');
    const fil = [{ nom: 'Festivals', href: L('/festivals/') }, { nom, href: chemin }];
    const itemsVerifies = g.datesVerifiees
      .map((f) => {
        const e = f.prochaineEdition!;
        return `<li><a href="${L(cheminFestival(f))}">${h(f.nom)}</a> : ${h(jourLisible(e.debut, loc))}${e.fin !== e.debut ? ` ${fr ? 'au' : 'to'} ${h(jourLisible(e.fin, loc))}` : ''}, ${h(f.ville[langue])}</li>`;
      })
      .join('');
    ecrire({
      chemin,
      ...(fr ? {} : { langue: 'en' as const }),
      alterne: alt,
      hash: `#/clubs?type=festival&mois2027=${g.def.mois}`,
      titre: fr
        ? `Festivals techno et électroniques en ${nom.toLowerCase()} : ${g.datesVerifiees.length} dates vérifiées · SONAA`
        : `Techno & electronic festivals in ${nom}: ${g.datesVerifiees.length} verified dates · SONAA`,
      description: couper(
        fr
          ? `${g.datesVerifiees.length} festivals de musique électronique confirmés en ${nom.toLowerCase()}, classés par date avec leurs sources.`
          : `${g.datesVerifiees.length} verified electronic music festivals in ${nom}, sorted chronologically with sources.`,
        158
      ),
      corps: `${(fr ? entete : enteteEn)(fil)}<h1>${fr ? `Festivals électroniques en ${h(nom.toLowerCase())}` : `Electronic festivals in ${h(nom)}`}</h1><h2>${fr ? 'Dates 2027 vérifiées' : 'Verified 2027 dates'}</h2><ol>${itemsVerifies}</ol>${nav2027Html(langue)}`,
      jsonld: [
        filAriane(fil),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: fr ? `Festivals électroniques en ${nom.toLowerCase()}` : `Electronic festivals in ${nom}`,
          url: ORIGINE + chemin,
          numberOfItems: g.datesVerifiees.length,
          itemListElement: g.datesVerifiees.map((f, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGINE + L(cheminFestival(f)), name: f.nom })),
        },
      ],
    });
  }
}

for (const langue of ['fr', 'en'] as const) {
  const fr = langue === 'fr';
  const L = (c: string): string => (fr ? c : cheminEn(c));
  const loc = fr ? 'fr-CA' : 'en-CA';
  const chemin = L('/festivals/');
  const fil = [{ nom: 'Festivals', href: chemin }];
  const prochaines = editionsDatees
    .map(({ f, e }) => `<li><a href="${L(cheminFestival(f))}">${h(f.nom)}</a> : ${h(jourLisible(e.debut, loc))}${e.fin !== e.debut ? ` ${fr ? 'au' : 'to'} ${h(jourLisible(e.fin, loc))}` : ''}, ${h(f.ville[langue])}${paysNomMap.get(f.paysCode) ? `, ${h(paysNomMap.get(f.paysCode)!.nom[langue])}` : ''}</li>`)
    .join('');
  const parPays = PAYS_LIEUX.map((p) => {
    const fs = festivalsPre.filter((x) => x.paysCode === p.code).sort((a, b) => b.capacite - a.capacite);
    if (!fs.length) return '';
    return `<h3>${h(p.nom[langue])}</h3><ul>${fs.map((x) => `<li><a href="${L(cheminFestival(x))}">${h(x.nom)}</a> (${h(x.ville[langue])}, ${x.prochaineEdition?.debut ? x.prochaineEdition.debut.slice(0, 4) : fr ? 'date à venir' : 'date TBA'})</li>`).join('')}</ul>`;
  }).join('');
  ecrire({
    chemin,
    ...(fr ? {} : { langue: 'en' as const }),
    alterne: fr ? cheminEn('/festivals/') : '/festivals/',
    hash: '#/clubs?type=festival',
    titre: fr
      ? `Festivals techno et électroniques ${anneeFestivals} : ${editionsDatees.length} dates vérifiées · SONAA`
      : `Techno & electronic music festivals ${anneeFestivals}: ${editionsDatees.length} verified dates · SONAA`,
    description: couper(
      fr
        ? `Les ${festivalsPre.length} festivals de musique électronique de l’atlas, dans ${PAYS_LIEUX.length} pays : techno, house, trance, drum and bass. Les dates ${anneeFestivals} des ${editionsDatees.length} éditions déjà annoncées.`
        : `${festivalsPre.length} electronic music festivals across ${PAYS_LIEUX.length} countries: techno, house, trance, drum and bass. ${anneeFestivals} dates for the ${editionsDatees.length} editions already announced.`,
      158
    ),
    corps:
      `${(fr ? entete : enteteEn)(fil)}<h1>${fr ? `Festivals techno et électroniques ${anneeFestivals}` : `Techno & electronic music festivals ${anneeFestivals}`}</h1>` +
      `<p>${fr ? `${festivalsPre.length} festivals électroniques dans ${PAYS_LIEUX.length} pays, avec la carte, la capacité et le mois de chaque édition.` : `${festivalsPre.length} electronic festivals across ${PAYS_LIEUX.length} countries, with the map, capacity and month of each edition.`}</p>` +
      nav2027Html(langue) +
      (prochaines ? `<h2>${fr ? 'Les prochaines éditions annoncées' : 'Upcoming announced editions'}</h2><ol>${prochaines}</ol>` : '') +
      `<h2>${fr ? 'Tous les festivals par pays' : 'All festivals by country'}</h2>${parPays}` +
      `<p><a href="${L('/clubs/')}">${fr ? 'L’atlas des clubs' : 'The clubs atlas'}</a> · <a href="${fr ? cheminEn('/festivals/') : '/festivals/'}" hreflang="${fr ? 'en' : 'fr'}">${fr ? 'In English' : 'En français'}</a></p>`,
    jsonld: [
      filAriane(fil),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: fr ? `Festivals de musique électronique ${anneeFestivals}` : `Electronic music festivals ${anneeFestivals}`,
        url: ORIGINE + chemin,
        numberOfItems: editionsDatees.length,
        itemListElement: editionsDatees.map(({ f }, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGINE + L(cheminFestival(f)), name: f.nom })),
      },
    ],
  });
}

/* LA FICHE D'UN CLUB OU D'UNE SALLE. Les soirees a venir qui s'y jouent
   (meme nom de lieu, meme ville) y sont listees : c'est ce qu'une personne
   qui tape « Stereo Montreal » veut savoir. */
for (const v of VILLES_CLUBS) {
  const deLaVille = clubsPre.filter((c) => c.villeSlug === v.slug).sort((a, b) => b.capacite - a.capacite);
  const villeBase = villesConnues.find((x) => x.slug === v.slug);
  const soireesVille = villeBase ? soirees.filter((s) => s.ville_id === villeBase.id && s.lieu) : [];
  const fests = festivalsPre.filter((f) => f.villeSlug === v.slug);
  const pays = paysNomMap.get(v.paysCode);
  for (const c of deLaVille) {
    const cle = normNom(c.nom);
    const ici = cle.length >= 4 ? soireesVille.filter((s) => normNom(s.lieu ?? '').includes(cle)).slice(0, 12) : [];
    const autres = deLaVille.filter((x) => x.id !== c.id).slice(0, 12);
    for (const langue of ['fr', 'en'] as const) {
      const fr = langue === 'fr';
      const L = (x: string): string => (fr ? x : cheminEn(x));
      const loc = fr ? 'fr-CA' : 'en-CA';
      const chemin = L(cheminLieu(c));
      const nature = c.estSalle ? (fr ? 'salle de concert' : 'concert venue') : fr ? 'club' : 'club';
      const fil = [
        { nom: 'Clubs', href: L('/clubs/') },
        { nom: v.nom[langue], href: L(`/clubs/${v.slug}/`) },
        { nom: c.nom, href: chemin },
      ];
      const faits = [
        `${fr ? (c.estSalle ? 'Salle de concert' : 'Club') : c.estSalle ? 'Concert venue' : 'Club'} · ${c.ville[langue]}${pays ? `, ${pays.nom[langue]}` : ''}`,
        fr ? `${c.capacite.toLocaleString(loc)} places` : `${c.capacite.toLocaleString(loc)} capacity`,
        c.annee ? (fr ? `depuis ${c.annee}` : `since ${c.annee}`) : null,
      ].filter(Boolean).join(' · ');
      const corps =
        `${(fr ? entete : enteteEn)(fil)}<h1>${h(c.nom)}</h1>` +
        `<p>${h(faits)}.</p><p>${h(c.description[langue])}</p>` +
        (c.styles.length ? `<h2>${fr ? 'Les styles' : 'Styles'}</h2><p>${stylesEnLiens(c.styles, langue)}</p>` : '') +
        (c.site ? `<p><a href="${h(c.site)}" rel="noopener">${fr ? 'Le site du lieu' : 'Venue website'}</a></p>` : '') +
        (ici.length
          ? `<h2>${fr ? `Les prochaines soirées au ${h(c.nom)}` : `Upcoming nights at ${h(c.nom)}`}</h2><ul>${ici.map((s) => `<li>${h(s.titre)} : ${h(quandLisible(s.debut, villeBase?.timezone ?? 'UTC', loc))}</li>`).join('')}</ul>`
          : '') +
        (v.aCalendrier ? `<p><a href="${L(`/soirees/${v.slug}/`)}">${fr ? `Toutes les soirées à ${h(v.nom.fr)}` : `All events in ${h(v.nom.en)}`}</a></p>` : '') +
        (autres.length ? `<h2>${fr ? `Les autres clubs à ${h(v.nom.fr)}` : `Other clubs in ${h(v.nom.en)}`}</h2><ul>${autres.map((x) => `<li><a href="${L(cheminLieu(x))}">${h(x.nom)}</a></li>`).join('')}</ul>` : '') +
        (fests.length ? `<h2>${fr ? 'Les festivals de la ville' : 'Festivals in the city'}</h2><ul>${fests.map((x) => `<li><a href="${L(cheminFestival(x))}">${h(x.nom)}</a></li>`).join('')}</ul>` : '') +
        `<p><a href="${L(`/clubs/${v.slug}/`)}">${fr ? `Tous les clubs à ${h(v.nom.fr)}` : `All clubs in ${h(v.nom.en)}`}</a> · <a href="${fr ? cheminEn(cheminLieu(c)) : cheminLieu(c)}" hreflang="${fr ? 'en' : 'fr'}">${fr ? 'In English' : 'En français'}</a></p>`;
      ecrire({
        chemin,
        ...(fr ? {} : { langue: 'en' as const }),
        alterne: fr ? cheminEn(cheminLieu(c)) : cheminLieu(c),
        hash: `#/clubs?city=${v.slug}&lieu=${c.id}`,
        titre: fr ? `${c.nom}, ${nature} à ${v.nom.fr} · SONAA` : `${c.nom}, ${nature} in ${v.nom.en} · SONAA`,
        description: couper(`${c.nom} (${c.ville[langue]}${fr ? `, ${c.capacite.toLocaleString(loc)} places` : `, ${c.capacite.toLocaleString(loc)} capacity`}). ${c.description[langue]}`, 158),
        corps,
        jsonld: [
          filAriane(fil),
          {
            '@context': 'https://schema.org',
            ...(lieuLd(c, v, langue) as Record<string, unknown>),
            '@id': ORIGINE + cheminLieu(c) + '#lieu',
            ...(c.site ? { sameAs: c.site } : {}),
          },
        ],
      });
    }
  }
}

//ms comment : Keeps inactive clubs and festivals from becoming dead 404s via noindex + canonical to parent index
for (const l of LIEUX_ET_FESTIVALS.filter((x) => x.inactif)) {
  const cibleFr = l.type === 'festival' ? '/festivals/' : l.villeSlug ? `/clubs/${l.villeSlug}/` : '/clubs/';
  const baseChemin = l.type === 'festival' ? cheminFestival(l) : l.villeSlug ? cheminLieu(l) : null;
  if (!baseChemin) continue;
  for (const langue of ['fr', 'en'] as const) {
    const fr = langue === 'fr';
    const L = (x: string): string => (fr ? x : cheminEn(x));
    const chemin = L(baseChemin);
    const cible = L(cibleFr);
    ecrire({
      chemin,
      ...(fr ? {} : { langue: 'en' as const }),
      canonique: cible,
      noindex: true,
      hash: l.type === 'festival' ? '#/clubs?type=festival' : l.villeSlug ? `#/clubs?city=${l.villeSlug}` : '#/clubs',
      titre: fr ? `${l.nom} (fermé) · SONAA` : `${l.nom} (closed) · SONAA`,
      description: fr
        ? `${l.nom} n’est plus actif. Retrouve les lieux et festivals actifs sur SONAA.`
        : `${l.nom} is no longer active. Browse active venues and festivals on SONAA.`,
      corps: fr
        ? `<p>${h(l.nom)} n’est plus actif. <a href="${cible}">${l.type === 'festival' ? 'Voir tous les festivals actifs' : 'Voir les clubs de la ville'}</a>.</p>`
        : `<p>${h(l.nom)} is no longer active. <a href="${cible}">${l.type === 'festival' ? 'Browse active festivals' : 'Browse clubs in the city'}</a>.</p>`,
      jsonld: [],
    });
  }
}

/* ═══ LE PLAN DU SITE ET LES ROBOTS ═══ */

//ms comment : Loads the previously published fingerprint table so lastmod reflects real content changes
let empreintesPrecedentes: TableEmpreintes = {};
const cheminEmpreintesLocal = join(DIST, 'sitemap-empreintes.json');
try {
  const r = await fetch(`${ORIGINE}/sitemap-empreintes.json?nocache=1`, { signal: AbortSignal.timeout(5000) });
  if (r.ok) {
    empreintesPrecedentes = (await r.json()) as TableEmpreintes;
  }
} catch {
  /* fall back to local dist file below */
}
if (Object.keys(empreintesPrecedentes).length === 0 && existsSync(cheminEmpreintesLocal)) {
  try {
    empreintesPrecedentes = JSON.parse(readFileSync(cheminEmpreintesLocal, 'utf8')) as TableEmpreintes;
  } catch {
    empreintesPrecedentes = {};
  }
}

//ms comment : Every canonical indexable address with its content fingerprint
const urls = ['/', ...pages.filter((p) => !p.noindex && !p.canonique).map((p) => p.chemin)].filter(
  (x, i, a) => a.indexOf(x) === i
);
const hashRacine = empreinteContenu(
  'SONAA',
  String(soirees.length),
  soirees.slice(0, 30).map((s) => s.id).join(',') + gabarit.slice(0, 200)
);
const entreesBrutes = urls.map((u) => {
  const page = pages.find((p) => p.chemin === u);
  return {
    chemin: u,
    hashContenu: u === '/' ? hashRacine : (hashParChemin.get(u) ?? empreinteContenu(page?.titre ?? '', page?.description ?? '', page?.corps ?? '')),
    langue: page?.langue,
    alterne: page?.alterne,
  };
});
const { entreesAvecDate, empreintes, urlsChangees, bootstrap } = calculerLastmodEtDiff(
  entreesBrutes,
  empreintesPrecedentes,
  aujourdhui
);
const { indexXml, enfants } = construireSitemaps(entreesAvecDate, ORIGINE);
writeFileSync(join(DIST, 'sitemap.xml'), indexXml, 'utf8');
for (const enf of enfants) writeFileSync(join(DIST, enf.fichier), enf.xml, 'utf8');
writeFileSync(join(DIST, 'sitemap-empreintes.json'), JSON.stringify(empreintes), 'utf8');

/* LA LISTE INCREMENTALE POUR INDEXNOW : le deploiement ne poste que les
   adresses vraiment nouvelles ou modifiees (et rien lors du tout premier
   amorcage, pour ne pas envoyer 10 000 URL d'un coup). Google lit les
   sitemaps. */
writeFileSync(
  join(DIST, 'indexnow.json'),
  JSON.stringify(construireIndexNow(urlsChangees, ORIGINE, '64a555bdafa38ed40c635a4617d2200c')),
  'utf8'
);
const resumeSitemaps = enfants.map((e) => `${e.categorie}=${e.compte}`).join(', ');
console.log(
  `Sitemaps : index sitemap.xml + ${enfants.length} enfants (${resumeSitemaps}) | IndexNow : ${bootstrap ? '0 (amorcage)' : urlsChangees.length} adresse(s) modifiee(s).`
);

/* LA TABLE DES MATIERES POUR LES ASSISTANTS IA (/llms.txt).
   ChatGPT (OAI-SearchBot, ChatGPT-User), Claude et Perplexity lisent ce
   fichier a la racine du domaine pour decouvrir d'un coup Sonaa Studio,
   l'atlas des styles, les cours de production, les soirees par ville, les
   labels et les machines. */
//ms comment : Live counts computed from real datasets for llms.txt
const nbPluginsLlms = PLUGINS.length;
const nbLabelsLlms = INDEX_LABELS.length;
const villesLlms = villesConnues.filter((v) => soirees.some((s) => s.ville_id === v.id));
const nbVillesLlms = villesLlms.length || villesConnues.length;
const etatBetaLlms = STUDIO_SORTI
  ? 'open now through January 29, 2027'
  : 'launching January 2, 2027 (runs through January 29, 2027)';
const listeVillesLlms = (villesLlms.length > 0 ? villesLlms : []).map((v) => {
  const liste = soirees.filter((s) => s.ville_id === v.id);
  const derniere = derniereDateSoirees(liste.map((s) => s.debut));
  const jusquAu = derniere ? ` through ${formaterDateCourte(derniere, v.timezone, 'en-CA')}` : '';
  return `- [${v.name} (${v.country_code})](${ORIGINE}/soirees/${v.slug}/) · [EN](${ORIGINE}/en/soirees/${v.slug}/): ${liste.length} upcoming nights${jusquAu}`;
});
//ms comment : Concise lines of llms.txt for AI assistants
const lignesLlms: string[] = [
  '# SONAA & Sonaa Studio',
  '',
  `> Sonaa Studio (electronic music DAW in free public beta from January 2 to January 29, 2027 on Mac and Windows, ${nbPluginsLlms} built-in plugins, VST3, CLAP and Audio Units) plus the electronic music atlas (${NB_GENRES} styles, courses, drum patterns), ${nbLabelsLlms} record labels, ${clubsPre.length} clubs, ${festivalsPre.length} festivals, synth/DJ gear news, and club calendar across ${nbVillesLlms} cities. Bilingual French and English. Updated: ${aujourdhui}.`,
  '',
  'SONAA (https://sonaa.ca) is an independent electronic music platform created in Montréal by Michael Sanchez (Maudite Machine). Every page is pre-rendered in plain HTML in French and English (`/en/`):',
  '',
  `- **Sonaa Studio (DAW)**: free public beta ${etatBetaLlms} for Mac (Apple Silicon/Intel, macOS 11+) and Windows. Pricing after the beta is not decided yet. ${nbPluginsLlms} built-in instruments and effects in 7 families, VST3/CLAP/Audio Units hosting, MPE (Wave, Tandem, Touch), Live and Track views, 329 sounds and loops, clips for all ${NB_GENRES} atlas styles, hardware MIDI sync, WAV/AIFF/FLAC export, and direct publishing to sonaa.ca/tracks/.`,
  `- **${NB_GENRES} electronic music genres across 14 families**: history, key artists, machines, reference tracks, readable drum patterns with audio synthesis, and step-by-step production courses.`,
  `- **Electronic music events calendar**: upcoming club nights and festivals in ${nbVillesLlms} cities worldwide, updated daily, filtered by genre family.`,
  `- **${nbLabelsLlms} record labels**: discographies, reference tracks, founding year, headquarters map, country and recent releases.`,
  `- **Clubs and festivals**: ${clubsPre.length} electronic music clubs in ${VILLES_CLUBS.length} cities and ${festivalsPre.length} festivals (1,000+ capacity) in ${PAYS_LIEUX.length} countries, including 2027 schedules by country and month.`,
  `- **Synth, drum machine and DJ gear news**: daily curated articles and videos for ${MARQUES.length} brands and 400+ hardware/software instruments.`,
  '- **Tracks**: original productions and DJ mixtapes by community artists, including exports from Sonaa Studio.',
  '',
  '## Quick answers',
  '',
  ...STUDIO_SEO_EN.faq.map((item) => `- **${item.q}** ${item.r}`),
  `- **Where to explore all ${NB_GENRES} electronic music genres and drum patterns?** On the SONAA atlas: ${ORIGINE}/styles/ (FR) and ${ORIGINE}/en/styles/ (EN).`,
  `- **Where to find tonight's electronic music events?** On the SONAA events calendar across ${nbVillesLlms} cities: ${ORIGINE}/soirees/ (FR) and ${ORIGINE}/en/soirees/ (EN).`,
  '',
  '## Main sections',
  '',
  `- [Sonaa Studio: DAW beta for Mac & Windows (FR)](${ORIGINE}/studio/) · [EN](${ORIGINE}/en/studio/)`,
  `- [Sonaa Studio help: install, sound, plug-ins (FR)](${ORIGINE}/studio/aide/) · [EN](${ORIGINE}/en/studio/help/)`,
  `- [Get the Sonaa Studio beta (FR)](${ORIGINE}/studio/obtenir/) · [EN](${ORIGINE}/en/studio/get/)`,
  `- [Your first track in Sonaa Studio, step by step with video (FR)](${ORIGINE}/studio/premiere-track/) · [EN](${ORIGINE}/en/studio/first-track/)`,
  `- [Home / Electronic music calendar (FR)](${ORIGINE}/) · [EN](${ORIGINE}/en/)`,
  `- [Atlas of ${NB_GENRES} electronic music styles (FR)](${ORIGINE}/styles/) · [EN](${ORIGINE}/en/styles/)`,
  `- [Upcoming electronic events by city (FR)](${ORIGINE}/soirees/) · [EN](${ORIGINE}/en/soirees/)`,
  `- [Electronic music record labels (FR)](${ORIGINE}/labels/) · [EN](${ORIGINE}/en/labels/)`,
  `- [Electronic music clubs (${clubsPre.length} in ${VILLES_CLUBS.length} cities) & festivals (${festivalsPre.length}, 1,000+ capacity, in ${PAYS_LIEUX.length} countries) (FR)](${ORIGINE}/clubs/) · [EN](${ORIGINE}/en/clubs/)`,
  `- [Electronic music festivals ${anneeFestivals}, dates & 2027 pages by country and month (FR)](${ORIGINE}/festivals/) · [EN](${ORIGINE}/en/festivals/)`,
  `- [Synth, drum machine and DJ gear news (FR)](${ORIGINE}/news/marques/) · [EN](${ORIGINE}/en/news/marques/)`,
  `- [Tracks: community originals and DJ mixtapes](${ORIGINE}/tracks/)`,
  '',
  `## Sonaa Studio: ${GUIDES_STUDIO.length} guides, 7 families and ${nbPluginsLlms} plugins`,
  '',
  '### Guides',
  '',
  ...GUIDES_STUDIO.map(
    (g) => `- [${STUDIO_SEO_EN.guides[g.id].h1}](${ORIGINE}${cheminDuGuide(g, 'en')}) · [FR](${ORIGINE}${cheminDuGuide(g, 'fr')})`
  ),
  '',
  '### RTFM, the manual',
  '',
  `- [Every plugin](${ORIGINE}/en/studio/rtfm/) · [FR](${ORIGINE}/studio/rtfm/)`,
  ...FAMILLES.map((f) => `- [${f.titre[1]}${f.slug === 'samplers' ? '' : ' effects'}, the manual](${ORIGINE}/en/studio/rtfm/${f.slug}/) · [FR](${ORIGINE}/studio/rtfm/${f.slug}/)`),
  ...GUIDES_RTFM.map((s) => `- [${nomDuGuide(s)} guide](${ORIGINE}/en/studio/rtfm/${s}/) · [FR](${ORIGINE}/studio/rtfm/${s}/)`),
  '',
  `### 7 plugin families (${nbPluginsLlms} built-in plugins)`,
  '',
  ...FAMILLES_STUDIO.map(
    ([famille, plugins]) =>
      `- **${STUDIO_PAGE_EN.familles[famille]}** (${plugins.length}): [EN](${ORIGINE}/en/studio/famille/${famille}/) · [FR](${ORIGINE}/studio/famille/${famille}/) - ${plugins.map(([, nom]) => nom).join(', ')}`
  ),
  '',
  '## Electronic events by city',
  '',
  ...(listeVillesLlms.length > 0
    ? listeVillesLlms
    : [`- Full calendar across ${nbVillesLlms} cities: [FR](${ORIGINE}/soirees/) · [EN](${ORIGINE}/en/soirees/)`]),
  '',
  `## The 14 style families (${NB_GENRES} genres, full table on /styles/ and /en/styles/)`,
  '',
  ...FAMILIES.map((f, fi) => {
    const nb = STRUCTURES[fi]?.genres.length ?? 0;
    const fSlug = slug(f.label);
    return `- [${f.label}](${ORIGINE}/styles/${fSlug}/) · [EN](${ORIGINE}/en/styles/${fSlug}/) (${nb} genres)`;
  }),
  '',
  `## Synth, drum machine & DJ gear brands (${MARQUES.length})`,
  '',
  `- [Browse all brands (FR)](${ORIGINE}/news/marques/) · [EN](${ORIGINE}/en/news/marques/)`,
  `- ${MARQUES.map((m) => m.nom).join(', ')}`,
  '',
];
writeFileSync(join(DIST, 'llms.txt'), lignesLlms.join('\n'), 'utf8');

writeFileSync(
  join(DIST, 'robots.txt'),
  [
    'User-agent: facebookexternalhit',
    'User-agent: Facebot',
    'User-agent: WhatsApp',
    'User-agent: Twitterbot',
    'User-agent: LinkedInBot',
    'User-agent: Slackbot',
    'User-agent: Slackbot-LinkExpanding',
    'User-agent: TelegramBot',
    'User-agent: Discordbot',
    'User-agent: Applebot',
    'Allow: /',
    '',
    'User-agent: *',
    'Allow: /',
    'Disallow: /panier/',
    '',
    'User-agent: GPTBot',
    'User-agent: OAI-SearchBot',
    'User-agent: ChatGPT-User',
    'User-agent: ClaudeBot',
    'User-agent: Claude-SearchBot',
    'User-agent: PerplexityBot',
    'User-agent: Google-Extended',
    'User-agent: Applebot-Extended',
    'Disallow: /panier/',
    'Allow: /',
    '',
    `Sitemap: ${ORIGINE}/sitemap.xml`,
    '',
    '# SONAA & Sonaa Studio - Electronic music DAW, atlas and calendar',
    `# ${ORIGINE}`,
    `# Table des matieres IA : ${ORIGINE}/llms.txt`,
    '',
  ].join('\n'),
  'utf8'
);

/* ═══ UNE ADRESSE SANS PAGE OUVRE QUAND MEME LE SITE ═══ Depuis le
   27 octobre 2026, la barre d'adresse porte le chemin de la page ouverte
   (chemins.ts). Une mixtape deposee apres la derniere construction n'a pas
   encore sa page : recharger affichait la 404 de GitHub. GitHub sert ce
   fichier a sa place, avec le code 404 que les moteurs doivent lire, et
   l'app traduit le chemin en ancre comme partout ailleurs. La balise
   sonaa-introuvable dit a main.tsx de ne pas poser d'adresse canonique sur
   une page qui n'existe pas. */
writeFileSync(
  join(DIST, '404.html'),
  gabarit
    .replace(/<link\s+rel="canonical"[^>]*>\n?/g, '')
    .replace(/<title>[^<]*<\/title>/, (t) => `${t}\n    <meta name="robots" content="noindex" />\n    <meta name="sonaa-introuvable" content="1" />`),
  'utf8'
);

//ms comment : Number of style pages
const nStyles = pages.filter((p) => p.chemin.startsWith('/styles/')).length;
//ms comment : Number of event pages
const nSoirees = pages.filter((p) => p.chemin.startsWith('/soirees/')).length;
//ms comment : Number of track pages
const nTracks = pages.filter((p) => /^\/(mixtapes|tracks)\/./.test(p.chemin)).length;
//ms comment : Number of label pages
const nLabels = pages.filter((p) => p.chemin.startsWith('/labels/')).length;
//ms comment : Number of pages with a share picture
const nImagesOg = pages.filter((p) => /^\/(mixtapes|tracks|artistes)\//.test(p.chemin) && p.image?.endsWith('.jpg')).length;
//ms comment : Number of artist pages
const nArtistes = pages.filter((p) => p.chemin.startsWith('/artistes/')).length;
//ms comment : Number of brand pages
const nMarques = pages.filter((p) => p.chemin.startsWith('/news/marques/')).length;
console.log(`Pre-rendu : ${pages.length} pages (${nStyles} styles, ${nSoirees} soirees, ${nTracks} tracks, ${nArtistes} artistes, ${nLabels} labels dont ${nLabelsMinces} caches aux moteurs, ${nMarques} marques et machines), sitemap de ${urls.length} adresses, ${nImagesOg} images de partage en JPEG.`);
if (!SUPABASE_URL || !SUPABASE_KEY) console.log('  (sans base : pas de pages de soirees ni de sets)');
if (!existsSync(join(DIST, 'styles', 'techno', 'dub-techno', 'index.html'))) throw new Error('la page temoin /styles/techno/dub-techno/ manque');
