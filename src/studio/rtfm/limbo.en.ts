/* LE GUIDE DE LIMBO, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/limbo.json), jamais recopies ici. */

import { LIMBO_AFFICHE, LIMBO_PRESETS, LIMBO_REGLAGES } from './limbo.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Limbo, in English
export const LIMBO_EN: Guide = {
  titreSeo: 'Limbo, the full guide: the ambient synth · Sonaa Studio RTFM',
  description: 'The full manual for Limbo: twelve sources, modules, a huge reverb, envelopes that last minutes, the sound map, mutation and 134 sounds to hear.',
  affiche: LIMBO_AFFICHE,
  slogan: 'Sounds that never end.',
  phrase: 'Pads, drones, textures. Hold a note: the sound keeps changing for minutes.',
  vedette: {
    id: 'p-slow-morning',
    nom: 'Hear Slow Morning',
    mot: 'One chord, and it lives on its own.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'Hold a chord.',
      blocs: [
        { type: 'film', src: 'paysage', alt: 'Limbo’s landscape moves while its dot is dragged', mesure: [1600, 610] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Limbo. Drag it onto a MIDI track.'],
            ['Pick a sound', 'The arrows in the bar, or the sound map.'],
            ['Hold a chord', 'For a long time. Hold keeps it for you.'],
            ['Drag the landscape', 'Its dot turns two macros at once.'],
          ],
        },
        { type: 'astuce', texte: 'A short note shows almost nothing. Give it time.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'Three sources, a landscape, one output.',
      blocs: [
        {
          type: 'texte',
          p: ['Sound goes left to right: the sources, then Main. Click a box and its detail opens in the middle.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'The face of Limbo, numbered: sources A, B, C, landscape, macros, modules, effect, reverb, finish',
          mesure: [1760, 672],
          zones: [
            { nom: 'Source A', texte: 'The first sound.', chapitre: 'sources', repere: [9, 24] },
            { nom: 'Source B', texte: 'The second.', chapitre: 'sources', repere: [9, 54] },
            { nom: 'Source C', texte: 'Off, it waits.', chapitre: 'sources', repere: [9, 83] },
            { nom: 'Landscape', texte: 'The sound of the last seconds.', chapitre: 'macros', repere: [50, 35] },
            { nom: 'Macros', texte: 'Four gestures per sound.', chapitre: 'macros', repere: [50, 83] },
            { nom: 'Modules', texte: 'What Main does to the sound.', chapitre: 'modules', repere: [89, 22] },
            { nom: 'Effect', texte: 'Clouds, echoes, orbit.', chapitre: 'espace', repere: [89, 44] },
            { nom: 'Reverb', texte: 'The room, small or huge.', chapitre: 'espace', repere: [89, 65] },
            { nom: 'Finish', texte: 'Warmth, air, width.', chapitre: 'espace', repere: [89, 87] },
          ],
        },
      ],
    },
    {
      id: 'sources',
      court: 'Sources',
      titre: 'Twelve sources',
      slogan: 'Three at a time.',
      blocs: [
        { type: 'image', src: 'case-source', alt: 'Source A open: its wave and settings', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Each channel has its machine. Wave, Sample and Grains come from Wave. Haze and Body belong to Limbo.'],
        },
        {
          type: 'sons',
          titre: 'The eleven that make sound',
          sons: [
            { id: 'src-wave', nom: 'Wave', mot: 'A wavetable.' },
            { id: 'src-double', nom: 'Double', mot: 'Two waves blending.' },
            { id: 'src-fm', nom: 'FM', mot: 'Metal and bells.' },
            { id: 'src-ring', nom: 'Ring', mot: 'Two waves multiplied.' },
            { id: 'src-fractal', nom: 'Fractal', mot: 'A wave within a wave.' },
            { id: 'src-sync', nom: 'Sync Grains', mot: 'Tuned grains.' },
            { id: 'src-sample', nom: 'Sample', mot: 'A sound you drop in.' },
            { id: 'src-grains', nom: 'Grains', mot: 'That sound as dust.' },
            { id: 'src-noise', nom: 'Noise', mot: 'Wind and hiss.' },
            { id: 'src-haze', nom: 'Haze', mot: 'One cloud per harmonic.' },
            { id: 'src-body', nom: 'Body', mot: 'A body you strike.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Body: eight materials',
          sons: [
            { id: 'body-string', nom: 'String' },
            { id: 'body-bar', nom: 'Bar' },
            { id: 'body-plate', nom: 'Plate' },
            { id: 'body-bell', nom: 'Bell' },
            { id: 'body-glass', nom: 'Glass' },
            { id: 'body-skin', nom: 'Skin' },
            { id: 'body-gong', nom: 'Gong' },
            { id: 'body-tube', nom: 'Tube' },
          ],
        },
        { type: 'astuce', texte: 'The twelfth, Input, runs another track’s sound through Limbo.' },
      ],
    },
    {
      id: 'modules',
      court: 'Modules',
      titre: 'Modules',
      slogan: 'Shape the sound.',
      blocs: [
        { type: 'image', src: 'case-module', alt: 'A Low Pass module open with its curve', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Two per source, two in Main. An empty slot is a plus: click it.'],
        },
        {
          type: 'sons',
          titre: 'The same sound, thirteen ways',
          sons: [
            { id: 'mod-sans', nom: 'None', mot: 'For comparison.' },
            { id: 'mod-low-pass', nom: 'Low Pass', mot: 'Darker.' },
            { id: 'mod-high-pass', nom: 'High Pass', mot: 'No lows.' },
            { id: 'mod-band-pass', nom: 'Band Pass', mot: 'A window.' },
            { id: 'mod-notch', nom: 'Notch', mot: 'A dip.' },
            { id: 'mod-loop-pass', nom: 'Loop Pass' },
            { id: 'mod-all-pass', nom: 'All Pass', mot: 'The phase turns.' },
            { id: 'mod-comb', nom: 'Comb', mot: 'A tuned resonance.' },
            { id: 'mod-tube', nom: 'Tube', mot: 'Like a pipe.' },
            { id: 'mod-vowel', nom: 'Vowel', mot: 'A vowel.' },
            { id: 'mod-shift', nom: 'Shift', mot: 'Harmonics slide.' },
            { id: 'mod-ring-mod', nom: 'Ring Mod', mot: 'Metallic.' },
            { id: 'mod-shaper', nom: 'Shaper', mot: 'Grit.' },
            { id: 'mod-cloud', nom: 'Cloud', mot: 'Grains.' },
          ],
        },
      ],
    },
    {
      id: 'espace',
      court: 'Space',
      titre: 'Effect, reverb, finish',
      slogan: 'Where it gets big.',
      blocs: [
        { type: 'image', src: 'case-reverbe', alt: 'The Vast reverb open', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Effects',
          sons: [
            { id: 'fx-off', nom: 'Off' },
            { id: 'fx-cloud', nom: 'Cloud', mot: 'A cloud of grains.' },
            { id: 'fx-combs', nom: 'Combs', mot: 'Resonances.' },
            { id: 'fx-bodies', nom: 'Bodies', mot: 'Inside an object.' },
            { id: 'fx-tube', nom: 'Tube' },
            { id: 'fx-echoes', nom: 'Echoes', mot: 'Blurred echoes.' },
            { id: 'fx-taps', nom: 'Taps', mot: 'Repeats.' },
            { id: 'fx-orbite', nom: 'Orbit', mot: 'Around your head.' },
          ],
        },
        { type: 'image', src: 'case-finition', alt: 'The finish: Ensemble, Warmth, Air, Width', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Reverbs',
          sons: [
            { id: 'v-sec', nom: 'Dry' },
            { id: 'v-room', nom: 'Room', mot: 'A room.' },
            { id: 'v-vast', nom: 'Vast', mot: 'Huge.' },
            { id: 'v-shimmer', nom: 'Shimmer', mot: 'An octave rising.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The finish',
          sons: [
            { id: 'o-rien', nom: 'None' },
            { id: 'o-ensemble', nom: 'Ensemble' },
            { id: 'o-warmth', nom: 'Warmth' },
            { id: 'o-air', nom: 'Air' },
            { id: 'o-mono', nom: 'Width 0 %' },
            { id: 'o-large', nom: 'Width wide' },
          ],
        },
        { type: 'astuce', texte: 'Freeze, on Vast, holds the sound forever.' },
      ],
    },
    {
      id: 'env',
      court: 'Env',
      titre: 'Envelopes',
      slogan: 'Minutes, not seconds.',
      blocs: [
        { type: 'image', src: 'grand-enveloppes', alt: 'The envelopes, large', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Three for volume, sixteen free, up to 64 points. They run once, hold or loop.'],
        },
        {
          type: 'sons',
          titre: 'The same source',
          sons: [
            { id: 'env-court', nom: 'Short', mot: 'A hit.' },
            { id: 'env-lente', nom: 'Slow', mot: 'It rises gently.' },
            { id: 'env-boucle', nom: 'Looping', mot: 'A rhythm.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Drag a dot', 'Time and level.'],
            ['Sync', 'It follows the tempo.'],
            ['Transform', 'Stretch, reverse, randomise.'],
          ],
        },
      ],
    },
    {
      id: 'mouvement',
      court: 'Motion',
      titre: 'LFOs and links',
      slogan: 'Nothing stays put.',
      blocs: [
        { type: 'image', src: 'piste-mod', alt: 'Three LFOs and the list of links', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Three LFOs, sixteen links. Map: click a setting and it moves.'],
        },
        {
          type: 'sons',
          titre: 'The same note',
          sons: [
            { id: 'mv-rien', nom: 'Still' },
            { id: 'mv-lfo', nom: 'LFO', mot: 'On the filter.' },
            { id: 'mv-position', nom: 'Position', mot: 'The wave travels.' },
            { id: 'mv-pan', nom: 'Pan', mot: 'Left, right.' },
            { id: 'mv-hasard', nom: 'Random' },
            { id: 'mv-derive', nom: 'Drift', mot: 'A slow drift.' },
          ],
        },
      ],
    },
    {
      id: 'macros',
      court: 'Macros',
      titre: 'Four gestures',
      slogan: 'And the landscape.',
      blocs: [
        { type: 'film', src: 'macros', alt: 'The four macros turned one after another', mesure: [1600, 610] },
        {
          type: 'texte',
          p: ['Each sound has four macros of its own, with their names.'],
        },
        {
          type: 'sons',
          titre: 'Slow Morning, zero then full',
          sons: [
            { id: 'mac1-0', nom: 'Light 0' },
            { id: 'mac1-1', nom: 'Light 100' },
            { id: 'mac2-0', nom: 'Colour 0' },
            { id: 'mac2-1', nom: 'Colour 100' },
            { id: 'mac3-0', nom: 'Space 0' },
            { id: 'mac3-1', nom: 'Space 100' },
            { id: 'mac4-0', nom: 'Bloom 0' },
            { id: 'mac4-1', nom: 'Bloom 100' },
          ],
        },
      ],
    },
    {
      id: 'carte',
      court: 'Map',
      titre: 'The sound map',
      slogan: 'Wander.',
      blocs: [
        { type: 'image', src: 'grand-carte', alt: 'The map: 134 dots, dark to bright, calm to busy', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Map tab. Dark on the left, bright on the right, busy at the top. One click tries the sound.'],
        },
      ],
    },
    {
      id: 'mutation',
      court: 'Mutation',
      titre: 'Mutation',
      slogan: 'Eight children of one sound.',
      blocs: [
        { type: 'image', src: 'grand-mutation', alt: 'Eight children of a sound, with their waveform', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Mutate makes eight cousins. Listen. Nothing changes until you click.'],
        },
        {
          type: 'sons',
          titre: 'One parent, three children',
          sons: [
            { id: 'mut-0', nom: 'Parent', mot: 'Velvet Room' },
            { id: 'mut-1', nom: 'Child 1' },
            { id: 'mut-2', nom: 'Child 2' },
            { id: 'mut-3', nom: 'Child 3' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Strength', 'A close cousin or a stranger.'],
            ['What changes', 'Sources, modules, time, motion, space.'],
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your sound',
      slogan: 'Your first pad, in six steps.',
      blocs: [
        {
          type: 'texte',
          p: ['Hear each step, then do it. Start from the Init preset.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A saw', texte: 'Bare.', regle: 'Source A: Wave, Twin Saw table.' },
            { son: 'pas-2', titre: 'Thicken', texte: 'Wider, slower.', regle: 'Position 30, Unison 6, Detune 34. Attack 2 s, Release 4 s.' },
            { son: 'pas-3', titre: 'A breathing filter', texte: 'It opens and closes.', regle: 'Low Pass module at 900 Hz. LFO 1 on its Freq, at 0.08 Hz.' },
            { son: 'pas-4', titre: 'A choir on top', texte: 'Some air.', regle: 'Source B: Choir table, Pitch +12, Level -14 dB.' },
            { son: 'pas-5', titre: 'Echoes', texte: 'They drift away.', regle: 'Echoes effect, Time 430 ms, Feedback 45, Diffuse 80.' },
            { son: 'pas-6', titre: 'Vastness', texte: 'There is your pad.', regle: 'Vast reverb, 9 s. Ensemble 30, Air 30, Width 120.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it.' },
      ],
    },
    {
      id: 'sons',
      court: '134 presets',
      titre: '134 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['Ten families. The next one starts by itself.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: LIMBO_PRESETS[0][0], mot: 'Wide carpets.', sons: LIMBO_PRESETS[0][1] },
            { nom: LIMBO_PRESETS[1][0], mot: 'One note that holds.', sons: LIMBO_PRESETS[1][1] },
            { nom: LIMBO_PRESETS[2][0], mot: 'Materials.', sons: LIMBO_PRESETS[2][1] },
            { nom: LIMBO_PRESETS[3][0], mot: 'Whole landscapes.', sons: LIMBO_PRESETS[3][1] },
            { nom: LIMBO_PRESETS[4][0], mot: 'They move in time.', sons: LIMBO_PRESETS[4][1] },
            { nom: LIMBO_PRESETS[5][0], mot: 'Almost choirs.', sons: LIMBO_PRESETS[5][1] },
            { nom: LIMBO_PRESETS[6][0], mot: 'Struck, long.', sons: LIMBO_PRESETS[6][1] },
            { nom: LIMBO_PRESETS[7][0], mot: 'Bowed.', sons: LIMBO_PRESETS[7][1] },
            { nom: LIMBO_PRESETS[8][0], mot: 'Heavy and slow.', sons: LIMBO_PRESETS[8][1] },
            { nom: LIMBO_PRESETS[9][0], mot: 'Noises and risers.', sons: LIMBO_PRESETS[9][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Its cousins',
      slogan: 'The same family of ideas.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'Korg Wavestation', pareil: 'Sounds that evolve on their own.', ici: 'Long envelopes and loops.' },
            { nom: 'Yamaha DX7', pareil: 'FM, metal, bells.', ici: 'The FM source, and eleven others.' },
            { nom: 'Waldorf Microwave', pareil: 'Wavetables.', ici: 'Wave’s tables, and you can draw your own.' },
            { nom: 'Mutable Instruments Clouds', pareil: 'Sound as clouds of grains.', ici: 'Grains, Cloud and Haze.' },
          ],
          mention: 'These names belong to their owners. We compare ideas to help you find your way. The sounds themselves were not compared.',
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
            ['The sound takes a while to come.', 'Its attack is long. Shorten the first point of the envelope.'],
            ['It never stops.', 'Hold is on, or Freeze on the reverb.'],
            ['C is greyed out.', 'It is off. Click its plus.'],
            ['It takes over my mix.', 'Turn the reverb down, add a High Pass, narrow Width.'],
            ['I messed everything up.', 'Cmd Z, or pick the preset again.'],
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
            { nom: 'The face', ids: LIMBO_REGLAGES.base },
            { nom: 'Sources', ids: LIMBO_REGLAGES.sources },
            { nom: 'Modules', ids: LIMBO_REGLAGES.modules },
            { nom: 'Effect, reverb, finish', ids: LIMBO_REGLAGES.espace },
            { nom: 'Envelopes', ids: LIMBO_REGLAGES.env },
            { nom: 'Motion', ids: LIMBO_REGLAGES.mouvement },
            { nom: 'Drawing a wave', ids: LIMBO_REGLAGES.dessin },
            { nom: 'Mutation', ids: LIMBO_REGLAGES.mutation },
            { nom: 'Playing', ids: LIMBO_REGLAGES.jeu },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'Big ambient sound.',
      blocs: [
        {
          type: 'texte',
          p: [
            'It was born to make pads and drones that never end.',
            'Two days later it was rebuilt: two new sources, a huge reverb, a sound map.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              'December 31, 2026',
              '1.2.1427',
              'The Maudite Machine preset.',
            ],
            [
              'December 31, 2026',
              '1.2.1424',
              'Fixed a crash when the sound changes under a held note.',
            ],
            [
              'December 27, 2026',
              '1.1.1025',
              'Rebuilt: Haze, Body, the huge reverb, 133 sounds.',
            ],
            [
              'December 25, 2026',
              '0.1.612',
              'Drawn waves, mutation, tunings, key zones.',
            ],
            [
              'December 25, 2026',
              '0.1.584',
              'Limbo arrives.',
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
            'I wanted a synth for big ambient sound.',
            'Truly extraordinary sounds, that work small and very large.',
            'Hold a chord, close your eyes, and let it travel.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
