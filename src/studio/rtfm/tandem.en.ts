/* LE GUIDE DE TANDEM, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/tandem.json), jamais recopies ici. */

import { TANDEM_AFFICHE, TANDEM_PRESETS, TANDEM_REGLAGES } from './tandem.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Tandem, in English
export const TANDEM_EN: Guide = {
  titreSeo: 'Tandem, the full guide: the analog synth · Sonaa Studio RTFM',
  description: 'The full manual for Tandem: two oscillators, two filters, nine boxes, 139 sounds to hear, percussion, six gestures, a step by step tutorial and every setting.',
  affiche: TANDEM_AFFICHE,
  slogan: 'The everyday synth.',
  phrase: 'Two oscillators, two filters, nine boxes. Easy to pick up, and it goes far.',
  vedette: {
    id: 'p-low-sun',
    nom: 'Hear Low Sun',
    mot: 'The sound Tandem arrives with.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'And it sounds.',
      blocs: [
        { type: 'film', src: 'roues', alt: 'The two wheels of Tandem turn while the chords change', mesure: [1600, 610] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Tandem. Drag it onto a MIDI track.'],
            ['Click a family', 'A sound arrives. Click again: the next one.'],
            ['Play', 'The computer keyboard works too (Shift M, then Z).'],
            ['Turn a gesture', 'Dark or Bright, Short or Long: the sound changes, nothing breaks.'],
          ],
        },
        { type: 'astuce', texte: 'In the middle, a gesture changes nothing. You can always come back to the preset.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'Nine boxes, in the order of the sound.',
      blocs: [
        {
          type: 'texte',
          p: ['Sounds, wheels and gestures on top. Nine boxes below: click one and its detail opens in their place.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'The face of Tandem, numbered 1 to 9: Osc A, Osc B, Mix, Filter, Env, LFO, Hit, Voices, Space',
          mesure: [1760, 672],
          zones: [
            { nom: 'Osc A', texte: 'The first wave.', chapitre: 'ondes', repere: [5.6, 66] },
            { nom: 'Osc B', texte: 'The second one, next to it.', chapitre: 'ondes', repere: [16.7, 66] },
            { nom: 'Mix', texte: 'A, B, Sub, noise, Ring.', chapitre: 'melange', repere: [27.7, 66] },
            { nom: 'Filter', texte: 'Nine filters, two if you like.', chapitre: 'filtre', repere: [38.7, 66] },
            { nom: 'Env', texte: 'The life of a note.', chapitre: 'env', repere: [49.7, 66] },
            { nom: 'LFO', texte: 'What moves by itself.', chapitre: 'lfo', repere: [60.7, 66] },
            { nom: 'Hit', texte: 'The impact of percussion.', chapitre: 'frappe', repere: [71.7, 66] },
            { nom: 'Voices', texte: 'How many notes, how wide.', chapitre: 'voix', repere: [82.7, 66] },
            { nom: 'Space', texte: 'Chorus, echo, room.', chapitre: 'espace', repere: [93.7, 66] },
          ],
        },
      ],
    },
    {
      id: 'ondes',
      court: 'Waves',
      titre: 'Two oscillators',
      slogan: 'It all starts here.',
      blocs: [
        { type: 'image', src: 'case-osc-a', alt: 'Osc A open: four waves, pitch, Sweep and level', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Pick a wave. Shape bends it, whichever it is.'],
        },
        {
          type: 'sons',
          titre: 'The four waves',
          sons: [
            { id: 'w-sine', nom: 'Sine', mot: 'Round, a single tone.' },
            { id: 'w-triangle', nom: 'Triangle', mot: 'Soft, a bit hollow.' },
            { id: 'w-saw', nom: 'Saw', mot: 'Rich, the staple.' },
            { id: 'w-pulse', nom: 'Pulse', mot: 'Hollow, like a game.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Shape',
          sons: [
            { id: 'sh-rien', nom: 'Saw at 0 %', mot: 'Clean.' },
            { id: 'sh-fond', nom: 'Saw at 100 %', mot: 'It doubles itself.' },
            { id: 'sh-pulse', nom: 'Thinned square', mot: 'Nasal.' },
            { id: 'sh-pli', nom: 'Folded sine', mot: 'Extra harmonics.' },
          ],
        },
      ],
    },
    {
      id: 'melange',
      court: 'Mix',
      titre: 'Mix',
      slogan: 'Two waves, and what they do together.',
      blocs: [
        { type: 'image', src: 'case-melange', alt: 'Mix open: levels of A and B, Sub, noise, Ring, Drive and EQ', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Add one thing',
          sons: [
            { id: 'm-un', nom: 'A alone', mot: 'One saw.' },
            { id: 'm-deux', nom: 'A and B', mot: 'Slightly detuned: it lives.' },
            { id: 'm-quinte', nom: 'A fifth', mot: 'B at +7.' },
            { id: 'm-octave', nom: 'An octave below', mot: 'B at -12.' },
            { id: 'm-sub', nom: 'With Sub', mot: 'The weight.' },
            { id: 'm-noise', nom: 'With noise', mot: 'Some air.' },
            { id: 'm-ring', nom: 'Ring', mot: 'Metallic.' },
          ],
        },
        {
          type: 'sons',
          titre: 'A pushes B',
          sons: [
            { id: 'm-fm', nom: 'FM', mot: 'Like a bell.' },
            { id: 'm-sync', nom: 'Sync', mot: 'A scream.' },
            { id: 'm-sweep', nom: 'Sweep', mot: 'The note falls into place.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['FM and Fall', 'A shakes B; Fall lets it die away.'],
            ['Sync', 'B restarts at every turn of A. Move its pitch: the tone sings.'],
            ['Drive and Heat', 'Grit, then warmth.'],
          ],
        },
      ],
    },
    {
      id: 'filtre',
      court: 'Filter',
      titre: 'The filter',
      slogan: 'It decides the colour.',
      blocs: [
        { type: 'image', src: 'grand-filtre', alt: 'The filter, large: the curve, the spectrum and the nine shapes', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Drag the dot: sideways for Freq, up and down for Res. Env opens it on each note.'],
        },
        {
          type: 'sons',
          titre: 'The nine shapes',
          sons: [
            { id: 'f-lp-24', nom: 'LP 24', mot: 'Low, steep.' },
            { id: 'f-lp-12', nom: 'LP 12', mot: 'More open.' },
            { id: 'f-bp-24', nom: 'BP 24', mot: 'A narrow window.' },
            { id: 'f-bp-12', nom: 'BP 12', mot: 'A wide window.' },
            { id: 'f-hp-24', nom: 'HP 24', mot: 'No lows.' },
            { id: 'f-hp-12', nom: 'HP 12', mot: 'Gentler.' },
            { id: 'f-notch', nom: 'Notch', mot: 'A dip.' },
            { id: 'f-formant', nom: 'Formant', mot: 'A vowel.' },
            { id: 'f-goominim', nom: 'GOOMINIM', mot: 'Warm and big.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Two filters',
          sons: [
            { id: 'r-serial', nom: 'Serial', mot: 'One after the other.' },
            { id: 'r-parallel', nom: 'Parallel', mot: 'Side by side.' },
            { id: 'r-split', nom: 'Split', mot: 'A into one, B into the other.' },
          ],
        },
      ],
    },
    {
      id: 'env',
      court: 'Env',
      titre: 'Envelopes',
      slogan: 'The life of a note.',
      blocs: [
        { type: 'image', src: 'grand-enveloppes', alt: 'Both envelopes, large: volume in blue, filters in yellow', mesure: [2240, 1280] },
        {
          type: 'sons',
          titre: 'Time',
          sons: [
            { id: 'x-court', nom: 'Short', mot: 'A hit.' },
            { id: 'x-long', nom: 'Long', mot: 'It lingers.' },
            { id: 'x-lent', nom: 'Slow', mot: 'It swells.' },
            { id: 'x-loop', nom: 'Looping', mot: 'The envelope becomes a rhythm.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Drag a dot', 'Time and level, on the curve.'],
            ['Vel', 'Play hard: louder and brighter.'],
            ['Once, Hold, Loop', 'It runs to the end, holds, or starts over.'],
          ],
        },
      ],
    },
    {
      id: 'lfo',
      court: 'LFO',
      titre: 'LFO and vibrato',
      slogan: 'It moves by itself.',
      blocs: [
        { type: 'image', src: 'grand-lfo', alt: 'Both LFOs, large, one square, one triangle', mesure: [2240, 1280] },
        {
          type: 'sons',
          titre: 'The same sound',
          sons: [
            { id: 'l-rien', nom: 'Still', mot: 'For comparison.' },
            { id: 'l-filtre', nom: 'On the filter', mot: 'It opens in time.' },
            { id: 'l-volume', nom: 'On the volume', mot: 'Chopped.' },
            { id: 'l-pas', nom: 'Steps', mot: 'Random steps.' },
            { id: 'l-shape', nom: 'On Shape', mot: 'The wave breathes.' },
            { id: 'l-vibrato', nom: 'Vibrato', mot: 'The note wobbles.' },
            { id: 'l-deux', nom: 'Both', mot: 'Filter and wave.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Sync', 'The LFO follows the tempo and swing of the Session.'],
            ['Fade', 'It comes in after the note.'],
            ['Mod wheel', 'It adds vibrato.'],
          ],
        },
      ],
    },
    {
      id: 'frappe',
      court: 'Hit',
      titre: 'Percussion',
      slogan: '24 hits, one click.',
      blocs: [
        { type: 'film', src: 'frappe', alt: 'The Hit page: a click on a pad loads and plays the hit', mesure: [1600, 914] },
        {
          type: 'texte',
          p: ['One click loads and plays it. Punch, Click, Sweep and Hits shape it.'],
        },
        {
          type: 'sons',
          titre: 'Build a kick',
          sons: [
            { id: 'h-rien', nom: 'A sine', mot: 'Soft.' },
            { id: 'h-sweep', nom: 'With Sweep', mot: 'The pitch drops.' },
            { id: 'h-punch', nom: 'Punch', mot: 'It smacks.' },
            { id: 'h-click', nom: 'Click', mot: 'The attack.' },
            { id: 'h-heat', nom: 'Heat', mot: 'Bigger.' },
          ],
        },
        {
          type: 'sons',
          titre: 'From noise',
          sons: [
            { id: 'h-bruit', nom: 'A snare', mot: 'Short noise.' },
            { id: 'h-hits', nom: 'A clap', mot: 'Three tight hits.' },
          ],
        },
      ],
    },
    {
      id: 'gestes',
      court: 'Gestures',
      titre: 'Six gestures',
      slogan: 'One knob, one feeling.',
      blocs: [
        { type: 'film', src: 'gestes', alt: 'The six gestures turned one after another', mesure: [1600, 610] },
        {
          type: 'texte',
          p: ['Six knobs that move several settings at once. In the middle, nothing changes.'],
        },
        {
          type: 'sons',
          titre: 'The same sound',
          sons: [
            { id: 'g-rien', nom: 'Middle', mot: 'The start.' },
            { id: 'g-bright-moins', nom: 'Dark' },
            { id: 'g-bright-plus', nom: 'Bright' },
            { id: 'g-length-moins', nom: 'Short' },
            { id: 'g-length-plus', nom: 'Long' },
            { id: 'g-bite-moins', nom: 'Soft' },
            { id: 'g-bite-plus', nom: 'Biting' },
            { id: 'g-fat-moins', nom: 'Thin' },
            { id: 'g-fat-plus', nom: 'Fat' },
            { id: 'g-motion-moins', nom: 'Calm' },
            { id: 'g-motion-plus', nom: 'Lively' },
            { id: 'g-distance-moins', nom: 'Near' },
            { id: 'g-distance-plus', nom: 'Far' },
          ],
        },
      ],
    },
    {
      id: 'voix',
      court: 'Voices',
      titre: 'Voices',
      slogan: 'One note or twelve.',
      blocs: [
        { type: 'image', src: 'case-voix', alt: 'Voices open: Poly, Mono, Legato, Unison, the fan and Glide', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Thickness',
          sons: [
            { id: 'v-un', nom: 'Two waves' },
            { id: 'v-unisson', nom: 'Unison 7', mot: 'A wall.' },
            { id: 'v-chorus1', nom: 'Chorus I', mot: 'Slow and wide.' },
            { id: 'v-chorus2', nom: 'Chorus II', mot: 'Livelier.' },
            { id: 'v-drift', nom: 'Drift', mot: 'An old synth.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Glide',
          sons: [
            { id: 'v-glide-non', nom: 'No Glide' },
            { id: 'v-glide-oui', nom: 'With Glide', mot: 'The notes flow.' },
          ],
        },
      ],
    },
    {
      id: 'espace',
      court: 'Space',
      titre: 'Space',
      slogan: 'Around the sound.',
      blocs: [
        { type: 'image', src: 'case-espace', alt: 'Space open: Chorus, synced echo, room and output', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'The same line',
          sons: [
            { id: 'e-sec', nom: 'Dry' },
            { id: 'e-echo', nom: 'Echo', mot: 'Locked to the tempo.' },
            { id: 'e-room', nom: 'Room', mot: 'A room.' },
            { id: 'e-large', nom: 'Width 180 %', mot: 'Very wide.' },
            { id: 'e-mono', nom: 'Width 0 %', mot: 'Centred.' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your sound',
      slogan: 'From a bare saw to your bass, in six steps.',
      blocs: [
        {
          type: 'texte',
          p: ['Hear each step, then do it. Start from the Init preset.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A saw', texte: 'Bare.', regle: 'Osc A on Saw, B all the way down, filter open.' },
            { son: 'pas-2', titre: 'A second one', texte: 'Bigger.', regle: 'B on Pulse, Pitch -12, Fine +6.' },
            { son: 'pas-3', titre: 'The filter', texte: 'It opens on every note.', regle: 'Freq 320 Hz, Res 30, Env 42, filter Decay 260 ms.' },
            { son: 'pas-4', titre: 'The note', texte: 'Short, one at a time.', regle: 'Decay 600 ms, Sustain 35, Release 80, Voices Mono.' },
            { son: 'pas-5', titre: 'The weight', texte: 'It hits.', regle: 'Drive 10, Sub -8, Punch 30.' },
            { son: 'pas-6', titre: 'Space', texte: 'All that is left is to play.', regle: 'Echo 20 % at 1/8 D, Back 35, Room 15.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it.' },
      ],
    },
    {
      id: 'sons',
      court: '139 presets',
      titre: '139 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['Sorted by family. The next one starts by itself. Dice crosses two sounds of one family.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: TANDEM_PRESETS[0][0], mot: 'Round and heavy.', sons: TANDEM_PRESETS[0][1] },
            { nom: TANDEM_PRESETS[1][0], mot: 'Up front.', sons: TANDEM_PRESETS[1][1] },
            { nom: TANDEM_PRESETS[2][0], mot: 'Slow and wide.', sons: TANDEM_PRESETS[2][1] },
            { nom: TANDEM_PRESETS[3][0], mot: 'Like a section.', sons: TANDEM_PRESETS[3][1] },
            { nom: TANDEM_PRESETS[4][0], mot: 'Brassy.', sons: TANDEM_PRESETS[4][1] },
            { nom: TANDEM_PRESETS[5][0], mot: 'Pianos and organs.', sons: TANDEM_PRESETS[5][1] },
            { nom: TANDEM_PRESETS[6][0], mot: 'Short, plucked.', sons: TANDEM_PRESETS[6][1] },
            { nom: TANDEM_PRESETS[7][0], mot: 'A dry stab.', sons: TANDEM_PRESETS[7][1] },
            { nom: TANDEM_PRESETS[8][0], mot: 'Kicks, snares, hats.', sons: TANDEM_PRESETS[8][1] },
            { nom: TANDEM_PRESETS[9][0], mot: 'Metal.', sons: TANDEM_PRESETS[9][1] },
            { nom: TANDEM_PRESETS[10][0], mot: 'Rhythms by themselves.', sons: TANDEM_PRESETS[10][1] },
            { nom: TANDEM_PRESETS[11][0], mot: 'Noises and risers.', sons: TANDEM_PRESETS[11][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Its cousins',
      slogan: 'You already know them.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'Ableton Analog', pareil: 'Two oscillators, two filters, two envelopes.', ici: 'The same spirit, one face per part.' },
            { nom: 'Roland Juno-106', pareil: 'Its wide chorus.', ici: 'Chorus I and II, set on its known measurements.' },
            { nom: 'Moog Minimoog', pareil: 'A warm ladder filter.', ici: 'The GOOMINIM filter shape.' },
            { nom: 'Sequential Prophet-5', pareil: 'The do it all synth.', ici: 'Basses, pads, brass: twelve families.' },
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
            ['I hear nothing.', 'Is the track armed? Freq all the way down closes the filter. A and B at the bottom, no Sub or noise: silence.'],
            ['My chord does not come out.', 'Voices is on Mono or Legato. Switch to Poly.'],
            ['A setting is greyed out.', 'It is asleep. Detune waits for Unison, Gap for Hits, Color for noise. Turn what wakes it.'],
            ['The sound is too wide for a bass.', 'Spread near 0 %, Width at 0 %.'],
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
            { nom: 'The face', ids: TANDEM_REGLAGES.base },
            { nom: 'Oscillators', ids: TANDEM_REGLAGES.ondes },
            { nom: 'Mix', ids: TANDEM_REGLAGES.melange },
            { nom: 'Filters', ids: TANDEM_REGLAGES.filtre },
            { nom: 'Envelopes', ids: TANDEM_REGLAGES.env },
            { nom: 'LFO and vibrato', ids: TANDEM_REGLAGES.lfo },
            { nom: 'Hit', ids: TANDEM_REGLAGES.frappe },
            { nom: 'Voices', ids: TANDEM_REGLAGES.voix },
            { nom: 'Space and output', ids: TANDEM_REGLAGES.espace },
            { nom: 'The six gestures', ids: TANDEM_REGLAGES.gestes },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'A home grown Analog.',
      blocs: [
        {
          type: 'texte',
          p: [
            'It started as a simple synth, good looking and complete, the one you open without thinking.',
            'Two days later it was rebuilt: nine boxes, two wheels, percussion, and a place for every setting.',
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
              'December 28, 2026',
              '1.2.1230',
              'Large view: standing wheels, seven tabs.',
            ],
            [
              'December 27, 2026',
              '1.1.1112',
              'Six gestures, waves in their true shape, 18 more settings.',
            ],
            [
              'December 27, 2026',
              '1.1.1078',
              'Rebuilt: nine boxes, two wheels, 139 sounds, percussion and Dice.',
            ],
            [
              'December 25, 2026',
              '0.1.492',
              'Tandem arrives, with fifty sounds.',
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
            'I wanted my own Analog.',
            'Everything has to be there, and when it is folded away it stays easy to reach. And making a drum sound has to be easy.',
            'Click a family and play. The rest follows.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
