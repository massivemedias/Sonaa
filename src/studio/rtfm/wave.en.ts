/* LE GUIDE DE WAVE, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/wave.json), jamais recopies ici. */

import { WAVE_AFFICHE, WAVE_PRESETS, WAVE_REGLAGES } from './wave.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Wave, in English
export const WAVE_EN: Guide = {
  titreSeo: 'Wave, the full guide: the wavetable synth · Sonaa Studio RTFM',
  description: 'The full manual for Wave: 245 wavetables in 3D relief, samples and grains, FM, filters, LFOs to link, five how-tos and 194 sounds to hear.',
  affiche: WAVE_AFFICHE,
  slogan: 'Sound in relief.',
  phrase: 'A wavetable is a landscape. Wave shows it to you in 3D, and you walk through it.',
  vedette: {
    id: 'p-growler',
    nom: 'Hear Growler',
    mot: 'The sound Wave arrives with.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'Drop it, play, drag the relief.',
      blocs: [
        { type: 'film', src: 'relief', alt: 'Growler playing: the white crest moves through the relief', mesure: [1600, 434] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Wave. Drag it onto a MIDI track.'],
            ['Pick a sound', 'Two menus in the bar: the family, then the sound.'],
            ['Drag the relief', 'Sideways: the tone changes. That is Position.'],
            ['Pull a gesture', 'Dark or bright, short or long. Six words are enough.'],
          ],
        },
        { type: 'astuce', texte: 'Lost? Click Random: it crosses two sounds of the same family. Cmd Z brings yours back.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'Left to right, like the sound.',
      blocs: [
        {
          type: 'texte',
          p: ['Four oscillators make the sound. The relief shows the one you pick. On the right, the gestures and six tiles to open.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'The face of Wave, numbered: sounds, oscillators, table, relief, rail, gestures, tiles, random',
          mesure: [2480, 672],
          zones: [
            { nom: 'Sounds', texte: 'The family, then the sound.', chapitre: 'sons', repere: [38, 3.5] },
            { nom: 'A, B, C, D', texte: 'A + turns one more on.', chapitre: 'melange', repere: [8, 42] },
            { nom: 'The table', texte: '245, in 14 families.', chapitre: 'relief', repere: [31, 13] },
            { nom: 'The relief', texte: 'The white crest is what you hear.', chapitre: 'relief', repere: [31, 48] },
            { nom: 'The rail', texte: 'Position. The band: where an LFO takes it.', chapitre: 'relief', repere: [31, 94] },
            { nom: 'Six gestures', texte: 'The whole sound at once.', chapitre: 'gestes', repere: [73, 31] },
            { nom: 'Six tiles', texte: 'One click opens the page.', chapitre: 'filtre', repere: [52, 75] },
            { nom: 'Space', texte: 'Chorus, delay, reverb.', chapitre: 'espace', repere: [95.5, 75] },
            { nom: 'Random', texte: 'A new sound, never silent.', chapitre: 'gestes', repere: [97, 3.5] },
          ],
        },
      ],
    },
    {
      id: 'relief',
      court: 'Relief',
      titre: 'The relief',
      slogan: 'One crest, one wave.',
      blocs: [
        { type: 'film', src: 'position', alt: 'Position goes from one end of the Vowels table to the other', mesure: [1600, 434] },
        {
          type: 'texte',
          p: ['A table is a row of waves, one behind the other. Position says which one you hear. Move it and the sound talks.'],
        },
        {
          type: 'sons',
          titre: 'The same table, Growl',
          sons: [
            { id: 'o-debut', nom: '0 %', mot: 'The first wave.' },
            { id: 'o-milieu', nom: '50 %', mot: 'Halfway.' },
            { id: 'o-fin', nom: '100 %', mot: 'The last one.' },
            { id: 'o-voyage', nom: 'Travelling', mot: 'An LFO walks through it.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Drag sideways', 'Position.'],
            ['Drag up and down', 'Warp, when there is one. Otherwise the level.'],
            ['The wheel', 'Turns the landscape.'],
            ['Right-click', 'Pick the table, or another drawing.'],
          ],
        },
        {
          type: 'sons',
          titre: 'One table per family',
          sons: [
            { id: 'tab-saw-square', nom: 'Saw Square', mot: 'Basics.' },
            { id: 'tab-eighties-poly', nom: 'Eighties Poly', mot: 'Vintage.' },
            { id: 'tab-gospel', nom: 'Gospel', mot: 'Harmonics.' },
            { id: 'tab-fm-glass', nom: 'FM Glass', mot: 'FM.' },
            { id: 'tab-vowels', nom: 'Vowels', mot: 'Formants.' },
            { id: 'tab-phaser-saw', nom: 'Phaser Saw', mot: 'Filters.' },
            { id: 'tab-sync-saw', nom: 'Sync Saw', mot: 'Sync.' },
            { id: 'tab-tear', nom: 'Tear', mot: 'Distortion.' },
            { id: 'tab-cello', nom: 'Cello', mot: 'Instruments.' },
            { id: 'tab-gamelan', nom: 'Gamelan', mot: 'Metal.' },
            { id: 'tab-chip-arp', nom: 'Chip Arp', mot: 'Digital.' },
            { id: 'tab-fractal', nom: 'Fractal', mot: 'Complex.' },
            { id: 'tab-reese', nom: 'Reese', mot: 'Bass.' },
            { id: 'tab-radio', nom: 'Radio', mot: 'Noise.' },
          ],
        },
        {
          type: 'comment',
          titre: 'Warp: bend the wave',
          src: 'case-osc-a',
          alt: 'The page of an oscillator: Table, Warp, knobs and envelope',
          mesure: [2480, 672],
          pas: [
            ['Open', 'Click an oscillator, its page comes up.'],
            ['Pick', 'A Warp in the list, then set how much.'],
            ['Listen', 'The same wave, with Warp going up and down.'],
          ],
          sons: [
            { id: 'wa-off', nom: 'Off', mot: 'As it is.' },
            { id: 'wa-sync', nom: 'Sync', mot: 'It restarts early: it screams.' },
            { id: 'wa-formant', nom: 'Formant', mot: 'A mouth.' },
            { id: 'wa-pulse', nom: 'Pulse', mot: 'Thinner.' },
            { id: 'wa-bend', nom: 'Bend', mot: 'Leaning.' },
            { id: 'wa-fold', nom: 'Fold', mot: 'Folded on itself.' },
            { id: 'wa-crush', nom: 'Crush', mot: 'In steps.' },
            { id: 'wa-noise', nom: 'Noise', mot: 'It crumbles.' },
          ],
        },
        { type: 'astuce', texte: 'Got a table of your own? Drop the file on an oscillator.' },
      ],
    },
    {
      id: 'matiere',
      court: 'Samples',
      titre: 'Samples and grains',
      slogan: 'A real sound instead of the wave.',
      blocs: [
        { type: 'image', src: 'case-sample', alt: 'A piano played as a sample', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Each oscillator reads a table, a sample or grains. Sixteen sounds come with it, or drop your own: it plays in tune across the keyboard.'],
        },
        {
          type: 'sons',
          titre: 'All sixteen',
          sons: [
            { id: 'sa-choir', nom: 'Choir' },
            { id: 'sa-voice', nom: 'Voice' },
            { id: 'sa-whisper', nom: 'Whisper' },
            { id: 'sa-strings', nom: 'Strings' },
            { id: 'sa-cello', nom: 'Cello' },
            { id: 'sa-flute', nom: 'Flute' },
            { id: 'sa-piano', nom: 'Piano' },
            { id: 'sa-music-box', nom: 'Music Box' },
            { id: 'sa-glass', nom: 'Glass' },
            { id: 'sa-gong', nom: 'Gong' },
            { id: 'sa-rain', nom: 'Rain' },
            { id: 'sa-vinyl', nom: 'Vinyl' },
            { id: 'sa-wind', nom: 'Wind' },
            { id: 'sa-tape-chord', nom: 'Tape Chord' },
            { id: 'sa-modem', nom: 'Modem' },
            { id: 'sa-drum-loop', nom: 'Drum Loop' },
          ],
        },
        {
          type: 'comment',
          titre: 'Grains: the same voice, in pieces',
          src: 'case-grains',
          alt: 'A voice in grains',
          mesure: [2480, 672],
          pas: [],
          sons: [
            { id: 'gr-sample', nom: 'Sample', mot: 'Whole.' },
            { id: 'gr-gros', nom: 'Big grains', mot: 'Size 220 ms: you still know it.' },
            { id: 'gr-petits', nom: 'Small grains', mot: 'Size 22 ms: it buzzes.' },
            { id: 'gr-gel', nom: 'Frozen', mot: 'Speed at 0: it never ends.' },
            { id: 'gr-nuage', nom: 'Cloud', mot: 'Spray, Tune and Width up.' },
          ],
        },
        { type: 'astuce', texte: 'Your own file can be up to 60 seconds. Root says its original note.' },
      ],
    },
    {
      id: 'melange',
      court: 'FM',
      titre: 'Four of them',
      slogan: 'Side by side, or one inside the other.',
      blocs: [
        {
          type: 'sons',
          titre: 'Adding',
          sons: [
            { id: 'mix-un', nom: 'A alone' },
            { id: 'mix-deux', nom: 'A + B', mot: 'B detuned: Fine 12.' },
            { id: 'mix-sub', nom: 'A + B + C', mot: 'C: Sub, an octave below.' },
            { id: 'mix-quatre', nom: 'All four', mot: 'D: a choir on top.' },
          ],
        },
        { type: 'image', src: 'case-matrice', alt: 'The matrix: ready-made setups on top, FM below, links on the right', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['FM: one oscillator shakes another very fast. Matrix page, eleven ready-made setups; one click sets one. A box says how much B shakes A.'],
        },
        {
          type: 'sons',
          titre: 'B into A',
          sons: [
            { id: 'fm-non', nom: 'Without', mot: 'A round wave.' },
            { id: 'fm-peu', nom: '18 %', mot: 'It lights up.' },
            { id: 'fm-fort', nom: '55 %', mot: 'It bites.' },
            { id: 'fm-coarse2', nom: 'B an octave up', mot: 'Coarse 2: hollow.' },
            { id: 'fm-pince', nom: 'Plucked', mot: 'A short envelope on B.' },
            { id: 'fm-cloche', nom: 'Bell', mot: 'B off the note.' },
            { id: 'fm-deux', nom: 'C > B > A', mot: 'One more level.' },
            { id: 'fm-retour', nom: 'Feedback', mot: 'A shakes itself.' },
          ],
        },
        { type: 'astuce', texte: 'An oscillator that shakes another does not need to be heard: lower its Out.' },
      ],
    },
    {
      id: 'filtre',
      court: 'Filter',
      titre: 'The filters',
      slogan: 'Two, and four characters.',
      blocs: [
        { type: 'image', src: 'case-filtre', alt: 'The Filter page: one dot to drag on the curve', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Drag the dot: sideways is Freq, up and down is Res. The second curve shows how far the envelope takes it.'],
        },
        {
          type: 'sons',
          titre: 'Seven types',
          sons: [
            { id: 'f-lp-12', nom: 'LP 12', mot: 'Closes gently.' },
            { id: 'f-lp-24', nom: 'LP 24', mot: 'Closes for real.' },
            { id: 'f-bp-12', nom: 'BP 12', mot: 'Keeps the middle.' },
            { id: 'f-bp-24', nom: 'BP 24', mot: 'Narrower.' },
            { id: 'f-hp-12', nom: 'HP 12', mot: 'Takes the lows out.' },
            { id: 'f-hp-24', nom: 'HP 24', mot: 'Nothing of them left.' },
            { id: 'f-notch', nom: 'Notch', mot: 'Digs a hole.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Four circuits, same setting',
          sons: [
            { id: 'ci-clean', nom: 'Clean', mot: 'Clean.' },
            { id: 'ci-warm', nom: 'Warm', mot: 'It rounds off.' },
            { id: 'ci-scream', nom: 'Scream', mot: 'It howls.' },
            { id: 'ci-ladder', nom: 'Ladder', mot: 'It sings.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Two filters together',
          sons: [
            { id: 'ro-serial', nom: 'Serial', mot: 'One after the other.' },
            { id: 'ro-parallel', nom: 'Parallel', mot: 'Side by side.' },
            { id: 'ro-split', nom: 'Split', mot: 'Each has its oscillators.' },
          ],
        },
      ],
    },
    {
      id: 'bouger',
      court: 'Motion',
      titre: 'Make it move',
      slogan: 'A source, a click, a target.',
      blocs: [
        { type: 'image', src: 'relier', alt: 'Link is on: everything that can move lights up', mesure: [2480, 672] },
        {
          type: 'pas',
          items: [
            ['Link', 'This button sits next to every envelope and every LFO.'],
            ['Click a target', 'Anything lit can move. You can change pages.'],
            ['Drag', 'Without letting go, up and down: how much.'],
            ['Esc', 'Done. Twelve links at most.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Growl, step by step',
          sons: [
            { id: 're-un', nom: 'Still' },
            { id: 're-deux', nom: 'LFO 1 > Position', mot: 'In eighths, it growls.' },
            { id: 're-trois', nom: 'LFO 2 > Filter', mot: 'And it opens, slowly.' },
          ],
        },
        {
          type: 'comment',
          titre: 'One LFO, five moods',
          src: 'case-lfo',
          alt: 'The two LFOs and what they move',
          mesure: [2480, 672],
          pas: [],
          sons: [
            { id: 'l-rien', nom: 'Without' },
            { id: 'l-temps', nom: 'On the beat', mot: 'Sync, 1/4.' },
            { id: 'l-vite', nom: 'Random', mot: '1/16: at random.' },
            { id: 'l-derive', nom: 'Drift', mot: 'It drifts, off the clock.' },
            { id: 'l-carre', nom: 'Square', mot: 'On Volume: it chops.' },
          ],
        },
        {
          type: 'comment',
          titre: 'Three envelopes to drag',
          src: 'case-env',
          alt: 'Three envelopes to drag: Volume, Env 2, Env 3',
          mesure: [2480, 672],
          pas: [],
          sons: [
            { id: 'x-court', nom: 'Short', mot: 'Sustain at zero.' },
            { id: 'x-long', nom: 'Long', mot: 'It lingers.' },
            { id: 'x-lent', nom: 'Slow', mot: 'A one-second Attack.' },
            { id: 'x-rythme', nom: 'In rhythm', mot: 'Env 2 in 1/16 mode: it restarts by itself.' },
          ],
        },
      ],
    },
    {
      id: 'voix',
      court: 'Voices',
      titre: 'The voices',
      slogan: 'One note, or a crowd.',
      blocs: [
        { type: 'image', src: 'case-voix', alt: 'The Voices page', mesure: [2480, 672] },
        {
          type: 'sons',
          titre: 'Unison: six crowds',
          sons: [
            { id: 'u-off', nom: 'Off', mot: 'A single voice.' },
            { id: 'u-classic', nom: 'Classic', mot: 'Detuned, wide.' },
            { id: 'u-drift', nom: 'Drift', mot: 'Each one floats.' },
            { id: 'u-shimmer', nom: 'Shimmer', mot: 'Octaves shine.' },
            { id: 'u-position', nom: 'Position', mot: 'Each its own wave.' },
            { id: 'u-phase', nom: 'Phase', mot: 'Wide without detune.' },
            { id: 'u-random', nom: 'Random', mot: 'Every note differs.' },
          ],
        },
        {
          type: 'sons',
          titre: 'A tied line',
          sons: [
            { id: 'v-poly', nom: 'Poly', mot: 'Notes pile up.' },
            { id: 'v-mono', nom: 'Mono', mot: 'One at a time, restarting.' },
            { id: 'v-legato', nom: 'Legato', mot: 'A single note that slides.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Pitch: the drop at the start',
          sons: [
            { id: 'p-chute-non', nom: 'Without' },
            { id: 'p-chute', nom: '+30 st', mot: 'It falls in 45 ms: a kick.' },
          ],
        },
      ],
    },
    {
      id: 'gestes',
      court: 'Gestures',
      titre: 'Six gestures',
      slogan: 'The whole sound, in one pull.',
      blocs: [
        { type: 'film', src: 'gestes', alt: 'The six gestures pulled one after another', mesure: [1600, 434] },
        {
          type: 'texte',
          p: ['A gesture turns several settings at once. In the middle, it changes nothing. Double-click: back there.'],
        },
        {
          type: 'sons',
          titre: 'The starting sound',
          sons: [
            { id: 'g-rien', nom: 'All in the middle' },
          ],
        },
        {
          type: 'sons',
          titre: 'Dark / Bright',
          sons: [
            { id: 'g-bright-moins', nom: 'Dark' },
            { id: 'g-bright-plus', nom: 'Bright' },
          ],
        },
        {
          type: 'sons',
          titre: 'Short / Long',
          sons: [
            { id: 'g-long-moins', nom: 'Short' },
            { id: 'g-long-plus', nom: 'Long' },
          ],
        },
        {
          type: 'sons',
          titre: 'Soft / Biting',
          sons: [
            { id: 'g-bite-moins', nom: 'Soft' },
            { id: 'g-bite-plus', nom: 'Biting' },
          ],
        },
        {
          type: 'sons',
          titre: 'Thin / Fat',
          sons: [
            { id: 'g-thick-moins', nom: 'Thin' },
            { id: 'g-thick-plus', nom: 'Fat' },
          ],
        },
        {
          type: 'sons',
          titre: 'Calm / Alive',
          sons: [
            { id: 'g-alive-moins', nom: 'Calm' },
            { id: 'g-alive-plus', nom: 'Alive' },
          ],
        },
        {
          type: 'sons',
          titre: 'Near / Far',
          sons: [
            { id: 'g-space-moins', nom: 'Near' },
            { id: 'g-space-plus', nom: 'Far' },
          ],
        },
        { type: 'astuce', texte: 'A gesture can be modulated too: Map and automation take it.' },
      ],
    },
    {
      id: 'espace',
      court: 'Space',
      titre: 'Space',
      slogan: 'Three effects at the output.',
      blocs: [
        { type: 'image', src: 'case-espace', alt: 'The Space page', mesure: [2480, 672] },
        {
          type: 'sons',
          titre: 'The same phrase',
          sons: [
            { id: 'e-sec', nom: 'Dry' },
            { id: 'e-chorus', nom: 'Chorus', mot: 'Wider.' },
            { id: 'e-delay', nom: 'Delay', mot: 'In dotted eighths.' },
            { id: 'e-reverb', nom: 'Reverb', mot: 'A 3.5 s room.' },
            { id: 'e-shimmer', nom: 'Shimmer', mot: 'An octave takes off.' },
          ],
        },
        { type: 'astuce', texte: 'At zero, an effect costs nothing and changes nothing.' },
      ],
    },
    {
      id: 'grand',
      court: 'Large',
      titre: 'Full size',
      slogan: 'A giant relief, eight tabs.',
      blocs: [
        { type: 'film', src: 'grand', alt: 'The large view of Wave, tab after tab', mesure: [1600, 1106] },
        {
          type: 'texte',
          p: ['The two-point button enlarges it. On the right: the exact wave, its harmonics, and what comes out. Essentials keeps what you use all the time.'],
        },
      ],
    },
    {
      id: 'faire',
      court: 'How to',
      titre: 'How to',
      slogan: 'Five things you want fast.',
      blocs: [
        {
          type: 'comment',
          titre: '1. A bass that growls in time',
          src: 'case-lfo',
          alt: 'A LFO locked to the tempo moves Position',
          mesure: [2480, 672],
          pas: [
            ['The table', 'A: Growl, Position 20.'],
            ['The LFO', 'LFO 1: Sync, 1/8. Link, then Position, +40.'],
            ['The filter', 'Scream, Freq 800, Res 38, Drive 8. Link LFO 1 to it too, +20.'],
            ['The low end', 'B: Sub, Coarse 0.5, Level -4. Mono.'],
          ],
          sons: [
            { id: 'h-grogne-1', nom: 'The table' },
            { id: 'h-grogne-2', nom: 'The LFO' },
            { id: 'h-grogne-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '2. An FM bell',
          src: 'case-osc-b',
          alt: 'The page of B, its envelope and its Out at zero',
          mesure: [2480, 672],
          pas: [
            ['A and B', 'Shapes, both of them. B: Coarse 7, Out all the way down.'],
            ['B into A', 'Matrix, FM, box B to A: 32%.'],
            ['The envelope of B', 'Decay 500 ms, Sustain at zero: the shine fades.'],
            ['The air', 'Volume: Decay 1.6 s. Reverb 35.'],
          ],
          sons: [
            { id: 'h-cloche-1', nom: 'A alone' },
            { id: 'h-cloche-2', nom: 'B into A' },
            { id: 'h-cloche-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '3. A pad from any sound',
          src: 'case-grains',
          alt: 'A sound in grains, in A',
          mesure: [2480, 672],
          pas: [
            ['Your sound', 'Drop it on A. Here, Piano.'],
            ['Grains', 'Speed 0, Position 20, Size 160 ms, Density 45, Spray 12.'],
            ['Wide', 'Width 90. Attack 900 ms, Release 1.8 s.'],
            ['Far', 'Freq 3 kHz. Reverb 45, Shimmer 35, Chorus 25.'],
          ],
          sons: [
            { id: 'h-nappe-1', nom: 'The piano' },
            { id: 'h-nappe-2', nom: 'In grains' },
            { id: 'h-nappe-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '4. A kick',
          src: 'case-voix',
          alt: 'Pitch and Fall are on the Voices page',
          mesure: [2480, 672],
          pas: [
            ['A round wave', 'A: Shapes, Coarse 0.5. Volume: Decay 340 ms, Sustain at zero.'],
            ['The drop', 'Voices: Pitch +34, Fall 38 ms.'],
            ['The click', 'B: Noise, Level -14, Decay 18 ms, Sustain at zero.'],
            ['The weight', 'Filter: Warm, Drive 9.'],
          ],
          sons: [
            { id: 'h-kick-1', nom: 'The wave' },
            { id: 'h-kick-2', nom: 'The drop' },
            { id: 'h-kick-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '5. Play it by hand',
          src: 'case-matrice',
          alt: 'The matrix: a column per source, a row per target',
          mesure: [2480, 672],
          pas: [
            ['The mod wheel', 'Matrix: Wheel column, A Position row, and drag.'],
            ['The force', 'Vel column, Filter 1 Freq row: play hard, it opens.'],
            ['With MPE', 'Slide opens the filter, pressure raises the level. Nothing to link.'],
            ['Hold', 'The note stays. Both hands are free to pull.'],
          ],
          sons: [],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your sound',
      slogan: 'A bass in six steps.',
      blocs: [
        {
          type: 'texte',
          p: ['Hear each step, then do it. Right-click, Init: start from nothing.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A table', texte: 'Bare.', regle: 'A: Reese, Position 30. Mono. Volume: Release 90 ms.' },
            { son: 'pas-2', titre: 'A sub', texte: 'The floor.', regle: 'B: Sub, Coarse 0.5, Level -5.' },
            { son: 'pas-3', titre: 'The filter', texte: 'It opens on every note.', regle: 'Ladder, Freq 260, Res 32, Drive 7, Env 45. Env 2: Decay 240 ms.' },
            { son: 'pas-4', titre: 'The note', texte: 'Shorter, and sensitive.', regle: 'Volume: Decay 500 ms, Sustain -8. Velocity to Filter 1 Freq: +15.' },
            { son: 'pas-5', titre: 'The journey', texte: 'The relief moves, over two bars.', regle: 'LFO 1: Triangle, Sync, 2, Retrig off. To A Position: +50.' },
            { son: 'pas-6', titre: 'Space', texte: 'There is your bass.', regle: 'Unison Drift, 3 copies, 25%. Delay 14, 1/8 D, Back 35. Reverb 8.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it.' },
      ],
    },
    {
      id: 'sons',
      court: 'Presets',
      titre: '194 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['Ten families. The next one starts by itself.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: 'Basses', mot: 'Low end that moves.', sons: WAVE_PRESETS[0][1] },
            { nom: 'Leads', mot: 'In front of the mix.', sons: WAVE_PRESETS[1][1] },
            { nom: 'Pads', mot: 'Carpets.', sons: WAVE_PRESETS[2][1] },
            { nom: 'Textures', mot: 'Places.', sons: WAVE_PRESETS[3][1] },
            { nom: 'Sequences', mot: 'Hold a chord, it plays.', sons: WAVE_PRESETS[4][1] },
            { nom: 'Plucks', mot: 'Short.', sons: WAVE_PRESETS[5][1] },
            { nom: 'Keys', mot: 'For both hands.', sons: WAVE_PRESETS[6][1] },
            { nom: 'Orchestra', mot: 'Real instruments, remade.', sons: WAVE_PRESETS[7][1] },
            { nom: 'Percussion', mot: 'A whole drum machine.', sons: WAVE_PRESETS[8][1] },
            { nom: 'Effects', mot: 'For transitions.', sons: WAVE_PRESETS[9][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Its cousins',
      slogan: 'If you already know these.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'PPG Wave', pareil: 'The one that launched wavetables.', ici: 'Position is the same journey.' },
            { nom: 'Xfer Serum', pareil: 'A table in 3D, LFOs to link.', ici: 'Four oscillators, and FM between all of them.' },
            { nom: 'Ableton Wavetable', pareil: 'Two filters, a matrix.', ici: 'The matrix is in the tile of the same name.' },
            { nom: 'Yamaha DX7', pareil: 'One oscillator shakes another.', ici: 'Eleven setups, and any wave.' },
          ],
          mention: 'These names belong to their owners. We compare ideas to help you find your way: neither the sounds nor compatibility were tested.',
        },
      ],
    },
    {
      id: 'coince',
      court: 'Stuck?',
      titre: 'Stuck?',
      slogan: 'It is often a detail.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['The relief does not move.', 'Nothing is linked to Position. Or another oscillator is the one moving: click it.'],
            ['Warp is dim.', 'Pick a type in the list first, next to it.'],
            ['An oscillator is silent.', 'Its Out is at zero: it is there to shake another one. Raise Out.'],
            ['Only one note comes out.', 'Voices: it is in Mono or Legato. Click Poly.'],
            ['The note will not stop.', 'Hold is on, at the top right.'],
          ],
        },
      ],
    },
    {
      id: 'reglages',
      court: 'Settings',
      titre: 'Settings',
      slogan: 'Every one, in the words of the app.',
      blocs: [
        {
          type: 'texte',
          p: ['Click a group to open it.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'The wave', ids: WAVE_REGLAGES.onde },
            { nom: 'Samples and grains', ids: WAVE_REGLAGES.sample },
            { nom: 'FM', ids: WAVE_REGLAGES.fm },
            { nom: 'The filters', ids: WAVE_REGLAGES.filtre },
            { nom: 'Envelopes, LFOs, links', ids: WAVE_REGLAGES.mouvement },
            { nom: 'The voices', ids: WAVE_REGLAGES.voix },
            { nom: 'Gestures', ids: WAVE_REGLAGES.gestes },
            { nom: 'Space', ids: WAVE_REGLAGES.espace },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'The first synth in Sonaa Studio.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Wave is the first synth in the app. Its face was remade several times: too many knobs, too complex.',
            'Three days before the beta, one question: what sets it apart? The answer is in the middle of the screen.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              'December 30, 2026',
              '1.2.1406',
              'The crown knobs.',
            ],
            [
              'December 30, 2026',
              '1.2.1403',
              'The 3D relief, the current face.',
            ],
            [
              'December 29, 2026',
              '1.2.1274',
              'The six gestures, Random, the eight tabs.',
            ],
            [
              'December 25, 2026',
              '0.1.485',
              'Per-note expression, with MPE.',
            ],
            [
              'December 23, 2026',
              '0.1.273',
              'Samples and grains.',
            ],
            [
              'December 23, 2026',
              '0.1.268',
              '141 sounds, Chorus, Delay, Reverb, Shimmer.',
            ],
            [
              'December 23, 2026',
              '0.1.125',
              'It grows to 245 tables.',
            ],
            [
              'December 23, 2026',
              '0.1.12',
              'Wave arrives.',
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
            'I wanted something imposing, not a toy: retro and futuristic.',
            'And to really see the waveform, in 3D, right in your face.',
            'Drag the relief, and hear where it takes you.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
