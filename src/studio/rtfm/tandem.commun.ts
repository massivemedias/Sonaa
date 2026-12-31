/* CE QUE LES DEUX LANGUES DU GUIDE DE TANDEM ONT EN COMMUN : ses affiches, les noms
 * des presets et l'ordre des reglages. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const TANDEM_AFFICHE: AfficheDuGuide = {
  motif: 'tandem',
  capture: 'tandem-grand',
  fond: 'creme',
  chapitres: {
    debut: { fond: 'brun', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    ondes: { fond: 'sapin', dessin: 'ondes', seule: true },
    melange: { fond: 'creme', dessin: 'anneaux', seule: true },
    filtre: { fond: 'brun', dessin: 'filtre', seule: true },
    env: { fond: 'nuit', dessin: 'volume', seule: true },
    lfo: { fond: 'sapin', dessin: 'boucle', seule: true },
    frappe: { fond: 'brun', dessin: 'ecrase', seule: true },
    gestes: { fond: 'creme', dessin: 'potard', seule: true },
    voix: { fond: 'nuit', dessin: 'enceintes' },
    espace: { fond: 'sapin', dessin: 'echos' },
    tuto: { fond: 'nuit', seule: true },
    sons: { fond: 'brun', dessin: 'pointsTandem', seule: true },
    cousins: { fond: 'creme', dessin: 'anneaux' },
    coince: { fond: 'sapin', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'brun', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Tandem, family by family
export const TANDEM_PRESETS = [
  ['Basses', ['Rubber Room', 'Deep Velvet', 'Night Shift', 'Squelch Theory', 'Concrete Sub', 'Basement Fuzz', 'Hollow Walk', 'Tight Wire', 'Iron Lung', 'Black Ladder', 'Oil Drum', 'Copper Pipe', 'Wood Bass', 'Gravel Road', 'Offbeat Pump', 'Rolling Fog', 'Growl Works', 'Maudite Machine']],
  ['Leads', ['Solo Flight', 'Razor Wire', 'Glass Whistle', 'Seven Tongues', 'Square Dance', 'Talking Wire', 'Neon Edge', 'Broken Radio', 'Mercury Thread', 'Paper Lantern', 'Hot Solder', 'Whistle Post', 'Double Vision', 'Lemon Wire', 'Sleepwalker']],
  ['Nappes', ['Slow Weather', 'Warm Room', 'Frozen Lake', 'Velvet Curtain', 'Night Ferry', 'Moving Walls', 'Breathing Room', 'Choir of Wires', 'Low Sun', 'Salt Flats', 'Two Moons', 'Tape Garden', 'Glass Fog', 'Pulse Tide', 'Amber Drone']],
  ['Cordes', ['String Machine', 'Old Tape Strings', 'Silver Bow', 'Low Section', 'Paper Violins', 'Pizzicato Room', 'Slow Bows']],
  ['Cuivres', ['Brass Section', 'Soft Horns', 'Midnight Fanfare', 'Rusty Trumpet', 'Gold Punch', 'Tuba Night', 'Film Horns']],
  ['Claviers', ['Electric Morning', 'Funk Drawer', 'Toy Organ', 'Warehouse Stab', 'Ghost Upright', 'Chrome Keys', 'Velvet Tines', 'Glass Keys', 'Dusty Organ', 'Clavinet Lane', 'House Piano', 'Tiny Celesta']],
  ['Plucks', ['Rain Pluck', 'Marble Run', 'Drip Drop', 'Paper Harp', 'Clockwork', 'Koto Dust', 'Bubble Wrap', 'Neon Kalimba', 'Rubber Band', 'Night Dew', 'String Snap']],
  ['Stabs', ['Concrete Chord', 'Dub Lamp', 'Rave Brick', 'Organ Hit', 'Minor Smoke', 'Siren Stab', 'Cold Steel', 'Velvet Hammer']],
  ['Percussions', ['Round Kick', 'Hard Kick', 'Deep Boom', 'Snap Snare', 'Fat Snare', 'Hand Clap', 'Rim Tick', 'Floor Tom', 'Skin Conga', 'Closed Hat', 'Open Hat', 'Ride Metal', 'Cow Bell', 'Wood Block', 'Tight Shaker', 'Zap Drop', 'Laser Point', 'Pixel Blip', 'Anvil', 'Tin Can', 'Rubber Tabla', 'Finger Snap', 'Vinyl Dust', 'Steam Valve']],
  ['Cloches', ['Church Glass', 'Music Box', 'Tubular Dawn', 'Broken Chime', 'Gamelan Rain', 'Ice Marimba']],
  ['Séquences', ['Hidden Motor', 'Step Ghost', 'Acid Letter', 'Bell Machine', 'Night Loop', 'Morse Garden', 'Chain Gears']],
  ['Effets', ['Falling Star', 'Wind Tunnel', 'Night Alarm', 'Heart Machine', 'Lost Signal', 'Long Riser', 'Deep Dive', 'Ghost Radio', 'Space Elevator', 'Door Slam']],
] as const;

//ms comment : The settings of Tandem, group by group, by their name in the app's help
export const TANDEM_REGLAGES = {
  base: ['familles', 'sons', 'roues', 'pads', 'hasard', 'case0', 'case1', 'case2', 'case3', 'case4', 'case5', 'case6', 'case7', 'case8', 'onglet0', 'onglet1', 'onglet2', 'onglet3', 'onglet4', 'onglet5', 'onglet6', 'presets'],
  ondes: ['onde-a', 'onde-b', 'awave', 'bwave', 'ashape', 'bshape', 'apitch', 'bpitch', 'afine', 'bfine', 'sync', 'sweep', 'swtime', 'swonly', 'fm', 'fmfall'],
  melange: ['melange', 'alevel', 'blevel', 'sub', 'suboct', 'noise', 'color', 'nfall', 'ring', 'drive', 'heat'],
  filtre: ['courbe', 'type', 'type2', 'route', 'freq', 'res', 'env', 'key', 'two', 'freq2', 'res2', 'follow'],
  env: ['pentes', 'a', 'd', 's', 'r', 'vel', 'ekey', 'mode', 'fa', 'fd', 'fs', 'fr', 'fvel', 'envshape', 'env2', 'fmode'],
  lfo: ['vagues', 'lfo', 'lsync', 'rate', 'beat', 'fade', 'retrig', 'toshape', 'tofilter', 'toamp', 'topitch', 'lfo2', 'lsync2', 'rate2', 'beat2', 'fade2', 'toshape2', 'tofilter2', 'toamp2', 'topitch2', 'vib', 'vibrate', 'wheel', 'bend'],
  frappe: ['coup', 'punch', 'click', 'tone', 'hits', 'gap'],
  voix: ['voices', 'eventail', 'uni', 'detune', 'spread', 'drift', 'glide', 'octave'],
  espace: ['chorus1', 'chorus2', 'chorusmix', 'echos', 'echo', 'etime', 'back', 'echotone', 'room', 'size', 'low', 'high', 'width', 'vol'],
  gestes: ['bright', 'length', 'bite', 'fat', 'motion', 'distance'],
} as const;
