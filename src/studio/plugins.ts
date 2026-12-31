/* LES PLUGINS DE SONAA STUDIO, par famille. Voir
 * docs/adr/ADR-136-page-sonaa-studio.md.
 *
 * SEPT FAMILLES, PARCE QUE LE RUBAN A SEPT BANDES : en Retro, chacune est une
 * bande. Dans une famille, ce qu'on vient voir passe d'abord ; l'ordre est
 * aussi celui de la rangee dessous. Les noms ne se traduisent pas.
 *
 * LES CAPTURES viennent du logiciel, une par plugin et par langue
 * (scripts/captures-studio.ts) ; leurs mesures sont relevees par ce script
 * dans captures.json, pour que la page ne saute pas quand elles arrivent. */

import { langue } from '../langue/langue.ts';
import mesures from './captures.json';

//ms comment : Every family and its plugins
export const FAMILLES_STUDIO = [
  [
    'synthes',
    [
      ['limbo', 'Limbo'],
      ['wave', 'Wave'],
      ['bass', 'Bass'],
      ['touch', 'Touch'],
      ['tandem', 'Tandem'],
      ['vintage', 'Vintage'],
      ['arp', 'Arp'],
      ['patch', 'Patch'],
      ['backline', 'Backline'],
    ],
  ],
  [
    'batteries',
    [
      ['drum-box', 'Drum Box'],
      ['cargo', 'Cargo'],
      ['kick', 'Kick'],
      ['snare', 'Snare'],
      ['hat', 'Hat'],
      ['clap', 'Clap'],
      ['tom', 'Tom'],
      ['cymbal', 'Cymbal'],
      ['bell', 'Bell'],
      ['perc', 'Perc'],
    ],
  ],
  [
    'platines',
    [
      ['decks', 'Decks'],
      ['sampler', 'Sampler'],
      ['editor', 'Editor'],
      ['one-shot', 'One Shot'],
      ['tuner', 'Tuner'],
    ],
  ],
  [
    'timbre',
    [
      ['filter', 'Filter EQ'],
      ['disto', 'Disto'],
      ['hell', 'Hell'],
      ['vocoder', 'Vocoder'],
      ['resonator', 'Resonator'],
      ['autoshift', 'Autoshift'],
      ['backline-fx', 'Backline FX'],
    ],
  ],
  [
    'espace',
    [
      ['reverb', 'Reverb'],
      ['delay', 'Delay'],
      ['chorus', 'Chorus'],
      ['phaser', 'Phaser'],
      ['autopan', 'Autopan'],
      ['glitch', 'Glitch'],
      ['hydra', 'Hydra'],
    ],
  ],
  [
    'dynamique',
    [
      ['comp', 'Comp'],
      ['multiband', 'Multiband'],
      ['punch', 'Punch'],
      ['duck', 'Duck'],
      ['gate', 'Gate'],
      ['clipper', 'Clipper'],
      ['limiter', 'Limiter'],
      ['zenith', 'Zenith'],
    ],
  ],
  [
    'outils',
    [
      ['notes', 'Notes'],
      ['scope', 'Scope'],
      ['utility', 'Utility'],
      ['patch-fx', 'Patch FX'],
      ['reference', 'Reference'],
      ['radar', 'Radar'],
    ],
  ],
] as const;

//ms comment : Name of a family
export type FamilleStudio = (typeof FAMILLES_STUDIO)[number][0];
//ms comment : Name of a plugin in the address
export type SlugPlugin = (typeof FAMILLES_STUDIO)[number][1][number][0];
//ms comment : Name of a picture
type NomDeCapture = keyof typeof mesures;

//ms comment : Every plugin, in order
export const PLUGINS: readonly (readonly [SlugPlugin, string])[] = FAMILLES_STUDIO.flatMap(
  (famille): readonly (readonly [SlugPlugin, string])[] => famille[1]
);
//ms comment : Name of a plugin
export const nomDuPlugin = (slug: SlugPlugin): string => PLUGINS.find(([s]) => s === slug)?.[1] ?? slug;

/** Largeur et hauteur d'une capture en pixels CSS, a la taille du logiciel. */
//ms comment : Size of a picture, in points
export const mesureDe = (nom: NomDeCapture): { readonly width: number; readonly height: number } => {
  const [width = 0, height = 0] = mesures[nom];
  return { width, height };
};
//ms comment : Address of a picture
export const captureDe = (nom: NomDeCapture): string =>
  `${import.meta.env.BASE_URL}studio/plugins/${nom}-retro-${langue}.webp`;
//ms comment : Also given from here, for the pages that show pictures
export type { NomDeCapture };
