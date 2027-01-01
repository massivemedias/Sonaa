/* LE GUIDE DE TOUCH, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/touch.json), jamais recopies ici. */

import { TOUCH_AFFICHE, TOUCH_PRESETS, TOUCH_REGLAGES } from './touch.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Touch, in English
export const TOUCH_EN: Guide = {
  titreSeo: 'Touch, the full guide: the MPE instrument · Sonaa Studio RTFM',
  description: 'The full manual for Touch: five gestures per finger, thirteen materials that blend, the filter, calibration and 114 sounds to hear.',
  affiche: TOUCH_AFFICHE,
  slogan: 'Every finger, its own sound.',
  phrase: 'An instrument made for MPE. Strike, glide, slide, press, lift: the sound answers.',
  vedette: {
    id: 'p-night-glider',
    nom: 'Hear Night Glider',
    mot: 'A solo that lives under the finger.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'Put a finger down.',
      blocs: [
        { type: 'film', src: 'doigts', alt: 'Fingers play Night Glider: each circle moves its own way', mesure: [1600, 625] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Touch. Drag it onto a MIDI track.'],
            ['Pick a sound', 'The arrows in the bar. Ten families.'],
            ['Play', 'An MPE controller, the Mac trackpad, the mouse or a keyboard.'],
            ['Press', 'Pressure is what brings the note to life.'],
          ],
        },
        { type: 'astuce', texte: 'An ordinary keyboard plays too: velocity stands in for pressure.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'Fingers, gestures, sound.',
      blocs: [
        {
          type: 'texte',
          p: ['On the left, what your fingers do. On the right, what it changes in the sound.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'The face of Touch, numbered: fingers, gestures, links, materials, filter, envelope, voices, effects, calibrate',
          mesure: [1720, 672],
          zones: [
            { nom: 'Fingers', texte: 'One circle per finger.', chapitre: 'gestes', repere: [9, 42] },
            { nom: 'Five gestures', texte: 'Pick which one to set.', chapitre: 'gestes', repere: [23, 87] },
            { nom: 'Links', texte: 'What the gesture changes.', chapitre: 'gestes', repere: [33, 26] },
            { nom: 'A and B', texte: 'Two materials, blended.', chapitre: 'matieres', repere: [59, 36] },
            { nom: 'Filter', texte: 'Dark or bright.', chapitre: 'filtre', repere: [77, 34] },
            { nom: 'Envelope', texte: 'How the note lives.', chapitre: 'filtre', repere: [90, 36] },
            { nom: 'Voices', texte: 'Poly, Mono, Legato.', chapitre: 'jeu', repere: [11, 93] },
            { nom: 'Effects', texte: 'Chorus, delay, reverb.', chapitre: 'espace', repere: [92, 91] },
            { nom: 'Calibrate', texte: 'Fit it to your hand.', chapitre: 'calibrer', repere: [77, 4] },
          ],
        },
      ],
    },
    {
      id: 'gestes',
      court: 'Gestures',
      titre: 'Five gestures',
      slogan: 'The heart of Touch.',
      blocs: [
        { type: 'film', src: 'gestes', alt: 'The tabs of the five gestures, one after another', mesure: [1600, 625] },
        {
          type: 'texte',
          p: ['Each gesture turns the settings of its own note only. In a chord, every finger does its own thing.'],
        },
        { type: 'image', src: 'geste-strike', alt: 'The Strike tab and its links', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Strike: the hit',
          sons: [
            { id: 'g-strike-non', nom: 'Without' },
            { id: 'g-strike-oui', nom: 'With', mot: 'Four hits, soft to hard.' },
          ],
        },
        { type: 'image', src: 'geste-glide', alt: 'The Glide tab', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Glide: sideways',
          sons: [
            { id: 'g-glide-non', nom: 'Without' },
            { id: 'g-glide-oui', nom: 'With', mot: 'The note follows, so does the tone.' },
          ],
        },
        { type: 'image', src: 'geste-slide', alt: 'The Slide tab', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Slide: up and down',
          sons: [
            { id: 'g-slide-non', nom: 'Without' },
            { id: 'g-slide-oui', nom: 'With', mot: 'The tone changes.' },
          ],
        },
        { type: 'image', src: 'geste-press', alt: 'The Press tab', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Press: pushing',
          sons: [
            { id: 'g-press-non', nom: 'Without' },
            { id: 'g-press-oui', nom: 'With', mot: 'The harder you push, the more it opens.' },
          ],
        },
        { type: 'image', src: 'geste-lift', alt: 'The Lift tab', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Lift: letting go',
          sons: [
            { id: 'g-lift-non', nom: 'Without' },
            { id: 'g-lift-oui', nom: 'With', mot: 'Two releases, one slow, one quick.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Add', 'A link: what this gesture changes.'],
            ['Drag the dot', 'Its strength, one way or the other.'],
            ['Drag the ribbon', 'The curve: early or late.'],
          ],
        },
        {
          type: 'sons',
          titre: 'The Press curve',
          sons: [
            { id: 'c-tot', nom: 'Early', mot: 'It all comes fast.' },
            { id: 'c-droit', nom: 'Straight' },
            { id: 'c-tard', nom: 'Late', mot: 'Only at the end.' },
          ],
        },
        { type: 'astuce', texte: 'Press on Volume at 100: without pressing, silence.' },
      ],
    },
    {
      id: 'matieres',
      court: 'Materials',
      titre: 'Thirteen materials',
      slogan: 'Two at a time.',
      blocs: [
        {
          type: 'texte',
          p: ['A and B. Blend moves from one to the other. Each material has two settings of its own, with its own words.'],
        },
        {
          type: 'sons',
          titre: 'All thirteen',
          sons: [
            { id: 'mat-bow', nom: 'Bow', mot: 'A bow.' },
            { id: 'mat-reed', nom: 'Reed', mot: 'A reed.' },
            { id: 'mat-flute', nom: 'Flute', mot: 'A jet of air.' },
            { id: 'mat-string', nom: 'String', mot: 'A plucked string.' },
            { id: 'mat-mallet', nom: 'Mallet', mot: 'Bars and bells.' },
            { id: 'mat-glass', nom: 'Glass', mot: 'The rim of a glass.' },
            { id: 'mat-saw', nom: 'Saw', mot: 'The big synth.' },
            { id: 'mat-sync', nom: 'Sync', mot: 'It screams.' },
            { id: 'mat-fold', nom: 'Fold', mot: 'A folded wave.' },
            { id: 'mat-fm', nom: 'FM', mot: 'Metal.' },
            { id: 'mat-voice', nom: 'Voice', mot: 'Vowels.' },
            { id: 'mat-tones', nom: 'Tones', mot: 'A supple organ.' },
            { id: 'mat-air', nom: 'Air', mot: 'Wind.' },
          ],
        },
        {
          type: 'sons',
          titre: 'From A to B: Bow and Glass',
          sons: [
            { id: 'ab-a', nom: 'A alone' },
            { id: 'ab-moitie', nom: 'Half' },
            { id: 'ab-b', nom: 'B alone' },
            { id: 'ab-doigt', nom: 'Under the finger', mot: 'Press turns Blend.' },
          ],
        },
      ],
    },
    {
      id: 'filtre',
      court: 'Filter',
      titre: 'Filter and low end',
      slogan: 'Shape it.',
      blocs: [
        {
          type: 'texte',
          p: ['Drag the dot: sideways is Cutoff, up and down is Res. The wave and the filter move as you play.'],
        },
        {
          type: 'sons',
          titre: 'Four filters',
          sons: [
            { id: 'f-low-24', nom: 'Low 24', mot: 'Firm.' },
            { id: 'f-low-12', nom: 'Low 12', mot: 'Gentle.' },
            { id: 'f-band', nom: 'Band', mot: 'The middle.' },
            { id: 'f-high', nom: 'High', mot: 'No lows.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sub: an octave under A',
          sons: [
            { id: 'sub-non', nom: 'Without' },
            { id: 'sub-oui', nom: 'With', mot: 'The low end stays full.' },
          ],
        },
        { type: 'astuce', texte: 'Too thin or too whistly? Turn Sub up.' },
      ],
    },
    {
      id: 'jeu',
      court: 'Playing',
      titre: 'How it plays',
      slogan: 'In tune, tied, or free.',
      blocs: [
        {
          type: 'sons',
          titre: 'Poly, Mono, Legato',
          sons: [
            { id: 'v-poly', nom: 'Poly', mot: 'One voice per finger.' },
            { id: 'v-mono', nom: 'Mono', mot: 'One note, restarting.' },
            { id: 'v-legato', nom: 'Legato', mot: 'One note that slides.' },
          ],
        },
        {
          type: 'sons',
          titre: 'In Tune: the same playing',
          sons: [
            { id: 't-libre', nom: '0 %', mot: 'Fingers land off pitch.' },
            { id: 't-juste', nom: '100 %', mot: 'The note comes back in tune.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Slide starts from',
          sons: [
            { id: 's-milieu', nom: 'Middle', mot: 'The middle.' },
            { id: 's-pose', nom: 'Landing', mot: 'Where the finger lands.' },
            { id: 's-bas', nom: 'Bottom', mot: 'The bottom.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Weight', 'Calms a nervous controller.'],
            ['Bend', 'How much the note follows the finger.'],
            ['Glide Time', 'The time from one note to the next.'],
          ],
        },
      ],
    },
    {
      id: 'espace',
      court: 'Space',
      titre: 'The effects',
      slogan: 'Around the note.',
      blocs: [
        {
          type: 'sons',
          titre: 'The same phrase',
          sons: [
            { id: 'e-sec', nom: 'Dry' },
            { id: 'e-chorus', nom: 'Chorus', mot: 'Wider.' },
            { id: 'e-delay', nom: 'Delay', mot: 'Echoes.' },
            { id: 'e-reverb', nom: 'Reverb', mot: 'A hall.' },
            { id: 'e-shimmer', nom: 'Shimmer', mot: 'An octave takes off.' },
          ],
        },
        {
          type: 'sons',
          titre: 'An effect under the finger',
          sons: [
            { id: 'e-note', nom: 'Two notes', mot: 'The second one presses: the reverb opens for it alone.' },
          ],
        },
      ],
    },
    {
      id: 'grand',
      court: 'Large',
      titre: 'Full size',
      slogan: 'All five gestures at once.',
      blocs: [
        { type: 'film', src: 'grand', alt: 'The large view of Touch while playing', mesure: [1600, 963] },
        {
          type: 'texte',
          p: ['The two-point button enlarges it: fingers on top, the five gestures side by side, everything else below.'],
        },
        { type: 'image', src: 'grand-nappe', alt: 'Choir of Wires, large', mesure: [2260, 1360] },
        { type: 'image', src: 'grand-cordes', alt: 'Solo Cello, large', mesure: [2260, 1360] },
      ],
    },
    {
      id: 'calibrer',
      court: 'Your hand',
      titre: 'Your hand',
      slogan: 'Fit it to you.',
      blocs: [
        {
          type: 'pas',
          items: [
            ['Plug in', 'Your MPE controller. Yellow at the top: it is recognised.'],
            ['If not', 'Preferences, MIDI: tick MPE next to its name.'],
            ['Calibrate', 'Five very soft notes, then five full force.'],
            ['Done', 'All of Sonaa Studio knows your hand.'],
          ],
        },
        {
          type: 'texte',
          p: ['Without a controller, the Trackpad button in the bar turns the Mac trackpad into a surface for ten fingers and more.'],
        },
        { type: 'astuce', texte: 'With the mouse too: click a circle on the finger screen, the wheel sets the pressure.' },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your sound',
      slogan: 'A solo in six steps.',
      blocs: [
        {
          type: 'texte',
          p: ['Hear each step, then do it. A saw and a reed.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A saw', texte: 'Bare.', regle: 'A: Saw, Tune -12. Cutoff fully open. No link except Press on Volume at 100.' },
            { son: 'pas-2', titre: 'Add a reed', texte: 'Meatier.', regle: 'B: Reed, Tune -12, Shape 60. Blend 35, Sub 35.' },
            { son: 'pas-3', titre: 'Close, then press', texte: 'It opens under the finger.', regle: 'Cutoff 550, Res 20. Press: Cutoff +40, Volume +65.' },
            { son: 'pas-4', titre: 'Slide up', texte: 'It changes material.', regle: 'Slide: Blend +45, Cutoff +15. Slide starts from Landing.' },
            { son: 'pas-5', titre: 'The hit and the release', texte: 'It reacts to everything.', regle: 'Strike: Cutoff +15, Volume +25. Lift: Release +40. In Tune 30 %.' },
            { son: 'pas-6', titre: 'Space', texte: 'There is your solo.', regle: 'Delay 16, 1/8 D, Feedback 36. Reverb 22, Size 50. Drift 15.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it.' },
      ],
    },
    {
      id: 'sons',
      court: '114 presets',
      titre: '114 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['Ten families. The next one starts by itself.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: TOUCH_PRESETS[0][0], mot: 'A singing voice.', sons: TOUCH_PRESETS[0][1] },
            { nom: TOUCH_PRESETS[1][0], mot: 'Low end under the finger.', sons: TOUCH_PRESETS[1][1] },
            { nom: TOUCH_PRESETS[2][0], mot: 'Carpets that move.', sons: TOUCH_PRESETS[2][1] },
            { nom: TOUCH_PRESETS[3][0], mot: 'Bowed.', sons: TOUCH_PRESETS[3][1] },
            { nom: TOUCH_PRESETS[4][0], mot: 'Breathed.', sons: TOUCH_PRESETS[4][1] },
            { nom: TOUCH_PRESETS[5][0], mot: 'Short and lively.', sons: TOUCH_PRESETS[5][1] },
            { nom: TOUCH_PRESETS[6][0], mot: 'For both hands.', sons: TOUCH_PRESETS[6][1] },
            { nom: TOUCH_PRESETS[7][0], mot: 'Struck, ringing.', sons: TOUCH_PRESETS[7][1] },
            { nom: TOUCH_PRESETS[8][0], mot: 'Throats.', sons: TOUCH_PRESETS[8][1] },
            { nom: TOUCH_PRESETS[9][0], mot: 'Materials.', sons: TOUCH_PRESETS[9][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Its cousins',
      slogan: 'The same idea of touch.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'ROLI Seaboard', pareil: 'A soft keyboard, every finger on its own.', ici: 'Five named gestures, set one by one.' },
            { nom: 'LinnStrument', pareil: 'A finger-sensitive grid.', ici: 'Calibrate fits the force to your hand.' },
            { nom: 'Haken Continuum', pareil: 'A continuous surface, sounds that breathe.', ici: 'Thirteen materials that blend.' },
            { nom: 'Expressive E Osmose', pareil: 'Pressure first.', ici: 'Press changes volume, filter, material.' },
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
            ['No sound.', 'Press on Volume needs pressure. Press, or lower that link.'],
            ['My controller plays but nothing glides.', 'Tick MPE next to its name in Preferences, MIDI.'],
            ['The force feels wrong.', 'Click Calibrate: five soft notes, five hard ones.'],
            ['It jitters.', 'Raise Weight to 30 %.'],
            ['Only one note comes out.', 'It is in Mono or Legato. Click Poly.'],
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
            { nom: 'Fingers', ids: TOUCH_REGLAGES.doigts },
            { nom: 'Gestures', ids: TOUCH_REGLAGES.gestes },
            { nom: 'Links', ids: TOUCH_REGLAGES.liens },
            { nom: 'Materials', ids: TOUCH_REGLAGES.matieres },
            { nom: 'Filter and envelope', ids: TOUCH_REGLAGES.filtre },
            { nom: 'Playing', ids: TOUCH_REGLAGES.jeu },
            { nom: 'Effects', ids: TOUCH_REGLAGES.espace },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'Made for MPE, and it sounds.',
      blocs: [
        {
          type: 'texte',
          p: [
            'It was born for MPE controllers: easy to pick up, with plenty of sounds.',
            'The first sounds were too much like mosquitoes. The bank was remade, bigger and lower.',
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
              'December 26, 2026',
              '1.1.898',
              'The current face: the ribbon.',
            ],
            [
              'December 26, 2026',
              '1.1.890',
              'Poly, Mono, Legato in the track view.',
            ],
            [
              'December 26, 2026',
              '1.1.761',
              'A new bank and the Sub.',
            ],
            [
              'December 25, 2026',
              '0.1.638',
              'The Mac trackpad becomes an MPE surface.',
            ],
            [
              'December 25, 2026',
              '0.1.515',
              'Touch arrives.',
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
            'I wanted a plugin made for MPE, one that works extremely well.',
            'Easy with a controller, with good sounds from the start.',
            'Put a finger down, press, and hear it answer you.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
