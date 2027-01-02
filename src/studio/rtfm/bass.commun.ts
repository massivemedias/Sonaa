/* CE QUE LES DEUX LANGUES DU GUIDE DE BASS ONT EN COMMUN : ses affiches, les noms
 * des presets et l'ordre des reglages. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const BASS_AFFICHE: AfficheDuGuide = {
  motif: 'bass',
  capture: 'bass',
  fond: 'creme',
  chapitres: {
    debut: { fond: 'brun', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    styles: { fond: 'sapin', seule: true },
    grave: { fond: 'creme', dessin: 'filtre' },
    roll: { fond: 'brun', dessin: 'boucle' },
    machines: { fond: 'nuit', dessin: 'ondes', seule: true },
    filtres: { fond: 'brun', dessin: 'filtre', seule: true },
    effets: { fond: 'creme', dessin: 'echos', seule: true },
    suite: { fond: 'sapin', dessin: 'suite', seule: true },
    tuto: { fond: 'nuit', seule: true },
    sons: { fond: 'brun', dessin: 'pointsBass', seule: true },
    cousins: { fond: 'creme', dessin: 'anneaux' },
    coince: { fond: 'sapin', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'brun', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Bass, style by style
export const BASS_PRESETS = [
  ['Dark Disco', ['Echo Alley', 'Night Gallop', 'Leather', 'Smoke Machine', 'Cold Steel', 'Velvet Rope', 'Velvet Alley', 'Black Lacquer', 'Mirror Hall', 'Slow Leather', 'Midnight Metal', 'Cold Corridor', 'Red Curtain', 'Tape Machine Funk']],
  ['Indie Dance', ['Muted Pick', 'Picked Strings', 'Fuzz Pedal', 'Rubber Walk', 'Garage Amp', 'Neon Octaves', 'Sunburn', 'Basement Band', 'Sticky Floor', 'Acid Guitar', 'Wide Trousers', 'Hot Pavement', 'Disco Punk', 'Maudite Machine']],
  ['Minimal', ['Ghost Steps', 'Small Room', 'Tick Tock', 'Hypno Roll', 'Soft Knee', 'Dry Wood', 'Water Drop', 'Rubber Band', 'Micro Edit', 'Dub Closet', 'Hollow Click', 'Round Corner', 'Wire Trick']],
  ['Italo', ['Neon Stairs', 'Octave Runner', 'Chrome Coupe', 'Riviera', 'Sequencer Sweat', 'Palm Lights', 'Marble Pool', 'Night Ferry', 'Laser Beach', 'Velvet Roof', 'Arcade Coast', 'Sunset Lane']],
  ['303BT', ['Silver Box', 'Square Tears', 'Rust', 'Rainy Warehouse', 'Hollow Snake', 'Closed Lid', 'Silver Scream', 'Slow Bubble', 'Wet Rubber', 'Double Bubble', 'Echo Acid', 'Burnt Circuit', 'Talking Acid', 'Glass Acid', 'Sub And Squelch', 'Long Night Acid']],
  ['Deep House', ['Drawbar Low', 'Organ Floor', 'Warm Milk', 'Late Set', 'Hollow Oak', 'Sunday Organ', 'Blue Smoke', 'Mahogany', 'Velvet Keys', 'Rainy Window', 'Cellar Door', 'Old Vinyl']],
  ['Tech House', ['Ghost Roller', 'Rolling Floor', 'Bounce House', 'Donk', 'Talk Box Roll', 'Bounce Ticket', 'Elbow Room', 'Late Queue', 'Hot Potato', 'Vocal Chop Bass', 'Tool Belt', 'Side Entrance']],
  ['Techno', ['Floor Tremor', 'Rumble', 'Warehouse', 'Tunnel', 'Drill Press', 'Machine Hall', 'Iron Lung', 'Hammer Line', 'Concrete Tunnel', 'Hypnotic Coil', 'Hard Hat', 'Dust Storm']],
  ['Psy', ['Clean Roller', 'Kick Bass Bass Bass', 'Full Power', 'Forest Floor', 'Gallop Triplets', 'Full Moon Engine', 'Forest Engine', 'Rising Three', 'Short Fuse', 'Offbeat Dive', 'Liquid Clock', 'Goa Engine', 'Alien Stomach', 'Night Swamp', 'Twilight Machine', 'Solar Kick', 'Deep Forest Pulse', 'Rubber Planet']],
  ['Dubstep', ['Vowel Monster', 'Wobble Yard', 'Half Time Sub', 'Triplet Teeth', 'Jaw', 'Deep Meditation', 'Broken Speaker', 'Comb Robot', 'Riddim Grid', 'Tearout', 'Steel Jaw', 'Drop Dive', 'Deep 140', 'Sound System', 'Siren Dub', 'Swamp Talk', 'Glass Crusher', 'Slow Giant', 'Screech Owl', 'Underground Car Park']],
  ['Drum & Bass', ['Moving Reese', 'Scooped Reese', 'Reese', 'Roller', 'Neuro Coil', 'Jungle Sine', 'Razor Reese', 'Velvet Reese', 'Comb Reese', 'Wide Open Reese', 'Sunken Reese', 'Broken Reese', 'Night Flight', 'Techstep Plate', 'Neuro Grind', 'Neuro Talk', 'Metal Worm', 'Spring Loaded', 'Wasp Nest', 'Torn Cable', 'Engine Room', 'Robot Throat', 'Circuit Bite', 'Fog Horn', 'Ship At Night', 'Harbour Siren', 'Bent Trumpet', 'Jump Frog', 'Elastic Jump', 'Donk Step', 'Toy Laser', 'Angry Duck', 'Deep Roller', 'Silk Roller', 'Night Roller', 'Stepper Weight', 'Tight Roller', 'Liquid Floor', 'Soft Current', 'Bare Fingers', 'Jungle 808', 'Ragga Weight', 'Tape Jungle', 'Echo Stepper', 'Infra Step', 'Low Ceiling', 'Pressure Wall', 'Under The Grid', 'Stadium Saws', 'Neon Stab', 'Drill Sergeant']],
  ['Garage', ['Scooped Organ', 'Two Step Organ', 'Speed Warp', 'Bump', 'Skippy', 'Wobble Street', 'Speed Donk', 'Night Tube', 'Bassline Bark', 'Sweet Talk', 'Four By Four', 'Dark Alley Sub']],
  ['Trap 808', ['Hot 808', 'Long 808', 'Clipped 808', 'Short 808', 'Slide Season', 'Knock 808', 'Falling 808', 'Sliding 808', 'Phone 808', 'Soft 808', 'Drift 808', 'Tape 808', 'Knuckle 808', 'Rage 808', 'Church 808', 'Bounce 808', 'Glass 808']],
  ['Infra', ['Pure Infra', 'Sine Weight', 'Speaker Test', 'Under Pedal', 'Room Below', 'Earthquake', 'Deep Dive', 'Sub Elevator', 'Cathedral Floor', 'Breathing Floor', 'Whale', 'Heartbeat', 'Power Station', 'Iron Floor', 'Black Hole', 'Moon Tide', 'Concrete']],
  ['SURUAT', ['Pedal Giant', 'Growling Foot', 'Brass Floor', 'Short Pedal', 'Square Boot', 'Edge Of Song', 'Slow Engine', 'Mountain Pedal', 'Fire Step', 'Bell Tower Foot', 'Black Pedal', 'Sync Boot', 'Gliding Giant', 'Drone Pedal']],
  ['REGAYOV', ['Twin Doors', 'Wide Ladder', 'High Low Talk', 'Sync Runner', 'Iron FM', 'Soft Triangle', 'Velvet Pulse', 'Two Moons', 'Leaning Tower', 'Glass Bridge', 'Copper FM', 'Prowling', 'Swarm Of Seven', 'Pulse Runner']],
  ['Electro', ['Eight Bit Walk', 'Robot Walk', 'Zap Floor', 'Broken Relay', 'Underpass', 'Patch Scream', 'Robot March', 'Low Voltage', 'Subway Grid', 'Moon Rocket', 'Chrome Skull', 'Signal Lost', 'Pocket Computer']],
  ['601ONUJ', ['Night Bus', 'Slow Neon', 'Square Floor', 'Octave Coast', 'Thin Pulse', 'Brass Foot', 'Singing Fader', 'Coastal Road', 'Wide Horizon', 'Tape Memory', 'Rubber Neon', 'Low Sun Drive', 'Falling Star', 'Midnight Mall']],
  ['Funk', ['Thumb Thing', 'Rubber Lead Line', 'Slap Circuit', 'Low Rider Foot', 'Talk Box Knee', 'Greasy Spoon', 'Pop And Slide', 'Space Boots', 'Envelope Quack', 'Slim Fingers', 'Party Clown', 'Sunday Drive']],
  ['GOOMINIM', ['Old Master', 'Three Of A Kind', 'Loop Of Iron', 'Shark Bite', 'Whole Room', 'Night Shift Lead', 'Swollen Notes', 'Singing Pipe', 'Night Drive', 'Chrome Octaves', 'Sunset Pedal', 'Rear Lights', 'First Light Low', 'Big Brown Coat', 'Snake In Boots', 'Ladder To Mars', 'Muted Thunder', 'Smoke Ring', 'Morning Growl']],
  ['Sub', ['Pure Sine', 'Warm Sub', 'Phone Sub', 'Tight Sub', 'Punch Sub', 'Pluck Sub', 'Glide Sub', 'Growing Sub', 'Falling Sub', 'Lifted Sub', 'Hot Sub', 'Hollow Sub', 'Two Step Sub', 'Kick Drum Sub', 'Wide Harmonics', 'Bouncing Sub', 'Square Sub']],
] as const;

//ms comment : The settings of Bass, group by group, by their name in the app's help
export const BASS_REGLAGES = {
  style: ['styles', 'vue', 'vol', 'hold', 'vel', 'volet', 'ecran'],
  grave: ['sub', 'shape', 'oct', 'ear', 'phase', 'harm', 'tone', 'hwide', 'subenv', 'sa', 'sd', 'ss', 'sr', 'tight', 'boost', 'mono', 'trait', 'point-sub', 'point-tight', 'trait-mono', 'ecran-sub', 'ecran-sub-env', 'ecoute', 'width'],
  machine: ['machine', 'color', 'body', 'o1', 'o1oct', 'o2', 'o2shape', 'o2oct', 'o2semi', 'beat', 'fm', 'sync', 'noise', 'o3', 'o3shape', 'o3oct', 'o3semi', 'o3beat', 'o3key', 'o3hz', 'o3back', 'drive', 'dirt', 'push', 'feed', 'drift', 'flow', 'load', 'leak', 'hot', 'pink', 'ecran-osc', 'ecran-osc2', 'ecran-grain', 'bar16', 'saw', 'dsub', 'chorus', 'hpf', 'pick', 'mute', 'touch', 'crush', 'scoop'],
  filtre: ['cut', 'res', 'env', 'envd', 'ftype', 'slope', 'space', 'keep', 'ffm', 'key', 'fa', 'fs', 'fr', 'even', 'point-filtre', 'ecran-env', 'wob', 'wobdiv', 'lfoshape', 'lfocolor', 'lfopitch', 'ecran-lfo'],
  ampli: ['punch', 'ptime', 'a', 'd', 's', 'r', 'glide', 'legato', 'press', 'prio', 'return', 'always', 'rate', 'gated', 'bend', 'bendc', 'mpitch', 'mcut', 'mmix', 'wheel', 'wheelc', 'tune', 'fine', 'octoff', 'keyoff', 'exact', 'ecran-ampli'],
  ligne: ['roll', 'roll-barre', 'div', 'gate', 'accent', 'bout', 'pas', 'pas-accent', 'pas-slide', 'scale', 'hasard', 'clip', 'long', 'duck', 'recover', 'kick', 'ecran-kick', 'arp', 'arpoct', 'sweep', 'click', 'ghost', 'n2', 'rise', 'pedales'],
  effets: ['width', 'chorus', 'echo', 'echodiv', 'echofb', 'rumble', 'rtail'],
  suite: ['suite', 'vary', 'each', 'scene'],
} as const;
