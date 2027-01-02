/* CE QUE LES DEUX LANGUES DU GUIDE DE BACKLINE ONT EN COMMUN : ses affiches, les
 * noms des presets et l'ordre des reglages. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const BACKLINE_AFFICHE: AfficheDuGuide = {
  motif: 'backline',
  capture: 'backline-grand',
  fond: 'creme',
  chapitres: {
    debut: { fond: 'brun', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    instruments: { fond: 'sapin', dessin: 'mediators', seule: true },
    jeu: { fond: 'creme', dessin: 'cordes' },
    sample: { fond: 'brun', dessin: 'bobines' },
    pedales: { fond: 'nuit', dessin: 'pedale', seule: true },
    distorsions: { fond: 'brun', dessin: 'ecrase', seule: true },
    ampli: { fond: 'creme', dessin: 'cornet' },
    baffle: { fond: 'sapin', dessin: 'enceintes' },
    tuto: { fond: 'nuit', seule: true },
    sons: { fond: 'brun', dessin: 'pointsBackline', seule: true },
    cousins: { fond: 'creme', dessin: 'anneaux' },
    coince: { fond: 'sapin', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'brun', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Backline, family by family
export const BACKLINE_PRESETS = {
  claires: ['Neon Strings', 'Open Highway', 'Pacific Twang', 'Velvet Club', 'Muted Clock', 'Funk Fingers', 'Blue Lantern', 'Twelve Suns', 'Desert Baritone', 'Quiet Hands'],
  saturees: ['Power Hour', 'Wall Of Fifths', 'Tight Chug', 'Endless Violin', 'Burning Solo', 'Garage Spit', 'Octave Alarm', 'Smoke Blues', 'Slow Mountain', 'Crunchy Jangle'],
  acoustiques: ['Campfire', 'Nylon Evening', 'Bossa Window', 'Wooden Fingers', 'Winter Nylon', 'Steel Sunrise'],
  basses: ['Round Finger', 'Picked Night', 'Rubber Slap', 'Moon Fretless', 'Motor Line', 'Basement Fuzz', 'Dub Weight', 'Octave Runner', 'Wah Bubble', 'Iron Pick'],
  claviers: ['Tine Rain', 'Smoky Reed', 'Clav Strut', 'Church Smoke', 'Fast Rotor', 'Dub Chord Organ', 'Glass Bells', 'Dirty Tines'],
  synthes: ['Cabinet Saw', 'Pulse Engine', 'Siren Pedal', 'Seventies Strings', 'Acid Stomp', 'Dark Vowels', 'Broken Arcade', 'Saw Stomper'],
  lourds: ['Concrete Riff', 'Palm Engine', 'Frozen Saw', 'Old Engine', 'Broken Toy', 'Insect Solo', 'Howling Wire', 'Siren Street', 'Bass Quarry', 'Split Bass', 'Doom Slab', 'Folded Saw', 'Acid Fold', 'Cheap Cartridge', 'Crossed Wires', 'Torn Organ', 'Maudite Machine'],
  ambiances: ['Cathedral Swell', 'Reverse Garden', 'Glacier', 'Floating Twelve', 'Under The Ice', 'Satellite', 'Tape Memory', 'Distant Choir'],
} as const;

//ms comment : The settings of Backline, group by group, by their name in the app's help
export const BACKLINE_REGLAGES = {
  plancher: ['plancher', 'etagere', 'dessin', 's*.type', 's*.on', 's*.a', 's*.b', 's*.c', 's*.d', 'retirer', 'input', 'gate', 'out'],
  instruments: ['source', 'onglet-instrument', 'model', 'i:single-coil', 'i:twin-coil', 'i:hollow-body', 'i:baritone', 'i:twelve', 'i:acoustic', 'i:nylon', 'i:endless', 'i:finger-bass', 'i:pick-bass', 'i:slap-bass', 'i:fretless', 'i:tine-piano', 'i:reed-piano', 'i:clav', 'i:organ', 'i:wide-saw', 'i:pulse', 'i:sync-lead', 'i:strings', 'attack', 'place', 'pickup', 'sustain', 'mute', 'tone'],
  jeu: ['onglet-jeu', 'manche', 'chord', 'strum', 'voice', 'glide', 'vib', 'tune', 'vel'],
  sample: ['onglet-sample', 'ton-sample', 'src', 'onde', 'sons', 'play', 'start', 'end', 'retirer-son'],
  distorsions: ['p:overdrive', 'p:distortion', 'p:fuzz', 'p:sustain-fuzz', 'p:octave-fuzz', 'p:tube', 'p:bass-drive', 'p:crush', 'p:metal', 'p:chainsaw', 'p:gravel', 'p:velcro', 'p:folder', 'p:tri-band', 'p:meltdown', 'p:torn', 'p:square', 'p:mangler', 'circuit', 's*.tight', 's*.bell', 's*.shut', 's*.dry'],
  pedales: ['p:gate', 'p:squeeze', 'p:boost', 'p:wah', 'p:auto-wah', 'p:eq', 'p:talk', 'p:octaver', 'p:pitch', 'p:detune', 'p:chorus', 'p:flanger', 'p:phaser', 'p:tremolo', 'p:vibrato', 'p:vibe', 'p:rotary', 'p:ring', 'p:delay', 'p:tape-echo', 'p:analog-echo', 'p:ping-pong', 'p:reverse', 'p:spring', 'p:room', 'p:hall', 'p:shimmer', 'p:freeze'],
  amplis: ['tete', 'a:direct', 'a:glass', 'a:jangle', 'a:tweed', 'a:crunch', 'a:lead', 'a:stack', 'a:wall', 'a:bass-tube', 'a:bass-punch', 'a:bass-round', 'gain', 'bass', 'mid', 'treble', 'presence', 'volume'],
  baffles: ['baffle', 'b:no-cab', 'b:1x10', 'b:1x12-open', 'b:2x12', 'b:4x12', 'b:4x12-modern', 'b:1x15-bass', 'b:4x10-bass', 'b:8x10-bass', 'micro', 'mic', 'dist', 'room'],
} as const;
