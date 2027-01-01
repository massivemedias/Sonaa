/* REGISTRE LEGER DES PAGES SEO DE SONAA STUDIO (ADR-146).
 *
 * Ce module n'importe ni le corpus ni captures.json : il peut donc etre
 * appele par src/lib/chemins.ts au demarrage de l'application sans alourdir
 * le bundle d'entree, tout en restant la source unique partagee entre
 * l'application React et scripts/prerender.ts. */

import type { FamilleStudio, SlugPlugin } from './plugins.ts';

//ms comment : Identifiers of the guides
export type GuideStudioId =
  | 'daw-gratuit'
  | 'logiciel-electro'
  | 'clips-arrangement'
  | 'plugins-integres'
  | 'vst3-clap-au'
  | 'boite-a-rythmes'
  | 'platines-dj'
  | 'synthes-mpe'
  | 'techno-house'
  | 'drum-and-bass'
  | 'daw-mac'
  | 'daw-windows'
  | 'comparatif-daw';

//ms comment : Background of a poster
export type FondAffiche = 'nuit' | 'sapin' | 'creme';

//ms comment : A guide
export interface GuideStudioDef {
  //ms comment : Unique identifier
  readonly id: GuideStudioId;
  //ms comment : Its name in the French address
  readonly slugFr: string;
  //ms comment : Its name in the English address
  readonly slugEn: string;
  //ms comment : Family of the style
  readonly famille: FamilleStudio;
  //ms comment : Plugins it talks about
  readonly plugins: readonly SlugPlugin[];
  //ms comment : Background of its poster
  readonly fond?: FondAffiche;
  //ms comment : Music styles
  readonly styles: readonly (readonly [string, string])[];
}

//ms comment : Every guide
export const GUIDES_STUDIO: readonly GuideStudioDef[] = [
  {
    id: 'daw-gratuit',
    slugFr: 'daw-gratuit-mac-windows',
    slugEn: 'free-daw-mac-windows',
    famille: 'synthes',
    plugins: ['tandem', 'drum-box', 'reverb'],
    fond: 'nuit',
    styles: [
      ['/styles/house/', 'House'],
      ['/styles/techno/', 'Techno'],
      ['/styles/ambient/', 'Ambient'],
      ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
      ['/styles/disco/', 'Disco'],
    ],
  },
  {
    id: 'logiciel-electro',
    slugFr: 'logiciel-musique-electronique',
    slugEn: 'electronic-music-production-software',
    famille: 'synthes',
    plugins: ['wave', 'bass', 'drum-box'],
    fond: 'sapin',
    styles: [
      ['/styles/electro/', 'Electro'],
      ['/styles/house/', 'House'],
      ['/styles/minimal/', 'Minimal'],
      ['/styles/techno/detroit-techno/', 'Detroit Techno'],
      ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
    ],
  },
  {
    id: 'clips-arrangement',
    slugFr: 'daw-clips-et-arrangement',
    slugEn: 'clip-launcher-daw',
    famille: 'outils',
    plugins: ['arp', 'drum-box', 'comp'],
    fond: 'creme',
    styles: [
      ['/styles/minimal/', 'Minimal'],
      ['/styles/house/deep-house/', 'Deep House'],
      ['/styles/techno/dub-techno/', 'Dub Techno'],
      ['/styles/minimal/tech-house/', 'Tech House'],
      ['/styles/ambient/', 'Ambient'],
    ],
  },
  {
    id: 'plugins-integres',
    /* L'ADRESSE GARDE SON 46 : elle est deja dans les moteurs de recherche. Le
       nombre du texte, lui, suit le logiciel (52 depuis le 31 decembre 2026). */
    slugFr: '46-plugins-synthes-effets-integres',
    slugEn: '46-built-in-synths-and-effects',
    famille: 'timbre',
    plugins: ['limbo', 'cargo', 'filter', 'reverb'],
    fond: 'nuit',
    styles: [
      ['/styles/ambient/', 'Ambient'],
      ['/styles/industrial/', 'Industrial'],
      ['/styles/downtempo/', 'Downtempo'],
      ['/styles/techno/dub-techno/', 'Dub Techno'],
      ['/styles/ambient/idm/', 'IDM'],
    ],
  },
  {
    id: 'vst3-clap-au',
    slugFr: 'daw-vst3-clap-audio-units',
    slugEn: 'vst3-clap-au-daw',
    famille: 'dynamique',
    plugins: ['tandem', 'comp', 'limiter'],
    fond: 'sapin',
    styles: [
      ['/styles/techno/', 'Techno'],
      ['/styles/trance/', 'Trance'],
      ['/styles/psy/', 'Psy'],
      ['/styles/house/', 'House'],
      ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
    ],
  },
  {
    id: 'boite-a-rythmes',
    slugFr: 'boite-a-rythmes-et-batteries',
    slugEn: 'drum-machine-and-drum-synth-daw',
    famille: 'batteries',
    plugins: ['drum-box', 'cargo', 'kick', 'snare'],
    fond: 'nuit',
    styles: [
      ['/styles/techno/', 'Techno'],
      ['/styles/electro/', 'Electro'],
      ['/styles/breaks/', 'Breaks'],
      ['/styles/house/chicago-house/', 'Chicago House'],
      ['/styles/breaks/jungle/', 'Jungle'],
    ],
  },
  {
    id: 'platines-dj',
    slugFr: 'platines-dj-dans-un-daw',
    slugEn: 'dj-decks-inside-daw',
    famille: 'platines',
    plugins: ['decks', 'editor', 'sampler'],
    fond: 'creme',
    styles: [
      ['/styles/disco/', 'Disco'],
      ['/styles/house/', 'House'],
      ['/styles/roots/', 'Roots'],
      ['/styles/house/deep-house/', 'Deep House'],
      ['/styles/disco/nu-disco/', 'Nu-Disco'],
    ],
  },
  {
    id: 'synthes-mpe',
    slugFr: 'synthes-mpe-et-modulaire',
    slugEn: 'mpe-synths-and-modular-daw',
    famille: 'synthes',
    plugins: ['wave', 'touch', 'patch', 'limbo'],
    fond: 'sapin',
    styles: [
      ['/styles/ambient/', 'Ambient'],
      ['/styles/psy/', 'Psy'],
      ['/styles/downtempo/', 'Downtempo'],
      ['/styles/ambient/idm/', 'IDM'],
      ['/styles/electro/synthwave/', 'Synthwave'],
    ],
  },
  {
    id: 'techno-house',
    slugFr: 'produire-techno-house',
    slugEn: 'daw-for-techno-and-house',
    famille: 'batteries',
    plugins: ['drum-box', 'bass', 'filter', 'disto'],
    fond: 'nuit',
    styles: [
      ['/styles/techno/', 'Techno'],
      ['/styles/house/', 'House'],
      ['/styles/house/acid-house/', 'Acid House'],
      ['/styles/techno/detroit-techno/', 'Detroit Techno'],
      ['/styles/minimal/tech-house/', 'Tech House'],
    ],
  },
  {
    id: 'drum-and-bass',
    slugFr: 'produire-drum-and-bass-bass-music',
    slugEn: 'daw-for-drum-and-bass',
    famille: 'dynamique',
    plugins: ['bass', 'sampler', 'punch', 'clipper'],
    fond: 'sapin',
    styles: [
      ['/styles/bass/', 'Bass'],
      ['/styles/breaks/', 'Breaks'],
      ['/styles/hardcore/', 'Hardcore'],
      ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
      ['/styles/bass/dubstep/', 'Dubstep'],
    ],
  },
  {
    id: 'daw-mac',
    slugFr: 'daw-mac-apple-silicon',
    slugEn: 'free-daw-for-mac',
    famille: 'synthes',
    plugins: ['tandem', 'drum-box', 'decks'],
    fond: 'creme',
    styles: [
      ['/styles/house/', 'House'],
      ['/styles/techno/', 'Techno'],
      ['/styles/disco/', 'Disco'],
      ['/styles/house/deep-house/', 'Deep House'],
      ['/styles/ambient/', 'Ambient'],
    ],
  },
  {
    id: 'daw-windows',
    slugFr: 'daw-windows-gratuit',
    slugEn: 'free-daw-for-windows',
    famille: 'synthes',
    plugins: ['wave', 'cargo', 'comp'],
    fond: 'nuit',
    styles: [
      ['/styles/trance/', 'Trance'],
      ['/styles/bass/', 'Bass'],
      ['/styles/hardcore/', 'Hardcore'],
      ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
      ['/styles/techno/hard-techno/', 'Hard Techno'],
    ],
  },
  {
    id: 'comparatif-daw',
    slugFr: 'comparatif-daw-gratuit',
    slugEn: 'best-free-daw-comparison',
    famille: 'synthes',
    plugins: ['tandem', 'drum-box', 'decks', 'zenith'],
    fond: 'creme',
    styles: [
      ['/styles/techno/', 'Techno'],
      ['/styles/house/', 'House'],
      ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
      ['/styles/ambient/', 'Ambient'],
      ['/styles/trance/', 'Trance'],
    ],
  },
];

//ms comment : Five flagship styles linked from Studio overview, help, order and manual pages
export const STYLES_STUDIO_ACCUEIL: readonly (readonly [string, string])[] = [
  ['/styles/techno/detroit-techno/', 'Detroit Techno'],
  ['/styles/house/deep-house/', 'Deep House'],
  ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
  ['/styles/ambient/ambient/', 'Ambient'],
  ['/styles/house/acid-house/', 'Acid House'],
];

//ms comment : Five curated styles linked from each Studio plugin family and plugin detail page
export const STYLES_PAR_FAMILLE_STUDIO: Readonly<Record<FamilleStudio, readonly (readonly [string, string])[]>> = {
  synthes: [
    ['/styles/techno/detroit-techno/', 'Detroit Techno'],
    ['/styles/house/acid-house/', 'Acid House'],
    ['/styles/ambient/ambient/', 'Ambient'],
    ['/styles/electro/synthwave/', 'Synthwave'],
    ['/styles/psy/psychedelic-trance/', 'Psychedelic Trance'],
  ],
  batteries: [
    ['/styles/techno/hard-techno/', 'Hard Techno'],
    ['/styles/house/chicago-house/', 'Chicago House'],
    ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
    ['/styles/breaks/jungle/', 'Jungle'],
    ['/styles/electro/electro/', 'Electro'],
  ],
  platines: [
    ['/styles/disco/disco/', 'Disco'],
    ['/styles/disco/nu-disco/', 'Nu-Disco'],
    ['/styles/house/deep-house/', 'Deep House'],
    ['/styles/house/french-house/', 'French House'],
    ['/styles/breaks/breakbeat/', 'Breakbeat'],
  ],
  timbre: [
    ['/styles/techno/industrial-techno/', 'Industrial Techno'],
    ['/styles/house/acid-house/', 'Acid House'],
    ['/styles/industrial/ebm/', 'EBM'],
    ['/styles/downtempo/trip-hop/', 'Trip-Hop'],
    ['/styles/hardcore/gabber/', 'Gabber'],
  ],
  espace: [
    ['/styles/techno/dub-techno/', 'Dub Techno'],
    ['/styles/ambient/ambient/', 'Ambient'],
    ['/styles/ambient/idm/', 'IDM'],
    ['/styles/trance/trance/', 'Trance'],
    ['/styles/downtempo/downtempo/', 'Downtempo'],
  ],
  dynamique: [
    ['/styles/breaks/drum-and-bass/', 'Drum and Bass'],
    ['/styles/bass/dubstep/', 'Dubstep'],
    ['/styles/minimal/tech-house/', 'Tech House'],
    ['/styles/house/progressive-house/', 'Progressive House'],
    ['/styles/hardcore/hardstyle/', 'Hardstyle'],
  ],
  outils: [
    ['/styles/minimal/minimal-techno/', 'Minimal Techno'],
    ['/styles/house/deep-house/', 'Deep House'],
    ['/styles/techno/detroit-techno/', 'Detroit Techno'],
    ['/styles/bass/uk-garage/', 'UK Garage'],
    ['/styles/house/afro-house/', 'Afro House'],
  ],
};

/* LISTES LEGERES pour chemins.ts (sans charger captures.json). */
//ms comment : Every family
const FAMILLES_IDS: readonly FamilleStudio[] = [
  'synthes',
  'batteries',
  'platines',
  'timbre',
  'espace',
  'dynamique',
  'outils',
];

//ms comment : Family of each plugin
const PLUGIN_FAMILLE: Record<SlugPlugin, FamilleStudio> = {
  limbo: 'synthes',
  wave: 'synthes',
  bass: 'synthes',
  touch: 'synthes',
  tandem: 'synthes',
  vintage: 'synthes',
  arp: 'synthes',
  patch: 'synthes',
  backline: 'synthes',
  'drum-box': 'batteries',
  cargo: 'batteries',
  kick: 'batteries',
  snare: 'batteries',
  hat: 'batteries',
  clap: 'batteries',
  tom: 'batteries',
  cymbal: 'batteries',
  bell: 'batteries',
  perc: 'batteries',
  decks: 'platines',
  sampler: 'platines',
  editor: 'platines',
  'one-shot': 'platines',
  tuner: 'platines',
  filter: 'timbre',
  disto: 'timbre',
  hell: 'timbre',
  vocoder: 'timbre',
  resonator: 'timbre',
  autoshift: 'timbre',
  'backline-fx': 'timbre',
  reverb: 'espace',
  delay: 'espace',
  chorus: 'espace',
  phaser: 'espace',
  autopan: 'espace',
  glitch: 'espace',
  hydra: 'espace',
  comp: 'dynamique',
  multiband: 'dynamique',
  punch: 'dynamique',
  duck: 'dynamique',
  gate: 'dynamique',
  clipper: 'dynamique',
  limiter: 'dynamique',
  zenith: 'dynamique',
  notes: 'outils',
  scope: 'outils',
  utility: 'outils',
  'patch-fx': 'outils',
  reference: 'outils',
  radar: 'outils',
};

//ms comment : Finds a guide by its identifier
export const guideParId = (id: string): GuideStudioDef | undefined =>
  GUIDES_STUDIO.find((g) => g.id === id);

//ms comment : Finds a guide by its name in the address
export const guideParSlug = (s: string): GuideStudioDef | undefined =>
  GUIDES_STUDIO.find((g) => g.slugFr === s || g.slugEn === s);

//ms comment : Address of a guide
export const cheminDuGuide = (guide: GuideStudioDef, langue: 'fr' | 'en'): string =>
  langue === 'en' ? `/en/studio/${guide.slugEn}/` : `/studio/${guide.slugFr}/`;

//ms comment : Whether a text is a family
export const familleEstValide = (s: string): s is FamilleStudio =>
  (FAMILLES_IDS as readonly string[]).includes(s);

//ms comment : Whether a text is a plugin
const pluginEstValide = (s: string): s is SlugPlugin =>
  Object.prototype.hasOwnProperty.call(PLUGIN_FAMILLE, s);

/* Repeat est devenu Glitch dans le logiciel le 28 decembre 2026 : son ancienne
   adresse, deja dans les moteurs de recherche, mene a sa suite. */
//ms comment : Old plugin addresses, and the plugin that replaced each one
export const ANCIENS_PLUGINS: Readonly<Record<string, SlugPlugin>> = { repeat: 'glitch' };
//ms comment : The plugin an address names, old names included
export const pluginDeLAdresse = (s: string): SlugPlugin | undefined => {
  const nom = ANCIENS_PLUGINS[s] ?? s;
  return pluginEstValide(nom) ? nom : undefined;
};

//ms comment : Family of a plugin
export const familleDuPlugin = (s: SlugPlugin): FamilleStudio => PLUGIN_FAMILLE[s];

//ms comment : Guides about a plugin
export const guidesPourPlugin = (s: SlugPlugin): readonly GuideStudioDef[] => {
  const f = PLUGIN_FAMILLE[s];
  const directs = GUIDES_STUDIO.filter((g) => g.plugins.includes(s));
  if (directs.length >= 3) return directs;
  const famille = GUIDES_STUDIO.filter((g) => g.famille === f && !directs.includes(g));
  return [...directs, ...famille, ...GUIDES_STUDIO.filter((g) => !directs.includes(g) && !famille.includes(g))].slice(0, 3);
};

//ms comment : Guide that fits a family of styles
export const guidePourFamilleStyle = (familleStyle: string): GuideStudioId => {
  const f = familleStyle.toLowerCase();
  if (f.includes('techno') || f.includes('house') || f.includes('minimal')) return 'techno-house';
  if (f.includes('bass') || f.includes('break') || f.includes('hardcore')) return 'drum-and-bass';
  if (f.includes('ambient') || f.includes('downtempo') || f.includes('psy')) return 'synthes-mpe';
  return 'logiciel-electro';
};
