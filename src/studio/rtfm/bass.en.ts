/* LE GUIDE DE BASS, en anglais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/bass.json), jamais recopies ici. */

import { BASS_AFFICHE, BASS_PRESETS, BASS_REGLAGES } from './bass.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Bass, in English
export const BASS_EN: Guide = {
  titreSeo: 'Bass, the full guide: 21 bass styles · Sonaa Studio RTFM',
  description: 'The full manual for Bass: 21 styles, 343 sounds to hear, 15 machines, 11 filters, the sub, Roll, a step by step tutorial and every setting.',
  affiche: BASS_AFFICHE,
  slogan: 'The bass of your style, ready to play.',
  phrase: 'Twenty one styles, each with its own face. A clean sub underneath, and a sound waiting.',
  vedette: {
    id: 'p-red-curtain',
    nom: 'Hear Red Curtain',
    mot: 'The sound Bass arrives with.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Start',
      titre: '30 seconds',
      slogan: 'And it rolls.',
      blocs: [
        { type: 'film', src: 'styles', alt: 'The face of Bass changes with the style: Dark Disco, 303BT, Psy, Dubstep, SURUAT, 601ONUJ, Italo', mesure: [1600, 864] },
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Bass. Drag it onto a MIDI track.'],
            ['Pick your style', 'The Style menu, in the bar. The face changes with it.'],
            ['Hold a note', 'A low note: the computer keyboard works too (Shift M, then Z).'],
            ['Switch Roll on', 'The held note replays along the sixteen steps.'],
          ],
        },
        { type: 'astuce', texte: 'Picking the same style again moves to its next sound.' },
      ],
    },
    {
      id: 'visite',
      court: 'Tour',
      titre: 'The tour',
      slogan: 'One face, one bass.',
      blocs: [
        {
          type: 'texte',
          p: ['Every style has its own face. The All view shows the whole plugin, with every setting.'],
        },
        {
          type: 'visite',
          src: 'tout',
          alt: 'The All view of Bass, numbered 1 to 9: Line, Sub, Osc 1, Osc 2, Filter, Amp, Grit, LFO, Kick',
          mesure: [2480, 672],
          zones: [
            { nom: 'Line', texte: 'The steps your held note plays. Roll switches it on.', chapitre: 'roll', repere: [6, 57] },
            { nom: 'Sub', texte: 'The pure low end, apart from everything else.', chapitre: 'grave', repere: [16.8, 57] },
            { nom: 'Osc 1', texte: 'The machine that makes the body of the sound.', chapitre: 'machines', repere: [27.8, 57] },
            { nom: 'Osc 2', texte: 'A second wave: bigger, detuned.', chapitre: 'machines', repere: [38.8, 57] },
            { nom: 'Filter', texte: 'Eleven filters and their envelope.', chapitre: 'filtres', repere: [49.8, 57] },
            { nom: 'Amp', texte: 'How the note is born, holds and dies.', chapitre: 'reglages', repere: [60.8, 57] },
            { nom: 'Grit', texte: 'Dirties the machine. The sub stays clean.', chapitre: 'filtres', repere: [71.8, 57] },
            { nom: 'LFO', texte: 'A wave that moves the filter in time.', chapitre: 'effets', repere: [82.8, 57] },
            { nom: 'Kick', texte: 'The bass ducks under the kick, then returns.', chapitre: 'roll', repere: [93.8, 57] },
          ],
        },
      ],
    },
    {
      id: 'styles',
      court: 'Styles',
      titre: 'Twenty one faces',
      slogan: 'Your genre, its settings.',
      blocs: [
        {
          type: 'texte',
          p: ['Each face only shows what matters for its style. Hear the sound it arrives on.'],
        },
        {
          type: 'faces',
          items: [
            { src: 'face-dark-disco', nom: 'Dark Disco', mot: 'Galloping octaves, echo.', son: 'p-red-curtain', ecoute: 'Red Curtain' },
            { src: 'face-indie-dance', nom: 'Indie Dance', mot: 'A string that growls.', son: 'p-sunburn', ecoute: 'Sunburn' },
            { src: 'face-minimal', nom: 'Minimal', mot: 'Short, with space around.', son: 'p-dub-closet', ecoute: 'Dub Closet' },
            { src: 'face-italo', nom: 'Italo', mot: 'Sequencer octaves.', son: 'p-sunset-lane', ecoute: 'Sunset Lane' },
            { src: 'face-303bt', nom: '303BT', mot: 'Sixteen steps, a one octave keyboard.', son: 'p-echo-acid', ecoute: 'Echo Acid' },
            { src: 'face-deep-house', nom: 'Deep House', mot: 'Organ drawbars.', son: 'p-sunday-organ', ecoute: 'Sunday Organ' },
            { src: 'face-tech-house', nom: 'Tech House', mot: 'A short bounce, ghost notes.', son: 'p-elbow-room', ecoute: 'Elbow Room' },
            { src: 'face-techno', nom: 'Techno', mot: 'The rumble behind the kick.', son: 'p-hard-hat', ecoute: 'Hard Hat' },
            { src: 'face-psy', nom: 'Psy', mot: 'One beat, up close.', son: 'p-solar-kick', ecoute: 'Solar Kick' },
            { src: 'face-dubstep', nom: 'Dubstep', mot: 'Wobble speeds.', son: 'p-vowel-monster', ecoute: 'Vowel Monster' },
            { src: 'face-drum-n-bass', nom: 'Drum & Bass', mot: 'The Reese and its scoop.', son: 'p-moving-reese', ecoute: 'Moving Reese' },
            { src: 'face-garage', nom: 'Garage', mot: 'Woody, with gaps.', son: 'p-speed-donk', ecoute: 'Speed Donk' },
            { src: 'face-trap-808', nom: 'Trap 808', mot: 'Hit, tail, slide.', son: 'p-falling-808', ecoute: 'Falling 808' },
            { src: 'face-infra', nom: 'Infra', mot: 'Almost nothing but sub.', son: 'p-earthquake', ecoute: 'Earthquake' },
            { src: 'face-suruat', nom: 'SURUAT', mot: 'Thirteen foot pedals.', son: 'p-gliding-giant', ecoute: 'Gliding Giant' },
            { src: 'face-regayov', nom: 'REGAYOV', mot: 'An X Y square and two filters.', son: 'p-two-moons', ecoute: 'Two Moons' },
            { src: 'face-electro', nom: 'Electro', mot: 'Bits and accents.', son: 'p-robot-march', ecoute: 'Robot March' },
            { src: 'face-601onuj', nom: '601ONUJ', mot: 'All faders.', son: 'p-wide-horizon', ecoute: 'Wide Horizon' },
            { src: 'face-funk', nom: 'Funk', mot: 'Slaps and a talking filter.', son: 'p-space-boots', ecoute: 'Space Boots' },
            { src: 'face-goominim', nom: 'GOOMINIM', mot: 'Three waves into one filter.', son: 'p-big-brown-coat', ecoute: 'Big Brown Coat' },
            { src: 'face-sub', nom: 'Sub', mot: 'A sine, and everything that shapes it.', son: 'p-falling-sub', ecoute: 'Falling Sub' },
          ],
        },
        { type: 'astuce', texte: 'No face copies a real machine: everything stays in the Bass design.' },
      ],
    },
    {
      id: 'grave',
      court: 'Low end',
      titre: 'The sub',
      slogan: 'A sine, never dirtied.',
      blocs: [
        { type: 'film', src: 'psy', alt: 'The Psy face: the kick then the three notes, their force and length', mesure: [1600, 864] },
        {
          type: 'texte',
          p: ['Two floors that never tread on each other. Below, the sub: a sine, outside filter and drive. Above, the machine, cut under Split.'],
        },
        {
          type: 'sons',
          titre: 'The low end, one thing at a time',
          sons: [
            { id: 'sub-sans', nom: 'No sub', mot: 'The machine alone.' },
            { id: 'sub-avec', nom: 'With sub', mot: 'The same sound, grounded.' },
            { id: 'sub-seul', nom: 'The sub alone', mot: 'A pure sine.' },
            { id: 'sub-rond', nom: 'Shape at 60 %', mot: 'It turns almost square.' },
            { id: 'sub-telephone', nom: 'For a phone', mot: 'Harm and Ear: you hear the bass where the speaker cannot play it.' },
            { id: 'largeur-mono', nom: 'Width at zero', mot: 'In the middle.' },
            { id: 'largeur-large', nom: 'Width all the way', mot: 'The top spreads, the lows stay centred.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Split', 'The border between sub and machine. Around 90 to 120 Hz.'],
            ['Tight and Boost', 'Clear what lingers below, tighten just above.'],
            ['Solo', 'The sub alone, or the machine alone, while you set it.'],
          ],
        },
        { type: 'astuce', texte: 'The sub never goes below 26 Hz: too low, it jumps up an octave.' },
      ],
    },
    {
      id: 'roll',
      court: 'Roll',
      titre: 'Roll and Duck',
      slogan: 'Hold a note, it rolls.',
      blocs: [
        { type: 'film', src: 'acid', alt: 'The 303BT face: the sixteen steps light up one after another', mesure: [1600, 864] },
        {
          type: 'texte',
          p: [
            'This film shows the 303BT style: only it has this keyboard and these sixteen keys. Pick it in the first menu of the bar; every other style has its own face.',
            'Roll replays the held note over 16 or 32 steps, on the Session clock. Duck dips under every kick.',
          ],
        },
        {
          type: 'sons',
          titre: 'The same note',
          sons: [
            { id: 'note-tenue', nom: 'Held', mot: 'Without Roll.' },
            { id: 'note-jouee', nom: 'Played by hand', mot: 'A real line.' },
            { id: 'roll-16', nom: '1/16', mot: 'The rolling bass.' },
            { id: 'roll-8', nom: '1/8', mot: 'Half as fast.' },
            { id: 'roll-triolets', nom: 'Triplets', mot: 'The gallop.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Glide and Duck',
          sons: [
            { id: 'glide-non', nom: 'No Glide', mot: 'Clean notes.' },
            { id: 'glide-oui', nom: 'With Glide', mot: 'They flow.' },
            { id: 'duck-non', nom: 'No Duck', mot: 'The lows are full.' },
            { id: 'duck-oui', nom: 'Duck at 80 %', mot: 'The kick comes through.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Click a step', 'A note, or nothing. Keep holding: pitch and length.'],
            ['Accent and Slide', 'One step hits harder, another slides.'],
            ['Dice', 'A new line in the style’s rhythm. Cmd Z brings back the old one.'],
            ['Clip', 'The line becomes a clip of yours, in the Session.'],
          ],
        },
        { type: 'astuce', texte: 'Leave the kick’s steps empty: that is what makes a bass roll.' },
      ],
    },
    {
      id: 'machines',
      court: 'Machines',
      titre: 'Fifteen machines',
      slogan: 'The body of the sound.',
      blocs: [
        {
          type: 'texte',
          p: ['Same steps, same note, fifteen machines.'],
        },
        {
          type: 'sons',
          titre: 'All fifteen',
          sons: [
            { id: 'm-ladder', nom: 'Ladder', mot: 'Wide and round.' },
            { id: 'm-pedal', nom: 'Pedal', mot: 'Two waves beating.' },
            { id: 'm-patch', nom: 'Patch', mot: 'Dry and nervous.' },
            { id: 'm-303bt', nom: '303BT', mot: 'The squealing filter.' },
            { id: 'm-saw', nom: 'Saw', mot: 'Straight and precise.' },
            { id: 'm-reese', nom: 'Reese', mot: 'Three rumbling waves.' },
            { id: 'm-rubber', nom: 'Rubber', mot: 'Elastic.' },
            { id: 'm-digital', nom: 'Digital', mot: 'Clean and woody.' },
            { id: 'm-organ', nom: 'Organ', mot: 'Organ drawbars.' },
            { id: 'm-growl', nom: 'Growl', mot: 'A talking mouth.' },
            { id: 'm-string', nom: 'String', mot: 'A plucked string.' },
            { id: 'm-suruat', nom: 'SURUAT', mot: 'The foot bass.' },
            { id: 'm-regayov', nom: 'REGAYOV', mot: 'Two filters side by side.' },
            { id: 'm-goominim', nom: 'GOOMINIM', mot: 'Big, warm, never two notes alike.' },
            { id: 'm-601onuj', nom: '601ONUJ', mot: 'The smooth one, in faders.' },
          ],
        },
      ],
    },
    {
      id: 'filtres',
      court: 'Filters',
      titre: 'Eleven filters',
      slogan: 'Any of them, on any machine.',
      blocs: [
        {
          type: 'texte',
          p: ['Resonance up, so you can hear them talk.'],
        },
        {
          type: 'sons',
          titre: 'The filters',
          sons: [
            { id: 'f-machine', nom: 'Machine', mot: 'The one it was born with.' },
            { id: 'f-suruat', nom: 'SURUAT', mot: 'A ladder that rounds off.' },
            { id: 'f-regayov', nom: 'REGAYOV', mot: 'Two ladders.' },
            { id: 'f-regayov-hp', nom: 'REGAYOV HP', mot: 'Only a slice gets through.' },
            { id: 'f-goominim', nom: 'GOOMINIM', mot: 'Bends gently and sings.' },
            { id: 'f-601onuj', nom: '601ONUJ', mot: 'Round.' },
            { id: 'f-303bt', nom: '303BT', mot: 'Acid.' },
            { id: 'f-scream', nom: 'Scream', mot: 'It screams.' },
            { id: 'f-steep-48', nom: 'Steep 48', mot: 'Very steep.' },
            { id: 'f-comb', nom: 'Comb', mot: 'Metallic, like a comb.' },
            { id: 'f-vowel', nom: 'Vowel', mot: 'A vowel.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The grit',
          sons: [
            { id: 'd-rien', nom: 'Clean', mot: 'Drive at zero.' },
            { id: 'd-warm', nom: 'Warm', mot: 'Thickens.' },
            { id: 'd-hard', nom: 'Hard', mot: 'Squashes the peaks.' },
            { id: 'd-fold', nom: 'Fold', mot: 'The peaks fold back.' },
            { id: 'd-fuzz', nom: 'Fuzz', mot: 'A torn pedal.' },
          ],
        },
      ],
    },
    {
      id: 'effets',
      court: 'Effects',
      titre: 'The right wing',
      slogan: 'Each one changes the same bass.',
      blocs: [
        {
          type: 'texte',
          p: ['Each style keeps its colour controls on the right of its face. Here they are on the same bass.'],
        },
        {
          type: 'sons',
          titre: 'One at a time',
          sons: [
            { id: 'e-rien', nom: 'No effect', mot: 'The starting sound.' },
            { id: 'e-notch', nom: 'Notch', mot: 'A dip that travels.' },
            { id: 'e-squash', nom: 'Squash', mot: 'Three bands squeezed.' },
            { id: 'e-swarm', nom: 'Swarm', mot: 'A detuned swarm.' },
            { id: 'e-room', nom: 'Room', mot: 'A room around it.' },
            { id: 'e-chop', nom: 'Chop', mot: 'Chopped in time.' },
            { id: 'e-crush', nom: 'Crush', mot: 'Cut into steps.' },
            { id: 'e-echo', nom: 'Echo', mot: 'The sub stays out of it.' },
            { id: 'e-rumble', nom: 'Rumble', mot: 'A rumble behind.' },
            { id: 'e-chorus', nom: 'Chorus', mot: 'It floats.' },
            { id: 'e-ghost', nom: 'Ghost', mot: 'Empty steps whisper.' },
            { id: 'e-focus', nom: 'Focus', mot: 'One spot pushed forward.' },
            { id: 'e-heat', nom: 'Heat', mot: 'It warms up.' },
            { id: 'e-accent', nom: 'Accent', mot: 'Accents all the way.' },
            { id: 'e-from', nom: 'From', mot: 'The note drops from above.' },
            { id: 'e-fall', nom: 'Fall', mot: 'Then it sinks.' },
            { id: 'e-punch', nom: 'Punch', mot: 'It smacks, like an 808.' },
          ],
        },
        {
          type: 'sons',
          titre: 'The Wobble',
          sons: [
            { id: 'wob-1-4', nom: '1/4', mot: 'Slow.' },
            { id: 'wob-1-8', nom: '1/8', mot: 'At a walk.' },
            { id: 'wob-1-16', nom: '1/16', mot: 'It shivers.' },
          ],
        },
      ],
    },
    {
      id: 'suite',
      court: 'Sequence',
      titre: 'The sound sequence',
      slogan: 'One clip, several basses.',
      blocs: [
        {
          type: 'texte',
          p: ['At the bottom of the face: + keeps the sound on the knobs. Eight at most. Vary makes them take turns while the Session plays.'],
        },
        {
          type: 'sons',
          titre: 'Three sounds, one per bar',
          sons: [
            { id: 'suite', nom: 'Night Gallop, Echo Alley, Velvet Rope', mot: 'The same line, three colours.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Vary', 'In order, at random, or chosen.'],
            ['Each', 'From 1 beat to 8 bars, or on every note.'],
            ['Right-click a sound', 'Removes it.'],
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
          p: ['Hear each step, then do it in the All view. Start from the Init preset.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A saw', texte: 'Bare. Nothing under it.', regle: 'Saw machine, Sub all the way down.' },
            { son: 'pas-2', titre: 'The line', texte: 'The held note starts to roll.', regle: 'Roll on, steps R.rrR.rrO.rrF.rr.' },
            { son: 'pas-3', titre: 'The filter', texte: 'Every note opens and closes.', regle: 'Cutoff 520 Hz, Res 34, Env 36, Env Decay 160 ms.' },
            { son: 'pas-4', titre: 'The sub', texte: 'The low end arrives.', regle: 'Sub -3 dB, Level -3 dB, Split 90 Hz, Shape 12.' },
            { son: 'pas-5', titre: 'The grit', texte: 'You hear it on a phone.', regle: 'Drive 38, Dirt Warm.' },
            { son: 'pas-6', titre: 'Kick and space', texte: 'All that is left is to play.', regle: 'Duck 40 %, Echo 26 % at 1/8 D, Width 12.' },
          ],
        },
        { type: 'astuce', texte: 'The bookmark, in the bar, saves it with its line.' },
      ],
    },
    {
      id: 'sons',
      court: '343 presets',
      titre: '343 presets',
      slogan: 'Click, listen.',
      blocs: [
        {
          type: 'texte',
          p: ['Sorted by style. The next one starts by itself.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: BASS_PRESETS[0][0], mot: 'Heavy and hypnotic.', sons: BASS_PRESETS[0][1] },
            { nom: BASS_PRESETS[1][0], mot: 'Grit, like a band.', sons: BASS_PRESETS[1][1] },
            { nom: BASS_PRESETS[2][0], mot: 'Short and dry.', sons: BASS_PRESETS[2][1] },
            { nom: BASS_PRESETS[3][0], mot: 'Sequencer octaves.', sons: BASS_PRESETS[3][1] },
            { nom: BASS_PRESETS[4][0], mot: 'The filter squeals.', sons: BASS_PRESETS[4][1] },
            { nom: BASS_PRESETS[5][0], mot: 'Round and warm.', sons: BASS_PRESETS[5][1] },
            { nom: BASS_PRESETS[6][0], mot: 'A bounce against the kick.', sons: BASS_PRESETS[6][1] },
            { nom: BASS_PRESETS[7][0], mot: 'The rumble.', sons: BASS_PRESETS[7][1] },
            { nom: BASS_PRESETS[8][0], mot: 'Three sixteenths between two kicks.', sons: BASS_PRESETS[8][1] },
            { nom: BASS_PRESETS[9][0], mot: 'Wobble and vowels.', sons: BASS_PRESETS[9][1] },
            { nom: BASS_PRESETS[10][0], mot: 'The Reese, or a bare sub.', sons: BASS_PRESETS[10][1] },
            { nom: BASS_PRESETS[11][0], mot: 'Woody, with gaps.', sons: BASS_PRESETS[11][1] },
            { nom: BASS_PRESETS[12][0], mot: 'A long note that slides.', sons: BASS_PRESETS[12][1] },
            { nom: BASS_PRESETS[13][0], mot: 'Almost nothing but sub.', sons: BASS_PRESETS[13][1] },
            { nom: BASS_PRESETS[14][0], mot: 'The foot bass.', sons: BASS_PRESETS[14][1] },
            { nom: BASS_PRESETS[15][0], mot: 'Creamy and wide.', sons: BASS_PRESETS[15][1] },
            { nom: BASS_PRESETS[16][0], mot: 'Dry and robotic.', sons: BASS_PRESETS[16][1] },
            { nom: BASS_PRESETS[17][0], mot: 'The smooth one.', sons: BASS_PRESETS[17][1] },
            { nom: BASS_PRESETS[18][0], mot: 'Elastic and chatty.', sons: BASS_PRESETS[18][1] },
            { nom: BASS_PRESETS[19][0], mot: 'Big and warm.', sons: BASS_PRESETS[19][1] },
            { nom: BASS_PRESETS[20][0], mot: 'A sine, shaped.', sons: BASS_PRESETS[20][1] },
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
            { nom: 'Roland TB-303', pareil: 'A squealing filter, accents, slides.', ici: 'The 303BT face: sixteen steps and a one octave keyboard.' },
            { nom: 'Moog Minimoog', pareil: 'Three oscillators into a ladder filter.', ici: 'GOOMINIM follows that idea, with a Feedback on top.' },
            { nom: 'Moog Taurus', pareil: 'A huge bass played with the foot.', ici: 'SURUAT: its pedals and its two faders.' },
            { nom: 'Moog Voyager', pareil: 'Two filters side by side, a square to play.', ici: 'REGAYOV: the X Y surface and its three waves.' },
            { nom: 'Roland Juno-106', pareil: 'Faders and a chorus.', ici: '601ONUJ: all faders, with the arpeggio.' },
            { nom: 'Roland TR-808', pareil: 'A very long kick, turned into a bass.', ici: 'Trap 808: Punch, Decay and Slide.' },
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
            ['I can barely hear the sub.', 'Earbuds and small speakers do not go that low. Watch the screen, or raise Harm.'],
            ['Roll does nothing.', 'Hold a note. A clip with one long note is enough.'],
            ['The sound sequence does not move.', 'It only varies while the Session plays, and Vary must not be Off.'],
            ['My chord does not come out.', 'Bass plays one note at a time. Hold several and switch Arp on, on the faces that have it.'],
            ['The bass eats my kick.', 'Raise Duck, or make the Kick box listen to your kick track.'],
            ['Where is that setting?', 'Switch to All, in the bar: every setting is there.'],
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
            { nom: 'Style and bar', ids: BASS_REGLAGES.style },
            { nom: 'The low end', ids: BASS_REGLAGES.grave },
            { nom: 'The machine', ids: BASS_REGLAGES.machine },
            { nom: 'The filter', ids: BASS_REGLAGES.filtre },
            { nom: 'Amp and playing', ids: BASS_REGLAGES.ampli },
            { nom: 'The line and Roll', ids: BASS_REGLAGES.ligne },
            { nom: 'The effects', ids: BASS_REGLAGES.effets },
            { nom: 'The sound sequence', ids: BASS_REGLAGES.suite },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Story',
      titre: 'Its story',
      slogan: 'From one box to twenty one faces.',
      blocs: [
        {
          type: 'texte',
          p: [
            'It started as a plugin just for basses. Sub, infra, the rolling bass, psy, dubstep.',
            'Then a request: separate settings for every style, laid out differently. The full face stayed in the All view.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              'December 31, 2026',
              '1.2.1423',
              'The keyboard of the 601ONUJ face goes, the faders grow.',
            ],
            [
              'December 30, 2026',
              '1.2.1410',
              'Wider, a wing for every style, two menus Style and Sound, 343 sounds.',
            ],
            [
              'December 30, 2026',
              '1.2.1374',
              'A Sub style. The grid of styles becomes a list.',
            ],
            [
              'December 28, 2026',
              '1.2.1239',
              'The sound sequence.',
            ],
            [
              'December 27, 2026',
              '1.1.1117',
              'Twenty faces, one per style. 303BT replaces Acid.',
            ],
            [
              'December 27, 2026',
              '1.1.1046',
              'The GOOMINIM machine, tuned from measurements.',
            ],
            [
              'December 25, 2026',
              '1.1.496',
              'Bass arrives: fourteen styles, a sub of its own.',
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
            'What I wanted was to handle the subs in the most perfect way possible.',
            'Then I heard the styles: you can clearly hear the difference! So I asked for special settings for each one.',
            'Pick your style and hold a note. The rest is fun.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
