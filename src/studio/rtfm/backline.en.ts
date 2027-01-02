/* LE GUIDE DE BACKLINE, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/backline.json), jamais recopies ici. */

import { BACKLINE_AFFICHE, BACKLINE_PRESETS, BACKLINE_REGLAGES } from './backline.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Backline, in English
export const BACKLINE_EN: Guide = {
  titreSeo: 'Backline, the full guide: guitars, amps and pedals · Sonaa Studio RTFM',
  description: 'The full manual for Backline: 206 sounds to hear, 46 pedals, ten amps, eight cabinets, a step by step tutorial and every setting.',
  affiche: BACKLINE_AFFICHE,
  slogan: 'Play guitar. No guitar needed.',
  phrase: 'Twenty instruments, 46 pedals, ten amps and eight cabinets, along a single ribbon.',
  vedette: {
    id: 'p-neon-strings',
    nom: 'Hear Neon Strings',
    mot: 'The sound Backline arrives with.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'And you are plugged in.',
      blocs: [
        { type: 'film', src: 'plancher', alt: 'Backline’s floor: the instrument, the amp, the chorus and the hall open one after the other', mesure: [1600, 800] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Backline. Drag it onto a MIDI track.'],
            ['Play', 'Your MIDI keyboard, or the computer’s with Shift M.'],
            ['Change the preset', 'The arrows next to the name. There are 77.'],
            ['Switch a pedal off', 'Click its switch, at the bottom. Click again, it is back.'],
          ],
        },
        { type: 'astuce', texte: 'An empty spot? Click the +. All 46 pedals open below.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'It all sits on the ribbon.',
      blocs: [
        {
          type: 'texte',
          p: ['The sound starts on the left and leaves on the right. Click an object: it opens below.'],
        },
        {
          type: 'visite',
          src: 'source',
          alt: 'The face of Backline, numbered 1 to 9: the instrument, the pedals, the amp, the cabinet',
          mesure: [1760, 672],
          zones: [
            { nom: 'The instrument', texte: 'What you play. Guitar, bass, keys, synth, or a sound of your own.', chapitre: 'instruments', repere: [2, 11] },
            { nom: 'Before the amp', texte: 'Six spots. Compressors, wahs and distortions often go here.', chapitre: 'pedales', repere: [15.4, 11] },
            { nom: 'An empty spot', texte: 'Click the +, pick a pedal. You can also drag one that is already there.', chapitre: 'pedales', repere: [32.6, 21] },
            { nom: 'The amp', texte: 'Ten, three of them for bass. Or none at all.', chapitre: 'ampli', repere: [43.7, 11] },
            { nom: 'The cabinet', texte: 'The speaker, and a mic you move in front of it.', chapitre: 'baffle', repere: [59.8, 11] },
            { nom: 'After the amp', texte: 'Four spots. Echoes and halls stay clean here.', chapitre: 'pedales', repere: [71, 11] },
            { nom: 'Instrument, Play, Sample', texte: 'Three pages: choose, play, or drop a sound.', chapitre: 'jeu', repere: [2, 48.5] },
            { nom: 'Your Sample', texte: 'A sound of yours instead of the guitar. It goes through the same pedals.', chapitre: 'sample', repere: [64.1, 78] },
            { nom: 'The six knobs', texte: 'The player’s hand: the attack, the spot, the palm.', chapitre: 'instruments', repere: [66.4, 52] },
          ],
        },
      ],
    },
    {
      id: 'instruments',
      court: 'Instruments',
      titre: 'Twenty instruments',
      slogan: 'Not one recording inside.',
      blocs: [
        {
          type: 'texte',
          p: ['A string, a reed, a wave: all of it computed while you play. Have a listen.'],
        },
        {
          type: 'sons',
          titre: 'Eight guitars',
          sons: [
            { id: 'i-single-coil', nom: 'Single Coil', mot: 'Clean and thin. Funk, arpeggios.' },
            { id: 'i-twin-coil', nom: 'Twin Coil', mot: 'Fat and warm. Rock.' },
            { id: 'i-hollow-body', nom: 'Hollow Body', mot: 'Round, muffled. Jazz.' },
            { id: 'i-baritone', nom: 'Baritone', mot: 'A fourth lower. Western.' },
            { id: 'i-twelve', nom: 'Twelve', mot: 'Twelve strings. It shines.' },
            { id: 'i-acoustic', nom: 'Acoustic', mot: 'Steel strings, wooden body.' },
            { id: 'i-nylon', nom: 'Nylon', mot: 'Soft, played with the fingers.' },
            { id: 'i-endless', nom: 'Endless', mot: 'The note never dies.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Four basses',
          sons: [
            { id: 'i-finger-bass', nom: 'Finger Bass', mot: 'Fingers, round.' },
            { id: 'i-pick-bass', nom: 'Pick Bass', mot: 'With a pick, it bites.' },
            { id: 'i-slap-bass', nom: 'Slap Bass', mot: 'The thumb hits, the string snaps.' },
            { id: 'i-fretless', nom: 'Fretless', mot: 'No frets. It sings.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Four keyboards',
          sons: [
            { id: 'i-tine-piano', nom: 'Tine Piano', mot: 'Tines, almost bells.' },
            { id: 'i-reed-piano', nom: 'Reed Piano', mot: 'Nasal. It growls when you hit it.' },
            { id: 'i-clav', nom: 'Clav', mot: 'Keys that pluck a string.' },
            { id: 'i-organ', nom: 'Organ', mot: 'A drawbar organ.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Four synths',
          sons: [
            { id: 'i-wide-saw', nom: 'Wide Saw', mot: 'A wall of saws.' },
            { id: 'i-pulse', nom: 'Pulse', mot: 'An old video game.' },
            { id: 'i-sync-lead', nom: 'Sync Lead', mot: 'A lead that tears.' },
            { id: 'i-strings', nom: 'Strings', mot: 'Synth strings.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The same guitar, another hand',
          sons: [
            { id: 'place-chevalet', nom: 'By the bridge', mot: 'Dry, bright, a little mean.' },
            { id: 'place-manche', nom: 'By the neck', mot: 'Round. The same string, further up.' },
            { id: 'mediator', nom: 'With a pick', mot: 'Attack up. It grabs.' },
            { id: 'doigt', nom: 'With a finger', mot: 'Attack down. The note comes in gently.' },
            { id: 'mute-non', nom: 'Open strings', mot: 'Mute at zero.' },
            { id: 'mute-oui', nom: 'Palm down', mot: 'Mute at 70 %. Short and tight.' },
          ],
        },
        { type: 'astuce', texte: 'The six knobs change names with the instrument. On the organ, they do other things.' },
      ],
    },
    {
      id: 'jeu',
      court: 'Playing',
      titre: 'Playing',
      slogan: 'One key, six strings.',
      blocs: [
        { type: 'film', src: 'manche', alt: 'Backline’s neck: the strings of Open Highway ring, chord after chord', mesure: [1600, 800] },
        {
          type: 'texte',
          p: ['The Play page. One key plays a whole chord, fingered as on a real neck. The strings that ring light up.'],
        },
        {
          type: 'sons',
          titre: 'The same key, nine shapes',
          sons: [
            { id: 'accord-note', nom: 'Note', mot: 'One string.' },
            { id: 'accord-octave', nom: 'Octave', mot: 'The same one, twice.' },
            { id: 'accord-power', nom: 'Power', mot: 'Rock.' },
            { id: 'accord-major', nom: 'Major', mot: 'Happy.' },
            { id: 'accord-minor', nom: 'Minor', mot: 'Dark.' },
            { id: 'accord-sus-2', nom: 'Sus 2', mot: 'Neither happy nor sad.' },
            { id: 'accord-sus-4', nom: 'Sus 4', mot: 'It waits for what comes next.' },
            { id: 'accord-seventh', nom: 'Seventh', mot: 'The blues.' },
            { id: 'accord-minor-7', nom: 'Minor 7', mot: 'Soft, soul.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Strum',
          sons: [
            { id: 'strum-sans', nom: 'Without', mot: 'Every string at once.' },
            { id: 'strum-avec', nom: 'With', mot: 'The hand sweeps across.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Drag across the neck', 'You strum the strings with the mouse.'],
            ['Legato, then a little Glide', 'The finger slides from note to note.'],
            ['Vib', 'The finger trembles as the note holds.'],
          ],
        },
      ],
    },
    {
      id: 'sample',
      court: 'Your Sample',
      titre: 'Your Sample',
      slogan: 'Drop a sound. It is plugged in.',
      blocs: [
        { type: 'image', src: 'sample', alt: 'Backline’s Sample page: the wave of the riff Pacific Coast and the twenty-eight sounds of the library', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Drop a file anywhere on Backline. A voice, a loop, some drums: it goes through your pedals.'],
        },
        {
          type: 'sons',
          titre: 'The same riff',
          sons: [
            { id: 'son-nu', nom: 'Bare', mot: 'Pacific Coast, from the library.' },
            { id: 'son-pedales', nom: 'Through the pedals', mot: 'Velcro, Phaser, Ping Pong, Hall.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Keys', 'You play it on the keyboard, at the right pitch.'],
            ['Shot', 'All of it, on every key.'],
            ['Loop', 'Looped, at the tempo of the Session.'],
            ['Drag the edges of the wave', 'You keep only a piece of it.'],
          ],
        },
        { type: 'astuce', texte: 'Nothing at hand? Twenty-eight sounds wait on the right: twelve riffs, eight basses, eight notes.' },
      ],
    },
    {
      id: 'pedales',
      court: 'Pedals',
      titre: '46 pedals',
      slogan: 'Each one its own box.',
      blocs: [
        { type: 'image', src: 'etagere', alt: 'Backline’s pedals, sorted by family under the floor', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Six spots before the amp, four after. Hear the same sound, one pedal at a time.'],
        },
        {
          type: 'sons',
          titre: 'To begin with',
          sons: [
            { id: 'e-rien', nom: 'No pedal', mot: 'The sound we start from.' },
            { id: 'e-squeeze', nom: 'Squeeze', mot: 'Everything evens out. Notes last.' },
            { id: 'e-wah', nom: 'Wah', mot: 'A foot on the pedal.' },
            { id: 'e-auto-wah', nom: 'Auto Wah', mot: 'It opens when you play hard.' },
            { id: 'e-talk', nom: 'Talk', mot: 'The guitar says vowels.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Pitch',
          sons: [
            { id: 'e-octaver', nom: 'Octaver', mot: 'A bass plays along.' },
            { id: 'e-pitch', nom: 'Pitch', mot: 'A second note, at the interval you pick.' },
            { id: 'e-detune', nom: 'Detune', mot: 'Two copies, slightly off. Wide.' },
            { id: 'e-ring', nom: 'Ring', mot: 'Bells and robots.' },
          ],
        },
        {
          type: 'sons',
          titre: 'What sways',
          sons: [
            { id: 'e-chorus', nom: 'Chorus', mot: 'Liquid.' },
            { id: 'e-flanger', nom: 'Flanger', mot: 'A plane goes by.' },
            { id: 'e-phaser', nom: 'Phaser', mot: 'Hollows that travel.' },
            { id: 'e-vibe', nom: 'Vibe', mot: 'An old phaser with a limp.' },
            { id: 'e-tremolo', nom: 'Tremolo', mot: 'The volume beats.' },
            { id: 'e-vibrato', nom: 'Vibrato', mot: 'The pitch sways.' },
            { id: 'e-rotary', nom: 'Rotary', mot: 'A speaker that spins.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Echoes',
          sons: [
            { id: 'e-delay', nom: 'Delay', mot: 'Clean.' },
            { id: 'e-tape-echo', nom: 'Tape Echo', mot: 'The tape wears and drifts.' },
            { id: 'e-analog-echo', nom: 'Analog Echo', mot: 'Dark, behind.' },
            { id: 'e-ping-pong', nom: 'Ping Pong', mot: 'Left, right.' },
            { id: 'e-reverse', nom: 'Reverse', mot: 'Each piece comes back in reverse.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Rooms',
          sons: [
            { id: 'e-spring', nom: 'Spring', mot: 'The spring of an old amp.' },
            { id: 'e-room', nom: 'Room', mot: 'A room, short.' },
            { id: 'e-hall', nom: 'Hall', mot: 'A large hall.' },
            { id: 'e-shimmer', nom: 'Shimmer', mot: 'The hall climbs an octave. A choir.' },
            { id: 'e-freeze', nom: 'Freeze', mot: 'The moment stops. Play over it.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Order changes everything',
          sons: [
            { id: 'ordre-delay-debut', nom: 'Echo, then Distortion', mot: 'The echoes get crushed into the wall.' },
            { id: 'ordre-delay-fin', nom: 'Distortion, then echo', mot: 'The wall repeats, cleanly.' },
            { id: 'wah-avant', nom: 'Wah, then Fuzz', mot: 'The fuzz eats the sweep.' },
            { id: 'wah-apres', nom: 'Fuzz, then Wah', mot: 'The sweep comes out huge.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Drag a pedal to another spot', 'They trade places.'],
            ['Turn a drawn knob', 'Right on the pedal. Double-click: back to its starting value.'],
            ['Remove', 'The spot empties. Cmd Z brings the pedal back.'],
          ],
        },
      ],
    },
    {
      id: 'distorsions',
      court: 'Distortions',
      titre: 'Distortions',
      slogan: 'Eighteen. Four circuits each.',
      blocs: [
        { type: 'film', src: 'circuits', alt: 'The four circuits of Chainsaw in turn: Buzzsaw, Rust, Swarm, Engine', mesure: [1600, 800] },
        {
          type: 'texte',
          p: ['The same riff, nineteen times. The first one is clean.'],
        },
        {
          type: 'sons',
          titre: 'The classics',
          sons: [
            { id: 'd-rien', nom: 'Clean', mot: 'Before the storm.' },
            { id: 'd-overdrive', nom: 'Overdrive', mot: 'Soft, mids up front.' },
            { id: 'd-distortion', nom: 'Distortion', mot: 'Straight and tight.' },
            { id: 'd-fuzz', nom: 'Fuzz', mot: 'Dirty. It spits as it dies.' },
            { id: 'd-sustain-fuzz', nom: 'Sustain Fuzz', mot: 'A fat wall that holds.' },
            { id: 'd-octave-fuzz', nom: 'Octave Fuzz', mot: 'With the octave above.' },
            { id: 'd-tube', nom: 'Tube', mot: 'A tube warming up.' },
            { id: 'd-bass-drive', nom: 'Bass Drive', mot: 'The lows stay clean.' },
            { id: 'd-crush', nom: 'Crush', mot: 'An old console.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The fierce ones',
          sons: [
            { id: 'd-metal', nom: 'Metal', mot: 'Three stages of gain.' },
            { id: 'd-chainsaw', nom: 'Chainsaw', mot: 'It saws.' },
            { id: 'd-gravel', nom: 'Gravel', mot: 'Attacks turn to gravel.' },
            { id: 'd-velcro', nom: 'Velcro', mot: 'A battery about to die.' },
            { id: 'd-folder', nom: 'Folder', mot: 'The wave folds.' },
            { id: 'd-tri-band', nom: 'Tri Band', mot: 'Lows, mids, highs: each on its own.' },
            { id: 'd-meltdown', nom: 'Meltdown', mot: 'The amp collapses, then howls.' },
            { id: 'd-torn', nom: 'Torn', mot: 'A torn speaker.' },
            { id: 'd-square', nom: 'Square', mot: 'Your guitar becomes a video game.' },
            { id: 'd-mangler', nom: 'Mangler', mot: 'Scrambled numbers. The meanest.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Metal',
          sons: [
            { id: 'c-metal-modern', nom: 'Modern', mot: 'Tight, full of lows.' },
            { id: 'c-metal-vintage', nom: 'Vintage', mot: 'Less gain, rounder.' },
            { id: 'c-metal-tight', nom: 'Tight', mot: 'Lows cut sharp.' },
            { id: 'c-metal-raw', nom: 'Raw', mot: 'All the treble out.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Chainsaw',
          sons: [
            { id: 'c-chainsaw-buzzsaw', nom: 'Buzzsaw', mot: 'The death metal saw.' },
            { id: 'c-chainsaw-rust', nom: 'Rust', mot: 'Rusty, darker.' },
            { id: 'c-chainsaw-swarm', nom: 'Swarm', mot: 'A swarm.' },
            { id: 'c-chainsaw-engine', nom: 'Engine', mot: 'A big engine.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Velcro',
          sons: [
            { id: 'c-velcro-zip', nom: 'Zip', mot: 'It stops dead.' },
            { id: 'c-velcro-rip', nom: 'Rip', mot: 'Cloth being torn.' },
            { id: 'c-velcro-stutter', nom: 'Stutter', mot: 'It stutters.' },
            { id: 'c-velcro-bug', nom: 'Bug', mot: 'An insect.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tight', 'Takes lows out first. Low notes stay sharp.'],
            ['Mid EQ', 'Up, you step forward. Down, you build a wall.'],
            ['Gate', 'Silence, even at full gain.'],
            ['Dry', 'Some of the sound from before. To keep the bottom of a bass.'],
          ],
        },
      ],
    },
    {
      id: 'ampli',
      court: 'Amp',
      titre: 'The amp',
      slogan: 'It gives the grain.',
      blocs: [
        { type: 'image', src: 'ampli', alt: 'The amp page: Direct and the ten amps as drawings, Gain and its five knobs', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Click a drawing, the amp changes. Play softer and the sound cleans up.'],
        },
        {
          type: 'sons',
          titre: 'For guitar',
          sons: [
            { id: 'a-direct', nom: 'Direct', mot: 'No amp.' },
            { id: 'a-glass', nom: 'Glass', mot: 'Clean, bright.' },
            { id: 'a-jangle', nom: 'Jangle', mot: 'Clean, with some bite.' },
            { id: 'a-tweed', nom: 'Tweed', mot: 'Small, old. It gives in fast.' },
            { id: 'a-crunch', nom: 'Crunch', mot: 'Rock.' },
            { id: 'a-lead', nom: 'Lead', mot: 'It sings for a long time.' },
            { id: 'a-stack', nom: 'Stack', mot: 'A lot of gain, tight.' },
            { id: 'a-wall', nom: 'Wall', mot: 'The heaviest.' },
          ],
        },
        {
          type: 'sons',
          titre: 'For bass',
          sons: [
            { id: 'a-bass-tube', nom: 'Bass Tube', mot: 'Big head, warm.' },
            { id: 'a-bass-punch', nom: 'Bass Punch', mot: 'Clean and fast.' },
            { id: 'a-bass-round', nom: 'Bass Round', mot: 'Round, muffled.' },
          ],
        },
        { type: 'astuce', texte: 'Direct removes the amp. Your pedals play alone: perfect for a synth.' },
      ],
    },
    {
      id: 'baffle',
      court: 'Cabinet',
      titre: 'The cabinet',
      slogan: 'A mic, and you hunt.',
      blocs: [
        { type: 'image', src: 'baffle', alt: 'The cabinet page: the mic in front of a 4x12 and the eight cabinets', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['The speaker rounds everything off. Without it, a driven amp fizzes. Hear the first one.'],
        },
        {
          type: 'sons',
          titre: 'The same amp',
          sons: [
            { id: 'b-sans', nom: 'No Cab', mot: 'Raw. It fizzes.' },
            { id: 'b-1x10', nom: '1x10', mot: 'Small, tight.' },
            { id: 'b-1x12-open', nom: '1x12 Open', mot: 'Airy.' },
            { id: 'b-2x12', nom: '2x12', mot: 'Balanced.' },
            { id: 'b-4x12', nom: '4x12', mot: 'The big rock one.' },
            { id: 'b-4x12-modern', nom: '4x12 Modern', mot: 'Deeper, more scooped.' },
          ],
        },
        {
          type: 'sons',
          titre: 'For bass',
          sons: [
            { id: 'b-1x15-bass', nom: '1x15 Bass', mot: 'One big cone.' },
            { id: 'b-4x10-bass', nom: '4x10 Bass', mot: 'Fast, precise.' },
            { id: 'b-8x10-bass', nom: '8x10 Bass', mot: 'The fridge.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The mic',
          sons: [
            { id: 'micro-centre', nom: 'In the middle', mot: 'Bright, up front.' },
            { id: 'micro-bord', nom: 'At the edge', mot: 'Softer.' },
            { id: 'micro-loin', nom: 'Far away', mot: 'Fewer lows, a bit of the floor.' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Your sound',
      titre: 'Your sound',
      slogan: 'From a bare string to a sound of your own, in six steps.',
      blocs: [
        {
          type: 'texte',
          p: ['Hear each step, then do it in the app. Start from the Init preset.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A string', texte: 'Dry. Nothing carries it.', regle: 'Single Coil instrument. No amp, no pedal.' },
            { son: 'pas-2', titre: 'A hand', texte: 'One key, one chord. The hand sweeps the strings.', regle: 'Play page: Minor 7, Strum at 30 %. Sustain at 70 %, Mute at 10 %.' },
            { son: 'pas-3', titre: 'An amp', texte: 'Now it is in a room.', regle: 'Glass amp, Gain at 40 %. 2x12 cabinet, Room at 12 %.' },
            { son: 'pas-4', titre: 'The groove', texte: 'Everything evens out, and it talks.', regle: 'Before the amp: Squeeze, then Auto Wah.' },
            { son: 'pas-5', titre: 'A little dirt', texte: 'The sound takes a step forward.', regle: 'Overdrive behind them, Drive at 35 %.' },
            { son: 'pas-6', titre: 'Some space', texte: 'All that is left is to play.', regle: 'After the amp: Phaser, Ping Pong, Hall.' },
          ],
        },
        { type: 'astuce', texte: 'Save it: the bookmark, in the bar. It keeps the instrument, the pedals and their order.' },
      ],
    },
    {
      id: 'sons',
      court: '77 presets',
      titre: '77 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['The next one starts by itself. From the cleanest to the dirtiest, and back.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: 'Clean guitars', mot: 'They shine.', sons: BACKLINE_PRESETS.claires },
            { nom: 'Driven guitars', mot: 'They bite.', sons: BACKLINE_PRESETS.saturees },
            { nom: 'Acoustic', mot: 'Wood and air.', sons: BACKLINE_PRESETS.acoustiques },
            { nom: 'Basses', mot: 'The bottom of the band.', sons: BACKLINE_PRESETS.basses },
            { nom: 'Keys', mot: 'Reeds, tines and drawbars.', sons: BACKLINE_PRESETS.claviers },
            { nom: 'Synths', mot: 'A machine in an amp.', sons: BACKLINE_PRESETS.synthes },
            { nom: 'Heavy', mot: 'Warn the neighbours.', sons: BACKLINE_PRESETS.lourds },
            { nom: 'Ambient', mot: 'One note, and you wait.', sons: BACKLINE_PRESETS.ambiances },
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
            { nom: 'Native Instruments Guitar Rig', pareil: 'Amps, cabinets, pedals, in the order you want.', ici: 'The instrument is inside. No guitar to plug in.' },
            { nom: 'IK Multimedia AmpliTube', pareil: 'A mic you move in front of the speaker.', ici: 'One mic, two moves: towards the edge, or further away.' },
            { nom: 'Ableton Tension', pareil: 'A string that is computed, not recorded.', ici: 'You pick a guitar, not an equation.' },
            { nom: 'Boss HM-2', pareil: 'Two bumps in the mids, all the way up: the saw of Swedish death metal.', ici: 'Chainsaw follows the same idea. Plus three other circuits.' },
            { nom: 'The Leslie speaker', pareil: 'A speaker spinning behind an organ.', ici: 'Rotary, on anything. Even a bass.' },
            { nom: 'A real pedalboard', pareil: 'Boxes, knobs, a switch.', ici: 'No batteries. No crackling cable.' },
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
            ['I have a real guitar.', 'Use Backline FX, among the Effects. The same pedals and amps, on an audio track. The tuner is there too.'],
            ['My chord turns to mush.', 'Too many notes in too much gain. Switch to Power, or use Tri Band: it drives each band on its own.'],
            ['It fizzes.', 'A driven amp without a cabinet. Put one back.'],
            ['It hisses between notes.', 'Raise Gate, at the bottom. Just enough for a clean silence.'],
            ['Glide does nothing.', 'It needs Mono or Legato. In Poly, it sleeps.'],
            ['Octaver plays wrong notes.', 'Give it one note at a time. A chord confuses it.'],
            ['I broke everything.', 'Cmd Z, or Ctrl Z on Windows. Pedals, amp, order: it all comes back.'],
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
          p: ['Click a group to open it. All 46 pedals and their circuits are in there.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'The floor', ids: BACKLINE_REGLAGES.plancher },
            { nom: 'The instruments', ids: BACKLINE_REGLAGES.instruments },
            { nom: 'Playing', ids: BACKLINE_REGLAGES.jeu },
            { nom: 'Your Sample', ids: BACKLINE_REGLAGES.sample },
            { nom: 'The distortions', ids: BACKLINE_REGLAGES.distorsions },
            { nom: 'The other pedals', ids: BACKLINE_REGLAGES.pedales },
            { nom: 'The amps', ids: BACKLINE_REGLAGES.amplis },
            { nom: 'The cabinets and the mic', ids: BACKLINE_REGLAGES.baffles },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'Three days, 46 pedals.',
      blocs: [
        {
          type: 'texte',
          p: [
            'It began with a simple request: a plugin for guitars and basses, with a big stock of effects.',
            'Then a second one: what if you could play it directly, without a guitar? The amp became an instrument. The original effect lives on: it is Backline FX.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              'December 31, 2026',
              '1.2.1434',
              'A preset with our name on it, among the Heavy ones: Maudite Machine.',
            ],
            [
              'December 30, 2026',
              '1.2.1401',
              'Changing the preset no longer plays a sound.',
            ],
            [
              'December 30, 2026',
              '1.2.1388',
              'Ten fierce distortions, and four circuits for each of the eighteen.',
            ],
            [
              'December 30, 2026',
              '1.2.1372',
              'Every pedal gets its own box. Its knobs turn in place.',
            ],
            [
              'December 30, 2026',
              '1.2.1348',
              'Backline becomes an instrument: twenty models, chords, the neck, a dropped sound.',
            ],
            [
              'December 29, 2026',
              '1.2.1333',
              'The amp and the first pedals.',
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
            'The first time I opened it, it looked a bit too much like a toy. I asked for every pedal to have its own real box, with a little 3D. Not too much.',
            'Every preset also played a little phrase when you picked it. I did not want that sound. Now it waits for you to play.',
            'If a pedal is missing, tell me: Help menu, Report a bug.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
