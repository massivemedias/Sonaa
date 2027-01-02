/* CE QUE LES DEUX LANGUES DU GUIDE DE LIMBO ONT EN COMMUN : ses affiches, les noms
 * des presets et l'ordre des reglages. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const LIMBO_AFFICHE: AfficheDuGuide = {
  motif: 'limbo',
  capture: 'limbo-grand',
  fond: 'nuit',
  chapitres: {
    debut: { fond: 'brun', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    sources: { fond: 'sapin', dessin: 'ondes', seule: true },
    modules: { fond: 'creme', dessin: 'filtre', seule: true },
    espace: { fond: 'brun', dessin: 'echos', seule: true },
    env: { fond: 'nuit', dessin: 'volume', seule: true },
    mouvement: { fond: 'sapin', dessin: 'boucle', seule: true },
    macros: { fond: 'creme', dessin: 'potard', seule: true },
    carte: { fond: 'brun', dessin: 'pointsLimbo', seule: true },
    mutation: { fond: 'nuit', dessin: 'anneaux', seule: true },
    tuto: { fond: 'sapin', seule: true },
    sons: { fond: 'brun', dessin: 'points', seule: true },
    cousins: { fond: 'creme', dessin: 'anneaux' },
    coince: { fond: 'sapin', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'brun', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets of Limbo, family by family
export const LIMBO_PRESETS = [
  ['Nappes', ['Slow Morning', 'Velvet Room', 'High Mist', 'Far North', 'Black Honey', 'Cold Silk', 'First Light', 'Still Water', 'Warm Wax', 'Stained Glass', 'Open Sky', 'Warm Ash', 'Golden Hour', 'Paper Moon', 'Wide Awake', 'Copper Sky', 'Breathing Room', 'Slow Bloom', 'Night Swim', 'Soft Machine', 'Two Suns']],
  ['Drones', ['Distant Engine', 'Empty Cathedral', 'Black Hole', 'High Voltage', 'Tanker', 'Sacred Hum', 'Under The Ice', 'Foundry', 'Sleepless', 'Monolith', 'Power Station', 'Prayer Wheel', 'Slow Tectonics', 'Halo', 'Dead Channel']],
  ['Textures', ['Rain On Tin', 'Dust Cloud', 'Insects', 'Sand', 'Live Wire', 'Burnt Paper', 'Swarm', 'Frost', 'Ember', 'Glass Rain', 'Static Garden', 'Moth Wings', 'Tape Dust', 'Magnetic']],
  ['Mondes', ['Four Seasons', 'Tide', 'The Crossing', 'Red Planet', 'Sunken City', 'Eclipse', 'Night Forest', 'Last Train', 'First Contact', 'Coral Reef', 'Long Way Home', 'Salt Flats', 'Orbital']],
  ['Rythmés', ['Steps In Snow', 'Broken Clock', 'Water Drum', 'Morse', 'Sixteen Doors', 'Subway', 'Undertow', 'Sewing Machine', 'Pulse Garden', 'Glass Machine', 'Heartbeat', 'Night Shift', 'Tumbling', 'Tidal Clock']],
  ['Voix', ['Monks', 'Lost Choir', 'Sirens', 'Human Breath', 'Unknown Tongue', 'Lullaby', 'Paper Angels', 'Robot Prayer', 'Whispered Names', 'Mother Tongue', 'Angel Dust']],
  ['Cloches', ['Temple', 'Rusty Chimes', 'Rubbed Glass', 'Droplets', 'Blue Gamelan', 'Music Box', 'Death Knell', 'Moon Bells', 'Kalimba Dream', 'Ice Gong', 'Wind Chimes', 'Frozen Celesta']],
  ['Cordes', ['Slow Bow', 'Bowed String', 'Dead Harp', 'Drowned Cello', 'Ghost Piano', 'Frozen Quartet', 'Silk Strings', 'Iron Bow', 'Night Harp', 'Broken Zither', 'Endless Bow']],
  ['Basses', ['Abyss', 'Pipe', 'Growl', 'Submarine', 'Black Rubber', 'Deep Dub', 'Rope', 'Basement', 'Dark Matter', 'Wooden Leg', 'Undersea Cable', 'Maudite Machine']],
  ['Effets', ['Take Off', 'Free Fall', 'Far Alarm', 'Ghost Radio', 'Saucer', 'Big Wave', 'Black Curtain', 'Reverse Sun', 'Dream Radio', 'Hull Breach', 'Pressure Drop']],
] as const;

//ms comment : The settings of Limbo, group by group, by their name in the app's help
export const LIMBO_REGLAGES = {
  base: ['volets', 'pages', 'avant', 'presets', 'horizon', 'carte', 'carte-familles', 'voies', 'parties', 'retour', 'vel', 'volume', 'hold', 'machine-avant', 'machine-apres'],
  sources: ['ecran-source', 'source haze blur', 'source haze shine', 'source body ring', 'source body strike', 'source body mallet', 'source body bow', 'source body beating', 'source body loose', 'source fm index', 'source double morph', 'source ring ring', 'source fractal depth', 'source fractal steps', 'source fractal warp', 'source sync grains formant', 'source sync grains grains', 'source sync grains spray', 'source noise tone', 'source noise dust', 'source noise pitch', 'source sample speed', 'source input gain', 'source input width', 'source * position 2', 'source * position', 'source * pitch', 'source * ratio', 'source * fine 2', 'source * freq*', 'source * fine', 'source * unison', 'source * detune', 'source * drift', 'source grains width', 'source noise width', 'source * width', 'source * phase', 'source * start', 'source * end', 'source * root', 'source * speed', 'source * size', 'source * density', 'source * spray', 'source * scatter', 'source * reverse', 'source * level', 'source * pan', '?.on', '?.kind', '?.body', '?.wave', '?.wave2', '?.sound', '?.loop', '?.fixed', '?.fixed2', '?.sync', '?.invert', '?.*', '??.type', '??.slope', '??.loop', '??.wave', '??.*'],
  modules: ['ecran-module', 'module comb freq', 'module comb feedback', 'module tube freq', 'module tube feedback', 'module tube position', 'module shift shift', 'module shift feedback', 'module ring mod freq', 'module vowel vowel', 'module vowel focus', 'module vowel pitch', 'module shaper drive', 'module shaper phase', 'module cloud size', 'module cloud scatter', 'module cloud pitch', 'module cloud rate', 'module * loop', 'module * shift', 'module * feedback', 'module * damp', 'module * low cut', 'module * position', 'module * freq', 'module * res', 'module * drive', 'module * key', 'module * mix', 'module * out'],
  espace: ['ecran-effet', 'ecran-reverbe', 'ecran-finition', 'fx cloud time', 'fx cloud size', 'fx cloud pitch', 'fx cloud scatter', 'fx cloud rate', 'fx cloud freq', 'fx cloud res', 'fx bodies freq', 'fx bodies size', 'fx bodies decay', 'fx bodies spread', 'fx * wobble', 'fx tube in', 'fx tube left', 'fx tube right', 'fx tube time', 'fx combs time', 'fx * time', 'fx * feedback', 'fx * damp', 'fx * low cut', 'fx * drive', 'fx * cross', 'fx * diffuse', 'fx * pitch', 'x.orbit', 'x.angle', 'x.spread', 'x.turn', 'x.low', 'x.high', 'x.dry', 'x.wet', 'x.kind', 'x.div', 'x.filter', 'x.scale', 'x.shape', 'x.*', 'p?.time', 'p?.fb', 'p?.level', 'p?.pan', 'v.wet', 'v.time', 'v.size', 'v.tone', 'v.shim', 'v.kind', 'v.freeze', 'o.ens', 'o.warm', 'o.air', 'o.wide'],
  env: ['enveloppe', 'liste', 'env-point', 'env-courbe', 'env-boucle', 'env-repere', 'env-mode', 'env-sync', 'env-transformer', 'env-temps', 'env-niveau', 'env-tremble', 'env-vitesse', 'env-forme', 'env-main-niveau', 'env-main-temps', 'env-main', 'env-relance', 'env-lien', 'env-lien-vitesse', 'env-lien-taille', 'env-ajouter', 'env-dose', 'e??.*'],
  mouvement: ['sources', 'ecran-lfo', 'liaisons', 'mac?', 'source-lfo', 'source-enveloppe', 'source-velocity', 'source-key', 'source-mod-wheel', 'source-pressure', 'source-random', 'source-pitch-bend', 'source-slide', 'source-follower', 'liaison-source', 'liaison-cible', 'liaison-force', 'viser', 'viser-source', 'l?.shape', 'l?.rate', 'l?.div', 'l?.phase', 'l?.fade', 'l?.hold', 'l?.one', 'l?.amt', 'r??.*'],
  dessin: ['dessin', 'harmoniques', 'dessiner', 'dessin-bout', 'dessin-onde', 'dessin-transformer', 'dessin-table', 'dessin-fermer'],
  mutation: ['muter', 'mutation-force', 'mutation-vers', 'mutation-part-*', 'portee-depart', 'portee'],
  jeu: ['zones-touches', 'zones-forces', 'ecoute-piste', 'ecoute', 'f.gain', 'f.rise', 'f.fall', 'tuning', 'tonic', 'voices', 'poly', 'glide', 'bend', 'trans', 'stretch'],
} as const;
