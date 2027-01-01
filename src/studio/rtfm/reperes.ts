/* THE ARROWS ON THE FACE OF EACH EFFECT (Mika, 31 December 2026: "avec des
 * fleches sur le plugin pour dire c'est quoi les choses"). Positions are pixels
 * of the pictures in public/studio/rtfm/<family>/images/, 672 high. */

//ms comment : One named thing on a face
export interface Repere {
  //ms comment : Where the arrow ends, in picture pixels
  readonly x: number;
  readonly y: number;
  //ms comment : Its name, in French then in English
  readonly nom: readonly [string, string];
  //ms comment : What it is for, in French then in English
  readonly quoi: readonly [string, string];
}

//ms comment : Height of every face picture
export const HAUT_FACE = 672;

//ms comment : For each effect, the labels above the face then the ones below, left to right
export const REPERES: Readonly<
  Record<
    string,
    { readonly haut: readonly Repere[]; readonly bas: readonly Repere[] }
  >
> = {
  reverb: {
    haut: [
      {
        x: 250,
        y: 84,
        nom: ["Space", "Space"],
        quoi: [
          "Le lieu : pièce, plaque, cathédrale",
          "The place: room, plate, cathedral",
        ],
      },
      {
        x: 640,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 760,
        y: 230,
        nom: ["La queue", "The tail"],
        quoi: ["La réverbe qui s'éteint", "The reverb dying away"],
      },
      {
        x: 1480,
        y: 30,
        nom: ["Pages", "Pages"],
        quoi: ["Espace, Couleur, Texture", "Space, Colour, Texture"],
      },
      {
        x: 1630,
        y: 260,
        nom: ["Mix", "Mix"],
        quoi: ["La part de réverbe", "How much reverb"],
      },
    ],
    bas: [
      {
        x: 115,
        y: 515,
        nom: ["Decay", "Decay"],
        quoi: ["Combien de temps elle dure", "How long it lasts"],
      },
      {
        x: 297,
        y: 515,
        nom: ["Size", "Size"],
        quoi: ["La taille du lieu", "The size of the place"],
      },
      {
        x: 299,
        y: 628,
        nom: ["Freeze", "Freeze"],
        quoi: ["Elle tient sans fin", "Holds it forever"],
      },
      {
        x: 490,
        y: 515,
        nom: ["Pre-delay", "Pre-delay"],
        quoi: ["Le silence avant la réverbe", "The gap before the reverb"],
      },
      {
        x: 755,
        y: 515,
        nom: ["Diffusion", "Diffusion"],
        quoi: ["Des rebonds ou un nuage", "Bounces or a cloud"],
      },
      {
        x: 1022,
        y: 515,
        nom: ["Bass mult", "Bass mult"],
        quoi: ["La durée du grave", "How long the lows last"],
      },
      {
        x: 1356,
        y: 628,
        nom: ["Classic, HD", "Classic, HD"],
        quoi: ["La finesse de la queue", "The finesse of the tail"],
      },
      {
        x: 1630,
        y: 520,
        nom: ["Output, Width", "Output, Width"],
        quoi: ["Volume et largeur", "Level and width"],
      },
    ],
  },
  delay: {
    haut: [
      {
        x: 175,
        y: 135,
        nom: ["Les échos", "The echoes"],
        quoi: ["Gauche en haut, droite en bas", "Left on top, right below"],
      },
      {
        x: 235,
        y: 289,
        nom: ["La machine", "The machine"],
        quoi: ["Digital, bande, BBD, lo-fi", "Digital, tape, BBD, lo-fi"],
      },
      {
        x: 998,
        y: 289,
        nom: ["Le trajet", "The route"],
        quoi: ["Stéréo, ping-pong, têtes", "Stereo, ping-pong, heads"],
      },
      {
        x: 1070,
        y: 165,
        nom: ["Le filtre", "The filter"],
        quoi: ["Tire les deux points", "Drag the two points"],
      },
      {
        x: 1235,
        y: 155,
        nom: ["Low cut, High cut", "Low cut, High cut"],
        quoi: ["Et la hauteur des échos", "And the pitch of the echoes"],
      },
      {
        x: 1575,
        y: 260,
        nom: ["Mix", "Mix"],
        quoi: ["La part des échos", "How much echo"],
      },
    ],
    bas: [
      {
        x: 108,
        y: 397,
        nom: ["Temps", "Time"],
        quoi: ["L'écart entre deux échos", "The gap between echoes"],
      },
      {
        x: 263,
        y: 553,
        nom: ["Sync, Lier", "Sync, Link"],
        quoi: ["Au tempo, les deux côtés", "To the tempo, both sides"],
      },
      {
        x: 475,
        y: 397,
        nom: ["Feedback", "Feedback"],
        quoi: ["Combien de répétitions", "How many repeats"],
      },
      {
        x: 681,
        y: 397,
        nom: ["Drive", "Drive"],
        quoi: ["Salit et réchauffe", "Dirt and warmth"],
      },
      {
        x: 887,
        y: 397,
        nom: ["Reverb", "Reverb"],
        quoi: ["Une salle sur les échos", "A room on the echoes"],
      },
      {
        x: 1093,
        y: 397,
        nom: ["Chorus", "Chorus"],
        quoi: ["Des échos qui ondulent", "Echoes that waver"],
      },
      {
        x: 1299,
        y: 397,
        nom: ["Duck", "Duck"],
        quoi: [
          "Les échos s'effacent quand tu joues",
          "Echoes step back while you play",
        ],
      },
      {
        x: 1575,
        y: 620,
        nom: ["Wet only", "Wet only"],
        quoi: ["Les échos seuls", "Echoes alone"],
      },
    ],
  },
  chorus: {
    haut: [
      {
        x: 170,
        y: 290,
        nom: ["Les voix", "The voices"],
        quoi: ["Chaque ruban est une copie", "Each ribbon is a copy"],
      },
      {
        x: 270,
        y: 80,
        nom: ["Le mode", "The mode"],
        quoi: ["Six façons d'épaissir", "Six ways to thicken"],
      },
      {
        x: 684,
        y: 240,
        nom: ["Rate", "Rate"],
        quoi: ["La vitesse du mouvement", "Speed of the movement"],
      },
      {
        x: 771,
        y: 92,
        nom: ["La forme", "The shape"],
        quoi: ["Comment les copies bougent", "How the copies move"],
      },
      {
        x: 922,
        y: 170,
        nom: ["Delay", "Delay"],
        quoi: ["Le retard des copies", "Delay of the copies"],
      },
      {
        x: 1310,
        y: 245,
        nom: ["Mix", "Mix"],
        quoi: ["La part des copies", "How much copy"],
      },
    ],
    bas: [
      {
        x: 684,
        y: 485,
        nom: ["Amount", "Amount"],
        quoi: ["La profondeur du mouvement", "Depth of the movement"],
      },
      {
        x: 684,
        y: 628,
        nom: ["Sync", "Sync"],
        quoi: ["Calé sur le tempo", "Locked to the tempo"],
      },
      {
        x: 922,
        y: 550,
        nom: ["Low Cut", "Low Cut"],
        quoi: ["Garde le grave net", "Keeps the lows tight"],
      },
      {
        x: 1064,
        y: 550,
        nom: ["Tone", "Tone"],
        quoi: ["Sombre ou brillant", "Dark or bright"],
      },
      {
        x: 1240,
        y: 535,
        nom: ["Warm", "Warm"],
        quoi: ["Une chaleur en plus", "Some added warmth"],
      },
      {
        x: 1378,
        y: 535,
        nom: ["Output", "Output"],
        quoi: ["Le volume de sortie", "Output level"],
      },
    ],
  },
  phaser: {
    haut: [
      {
        x: 213,
        y: 78,
        nom: ["Le type", "The type"],
        quoi: ["Phaser, flanger, montée, chute", "Phaser, flanger, rise, fall"],
      },
      {
        x: 344,
        y: 120,
        nom: ["Les étages", "The stages"],
        quoi: ["Plus il y en a, plus de creux", "More stages, more notches"],
      },
      {
        x: 665,
        y: 240,
        nom: ["Beat", "Beat"],
        quoi: ["La vitesse du va-et-vient", "Speed of the sweep"],
      },
      {
        x: 857,
        y: 240,
        nom: ["Amount", "Amount"],
        quoi: ["La largeur du va-et-vient", "Width of the sweep"],
      },
      {
        x: 906,
        y: 92,
        nom: ["La forme", "The shape"],
        quoi: ["Comment ça bouge", "How it moves"],
      },
      {
        x: 1060,
        y: 208,
        nom: ["Spread, Phase", "Spread, Phase"],
        quoi: ["Écart des creux, stéréo", "Notch spacing, stereo"],
      },
      {
        x: 1437,
        y: 250,
        nom: ["Mix", "Mix"],
        quoi: ["La part de l'effet", "How much effect"],
      },
    ],
    bas: [
      {
        x: 275,
        y: 450,
        nom: ["L'écran", "The screen"],
        quoi: ["Les creux du son, à tirer", "The notches, drag them"],
      },
      {
        x: 665,
        y: 485,
        nom: ["Center", "Center"],
        quoi: ["Où sont les creux", "Where the notches sit"],
      },
      {
        x: 762,
        y: 628,
        nom: ["Sync", "Sync"],
        quoi: ["Calé sur le tempo", "Locked to the tempo"],
      },
      {
        x: 857,
        y: 485,
        nom: ["Feedback", "Feedback"],
        quoi: ["Plus mordant", "More bite"],
      },
      {
        x: 1060,
        y: 470,
        nom: ["Env", "Env"],
        quoi: ["Ton jeu fait bouger", "Your playing moves it"],
      },
      {
        x: 1195,
        y: 470,
        nom: ["Low Cut", "Low Cut"],
        quoi: ["Le grave reste intact", "Lows stay untouched"],
      },
      {
        x: 1369,
        y: 535,
        nom: ["Warm", "Warm"],
        quoi: ["Une chaleur en plus", "Some added warmth"],
      },
    ],
  },
  autopan: {
    haut: [
      {
        x: 201,
        y: 90,
        nom: ["La position", "The position"],
        quoi: ["Où est le son, là", "Where the sound is now"],
      },
      {
        x: 660,
        y: 150,
        nom: ["La courbe", "The curve"],
        quoi: [
          "Le mouvement, gauche et droite",
          "The movement, left and right",
        ],
      },
      {
        x: 1030,
        y: 300,
        nom: ["Beat", "Beat"],
        quoi: ["La vitesse du voyage", "Speed of the trip"],
      },
      {
        x: 1074,
        y: 92,
        nom: ["L'unité", "The unit"],
        quoi: ["Hertz, secondes ou mesures", "Hertz, seconds or beats"],
      },
      {
        x: 1210,
        y: 300,
        nom: ["Amount", "Amount"],
        quoi: ["La largeur du voyage", "Width of the trip"],
      },
      {
        x: 1407,
        y: 92,
        nom: ["Panning, Tremolo", "Panning, Tremolo"],
        quoi: ["La place ou le volume", "Position or volume"],
      },
      {
        x: 1475,
        y: 285,
        nom: ["Phase, Offset", "Phase, Offset"],
        quoi: ["Décalage des deux côtés", "Shift between the sides"],
      },
    ],
    bas: [
      {
        x: 600,
        y: 636,
        nom: ["Les formes", "The shapes"],
        quoi: ["Neuf mouvements tout faits", "Nine ready movements"],
      },
      {
        x: 866,
        y: 636,
        nom: ["Invert", "Invert"],
        quoi: ["Le mouvement à l'envers", "The movement flipped"],
      },
      {
        x: 1030,
        y: 540,
        nom: ["Shape", "Shape"],
        quoi: ["Arrondit ou durcit", "Rounds or hardens"],
      },
      {
        x: 1210,
        y: 540,
        nom: ["Attack", "Attack"],
        quoi: ["Adoucit les sauts", "Softens the jumps"],
      },
      {
        x: 1407,
        y: 540,
        nom: ["Dynamics", "Dynamics"],
        quoi: ["Le volume pilote la vitesse", "Level drives the speed"],
      },
      {
        x: 1545,
        y: 540,
        nom: ["Output", "Output"],
        quoi: ["Le volume de sortie", "Output level"],
      },
    ],
  },
  glitch: {
    haut: [
      {
        x: 180,
        y: 80,
        nom: ["Les scènes", "The scenes"],
        quoi: ["Huit motifs", "Eight patterns"],
      },
      {
        x: 560,
        y: 80,
        nom: ["Longueur, Loop", "Length, Loop"],
        quoi: ["Temps et pas du motif", "Beats and steps"],
      },
      {
        x: 890,
        y: 80,
        nom: ["Hasard, Muter", "Random, Mutate"],
        quoi: ["Invente ou varie le motif", "Invent or vary the pattern"],
      },
      {
        x: 1165,
        y: 95,
        nom: ["L'effet choisi", "The chosen effect"],
        quoi: ["Celui de la ligne allumée", "The one of the lit row"],
      },
      {
        x: 1400,
        y: 142,
        nom: ["Filtre et mix", "Filter and mix"],
        quoi: ["Le deuxième onglet", "The second tab"],
      },
      {
        x: 1655,
        y: 150,
        nom: ["Mix, Output", "Mix, Output"],
        quoi: ["La part et le volume", "Amount and level"],
      },
    ],
    bas: [
      {
        x: 90,
        y: 410,
        nom: ["Les lignes", "The rows"],
        quoi: ["Une par effet", "One per effect"],
      },
      {
        x: 205,
        y: 637,
        nom: ["S et le dé", "S and the die"],
        quoi: ["Seule, ou au hasard", "Solo, or random"],
      },
      {
        x: 593,
        y: 412,
        nom: ["Un bloc", "A block"],
        quoi: ["L'effet joue à ces pas", "The effect plays on these steps"],
      },
      {
        x: 1103,
        y: 610,
        nom: ["Pitch", "Pitch"],
        quoi: ["La hauteur, en demi-tons", "Pitch, in semitones"],
      },
      {
        x: 1185,
        y: 395,
        nom: ["Speed, End", "Speed, End"],
        quoi: ["La vitesse des répétitions", "Speed of the repeats"],
      },
      {
        x: 1423,
        y: 495,
        nom: ["Decay", "Decay"],
        quoi: ["Chaque répétition baisse", "Each repeat gets quieter"],
      },
      {
        x: 1655,
        y: 500,
        nom: ["Trigger", "Trigger"],
        quoi: ["Qui lance les scènes", "What fires the scenes"],
      },
    ],
  },
  hydra: {
    haut: [
      {
        x: 60,
        y: 130,
        nom: ["Une place", "A slot"],
        quoi: ["Un effet et son dessin", "An effect and its picture"],
      },
      {
        x: 245,
        y: 95,
        nom: ["L'anneau", "The ring"],
        quoi: ["Les pas où il joue", "The steps where it plays"],
      },
      {
        x: 865,
        y: 160,
        nom: ["Une place libre", "An empty slot"],
        quoi: ["Clique le plus : un effet", "Click the plus: add an effect"],
      },
      {
        x: 1655,
        y: 160,
        nom: ["Mix", "Mix"],
        quoi: ["La part de la chaîne", "How much of the chain"],
      },
      {
        x: 1655,
        y: 280,
        nom: ["Master", "Master"],
        quoi: ["Les réglages de sortie", "Output settings"],
      },
    ],
    bas: [
      {
        x: 190,
        y: 637,
        nom: ["Les motifs", "The patterns"],
        quoi: ["Huit suites de pas", "Eight step patterns"],
      },
      {
        x: 245,
        y: 336,
        nom: ["L'effet", "The effect"],
        quoi: ["Un parmi 67", "One of 67"],
      },
      {
        x: 290,
        y: 480,
        nom: ["Ses potards", "Its knobs"],
        quoi: ["Changent avec l'effet", "They change with the effect"],
      },
      {
        x: 615,
        y: 336,
        nom: ["S, Hasard", "S, Random"],
        quoi: ["Seul, ou au hasard", "Solo, or random"],
      },
      {
        x: 660,
        y: 470,
        nom: ["Mix, Stereo, Glide", "Mix, Stereo, Glide"],
        quoi: ["Le dosage de cette place", "The amounts of this slot"],
      },
      {
        x: 830,
        y: 637,
        nom: ["Les pas", "The steps"],
        quoi: ["Allume où l'effet joue", "Light where the effect plays"],
      },
      {
        x: 1115,
        y: 450,
        nom: ["L'enveloppe", "The envelope"],
        quoi: ["Elle bouge un réglage", "It moves a setting"],
      },
      {
        x: 1415,
        y: 637,
        nom: ["Longueur", "Length"],
        quoi: ["Nombre et taille des pas", "Number and size of steps"],
      },
      {
        x: 1562,
        y: 430,
        nom: ["Cible et dose", "Target and amount"],
        quoi: ["Quoi bouger, de combien", "What to move, how much"],
      },
    ],
  },
  filter: {
    haut: [
      {
        x: 200,
        y: 190,
        nom: ["Les points", "The points"],
        quoi: [
          "Tire un point : fréquence et gain",
          "Drag a point: frequency and gain",
        ],
      },
      {
        x: 560,
        y: 22,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 860,
        y: 140,
        nom: ["Type et pente", "Type and slope"],
        quoi: ["La forme du filtre choisi", "The shape of the chosen filter"],
      },
      {
        x: 1247,
        y: 90,
        nom: ["LFO", "LFO"],
        quoi: ["Quatre mouvements à relier", "Four movements to connect"],
      },
      {
        x: 1672,
        y: 160,
        nom: ["Mix", "Mix"],
        quoi: ["La part filtrée", "How much is filtered"],
      },
    ],
    bas: [
      {
        x: 500,
        y: 400,
        nom: ["La courbe", "The curve"],
        quoi: ["Ce que ça fait au son", "What it does to the sound"],
      },
      {
        x: 845,
        y: 300,
        nom: ["Freq, Res", "Freq, Res"],
        quoi: ["Où il agit, et la bosse", "Where it acts, and the bump"],
      },
      {
        x: 1110,
        y: 582,
        nom: ["La dynamique", "Dynamics"],
        quoi: ["Le filtre suit le volume", "The filter follows the level"],
      },
      {
        x: 1300,
        y: 380,
        nom: ["La forme du LFO", "LFO shape"],
        quoi: ["Le dessin du mouvement", "The drawing of the movement"],
      },
      {
        x: 1672,
        y: 630,
        nom: ["Clip", "Clip"],
        quoi: ["Rien ne dépasse 0 dB", "Nothing goes past 0 dB"],
      },
    ],
  },
  disto: {
    haut: [
      {
        x: 195,
        y: 240,
        nom: ["Entrée", "Input"],
        quoi: ["Le niveau qui entre", "The level coming in"],
      },
      {
        x: 575,
        y: 84,
        nom: ["Circuit", "Circuit"],
        quoi: ["La machine qui sature", "The machine that saturates"],
      },
      {
        x: 900,
        y: 405,
        nom: ["Caractères", "Characters"],
        quoi: ["Six couleurs d’un clic", "Six colours in one click"],
      },
      {
        x: 1290,
        y: 300,
        nom: ["Trois étages", "Three stages"],
        quoi: ["L’un après l’autre", "One after the other"],
      },
      {
        x: 1880,
        y: 200,
        nom: ["La courbe", "The curve"],
        quoi: ["Ce que le circuit fait", "What the circuit does"],
      },
      {
        x: 2280,
        y: 240,
        nom: ["Sortie", "Output meter"],
        quoi: ["Le niveau qui sort", "The level going out"],
      },
    ],
    bas: [
      {
        x: 90,
        y: 405,
        nom: ["Punish", "Punish"],
        quoi: ["20 dB de plus à l’entrée", "20 dB more at the input"],
      },
      {
        x: 425,
        y: 550,
        nom: ["Drive", "Drive"],
        quoi: ["Combien ça sature", "How hard it saturates"],
      },
      {
        x: 875,
        y: 550,
        nom: ["Tone", "Tone"],
        quoi: ["Plus de grave ou d’aigu", "More low or more high"],
      },
      {
        x: 1390,
        y: 405,
        nom: ["Filtre", "Filter"],
        quoi: ["Un filtre par étage", "One filter per stage"],
      },
      {
        x: 1800,
        y: 560,
        nom: ["High cut", "High cut"],
        quoi: ["Calme ce qui pique", "Calms the harsh top"],
      },
      {
        x: 2250,
        y: 560,
        nom: ["Mix", "Mix"],
        quoi: ["La part saturée", "How much is saturated"],
      },
    ],
  },
  hell: {
    haut: [
      {
        x: 240,
        y: 260,
        nom: ["La spirale", "The spiral"],
        quoi: ["Une flamme par écho", "One flame per echo"],
      },
      {
        x: 560,
        y: 22,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 780,
        y: 150,
        nom: ["Shift", "Shift"],
        quoi: ["De combien ça monte ou descend", "How far it climbs or falls"],
      },
      {
        x: 1132,
        y: 205,
        nom: ["Sideband", "Sideband"],
        quoi: ["Vers le haut, le bas ou les deux", "Up, down or both"],
      },
      {
        x: 1560,
        y: 26,
        nom: ["Pages", "Pages"],
        quoi: ["Échos, Filtres et LFO", "Echoes, Filters and LFO"],
      },
      {
        x: 1618,
        y: 270,
        nom: ["Mix", "Mix"],
        quoi: ["La part d’enfer", "How much hell"],
      },
    ],
    bas: [
      {
        x: 90,
        y: 636,
        nom: ["Plage", "Range"],
        quoi: ["Jusqu’où va Shift", "How far Shift can go"],
      },
      {
        x: 780,
        y: 465,
        nom: ["Feedback", "Feedback"],
        quoi: ["Combien de tours", "How many passes"],
      },
      {
        x: 838,
        y: 626,
        nom: ["Freeze", "Freeze"],
        quoi: ["Fige la spirale", "Freezes the spiral"],
      },
      {
        x: 996,
        y: 205,
        nom: ["Temps", "Time"],
        quoi: ["L’écart entre les échos", "The gap between echoes"],
      },
      {
        x: 1404,
        y: 465,
        nom: ["Width", "Width"],
        quoi: ["La largeur des échos", "How wide the echoes are"],
      },
      {
        x: 1618,
        y: 560,
        nom: ["Entrée, sortie", "Input, output"],
        quoi: ["Les niveaux", "The levels"],
      },
    ],
  },
  vocoder: {
    haut: [
      {
        x: 72,
        y: 78,
        nom: ["Carrier", "Carrier"],
        quoi: [
          "Le son que la voix fait parler",
          "The sound the voice makes talk",
        ],
      },
      {
        x: 590,
        y: 136,
        nom: ["L’accord", "The chord"],
        quoi: ["Note, octave, type", "Note, octave, type"],
      },
      {
        x: 1062,
        y: 92,
        nom: ["Bands", "Bands"],
        quoi: ["En combien de bandes", "How many bands"],
      },
      {
        x: 1312,
        y: 240,
        nom: ["Enhance", "Enhance"],
        quoi: ["Les mots sortent mieux", "Words come out better"],
      },
      {
        x: 1508,
        y: 236,
        nom: ["Mix", "Mix"],
        quoi: ["La part vocodée", "How much is vocoded"],
      },
    ],
    bas: [
      {
        x: 260,
        y: 390,
        nom: ["La bouche", "The mouth"],
        quoi: ["Une barre par bande", "One bar per band"],
      },
      {
        x: 590,
        y: 525,
        nom: ["Noise", "Noise"],
        quoi: ["Du souffle pour les mots", "Breath for the words"],
      },
      {
        x: 904,
        y: 240,
        nom: ["Formant", "Formant"],
        quoi: ["Petite ou grande bouche", "Small or large mouth"],
      },
      {
        x: 1310,
        y: 520,
        nom: ["Release", "Release"],
        quoi: ["Sec ou qui traîne", "Dry or trailing"],
      },
      {
        x: 1508,
        y: 628,
        nom: ["Freeze", "Freeze"],
        quoi: ["Tient la voyelle", "Holds the vowel"],
      },
    ],
  },
  resonator: {
    haut: [
      {
        x: 98,
        y: 78,
        nom: ["Body", "Body"],
        quoi: ["Corde, tube, cloche...", "String, tube, bell..."],
      },
      {
        x: 640,
        y: 92,
        nom: ["Play", "Play"],
        quoi: ["Un accord ou tes notes", "A chord or your notes"],
      },
      {
        x: 1020,
        y: 220,
        nom: ["Decay", "Decay"],
        quoi: ["Combien de temps ça sonne", "How long it rings"],
      },
      {
        x: 1360,
        y: 172,
        nom: ["Position", "Position"],
        quoi: ["Où la corde est frappée", "Where the string is struck"],
      },
      {
        x: 1556,
        y: 250,
        nom: ["Mix", "Mix"],
        quoi: ["La part de cordes", "How much string"],
      },
    ],
    bas: [
      {
        x: 190,
        y: 440,
        nom: ["Les harmoniques", "Harmonics"],
        quoi: ["Une corde chacune", "One string each"],
      },
      {
        x: 720,
        y: 332,
        nom: ["Les notes", "The notes"],
        quoi: ["Celles de l’accord", "Those of the chord"],
      },
      {
        x: 1020,
        y: 510,
        nom: ["Damp", "Damp"],
        quoi: ["Les aigus meurent plus vite", "Highs die sooner"],
      },
      {
        x: 1224,
        y: 362,
        nom: ["Strike", "Strike"],
        quoi: ["Seuls les coups excitent", "Only hits excite them"],
      },
      {
        x: 1556,
        y: 535,
        nom: ["Output", "Output"],
        quoi: ["Le volume de sortie", "The output level"],
      },
    ],
  },
  autoshift: {
    haut: [
      {
        x: 190,
        y: 300,
        nom: ["Les notes", "The notes"],
        quoi: ["Ce qui entre, ce qui sort", "What comes in, what goes out"],
      },
      {
        x: 580,
        y: 90,
        nom: ["La gamme", "The scale"],
        quoi: ["Les notes permises", "The allowed notes"],
      },
      {
        x: 850,
        y: 200,
        nom: ["Semitones", "Semitones"],
        quoi: ["Transpose", "Transposes"],
      },
      {
        x: 1070,
        y: 92,
        nom: ["LFO", "LFO"],
        quoi: ["Fait bouger la voix", "Moves the voice"],
      },
      {
        x: 1564,
        y: 235,
        nom: ["Mix", "Mix"],
        quoi: ["La part travaillée", "How much is processed"],
      },
    ],
    bas: [
      {
        x: 190,
        y: 642,
        nom: ["Range", "Range"],
        quoi: ["Grave, médium ou aigu", "Low, mid or high"],
      },
      {
        x: 618,
        y: 458,
        nom: ["Retune", "Retune"],
        quoi: ["Vitesse de correction", "Speed of correction"],
      },
      {
        x: 786,
        y: 390,
        nom: ["Formant", "Formant"],
        quoi: ["La taille de la voix", "The size of the voice"],
      },
      {
        x: 1288,
        y: 482,
        nom: ["Vibrato", "Vibrato"],
        quoi: ["Le tremblement de la note", "The wobble of the note"],
      },
      {
        x: 1564,
        y: 515,
        nom: ["Output", "Output"],
        quoi: ["Le volume de sortie", "The output level"],
      },
    ],
  },
  "backline-fx": {
    haut: [
      {
        x: 100,
        y: 130,
        nom: ["Pédales", "Pedals"],
        quoi: ["Clique pour ouvrir", "Click to open"],
      },
      {
        x: 430,
        y: 178,
        nom: ["Place vide", "Empty slot"],
        quoi: ["Le + ajoute une pédale", "The + adds a pedal"],
      },
      {
        x: 828,
        y: 90,
        nom: ["L’ampli", "The amp"],
        quoi: ["Clique pour en changer", "Click to change it"],
      },
      {
        x: 1093,
        y: 130,
        nom: ["Le baffle", "The cabinet"],
        quoi: ["Haut-parleur et micro", "Speaker and mic"],
      },
      {
        x: 1500,
        y: 120,
        nom: ["Après l’ampli", "After the amp"],
        quoi: ["Quatre places", "Four slots"],
      },
    ],
    bas: [
      {
        x: 100,
        y: 640,
        nom: ["Accordeur", "Tuner"],
        quoi: ["La note que tu joues", "The note you play"],
      },
      {
        x: 390,
        y: 371,
        nom: ["Les amplis", "The amps"],
        quoi: ["Dix, ou Direct", "Ten, or Direct"],
      },
      {
        x: 861,
        y: 465,
        nom: ["Gain", "Gain"],
        quoi: ["Clair ou saturé", "Clean or driven"],
      },
      {
        x: 1329,
        y: 465,
        nom: ["Ton", "Tone"],
        quoi: ["Graves, médiums, aigus", "Low, mid, treble"],
      },
      {
        x: 1640,
        y: 465,
        nom: ["Volume", "Volume"],
        quoi: ["Le niveau de l’ampli", "The level of the amp"],
      },
    ],
  },
  comp: {
    haut: [
      {
        x: 240,
        y: 230,
        nom: ["Seuil", "Threshold"],
        quoi: ["Tire le trait de chaque machine", "Drag each machine’s line"],
      },
      {
        x: 660,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 750,
        y: 260,
        nom: ["Drive", "Drive"],
        quoi: [
          "Le geste de la machine choisie",
          "The main move of the chosen machine",
        ],
      },
      {
        x: 1070,
        y: 90,
        nom: ["Mode", "Mode"],
        quoi: ["La façon de saturer", "The way it saturates"],
      },
      {
        x: 1567,
        y: 180,
        nom: ["Mix", "Mix"],
        quoi: ["La part compressée", "How much is compressed"],
      },
    ],
    bas: [
      {
        x: 375,
        y: 633,
        nom: ["Les quatre machines", "The four machines"],
        quoi: ["Un clic l’ouvre", "One click opens it"],
      },
      {
        x: 752,
        y: 583,
        nom: ["Réduction", "Reduction"],
        quoi: ["Les dB retirés", "The dB taken off"],
      },
      {
        x: 1180,
        y: 540,
        nom: ["Boom", "Boom"],
        quoi: ["Le grave qui résonne", "The ringing low end"],
      },
      {
        x: 1500,
        y: 470,
        nom: ["Auto, Ceiling", "Auto, Ceiling"],
        quoi: ["Même volume, rien au-dessus", "Same level, nothing above"],
      },
      {
        x: 1567,
        y: 574,
        nom: ["Sidechain", "Sidechain"],
        quoi: ["La piste écoutée", "The track it listens to"],
      },
    ],
  },
  multiband: {
    haut: [
      {
        x: 282,
        y: 217,
        nom: ["Les bandes", "The bands"],
        quoi: ["Tire de haut en bas", "Drag up and down"],
      },
      {
        x: 690,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 888,
        y: 215,
        nom: ["Thresh", "Thresh"],
        quoi: ["Le seuil de la bande", "The band’s threshold"],
      },
      {
        x: 1243,
        y: 90,
        nom: ["Solo, Lier", "Solo, Link"],
        quoi: ["La bande seule, ou ensemble", "The band alone, or together"],
      },
      {
        x: 1437,
        y: 215,
        nom: ["Amount", "Amount"],
        quoi: ["Tout doser d’un geste", "Dose everything at once"],
      },
    ],
    bas: [
      {
        x: 347,
        y: 400,
        nom: ["Coupures", "Crossovers"],
        quoi: ["Les limites des bandes", "Where the bands split"],
      },
      {
        x: 520,
        y: 492,
        nom: ["Seuils", "Thresholds"],
        quoi: ["Un trait par bande", "One line per band"],
      },
      {
        x: 1060,
        y: 595,
        nom: ["Attack, Release", "Attack, Release"],
        quoi: [
          "Entre un minimum et un maximum",
          "Between a minimum and a maximum",
        ],
      },
      {
        x: 1235,
        y: 415,
        nom: ["La courbe", "The curve"],
        quoi: ["Ce qui entre, ce qui sort", "What goes in, what comes out"],
      },
      {
        x: 1500,
        y: 390,
        nom: ["Parallel, Match", "Parallel, Match"],
        quoi: ["Ajouter, ou même volume", "Add on top, or same level"],
      },
      {
        x: 1600,
        y: 626,
        nom: ["Sidechain", "Sidechain"],
        quoi: ["La piste écoutée", "The track it listens to"],
      },
    ],
  },
  punch: {
    haut: [
      {
        x: 190,
        y: 85,
        nom: ["Écoute", "Listen"],
        quoi: ["Tout, l’attaque, le corps", "All, attack, body"],
      },
      {
        x: 600,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 861,
        y: 195,
        nom: ["Attack", "Attack"],
        quoi: ["Le début du coup", "The start of the hit"],
      },
      {
        x: 1070,
        y: 91,
        nom: ["Bands", "Bands"],
        quoi: ["Trois bandes à part", "Three separate bands"],
      },
      {
        x: 1560,
        y: 91,
        nom: ["Où", "Where"],
        quoi: ["Stéréo, centre ou côtés", "Stereo, centre or sides"],
      },
    ],
    bas: [
      {
        x: 140,
        y: 450,
        nom: ["L’onde", "Waveform"],
        quoi: ["Ce que Punch ajoute ou enlève", "What Punch adds or removes"],
      },
      {
        x: 560,
        y: 480,
        nom: ["Le coup", "The hit"],
        quoi: ["Tire ses deux points", "Drag its two points"],
      },
      {
        x: 861,
        y: 492,
        nom: ["Sustain", "Sustain"],
        quoi: ["Ce qui suit le coup", "What follows the hit"],
      },
      {
        x: 1488,
        y: 470,
        nom: ["Mix", "Mix"],
        quoi: ["La part travaillée", "How much is processed"],
      },
      {
        x: 1625,
        y: 267,
        nom: ["Clip, Auto", "Clip, Auto"],
        quoi: ["Rien ne dépasse, même volume", "No overs, same level"],
      },
    ],
  },
  duck: {
    haut: [
      {
        x: 290,
        y: 218,
        nom: ["La courbe", "The curve"],
        quoi: ["Tire ses points", "Drag its points"],
      },
      {
        x: 600,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 1108,
        y: 93,
        nom: ["Gate", "Gate"],
        quoi: ["Un gate au pas à la place", "A step gate instead"],
      },
      {
        x: 1340,
        y: 93,
        nom: ["Rythme", "Rate"],
        quoi: ["La durée d’un cycle", "The length of one cycle"],
      },
      {
        x: 1560,
        y: 24,
        nom: ["Pages", "Pages"],
        quoi: ["Déclencheur, bandes, phase", "Trigger, bands, phase"],
      },
    ],
    bas: [
      {
        x: 1043,
        y: 480,
        nom: ["Depth", "Depth"],
        quoi: ["Jusqu’où ça plonge", "How far it dips"],
      },
      {
        x: 1180,
        y: 285,
        nom: ["Courbes prêtes", "Ready curves"],
        quoi: ["Un clic la pose", "One click sets it"],
      },
      {
        x: 1257,
        y: 480,
        nom: ["Smooth", "Smooth"],
        quoi: ["Arrondit la courbe", "Rounds the curve"],
      },
      {
        x: 1653,
        y: 455,
        nom: ["Flip", "Flip"],
        quoi: ["La courbe à l’envers", "The curve upside down"],
      },
    ],
  },
  gate: {
    haut: [
      {
        x: 62,
        y: 78,
        nom: ["Trigger", "Trigger"],
        quoi: ["Le volume ou des notes", "Volume or notes"],
      },
      {
        x: 175,
        y: 266,
        nom: ["Le seuil", "The threshold"],
        quoi: ["Tire la ligne", "Drag the line"],
      },
      {
        x: 580,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 1020,
        y: 160,
        nom: ["Les temps", "Timing"],
        quoi: ["Tire les trois points", "Drag the three points"],
      },
      {
        x: 1443,
        y: 250,
        nom: ["Mix", "Mix"],
        quoi: ["La part coupée", "How much is gated"],
      },
    ],
    bas: [
      {
        x: 465,
        y: 480,
        nom: ["La porte", "The gate"],
        quoi: ["Elle s’ouvre avec le son", "It opens with the sound"],
      },
      {
        x: 688,
        y: 360,
        nom: ["Floor", "Floor"],
        quoi: ["Ce qui reste, fermée", "What remains when closed"],
      },
      {
        x: 770,
        y: 590,
        nom: ["Low, High Cut", "Low, High Cut"],
        quoi: ["Ce que la porte écoute", "What the gate listens to"],
      },
      {
        x: 1125,
        y: 517,
        nom: ["Attack, Hold, Release", "Attack, Hold, Release"],
        quoi: ["Ouvrir, tenir, fermer", "Open, hold, close"],
      },
      {
        x: 1188,
        y: 628,
        nom: ["Look", "Look"],
        quoi: ["Ouvre un peu en avance", "Opens slightly early"],
      },
    ],
  },
  clipper: {
    haut: [
      {
        x: 320,
        y: 250,
        nom: ["Plafond", "Ceiling line"],
        quoi: ["Tire la ligne", "Drag the line"],
      },
      {
        x: 595,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 960,
        y: 255,
        nom: ["La courbe", "The curve"],
        quoi: ["Tire le coude", "Drag the knee"],
      },
      {
        x: 1273,
        y: 225,
        nom: ["Drive", "Drive"],
        quoi: ["Pousse dans le plafond", "Pushes into the ceiling"],
      },
      {
        x: 1566,
        y: 145,
        nom: ["Coupé, Sortie", "Clipped, Output"],
        quoi: ["Ce qui est enlevé", "What is cut off"],
      },
    ],
    bas: [
      {
        x: 1273,
        y: 500,
        nom: ["Ceiling", "Ceiling"],
        quoi: ["Rien ne dépasse", "Nothing goes past"],
      },
      {
        x: 1566,
        y: 413,
        nom: ["Soft", "Soft"],
        quoi: ["Arrondit la coupe", "Rounds the cut"],
      },
      {
        x: 1566,
        y: 590,
        nom: ["Match, Listen", "Match, Listen"],
        quoi: ["Même volume, ou la coupe seule", "Same level, or only the cut"],
      },
    ],
  },
  limiter: {
    haut: [
      {
        x: 317,
        y: 78,
        nom: ["Style", "Style"],
        quoi: ["Ce qu’il fait des attaques", "What it does to attacks"],
      },
      {
        x: 540,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 811,
        y: 343,
        nom: ["La baisse", "Reduction"],
        quoi: ["De combien il retient", "How much it holds back"],
      },
      {
        x: 1135,
        y: 210,
        nom: ["Gain", "Gain"],
        quoi: ["Pousse contre le plafond", "Pushes against the ceiling"],
      },
      {
        x: 1369,
        y: 162,
        nom: ["Release", "Release"],
        quoi: ["Le temps pour remonter", "Time to come back"],
      },
    ],
    bas: [
      {
        x: 317,
        y: 266,
        nom: ["Le plafond", "The ceiling line"],
        quoi: ["Au-dessus : ce qui dépassait", "Above: what went over"],
      },
      {
        x: 811,
        y: 545,
        nom: ["Volume et crête", "Loudness and peak"],
        quoi: ["En LUFS et en dB", "In LUFS and dB"],
      },
      {
        x: 1135,
        y: 475,
        nom: ["Ceiling", "Ceiling"],
        quoi: ["Rien ne le passe", "Nothing goes past"],
      },
      {
        x: 1135,
        y: 628,
        nom: ["Match, Listen", "Match, Listen"],
        quoi: ["Même volume, ou ce qui part", "Same level, or what is removed"],
      },
      {
        x: 1369,
        y: 517,
        nom: ["Look, Link", "Look, Link"],
        quoi: ["L’avance et les deux côtés", "Lookahead and both sides"],
      },
    ],
  },
  zenith: {
    haut: [
      {
        x: 450,
        y: 125,
        nom: ["Les étages", "The modules"],
        quoi: ["Clique pour ouvrir", "Click to open"],
      },
      {
        x: 700,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 1000,
        y: 480,
        nom: ["Cinq gestes", "Five moves"],
        quoi: ["Le son d’ensemble", "The overall sound"],
      },
      {
        x: 1920,
        y: 268,
        nom: ["Les pages", "Pages"],
        quoi: ["Master, Mesures, Reference", "Master, Meters, Reference"],
      },
      {
        x: 2338,
        y: 400,
        nom: ["Le volume", "Loudness"],
        quoi: ["En LUFS, face au but", "In LUFS, against the goal"],
      },
    ],
    bas: [
      {
        x: 160,
        y: 390,
        nom: ["Analyser", "Analyse"],
        quoi: ["L’assistant règle tout", "The assistant sets everything"],
      },
      {
        x: 160,
        y: 570,
        nom: ["Style et but", "Style and goal"],
        quoi: ["Ce qu’il doit viser", "What it should aim for"],
      },
      {
        x: 1810,
        y: 500,
        nom: ["Les couleurs", "Tone curve"],
        quoi: ["Le son face à la cible", "The sound against the target"],
      },
      {
        x: 2310,
        y: 635,
        nom: ["Match, A à D", "Match, A to D"],
        quoi: ["Comparer au même volume", "Compare at equal level"],
      },
    ],
  },
  notes: {
    haut: [
      {
        x: 528,
        y: 92,
        nom: ["Gamme", "Scale"],
        quoi: ["Plus de fausse note", "No more wrong notes"],
      },
      {
        x: 655,
        y: 25,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 915,
        y: 180,
        nom: ["Chance", "Chance"],
        quoi: ["Des trous, au hasard", "Random gaps"],
      },
      {
        x: 1228,
        y: 188,
        nom: ["Dynamics", "Dynamics"],
        quoi: ["Les nuances", "The shading"],
      },
      {
        x: 1432,
        y: 92,
        nom: ["Length", "Length"],
        quoi: ["Toutes les notes pareilles", "Every note the same"],
      },
    ],
    bas: [
      {
        x: 225,
        y: 389,
        nom: ["Les notes", "Notes"],
        quoi: ["Ce qui entre, ce qui sort", "What goes in, what goes out"],
      },
      {
        x: 552,
        y: 389,
        nom: ["Transpose", "Transpose"],
        quoi: ["Monte ou descend", "Up or down"],
      },
      {
        x: 716,
        y: 368,
        nom: ["Strum", "Strum"],
        quoi: ["L’accord égrené", "The chord rolled"],
      },
      {
        x: 1054,
        y: 440,
        nom: ["Loose", "Loose"],
        quoi: ["Un peu en retard", "Slightly late"],
      },
      {
        x: 1432,
        y: 430,
        nom: ["Echo", "Echo"],
        quoi: ["La note se rejoue", "The note repeats"],
      },
    ],
  },
  scope: {
    haut: [
      {
        x: 614,
        y: 26,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 900,
        y: 87,
        nom: ["Mesures", "Readouts"],
        quoi: ["Note, fréquence, niveau", "Note, frequency, level"],
      },
      {
        x: 1269,
        y: 26,
        nom: ["Les vues", "Views"],
        quoi: [
          "Onde, Cercle, Spectre, Relief",
          "Wave, Circle, Spectrum, Relief",
        ],
      },
      {
        x: 1279,
        y: 95,
        nom: ["Sync", "Sync"],
        quoi: ["Tient l’image en place", "Holds the picture"],
      },
      {
        x: 1489,
        y: 204,
        nom: ["Gel", "Freeze"],
        quoi: ["Fige pour mesurer", "Freeze to measure"],
      },
    ],
    bas: [
      {
        x: 532,
        y: 341,
        nom: ["L’écran", "Screen"],
        quoi: ["Molette : zoom", "Wheel: zoom"],
      },
      {
        x: 1146,
        y: 204,
        nom: ["Écouter", "Listen to"],
        quoi: [
          "Une autre piste en même temps",
          "Another track at the same time",
        ],
      },
      {
        x: 1168,
        y: 341,
        nom: ["Rate", "Rate"],
        quoi: ["La durée dans l’image", "How much time is shown"],
      },
      {
        x: 1168,
        y: 546,
        nom: ["Trail", "Trail"],
        quoi: ["La traînée de lumière", "The light trail"],
      },
      {
        x: 1404,
        y: 546,
        nom: ["Beam", "Beam"],
        quoi: ["L’épaisseur du trait", "Line thickness"],
      },
    ],
  },
  utility: {
    haut: [
      {
        x: 180,
        y: 91,
        nom: ["Canaux", "Channels"],
        quoi: ["Stéréo, gauche, droite, côtés", "Stereo, left, right, sides"],
      },
      {
        x: 593,
        y: 23,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 685,
        y: 191,
        nom: ["L’éventail", "The fan"],
        quoi: ["Où est le son", "Where the sound sits"],
      },
      { x: 1191, y: 191, nom: ["Gain", "Gain"], quoi: ["Le volume", "Level"] },
      {
        x: 1191,
        y: 488,
        nom: ["Balance", "Balance"],
        quoi: ["Pencher d’un côté", "Lean to one side"],
      },
    ],
    bas: [
      {
        x: 123,
        y: 396,
        nom: ["Width", "Width"],
        quoi: ["La largeur", "Stereo width"],
      },
      {
        x: 123,
        y: 627,
        nom: ["Bass Mono", "Bass Mono"],
        quoi: ["Le grave au centre", "Low end in the centre"],
      },
      {
        x: 552,
        y: 641,
        nom: ["Normaliser", "Normalise"],
        quoi: ["La crête à la cible", "Peak to the target"],
      },
      {
        x: 859,
        y: 580,
        nom: ["LUFS", "LUFS"],
        quoi: ["Le volume ressenti", "Perceived loudness"],
      },
      {
        x: 1172,
        y: 627,
        nom: ["Mute, DC", "Mute, DC"],
        quoi: ["Couper, nettoyer", "Cut, clean"],
      },
    ],
  },
  "patch-fx": {
    haut: [
      {
        x: 270,
        y: 25,
        nom: ["Agrandir", "Enlarge"],
        quoi: ["Ouvre l’atelier", "Opens the workshop"],
      },
      {
        x: 655,
        y: 25,
        nom: ["Presets", "Presets"],
        quoi: ["Des patchs tout faits", "Ready-made patches"],
      },
      {
        x: 737,
        y: 256,
        nom: ["L’écran", "Screen"],
        quoi: ["Le dessin d’un module", "A module’s picture"],
      },
    ],
    bas: [
      {
        x: 235,
        y: 430,
        nom: ["Potard", "Knob"],
        quoi: ["Ceux que tu as choisis", "The ones you chose"],
      },
      {
        x: 737,
        y: 409,
        nom: ["Time, Tone", "Time, Tone"],
        quoi: ["Se tirent de côté", "Drag sideways"],
      },
      {
        x: 978,
        y: 512,
        nom: ["Dosage", "Amount"],
        quoi: ["La part d’effet", "How much effect"],
      },
    ],
  },
  reference: {
    haut: [
      {
        x: 205,
        y: 228,
        nom: ["A et B", "A and B"],
        quoi: ["Ton mix, la référence", "Your mix, the reference"],
      },
      {
        x: 655,
        y: 26,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 1800,
        y: 177,
        nom: ["Mesures", "Readings"],
        quoi: ["Les deux côte à côte", "Both side by side"],
      },
      {
        x: 2230,
        y: 26,
        nom: ["Les écrans", "Screens"],
        quoi: ["Six façons de comparer", "Six ways to compare"],
      },
      {
        x: 2312,
        y: 239,
        nom: ["Écoute", "Listen"],
        quoi: ["Une bande seule", "One band alone"],
      },
    ],
    bas: [
      {
        x: 205,
        y: 584,
        nom: ["Match", "Match"],
        quoi: ["Même volume", "Same level"],
      },
      {
        x: 982,
        y: 341,
        nom: ["Spectre", "Spectrum"],
        quoi: ["Ton mix en bleu", "Your mix in blue"],
      },
      {
        x: 1228,
        y: 640,
        nom: ["Lecture", "Playback"],
        quoi: ["Libre, Synchro, Repère", "Free, Sync, Cue"],
      },
      {
        x: 2066,
        y: 640,
        nom: ["Garder", "Keep"],
        quoi: ["Ton mix devient référence", "Your mix becomes a reference"],
      },
      {
        x: 2312,
        y: 464,
        nom: ["Sortie", "Output"],
        quoi: ["Mono, côtés, différence", "Mono, sides, difference"],
      },
    ],
  },
  radar: {
    haut: [
      {
        x: 655,
        y: 25,
        nom: ["Presets", "Presets"],
        quoi: ["Des réglages tout faits", "Ready-made settings"],
      },
      {
        x: 1412,
        y: 25,
        nom: ["Les écrans", "Screens"],
        quoi: ["Pièce, échos, bandes", "Room, echoes, bands"],
      },
      {
        x: 1588,
        y: 140,
        nom: ["Son de test", "Test sound"],
        quoi: ["Bruit rose ou balayage", "Pink noise or sweep"],
      },
    ],
    bas: [
      {
        x: 215,
        y: 314,
        nom: ["La note", "Score"],
        quoi: ["Ta pièce sur 100", "Your room out of 100"],
      },
      {
        x: 215,
        y: 625,
        nom: ["Test", "Test"],
        quoi: ["Lance la mesure", "Starts measuring"],
      },
      {
        x: 614,
        y: 637,
        nom: ["Lissage, vitesse", "Smoothing, speed"],
        quoi: ["Détail et mémoire", "Detail and memory"],
      },
      {
        x: 931,
        y: 375,
        nom: ["Micro", "Microphone"],
        quoi: ["Choisis le tien", "Pick yours"],
      },
      {
        x: 1228,
        y: 637,
        nom: ["Places, Correction", "Places, Correction"],
        quoi: ["Corriger l’écoute", "Fix your monitoring"],
      },
      {
        x: 1588,
        y: 416,
        nom: ["Level, But", "Level, Goal"],
        quoi: ["Le volume, la forme visée", "Level, target shape"],
      },
    ],
  },
  sampler: {
    haut: [
      {
        x: 800,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Des sons tout prêts", "Ready-made sounds"],
      },
      {
        x: 760,
        y: 190,
        nom: ["L'onde", "The wave"],
        quoi: ["Tire ses bords pour couper", "Drag its edges to trim"],
      },
      {
        x: 1490,
        y: 28,
        nom: ["Les modes", "Modes"],
        quoi: ["Classic, 1-Shot, Slice, Map", "Classic, 1-Shot, Slice, Map"],
      },
      {
        x: 1655,
        y: 328,
        nom: ["Clip", "Clip"],
        quoi: ["Les tranches deviennent des notes", "Slices become notes"],
      },
    ],
    bas: [
      {
        x: 140,
        y: 505,
        nom: ["Volume", "Volume"],
        quoi: ["Et hauteur, temps", "And pitch, time"],
      },
      {
        x: 400,
        y: 395,
        nom: ["Les pages", "Pages"],
        quoi: ["Huit pages de réglages", "Eight pages of settings"],
      },
      {
        x: 893,
        y: 490,
        nom: ["Gain et Pan", "Gain and Pan"],
        quoi: ["Les réglages du son", "The sound settings"],
      },
      {
        x: 1595,
        y: 548,
        nom: ["Warp", "Warp"],
        quoi: ["Cale le son sur le tempo", "Locks the sound to the tempo"],
      },
    ],
  },
  "one-shot": {
    haut: [
      {
        x: 1000,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Quinze réglages tout faits", "Fifteen ready settings"],
      },
      {
        x: 420,
        y: 280,
        nom: ["L'onde", "The wave"],
        quoi: ["Ce que tu entends", "What you hear"],
      },
      {
        x: 1160,
        y: 230,
        nom: ["L'effet", "The effect"],
        quoi: ["Clique pour écouter", "Click to listen"],
      },
      {
        x: 1625,
        y: 186,
        nom: ["Volume", "Volume"],
        quoi: ["Volume et panoramique", "Level and pan"],
      },
    ],
    bas: [
      {
        x: 151,
        y: 583,
        nom: ["Start et Length", "Start and Length"],
        quoi: ["Le morceau joué", "The part played"],
      },
      {
        x: 515,
        y: 583,
        nom: ["Decay", "Decay"],
        quoi: ["La longueur du son", "How long it rings"],
      },
      {
        x: 1000,
        y: 583,
        nom: ["Amount", "Amount"],
        quoi: ["La force de l'effet", "Effect strength"],
      },
      {
        x: 1398,
        y: 578,
        nom: ["Filtre", "Filter"],
        quoi: ["Coupe les aigus ou les graves", "Cuts highs or lows"],
      },
    ],
  },
  cargo: {
    haut: [
      {
        x: 230,
        y: 160,
        nom: ["Macros", "Macros"],
        quoi: ["Des potards pour le kit", "Knobs for the kit"],
      },
      {
        x: 600,
        y: 24,
        nom: ["Kits", "Kits"],
        quoi: ["Change tout le kit", "Swaps the whole kit"],
      },
      {
        x: 1030,
        y: 130,
        nom: ["Pads", "Pads"],
        quoi: ["Un son par pad", "One sound per pad"],
      },
    ],
    bas: [
      {
        x: 110,
        y: 560,
        nom: ["Macros", "Macros"],
        quoi: ["Plus ou moins avec + et -", "Add or remove with + and -"],
      },
      {
        x: 458,
        y: 600,
        nom: ["Pages", "Pages"],
        quoi: ["Les 64 pads, de C1 à C5", "The 64 pads, C1 to C5"],
      },
      {
        x: 575,
        y: 620,
        nom: ["Pad choisi", "Picked pad"],
        quoi: ["Son nom est en jaune", "Its name is in yellow"],
      },
    ],
  },
  "drum-box": {
    haut: [
      {
        x: 105,
        y: 90,
        nom: ["La piste", "The track"],
        quoi: ["Celle qu’on règle", "The one being edited"],
      },
      {
        x: 700,
        y: 24,
        nom: ["Presets", "Presets"],
        quoi: ["Son et pattern", "Sounds and pattern"],
      },
      {
        x: 1345,
        y: 24,
        nom: ["Seq et Clip", "Seq and Clip"],
        quoi: ["Le séquenceur et son clip", "The sequencer and its clip"],
      },
      {
        x: 2000,
        y: 28,
        nom: ["Les pages", "Pages"],
        quoi: ["Source, Synth, Filter...", "Source, Synth, Filter..."],
      },
    ],
    bas: [
      {
        x: 60,
        y: 405,
        nom: ["Lecture", "Play"],
        quoi: ["Lecture et enregistrement", "Play and record"],
      },
      {
        x: 460,
        y: 455,
        nom: ["Seize pistes", "Sixteen tracks"],
        quoi: ["Volume, mute, solo", "Level, mute, solo"],
      },
      {
        x: 780,
        y: 565,
        nom: ["Les pas", "Steps"],
        quoi: ["Clique pour poser un coup", "Click to place a hit"],
      },
      {
        x: 1700,
        y: 405,
        nom: ["Swing", "Swing"],
        quoi: ["Et volume, filtre, sidechain", "And level, filter, sidechain"],
      },
    ],
  },
};
