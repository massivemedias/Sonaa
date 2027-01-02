/* LE GUIDE DE PATCH, en anglais. Le modele : modele.ts. Les textes des modules
 * viennent de l'app (donnees/patch.json), jamais recopies ici. */

import { PATCH_AFFICHE, PATCH_PRESETS, PATCH_REGLAGES } from './patch.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Patch, in English
export const PATCH_EN: Guide = {
  titreSeo: 'Patch, the full guide: build your own synth or effect · Sonaa Studio RTFM',
  description: 'The full manual for Patch: 81 modules to wire, 21 one-click blocks, five how-tos, a sound built in seven steps and 53 presets to hear.',
  affiche: PATCH_AFFICHE,
  slogan: 'Wire it, it plays.',
  phrase: 'A synth, an effect, a moving picture: you build them with cables.',
  vedette: {
    id: 'p-hypno-steps',
    nom: 'Hear Hypno Steps',
    mot: 'Eight modules, and the machine plays.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'Start from a sound that works.',
      blocs: [
        { type: 'image', src: 'piste-dark-bass', alt: 'Patch in the track: eight knobs, the live diagram, the starting points and the blocks', mesure: [1760, 672] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Patch. Drag it onto a MIDI track. For an effect: Patch FX, on any track.'],
            ['Pick a start', 'Basses, Plucks, Pads... One click gives a sound, another the next.'],
            ['Turn', 'The eight knobs on the left are the right ones, for that sound.'],
            ['Enlarge', 'The round button with two points. The workshop opens, with every cable.'],
          ],
        },
        { type: 'astuce', texte: 'No diagram can scream: the output is protected. Plug anything into anything and see.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'Modules on the left, your diagram in the middle.',
      blocs: [
        {
          type: 'texte',
          p: ['Sound goes left to right and ends in Out. The diagram moves while you play: you see what you hear.'],
        },
        {
          type: 'visite',
          src: 'grand-hypno-steps',
          alt: 'The Patch workshop, numbered: palette, diagram, cables, knobs, chance, blocks, tabs',
          mesure: [2098, 1060],
          zones: [
            { nom: 'The palette', texte: '81 modules, and a search box.', chapitre: 'sources', repere: [17, 7.5] },
            { nom: 'A source', texte: 'Orange card: it makes sound.', chapitre: 'sources', repere: [41.5, 16.5] },
            { nom: 'A treatment', texte: 'Green card: it changes the sound.', chapitre: 'son', repere: [54.5, 16.5] },
            { nom: 'A movement', texte: 'Yellow card: it turns things for you.', chapitre: 'mouvement', repere: [28.5, 54.5] },
            { nom: 'A dose', texte: 'How far it moves. Drag it.', chapitre: 'cables', repere: [48.5, 27.5] },
            { nom: 'Eight knobs', texte: 'The ones that stay in the track.', chapitre: 'face', repere: [36.5, 73] },
            { nom: 'By chance', texte: 'Surprise and Mutate.', chapitre: 'hasard', repere: [59, 82] },
            { nom: 'The blocks', texte: 'One click, one idea wired in.', chapitre: 'blocs', repere: [80.5, 73.7] },
            { nom: 'Three tabs', texte: 'Workshop, Panel, Picture.', chapitre: 'image', repere: [70, 2] },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Shift W', 'See everything.'],
            ['Cmd and wheel', 'Zoom under the mouse.'],
            ['Tidy', 'Puts the cards back in order. The sound does not change.'],
          ],
        },
      ],
    },
    {
      id: 'cables',
      court: 'Cables',
      titre: 'The cables',
      slogan: 'Three colours, and that is it.',
      blocs: [
        { type: 'film', src: 'cables', alt: 'Sound runs along a ribbon, movement along yellow wires', mesure: [1600, 809] },
        {
          type: 'pas',
          items: [
            ['The ribbon', 'The sound.'],
            ['The yellow wire', 'What makes things move: notes, rhythms, envelopes.'],
            ['The white wire', 'The picture.'],
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Drag from socket to socket', 'Connect.'],
            ['Drop it in the void', 'The list of modules that fit opens.'],
            ['Drop a module on a cable', 'It slips in.'],
            ['Pull the end of a cable', 'Unplug.'],
            ['Drag a dose sideways', 'More, less, or upside down.'],
            ['Double-click in the void', 'Add a module.'],
            ['Delete, Cmd D, Cmd A', 'Remove, duplicate, select all.'],
          ],
        },
        { type: 'astuce', texte: 'In the track, every sound cable has a +: click, choose, the module is wired.' },
      ],
    },
    {
      id: 'sources',
      court: 'Sources',
      titre: 'The sources',
      slogan: 'What makes sound.',
      blocs: [
        {
          type: 'sons',
          titre: 'Osc: four waves',
          sons: [
            { id: 'm-osc-sine', nom: 'Sine', mot: 'Pure.' },
            { id: 'm-osc-triangle', nom: 'Triangle', mot: 'Soft.' },
            { id: 'm-osc-saw', nom: 'Saw', mot: 'Full.' },
            { id: 'm-osc-square', nom: 'Square', mot: 'Hollow.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Richer',
          sons: [
            { id: 'm-table', nom: 'Table', mot: '245 tones that morph.' },
            { id: 'm-fm', nom: 'FM', mot: 'Bells and metal.' },
            { id: 'm-swarm', nom: 'Swarm', mot: 'Nine oscillators at once.' },
            { id: 'm-voice', nom: 'Voice', mot: 'A mouth, no words.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Things you hit',
          sons: [
            { id: 'm-string', nom: 'String', mot: 'A plucked string.' },
            { id: 'm-body-wood', nom: 'Body, Wood', mot: 'Wood.' },
            { id: 'm-body-metal', nom: 'Metal', mot: 'A bar.' },
            { id: 'm-body-glass', nom: 'Glass', mot: 'A glass.' },
            { id: 'm-body-skin', nom: 'Skin', mot: 'A skin.' },
            { id: 'm-drum', nom: 'Drum', mot: 'Kick, tom or snare.' },
          ],
        },
        {
          type: 'sons',
          titre: 'What you bring',
          sons: [
            { id: 'm-sample', nom: 'Sample', mot: 'Your file. Drop it on the card.' },
            { id: 'm-grains', nom: 'Grains', mot: 'The same, as a cloud.' },
            { id: 'm-noise', nom: 'Noise', mot: 'Hiss.' },
          ],
        },
        { type: 'astuce', texte: 'Track brings in the sound of another track. Notes gives what you play: pitch, length, force.' },
      ],
    },
    {
      id: 'son',
      court: 'Sound',
      titre: 'The treatment',
      slogan: 'The same bass, seven times.',
      blocs: [
        {
          type: 'sons',
          titre: 'On a bass',
          sons: [
            { id: 'm-bass', nom: 'Bare' },
            { id: 'm-filter', nom: 'Filter', mot: 'Darker.' },
            { id: 'm-ladder', nom: 'Ladder', mot: 'Fat, and it sings.' },
            { id: 'm-drive', nom: 'Drive', mot: 'It bites.' },
            { id: 'm-fold', nom: 'Fold', mot: 'The wave folds.' },
            { id: 'm-crush', nom: 'Crush', mot: 'Old converter.' },
            { id: 'm-vowel', nom: 'Vowel', mot: 'It talks.' },
            { id: 'm-comb', nom: 'Comb', mot: 'In a pipe.' },
          ],
        },
        {
          type: 'sons',
          titre: 'On chords',
          sons: [
            { id: 'm-chord', nom: 'Bare' },
            { id: 'm-delay', nom: 'Delay' },
            { id: 'm-space', nom: 'Space' },
            { id: 'm-chorus', nom: 'Chorus' },
            { id: 'm-phaser', nom: 'Phaser' },
            { id: 'm-shift', nom: 'Shift', mot: 'All shifted: metal.' },
            { id: 'm-pitch', nom: 'Pitch', mot: 'Another pitch.' },
            { id: 'm-pan', nom: 'Pan', mot: 'From ear to ear.' },
          ],
        },
        {
          type: 'sons',
          titre: 'On drums',
          sons: [
            { id: 'sec-drums', nom: 'Bare' },
            { id: 'm-press', nom: 'Press', mot: 'Squeezed.' },
            { id: 'm-eq', nom: 'EQ' },
            { id: 'm-freeze', nom: 'Freeze', mot: 'A moment, held.' },
            { id: 'm-split', nom: 'Split', mot: 'Only the highs get hurt.' },
            { id: 'm-switch', nom: 'Switch', mot: 'A new sound on each step.' },
          ],
        },
        { type: 'astuce', texte: 'Order matters. A Drive before the filter thickens, after it scratches.' },
      ],
      sous: true,
    },
    {
      id: 'mouvement',
      court: 'Motion',
      titre: 'Motion',
      slogan: 'A yellow module turns a knob for you.',
      blocs: [
        {
          type: 'texte',
          p: ['Always the same held sound and the same filter. Only what moves it changes.'],
        },
        {
          type: 'sons',
          titre: 'Who turns the filter?',
          sons: [
            { id: 'v-rien', nom: 'Nobody' },
            { id: 'v-env', nom: 'Env', mot: 'Starts on every note.' },
            { id: 'v-lfo', nom: 'LFO', mot: 'Goes round and round.' },
            { id: 'v-steps', nom: 'Steps', mot: 'Jumps, step by step.' },
            { id: 'v-curve', nom: 'Curve', mot: 'The curve you draw.' },
            { id: 'v-random', nom: 'Random', mot: 'At random.' },
            { id: 'v-chaos', nom: 'Chaos', mot: 'Never the same twice.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Rhythm',
          sons: [
            { id: 'v-euclid', nom: 'Euclid', mot: '7 hits out of 16, well spread.' },
            { id: 'v-follow', nom: 'Follow', mot: 'It listens to the drums and opens the filter with them.' },
          ],
        },
        { type: 'astuce', texte: 'A movement can move another: an LFO on the rate of an LFO, and it comes alive.' },
      ],
      sous: true,
    },
    {
      id: 'logique',
      court: 'Logic',
      titre: 'Logic',
      slogan: 'From chance to melody.',
      blocs: [
        {
          type: 'sons',
          titre: 'An LFO learns music',
          sons: [
            { id: 'l-nu', nom: 'Bare LFO', mot: 'It slides, it sounds off.' },
            { id: 'l-scale', nom: '+ Scale', mot: 'In the scale. It is a melody.' },
            { id: 'l-chance', nom: 'Chance', mot: 'One hit goes through, another does not.' },
            { id: 'l-divide', nom: 'Divide', mot: 'One hit in three.' },
            { id: 'l-chord', nom: 'Chord', mot: 'One finger, four notes.' },
          ],
        },
        {
          type: 'texte',
          p: ['Logic combines two gates, Math two movements, Smooth rounds off, Wait delays.'],
        },
        { type: 'astuce', texte: 'Scale goes to Pitch or Tune of a source. It is the module that saves everything.' },
      ],
      sous: true,
    },
    {
      id: 'blocs',
      court: 'Blocks',
      titre: 'The blocks',
      slogan: 'One click, and it is wired.',
      blocs: [
        {
          type: 'texte',
          p: ['A block is a handful of modules placed and wired at once, in the right spot. Cmd Z takes it away.'],
        },
        {
          type: 'sons',
          titre: 'One on top of another',
          sons: [
            { id: 'pile-1', nom: 'Sub' },
            { id: 'pile-2', nom: '+ Acid' },
            { id: 'pile-3', nom: '+ Melody', mot: 'Hold one note, it plays.' },
            { id: 'pile-4', nom: '+ Echo' },
          ],
        },
        {
          type: 'sons',
          titre: 'Each, on the same sound',
          sons: [
            { id: 'b-rien', nom: 'Bare' },
            { id: 'b-stack', nom: 'Stack' },
            { id: 'b-sweep', nom: 'Sweep' },
            { id: 'b-dirt', nom: 'Dirt' },
            { id: 'b-wobble', nom: 'Wobble' },
            { id: 'b-hall', nom: 'Hall' },
            { id: 'b-pump', nom: 'Pump' },
            { id: 'b-wide', nom: 'Wide' },
            { id: 'b-rhythm', nom: 'Rhythm' },
            { id: 'b-air', nom: 'Air' },
            { id: 'b-bell', nom: 'Bell' },
            { id: 'b-talk', nom: 'Talk' },
            { id: 'b-phase', nom: 'Phase' },
            { id: 'b-chop', nom: 'Chop' },
            { id: 'b-drift', nom: 'Drift' },
            { id: 'b-crush', nom: 'Crush' },
            { id: 'b-ring', nom: 'Ring' },
          ],
        },
        { type: 'astuce', texte: 'Patch FX has one more block, Touch: the louder the sound comes in, the more it opens.' },
      ],
    },
    {
      id: 'hasard',
      court: 'Chance',
      titre: 'Surprise',
      slogan: 'No idea? Click.',
      blocs: [
        {
          type: 'sons',
          titre: 'Six clicks on Surprise',
          sons: [
            { id: 'hasard-1', nom: '1' },
            { id: 'hasard-2', nom: '2' },
            { id: 'hasard-3', nom: '3' },
            { id: 'hasard-4', nom: '4' },
            { id: 'hasard-5', nom: '5' },
            { id: 'hasard-6', nom: '6' },
          ],
        },
        {
          type: 'texte',
          p: ['Patch writes a whole diagram, tries it in silence, sets its level, then hands it to you. Mutate keeps the diagram and moves the knobs.'],
        },
        {
          type: 'sons',
          titre: 'Mutate, on Dark Bass',
          sons: [
            { id: 'mute-0', nom: 'Before' },
            { id: 'mute-1', nom: 'One click' },
            { id: 'mute-2', nom: 'Two clicks' },
          ],
        },
        { type: 'astuce', texte: 'Not for you? Click again. Liked the last one better? Cmd Z.' },
      ],
      sous: true,
    },
    {
      id: 'face',
      court: 'Panel',
      titre: 'Your panel',
      slogan: 'Draw the front of your synth.',
      blocs: [
        { type: 'image', src: 'face', alt: 'The Panel tab: the pieces on the left, the panel in the middle, its colours on the right', mesure: [2098, 1060] },
        {
          type: 'pas',
          items: [
            ['Open the Panel tab', 'On the left, ten pieces and all your settings.'],
            ['Suggest a panel', 'The button makes one at once. Click again for another.'],
            ['Drag', 'A setting becomes a knob. Place it, stretch it, pick its colour.'],
            ['Try it', 'The Try it button plays the panel without moving it.'],
          ],
        },
        {
          type: 'faces',
          items: [
            { src: 'piste-rolling-acid', nom: 'Rolling Acid', mot: 'One huge knob, one rhythm.', son: 'p-rolling-acid', ecoute: 'Rolling Acid' },
            { src: 'piste-living-wall', nom: 'Living Wall', mot: 'A wall that breathes.', son: 'p-living-wall', ecoute: 'Living Wall' },
            { src: 'piste-little-machine', nom: 'Little Machine', mot: 'A little drum machine.', son: 'p-little-machine', ecoute: 'Little Machine' },
            { src: 'effet-dub-echo', nom: 'Dub Echo', mot: 'An effect, in Patch FX.', son: 'p-fx-dub-echo', ecoute: 'Dub Echo' },
          ],
        },
        { type: 'astuce', texte: 'Not in the mood to draw? Right-click a knob in the workshop: it goes to the track. Eight at most.' },
      ],
    },
    {
      id: 'image',
      court: 'Picture',
      titre: 'The picture',
      slogan: 'Sound you can watch.',
      blocs: [
        { type: 'film', src: 'images', alt: 'Six Patch pictures played one after another, with Little Machine', mesure: [1600, 900] },
        {
          type: 'texte',
          p: ['Twenty-two pictures ready to go. One click adds it to the diagram, without touching the sound. Bands listens and moves it: low, mid, high, hit.'],
        },
        { type: 'image', src: 'image', alt: 'The Picture tab: the live picture and the twenty-two ready-made ones', mesure: [2098, 1060] },
        {
          type: 'gestes',
          items: [
            ['Drag in the picture', 'The first Pad of the diagram: sound and picture in one move.'],
            ['Double-click, or Full screen', 'For a projector. Esc to come back.'],
            ['Photo', 'Your picture or a folder: PNG, JPG.'],
            ['Word', 'Your name, huge.'],
          ],
        },
        { type: 'astuce', texte: 'Calm is on: three big flashes a second, no more. Leave it on in front of a crowd, some people are sensitive to them.' },
      ],
    },
    {
      id: 'plugin',
      court: 'Your plugin',
      titre: 'Your plugin',
      slogan: 'Your diagram, your panel, your name.',
      blocs: [
        {
          type: 'pas',
          items: [
            ['Finish your panel', 'Or leave the diagram, that works too.'],
            ['Make it a plugin', 'The button is in the Panel tab. Give it a name.'],
            ['Find it', 'Browser, right at the bottom: “Your plugins”. Drag it like the others, it keeps its own presets.'],
          ],
        },
        { type: 'astuce', texte: 'A session keeps your plugin whole: it opens even on another computer.' },
      ],
    },
    {
      id: 'faire',
      court: 'How to',
      titre: 'How to',
      slogan: 'Five ideas to wire right now.',
      blocs: [
        {
          type: 'comment',
          titre: '1. An acid bass',
          src: 'h-acide',
          alt: 'Osc, Ladder, Amp and two envelopes',
          mesure: [1267, 554],
          pas: [
            ['The body', 'Osc on Saw, -12 st. Ladder: 300 Hz, Res 74, Drive 12. Then Amp and Out. An Env on Level.'],
            ['The squelch', 'A second Env: Decay 220 ms, Sustain 0. To Freq, dosed at +36 st.'],
            ['It plays itself', 'Euclid triggers the Env and a Random. Random goes through Scale, then to Tune.'],
          ],
          sons: [
            { id: 'h-acide-1', nom: 'The body' },
            { id: 'h-acide-2', nom: 'The squelch' },
            { id: 'h-acide-3', nom: 'By itself' },
          ],
        },
        {
          type: 'comment',
          titre: '2. A melody that writes itself',
          src: 'h-seul',
          alt: 'Clock and Chaos drive two bodies, glass and wood',
          mesure: [1267, 554],
          pas: [
            ['A metronome', 'Clock at 1/8, its gate to In of a Body on Glass.'],
            ['Notes', 'Chaos into Scale, Penta Minor. Its pitch goes to Tune.'],
            ['A duet', 'A Body on Wood every third hit, with Divide. Delay, Space, and let it run.'],
          ],
          sons: [
            { id: 'h-seul-1', nom: 'The hit' },
            { id: 'h-seul-2', nom: 'The notes' },
            { id: 'h-seul-3', nom: 'The duet' },
          ],
        },
        {
          type: 'comment',
          titre: '3. A kick',
          src: 'h-kick',
          alt: 'A sine, a pitch drop, a click and a Drive',
          mesure: [1267, 554],
          pas: [
            ['The thump', 'Osc on Sine, -24 st. Env on the Amp: Decay 420 ms, Sustain 0.'],
            ['The drop', 'A 90 ms Env to Tune, +38 st. That is the punch.'],
            ['The click', 'Noise and a 16 ms Env. A Drive on the thump.'],
          ],
          sons: [
            { id: 'h-kick-1', nom: 'The thump' },
            { id: 'h-kick-2', nom: 'The drop' },
            { id: 'h-kick-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '4. Chords that talk',
          src: 'effet-say-something',
          alt: 'Say Something, in Patch FX',
          mesure: [1052, 672],
          pas: [
            ['The mouth', 'Patch FX: In, Vowel, Out. Focus 60, Mix 85.'],
            ['It moves', 'An LFO at 1/2 to Vowel, dosed at 80 %.'],
            ['It chatters', 'A Random at 1/8 instead, Smooth 40. And a Delay.'],
          ],
          sons: [
            { id: 'h-parle-1', nom: 'One vowel' },
            { id: 'h-parle-2', nom: 'It moves' },
            { id: 'h-parle-3', nom: 'It chatters' },
          ],
        },
        {
          type: 'comment',
          titre: '5. A pad that pumps',
          src: 'effet-trance-gate',
          alt: 'Trance Gate, in Patch FX',
          mesure: [1760, 672],
          pas: [
            ['A level', 'Patch FX: In, Amp, Out.'],
            ['The pump', 'An LFO on Up, 1/4, 0 to 1, to Level. As if under a kick.'],
            ['The chopper', 'Euclid instead, 9 hits out of 16. Smooth in between, or it clicks.'],
          ],
          sons: [
            { id: 'h-respire-1', nom: 'Before' },
            { id: 'h-respire-2', nom: 'The pump' },
            { id: 'h-respire-3', nom: 'The chopper' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your first diagram',
      slogan: 'A rolling bass, in seven steps.',
      blocs: [
        { type: 'film', src: 'construire', alt: 'The diagram builds up, module after module', mesure: [1600, 698] },
        {
          type: 'texte',
          p: ['Click Empty among the starting points, then enlarge. Hear each step, then do it.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A sound', texte: 'Raw, no end to the note.', regle: 'Osc on Saw, Tune -12. To Out.' },
            { son: 'pas-2', titre: 'A shape', texte: 'The note starts and ends.', regle: 'Amp in between. Env to Level: Decay 420 ms, Sustain 35.' },
            { son: 'pas-3', titre: 'A filter', texte: 'Dark.', regle: 'Filter on Low 24: 420 Hz, Res 45, Drive 6.' },
            { son: 'pas-4', titre: 'A gesture', texte: 'Every note opens up.', regle: 'The same Env to Freq, dosed at +26 st.' },
            { son: 'pas-5', titre: 'Weight', texte: 'An octave under your feet.', regle: 'An Osc on Sine, -24. Mix of both, Blend 38.' },
            { son: 'pas-6', titre: 'A line', texte: 'Hold one note, it rolls.', regle: 'Steps, 16 steps. Value to Tune, Gate to the Env.' },
            { son: 'pas-7', titre: 'Air', texte: 'And it is done.', regle: 'Delay before Out: dotted 1/8, from ear to ear.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it. Or make it a plugin.' },
      ],
    },
    {
      id: 'sons',
      court: 'Presets',
      titre: '53 presets',
      slogan: 'Each shows one idea. Open it and look.',
      blocs: [
        {
          type: 'presets',
          familles: [
            { nom: 'Basses', mot: '5', sons: PATCH_PRESETS[0] },
            { nom: 'Plucks', mot: '2', sons: PATCH_PRESETS[1] },
            { nom: 'Pads', mot: '3', sons: PATCH_PRESETS[2] },
            { nom: 'Sequences', mot: '3', sons: PATCH_PRESETS[3] },
            { nom: 'Percussion', mot: '3', sons: PATCH_PRESETS[4] },
            { nom: 'Textures', mot: '2', sons: PATCH_PRESETS[5] },
            { nom: 'Keys', mot: '2', sons: PATCH_PRESETS[6] },
            { nom: 'Images', mot: '4', sons: PATCH_PRESETS[7] },
            { nom: 'Echoes, effect', mot: '4', cle: 'fx', sons: PATCH_PRESETS[8] },
            { nom: 'Filters, effect', mot: '4', cle: 'fx', sons: PATCH_PRESETS[9] },
            { nom: 'Motion, effect', mot: '4', cle: 'fx', sons: PATCH_PRESETS[10] },
            { nom: 'Broken, effect', mot: '3', cle: 'fx', sons: PATCH_PRESETS[11] },
            { nom: 'Modulation, effect', mot: '2', cle: 'fx', sons: PATCH_PRESETS[12] },
            { nom: 'Images, effect', mot: '12', cle: 'fx', sons: PATCH_PRESETS[13] },
          ],
        },
      ],
    },
    {
      id: 'choisir',
      court: 'Patch or not?',
      titre: 'Patch or not?',
      slogan: 'Sometimes another one is faster.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['A bass, right now', 'Bass. Pick a style, it is ready.'],
            ['A classic synth', 'Tandem. Everything is already wired.'],
            ['A huge pad', 'Limbo. It was made for it.'],
            ['A sound nobody has', 'Patch.'],
            ['An effect that does not exist', 'Patch FX.'],
            ['A picture for a live set', 'Patch, Picture tab.'],
          ],
        },
      ],
    },
    {
      id: 'coince',
      court: 'Stuck?',
      titre: 'Stuck?',
      slogan: 'Follow the cable.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['Nothing comes out.', 'What does not reach Out is not heard, and its name fades.'],
            ['The note never stops.', 'An Env is missing on Level of an Amp.'],
            ['The cable refuses.', 'A picture only goes into a picture. Everything else mixes.'],
            ['“Output protected”', 'The sound was getting dangerous. Lower a Feedback or a Res.'],
            ['It plays out of tune by itself.', 'Slip a Scale between the movement and Tune.'],
            ['The picture stays black.', 'It needs a Screen at the end, just one.'],
          ],
        },
      ],
    },
    {
      id: 'reglages',
      court: 'Modules',
      titre: '81 modules',
      slogan: 'Every one, with its settings, in the words of the app.',
      blocs: [
        {
          type: 'texte',
          p: ['Click a family to open it.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'The workshop and the cables', ids: PATCH_REGLAGES.atelier },
            { nom: 'Sources', ids: PATCH_REGLAGES.sources },
            { nom: 'Sound', ids: PATCH_REGLAGES.son },
            { nom: 'Motion', ids: PATCH_REGLAGES.mouvement },
            { nom: 'Logic', ids: PATCH_REGLAGES.logique },
            { nom: 'Your hands', ids: PATCH_REGLAGES.mains },
            { nom: 'Picture', ids: PATCH_REGLAGES.image },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'The batman of the app.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Patch was born on Christmas Day 2026. By that evening it had sixty modules, panels to draw and pictures.',
            'Two days later it was redone to be fast: blocks, Surprise, Mutate, and a live diagram even in the track.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              'December 31, 2026',
              '1.2.1434',
              'The “Maudite Machine” preset.',
            ],
            [
              'December 27, 2026',
              '1.1.1085',
              'Blocks, Surprise, Mutate, the console at the bottom.',
            ],
            [
              'December 25, 2026',
              '1.1.747',
              'The fractals. 81 modules.',
            ],
            [
              'December 25, 2026',
              '0.1.559',
              'Patch arrives.',
            ],
          ],
        },
      ],
    },
    {
      id: 'mot',
      court: 'A word',
      titre: 'A word',
      slogan: 'from the one who wanted it.',
      blocs: [
        {
          type: 'note',
          p: [
            'I wanted something close to modular: invent my own sounds, and make something big.',
            'And draw the plugin myself. And have the picture move along.',
            'It is the batman of my app. Click Surprise, and go from there.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
