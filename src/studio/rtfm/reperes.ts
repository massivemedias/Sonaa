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
};
