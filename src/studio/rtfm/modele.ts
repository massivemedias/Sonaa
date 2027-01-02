/* LE MODELE D'UN GUIDE DU RTFM (ADR-155).
 *
 * Un guide est une suite de chapitres, un chapitre une suite de blocs. Le guide
 * suivant s'ecrit donc en texte, sans une ligne de mise en page : ses affiches, le
 * menu des chapitres et la version lue par les moteurs en sortent. */

import type { NomDeMotif } from '../Motifs.tsx';
import type { NomDeCapture } from '../plugins.ts';
import type { NomDeDessin } from './Dessins.tsx';

//ms comment : A sound of the guide: its file, its name, what it does
export interface SonDuGuide {
  //ms comment : Name of the file, without its ending
  readonly id: string;
  //ms comment : Name on the button
  readonly nom: string;
  //ms comment : What you hear, in a few words
  readonly mot?: string;
}

//ms comment : A part of the plugin, numbered on its picture
export interface Zone {
  //ms comment : Name of the part
  readonly nom: string;
  //ms comment : What it is for
  readonly texte: string;
  //ms comment : Chapter that says more
  readonly chapitre: string;
  //ms comment : Middle of its number on the picture, from the left and the top, in percent
  readonly repere: readonly [number, number];
}

//ms comment : One face of a plugin that has several: its picture and the sound it arrives on
export interface Facette {
  //ms comment : Name of the picture, without language nor ending
  readonly src: string;
  //ms comment : Name under the picture
  readonly nom: string;
  //ms comment : What sets it apart, in a few words
  readonly mot: string;
  //ms comment : Name of the sound file, without its ending
  readonly son: string;
  //ms comment : Name of the preset heard
  readonly ecoute: string;
}

//ms comment : One block of a chapter
export type Bloc =
  | { readonly type: 'texte'; readonly p: readonly string[] }
  | { readonly type: 'pas'; readonly items: readonly (readonly [string, string])[] }
  | { readonly type: 'image'; readonly src: string; readonly alt: string; readonly mesure: readonly [number, number] }
  | { readonly type: 'film'; readonly src: string; readonly alt: string; readonly mesure: readonly [number, number] }
  | { readonly type: 'faces'; readonly items: readonly Facette[] }
  | { readonly type: 'sons'; readonly titre: string; readonly sons: readonly SonDuGuide[] }
  | { readonly type: 'gestes'; readonly items: readonly (readonly [string, string])[] }
  | { readonly type: 'astuce'; readonly texte: string }
  | { readonly type: 'comment'; readonly titre: string; readonly src: string; readonly alt: string; readonly mesure: readonly [number, number]; readonly pas: readonly (readonly [string, string])[]; readonly sons: readonly SonDuGuide[] }
  | { readonly type: 'visite'; readonly src: string; readonly alt: string; readonly mesure: readonly [number, number]; readonly zones: readonly Zone[] }
  | { readonly type: 'tuto'; readonly pas: readonly { readonly son: string; readonly titre: string; readonly texte: string; readonly regle: string }[] }
  | { readonly type: 'presets'; readonly familles: readonly { readonly nom: string; readonly mot: string; readonly cle?: string; readonly sons: readonly string[] }[] }
  | { readonly type: 'cousins'; readonly items: readonly { readonly nom: string; readonly pareil: string; readonly ici: string }[]; readonly mention: string }
  | { readonly type: 'reglages'; readonly groupes: readonly { readonly nom: string; readonly ids: readonly string[] }[] }
  | { readonly type: 'questions'; readonly items: readonly (readonly [string, string])[] }
  | { readonly type: 'versions'; readonly items: readonly (readonly [string, string, string])[] }
  | { readonly type: 'note'; readonly p: readonly string[]; readonly signature: string };

//ms comment : How the poster of a chapter looks
export interface AfficheDeChapitre {
  //ms comment : Its background
  readonly fond: 'brun' | 'nuit' | 'sapin' | 'creme';
  //ms comment : Its drawing
  readonly dessin?: NomDeDessin;
  //ms comment : True when it takes the whole line
  readonly seule?: boolean;
}

//ms comment : The poster at the top of a guide: the one of the Studio page
export interface AfficheDuGuide {
  //ms comment : Drawing of the plugin
  readonly motif: NomDeMotif;
  //ms comment : Its picture
  readonly capture: NomDeCapture;
  //ms comment : Its background
  readonly fond: AfficheDeChapitre['fond'];
  //ms comment : The poster of each chapter, by its name in the address
  readonly chapitres: Readonly<Record<string, AfficheDeChapitre>>;
}

//ms comment : One chapter
export interface Chapitre {
  //ms comment : Its name in the address
  readonly id: string;
  //ms comment : Its name in the menu
  readonly court: string;
  //ms comment : Its title, short: it is the big word of its poster
  readonly titre: string;
  //ms comment : Part of the chapter before: out of the bar, still in the phone menu
  readonly sous?: boolean;
  //ms comment : The sentence under it
  readonly slogan: string;
  //ms comment : What it holds
  readonly blocs: readonly Bloc[];
}

//ms comment : A setting explained by the app itself
export interface Reglage {
  //ms comment : French title, text and use
  readonly fr: readonly string[];
  //ms comment : English title, text and use
  readonly en: readonly string[];
  //ms comment : What each choice does; nomEn is its English name when the app translates it
  readonly choix?: readonly { readonly nom: string; readonly nomEn?: string; readonly fr: string; readonly en: string }[];
}

//ms comment : A whole guide
export interface Guide {
  //ms comment : Title for the search engines
  readonly titreSeo: string;
  //ms comment : Description for the search engines
  readonly description: string;
  //ms comment : How its posters look
  readonly affiche: AfficheDuGuide;
  //ms comment : The big sentence at the top
  readonly slogan: string;
  //ms comment : The sentence under it
  readonly phrase: string;
  //ms comment : Sound of the big button at the top
  readonly vedette: SonDuGuide;
  //ms comment : Its chapters, in order
  readonly chapitres: readonly Chapitre[];
}
