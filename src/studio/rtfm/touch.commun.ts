/* CE QUE LES DEUX LANGUES DU GUIDE DE TOUCH ONT EN COMMUN : ses affiches, les noms
 * des presets et l'ordre des reglages. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const TOUCH_AFFICHE: AfficheDuGuide = {
  motif: 'touch',
  capture: 'touch-grand',
  fond: 'brun',
  chapitres: {
    debut: { fond: 'brun', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    gestes: { fond: 'sapin', dessin: 'boucle', seule: true },
    matieres: { fond: 'creme', dessin: 'ondes', seule: true },
    filtre: { fond: 'brun', dessin: 'filtre', seule: true },
    jeu: { fond: 'nuit', dessin: 'cordes', seule: true },
    espace: { fond: 'sapin', dessin: 'echos', seule: true },
    grand: { fond: 'creme', seule: true },
    calibrer: { fond: 'brun', dessin: 'potard', seule: true },
    tuto: { fond: 'sapin', seule: true },
    sons: { fond: 'brun', dessin: 'points', seule: true },
    cousins: { fond: 'creme', dessin: 'anneaux' },
    coince: { fond: 'sapin', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'brun', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Touch, family by family
export const TOUCH_PRESETS = [
  ['Solos', ['Night Glider', 'Dark Disco Lead', 'Velvet Mono', 'Acid Finger', 'Square Night', 'Brass Whisper', 'Seven Climb', 'Folded Velvet', 'Talking Lead', 'Growl by Hand', 'Broken Cassette', 'Reed Machine', 'Moon Theremin', 'Tape Guitar', 'Warehouse Siren', 'Maudite Machine']],
  ['Basses', ['Sub Thumb', 'Dark Rolling', 'Press Growl', 'Reese Under Finger', 'Disco Finger Bass', 'Italo Octave', 'Folded Bass', 'Fretless Hand', 'Acid Press', 'Rubber Floor', 'Wobble by Hand', 'Tuned Skin', 'Reed Bass', 'Bowed Sub', 'Concrete']],
  ['Nappes', ['Warm Hands', 'Amber Dusk', 'Slow Bloom', 'Glass Field', 'Choir of Wires', 'Hollow Cathedral', 'Silk Smoke', 'Rising Light', 'Analog Breath', 'Heavy Curtain', 'Deep Room', 'Northern Light', 'Indigo Strings', 'After Midnight', 'Low Tide']],
  ['Cordes', ['Solo Cello', 'Viola Smoke', 'Arco Bass', 'Cello Under Skin', 'Four Friends', 'Slow Section', 'Sympathetic', 'Rosin', 'Two Strings', 'Tremor', 'Bowed Metal']],
  ['Vents', ['Clarinet Room', 'Low Chalumeau', 'Alto Smoke', 'Baritone Bite', 'Duduk at Dusk', 'Wooden Flute', 'Bamboo', 'Brass From Nothing', 'Night Flugel', 'Horn Section', 'Didge']],
  ['Pincés', ['Nylon Thumb', 'Steel and Smoke', 'Harp Fingers', 'Koto Bend', 'Endless String', 'Palm Mute', 'Oud Alley', 'Kora River', 'Night Drive Pluck', 'Indie Stab', 'Dub Chord']],
  ['Claviers', ['Soft Tines', 'Barking Reeds', 'Slide Drawbars', 'Pressed Organ', 'Harmonium', 'Clav Strike', 'Felt Upright', 'Electric Grand', 'Dark House Keys']],
  ['Lames et cloches', ['Marimba Breath', 'Thumb Piano', 'Vibes After Hours', 'Singing Bowl', 'Far Church', 'Steel Pan', 'Gamelan Shift', 'Pressed Tabla', 'Talking Drum', 'Glass Harmonica']],
  ['Voix', ['Ooh to Aah', 'Finger Choir', 'Bass Monk', 'Closed Mouth', 'Robot Vowel', 'Siren Call', 'Throat Song', 'Velvet Vox']],
  ['Textures', ['Machine Fog', 'Rubbed Iron', 'Rain on Skin', 'Tired Motor', 'Ghost Radio', 'Wind in Wires', 'Engine Room', 'Frozen Lake']],
] as const;

//ms comment : The settings of Touch, group by group, by their name in the app's help
export const TOUCH_REGLAGES = {
  doigts: ['doigts', 'trackpad', 'calibrer', 'machine', 'presets'],
  gestes: ['geste0', 'geste1', 'geste2', 'geste3', 'geste4', '*.curve', 'weight', 'slide', 'intune', 'bend', 'plus'],
  liens: ['x.ashape', 'x.acolor', 'x.bshape', 'x.bcolor', 'x.blend', 'x.drive', 'x.cutoff', 'x.res', 'x.volume', 'x.vibrato', 'x.reverb', 'x.attack', 'x.release', 'x.pitch'],
  matieres: ['?.model', '?.tune', '?.fine', 'blend', 'sub', 'a.shape', 'a.color', 'b.shape', 'b.color', 'forme0', 'forme1', 'forme2', 'forme3', 'forme4', 'forme5', 'forme6', 'forme7', 'forme8', 'forme9', 'forme10', 'forme11', 'forme12', 'couleur0', 'couleur1', 'couleur2', 'couleur3', 'couleur4', 'couleur5', 'couleur6', 'couleur7', 'couleur8', 'couleur9', 'couleur10', 'couleur11', 'couleur12'],
  filtre: ['filtre', 'type', 'cutoff', 'res', 'drive', 'key', 'env', 'edecay', 'enveloppe', 'attack', 'decay', 'sustain', 'release'],
  jeu: ['poly', 'glide', 'vib', 'vib.rate', 'drift', 'width', 'out'],
  espace: ['chorus', 'delay', 'time', 'fb', 'reverb', 'size', 'shimmer'],
} as const;
