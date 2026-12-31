/* CE QUE LES DEUX LANGUES DU GUIDE D'ARP ONT EN COMMUN : les noms des presets et
 * l'ordre des reglages. Les noms des presets ne se traduisent pas. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const ARP_AFFICHE: AfficheDuGuide = {
  motif: 'arp',
  capture: 'arp-grand',
  fond: 'brun',
  chapitres: {
    debut: { fond: 'creme', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    sequence: { fond: 'brun', dessin: 'suite', seule: true },
    ondes: { fond: 'creme', dessin: 'ondes' },
    filtre: { fond: 'sapin', dessin: 'filtre' },
    ampli: { fond: 'nuit', dessin: 'volume' },
    lfo: { fond: 'brun', dessin: 'boucle' },
    effets: { fond: 'creme', dessin: 'echos', seule: true },
    tuto: { fond: 'sapin', seule: true },
    sons: { fond: 'brun', dessin: 'points', seule: true },
    cousins: { fond: 'nuit', dessin: 'anneaux' },
    coince: { fond: 'creme', dessin: 'question' },
    reglages: { fond: 'sapin', dessin: 'potard', seule: true },
    histoire: { fond: 'brun', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Arp, family by family
export const ARP_PRESETS = {
  basses: ['Rubber Sub', 'Munich Engine', 'Acid Tongue', 'Wet Cardboard', 'EBM Piston', 'Hollow Reed', 'Growl Motor', 'Glass Knuckle', 'Tape Funk', 'Folded Steel', 'Hoover Low', 'Dust Kicker', 'Italo Runner', 'Comb Crawler'],
  sequences: ['Hypno Seq', 'Temple Bells', 'Modem Love', 'Marimba Noir', 'Sync Razor', 'PWM Cathedral', 'Dead Channel', 'Plastic Pluck', 'Twelve Monks', 'Zipper', 'Kalimba Acid', 'Gated Organ', 'Rust Gamelan', 'Gallop Ghost', 'Five Fingers'],
  leads: ['Velvet Knife', 'Whistle Ghost', 'Raygun', 'Brass Knuckles', 'Broken Flute', 'Neon Theremin', 'Robot Prayer', 'Supernova', 'Wasp Nest'],
  stabs: ['Dub Chord', 'Rave Signal', 'Organ House', 'Horror Hit', 'Piano Noir', 'Spit Fire', 'Frozen Choir', 'Tin Cassette'],
  nappes: ['Slow Tide', 'Aurora', 'Engine Room', 'Vowel Machine', 'Dust Cathedral', 'Radio Sleep', 'Glass Ocean', 'Tremor'],
  fous: ['Maudite Machine', 'Meltdown', 'Glitch Nurse', 'Shepard Lift', 'Dalek Disco', 'Black Hole Sun', 'Insect Radio', 'Nuclear Funk', 'Submarine', 'Stutter God', 'Fractal Bird', 'Metal Carnival', 'Haunted Lift', 'Pitch Drop', 'Wrong Number', 'Last Train'],
} as const;

//ms comment : The settings of Arp, group by group, by their name in the app's help
export const ARP_REGLAGES = {
  sequence: ['suite', 'pas', 'gate', 'xswing', 'accent', 'octave', 'xkey', 'accords', 'chord', 'mode', 'rate', 'range', 'notes', 'random', 'style', 'nouvelle', 'gauche', 'droite', 'vider', 'hold', 'clip', 'xmidiin', 'prio', 'arp'],
  ondes: ['wave?', 'osc?', 'range?', 'semi?', 'fine?', 'phase', 'sync', 'xring', 'fm', 'ratio', 'xfold', 'sub', 'subwave', 'suboct', 'noise', 'xnoisecolor'],
  filtre: ['fmode', 'cutoff', 'res', 'envamt', 'fpol', 'keytrack', 'accflt', 'load', 'xhpf', 'xcomb', 'xcombfb'],
  ampli: ['fa', 'fd', 'fs', 'fr', 'volume', 'width', 'monolow'],
  voix: ['xvoicemode', 'glide', 'xunison', 'stack', 'xPbRange'],
  lfo: ['forme', 'crayon', 'grillex', 'grilley', 'calage', 'tour', 'xl?rate', 'depart', 'sens', 'xl?phase', 'xl?delay', 'xl?rise', 'xl?smooth', 'xl?swing', 'cible?', 'cibles', 'xr?amt', 'options'],
  effets: ['dose:*', 'fx?', 'xcrushbits', 'xcrushrate', 'xpump*', 'xhellwarp*', 'xhellspin*', 'xhellshatter*', 'xhellchop*', 'xhellring*', 'xq?on', 'xq?type', 'xqana', 'xbass', 'xair', 'xwarmth', 'glue'],
} as const;
