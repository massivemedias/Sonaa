/* LES EFFETS DU RTFM : une page courte par famille (Mika, 31 decembre 2026 :
 * « moins long », « regroupe les par famille », « c'est un manuel mais y'a
 * beaucoup de decoration »). Par effet : sa face, une phrase, trois sons a
 * comparer et une astuce ; le mode d'emploi est dans manuel.ts. */

//ms comment : A sound to compare: the end of its file name and its preset
export interface SonDEffet {
  //ms comment : End of the file name, "sec" for the loop without the effect
  readonly id: string;
  //ms comment : Name of the factory preset, null for the loop without the effect
  readonly preset: string | null;
}

//ms comment : One effect of a family
export interface Effet {
  //ms comment : Its name in the address and in the files
  readonly slug: string;
  //ms comment : Its name
  readonly nom: string;
  //ms comment : Size of its picture
  readonly image: readonly [number, number];
  //ms comment : The loop, then two presets
  readonly sons: readonly SonDEffet[];
  //ms comment : What it does, in French then in English
  readonly quoi: readonly [string, string];
  //ms comment : What the loop is, in French then in English
  readonly boucle: readonly [string, string];
  //ms comment : One tip, in French then in English
  readonly astuce: readonly [string, string];
}

//ms comment : One page of effects
export interface Famille {
  //ms comment : Its name in the address
  readonly slug: string;
  //ms comment : Its title, in French then in English
  readonly titre: readonly [string, string];
  //ms comment : One sentence, in French then in English
  readonly phrase: readonly [string, string];
  //ms comment : Its effects
  readonly effets: readonly Effet[];
}

//ms comment : The loop without the effect
const SEC: SonDEffet = { id: "sec", preset: null };
//ms comment : A preset and the end of its file name
const son = (id: string, preset: string): SonDEffet => ({ id, preset });

//ms comment : Every family that has its page
export const FAMILLES: readonly Famille[] = [
  {
    slug: "espace",
    titre: ["Espace", "Space"],
    phrase: [
      "Sept effets qui placent un son : dans une pièce, dans le temps, à gauche et à droite.",
      "Seven effects that place a sound: in a room, in time, left and right.",
    ],
    effets: [
      {
        slug: "reverb",
        nom: "Reverb",
        image: [1760, 672],
        sons: [SEC, son("big-hall", "Big Hall"), son("cathedral", "Cathedral")],
        quoi: [
          "Met le son dans un lieu, de la petite pièce à la cathédrale.",
          "Puts the sound in a place, from a small room to a cathedral.",
        ],
        boucle: ["Une boucle de synthé", "A synth loop"],
        astuce: [
          "Sur une caisse claire, essaie le preset Gated 80s : la queue est coupée net.",
          "On a snare, try the Gated 80s preset: the tail is cut short.",
        ],
      },
      {
        slug: "delay",
        nom: "Delay",
        image: [1760, 672],
        sons: [
          SEC,
          son("dotted-eighth", "Dotted Eighth"),
          son("dub-siren", "Dub Siren"),
        ],
        quoi: [
          "Répète le son en écho, calé sur le tempo.",
          "Repeats the sound as echoes, locked to the tempo.",
        ],
        boucle: ["Une boucle de synthé", "A synth loop"],
        astuce: [
          "Tire les deux points du filtre : des échos plus sombres passent derrière le son.",
          "Drag the two points of the filter: darker echoes sit behind the sound.",
        ],
      },
      {
        slug: "chorus",
        nom: "Chorus",
        image: [1472, 672],
        sons: [
          SEC,
          son("string-machine", "String Machine"),
          son("tape-drift", "Tape Drift"),
        ],
        quoi: [
          "Ajoute des copies légèrement désaccordées : le son s’épaissit et s’élargit.",
          "Adds slightly detuned copies: the sound gets thicker and wider.",
        ],
        boucle: ["Une boucle de synthé", "A synth loop"],
        astuce: [
          "Sur une basse, monte Low Cut : le bas reste au centre et précis.",
          "On a bass, raise Low Cut: the low end stays centred and tight.",
        ],
      },
      {
        slug: "phaser",
        nom: "Phaser",
        image: [1600, 672],
        sons: [
          SEC,
          son("wet-bassline", "Wet Bassline"),
          son("growl-steps", "Growl Steps"),
        ],
        quoi: [
          "Des creux qui se promènent dans le spectre. Fait aussi flanger.",
          "Notches that travel through the spectrum. It is a flanger too.",
        ],
        boucle: ["Une ligne de basse", "A bassline"],
        astuce: [
          "Tire l’écran : de côté pour Center, de haut en bas pour Feedback.",
          "Drag the screen: sideways for Center, up and down for Feedback.",
        ],
      },
      {
        slug: "autopan",
        nom: "Autopan",
        image: [1640, 672],
        sons: [
          SEC,
          son("hat-dance", "Hat Dance"),
          son("brown-amp", "Brown Amp"),
        ],
        quoi: [
          "Fait voyager le son de gauche à droite, ou bat le volume en tremolo.",
          "Moves the sound left and right, or pulses the volume as a tremolo.",
        ],
        boucle: ["Une boucle de percussions", "A percussion loop"],
        astuce: [
          "Au casque, baisse Amount : un petit mouvement suffit.",
          "On headphones, lower Amount: a small movement is enough.",
        ],
      },
      {
        slug: "glitch",
        nom: "Glitch",
        image: [1760, 672],
        sons: [
          SEC,
          son("first-aid", "First Aid"),
          son("last-beat-roll", "Last Beat Roll"),
        ],
        quoi: [
          "Une grille : tu poses des blocs, chaque bloc applique un effet à ces pas-là.",
          "A grid: you place blocks, each block applies an effect to those steps.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Hors des blocs, le son passe intact : commence avec deux blocs en fin de mesure.",
          "Outside the blocks the sound passes untouched: start with two blocks at the end of the bar.",
        ],
      },
      {
        slug: "hydra",
        nom: "Hydra",
        image: [1760, 672],
        sons: [
          SEC,
          son("night-drive", "Night Drive"),
          son("pump-room", "Pump Room"),
        ],
        quoi: [
          "Dix places à la suite, chacune l’un des 67 effets, avec ses pas et ses enveloppes.",
          "Ten slots in a row, each one of 67 effects, with its own steps and envelopes.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Pars d’un preset, puis touche Hasard sur une seule place à la fois.",
          "Start from a preset, then press Hasard on one slot at a time.",
        ],
      },
    ],
  },
  {
    slug: "couleur",
    titre: ["Couleur", "Colour"],
    phrase: [
      "Sept effets qui changent le timbre d’un son : filtrer, salir, faire parler.",
      "Seven effects that change the tone of a sound: filter it, dirty it, make it talk.",
    ],
    effets: [
      {
        slug: "filter",
        nom: "Filter EQ",
        image: [1760, 672],
        sons: [
          SEC,
          son("build-up", "Build Up"),
          son("acid-stepper", "Acid Stepper"),
        ],
        quoi: [
          "Un égaliseur et des filtres sur le même écran : tu dessines la courbe, des LFO la font bouger.",
          "An equaliser and filters on one screen: you draw the curve, LFOs move it.",
        ],
        boucle: ["Une boucle de synthé", "A synth loop"],
        astuce: [
          "Active l’écoute au casque d’un filtre et balaie : tu trouves la bonne fréquence tout de suite.",
          "Turn on a filter’s headphone listen and sweep: you find the right frequency at once.",
        ],
      },
      {
        slug: "disto",
        nom: "Disto",
        image: [2480, 672],
        sons: [SEC, son("hot-tape", "Hot Tape"), son("trash-can", "Trash Can")],
        quoi: [
          "De la chaleur à la destruction : trois étages de saturation à la suite.",
          "From warmth to destruction: three saturation stages in a row.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Laisse Auto allumé : quand tu montes Drive, tu entends la couleur, pas juste plus fort.",
          "Keep Auto on: as you raise Drive you hear the colour, not just more level.",
        ],
      },
      {
        slug: "hell",
        nom: "Hell",
        image: [1752, 672],
        sons: [
          SEC,
          son("slow-ascent", "Slow Ascent"),
          son("infernal-dub", "Infernal Dub"),
        ],
        quoi: [
          "Des échos qui montent ou descendent à chaque tour, en spirale.",
          "Echoes that climb or fall on every pass, in a spiral.",
        ],
        boucle: ["Une boucle de synthé", "A synth loop"],
        astuce: [
          "Un petit Shift de quelques Hz fait tourner doucement ; un grand fait décoller.",
          "A small Shift of a few Hz turns gently; a large one takes off.",
        ],
      },
      {
        slug: "vocoder",
        nom: "Vocoder",
        image: [1624, 672],
        sons: [
          SEC,
          son("drums-make-chords", "Drums Make Chords"),
          son("dark-robot", "Dark Robot"),
        ],
        quoi: [
          "Prête la forme d’un son à un autre : la voix qui fait parler un synthé.",
          "Lends the shape of one sound to another: the voice that makes a synth talk.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Les mots se comprennent mal ? Monte Noise et Enhance.",
          "Words hard to make out? Raise Noise and Enhance.",
        ],
      },
      {
        slug: "resonator",
        nom: "Resonator",
        image: [1672, 672],
        sons: [
          SEC,
          son("drums-play-strings", "Drums Play Strings"),
          son("cathedral-bells", "Cathedral Bells"),
        ],
        quoi: [
          "Le son frappe des cordes, des tubes ou des cloches accordés, et ils sonnent.",
          "The sound strikes tuned strings, tubes or bells, and they ring.",
        ],
        boucle: ["Une boucle de percussions", "A percussion loop"],
        astuce: [
          "Mets Root sur la tonalité de ton morceau : tes percussions jouent l’accord.",
          "Set Root to the key of your track: your percussion plays the chord.",
        ],
      },
      {
        slug: "autoshift",
        nom: "Autoshift",
        image: [1664, 672],
        sons: [
          SEC,
          son("octave-down", "Octave Down"),
          son("penta-robot", "Penta Robot"),
        ],
        quoi: [
          "Corrige, transpose ou robotise la hauteur d’un son à une seule note.",
          "Corrects, transposes or robotises the pitch of a one-note sound.",
        ],
        boucle: ["Une ligne de basse", "A bassline"],
        astuce: [
          "Retune très court : l’effet robot. Long : la correction ne s’entend pas.",
          "Very short Retune: the robot effect. Long: you don’t hear the correction.",
        ],
      },
      {
        slug: "backline-fx",
        nom: "Backline FX",
        image: [1760, 672],
        sons: [
          SEC,
          son("blues-drive", "Blues Drive"),
          son("space-rack", "Space Rack"),
        ],
        quoi: [
          "Un plancher de pédales, un ampli et un baffle, pour une guitare, une basse ou un synthé.",
          "A pedalboard, an amp and a cabinet, for a guitar, a bass or a synth.",
        ],
        boucle: ["Une ligne de basse", "A bassline"],
        astuce: [
          "Essaie-le sur un synthé ou une caisse claire : les pédales ne sont pas réservées aux cordes.",
          "Try it on a synth or a snare: the pedals are not just for strings.",
        ],
      },
    ],
  },
  {
    slug: "dynamique",
    titre: ["Dynamique", "Dynamics"],
    phrase: [
      "Huit effets qui tiennent le volume : compresser, claquer, pomper, couper, monter.",
      "Eight effects that control level: compress, snap, pump, cut, push up.",
    ],
    effets: [
      {
        slug: "comp",
        nom: "Comp",
        image: [1752, 672],
        sons: [
          SEC,
          son("drum-bus", "Drum Bus"),
          son("room-crusher", "Room Crusher"),
        ],
        quoi: [
          "Quatre compresseurs à la suite : nerveux, doux, batterie et colle.",
          "Four compressors in a row: snappy, smooth, drum and glue.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Tire le seuil jusqu’à 3 à 6 dB retirés sur les coups forts : ça tient sans étouffer.",
          "Drag the threshold to 3 to 6 dB of reduction on loud hits: it holds without choking.",
        ],
      },
      {
        slug: "multiband",
        nom: "Multiband",
        image: [1752, 672],
        sons: [SEC, son("drum-bus", "Drum Bus"), son("pump", "Pump")],
        quoi: [
          "Cinq bandes, chacune avec son compresseur et son plancher.",
          "Five bands, each with its own compressor and floor.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Règle les bandes un peu trop fort, puis redescends avec Amount.",
          "Set the bands a bit too hard, then back off with Amount.",
        ],
      },
      {
        slug: "punch",
        nom: "Punch",
        image: [1752, 672],
        sons: [
          SEC,
          son("dry-the-room", "Dry the Room"),
          son("smashed-room", "Smashed Room"),
        ],
        quoi: [
          "Façonne le début et la suite de chaque coup, quel que soit son niveau.",
          "Shapes the start and the tail of every hit, at any level.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Écoute « Attaque » pour entendre ce que Punch prend pour un coup.",
          "Listen to Attack to hear what Punch takes for a hit.",
        ],
      },
      {
        slug: "duck",
        nom: "Duck",
        image: [1760, 672],
        sons: [
          SEC,
          son("pompe-disco", "Pompe disco"),
          son("hache-en-doubles", "Hache en doubles"),
        ],
        quoi: [
          "Le volume plonge en rythme : la pompe, ou la place laissée au kick.",
          "The volume dips in rhythm: the pump, or room left for the kick.",
        ],
        boucle: ["Une nappe de synthé", "A synth pad"],
        astuce: [
          "Tire les points de la courbe : c’est elle qui fait le groove.",
          "Drag the points of the curve: the curve makes the groove.",
        ],
      },
      {
        slug: "gate",
        nom: "Gate",
        image: [1560, 672],
        sons: [
          SEC,
          son("drum-loop-dry", "Drum Loop Dry"),
          son("loop-skeleton", "Loop Skeleton"),
        ],
        quoi: [
          "Une porte que le volume ou des notes ouvrent.",
          "A gate opened by the volume or by notes.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Sur une nappe tenue, choisis Notes : tu la joues en rythme au clavier.",
          "On a held pad, pick Notes: you play it rhythmically from the keyboard.",
        ],
      },
      {
        slug: "clipper",
        nom: "Clipper",
        image: [1714, 672],
        sons: [
          SEC,
          son("drum-bus-tight", "Drum Bus Tight"),
          son("drum-bus-smash", "Drum Bus Smash"),
        ],
        quoi: [
          "Coupe les sommets pour sonner plus fort, sans jamais passer le plafond.",
          "Cuts the peaks to sound louder, never going past the ceiling.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Écoute ce qui est coupé : si tu reconnais le morceau, tu coupes beaucoup.",
          "Listen to what is cut: if you recognise the track, you cut a lot.",
        ],
      },
      {
        slug: "limiter",
        nom: "Limiter",
        image: [1472, 672],
        sons: [
          SEC,
          son("club-punch", "Club Punch"),
          son("everything-up", "Everything Up"),
        ],
        quoi: [
          "Le dernier étage : plus fort, et rien ne passe le plafond.",
          "The last stage: louder, and nothing goes past the ceiling.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Allume Match pour juger le son sans te faire avoir par le volume.",
          "Turn on Match to judge the sound without being fooled by level.",
        ],
      },
      {
        slug: "zenith",
        nom: "Zenith",
        image: [2480, 672],
        sons: [
          SEC,
          son("first-light", "First Light"),
          son("rocket-fuel", "Rocket Fuel"),
        ],
        quoi: [
          "La suite de mastering : quatorze étages et un assistant qui les règle.",
          "The mastering suite: fourteen modules and an assistant that sets them.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Fais analyser le passage le plus fort, puis baisse Intensity si c’est trop.",
          "Analyse the loudest part, then lower Intensity if it is too much.",
        ],
      },
    ],
  },
  {
    slug: "outils",
    titre: ["Outils", "Tools"],
    phrase: [
      "Six outils qui aident sans colorer : jouer, voir, régler, fabriquer, comparer, mesurer.",
      "Six tools that help without colouring: play, see, adjust, build, compare, measure.",
    ],
    effets: [
      {
        slug: "notes",
        nom: "Notes",
        image: [1640, 672],
        sons: [
          SEC,
          son("one-finger-minor", "One Finger Minor"),
          son("climbing-steps", "Climbing Steps"),
        ],
        quoi: [
          "Change les notes avant l’instrument : accords, gamme, hasard, écho.",
          "Changes the notes before the instrument: chords, scale, chance, echo.",
        ],
        boucle: [
          "Une ligne de notes jouée dans un synthé",
          "A line of notes played into a synth",
        ],
        astuce: [
          "Choisis d’abord la gamme : ensuite tu ne peux plus jouer faux.",
          "Pick the scale first: after that you cannot play a wrong note.",
        ],
      },
      {
        slug: "scope",
        nom: "Scope",
        image: [1552, 672],
        sons: [],
        quoi: [
          "L’oscilloscope : tu vois le son, il n’y touche pas.",
          "The oscilloscope: you see the sound, it never touches it.",
        ],
        boucle: [
          "Rien à écouter, le son sort tel quel",
          "Nothing to hear, the sound goes through untouched",
        ],
        astuce: [
          "Écoute ton kick depuis la piste de basse : tu vois s’ils se marchent dessus.",
          "Watch your kick from the bass track: you see whether they collide.",
        ],
      },
      {
        slug: "utility",
        nom: "Utility",
        image: [1328, 672],
        sons: [SEC, son("huge", "Huge"), son("mono-check", "Mono Check")],
        quoi: [
          "Les petits réglages qu’il faut partout : volume, largeur, mono, phase.",
          "The small settings you need everywhere: level, width, mono, phase.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Passe en Mono avant de finir un mix : ce qui disparaît là disparaîtra en club.",
          "Switch to Mono before finishing a mix: what vanishes there will vanish in the club.",
        ],
      },
      {
        slug: "patch-fx",
        nom: "Patch FX",
        image: [1092, 672],
        sons: [
          SEC,
          son("dub-echo", "Dub Echo"),
          son("auto-filter", "Auto Filter"),
        ],
        quoi: [
          "Fabrique ton propre effet en reliant des petits modules.",
          "Build your own effect by linking small modules.",
        ],
        boucle: ["Une boucle de batterie", "A drum loop"],
        astuce: [
          "Pars d’un patch prêt et change un seul câble à la fois.",
          "Start from a ready patch and change one cable at a time.",
        ],
      },
      {
        slug: "reference",
        nom: "Reference",
        image: [2480, 672],
        sons: [],
        quoi: [
          "Ton mix face aux morceaux que tu aimes, au même volume.",
          "Your mix against the tracks you love, at the same level.",
        ],
        boucle: [
          "Rien à écouter, il compare tes propres morceaux",
          "Nothing to hear, it compares your own tracks",
        ],
        astuce: [
          "Compare le passage le plus fort à celui de la référence, pas l’intro.",
          "Compare your loudest part with the reference’s, not the intro.",
        ],
      },
      {
        slug: "radar",
        nom: "Radar",
        image: [1752, 672],
        sons: [],
        quoi: [
          "Mesure ta pièce au micro et dit quoi corriger.",
          "Measures your room with a microphone and says what to fix.",
        ],
        boucle: [
          "Rien à écouter, il écoute ta pièce",
          "Nothing to hear, it listens to your room",
        ],
        astuce: [
          "Bouge la chaise avant de toucher à la correction : c’est gratuit et plus efficace.",
          "Move your chair before touching the correction: it is free and works better.",
        ],
      },
    ],
  },
  {
    slug: "samplers",
    titre: ["Samplers", "Samplers"],
    phrase: [
      "Quatre instruments qui jouent des sons : au clavier, en un coup, sur des pads ou en pattern.",
      "Four instruments that play sounds: on the keys, in one hit, on pads or as a pattern.",
    ],
    effets: [
      {
        slug: "sampler",
        nom: "Sampler",
        image: [1760, 672],
        sons: [son("soft-keys", "Soft Keys"), son("acid-chop", "Acid Chop")],
        quoi: [
          "Joue n'importe quel son au clavier, le découpe en tranches ou en range plusieurs sur les notes.",
          "Plays any sound on the keyboard, slices it, or spreads several across the notes.",
        ],
        boucle: ["Un accord de synthé échantillonné", "A sampled synth chord"],
        astuce: [
          "Une boucle lâchée dessus : mode Slice, puis le bouton Clip te donne les notes.",
          "Drop a loop on it: Slice mode, then the Clip button gives you the notes.",
        ],
      },
      {
        slug: "one-shot",
        nom: "One Shot",
        image: [1760, 672],
        sons: [son("punchy", "Punchy"), son("laser-drop", "Laser Drop")],
        quoi: [
          "Un seul son, neuf effets qui le transforment.",
          "One sound, nine effects that reshape it.",
        ],
        boucle: ["Un stab joué huit fois", "A stab played eight times"],
        astuce: [
          "L'onde montre ce que tu entends : effet et filtre la déforment en direct.",
          "The wave shows what you hear: effect and filter reshape it live.",
        ],
      },
      {
        slug: "cargo",
        nom: "Cargo",
        image: [1118, 672],
        sons: [
          son("concrete-kit", "Concrete Kit"),
          son("neon-jacket", "Neon Jacket"),
        ],
        quoi: [
          "64 pads : chaque pad a son son, son instrument et ses effets.",
          "64 pads: each one has its sound, instrument and effects.",
        ],
        boucle: ["Un rythme simple, deux kits", "A simple beat, two kits"],
        astuce: [
          "Un effet posé sur un pad ne touche que ce son-là.",
          "An effect on a pad only touches that sound.",
        ],
      },
      {
        slug: "drum-box",
        nom: "Drum Box",
        image: [2460, 672],
        sons: [
          son("indie-dance-1", "Indie Dance 1"),
          son("minimal-2", "Minimal 2"),
        ],
        quoi: [
          "La boîte à rythmes : seize pistes, un séquenceur, des samples et un synthé mariés.",
          "The drum machine: sixteen tracks, a sequencer, samples married to a synth.",
        ],
        boucle: ["Les patterns de deux presets", "The patterns of two presets"],
        astuce: [
          "Page Synth : marie un sample et une machine avec Blend.",
          "Synth page: marry a sample and a machine with Blend.",
        ],
      },
    ],
  },
];

//ms comment : The family of an address: its own name, or the name of one of its effects
export const familleDe = (slug: string): Famille | undefined =>
  FAMILLES.find(
    (f) => f.slug === slug || f.effets.some((e) => e.slug === slug),
  );
