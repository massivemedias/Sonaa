/* LE GUIDE D'ARP, en anglais. Meme plan que arp.fr.ts : le test verifie que les
 * deux ont les memes chapitres et les memes sons. */

import { ARP_AFFICHE, ARP_PRESETS, ARP_REGLAGES } from './arp.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Arp, in English
export const ARP_EN: Guide = {
  titreSeo: 'Arp, the full guide: sequencer, synth and effects · Sonaa Studio RTFM',
  description: 'The full manual for Arp: 70 presets to hear, annotated pictures, a step by step tutorial and every setting explained.',
  affiche: ARP_AFFICHE,
  slogan: 'You hold a chord. It plays the line.',
  phrase: 'A sequencer, a synth and its effects, in a single window.',
  vedette: { id: 'p-hypno-seq', nom: 'Hear Hypno Seq', mot: 'The sound Arp arrives with.' },
  chapitres: [
    {
      id: 'debut',
      court: '30 seconds',
      titre: '30 seconds',
      slogan: 'And it already plays.',
      blocs: [
        {
          type: 'pas',
          items: [
            ['Drop it in', 'Browser, Plugins, Arp. Drag it onto a MIDI track.'],
            ['Press space', 'The line starts. Nothing to program.'],
            ['Click Random', 'Another sound, another line. Cmd Z takes you back.'],
            ['Turn Cutoff', 'The sound opens up. You are already playing.'],
          ],
        },
        { type: 'astuce', texte: 'You like the sound but not the notes? Click New. The sound stays, the line changes.' },
      ],
    },
    {
      id: 'visite',
      court: 'The tour',
      titre: 'The tour',
      slogan: 'Eight tiles around a screen.',
      blocs: [
        { type: 'texte', p: ['In the app, click a tile: its detail opens in the middle.'] },
        {
          type: 'visite',
          src: 'sequence',
          alt: 'The face of Arp, its eight tiles and the Effects tab, numbered 1 to 9',
          mesure: [2200, 672],
          zones: [
            { nom: 'Sequence', texte: 'The notes. Sixteen steps, a chord, and six lanes to bring them to life.', chapitre: 'sequence', repere: [16.4, 12.4] },
            { nom: 'Osc 1', texte: 'The first wave. The character of the sound starts here.', chapitre: 'ondes', repere: [16.4, 35] },
            { nom: 'Osc 2', texte: 'The second wave. Slightly out of tune, it widens. A fifth up, it hardens.', chapitre: 'ondes', repere: [16.4, 57.7] },
            { nom: 'Sub and noise', texte: 'Low end underneath, breath on top.', chapitre: 'ondes', repere: [16.4, 80.4] },
            { nom: 'Filter', texte: 'It takes the highs away and gives them back. This is what makes the line move.', chapitre: 'filtre', repere: [94.1, 12.4] },
            { nom: 'Amp', texte: 'The volume of each note: dry, round or held.', chapitre: 'ampli', repere: [94.1, 35] },
            { nom: 'LFO', texte: 'Ten invisible hands turning the knobs for you.', chapitre: 'lfo', repere: [94.1, 57.7] },
            { nom: 'The voices', texte: 'One note or several, sliding or stacked.', chapitre: 'ampli', repere: [94.1, 80.4] },
            { nom: 'Effects', texte: 'The other tab. Twelve effects, four of them full Sonaa Studio plugins.', chapitre: 'effets', repere: [98.9, -0.5] },
          ],
        },
      ],
    },
    {
      id: 'sequence',
      court: 'Sequence',
      titre: 'The sequence',
      slogan: 'Sixteen steps, and it rolls.',
      blocs: [
        { type: 'film', src: 'sequence', alt: 'Arp’s sequence plays Hypno Seq, the steps light up one by one', mesure: [1600, 490] },
        { type: 'texte', p: ['Hold a chord: Arp plays it note by note, sixteen steps at a time.'] },
        {
          type: 'gestes',
          items: [
            ['Click in a column', 'A note lands at that height.'],
            ['Click a note', 'It goes away. Silence is rhythm too.'],
            ['Drag across the columns', 'You draw the melody in one stroke.'],
            ['Pull the yellow line at the end', 'The sequence gets shorter. At 7 steps, it drifts against the bar.'],
            ['Click the + next to the chord', 'One more chord, one bar each. Eight at most.'],
          ],
        },
        { type: 'texte', p: ['Above the notes, six lanes. They change the same melody without touching the notes. Listen: it is always the same sequence.'] },
        {
          type: 'sons',
          titre: 'The same sequence, six lanes',
          sons: [
            { id: 'piste-sans', nom: 'Nothing', mot: 'Straight. Correct. A bit dead.' },
            { id: 'piste-accent', nom: 'Accent', mot: 'Some steps hit harder.' },
            { id: 'piste-slide', nom: 'Slide', mot: 'One note slides into the next.' },
            { id: 'piste-gate', nom: 'Gate', mot: 'Short or long, step by step.' },
            { id: 'piste-ratchet', nom: 'Ratchet', mot: 'A step stutters: 2, 3 or 4 hits.' },
            { id: 'piste-chance', nom: 'Chance', mot: 'A note shows up, or not. Never the same round twice.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sequence or chord',
          sons: [
            { id: 'piste-accent', nom: 'One chord', mot: 'It turns on the spot. Hypnotic.' },
            { id: 'accords', nom: 'Several chords', mot: 'The same shape, travelling.' },
          ],
        },
        { type: 'astuce', texte: 'You like the line? Press Clip, then click a slot in the Session. It becomes a MIDI clip, note for note.' },
      ],
    },
    {
      id: 'ondes',
      court: 'The waves',
      titre: 'The waves',
      slogan: 'Change it, and it is another instrument.',
      blocs: [
        { type: 'image', src: 'osc1', alt: 'Arp’s Osc 1 page: wave, register, semitones, Fine, Phase, Ring', mesure: [2200, 672] },
        { type: 'texte', p: ['Everything starts with a wave. Hear the same line, six times.'] },
        {
          type: 'sons',
          titre: 'Six waves, the same line',
          sons: [
            { id: 'onde-sine', nom: 'Sine', mot: 'Round. A flute under water.' },
            { id: 'onde-tri', nom: 'Tri', mot: 'Soft, barely brighter.' },
            { id: 'onde-saw', nom: 'Saw', mot: 'Rich and biting. The root of a bass.' },
            { id: 'onde-square', nom: 'Square', mot: 'Hollow. An old game console.' },
            { id: 'onde-pulse', nom: 'Pulse', mot: 'Thin and nasal.' },
            { id: 'onde-fm', nom: 'FM', mot: 'Metallic, bent by the other wave.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Two waves together',
          sons: [
            { id: 'fm', nom: 'FM', mot: 'One makes the other shake. Bells.' },
            { id: 'sync', nom: 'Sync', mot: 'One forces the other to restart. It bites.' },
            { id: 'ring', nom: 'Ring', mot: 'They multiply. A robot.' },
            { id: 'fold', nom: 'Fold', mot: 'The wave folds onto itself. Crumpled paper.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Fine at 5 on Osc 2', 'The two waves beat. Wider, right away.'],
            ['Semitones at +7', 'A fifth. Hard, cold, very club.'],
            ['Raise Sub', 'The line gains weight. Keep it low if you already have a bass.'],
            ['A little Noise', 'Breath on the attack. Less clean, more real.'],
          ],
        },
      ],
    },
    {
      id: 'filtre',
      court: 'The filter',
      titre: 'The filter',
      slogan: 'A door for the highs.',
      blocs: [
        { type: 'film', src: 'filtre', alt: 'Arp’s filter opens and closes while the line plays', mesure: [1600, 490] },
        { type: 'texte', p: ['Closed, the line is far away. Open, it is right in front of you. Drag the point: sideways for the cutoff, up for the resonance.'] },
        {
          type: 'sons',
          titre: 'Cutoff',
          sons: [
            { id: 'cutoff-ferme', nom: 'Closed', mot: 'Behind a wall.' },
            { id: 'cutoff-moitie', nom: 'Half way', mot: 'The door is ajar.' },
            { id: 'cutoff-ouvert', nom: 'Open', mot: 'In the room.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Res',
          sons: [
            { id: 'res-sans', nom: 'Without', mot: 'You forget the filter is there.' },
            { id: 'res-avec', nom: 'With', mot: 'It sings. That is acid.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Five filters',
          sons: [
            { id: 'filtre-lp24', nom: 'LP24', mot: 'Cuts hard. The classic.' },
            { id: 'filtre-lp12', nom: 'LP12', mot: 'Cuts gently.' },
            { id: 'filtre-dirty', nom: 'Dirty', mot: 'Dirty. It screams when Res goes up.' },
            { id: 'filtre-bp', nom: 'BP', mot: 'A radio in the middle of the sound.' },
            { id: 'filtre-hp', nom: 'HP', mot: 'It removes the lows. Perfect for a break.' },
          ],
        },
        {
          type: 'sons',
          titre: 'And around it',
          sons: [
            { id: 'load', nom: 'Load', mot: 'Pushes the sound into the filter: thick, then tight.' },
            { id: 'comb', nom: 'Comb', mot: 'A tube, a fifth above the note.' },
          ],
        },
        { type: 'astuce', texte: 'Cutoff low, Res high, Env half way, a few accents. You have just made an acid line.' },
      ],
    },
    {
      id: 'ampli',
      court: 'The amp',
      titre: 'The amp',
      slogan: 'A short hit, or a pad.',
      blocs: [
        { type: 'image', src: 'ampli', alt: 'Arp’s Amp page: the volume envelope and its four settings', mesure: [2200, 672] },
        {
          type: 'gestes',
          items: [
            ['Short Decay, Sustain at zero', 'A pluck. Each note snaps and leaves.'],
            ['Long Attack and Release', 'A pad. The notes melt together.'],
            ['Width', 'The notes spread from left to right.'],
            ['Bass Mono', 'The low end stays in the middle. A must on a big system.'],
          ],
        },
        {
          type: 'sons',
          titre: 'One voice, or seven',
          sons: [
            { id: 'onde-saw', nom: 'One', mot: 'Clean. It cuts through.' },
            { id: 'unison', nom: 'Unison', mot: 'Detuned copies. Huge.' },
          ],
        },
        { type: 'astuce', texte: 'Unison on a fast line quickly turns to mush. Save it for stabs and leads.' },
      ],
    },
    {
      id: 'lfo',
      court: 'The LFOs',
      titre: 'Ten LFOs',
      slogan: 'Ten hands on the knobs.',
      blocs: [
        { type: 'film', src: 'lfo', alt: 'An LFO in Arp draws a Lorenz butterfly and moves the filter', mesure: [1600, 490] },
        { type: 'texte', p: ['An LFO moves a setting for you. It reaches everything: the synth, the effects, even the other LFOs. 32 links in all.'] },
        {
          type: 'pas',
          items: [
            ['Pick a number', 'From 1 to 10, at the top of the LFO page.'],
            ['Pick a shape', 'Or draw your own with the pencil.'],
            ['Drag the number onto a setting', 'Any of them. A yellow band shows how far it travels.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Three ways to move the filter',
          sons: [
            { id: 'lfo-vague', nom: 'A wave', mot: 'It comes, it goes.' },
            { id: 'lfo-hasard', nom: 'Chance', mot: 'A value drawn at random, on every step.' },
            { id: 'lfo-lorenz', nom: 'Lorenz', mot: 'Chaos. It almost repeats, never quite.' },
          ],
        },
        { type: 'astuce', texte: 'Four bars per cycle, a small amount on Cutoff. Nobody hears it move. Everybody feels it is alive.' },
      ],
    },
    {
      id: 'effets',
      court: 'The effects',
      titre: 'The effects',
      slogan: 'Twelve, four of them real plugins.',
      blocs: [
        { type: 'image', src: 'effets', alt: 'Arp’s Effects tab: the list on the left, Disto on the right', mesure: [2780, 672] },
        { type: 'texte', p: ['Drag a box to set the amount, click its name to open it. Disto, Hell, Delay and Reverb are the real Sonaa Studio plugins, complete.'] },
        {
          type: 'gestes',
          items: [
            ['Delay at 25 %', 'The line answers itself. Space appears.'],
            ['Pump', 'The volume dips on every beat. It lets the kick through.'],
            ['Crush', 'Fewer bits. An old sampler.'],
            ['Circles', 'Five tortures in a row: Warp, Spin, Shatter, Chop, Metal. For breaks.'],
          ],
        },
        { type: 'astuce', texte: 'Not enough room? The button with two arrowheads, in Arp’s bar, makes it bigger.' },
      ],
    },
    {
      id: 'tuto',
      court: 'Your line',
      titre: 'Your line',
      slogan: 'From a bare wave to a track, in six steps.',
      blocs: [
        { type: 'texte', p: ['Hear each step, then do it in the app.'] },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'A bare wave', texte: 'It is ugly. That is normal.', regle: 'Osc 1 on Saw, Osc 2 at zero, filter open.' },
            { son: 'pas-2', titre: 'A second one, slightly off', texte: 'They beat against each other. The sound breathes.', regle: 'Osc 2 at 75 %, on Saw. A little less Fine on one, a little more on the other.' },
            { son: 'pas-3', titre: 'Some weight', texte: 'You barely hear it. Take it away, you miss it.', regle: 'Sub at 60 %.' },
            { son: 'pas-4', titre: 'The filter closes', texte: 'Each note opens, then shuts. There is the movement.', regle: 'Cutoff at 38 %, Res at 55 %. Amount at 50 %, Decay at 30 %.' },
            { son: 'pas-5', titre: 'The groove', texte: 'The same notes. Not the same story.', regle: 'Accents at three strengths, three slides, uneven Gates. Accent at 80 %, Glide at 35 %.' },
            { son: 'pas-6', titre: 'Some space', texte: 'An echo, a bit of room. Done.', regle: 'Effects: Delay at 28 %, Reverb at 20 %.' },
          ],
        },
        { type: 'astuce', texte: 'Save it: the bookmark, in Arp’s bar. It will wait in your presets, with its sequence and its effects.' },
      ],
    },
    {
      id: 'sons',
      court: '70 presets',
      titre: '70 presets',
      slogan: 'Click, listen.',
      blocs: [
        { type: 'texte', p: ['The next one starts by itself. Each preset has its own sequence and its own sound.'] },
        {
          type: 'presets',
          familles: [
            { nom: 'Basses', mot: 'They hold the bottom.', sons: ARP_PRESETS.basses },
            { nom: 'Sequences', mot: 'They go round. The heart of Arp.', sons: ARP_PRESETS.sequences },
            { nom: 'Leads', mot: 'They step in front.', sons: ARP_PRESETS.leads },
            { nom: 'Stabs', mot: 'One hit, one chord.', sons: ARP_PRESETS.stabs },
            { nom: 'Pads', mot: 'They spread out and stay.', sons: ARP_PRESETS.nappes },
            { nom: 'Mad ones', mot: 'You have been warned.', sons: ARP_PRESETS.fous },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Its cousins',
      titre: 'Its cousins',
      slogan: 'You already know them.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'Roland TB-303', pareil: 'A short sequence, accents, slides, a filter that sings.', ici: 'You see your notes. And you get two waves, a sub, chords.' },
            { nom: 'Roland SH-101', pareil: 'A simple synth, a sub, a sequencer inside.', ici: 'Each step has its own length, strength and chance.' },
            { nom: 'The big modulars of the seventies', pareil: 'A short pattern going round while a hand opens the filter.', ici: 'No cables. Ten LFOs instead of the hand.' },
            { nom: 'Ableton Operator', pareil: 'Tiles around a screen. You click, the detail opens.', ici: 'The sequencer lives in the instrument, not next to it.' },
            { nom: 'Xfer Serum', pareil: 'You draw an LFO and drag it onto a setting.', ici: 'Arp’s LFOs are shared by all voices. And they reach the effects too.' },
            { nom: 'Arturia Pigments', pareil: 'A sequencer with several lanes: length, slide, chance.', ici: 'Fewer engines, fewer pages. You get there faster.' },
          ],
          mention: 'These names belong to their owners. We compare to help you find your way, nothing more.',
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
            ['My clip plays, but the sequence goes silent.', 'That is on purpose: your notes come first. Set MIDI to Chords so Arp arpeggiates them, or to Both.'],
            ['I want to play the keyboard on top.', 'MIDI on Both, then play. The sequence and your hands play together.'],
            ['The line does not play.', 'Look at the round button at the top left of the screen: it must be lit. And you need at least one chord under the notes.'],
            ['My LFO does nothing.', 'It needs a target and an amount. Drag its number onto a setting.'],
            ['I want to keep my sequence and change the sound.', 'Grab it first with Clip. A preset comes with its own sequence.'],
            ['I want to keep my sound and change the sequence.', 'Pick a style next to Random, then click New.'],
            ['I broke everything.', 'Cmd Z, or Ctrl Z on Windows. As many times as you need.'],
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
        { type: 'texte', p: ['Click a group to open it.'] },
        {
          type: 'reglages',
          groupes: [
            { nom: 'Sequence', ids: ARP_REGLAGES.sequence },
            { nom: 'Waves, sub and noise', ids: ARP_REGLAGES.ondes },
            { nom: 'Filter', ids: ARP_REGLAGES.filtre },
            { nom: 'Envelopes and amp', ids: ARP_REGLAGES.ampli },
            { nom: 'The voices', ids: ARP_REGLAGES.voix },
            { nom: 'LFO', ids: ARP_REGLAGES.lfo },
            { nom: 'Effects', ids: ARP_REGLAGES.effets },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Its story',
      titre: 'Its story',
      slogan: 'From a plugin on its own to this one.',
      blocs: [
        {
          type: 'texte',
          p: [
            'A hypnotic line is three things: notes, a filter, an echo. They usually live in three windows. You fix one, you lose the other.',
            'Arp puts them in the same place. It started on its own, as a separate plugin, MM‑ARP. It moved into Sonaa Studio with the same sound. Then its face was redone, several times.',
          ],
        },
        {
          type: 'versions',
          items: [
            ['December 31, 2026', '1.2.1434', 'A preset with our name on it, among the Mad ones: Maudite Machine.'],
            ['December 31, 2026', '1.2.1428', 'Track, Accent, Load, HP, Comb and FB can finally be heard, and seen on the curve.'],
            ['December 30, 2026', '1.2.1397', 'Wider in the track.'],
            ['December 27, 2026', '1.1.1067', 'Ten LFOs to draw, 32 links, some chaos.'],
            ['December 27, 2026', '1.1.1007', 'The filter becomes a line you drag. Simple knobs in the details.'],
            ['December 27, 2026', '1.1.988', 'New face: eight tiles around one screen.'],
            ['December 25, 2026', '1.1.771', 'Narrower, so you can see the rest.'],
            ['December 24, 2026', '0.1.404', 'Arp joins Sonaa Studio. The same sound as MM‑ARP, bit for bit.'],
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
            'In the first version, some columns were wider than others. I looked at it and asked why. It was the length of the notes. Nobody could have guessed. Now they are all the same.',
            'The knobs were too small as well. They grew.',
            'If you look at Arp and wonder about something, there is still something to fix. Write to me: Help menu, Report a bug.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
