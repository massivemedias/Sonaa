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
];

//ms comment : The family of an address: its own name, or the name of one of its effects
export const familleDe = (slug: string): Famille | undefined =>
  FAMILLES.find(
    (f) => f.slug === slug || f.effets.some((e) => e.slug === slug),
  );
