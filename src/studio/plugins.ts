/* LES PLUGINS DE SONAA STUDIO, par famille. Voir
 * docs/adr/ADR-136-page-sonaa-studio.md.
 *
 * SEPT FAMILLES, PARCE QUE LE RUBAN A SEPT BANDES : en Retro, chacune est une
 * bande. Dans une famille, ce qu'on vient voir passe d'abord ; l'ordre est
 * aussi celui de la rangee dessous. Les noms ne se traduisent pas.
 *
 * LES CAPTURES viennent du logiciel, une par plugin, par theme et par langue
 * (scripts/captures-studio.ts) ; leurs mesures sont relevees par ce script
 * dans captures.json, pour que la page ne saute pas quand elles arrivent. */

import { langue } from '../langue/langue.ts';
import type { Theme } from '../lib/theme.ts';
import mesures from './captures.json';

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
      ['filter', 'Filter'],
      ['disto', 'Disto'],
      ['hell', 'Hell'],
      ['vocoder', 'Vocoder'],
      ['resonator', 'Resonator'],
      ['autoshift', 'Autoshift'],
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
      ['repeat', 'Repeat'],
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
    ],
  ],
  [
    'outils',
    [
      ['notes', 'Notes'],
      ['scope', 'Scope'],
      ['utility', 'Utility'],
      ['patch-fx', 'Patch FX'],
    ],
  ],
] as const;

export type FamilleStudio = (typeof FAMILLES_STUDIO)[number][0];
export type SlugPlugin = (typeof FAMILLES_STUDIO)[number][1][number][0];
type NomDeCapture = keyof typeof mesures;

export const PLUGINS: readonly (readonly [SlugPlugin, string])[] = FAMILLES_STUDIO.flatMap(
  (famille): readonly (readonly [SlugPlugin, string])[] => famille[1]
);
export const nomDuPlugin = (slug: SlugPlugin): string => PLUGINS.find(([s]) => s === slug)?.[1] ?? slug;

/** Largeur et hauteur d'une capture en pixels CSS, a la taille du logiciel. */
export const mesureDe = (nom: NomDeCapture): { readonly width: number; readonly height: number } => {
  const [width = 0, height = 0] = mesures[nom];
  return { width, height };
};
export const captureDe = (nom: NomDeCapture, theme: Theme): string =>
  `${import.meta.env.BASE_URL}studio/plugins/${nom}-${theme}-${langue}.webp`;
export type { NomDeCapture };
