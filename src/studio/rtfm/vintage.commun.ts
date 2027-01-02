/* CE QUE LES DEUX LANGUES DU GUIDE DE VINTAGE ONT EN COMMUN : ses affiches, les
 * noms des presets et l'ordre des reglages. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const VINTAGE_AFFICHE: AfficheDuGuide = {
  motif: 'vintage',
  capture: 'vintage',
  fond: 'creme',
  chapitres: {
    debut: { fond: 'creme', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    machines: { fond: 'brun', seule: true },
    goominim: { fond: 'brun', dessin: 'points', seule: true },
    regayov: { fond: 'nuit', dessin: 'echos', seule: true },
    '601onuj': { fond: 'sapin', dessin: 'anneaux', seule: true },
    '5tehporp': { fond: 'brun', dessin: 'boucle', seule: true },
    axbo: { fond: 'nuit', dessin: 'suite', seule: true },
    '7xd': { fond: 'creme', dessin: 'ondes', seule: true },
    '02sm': { fond: 'nuit', dessin: 'cordes', seule: true },
    yessydo: { fond: 'sapin', dessin: 'points', seule: true },
    commun: { fond: 'creme', dessin: 'potard', seule: true },
    grand: { fond: 'nuit', seule: true },
    faire: { fond: 'brun', seule: true },
    tuto: { fond: 'creme', seule: true },
    sons: { fond: 'sapin', dessin: 'points', seule: true },
    laquelle: { fond: 'brun', dessin: 'route' },
    coince: { fond: 'creme', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'sapin', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Vintage, machine by machine, the original ones first
export const VINTAGE_PRESETS = [
  ['mini', ['Clipped Funk', 'Deep Contour', 'Bubble Bass', 'Nervous Filter', 'Pure Sub', 'Bad Weather', 'Soft Whistle', 'Big Fourth', 'Side Jump', 'Theremin Ghost', 'Warm Brass', 'Tuned Toms', 'Noise Snare', 'Steel Pan', 'Sine Kick', 'Plucked Resonance', 'Storm Coming', 'Slow Cycle', 'Old Science', 'Space Radio', 'Wind Outside', 'Empty Room']],
  ['mini', ['Three Saws Down', 'Round Floor', 'Rubber Disco', 'Long Pedal', 'Night Runner', 'Fed Back', 'Low Fifth', 'Squelch Line', 'Maudite Machine', 'Lucky Square', 'Whistler', 'Fifth Solo', 'Brass Man', 'Singing Filter', 'Paraphonic Haze', 'Short Zap', 'Wood Tap', 'Motor Sequence', 'Wind Up', 'Falling Star']],
  ['voyage', ['Turning Wave', 'Split Low', 'Two Pole Grit', 'Growl Three', 'Black Velvet', 'Hard Shoulder', 'Maudite Machine', 'Sync Cutter', 'Slow Bender', 'Narrow Voice', 'Three Up', 'Wide Room', 'Hollow Air', 'Glass Ladder', 'Split Pick', 'Random Steps', 'Square Traveller', 'Metal Weather', 'Deep Drone']],
  ['uno', ['Long Road Bass', 'Moving Pulse Bass', 'Square Room Bass', 'Pocket Acid', 'Slow Chorus Bass', 'Sub Disco', 'One Note House', 'Fat Six', 'Dark Gate', 'Maudite Machine', 'Singing Saw', 'Wooden Recorder', 'Nasal Horn', 'Round Clarinet', 'Six String Sky', 'Brass Section', 'Six Voice Brass', 'Rising Brass', 'Lone Trumpet', 'Brass And Strings', 'Chorus Stage Piano', 'Thin Clav', 'Theatre Organ', 'Street Accordion', 'Pulse Harpsichord', 'Glass Keys', 'House Organ', 'Minor Stab', 'Soft Tines', 'Silk Strings', 'High Violins', 'Breath Voices', 'Quarter Pad', 'Backwards Pad', 'Opening Sweep', 'Poly Eighty', 'Slow String', 'Underwater', 'High Clouds', 'Inverted Dawn', 'Small Clock', 'Island Pans', 'Trembling Vibes', 'Duck Pluck', 'Dry Zither', 'Small Pizzicato', 'Kettle Drum', 'Rain On Tape', 'Arcade Drop', 'Clipped Funk Six', 'Trance Clock', 'Rocket Room', 'Sea Wall', 'Robot Bird']],
  ['oracle', ['Unison Glide', 'Octave Sawteeth', 'Flutes', 'Sync One', 'Filter Mod', 'Sync Two', 'Brass', 'Trumpet And Flute', 'Brass In Fifths', 'Muted Clav', 'Percussive Piano', 'Harpsichord', 'Percussive Organ', 'Harmonium', 'Resonant Organ', 'Reed Organ', 'Pipe Organ Flutes', 'Electric Piano', 'Low Strings', 'High Strings', 'Pulse Width Mod', 'Slow Sync Sweep', 'Resonant Fourths', 'Sweeping Harmonics', 'Slow Sync', 'Toy Piano', 'Clangorous Bells', 'Descending Bells', 'Resonance Bells', 'Release Repeat', 'Echo Repeat', 'Random Arp', 'Sawtooth Arp', 'Delayed Harmonic', 'Alien', 'Noise Sweep', 'Falling Pulse', 'Helicopter']],
  ['oracle', ['Clean Five', 'Dirty Modulator', 'Rev One Rubber', 'Maudite Machine', 'Brass Five', 'Hard Sync', 'Unison Tower', 'Square Prayer', 'Poly Mod Bell', 'Wire Clav', 'Hollow Keys', 'Five Friends', 'Slow Pulse Width', 'Frozen Choir', 'Cinema Low', 'Amber Pluck', 'Metal Rain', 'Knife Sequence', 'Low Oscillator', 'Bee Swarm', 'Signal Lost']],
  ['obi', ['Rock Unison', 'Heavy Resonance', 'Round Funk', 'First Bass', 'Breathing Flutes', 'Calliope', 'Mouth Organ', 'Bag Pipes', 'Mellow Wow', 'Double Reed', 'Sax', 'Oriental Unison', 'Recorder', 'Unison Fear', 'Vocal Wow', 'Unison Portamento', 'Fiddle', 'Jazz Solo', 'Solo Strings', 'Tuned Bees', 'Resonant Reeds', 'Small Moon', 'Clarinet', 'Rock Solo', 'Brass Ensemble', 'French Horns', 'Trumpet Ensemble', 'Trumpets', 'Modern Horns', 'Tropical Horns', 'Comping Horns', 'Swept Horns', 'Bright Clav', 'Fifth Piano', 'Rotary Organ', 'Octave Harpsichord', 'Old Stage Piano', 'Pipe Organ', 'Accordion', 'Combo Organ', 'Reed Piano', 'Struck Organ', 'Rubber Clav', 'Edge Piano', 'Hymn Organ', 'Soft Piano', 'Narrow Reed Organ', 'Comping Synth', 'Pulse Comp', 'Comedy Comp', 'Funk Keys', 'Organ', 'Water Piano', 'Flanged Piano', 'Low Strings Wide', 'Octave Strings', 'Eight Voice Chorus', 'Strings One', 'Filter Drone', 'Slow Strings', 'Resonance Sweep', 'Four Pole Strings', 'Strings Two', 'Strings Three', 'Random In Fifths', 'Poly Portamento', 'Square Wave Mod', 'Delayed Mod', 'Pulse Resonance', 'Random Glide', 'Strings Four', 'Tremolo Resonance', 'Three Way', 'Random Pulse Width', 'Strings Five', 'Bright Drone', 'Slower Strings', 'Taped Voices', 'Celeste', 'Long Chimes', 'Bells', 'Marimba', 'Steel Drums', 'Carillon', 'Harp', 'Banjo', 'Pizzicato', 'Second Harp', 'Tenth Decay', 'Sitar', 'Conga', 'Barking Box', 'Claps', 'Percussion', 'Claves', 'Pong', 'Terror', 'Earthquake', 'Martian Jump', 'Chopper', 'Jet', 'Water Wiggle', 'Thunder']],
  ['obi', ['Tall Boots', 'Mud Walker', 'Unison Truck', 'Round Heel', 'Maudite Machine', 'Sync Siren', 'Six Lane Solo', 'Lonely Pulse', 'Stadium Brass', 'Jump Start', 'Soft Horns', 'Tall Fifths', 'Pocket Organ', 'Warm Clav', 'Velvet Eight', 'Glass Horizon', 'Open Strings', 'Low Weather', 'Triangle Choir', 'Coin Drop', 'Dark Arcade', 'Runner Eight', 'Trill Machine', 'Broken Radio', 'Slow Comet']],
  ['sixop', ['Organ Bass Six', 'Fretless Six', 'Solid Bass', 'Slap Finger', 'Woody Round', 'Acid Operator', 'Sub Machine', 'Maudite Machine', 'Breath Flute', 'Old Oboe', 'Square Digital Lead', 'Harmonica', 'Whistle Op', 'Hard Digital', 'Pop Horns', 'Soft French Horn', 'Brass Wall', 'Paper Trumpet', 'Train Horn', 'Ballad Tines', 'Digital Grand', 'Quill Harpsichord', 'Tine Twin', 'Glass Piano', 'Clavi Bite', 'Church Six', 'Broken Drawbar', 'Quiet Strings', 'Full Orchestra', 'Air Choir', 'Metal Sky', 'Warm Digital', 'Slow Mutation', 'Motor Vibes', 'Harbour Pans', 'Tube Bells', 'Ice Chime', 'Temple Bowl', 'Kalimba Six', 'Low Timpani', 'Wire Guitar', 'Marimba Dry', 'Koto Rain', 'Nylon Wire', 'Pixel Harp', 'Log Drum', 'Steel Loop', 'Lift Off', 'Robot Vowel', 'Sea Machine']],
  ['semi', ['Punchy Saw Bass', 'Octave Resonance', 'Acid Saw Bass', 'Hoover Bass', 'Flat Bass', 'Pulse Width Bass', 'Dub Sequence Bass', 'Soft Slide', 'Octave Square Lead', 'Unison Saw Lead', 'Resonant Rise', 'Robot Lead', 'Fifth Saw Lead', 'Reed Pipe Lead', 'Synth Brass', 'Tracked Ring', 'Two Wave Bell', 'Filter Kick', 'Filter Kick Long', 'Feedback Clap', 'Tight Hat', 'Loose Hat', 'Wire Snare', 'Loop Hit', 'Marching Loop', 'Fifth Sample Hold', 'Space Attack', 'Explosion', 'Mad Teacher', 'Zap']],
  ['semi', ['Dirty Floor', 'Rubber Cable', 'Two Screams', 'Low Triangle', 'Ring Growl', 'Wire Worm', 'Motor Oil', 'Maudite Machine', 'Angry Wasp', 'Split Reed', 'Torn Speaker', 'Laser Violin', 'Glass Whistle', 'Rust Brass', 'Small Horns', 'Broken Piano', 'Toy Organ', 'Cold Room', 'Breathing Wall', 'Iron Bell', 'Glass Drop', 'Filter Tom', 'Snap Stick', 'Metal Can', 'Random Voltages', 'Robot Steps', 'Pumping Gate', 'Factory Siren', 'Talking Wind', 'Lost Signal', 'Deep Engine']],
  ['duo', ['Electric Fingers', 'Two Note Pedal', 'Phase Locked Pedal', 'Synced Flute', 'Heavy Square', 'Solo Trumpet', 'Trumpet Pair', 'Turning Guitar', 'Screaming Organ', 'Smoky Organ', 'String Chorus', 'Gong Chime', 'Repeating Banjo', 'Sample Hold Drums']],
  ['duo', ['Funk Plug', 'Synced Floor', 'Round Bottom', 'Rasp Walk', 'Elastic Pulse', 'Maudite Machine', 'Bent Siren', 'Nasal Lead', 'Fourth Duel', 'Silver Whistle', 'Ring Shouter', 'Wide Unison', 'Bright Section', 'Slow Horns', 'Clav Strip', 'Pulse Organ', 'Wired Piano', 'Wide Strings', 'Frozen Lake', 'Ring Chime', 'Low Bowl', 'Dry Pluck', 'Wood Block', 'Zip Drum', 'Random Walk', 'Stair Machine', 'Repeat Motor', 'Alarm Room', 'Wind Machine', 'Radio Storm', 'Bubble Tank']],
] as const;

//ms comment : The settings, group by group, by their names in the app
export const VINTAGE_REGLAGES = {
  commun: ['machine', 'etagere', 'sons', 'volume', 'vel', 'velf', 'age', 'wheel', 'voices', 'unison', 'detune', 'spread', 'legato', 'glide', 'tune', 'a440', 'ecoute-piste', 'panneau:0', 'panneau:1', 'touches', 'surface', 'matrice'],
  ondes: ['o?oct', 'o1semi', 'o2semi', 'o2fine', 'o?wave', 'o?saw', 'o?pulse', 'o2tri', 'o?pw', 'pwmode', 'o?level', 'on1', 'o2lo', 'o2key', 'sync', 'fm', 'sub', 'noise', 'onnoise', 'color', 'feedback', 'onfeed', 'shift'],
  mouvement: ['lrate', 'ldelay', 'lwave', 'lsaw', 'lamount', 'lnoise', 'lpitch', 'lpwm', 'lsync', 'toa', 'topwa', 'tofilter', 'tolevel', 'envb', 'pmenv', 'pmosc', 'pmfreq', 'moda', 'modb', 'modmix', 'oscmod', 'filtermod', 'm1src', 'm2src', 'm?dst', 'm?by', 'm?amt', 'smooth'],
  filtre: ['cutoff', 'res', 'fenv', 'fpol', 'flfo', 'fkey', 'key1', 'hpf', 'frev', 'fmode', 'space', 'poles', 'poles2'],
  enveloppes: ['fa', 'fd', 'fs', 'fr', 'aa', 'ad', 'as', 'ar', 'tail', 'relon', 'gate', 'level', 'chorus'],
  main: ['bend', 'benddown', 'bendto', 'bendp', 'bendf', 'bendl', 'priority', 'octave', 'assign', 'open', 'voyage open', 'chord', 'glideon', 'pressfilter', 'presslfo', 'scale1'],
  sixop: ['algorithmes', 'alg', 'cases', 'op?coarse', 'op?fine', 'op?detune', 'op?fixed', 'op?level', 'op?vel', 'op?am', 'op?ratekey', 'enveloppe-operateur', 'op?r?', 'op?l?', 'op?break', 'pr?', 'opsync', 'lamp', 'lsens', 'portaby', 'gliss', 'bendstep', 'whrange', 'whpitch', 'whamp', 'whbias', 'ftrange', 'ftpitch', 'ftamp', 'ftbias', 'brrange', 'brpitch', 'bramp', 'brbias', 'atrange', 'atpitch', 'atamp', 'atbias'],
  semi: ['freqeg', 'semi hpf', 'hres', 'hmg', 'heg', 'lshape', 'fdelay', 'semi fa', 'semi fr', 'hold', 'semi aa', 'espin', 'esplow', 'esphigh', 'espcv', 'espthr', 'press', 'semi wheel'],
  prises: ['jtotal', 'jfreq', 'jext', 'jhigh', 'jlow', 'jgain', 'jclock', 'jcontrol', 'jtrig1', 'jtrig', 'jcv', 'jcv2', 'jsh', 'jvca', 'jsignal', 'sortie-1', 'sortie-2', 'sortie-3', 'sortie-4', 'sortie-5', 'sortie-6', 'sortie-7', 'sortie-8', 'sortie-9', 'sortie-10', 'sortie-11', 'sortie-12', 'sortie-13', 'sortie-14', 'sortie-15', 'sortie-16', 'sortie-17', 'sortie-18', 'sortie-19', 'sortie-20', 'sortie-21'],
  duo: ['o1fine', 'o1low', 'fm1a', 'fm1asrc', 'pw1by', 'pw1src', 'sh1', 'sh1src', 'shtrig', 'lag', 'duo noise', 'mixsrc', 'ext', 'duo fkey', 'duo flfo', 'duo fenv', 'fkeysrc', 'drive', 'duo hpf', 'vcagain', 'vcaenv', 'vcasrc', 'duo fa', 'duo fd', 'duo fs', 'duo fr', 'duo aa', 'duo ar', 'repeat', 'repeatar', 'auto', 'pedal', 'pedalon', 'duo wheel'],
} as const;
