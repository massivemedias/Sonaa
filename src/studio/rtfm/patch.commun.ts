/* CE QUE LES DEUX LANGUES DU GUIDE DE PATCH ONT EN COMMUN : ses affiches, les
 * noms des presets et l'ordre des modules. Rien de tout ca ne se traduit. */

import type { AfficheDuGuide } from './modele.ts';

//ms comment : The posters of the guide: their background and their drawing
export const PATCH_AFFICHE: AfficheDuGuide = {
  motif: 'patch',
  capture: 'patch',
  fond: 'nuit',
  chapitres: {
    debut: { fond: 'creme', dessin: 'depart', seule: true },
    visite: { fond: 'nuit', seule: true },
    cables: { fond: 'brun', dessin: 'cordes', seule: true },
    sources: { fond: 'nuit', dessin: 'ondes', seule: true },
    son: { fond: 'sapin', dessin: 'filtre', seule: true },
    mouvement: { fond: 'brun', dessin: 'boucle', seule: true },
    logique: { fond: 'creme', dessin: 'route', seule: true },
    blocs: { fond: 'nuit', dessin: 'suite', seule: true },
    hasard: { fond: 'brun', dessin: 'points', seule: true },
    face: { fond: 'sapin', dessin: 'potard', seule: true },
    image: { fond: 'nuit', seule: true },
    plugin: { fond: 'creme', seule: true },
    faire: { fond: 'brun', seule: true },
    tuto: { fond: 'nuit', seule: true },
    sons: { fond: 'sapin', dessin: 'points', seule: true },
    choisir: { fond: 'brun', dessin: 'route' },
    coince: { fond: 'creme', dessin: 'question' },
    reglages: { fond: 'nuit', dessin: 'potard', seule: true },
    histoire: { fond: 'sapin', dessin: 'route' },
    mot: { fond: 'creme' },
  },
};

//ms comment : The presets, family by family: the instrument first, then the effect
export const PATCH_PRESETS = [
  ['Dark Bass', 'Acid Line', 'Talking Bass', 'Folded Metal', 'Maudite Machine'],
  ['String Pluck', 'FM Bell'],
  ['Wide Pad', 'Living Wall', 'One Finger'],
  ['Hypno Steps', 'Rolling Acid', 'Self Playing'],
  ['Pitch Kick', 'Little Machine', 'Loop Shredder'],
  ['Wind Drone', 'Grain Choir'],
  ['Broken Keys', 'Robot Prayer'],
  ['Acid Tunnel', 'Slow Horizon', 'Glass Beads', 'Living Planet'],
  ['Dub Echo', 'Frozen Hall', 'Hold The Moment', 'Shimmer Sky'],
  ['Auto Filter', 'Follow Wah', 'Say Something', 'Tuned Room'],
  ['Trance Gate', 'Tremolo Pan', 'Stutter Chance', 'Listen To Me'],
  ['Ring Tones', 'Crushed Drums', 'Three Fires'],
  ['Slow Chorus', 'Spiral Down'],
  ['Night Drive', 'Dub Stars', 'Broken Words', 'Drowned Ink', 'Vowel Petals', 'Phase Rings', 'Mirror Ball', 'Laser Room', 'Deep Dive', 'Stone Rooms', 'Endless Fall', 'Paper Folds'],
] as const;

//ms comment : The modules and their settings, family by family, by their names in the app
export const PATCH_REGLAGES = {
  atelier: ['chercher', 'prise.in', 'prise.out', 'prise.reglage', 'cable', 'dosage', 'toile'],
  sources: ['notes', 'notes.pitch', 'notes.gate', 'notes.vel', 'notes.random', 'osc', 'osc.wave', 'osc.tune', 'osc.fine', 'osc.shape', 'osc.wide', 'osc.pitch', 'osc.fm', 'noise', 'noise.colour', 'noise.wide', 'string', 'string.decay', 'string.tone', 'string.pick', 'string.release', 'string.in', 'in', 'table', 'table.tune', 'table.fine', 'table.pitch', 'table.table', 'table.pos', 'table.wide', 'table.bend', 'table.fm', 'fm', 'fm.ratio', 'fm.amount', 'fm.feedback', 'fm.mod', 'swarm', 'swarm.wave', 'swarm.count', 'swarm.spread', 'swarm.drift', 'swarm.width', 'sample', 'sample.sound', 'sample.start', 'sample.end', 'sample.loop', 'sample.reverse', 'sample.gate', 'grains', 'grains.sound', 'grains.pos', 'grains.speed', 'grains.size', 'grains.density', 'grains.spray', 'grains.width', 'body', 'body.matter', 'body.decay', 'body.bright', 'body.hit', 'body.loose', 'body.in', 'drum', 'drum.tune', 'drum.drop', 'drum.decay', 'drum.click', 'drum.grit', 'drum.air', 'drum.gate', 'voice', 'voice.vowel', 'voice.size', 'voice.breath', 'voice.shake', 'track', 'track.gain'],
  son: ['filter', 'filter.type', 'filter.freq', 'filter.res', 'filter.drive', 'courbe', 'amp', 'amp.gain', 'amp.level', 'drive', 'drive.type', 'drive.drive', 'drive.tone', 'drive.mix', 'mix', 'mix.blend', 'mix.a', 'pan', 'pan.pan', 'pan.width', 'delay', 'delay.time', 'delay.sync', 'delay.feedback', 'delay.tone', 'delay.ping', 'delay.mix', 'space', 'space.size', 'space.decay', 'space.tone', 'space.mix', 'output', 'output.volume', 'ladder', 'ladder.mix', 'ladder.type', 'ladder.freq', 'ladder.res', 'ladder.drive', 'vowel', 'vowel.focus', 'comb', 'comb.tune', 'comb.feedback', 'comb.damp', 'phaser', 'phaser.freq', 'phaser.stages', 'phaser.feedback', 'phaser.wide', 'fold', 'fold.fold', 'fold.bias', 'fold.sharp', 'shift', 'shift.hz', 'shift.way', 'shift.feedback', 'pitch', 'pitch.shift', 'pitch.fine', 'pitch.size', 'pitch.feedback', 'press', 'press.floor', 'press.ratio', 'press.attack', 'press.release', 'press.gain', 'press.side', 'freeze', 'freeze.hold', 'freeze.gate', 'freeze.size', 'freeze.smear', 'freeze.pitch', 'crush', 'crush.rate', 'crush.bits', 'crush.loose', 'chorus', 'chorus.rate', 'chorus.depth', 'chorus.wide', 'eq', 'eq.low', 'eq.mid', 'eq.high', 'eq.lowhz', 'eq.midhz', 'eq.highhz', 'mixer', 'mixer.level1', 'mixer.pan1', 'mixer.1', 'split', 'split.lowhz', 'split.highhz', 'split.low', 'split.mid', 'split.high', 'switch', 'switch.pick', 'switch.1', 'scope', 'scope.time'],
  mouvement: ['env', 'env.attack', 'env.decay', 'env.sustain', 'env.release', 'env.vel', 'env.gate', 'lfo', 'lfo.wave', 'lfo.rate', 'lfo.sync', 'lfo.phase', 'lfo.range', 'lfo.reset', 'steps', 'steps.rate', 'steps.length', 'steps.gate', 'steps.glide', 'steps.out', 'steps.gate.out', 'pas', 'follow', 'follow.attack', 'follow.release', 'follow.gain', 'euclid', 'euclid.rate', 'euclid.steps', 'euclid.hits', 'euclid.turn', 'euclid.open', 'euclid.gate', 'euclid.rest', 'euclid.start', 'curve', 'curve.time', 'curve.sync', 'curve.mode', 'curve.smooth', 'curve.gate', 'courbe.dessin', 'random', 'random.rate', 'random.smooth', 'random.chance', 'random.range', 'random.gate', 'random.out', 'random.new', 'chaos', 'chaos.rate', 'chaos.form', 'chaos.x', 'clock', 'clock.chance', 'clock.burst', 'clock.gate', 'express', 'express.slide', 'express.press', 'express.wheel', 'bands', 'bands.gain', 'bands.release', 'bands.in', 'bands.low.out', 'bands.mid.out', 'bands.high.out', 'bands.hit.out'],
  logique: ['math', 'math.op', 'math.a', 'smooth', 'smooth.up', 'smooth.down', 'scale', 'scale.root', 'scale.scale', 'scale.range', 'scale.shift', 'scale.in', 'scale.pitch', 'chord', 'chord.chord', 'chord.turn', 'chord.spread', 'chord.in', 'chord.1', 'chance', 'chance.chance', 'chance.in', 'chance.yes', 'chance.no', 'divide', 'divide.every', 'divide.first', 'divide.in', 'divide.reset', 'divide.out', 'divide.count', 'logic', 'logic.op', 'logic.a', 'wait', 'wait.time', 'wait.in'],
  mains: ['knob', 'knob.value', 'button', 'button.on', 'pad', 'pad.x', 'pad.y', 'memo'],
  image: ['tunnel', 'tunnel.speed', 'tunnel.rings', 'tunnel.twist', 'tunnel.bend', 'tunnel.width', 'tunnel.form', 'tunnel.hue', 'tunnel.tint', 'tunnel.hit', 'points', 'points.speed', 'points.count', 'points.size', 'points.swirl', 'points.spread', 'points.trail', 'trace', 'trace.shape', 'trace.gain', 'trace.width', 'trace.time', 'trace.soft', 'trace.in', 'shape', 'shape.sides', 'shape.size', 'shape.width', 'shape.copies', 'shape.gap', 'shape.turn', 'lines', 'lines.count', 'lines.angle', 'lines.bend', 'lines.speed', 'lines.width', 'lines.rough', 'cloud', 'cloud.speed', 'cloud.scale', 'cloud.flow', 'cloud.contrast', 'cloud.bands', 'photo', 'photo.zoom', 'photo.turn', 'photo.x', 'photo.y', 'photo.fit', 'photo.grey', 'photo.hit', 'word', 'word.size', 'word.rows', 'word.shake', 'word.slant', 'word.speed', 'word.hit', 'fractal', 'fractal.form', 'fractal.speed', 'fractal.x', 'fractal.y', 'fractal.zoom', 'fractal.detail', 'world', 'world.form', 'world.speed', 'world.shape', 'world.turn', 'world.light', 'world.fog', 'nest', 'nest.mode', 'nest.copies', 'nest.size', 'nest.turn', 'nest.x', 'nest.y', 'nest.speed', 'mirror', 'mirror.mode', 'mirror.sides', 'mirror.turn', 'mirror.x', 'mirror.y', 'mirror.in', 'trail', 'trail.trail', 'trail.zoom', 'trail.turn', 'trail.x', 'trail.y', 'trail.shift', 'warp', 'warp.kind', 'warp.amount', 'warp.scale', 'warp.speed', 'warp.by', 'glitch', 'glitch.amount', 'glitch.slices', 'glitch.split', 'glitch.rate', 'glitch.blocks', 'colour', 'colour.palette', 'colour.turn', 'colour.contrast', 'colour.bright', 'colour.bands', 'colour.mix', 'colour.flip', 'blend', 'blend.mode', 'blend.blend', 'blend.a', 'blend.b', 'move', 'move.tiles', 'move.spin', 'glow', 'glow.amount', 'glow.size', 'glow.floor', 'screen', 'screen.bright', 'screen.flash', 'screen.black', 'screen.calm', 'cinema', 'idees', 'plein-ecran'],
} as const;
