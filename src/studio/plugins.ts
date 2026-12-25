/* LES PLUGINS DE SONAA STUDIO, dans l'ordre de l'affiche. Voir
 * docs/adr/ADR-136-page-sonaa-studio.md.
 *
 * LE RANG EST CELUI D'UNE AFFICHE DE FESTIVAL : le premier est ce qu'on
 * vient voir, le dernier ce qu'on decouvre sur place. Il regle la taille du
 * nom, et l'ordre de la rangee dessous. Les noms ne se traduisent pas.
 *
 * LES CAPTURES viennent du logiciel, une par plugin, par theme et par langue
 * (scripts/captures-studio.ts) ; leurs mesures sont relevees par ce script
 * dans captures.json, pour que la page ne saute pas quand elles arrivent. */

import { langue } from '../langue/langue.ts';
import type { Theme } from '../lib/theme.ts';
import mesures from './captures.json';

export const AFFICHE = [
  [
    ['limbo', 'Limbo'],
    ['wave', 'Wave'],
    ['bass', 'Bass'],
    ['touch', 'Touch'],
    ['drum-box', 'Drum Box'],
    ['decks', 'Decks'],
  ],
  [
    ['arp', 'Arp'],
    ['patch', 'Patch'],
    ['tandem', 'Tandem'],
    ['vintage', 'Vintage'],
    ['filter', 'Filter'],
    ['disto', 'Disto'],
    ['reverb', 'Reverb'],
    ['sampler', 'Sampler'],
  ],
  [
    ['comp', 'Comp'],
    ['hell', 'Hell'],
    ['delay', 'Delay'],
    ['multiband', 'Multiband'],
    ['vocoder', 'Vocoder'],
    ['resonator', 'Resonator'],
    ['editor', 'Editor'],
    ['repeat', 'Repeat'],
    ['punch', 'Punch'],
    ['duck', 'Duck'],
  ],
  [
    ['kick', 'Kick'],
    ['snare', 'Snare'],
    ['hat', 'Hat'],
    ['clap', 'Clap'],
    ['tom', 'Tom'],
    ['cymbal', 'Cymbal'],
    ['bell', 'Bell'],
    ['perc', 'Perc'],
    ['one-shot', 'One Shot'],
    ['tuner', 'Tuner'],
    ['chorus', 'Chorus'],
    ['phaser', 'Phaser'],
    ['autopan', 'Autopan'],
    ['autoshift', 'Autoshift'],
    ['notes', 'Notes'],
    ['gate', 'Gate'],
    ['clipper', 'Clipper'],
    ['limiter', 'Limiter'],
    ['scope', 'Scope'],
    ['utility', 'Utility'],
    ['patch-fx', 'Patch FX'],
  ],
] as const;

export type SlugPlugin = (typeof AFFICHE)[number][number][0];
type NomDeCapture = keyof typeof mesures;

export const PLUGINS: readonly (readonly [SlugPlugin, string])[] = AFFICHE.flat();
export const nomDuPlugin = (slug: SlugPlugin): string => PLUGINS.find(([s]) => s === slug)?.[1] ?? slug;

/** Largeur et hauteur d'une capture en pixels CSS, a la taille du logiciel. */
export const mesureDe = (nom: NomDeCapture): { readonly width: number; readonly height: number } => {
  const [width = 0, height = 0] = mesures[nom];
  return { width, height };
};
export const captureDe = (nom: NomDeCapture, theme: Theme): string =>
  `${import.meta.env.BASE_URL}studio/plugins/${nom}-${theme}-${langue}.webp`;
export type { NomDeCapture };
