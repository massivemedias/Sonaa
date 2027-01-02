/* LE GUIDE DE VINTAGE, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/vintage.json), jamais recopies ici. */

import { VINTAGE_AFFICHE, VINTAGE_PRESETS, VINTAGE_REGLAGES } from './vintage.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Vintage, in English
export const VINTAGE_EN: Guide = {
  titreSeo: 'Vintage, the full guide: eight classic synths · Sonaa Studio RTFM',
  description: 'The full manual for Vintage: eight period machines and their panels, five how-tos, a sound built in six steps and 458 presets to hear.',
  affiche: VINTAGE_AFFICHE,
  slogan: 'Eight synths, one plugin.',
  phrase: 'From 1970 to 2002. Each has its own panel, its knobs, its filter and its character.',
  vedette: {
    id: 'p-mini-deep-contour',
    nom: 'Hear Deep Contour',
    mot: 'Three oscillators, one filter, one bass.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'Pick a machine, then a sound.',
      blocs: [
        { type: 'image', src: 'etagere', alt: 'The shelf: the eight machines in small, with their year', mesure: [2480, 672] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Vintage. Drag it onto a MIDI track.'],
            ['Open the shelf', 'Click the small portrait, on the left. All eight show up.'],
            ['Pick a sound', 'The list is below it, sorted by family.'],
            ['Turn', 'The filter first: Cutoff, Freq or Frequency, depending on the machine.'],
          ],
        },
        { type: 'astuce', texte: 'Switch machines freely: each one finds its settings again when you come back.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'The panel changes, the rest stays put.',
      blocs: [
        {
          type: 'texte',
          p: ['On the left, the choice. In the middle, the machine. At the top and bottom, what Sonaa Studio adds to all eight.'],
        },
        {
          type: 'visite',
          src: 'face-mini',
          alt: 'The face of Vintage, numbered: machine, lists, shared settings, oscillators, mixer, filter, second panel, voices',
          mesure: [2480, 672],
          zones: [
            { nom: 'The machine', texte: 'The arrows, or a click: the shelf.', chapitre: 'machines', repere: [5.6, 18] },
            { nom: 'Two lists', texte: 'Original or Sonaa.', chapitre: 'sons', repere: [5.6, 45] },
            { nom: 'What we add', texte: 'Force, wear, wheel.', chapitre: 'commun', repere: [54.5, 8.5] },
            { nom: 'The waves', texte: 'Three oscillators, here.', chapitre: 'goominim', repere: [39, 31] },
            { nom: 'The mixer', texte: 'Each its own level.', chapitre: 'goominim', repere: [58.5, 51] },
            { nom: 'The filter', texte: 'And its two envelopes.', chapitre: 'goominim', repere: [78, 49] },
            { nom: 'The left hand', texte: 'The second panel.', chapitre: 'goominim', repere: [36, 82] },
            { nom: 'An outside sound', texte: 'A track goes into the machine.', chapitre: 'commun', repere: [60, 84.5] },
            { nom: 'The voices', texte: 'How many, and where.', chapitre: 'commun', repere: [45, 95.5] },
          ],
        },
      ],
    },
    {
      id: 'machines',
      court: 'Machines',
      titre: 'All eight',
      slogan: 'One phrase each, to help you choose.',
      blocs: [
        { type: 'film', src: 'machines', alt: 'The eight machines one after another, each with a sound of its own', mesure: [1600, 434] },
        {
          type: 'sons',
          titre: 'The sound each one arrives with',
          sons: [
            { id: 'm-mini', nom: 'GOOMINIM', mot: '1970. The big bass.' },
            { id: 'm-voyage', nom: 'REGAYOV', mot: '2002. One filter per ear.' },
            { id: 'm-uno', nom: '601ONUJ', mot: '1984. Pads and their chorus.' },
            { id: 'm-oracle', nom: '5TEHPORP', mot: '1978. Brass and sync.' },
            { id: 'm-obi', nom: 'AXBO', mot: '1981. Eight voices, huge.' },
            { id: 'm-sixop', nom: '7XD', mot: '1983. The glass piano.' },
            { id: 'm-semi', nom: '02SM', mot: '1978. Screams and cables.' },
            { id: 'm-duo', nom: 'YESSYDO', mot: '1972. Funk, two notes at a time.' },
          ],
        },
      ],
    },
    {
      id: 'goominim',
      court: 'GOOMINIM',
      titre: 'GOOMINIM',
      slogan: 'One note at a time, and that is enough.',
      blocs: [
        { type: 'image', src: 'face-mini', alt: 'The panel of GOOMINIM: wood, three rows of knobs', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Read it left to right: three oscillators, their mix, the filter, the level.'],
        },
        {
          type: 'sons',
          titre: 'Stacking',
          sons: [
            { id: 'mi-un', nom: 'Osc 1', mot: 'Alone.' },
            { id: 'mi-deux', nom: '+ Osc 2', mot: 'A fifth higher.' },
            { id: 'mi-trois', nom: '+ Osc 3', mot: '32’: the floor shakes.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Six waves',
          sons: [
            { id: 'mi-triangle', nom: 'Triangle', mot: 'Soft.' },
            { id: 'mi-shark', nom: 'Shark', mot: 'In between.' },
            { id: 'mi-saw', nom: 'Saw', mot: 'Full.' },
            { id: 'mi-square', nom: 'Square', mot: 'Hollow.' },
            { id: 'mi-wide', nom: 'Wide', mot: 'Tighter.' },
            { id: 'mi-narrow', nom: 'Narrow', mot: 'Nasal.' },
          ],
        },
        { type: 'film', src: 'coupure', alt: 'Cutoff opens then closes while the bass plays', mesure: [1600, 434] },
        {
          type: 'sons',
          titre: 'Emphasis: the filter sings',
          sons: [
            { id: 'mi-res0', nom: '0', mot: 'Round.' },
            { id: 'mi-res50', nom: '5', mot: 'It talks.' },
            { id: 'mi-res80', nom: '8', mot: 'It whistles along.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Output into the input',
          sons: [
            { id: 'mi-retour0', nom: 'Without' },
            { id: 'mi-retour', nom: 'With', mot: 'External In up: it thickens, then growls.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: 'regayov',
      court: 'REGAYOV',
      titre: 'REGAYOV',
      slogan: 'One filter per ear.',
      blocs: [
        { type: 'image', src: 'face-voyage', alt: 'The panel of REGAYOV: leather, touch surface and blue screen', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Its waves have no steps: they melt into one another. In the middle, put the mouse on the surface: sideways Cutoff, up and down Resonance.'],
        },
        {
          type: 'sons',
          titre: 'The sliding wave',
          sons: [
            { id: 'vo-triangle', nom: 'Triangle' },
            { id: 'vo-scie', nom: 'Saw' },
            { id: 'vo-carre', nom: 'Square' },
            { id: 'vo-fine', nom: 'Narrow' },
            { id: 'vo-voyage', nom: 'The whole trip', mot: 'An LFO carries it along.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Two filters',
          sons: [
            { id: 'vo-ensemble', nom: 'Together', mot: 'Spacing in the middle.' },
            { id: 'vo-ecarte', nom: 'Apart', mot: 'Each ear gets its own. Use headphones.' },
            { id: 'vo-hautbas', nom: 'High Low', mot: 'A high-pass, then a low-pass.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The slope',
          sons: [
            { id: 'vo-pente1', nom: '1 pole', mot: 'Open, airy.' },
            { id: 'vo-pente4', nom: '4 poles', mot: 'Round, dark.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '601onuj',
      court: '601ONUJ',
      titre: '601ONUJ',
      slogan: 'One oscillator and a chorus.',
      blocs: [
        { type: 'image', src: 'face-uno', alt: 'The panel of 601ONUJ: sliders and big coloured buttons', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['A single oscillator per note, with three sounds in it: Saw, Pulse and Sub. Everything is on sliders: you see the sound at a glance.'],
        },
        {
          type: 'sons',
          titre: 'What it mixes',
          sons: [
            { id: 'un-scie', nom: 'Saw', mot: 'The saw.' },
            { id: 'un-pwm', nom: 'Pulse, PWM', mot: 'It breathes on its own.' },
            { id: 'un-sub', nom: '+ Sub', mot: 'An octave below.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The chorus, its signature',
          sons: [
            { id: 'un-chorus0', nom: 'Off', mot: 'Narrow.' },
            { id: 'un-chorus1', nom: 'I', mot: 'Wide and slow.' },
            { id: 'un-chorus2', nom: 'II', mot: 'Faster, wetter.' },
          ],
        },
        {
          type: 'sons',
          titre: 'HPF',
          sons: [
            { id: 'un-hpf-basse', nom: 'Bass', mot: 'Boosts the lows.' },
            { id: 'un-hpf-plat', nom: 'Flat', mot: 'Touches nothing.' },
            { id: 'un-hpf-haut', nom: '2', mot: 'Leaves room for the bass.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '5tehporp',
      court: '5TEHPORP',
      titre: '5TEHPORP',
      slogan: 'Two oscillators that bend each other.',
      blocs: [
        { type: 'image', src: 'face-oracle', alt: 'The panel of 5TEHPORP: walnut, ribbed knobs, grey buttons', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Poly Mod is its secret: the filter envelope and oscillator B move A, note by note.'],
        },
        {
          type: 'sons',
          titre: 'Poly Mod',
          sons: [
            { id: 'or-mod0', nom: 'Without', mot: 'A plain sound.' },
            { id: 'or-mod', nom: 'B into Freq A', mot: 'A bell.' },
            { id: 'or-modfiltre', nom: 'B into the filter', mot: 'It rasps.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sync',
          sons: [
            { id: 'or-sync0', nom: 'Without' },
            { id: 'or-sync', nom: 'With', mot: 'B forces A to restart: it screams.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The rest',
          sons: [
            { id: 'or-normal', nom: 'Five voices', mot: 'Its calm side.' },
            { id: 'or-unison', nom: 'Unison', mot: 'All five on one note.' },
            { id: 'or-rev2', nom: 'Rev 1/2', mot: 'Its first filter.' },
            { id: 'or-rev3', nom: 'Rev 3', mot: 'The next one.' },
          ],
        },
        { type: 'astuce', texte: 'The second panel tunes each note of the scale, one by one.' },
      ],
      sous: true,
    },
    {
      id: 'axbo',
      court: 'AXBO',
      titre: 'AXBO',
      slogan: 'Eight slightly loose voices. On purpose.',
      blocs: [
        { type: 'image', src: 'face-obi', alt: 'The panel of AXBO: aluminium, blue stripes, buttons with lights', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Each voice has its small flaw and its place between the ears. That is what makes it huge.'],
        },
        {
          type: 'sons',
          titre: 'Its filter',
          sons: [
            { id: 'ob-2p', nom: '2 P', mot: 'Open, bright.' },
            { id: 'ob-4p', nom: '4 P', mot: 'Rounder.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Chord: one finger, one chord',
          sons: [
            { id: 'ob-note', nom: 'Off', mot: 'The note.' },
            { id: 'ob-quinte', nom: 'Fifth', mot: 'Two notes.' },
            { id: 'ob-min7', nom: 'Minor 7', mot: 'Four.' },
            { id: 'ob-min9', nom: 'Minor 9', mot: 'Instantly classy.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The tuning',
          sons: [
            { id: 'ob-juste', nom: 'Too perfect', mot: 'Age and Spread at zero.' },
            { id: 'ob-vieux', nom: 'Alive', mot: 'Both of them up.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '7xd',
      court: '7XD',
      titre: '7XD',
      slogan: 'Six pure waves, no filter.',
      blocs: [
        { type: 'image', src: 'operateur', alt: '7XD: the 32 algorithms, the green screen, operator 2 open', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['An operator is a round wave. In green, the ones you hear. In orange, the ones that bend them. Click an operator to set it.'],
        },
        {
          type: 'sons',
          titre: 'Op 2 bends op 1',
          sons: [
            { id: 'si-nu', nom: '0', mot: 'Round.' },
            { id: 'si-peu', nom: '60', mot: 'It lights up.' },
            { id: 'si-fort', nom: '88', mot: 'It bites.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Coarse: the ratio makes the tone',
          sons: [
            { id: 'si-rapport2', nom: '2', mot: 'Hollow.' },
            { id: 'si-rapport3', nom: '3', mot: 'A clarinet.' },
            { id: 'si-rapport7', nom: '7', mot: 'Glass.' },
            { id: 'si-rapport14', nom: '14', mot: 'The piano’s hammer.' },
            { id: 'si-faux', nom: '3,5', mot: 'An off-key bell.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Same sound, five algorithms',
          sons: [
            { id: 'si-alg1', nom: '1' },
            { id: 'si-alg5', nom: '5' },
            { id: 'si-alg16', nom: '16' },
            { id: 'si-alg22', nom: '22' },
            { id: 'si-alg32', nom: '32', mot: 'An organ.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Feedback',
          sons: [
            { id: 'si-retour0', nom: 'Without' },
            { id: 'si-retour7', nom: 'With', mot: 'At 7, the wave bends itself.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '02sm',
      court: '02SM',
      titre: '02SM',
      slogan: 'Two screaming filters, and cables.',
      blocs: [
        { type: 'film', src: 'cables', alt: 'Cables dragged from socket to socket, and the sound changing', mesure: [1600, 434] },
        {
          type: 'texte',
          p: ['With no cable, it already plays. A cable takes the place of what was wired inside.'],
        },
        {
          type: 'gestes',
          items: [
            ['Drag from socket to socket', 'Patch.'],
            ['Drop it in the void', 'Unpatch.'],
            ['Click a socket', 'The list of everything that can go there.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Its two filters',
          sons: [
            { id: 'se-bas', nom: 'Low-pass', mot: 'Well behaved.' },
            { id: 'se-bascrie', nom: 'Peak', mot: 'It screams.' },
            { id: 'se-deux', nom: 'Both', mot: 'A high-pass singing in front.' },
            { id: 'se-rev1', nom: 'Rev 1', mot: 'Rough.' },
            { id: 'se-rev2', nom: 'Rev 2', mot: 'Cleaner.' },
            { id: 'se-ring', nom: 'Ring', mot: 'Metal.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: 'yessydo',
      court: 'YESSYDO',
      titre: 'YESSYDO',
      slogan: 'Two notes, and chance.',
      blocs: [
        { type: 'image', src: 'face-duo', alt: 'The panel of YESSYDO: light metal and coloured sliders', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Hold two keys: VCO 1 takes the lowest, VCO 2 the highest. Sample and Hold draws a random value at each clock tick.'],
        },
        {
          type: 'sons',
          titre: 'Two keys',
          sons: [
            { id: 'du-une', nom: 'One', mot: 'Both together.' },
            { id: 'du-deux', nom: 'Two', mot: 'One each.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Motion',
          sons: [
            { id: 'du-sh', nom: 'Sample and Hold', mot: 'The filter jumps at random.' },
            { id: 'du-marches', nom: 'In steps', mot: 'The pitch, this time.' },
            { id: 'du-repete', nom: 'Repeat', mot: 'The LFO replays the note.' },
            { id: 'du-ring', nom: 'Ring', mot: 'Creaking metal.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Three eras, three filters',
          sons: [
            { id: 'du-rev1', nom: 'Rev 1', mot: 'Clear.' },
            { id: 'du-rev2', nom: 'Rev 2', mot: 'Round.' },
            { id: 'du-rev3', nom: 'Rev 3', mot: 'Sharp.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: 'commun',
      court: 'Shared',
      titre: 'On all eight',
      slogan: 'What Sonaa Studio adds.',
      blocs: [
        {
          type: 'sons',
          titre: 'Age',
          sons: [
            { id: 'co-age0', nom: '0 %', mot: 'Brand new.' },
            { id: 'co-age100', nom: '100 %', mot: 'Straight out of the attic.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Unison',
          sons: [
            { id: 'co-un1', nom: 'One voice' },
            { id: 'co-un5', nom: 'Five voices', mot: 'On the same note.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Playing',
          sons: [
            { id: 'co-force', nom: 'Vel > Filter', mot: 'Playing hard opens the filter.' },
            { id: 'co-glide', nom: 'Glide', mot: 'Legato: tied notes slide.' },
          ],
        },
        {
          type: 'texte',
          p: ['An outside sound: on GOOMINIM, REGAYOV, 02SM and YESSYDO, pick a track instead of “No track”. Its voice or its drums go through the filter.'],
        },
        { type: 'astuce', texte: 'On 7XD, Age is called Grain: the roughness of its old converters.' },
      ],
    },
    {
      id: 'grand',
      court: 'Large',
      titre: 'Full size',
      slogan: 'Bigger knobs, and a keyboard.',
      blocs: [
        { type: 'film', src: 'grand', alt: 'Four machines at full size, with their keys and wheels', mesure: [1600, 1030] },
        {
          type: 'texte',
          p: ['The two-point button enlarges it. The panel folds onto two lines, and the keyboard plays with the mouse: lower on the key, louder.'],
        },
      ],
    },
    {
      id: 'faire',
      court: 'How to',
      titre: 'How to',
      slogan: 'Five sounds you want fast.',
      blocs: [
        {
          type: 'comment',
          titre: '1. A big bass',
          src: 'face-mini',
          alt: 'GOOMINIM',
          mesure: [2480, 672],
          pas: [
            ['The waves', 'GOOMINIM. Osc 1 and 2: Saw, 16’, the second at +6. Osc 3: Square, 32’.'],
            ['The filter', 'Cutoff 150 Hz, Emphasis 25, Contour 45. Decay 280 ms, Sustain 15.'],
            ['The anger', 'Raise External In without picking a track: the output comes back into the input.'],
          ],
          sons: [
            { id: 'h-basse-1', nom: 'The waves' },
            { id: 'h-basse-2', nom: 'The filter' },
            { id: 'h-basse-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '2. A floating pad',
          src: 'face-uno',
          alt: '601ONUJ',
          mesure: [2480, 672],
          pas: [
            ['The wave', '601ONUJ. Saw and Pulse, PWM 70 driven by the LFO at 0.6 Hz.'],
            ['Time', 'Freq 1.6 kHz. Attack 600 ms, Decay 3 s, Sustain 75, Release 1.6 s.'],
            ['The width', 'Chorus I, HPF on 1.'],
          ],
          sons: [
            { id: 'h-nappe-1', nom: 'The wave' },
            { id: 'h-nappe-2', nom: 'Time' },
            { id: 'h-nappe-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '3. An electric piano',
          src: 'operateur',
          alt: '7XD, operator 2 open',
          mesure: [2480, 672],
          pas: [
            ['The base', '7XD, algorithm 5. Op 1 alone: Coarse 1, it fades slowly.'],
            ['The hammer', 'Op 2: Coarse 14, level 62, Velocity 6. The harder you hit, the brighter it gets.'],
            ['The body', 'Op 3 and 4, slightly detuned. Feedback 3.'],
          ],
          sons: [
            { id: 'h-piano-1', nom: 'The base' },
            { id: 'h-piano-2', nom: 'The hammer' },
            { id: 'h-piano-3', nom: 'Done' },
          ],
        },
        {
          type: 'comment',
          titre: '4. A filter that jumps at random',
          src: 'cables',
          alt: '02SM and its three cables',
          mesure: [2480, 672],
          pas: [
            ['The clock', '02SM. MG Sqr to Clock: the LFO gives the ticks.'],
            ['Chance', 'White to S/H In, S/H to Total. LP MG at 35.'],
            ['The pitch', 'Fm MG at 25: it jumps too.'],
            ['By itself', 'MG Sqr to Trig In: it plays without you.'],
          ],
          sons: [
            { id: 'se-cable0', nom: 'No cable' },
            { id: 'se-cable1', nom: 'Chance' },
            { id: 'se-cable2', nom: 'The pitch' },
            { id: 'se-cable3', nom: 'By itself' },
          ],
        },
        {
          type: 'comment',
          titre: '5. A duet on a single synth',
          src: 'face-duo',
          alt: 'YESSYDO',
          mesure: [2480, 672],
          pas: [
            ['Two tones', 'YESSYDO. VCO 1: Square. VCO 2: Saw. Hold two notes.'],
            ['The filter', 'Cutoff 350, Resonance 45, envelope 55. Decay 300 ms, Sustain 25.'],
            ['The life', 'S/H to the filter: 30. LFO 8 Hz, Glide 60 ms.'],
          ],
          sons: [
            { id: 'h-deux-1', nom: 'Two tones' },
            { id: 'h-deux-2', nom: 'The filter' },
            { id: 'h-deux-3', nom: 'Done' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your sound',
      slogan: 'Giant brass, in six steps.',
      blocs: [
        {
          type: 'texte',
          p: ['On AXBO. Hear each step, then do it. Pick Init in the list: start from nothing.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A saw', texte: 'Bare.', regle: 'Osc 1: Saw. Osc 2 all the way down.' },
            { son: 'pas-2', titre: 'Two saws', texte: 'It beats, it thickens.', regle: 'Osc 2: Saw, Detune +12.' },
            { son: 'pas-3', titre: 'The filter', texte: 'It opens on every chord.', regle: '4 P, Frequency 350, Resonance 10, Modulation 45. Filter: Decay 700 ms, Sustain 45, Release 200 ms.' },
            { son: 'pas-4', titre: 'The breath', texte: 'Lips, not a hammer.', regle: 'Filter: Attack 70 ms.' },
            { son: 'pas-5', titre: 'The hand', texte: 'Play harder, it shines.', regle: 'Loudness: Attack 12 ms, Release 260 ms. Vel > Filter 35.' },
            { son: 'pas-6', titre: 'The crowd', texte: 'There is your brass.', regle: 'Age 50, Spread 70. Unison, 2 voices per note, Detune 10.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it.' },
      ],
    },
    {
      id: 'sons',
      court: 'Presets',
      titre: '458 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['Original: settings published at the time, copied knob by knob. Sonaa: our own. The next one starts by itself.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: 'GOOMINIM, original', mot: '22', cle: 'mini', sons: VINTAGE_PRESETS[0][1] },
            { nom: 'GOOMINIM, Sonaa', mot: '20', cle: 'mini', sons: VINTAGE_PRESETS[1][1] },
            { nom: 'REGAYOV, Sonaa', mot: '19', cle: 'voyage', sons: VINTAGE_PRESETS[2][1] },
            { nom: '601ONUJ, Sonaa', mot: '54', cle: 'uno', sons: VINTAGE_PRESETS[3][1] },
            { nom: '5TEHPORP, original', mot: '38', cle: 'oracle', sons: VINTAGE_PRESETS[4][1] },
            { nom: '5TEHPORP, Sonaa', mot: '21', cle: 'oracle', sons: VINTAGE_PRESETS[5][1] },
            { nom: 'AXBO, original', mot: '103', cle: 'obi', sons: VINTAGE_PRESETS[6][1] },
            { nom: 'AXBO, Sonaa', mot: '25', cle: 'obi', sons: VINTAGE_PRESETS[7][1] },
            { nom: '7XD, Sonaa', mot: '50', cle: 'sixop', sons: VINTAGE_PRESETS[8][1] },
            { nom: '02SM, original', mot: '30', cle: 'semi', sons: VINTAGE_PRESETS[9][1] },
            { nom: '02SM, Sonaa', mot: '31', cle: 'semi', sons: VINTAGE_PRESETS[10][1] },
            { nom: 'YESSYDO, original', mot: '14', cle: 'duo', sons: VINTAGE_PRESETS[11][1] },
            { nom: 'YESSYDO, Sonaa', mot: '31', cle: 'duo', sons: VINTAGE_PRESETS[12][1] },
          ],
        },
      ],
    },
    {
      id: 'laquelle',
      court: 'Which one?',
      titre: 'Which one?',
      slogan: 'You want a sound, not a year.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['A huge bass', 'GOOMINIM. For a tight one that rolls in rhythm, go and see Bass instead.'],
            ['A wide bass that moves', 'REGAYOV, filters apart.'],
            ['A soft pad', '601ONUJ with its chorus. Bigger: AXBO.'],
            ['Brass', 'AXBO for size, 5TEHPORP for bite.'],
            ['A lead that cuts', '5TEHPORP with Sync, or 02SM with Peak.'],
            ['A piano, a bell', '7XD. None of the others can do that.'],
            ['Robot noises', '02SM and its cables, YESSYDO and its chance.'],
            ['A sound to build fast', 'Tandem: everything in one place, no era attached.'],
          ],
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
            ['Only one note comes out.', 'Normal on GOOMINIM, REGAYOV and 02SM. Elsewhere: turn Legato and Unison off.'],
            ['The wheel does nothing.', 'Choose what it moves: Osc Mod or Filter Mod on GOOMINIM, a cable on 02SM.'],
            ['An A rings nonstop.', 'A-440 is on. It is for tuning, turn it off.'],
            ['02SM went quiet.', 'A cable took the place of the keyboard or the level. Drop it in the void.'],
            ['It is a bit off-key.', 'That is Age. At zero, everything is in tune.'],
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
          p: ['A machine only shows its own. Click a group to open it.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'On all eight', ids: VINTAGE_REGLAGES.commun },
            { nom: 'The oscillators', ids: VINTAGE_REGLAGES.ondes },
            { nom: 'LFO and modulation', ids: VINTAGE_REGLAGES.mouvement },
            { nom: 'The filter', ids: VINTAGE_REGLAGES.filtre },
            { nom: 'Envelopes and level', ids: VINTAGE_REGLAGES.enveloppes },
            { nom: 'The left hand', ids: VINTAGE_REGLAGES.main },
            { nom: '7XD: the operators', ids: VINTAGE_REGLAGES.sixop },
            { nom: '02SM: its panels', ids: VINTAGE_REGLAGES.semi },
            { nom: '02SM: the sockets', ids: VINTAGE_REGLAGES.prises },
            { nom: 'YESSYDO', ids: VINTAGE_REGLAGES.duo },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'A little gem, said the brief.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Vintage was born on Christmas Day 2026, with six machines. Two days later everything was redone: a period panel each, and real knobs.',
            'The original settings come from the manuals and the patch sheets published with these machines. The sound is computed here, without a single sample.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              'December 31, 2026',
              '1.2.1434',
              'A “Maudite Machine” preset in every machine.',
            ],
            [
              'December 30, 2026',
              '1.2.1421',
              '02SM and YESSYDO arrive. Wider, two panels.',
            ],
            [
              'December 27, 2026',
              '1.1',
              'Period panels, then real knobs.',
            ],
            [
              'December 25, 2026',
              '1.1',
              'Vintage arrives, with six machines.',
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
            'I wanted the synths everyone has heard without knowing their names.',
            'Not a picture with knobs on it: every knob is there, and does what it should.',
            'Start with GOOMINIM, a single note, and turn the filter.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
