/* REGISTRE LEGER DES PAGES SEO DE SONAA STUDIO (ADR-146).
 *
 * Ce module n'importe ni le corpus ni captures.json : il peut donc etre
 * appele par src/lib/chemins.ts au demarrage de l'application sans alourdir
 * le bundle d'entree, tout en restant la source unique partagee entre
 * l'application React et scripts/prerender.ts. */

import type { FamilleStudio, SlugPlugin } from './plugins.ts';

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
  | 'daw-windows';

export type FondAffiche = 'nuit' | 'sapin' | 'creme';

export interface GuideStudioDef {
  readonly id: GuideStudioId;
  readonly slugFr: string;
  readonly slugEn: string;
  readonly famille: FamilleStudio;
  readonly plugins: readonly SlugPlugin[];
  readonly fond?: FondAffiche;
  readonly styles: readonly (readonly [string, string])[];
}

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
    ],
  },
  {
    id: 'plugins-integres',
    slugFr: '46-plugins-synthes-effets-integres',
    slugEn: '46-built-in-synths-and-effects',
    famille: 'timbre',
    plugins: ['limbo', 'cargo', 'filter', 'reverb'],
    fond: 'nuit',
    styles: [
      ['/styles/ambient/', 'Ambient'],
      ['/styles/industrial/', 'Industrial'],
      ['/styles/downtempo/', 'Downtempo'],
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
    ],
  },
];

/* LISTES LEGERES pour chemins.ts (sans charger captures.json). */
const FAMILLES_IDS: readonly FamilleStudio[] = [
  'synthes',
  'batteries',
  'platines',
  'timbre',
  'espace',
  'dynamique',
  'outils',
];

const PLUGIN_FAMILLE: Record<SlugPlugin, FamilleStudio> = {
  limbo: 'synthes',
  wave: 'synthes',
  bass: 'synthes',
  touch: 'synthes',
  tandem: 'synthes',
  vintage: 'synthes',
  arp: 'synthes',
  patch: 'synthes',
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
  reverb: 'espace',
  delay: 'espace',
  chorus: 'espace',
  phaser: 'espace',
  autopan: 'espace',
  repeat: 'espace',
  comp: 'dynamique',
  multiband: 'dynamique',
  punch: 'dynamique',
  duck: 'dynamique',
  gate: 'dynamique',
  clipper: 'dynamique',
  limiter: 'dynamique',
  notes: 'outils',
  scope: 'outils',
  utility: 'outils',
  'patch-fx': 'outils',
};

export const guideParId = (id: string): GuideStudioDef | undefined =>
  GUIDES_STUDIO.find((g) => g.id === id);

export const guideParSlug = (s: string): GuideStudioDef | undefined =>
  GUIDES_STUDIO.find((g) => g.slugFr === s || g.slugEn === s);

export const cheminDuGuide = (guide: GuideStudioDef, langue: 'fr' | 'en'): string =>
  langue === 'en' ? `/en/studio/${guide.slugEn}/` : `/studio/${guide.slugFr}/`;

export const familleEstValide = (s: string): s is FamilleStudio =>
  (FAMILLES_IDS as readonly string[]).includes(s);

export const pluginEstValide = (s: string): s is SlugPlugin =>
  Object.prototype.hasOwnProperty.call(PLUGIN_FAMILLE, s);

export const familleDuPlugin = (s: SlugPlugin): FamilleStudio => PLUGIN_FAMILLE[s];

export const guidesPourPlugin = (s: SlugPlugin): readonly GuideStudioDef[] => {
  const f = PLUGIN_FAMILLE[s];
  const directs = GUIDES_STUDIO.filter((g) => g.plugins.includes(s));
  if (directs.length >= 3) return directs;
  const famille = GUIDES_STUDIO.filter((g) => g.famille === f && !directs.includes(g));
  return [...directs, ...famille, ...GUIDES_STUDIO.filter((g) => !directs.includes(g) && !famille.includes(g))].slice(0, 3);
};

export const guidePourFamilleStyle = (familleStyle: string): GuideStudioId => {
  const f = familleStyle.toLowerCase();
  if (f.includes('techno') || f.includes('house') || f.includes('minimal')) return 'techno-house';
  if (f.includes('bass') || f.includes('break') || f.includes('hardcore')) return 'drum-and-bass';
  if (f.includes('ambient') || f.includes('downtempo') || f.includes('psy')) return 'synthes-mpe';
  return 'logiciel-electro';
};
