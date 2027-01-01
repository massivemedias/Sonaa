/* LE MODE D'EMPLOI DES EFFETS (Mika, 31 decembre 2026 : « une explication style
 * manuel, ca doit etre complet »). Fichier ECRIT PAR /mnt/project-files/studio/rtfm/manuel.py
 * a partir des textes d'aide et des traductions de l'app : ne pas le retoucher a la main. */

//ms comment : A text in French then in English
export type Deux = readonly [string, string];

//ms comment : One setting of an effect
export interface Reglage {
  //ms comment : Its name
  readonly nom: Deux;
  //ms comment : What it does
  readonly quoi: Deux;
  //ms comment : When to use it
  readonly usage?: Deux;
  //ms comment : What each of its choices changes
  readonly choix?: readonly { readonly nom: string; readonly quoi: Deux }[];
}

//ms comment : The manual of one effect
export interface Manuel {
  //ms comment : First steps, in order
  readonly debut: readonly Deux[];
  //ms comment : Every setting, by part of the screen
  readonly groupes: readonly {
    readonly titre: Deux;
    readonly reglages: readonly Reglage[];
  }[];
  //ms comment : Ready-made uses: name then settings
  readonly recettes: readonly (readonly [Deux, Deux])[];
}

//ms comment : The manual of every effect, by its address
export const MANUELS: Readonly<Record<string, Manuel>> = {
  reverb: {
    debut: [
      [
        "Choisis un espace par son nom (Room, Plate, Hall...), c'est lui qui fait l'essentiel.",
        "Pick a space by name (Room, Plate, Hall...), it does most of the work.",
      ],
      [
        "Règle Decay (la durée) puis Size (la taille du lieu).",
        "Set Decay (the length), then Size (how big the place is).",
      ],
      [
        "Baisse Mix jusqu'à ne plus l'entendre, puis remonte un peu.",
        "Lower Mix until you stop hearing it, then bring it back a little.",
      ],
      [
        "La réverbe brouille le bas : monte Low Cut.",
        "Reverb muddies the low end: raise Low Cut.",
      ],
    ],
    groupes: [
      {
        titre: ["Le lieu", "The place"],
        reglages: [
          {
            nom: ["Space", "Space"],
            quoi: [
              "Le lieu où sonne la réverbe.",
              "The place where the reverb rings.",
            ],
            choix: [
              {
                nom: "Room",
                quoi: [
                  "une pièce, courte et proche.",
                  "a room, short and close.",
                ],
              },
              {
                nom: "Chamber",
                quoi: [
                  "une chambre d'écho, dense et chaude.",
                  "an echo chamber, dense and warm.",
                ],
              },
              {
                nom: "Plate",
                quoi: [
                  "une plaque de métal, brillante. Pour une caisse.",
                  "a metal plate, bright. For a snare.",
                ],
              },
              {
                nom: "Hall",
                quoi: [
                  "une grande salle, large et douce.",
                  "a large hall, wide and soft.",
                ],
              },
              {
                nom: "Cathedral",
                quoi: [
                  "immense, elle dure longtemps.",
                  "huge, it lasts a long time.",
                ],
              },
              {
                nom: "Cloud",
                quoi: [
                  "aucun mur, seulement une nappe.",
                  "no walls, only a pad.",
                ],
              },
              {
                nom: "Spring",
                quoi: [
                  "un ressort, il claque et rebondit.",
                  "a spring, it snaps and bounces.",
                ],
              },
              {
                nom: "Reverse",
                quoi: [
                  "la queue arrive à l'envers, elle aspire.",
                  "the tail comes in backwards, it sucks you in.",
                ],
              },
              {
                nom: "Convolution",
                quoi: [
                  "la convolution : un vrai lieu, parmi douze ou dans ton fichier.",
                  "convolution: a real place, one of twelve or your own file.",
                ],
              },
            ],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Le temps que met la réverbe à disparaître.",
              "How long the reverb takes to fade away.",
            ],
            usage: [
              "Sous 1 seconde pour une batterie, au-dessus de 4 pour une nappe.",
              "Under 1 second for drums, over 4 for a pad.",
            ],
          },
          {
            nom: ["Decay Sync", "Decay Sync"],
            quoi: [
              "La durée de la queue, en mesures : elle s'éteint pile à temps.",
              "The length of the tail, in bars: it ends right on time.",
            ],
          },
          {
            nom: ["Size", "Size"],
            quoi: [
              "La taille du lieu, de la boîte à la cathédrale.",
              "The size of the place, from a box to a cathedral.",
            ],
          },
          {
            nom: ["Era", "Era"],
            quoi: [
              "Le grain de la machine, donc la couleur de la queue.",
              "The grain of the machine, so the colour of the tail.",
            ],
            choix: [
              {
                nom: "Now",
                quoi: ["propre et précise.", "clean and precise."],
              },
              {
                nom: "80s",
                quoi: ["brillante, elle ondule.", "bright, it ripples."],
              },
              {
                nom: "70s",
                quoi: ["sombre et granuleuse.", "dark and grainy."],
              },
            ],
          },
          {
            nom: ["Qualité", "Quality"],
            quoi: [
              "La finesse de la queue, de Room à Cloud. HD : deux fois plus d'échos, plus lisse et plus vivante.",
              "How fine the tail is, from Room to Cloud. HD: twice as many echoes, smoother and more alive.",
            ],
            usage: [
              "HD par défaut. Classic : le son de tes anciens projets.",
              "HD by default. Classic: the sound of your older projects.",
            ],
            choix: [
              {
                nom: "Classic",
                quoi: [
                  "le moteur d'avant, il garde le son de tes projets.",
                  "the engine from before, it keeps the sound of your projects.",
                ],
              },
              {
                nom: "HD",
                quoi: [
                  "seize lignes au lieu de huit, des aigus intacts.",
                  "sixteen lines instead of eight, highs left intact.",
                ],
              },
            ],
          },
          {
            nom: ["Lieu (Convolution)", "Place (Convolution)"],
            quoi: [
              "Le lieu que joue la convolution : douze sont livrés, ou ton fichier.",
              "The place the convolution plays: twelve are included, or your file.",
            ],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "La réverbe reste suspendue, sans fin. Une nappe avec une seule note.",
              "The reverb hangs there, forever. A pad from a single note.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "La part de réverbe dans le son.",
              "How much reverb in the sound.",
            ],
          },
        ],
      },
      {
        titre: ["L'arrivée et la queue", "Onset and tail"],
        reglages: [
          {
            nom: ["Pre-delay", "Pre-delay"],
            quoi: [
              "Le petit silence avant la réverbe. Il garde l'attaque nette et donne la taille du lieu.",
              "The small silence before the reverb. It keeps the attack clear and gives the size of the place.",
            ],
            usage: [
              "20 à 40 ms : la frappe reste devant.",
              "20 to 40 ms: the hit stays in front.",
            ],
          },
          {
            nom: ["Pre sync", "Pre sync"],
            quoi: [
              "Le silence avant la réverbe, calé sur le tempo.",
              "The silence before the reverb, in time with the tempo.",
            ],
          },
          {
            nom: ["Early", "Early"],
            quoi: [
              "Les tout premiers échos des murs, ceux qui font sentir la pièce.",
              "The very first echoes off the walls, the ones that make you feel the room.",
            ],
          },
          {
            nom: ["Diffusion", "Diffusion"],
            quoi: [
              "Peu : on entend chaque rebond. Beaucoup : un nuage lisse.",
              "Low: you hear each bounce. High: a smooth cloud.",
            ],
          },
          {
            nom: ["Bloom", "Bloom"],
            quoi: [
              "La réverbe gonfle après le son au lieu de partir tout de suite.",
              "The reverb swells after the sound instead of starting right away.",
            ],
          },
          {
            nom: ["Bass mult", "Bass mult"],
            quoi: [
              "Les graves durent plus ou moins longtemps que le reste.",
              "The lows last more or less time than the rest.",
            ],
          },
          {
            nom: ["Crossover", "Crossover"],
            quoi: [
              "Sous cette fréquence, Bass mult agit.",
              "Below this frequency, Bass mult acts.",
            ],
          },
          {
            nom: ["Mod depth", "Mod depth"],
            quoi: [
              "La queue bouge un peu, comme un chorus : plus large, moins métallique.",
              "The tail moves a little, like a chorus: wider, less metallic.",
            ],
          },
          {
            nom: ["Mod rate", "Mod rate"],
            quoi: [
              "La vitesse de ce mouvement.",
              "The speed of that movement.",
            ],
          },
        ],
      },
      {
        titre: ["La couleur", "Tone"],
        reglages: [
          {
            nom: ["Low cut", "Low cut"],
            quoi: [
              "Enlève les graves de la réverbe : le kick et la basse restent nets.",
              "Removes the lows from the reverb: kick and bass stay clean.",
            ],
            usage: [
              "150 à 300 Hz, presque toujours.",
              "150 to 300 Hz, almost always.",
            ],
          },
          {
            nom: ["High cut", "High cut"],
            quoi: [
              "Enlève les aigus de la réverbe : elle passe derrière le son.",
              "Removes the highs from the reverb: it sits behind the sound.",
            ],
          },
          {
            nom: ["High damp", "High damp"],
            quoi: [
              "Les aigus de la queue s'éteignent plus tôt : la pièce a des murs doux.",
              "The highs of the tail fade sooner: the room has soft walls.",
            ],
          },
          {
            nom: ["Tilt", "Tilt"],
            quoi: [
              "À gauche, une queue sombre. À droite, une queue claire.",
              "Left, a dark tail. Right, a bright tail.",
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: [
              "La zone de la queue que Gain monte ou creuse.",
              "The part of the tail that Gain raises or dips.",
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Monte ou creuse cette zone, dans la queue seulement.",
              "Raises or dips that area, in the tail only.",
            ],
          },
        ],
      },
      {
        titre: ["La texture", "Texture"],
        reglages: [
          {
            nom: ["Shimmer", "Shimmer"],
            quoi: [
              "Ajoute à la réverbe des notes une octave plus haut, qui s'envolent.",
              "Adds notes one octave higher to the reverb, taking off.",
            ],
          },
          {
            nom: ["Hauteur du Shimmer", "Shimmer pitch"],
            quoi: [
              "De combien de demi-tons les notes s'envolent.",
              "How many semitones the notes fly up.",
            ],
            choix: [
              {
                nom: "+12",
                quoi: [
                  "une octave plus haut, le classique.",
                  "one octave up, the classic.",
                ],
              },
              {
                nom: "+7",
                quoi: ["une quinte, plus sombre.", "a fifth, darker."],
              },
              {
                nom: "+19",
                quoi: ["une octave et une quinte.", "an octave and a fifth."],
              },
              {
                nom: "+24",
                quoi: ["deux octaves, du verre.", "two octaves, glass."],
              },
              {
                nom: "-12",
                quoi: [
                  "une octave plus bas, menaçant.",
                  "one octave down, menacing.",
                ],
              },
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Sature la queue à chaque tour : épaisse et sale, comme dans un warehouse.",
              "Saturates the tail on each round: thick and dirty, like in a warehouse.",
            ],
          },
          {
            nom: ["Type de Drive", "Drive type"],
            quoi: [
              "Le grain de cette saturation.",
              "The grain of that saturation.",
            ],
            choix: [
              {
                nom: "Tape",
                quoi: ["une bande, ronde.", "tape, round."],
              },
              {
                nom: "Tube",
                quoi: ["une lampe, plus riche.", "a tube, richer."],
              },
            ],
          },
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Coupe la queue d'un coup, le son des années 80.",
              "Cuts the tail at once, the sound of the 80s.",
            ],
            usage: [
              "Sur une caisse, en Hard : 150 à 300 ms.",
              "On a snare, in Hard: 150 to 300 ms.",
            ],
          },
          {
            nom: ["Type de Gate", "Gate type"],
            quoi: [
              "La façon dont Gate coupe la queue.",
              "How Gate cuts the tail.",
            ],
            choix: [
              {
                nom: "Soft",
                quoi: [
                  "attend la fin du son, puis ferme en douceur.",
                  "waits for the end of the sound, then closes gently.",
                ],
              },
              {
                nom: "Hard",
                quoi: [
                  "compte depuis le coup et coupe net. Pour une caisse.",
                  "counts from the hit and cuts clean. For a snare.",
                ],
              },
            ],
          },
          {
            nom: ["Black hole", "Black hole"],
            quoi: [
              "La queue grossit au lieu de mourir, jusqu'à tout avaler.",
              "The tail grows instead of dying, until it swallows everything.",
            ],
          },
          {
            nom: ["Duck", "Duck"],
            quoi: [
              "La réverbe s'efface pendant que le son joue, et remonte dans les silences.",
              "The reverb steps back while the sound plays, and comes up in the gaps.",
            ],
            usage: [
              "Une longue réverbe sur un lead, sans le noyer.",
              "A long reverb on a lead, without drowning it.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met la réverbe à remonter après un Duck. Court, elle revient entre deux coups ; long, elle reste discrète.",
              "How long the reverb takes to come back after ducking. Short, it returns between hits; long, it stays back.",
            ],
          },
          {
            nom: ["Piste écoutée", "Listened track"],
            quoi: [
              "La piste qui efface la réverbe quand elle joue. Au départ, c'est le son de cette piste.",
              "The track that pushes the reverb down when it plays. By default, it is the sound of this track.",
            ],
          },
        ],
      },
      {
        titre: ["Entrée et sortie", "In and out"],
        reglages: [
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau qui entre dans l'effet.",
              "The level going into the effect.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: [
              "La largeur du son, du centre jusqu'aux deux côtés.",
              "The width of the sound, from the center to both sides.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
          {
            nom: ["Wet only", "Wet only"],
            quoi: [
              "Seulement la réverbe, sans le son direct. Pour une piste de retour.",
              "Only the reverb, without the direct sound. For a return track.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Voix ou lead devant", "Vocal or lead up front"],
        [
          "Plate ou Hall, Decay 2 s, Pre-delay 40 ms, Low cut 200 Hz, Duck 40 %.",
          "Plate or Hall, Decay 2 s, Pre-delay 40 ms, Low cut 200 Hz, Duck 40 %.",
        ],
      ],
      [
        ["Caisse claire des années 80", "Eighties snare"],
        [
          "Preset Gated 80s, ou Gate 200 ms en Hard.",
          "Preset Gated 80s, or Gate 200 ms on Hard.",
        ],
      ],
      [
        ["Réverbe sur un retour", "Reverb on a return track"],
        [
          "Allume Wet only, puis dose avec le Send de chaque piste.",
          "Turn on Wet only, then set the amount with each track’s Send.",
        ],
      ],
    ],
  },
  delay: {
    debut: [
      [
        "Laisse Sync allumé : les échos tombent sur le tempo.",
        "Keep Sync on: the echoes land on the tempo.",
      ],
      [
        "Choisis le temps à gauche et à droite (1/8 D pour le rebond pointé).",
        "Pick the left and right times (1/8 D for the dotted bounce).",
      ],
      [
        "Feedback dit combien de fois ça se répète.",
        "Feedback says how many times it repeats.",
      ],
      [
        "Tire les deux points du filtre pour assombrir les échos, puis règle Mix.",
        "Drag the two filter points to darken the echoes, then set Mix.",
      ],
    ],
    groupes: [
      {
        titre: ["Le temps", "Time"],
        reglages: [
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Allumé : les échos tombent sur le tempo. Éteint : en millisecondes.",
              "On: the echoes land on the tempo. Off: in milliseconds.",
            ],
          },
          {
            nom: ["Gauche, Droite", "Left, Right"],
            quoi: [
              "L'écart entre deux échos de ce côté, calé sur le tempo.",
              "The gap between two echoes on this side, in time with the tempo.",
            ],
            usage: [
              "1/8 D : le rebond pointé de la dub et de la techno.",
              "1/8 D: the dotted bounce of dub and techno.",
            ],
          },
          {
            nom: ["En millisecondes", "In milliseconds"],
            quoi: [
              "Sync éteint, chaque côté se règle en millisecondes, jusqu'à 4 secondes.",
              "With Sync off, each side is set in milliseconds, up to 4 seconds.",
            ],
          },
          {
            nom: ["Lier L-R", "Link L-R"],
            quoi: [
              "Les deux côtés gardent le même temps.",
              "Both sides keep the same time.",
            ],
          },
          {
            nom: ["Décalage R", "R offset"],
            quoi: [
              "Décale un peu le côté droit : plus large.",
              "Shifts the right side a little: wider.",
            ],
          },
          {
            nom: ["Trajet", "Route"],
            quoi: [
              "Par où passent les échos entre la gauche et la droite.",
              "Where the echoes travel between left and right.",
            ],
            choix: [
              {
                nom: "Stereo",
                quoi: [
                  "chaque côté répète le sien.",
                  "each side repeats its own.",
                ],
              },
              {
                nom: "Ping-Pong",
                quoi: [
                  "un écho à gauche, le suivant à droite.",
                  "one echo left, the next one right.",
                ],
              },
              {
                nom: "Cross",
                quoi: [
                  "chaque côté nourrit l'autre, ça se mélange.",
                  "each side feeds the other, it blends.",
                ],
              },
              {
                nom: "Heads",
                quoi: [
                  "trois têtes de lecture, un rythme en une seule note.",
                  "three playback heads, a rhythm from a single note.",
                ],
              },
            ],
          },
          {
            nom: ["Têtes 1, 2, 3", "Heads 1, 2, 3"],
            quoi: [
              "Une tête de lecture de l'écho à bande : chacune donne son rythme.",
              "A playback head of the tape echo: each one gives its own rhythm.",
            ],
          },
        ],
      },
      {
        titre: ["La machine", "The machine"],
        reglages: [
          {
            nom: ["Moteur", "Engine"],
            quoi: [
              "Le modèle d'écho : bande, analogique ou numérique.",
              "The echo model: tape, analog or digital.",
            ],
            choix: [
              {
                nom: "Digital",
                quoi: [
                  "net, chaque écho est une copie.",
                  "clean, each echo is a copy.",
                ],
              },
              {
                nom: "Tape",
                quoi: [
                  "chaud, il s'assombrit doucement.",
                  "warm, it darkens slowly.",
                ],
              },
              {
                nom: "Old Tape",
                quoi: [
                  "usé, il flotte et sature.",
                  "worn, it floats and saturates.",
                ],
              },
              {
                nom: "BBD",
                quoi: [
                  "sombre et rond, il se cache derrière le son.",
                  "dark and round, it hides behind the sound.",
                ],
              },
              {
                nom: "Lo-Fi",
                quoi: [
                  "un vieux sampler, il s'effrite.",
                  "an old sampler, it crumbles.",
                ],
              },
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Combien de fois l'écho revient. Au-dessus de 100 %, il gonfle tout seul.",
              "How many times the echo comes back. Above 100%, it swells on its own.",
            ],
            usage: [
              "Pousse-le une seconde sur la dernière note, puis redescends : la transition est faite.",
              "Push it for a second on the last note, then bring it back: transition done.",
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Sature les échos à chaque tour : plus épais, plus sales.",
              "Saturates the echoes on each round: thicker, dirtier.",
            ],
          },
          {
            nom: ["Wow", "Wow"],
            quoi: [
              "La bande tourne mal : les échos montent et descendent lentement.",
              "The tape runs badly: the echoes rise and fall slowly.",
            ],
          },
          {
            nom: ["Flutter", "Flutter"],
            quoi: [
              "Un tremblement rapide de la bande, nerveux.",
              "A fast tremble of the tape, nervous.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "Chaque tour monte ou descend encore d'autant : un escalier.",
              "Each round goes up or down by that much again: a staircase.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: [
              "Les échos sont joués à l'envers.",
              "The echoes are played backwards.",
            ],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "Garde ce qui tourne en ce moment, sans fin. Rien de neuf n'entre.",
              "Keeps what is turning right now, forever. Nothing new gets in.",
            ],
          },
        ],
      },
      {
        titre: ["L'espace autour", "The space around"],
        reglages: [
          {
            nom: ["Low cut", "Low cut"],
            quoi: [
              "Les échos perdent leurs graves : la basse et le kick restent nets.",
              "The echoes lose their lows: bass and kick stay clean.",
            ],
          },
          {
            nom: ["High cut", "High cut"],
            quoi: [
              "Chaque écho est plus sombre que le précédent : il recule dans le mix.",
              "Each echo is darker than the last: it moves back in the mix.",
            ],
          },
          {
            nom: ["Reverb", "Reverb"],
            quoi: [
              "Met les échos dans une pièce, jamais le son direct.",
              "Puts the echoes in a room, never the direct sound.",
            ],
            usage: [
              "La réverbe des vieux échos à bande : 30 à 40 % suffisent pour du dub.",
              "The reverb of old tape echoes: 30 to 40% is enough for dub.",
            ],
          },
          {
            nom: ["Diffuse", "Diffuse"],
            quoi: [
              "Étale chaque écho : les répétitions se fondent en nuage.",
              "Smears each echo: the repeats melt into a cloud.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: [
              "La largeur des échos, du centre jusqu'aux deux côtés.",
              "How wide the echoes are, from the centre to both sides.",
            ],
          },
          {
            nom: ["Chorus", "Chorus"],
            quoi: [
              "Les échos flottent, comme doublés : plus larges, plus doux.",
              "The echoes float, as if doubled: wider, softer.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "La vitesse du flottement et du balancement des échos.",
              "How fast the echoes float and swing.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "Les échos voyagent de gauche à droite. Le son direct ne bouge pas.",
              "The echoes travel from left to right. The direct sound stays put.",
            ],
            usage: [
              "Rate lent, sur une voix ou un coup de caisse : ça tourne autour de la tête.",
              "Slow Rate, on a voice or a snare hit: it circles your head.",
            ],
          },
          {
            nom: ["Duck", "Duck"],
            quoi: [
              "Les échos s'effacent pendant que le son joue, et sortent dans les silences.",
              "The echoes step back while the sound plays, and come out in the gaps.",
            ],
            usage: [
              "Le mix reste lisible, même avec beaucoup d'écho.",
              "The mix stays readable, even with a lot of echo.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que mettent les échos à ressortir après un Duck.",
              "How long the echoes take to come back after ducking.",
            ],
          },
        ],
      },
      {
        titre: ["Entrée et sortie", "In and out"],
        reglages: [
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "La part des échos dans ce que tu entends.",
              "How much echo you hear.",
            ],
          },
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau qui entre dans l'effet.",
              "The level going into the effect.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
          {
            nom: ["Wet only", "Wet only"],
            quoi: [
              "Seulement les échos, sans le son direct. Pour une piste de retour.",
              "Only the echoes, without the direct sound. For a return track.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Rebond dub", "Dub bounce"],
        [
          "Tape, 1/8 D des deux côtés, Feedback 55 %, High cut 3 kHz, Reverb 35 %.",
          "Tape, 1/8 D on both sides, Feedback 55 %, High cut 3 kHz, Reverb 35 %.",
        ],
      ],
      [
        ["Transition", "Transition"],
        [
          "Sur la dernière note, monte Feedback au-dessus de 100 % une seconde, puis redescends.",
          "On the last note, push Feedback above 100 % for a second, then pull it back.",
        ],
      ],
      [
        ["Doubler une voix", "Doubling a voice"],
        [
          "Sync éteint, 12 ms à gauche et 19 ms à droite, Feedback 0.",
          "Sync off, 12 ms left and 19 ms right, Feedback 0.",
        ],
      ],
    ],
  },
  chorus: {
    debut: [
      [
        "Choisis la machine avec Mode : Classic pour un synthé, Ensemble pour des cordes.",
        "Pick the machine with Mode: Classic for a synth, Ensemble for strings.",
      ],
      [
        "Règle Rate (la vitesse) et Amount (la profondeur).",
        "Set Rate (speed) and Amount (depth).",
      ],
      ["Sur un son grave, monte Low Cut.", "On a low sound, raise Low Cut."],
      ["Dose avec Mix, 50 % au départ.", "Blend with Mix, 50 % to start."],
    ],
    groupes: [
      {
        titre: ["La machine et le mouvement", "Machine and movement"],
        reglages: [
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "La machine : combien de copies, et comment elles bougent. Vibrato et Rotary font entendre la copie seule et mettent Mix à 100 %.",
              "The machine: how many copies, and how they move. Vibrato and Rotary play the copy alone and set Mix to 100 %.",
            ],
            choix: [
              {
                nom: "Classic",
                quoi: [
                  "une copie de chaque côté, le chorus des synthés.",
                  "one copy on each side, the synth chorus.",
                ],
              },
              {
                nom: "Ensemble",
                quoi: [
                  "trois copies par côté et un petit tremblement, l'orgue à cordes.",
                  "three copies per side and a small tremble, the string machine.",
                ],
              },
              {
                nom: "Mirror",
                quoi: [
                  "les deux côtés se croisent à l'envers : large, presque sans mouvement.",
                  "both sides cross over, inverted: wide, almost without movement.",
                ],
              },
              {
                nom: "Cloud",
                quoi: [
                  "six copies par côté qui errent chacune à sa vitesse.",
                  "six copies per side, each wandering at its own speed.",
                ],
              },
              {
                nom: "Vibrato",
                quoi: [
                  "la copie seule : la note monte et descend.",
                  "the copy alone: the note goes up and down.",
                ],
              },
              {
                nom: "Rotary",
                quoi: [
                  "un haut-parleur qui tourne, celui des orgues. Il met du temps à accélérer.",
                  "a spinning speaker, the one for organs. It takes time to speed up.",
                ],
              },
            ],
          },
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Cale la vitesse sur le tempo : le mouvement tombe toujours au même endroit de la mesure.",
              "Locks the speed to the tempo: the movement always lands at the same place in the bar.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "La vitesse du va-et-vient. Lent, le son respire. Rapide, il tremble.",
              "The speed of the back and forth. Slow, the sound breathes. Fast, it trembles.",
            ],
            usage: [
              "Entre 0,3 et 0,8 Hz, le chorus des synthés des années 80.",
              "Between 0.3 and 0.8 Hz, the chorus of 80s synths.",
            ],
          },
          {
            nom: ["Beat", "Beat"],
            quoi: [
              "La durée d'un aller-retour, en notes. Calé sur la Session, et sur son swing.",
              "The length of one back and forth, in notes. Locked to the Session, and to its swing.",
            ],
          },
          {
            nom: ["Amount", "Amount"],
            quoi: [
              "De combien le retard bouge, donc la note. À 0 %, les copies ne bougent plus. Plus c'est rapide, moins il en faut.",
              "How far the delay moves, and so the note. At 0 %, the copies stand still. The faster it goes, the less you need.",
            ],
          },
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "L'écart entre le son et ses copies. Court : le son se creuse, comme dans un tube. Long : on entend plusieurs voix.",
              "The gap between the sound and its copies. Short: the sound goes hollow, as in a tube. Long: you hear several voices.",
            ],
            usage: [
              "5 à 9 ms pour un synthé, 15 à 20 ms pour doubler une voix.",
              "5 to 9 ms for a synth, 15 to 20 ms to double a vocal.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Renvoie les copies dans l'entrée : le son se met à chanter une note. À gauche du centre, la même chose à l'envers, plus creuse.",
              "Sends the copies back to the input: the sound starts to sing a note. Left of centre, the same thing inverted, more hollow.",
            ],
          },
          {
            nom: ["Shape", "Shape"],
            quoi: [
              "La forme du va-et-vient, celle que suivent toutes les copies.",
              "The shape of the back and forth, the one all the copies follow.",
            ],
            choix: [
              {
                nom: "Sine",
                quoi: ["une vague ronde.", "a round wave."],
              },
              {
                nom: "Triangle",
                quoi: [
                  "un aller-retour régulier : la note reste décalée de la même quantité.",
                  "an even back and forth: the note stays detuned by the same amount.",
                ],
              },
              {
                nom: "Drift",
                quoi: [
                  "au hasard, comme une bande fatiguée.",
                  "at random, like a tired tape.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["La largeur et la couleur", "Width and tone"],
        reglages: [
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Le décalage entre la gauche et la droite. À 0°, les deux bougent ensemble. À 180°, l'une monte quand l'autre descend : le plus large.",
              "The offset between left and right. At 0°, both move together. At 180°, one goes up as the other goes down: the widest.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: [
              "La place des copies entre les deux enceintes. À 0 %, elles sont au milieu. Le son d'origine, lui, ne bouge pas.",
              "Where the copies sit between the two speakers. At 0 %, they are in the middle. The original sound does not move.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "Sous cette fréquence, aucun chorus : les graves restent nets, au milieu et à leur volume.",
              "Below this frequency, no chorus: the lows stay tight, centred and at their level.",
            ],
            usage: [
              "Sur une basse, 120 à 200 Hz : le haut s'ouvre, le bas tient la piste.",
              "On a bass, 120 to 200 Hz: the top opens up, the bottom holds the floor.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Assombrit les copies seulement, comme les vieilles puces à retard. Le son d'origine garde ses aigus.",
              "Darkens the copies only, like old delay chips. The original sound keeps its highs.",
            ],
          },
          {
            nom: ["Warm", "Warm"],
            quoi: [
              "Fait saturer les copies en douceur : elles s'épaississent et se fondent dans le son.",
              "Gently saturates the copies: they get thicker and blend into the sound.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et ses copies. À 100 %, les copies seules.",
              "The blend between the original sound and its copies. At 100 %, the copies alone.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
          {
            nom: ["Les rubans", "The ribbons"],
            quoi: [
              "Chaque ruban est une copie : sa hauteur est son retard, son épaisseur son volume. Tire de côté pour la vitesse, de haut en bas pour Amount.",
              "Each ribbon is a copy: its height is its delay, its thickness its volume. Drag sideways for the speed, up and down for Amount.",
            ],
            usage: [
              "Le chiffre en haut à droite dit de combien la note bouge. Au-delà de 30 centièmes, on entend le désaccord.",
              "The number at the top right says how far the note moves. Past 30 cents, you hear the detuning.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Nappe large", "Wide pad"],
        [
          "Ensemble, Rate 0,4 Hz, Amount 60 %, Phase 180°, Low Cut 150 Hz.",
          "Ensemble, Rate 0.4 Hz, Amount 60 %, Phase 180°, Low Cut 150 Hz.",
        ],
      ],
      [
        ["Vibrato", "Vibrato"],
        [
          "Mode Vibrato, Rate 5 Hz, Amount 25 %.",
          "Vibrato mode, Rate 5 Hz, Amount 25 %.",
        ],
      ],
    ],
  },
  phaser: {
    debut: [
      [
        "Choisis Mode : Phaser (rond), Flanger (le jet), Rise ou Fall (sans fin).",
        "Pick a Mode: Phaser (round), Flanger (the jet), Rise or Fall (endless).",
      ],
      [
        "Place Center là où ton son a de la matière.",
        "Put Center where your sound has body.",
      ],
      ["Règle Rate, ou allume Sync.", "Set Rate, or turn on Sync."],
      [
        "Feedback pour le caractère, Mix à 50 % pour les creux les plus profonds.",
        "Feedback for character, Mix at 50 % for the deepest notches.",
      ],
    ],
    groupes: [
      {
        titre: ["Les creux et le mouvement", "Notches and movement"],
        reglages: [
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "D'où viennent les creux. Un phaser en a quelques-uns, un flanger en a partout, Rise et Fall ne redescendent jamais.",
              "Where the notches come from. A phaser has a few, a flanger has them everywhere, Rise and Fall never turn back.",
            ],
            choix: [
              {
                nom: "Phaser",
                quoi: [
                  "quelques creux qui vont et viennent, ronds.",
                  "a few round notches that come and go.",
                ],
              },
              {
                nom: "Flanger",
                quoi: [
                  "une copie en retard : des creux réguliers, le son du jet.",
                  "a delayed copy: evenly spaced notches, the jet sound.",
                ],
              },
              {
                nom: "Rise",
                quoi: [
                  "les creux montent sans jamais redescendre.",
                  "the notches rise and never come back down.",
                ],
              },
              {
                nom: "Fall",
                quoi: [
                  "ils descendent sans jamais remonter.",
                  "they fall and never climb back.",
                ],
              },
            ],
          },
          {
            nom: ["Stages", "Stages"],
            quoi: [
              "Combien de creux : un pour deux étages. Peu : rond et chaud. Beaucoup : précis, presque une voix.",
              "How many notches: one for every two stages. Few: round and warm. Many: precise, almost a voice.",
            ],
            usage: [
              "4 pour une basse ou un clavier, 12 et plus pour des nappes et du bruit.",
              "4 for a bass or keys, 12 and up for pads and noise.",
            ],
          },
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Cale le mouvement sur le tempo : il tombe toujours au même endroit de la mesure.",
              "Locks the movement to the tempo: it always lands at the same place in the bar.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "La vitesse du va-et-vient. Dans Rise et Fall, celle de la montée ou de la descente.",
              "The speed of the back and forth. In Rise and Fall, the speed of the climb or the descent.",
            ],
            usage: [
              "Sous 0,2 Hz, on sent que ça bouge sans l'entendre tourner.",
              "Below 0.2 Hz, you feel it move without hearing it cycle.",
            ],
          },
          {
            nom: ["Beat", "Beat"],
            quoi: [
              "La durée d'un aller-retour, en notes. Calé sur la Session, et sur son swing.",
              "The length of one back and forth, in notes. Locked to the Session, and to its swing.",
            ],
            usage: [
              "4 ou 8 mesures : un mouvement qui porte tout un passage.",
              "4 or 8 bars: a movement that carries a whole section.",
            ],
          },
          {
            nom: ["Amount", "Amount"],
            quoi: [
              "Jusqu'où les creux voyagent. À 0 %, ils restent sur Center. Rise et Fall font toujours le chemin entier.",
              "How far the notches travel. At 0 %, they stay on Center. Rise and Fall always go the whole way.",
            ],
          },
          {
            nom: ["Center", "Center"],
            quoi: [
              "Le milieu du voyage. Bas, il creuse le corps du son. Haut, il ne touche que son air.",
              "The middle of the journey. Low, it carves the body of the sound. High, it only touches its air.",
            ],
            usage: [
              "500 à 900 Hz pour une basse, 2 à 5 kHz pour des charlestons.",
              "500 to 900 Hz for a bass, 2 to 5 kHz for hi-hats.",
            ],
          },
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "Le retard de la copie du flanger. Très court : métallique et haut. Plus long : des creux serrés, un tube.",
              "The delay of the flanger copy. Very short: metallic and high. Longer: tight notches, a tube.",
            ],
          },
          {
            nom: ["Thru Zero", "Thru Zero"],
            quoi: [
              "La copie passe devant le son, puis derrière, comme deux bandes qui se rattrapent. Au croisement, tout souffle. Retarde la piste de 5 ms, rattrapés partout.",
              "The copy passes ahead of the sound, then behind it, like two tapes catching up. Where they cross, everything whooshes. Delays the track by 5 ms, made up everywhere.",
            ],
            usage: [
              "Avec Invert, le son disparaît un instant au croisement.",
              "With Invert, the sound vanishes for a moment at the crossing.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Renvoie l'effet dans lui-même : des pointes poussent entre les creux et le son se met à siffler. À gauche du centre, les pointes changent de place.",
              "Feeds the effect back into itself: peaks grow between the notches and the sound starts to whistle. Left of centre, the peaks change places.",
            ],
            usage: [
              "50 à 70 % pour un son de disco sombre, au-delà il prend toute la place.",
              "50 to 70 % for a moody disco sound, beyond that it takes all the room.",
            ],
          },
          {
            nom: ["Spread", "Spread"],
            quoi: [
              "L'écart entre les creux. À 0 %, ils se serrent autour de Center. À 100 %, ils couvrent tout le spectre.",
              "The distance between the notches. At 0 %, they gather around Center. At 100 %, they cover the whole spectrum.",
            ],
          },
          {
            nom: ["Shape", "Shape"],
            quoi: [
              "La forme du voyage des creux.",
              "The shape of the journey of the notches.",
            ],
            choix: [
              {
                nom: "Sine",
                quoi: ["une vague ronde.", "a round wave."],
              },
              {
                nom: "Triangle",
                quoi: [
                  "une montée et une descente égales.",
                  "an even climb and descent.",
                ],
              },
              {
                nom: "Drift",
                quoi: ["au hasard, tout en douceur.", "at random, smoothly."],
              },
              {
                nom: "Steps",
                quoi: [
                  "au hasard, par marches : quatre par tour.",
                  "at random, in steps: four per cycle.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["La largeur et la couleur", "Width and tone"],
        reglages: [
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Le décalage entre la gauche et la droite. À 0°, les creux passent ensemble, bien au milieu. À 180°, ils se croisent.",
              "The offset between left and right. At 0°, the notches pass together, right in the middle. At 180°, they cross.",
            ],
            usage: [
              "0° sur une basse, pour qu'elle reste solide en mono.",
              "0° on a bass, so it stays solid in mono.",
            ],
          },
          {
            nom: ["Env", "Env"],
            quoi: [
              "Le volume du son pousse les creux : vers le haut à droite du centre, vers le bas à gauche.",
              "The level of the sound pushes the notches: up on the right of centre, down on the left.",
            ],
            usage: [
              "Avec Amount à 0 %, chaque note ouvre l'effet, comme une pédale wah.",
              "With Amount at 0 %, every note opens the effect, like a wah pedal.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "Sous cette fréquence, l'effet ne touche à rien : la basse et le kick gardent leur poids.",
              "Below this frequency, the effect touches nothing: bass and kick keep their weight.",
            ],
          },
          {
            nom: ["Warm", "Warm"],
            quoi: [
              "Fait saturer ce qui entre dans l'effet : il a plus de matière à creuser.",
              "Saturates what goes into the effect: it has more to carve.",
            ],
          },
          {
            nom: ["Invert", "Invert"],
            quoi: [
              "Retourne la copie : les creux deviennent des pointes, et les pointes des creux. Le bas du son se vide.",
              "Flips the copy: notches become peaks, and peaks become notches. The low end empties.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son et sa copie. Les creux sont les plus profonds à 50 %. À 100 %, il ne reste que la copie : un vibrato.",
              "The blend between the sound and its copy. The notches are deepest at 50 %. At 100 %, only the copy is left: a vibrato.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
          {
            nom: ["L’écran", "The screen"],
            quoi: [
              "Ce que l'effet enlève et fait ressortir. Les collines : à gauche. Le trait clair : à droite. Tire de côté pour déplacer les creux, vers le haut pour des pointes.",
              "What the effect takes away and brings out. The hills: the left. The pale line: the right. Drag sideways to move the notches, up for peaks.",
            ],
            usage: [
              "Le trait gris du bas montre le chemin des creux, les points où ils en sont.",
              "The grey line at the bottom shows the path of the notches, the dots where they are now.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Basse qui bouge", "Moving bass"],
        [
          "Phaser, 4 étages, Center 700 Hz, Phase 0°, Low Cut 120 Hz.",
          "Phaser, 4 stages, Center 700 Hz, Phase 0°, Low Cut 120 Hz.",
        ],
      ],
      [
        ["Montée sans fin", "Endless riser"],
        [
          "Rise, Sync allumé, 4 mesures, Feedback 60 %.",
          "Rise, Sync on, 4 bars, Feedback 60 %.",
        ],
      ],
    ],
  },
  autopan: {
    debut: [
      [
        "Choisis Mode : Panning (gauche, droite) ou Tremolo (le volume).",
        "Pick a Mode: Panning (left, right) or Tremolo (volume).",
      ],
      [
        "Règle la vitesse : Clock choisit l'unité, puis Rate, Time, Beat ou Sixteenths.",
        "Set the speed: Clock picks the unit, then Rate, Time, Beat or Sixteenths.",
      ],
      ["Choisis la forme avec Wave.", "Pick the shape with Wave."],
      [
        "Amount dit jusqu'où ça va. Commence vers 30 %.",
        "Amount says how far it goes. Start around 30 %.",
      ],
    ],
    groupes: [
      {
        titre: ["Le mouvement", "Movement"],
        reglages: [
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "Panning : le son passe d'un côté à l'autre. Tremolo : son volume monte et descend.",
              "Panning: the sound goes from side to side. Tremolo: its volume goes up and down.",
            ],
            choix: [
              {
                nom: "Panning",
                quoi: [
                  "le son va d'un côté à l'autre.",
                  "the sound goes from side to side.",
                ],
              },
              {
                nom: "Tremolo",
                quoi: [
                  "le volume monte et descend, sur place.",
                  "the volume goes up and down, in place.",
                ],
              },
            ],
          },
          {
            nom: ["Amount", "Amount"],
            quoi: [
              "La force du mouvement. À 0 %, le son ne bouge pas. À 100 %, il va jusqu'au bout.",
              "The strength of the movement. At 0 %, the sound doesn't move. At 100 %, it goes all the way.",
            ],
            usage: [
              "Vers 30 %, on ne remarque pas le mouvement, mais le mix respire.",
              "Around 30%, you do not notice the movement, but the mix breathes.",
            ],
          },
          {
            nom: ["Clock", "Clock"],
            quoi: [
              "Ce qui règle la vitesse : des tours par seconde, une durée, une note de la Session, ou un nombre de doubles croches.",
              "What sets the speed: turns per second, a length, a note of the session, or a number of sixteenths.",
            ],
            choix: [
              {
                nom: "Hz",
                quoi: [
                  "des tours par seconde, libre du tempo.",
                  "cycles per second, free from the tempo.",
                ],
              },
              {
                nom: "Time",
                quoi: [
                  "une durée en secondes, pour les longs trajets.",
                  "a length in seconds, for long journeys.",
                ],
              },
              {
                nom: "Beat",
                quoi: [
                  "une note de la Session, toujours à temps.",
                  "a note value from the Session, always in time.",
                ],
              },
              {
                nom: "1/16",
                quoi: [
                  "un nombre de doubles croches, même impair.",
                  "a number of sixteenths, even an odd one.",
                ],
              },
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "Combien de tours par seconde. Au-dessus de 20, le mouvement devient un timbre.",
              "How many turns per second. Above 20, the movement becomes a timbre.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "La durée d'un tour complet.",
              "The length of one full turn.",
            ],
          },
          {
            nom: ["Beat", "Beat"],
            quoi: [
              "La durée d'un tour, en notes. Calé sur la Session, et sur son swing.",
              "The length of a turn, in notes. Locked to the session, and to its swing.",
            ],
          },
          {
            nom: ["Sixteenths", "Sixteenths"],
            quoi: [
              "La durée d'un tour, en doubles croches. 3, 5 ou 7 : le mouvement glisse contre la mesure.",
              "The length of a turn, in sixteenths. 3, 5 or 7: the movement slides against the bar.",
            ],
          },
          {
            nom: ["Offset", "Offset"],
            quoi: [
              "Décale le départ du mouvement par rapport au temps.",
              "Shifts the start of the movement relative to the beat.",
            ],
          },
          {
            nom: ["Le voyage", "The trip"],
            quoi: [
              "Où est le son entre la gauche et la droite. En haut, maintenant ; en dessous, d'où il vient. Plus il est fort, plus le ruban est large. Sans son, le trajet à venir.",
              "Where the sound is between left and right. At the top, now; below, where it comes from. The louder it is, the wider the ribbon. With no sound, the path to come.",
            ],
          },
          {
            nom: ["Les deux volumes", "The two volumes"],
            quoi: [
              "Le volume de chaque côté, sur deux tours. Tire un point : de haut en bas pour Amount, de côté pour Offset ou Phase. Double-clic : départ.",
              "The volume of each side, over two turns. Drag a dot: up and down for Amount, sideways for Offset or Phase. Double-click: reset.",
            ],
          },
        ],
      },
      {
        titre: ["La forme", "Shape"],
        reglages: [
          {
            nom: ["Wave", "Wave"],
            quoi: [
              "La forme du mouvement, de la vague douce au hasard. Les formes au hasard refont le même trajet à chaque lecture.",
              "The shape of the movement, from a soft wave to chance. The random shapes take the same path on every playback.",
            ],
          },
          {
            nom: ["Shape", "Shape"],
            quoi: [
              "À droite, le son saute d'un bord à l'autre. À gauche, il reste plus longtemps au milieu.",
              "To the right, the sound jumps from edge to edge. To the left, it stays longer in the middle.",
            ],
          },
          {
            nom: ["Invert", "Invert"],
            quoi: [
              "Retourne le mouvement : ce qui montait descend.",
              "Flips the movement: what went up goes down.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Chaque coup part au centre, puis le mouvement revient en autant de temps. Les attaques restent solides.",
              "Each hit starts in the center, then the movement comes back over this time. Attacks stay solid.",
            ],
          },
          {
            nom: ["Dynamics", "Dynamics"],
            quoi: [
              "À droite, un son fort fait tourner plus vite. À gauche, plus lentement. Seulement avec Hz et Time.",
              "To the right, a loud sound turns faster. To the left, slower. Only with Hz and Time.",
            ],
          },
        ],
      },
      {
        titre: ["La stéréo et la sortie", "Stereo and output"],
        reglages: [
          {
            nom: ["Stereo", "Stereo"],
            quoi: [
              "Phase : la droite suit la gauche avec un écart fixe. Spin : elle tourne un peu plus vite, et l'écart change tout le temps.",
              "Phase: the right follows the left at a fixed distance. Spin: it turns a little faster, and the distance keeps changing.",
            ],
            choix: [
              {
                nom: "Phase",
                quoi: [
                  "un écart fixe entre les deux côtés.",
                  "a fixed gap between both sides.",
                ],
              },
              {
                nom: "Spin",
                quoi: [
                  "la droite tourne plus vite, ça ne se répète pas.",
                  "the right turns faster, it never repeats.",
                ],
              },
            ],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "L'écart entre gauche et droite. 180° : le son traverse. 0° : les deux ensemble, un tremolo.",
              "The gap between left and right. 180°: the sound crosses. 0°: both together, a tremolo.",
            ],
          },
          {
            nom: ["Spin", "Spin"],
            quoi: [
              "De combien la droite tourne plus vite que la gauche. Un peu suffit : le mouvement ne se répète plus.",
              "How much faster the right turns than the left. A little is enough: the movement no longer repeats.",
            ],
          },
          {
            nom: ["Harmonic", "Harmonic"],
            quoi: [
              "Les aigus font le contraire des graves : l'un part quand l'autre arrive, comme dans les vieux amplis.",
              "The highs do the opposite of the lows: one leaves as the other arrives, as in old amps.",
            ],
          },
          {
            nom: ["Vintage", "Vintage"],
            quoi: [
              "Le grain et la courbe d'un tremolo à lampes : le mouvement reste plus longtemps en haut et en bas.",
              "The grain and curve of a tube tremolo: the movement stays longer at the top and bottom.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Charlestons qui dansent", "Dancing hi-hats"],
        [
          "Panning, Beat 1/4 D, Sine, Amount 45 %.",
          "Panning, Beat 1/4 D, Sine, Amount 45 %.",
        ],
      ],
      [
        ["Tremolo d’ampli", "Amp tremolo"],
        [
          "Tremolo, Hz 5, Vintage allumé, Amount 60 %.",
          "Tremolo, Hz 5, Vintage on, Amount 60 %.",
        ],
      ],
    ],
  },
  glitch: {
    debut: [
      [
        "Un Glitch neuf arrive avec un preset : lance la lecture et écoute.",
        "A new Glitch comes with a preset: press play and listen.",
      ],
      [
        "Tire dans le vide d'une ligne : un bloc. L'effet joue le temps du bloc.",
        "Drag on an empty part of a row: a block. The effect plays for the length of the block.",
      ],
      [
        "Clique le nom d'une ligne pour régler cet effet au milieu.",
        "Click a row name to set that effect in the middle.",
      ],
      [
        "Passe d'une scène à l'autre avec 1 à 8, à la souris, par automation ou par des notes.",
        "Switch scenes with 1 to 8, by mouse, automation or notes.",
      ],
    ],
    groupes: [
      {
        titre: ["La grille", "The grid"],
        reglages: [
          {
            nom: ["La grille", "The grid"],
            quoi: [
              "Une ligne par effet. Tire dans le vide : un bloc, et l'effet joue le temps du bloc. Prends son milieu pour le déplacer, ses bords pour l'allonger. Clic droit : efface.",
              "One lane per effect. Drag in the empty space: a block, and the effect plays for as long as it lasts. Take its middle to move it, its edges to stretch it. Right-click: erases.",
            ],
            usage: [
              "Alt et clic coupe un bloc en deux. Hors des blocs, le son passe intact.",
              "Alt-click cuts a block in two. Outside the blocks, the sound passes untouched.",
            ],
          },
          {
            nom: ["Les scènes, 1 à 8", "Scenes 1 to 8"],
            quoi: [
              "Huit motifs, chacun ses blocs et ses réglages. Clique pour passer de l'un à l'autre. Clic droit : copier, coller, vider.",
              "Eight patterns, each with its blocks and settings. Click to go from one to another. Right-click: copy, paste, clear.",
            ],
            usage: [
              "Les notes MIDI de Do1 à Sol1 les appellent aussi.",
              "The MIDI notes from C1 to G1 call them too.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: [
              "N'entendre que cette ligne. Maj et clic : plusieurs.",
              "Hear only this lane. Shift-click: several.",
            ],
          },
          {
            nom: ["Le dé", "The die"],
            quoi: [
              "Pose des blocs au hasard sur cette ligne seulement.",
              "Puts random blocks on this lane only.",
            ],
          },
          {
            nom: ["Hasard", "Random pattern"],
            quoi: [
              "Un motif tout neuf, un effet à la fois. Clic droit : en ajoute une couche par-dessus.",
              "A brand new pattern, one effect at a time. Right-click: adds a layer on top.",
            ],
            usage: [
              "Clique jusqu'à ce que ça groove, puis retouche.",
              "Click until it grooves, then touch it up.",
            ],
          },
          {
            nom: ["Muter", "Mutate"],
            quoi: [
              "Change quelques blocs et garde le reste.",
              "Changes a few blocks and keeps the rest.",
            ],
          },
          {
            nom: ["Vider", "Clear"],
            quoi: [
              "Enlève tous les blocs de cette scène. Cmd Z les rend.",
              "Removes all the blocks of this scene. Cmd Z brings them back.",
            ],
          },
          {
            nom: ["Beats", "Beats"],
            quoi: [
              "La longueur du motif, en temps.",
              "The length of the pattern, in beats.",
            ],
          },
          {
            nom: ["Steps", "Steps"],
            quoi: [
              "Le nombre de pas dans un temps. 4 : des doubles croches. 3 ou 6 : des triolets.",
              "The number of steps in a beat. 4: sixteenth notes. 3 or 6: triplets.",
            ],
          },
          {
            nom: ["Loop", "Loop"],
            quoi: [
              "Allumé, le motif tourne sans fin. Éteint, il joue une fois, puis le son passe intact.",
              "On, the pattern goes round forever. Off, it plays once, then the sound passes untouched.",
            ],
          },
          {
            nom: ["Seed", "Seed"],
            quoi: [
              "Un autre tirage pour Random et Shuffler. Le même numéro refait toujours pareil.",
              "Another draw for Random and Shuffler. The same number always gives the same result.",
            ],
          },
        ],
      },
      {
        titre: ["Le départ et la sortie", "Start and output"],
        reglages: [
          {
            nom: ["Trigger", "Trigger"],
            quoi: [
              "Ce qui fait partir le motif : la lecture, ou des notes MIDI.",
              "What starts the pattern: playback, or MIDI notes.",
            ],
            choix: [
              {
                nom: "Host",
                quoi: [
                  "avec la lecture, calé sur la Session.",
                  "with playback, locked to the Session.",
                ],
              },
              {
                nom: "Gate",
                quoi: [
                  "seulement tant qu'une note est tenue.",
                  "only while a note is held.",
                ],
              },
              {
                nom: "Latch",
                quoi: [
                  "une note le lance, la même l'arrête.",
                  "a note starts it, the same one stops it.",
                ],
              },
            ],
          },
          {
            nom: ["Quantize", "Quantize"],
            quoi: [
              "Quand on change de scène, elle attend ce temps-là pour entrer.",
              "When you change scene, it waits for this beat to come in.",
            ],
          },
          {
            nom: ["Les notes", "Notes"],
            quoi: [
              "La piste dont les notes jouent les scènes. Do1 appelle la première, Sol1 la huitième.",
              "The track whose notes play the scenes. C1 calls the first one, G1 the eighth.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Entre le son d'origine et tout ce que fait Glitch.",
              "Between the original sound and all that Glitch does.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "La place à la sortie, de gauche à droite.",
              "The place at the output, from left to right.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
      {
        titre: [
          "Dans chaque effet : filtre et dosage",
          "In every effect: filter and level",
        ],
        reglages: [
          {
            nom: ["Filter", "Filter"],
            quoi: [
              "Un filtre sur cet effet seulement.",
              "A filter on this effect only.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["pas de filtre.", "no filter."],
              },
              {
                nom: "LP",
                quoi: ["garde les graves.", "keeps the lows."],
              },
              {
                nom: "HP",
                quoi: ["garde les aigus.", "keeps the highs."],
              },
              {
                nom: "BP",
                quoi: [
                  "garde une bande, comme un téléphone.",
                  "keeps a band, like a telephone.",
                ],
              },
              {
                nom: "Notch",
                quoi: ["creuse un trou.", "digs a hole."],
              },
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: [
              "L'endroit où le filtre coupe.",
              "The place where the filter cuts.",
            ],
          },
          {
            nom: ["Q", "Q"],
            quoi: [
              "La bosse à l'endroit de la coupure. Haut : le filtre siffle.",
              "The bump at the cutoff. High: the filter whistles.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Entre le son qui entre et cet effet.",
              "Between the sound that comes in and this effect.",
            ],
            usage: [
              "À moitié, l'effet passe par-dessus le son au lieu de le remplacer.",
              "Halfway, the effect plays over the sound instead of replacing it.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "La place de cet effet, de gauche à droite.",
              "The place of this effect, from left to right.",
            ],
          },
          {
            nom: ["Volume", "Volume"],
            quoi: ["Le volume de cet effet.", "The volume of this effect."],
          },
        ],
      },
      {
        titre: ["Ligne Random", "Random row"],
        reglages: [
          {
            nom: ["Random", "Random"],
            quoi: [
              "Chaque bloc de cette ligne tire un effet au sort. Clique pour choisir lesquels.",
              "Each block of this lane draws an effect at random. Click to choose which ones.",
            ],
          },
          {
            nom: ["Les chances", "Odds"],
            quoi: [
              "La part de chaque effet dans le tirage. À zéro, il ne sort jamais.",
              "The share of each effect in the draw. At zero, it never comes out.",
            ],
          },
        ],
      },
      {
        titre: ["Distortion", "Distortion"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: ["Salit et écrase le son.", "Dirties and crushes the sound."],
          },
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "La forme de la saturation.",
              "The shape of the saturation.",
            ],
            choix: [
              {
                nom: "Razor",
                quoi: [
                  "coupe net : dur et brillant.",
                  "cuts clean: hard and bright.",
                ],
              },
              {
                nom: "Shape",
                quoi: [
                  "arrondit : chaud, comme un ampli.",
                  "rounds off: warm, like an amp.",
                ],
              },
              {
                nom: "Fold",
                quoi: [
                  "replie le son sur lui-même : métallique.",
                  "folds the sound on itself: metallic.",
                ],
              },
              {
                nom: "Shift",
                quoi: [
                  "fait sauter l'onde de l'autre côté : le plus sale.",
                  "makes the wave jump to the other side: the dirtiest.",
                ],
              },
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "De combien le son est poussé.",
              "How hard the sound is pushed.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Adoucit les aigus que la saturation ajoute.",
              "Softens the treble the saturation adds.",
            ],
          },
        ],
      },
      {
        titre: ["Shuffler", "Shuffler"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Coupe ce qui vient de passer et le rejoue dans le désordre.",
              "Cuts what just went by and replays it out of order.",
            ],
          },
          {
            nom: ["Min", "Min"],
            quoi: ["La plus courte tranche.", "The shortest slice."],
          },
          {
            nom: ["Max", "Max"],
            quoi: ["La plus longue tranche.", "The longest slice."],
          },
          {
            nom: ["Range", "Range"],
            quoi: [
              "Jusqu'où il va chercher dans le passé, en temps.",
              "How far back it looks, in beats.",
            ],
          },
          {
            nom: ["Shuffle", "Shuffle"],
            quoi: [
              "La chance qu'une tranche vienne d'ailleurs.",
              "The chance that a slice comes from elsewhere.",
            ],
          },
          {
            nom: ["Repeat", "Repeat"],
            quoi: [
              "La chance qu'une tranche rejoue la précédente.",
              "The chance that a slice replays the previous one.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: [
              "La chance qu'une tranche joue à l'envers.",
              "The chance that a slice plays backwards.",
            ],
          },
        ],
      },
      {
        titre: ["Stretcher", "Stretcher"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Étire le son : il ralentit sans changer de note.",
              "Stretches the sound: it slows down without changing pitch.",
            ],
          },
          {
            nom: ["Speed", "Speed"],
            quoi: [
              "La vitesse du son. À zéro, il se fige.",
              "The speed of the sound. At zero, it freezes.",
            ],
          },
          {
            nom: ["Grain", "Grain"],
            quoi: [
              "La taille des grains. Court : ça grésille. Long : ça bégaie.",
              "The size of the grains. Short: it buzzes. Long: it stutters.",
            ],
          },
          {
            nom: ["Jitter", "Jitter"],
            quoi: [
              "Prend chaque grain un peu à côté : moins métallique.",
              "Takes each grain a little off: less metallic.",
            ],
          },
          {
            nom: ["Smooth", "Smooth"],
            quoi: [
              "Le fondu entre les grains. Bas : on entend les coupes.",
              "The fade between grains. Low: you hear the cuts.",
            ],
          },
          {
            nom: ["Env", "Env"],
            quoi: [
              "Le volume du son change aussi la vitesse. À gauche, un son fort ralentit.",
              "The volume of the sound also changes the speed. To the left, a loud sound slows down.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que met Env à réagir à un coup.",
              "The time Env takes to react to a hit.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met Env à revenir après un coup.",
              "The time Env takes to come back after a hit.",
            ],
          },
        ],
      },
      {
        titre: ["Reverser", "Reverser"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Rejoue des morceaux à l'envers.",
              "Replays pieces backwards.",
            ],
          },
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "Toujours à l'envers, ou une fois sur deux.",
              "Always backwards, or every other time.",
            ],
            choix: [
              {
                nom: "Reverse",
                quoi: ["chaque morceau à l'envers.", "every piece backwards."],
              },
              {
                nom: "Ping Pong",
                quoi: [
                  "un à l'envers, un à l'endroit.",
                  "one backwards, one forwards.",
                ],
              },
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "La longueur de chaque morceau retourné.",
              "The length of each reversed piece.",
            ],
          },
          {
            nom: ["Point A", "Point A"],
            quoi: [
              "Le bout où finit la lecture à l'envers.",
              "The end where the reversed playback finishes.",
            ],
          },
          {
            nom: ["Point B", "Point B"],
            quoi: [
              "Le bout d'où part la lecture à l'envers. Plus près de A : plus lent et plus grave.",
              "The end where the reversed playback starts. Closer to A: slower and lower.",
            ],
          },
        ],
      },
      {
        titre: ["Retrigger", "Retrigger"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Répète un petit morceau, comme un roulement.",
              "Repeats a small piece, like a roll.",
            ],
          },
          {
            nom: ["Speed", "Speed"],
            quoi: [
              "La vitesse des répétitions au début du bloc.",
              "The speed of the repeats at the start of the block.",
            ],
          },
          {
            nom: ["End", "End"],
            quoi: [
              "La vitesse à la fin. Différente de Speed : le roulement accélère ou ralentit.",
              "The speed at the end. Different from Speed: the roll speeds up or slows down.",
            ],
          },
          {
            nom: ["Move", "Move"],
            quoi: [
              "À quel endroit du bloc la vitesse de fin est atteinte.",
              "Where in the block the end speed is reached.",
            ],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Chaque répétition est plus douce que la précédente.",
              "Each repeat is softer than the one before.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "Chaque répétition monte ou descend de tant de demi-tons.",
              "Each repeat goes up or down by this many semitones.",
            ],
          },
        ],
      },
      {
        titre: ["Gater", "Gater"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Ouvre et ferme le son sur seize pas.",
              "Opens and closes the sound over sixteen steps.",
            ],
          },
          {
            nom: ["Step", "Step"],
            quoi: [
              "La durée d'un pas du Gater.",
              "The length of a step of the Gater.",
            ],
          },
          {
            nom: ["Smooth", "Smooth"],
            quoi: [
              "Arrondit les bords des pas. À zéro : haché net.",
              "Rounds the edges of the steps. At zero: cleanly chopped.",
            ],
          },
          {
            nom: ["Les seize pas", "The sixteen steps"],
            quoi: [
              "Un pas plein laisse passer le son, un pas bas le coupe. Clique, ou balaie plusieurs pas.",
              "A full step lets the sound through, a low one cuts it. Click, or sweep across several steps.",
            ],
          },
        ],
      },
      {
        titre: ["Delay", "Delay"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Des échos, qui finissent de sonner après le bloc.",
              "Echoes, which ring on after the block.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "Le temps entre deux échos.",
              "The time between two echoes.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Le nombre d'échos. À fond, ils tournent tant que le bloc dure.",
              "The number of echoes. All the way up, they go round for as long as the block lasts.",
            ],
          },
          {
            nom: ["Spread", "Spread"],
            quoi: [
              "Écarte les échos entre la gauche et la droite.",
              "Spreads the echoes between left and right.",
            ],
          },
          {
            nom: ["Slew", "Slew"],
            quoi: [
              "Quand Time change, le temps mis pour y aller. Long : la note glisse comme sur une bande.",
              "When Time changes, the time it takes to get there. Long: the pitch slides like on tape.",
            ],
          },
        ],
      },
      {
        titre: ["Lofi", "Lofi"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Un vieux sampler : moins de bits, moins d'aigus.",
              "An old sampler: fewer bits, less treble.",
            ],
          },
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "Deux façons d'arrondir. Unsigned est plus sale sur les sons faibles.",
              "Two ways of rounding. Unsigned is dirtier on quiet sounds.",
            ],
            choix: [
              {
                nom: "Signed",
                quoi: ["propre au silence.", "clean at silence."],
              },
              {
                nom: "Unsigned",
                quoi: [
                  "gratte même les sons faibles.",
                  "scratches even quiet sounds.",
                ],
              },
            ],
          },
          {
            nom: ["Bits", "Bits"],
            quoi: [
              "Moins il y en a, plus ça gratte.",
              "The fewer there are, the more it scratches.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "La finesse du son. Bas : des aigus faux et métalliques.",
              "The fineness of the sound. Low: wrong, metallic treble.",
            ],
          },
          {
            nom: ["Env", "Env"],
            quoi: [
              "Le volume du son change aussi Rate : les coups ouvrent ou ferment l'effet.",
              "The volume of the sound also changes Rate: the hits open or close the effect.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que met Env à réagir à un coup.",
              "The time Env takes to react to a hit.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met Env à revenir après un coup.",
              "The time Env takes to come back after a hit.",
            ],
          },
        ],
      },
      {
        titre: ["Tape Stop", "Tape Stop"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "La bande ralentit jusqu'à s'arrêter, ou repart.",
              "The tape slows down to a stop, or starts again.",
            ],
          },
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "Ce que fait la bande pendant le bloc.",
              "What the tape does during the block.",
            ],
            choix: [
              {
                nom: "Stop",
                quoi: ["ralentit jusqu'à l'arrêt.", "slows down to a stop."],
              },
              {
                nom: "Stop Start",
                quoi: ["s'arrête, puis repart.", "stops, then starts again."],
              },
              {
                nom: "Start",
                quoi: ["part de l'arrêt.", "starts from a stop."],
              },
              {
                nom: "Start Stop",
                quoi: ["part, puis s'arrête.", "starts, then stops."],
              },
            ],
          },
          {
            nom: ["Slow Down", "Slow Down"],
            quoi: [
              "Le temps que met la bande à s'arrêter.",
              "The time the tape takes to stop.",
            ],
          },
          {
            nom: ["Speed Up", "Speed Up"],
            quoi: [
              "Le temps que met la bande à repartir.",
              "The time the tape takes to start again.",
            ],
          },
        ],
      },
      {
        titre: ["Modulator", "Modulator"],
        reglages: [
          {
            nom: ["Ce qu’il fait", "What it does"],
            quoi: [
              "Multiplie le son par une note : robot, cloche ou tremblement.",
              "Multiplies the sound by a note: robot, bell or tremble.",
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: [
              "La note qui multiplie le son. Sous 20 Hz : un tremblement. Plus haut : un robot.",
              "The note that multiplies the sound. Under 20 Hz: a tremble. Higher: a robot.",
            ],
          },
          {
            nom: ["Depth", "Depth"],
            quoi: [
              "De combien le son est multiplié.",
              "How much the sound is multiplied.",
            ],
          },
          {
            nom: ["Osc", "Osc"],
            quoi: [
              "Ajoute la note elle-même au son.",
              "Adds the note itself to the sound.",
            ],
          },
          {
            nom: ["Spread", "Spread"],
            quoi: [
              "Écarte la note entre la gauche et la droite : ça bat et ça s'élargit.",
              "Moves the note apart between left and right: it beats and widens.",
            ],
          },
          {
            nom: ["Env", "Env"],
            quoi: [
              "Le volume du son change aussi la note : chaque coup fait un laser.",
              "The volume of the sound also changes the note: each hit makes a laser.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que met Env à réagir à un coup.",
              "The time Env takes to react to a hit.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met Env à revenir après un coup.",
              "The time Env takes to come back after a hit.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Fin de mesure", "End of bar"],
        [
          "Deux blocs Retrigger sur les deux derniers pas, rien ailleurs.",
          "Two Retrigger blocks on the last two steps, nothing elsewhere.",
        ],
      ],
      [
        ["Arrêt de bande avant le drop", "Tape stop before the drop"],
        [
          "Un bloc Tape Stop sur le dernier temps.",
          "One Tape Stop block on the last beat.",
        ],
      ],
    ],
  },
  hydra: {
    debut: [
      [
        "Pars d'un preset et lance la lecture.",
        "Start from a preset and press play.",
      ],
      [
        "Clique un disque : son effet s'ouvre dessous. Reclique pour en changer.",
        "Click a disc: its effect opens below. Click again to change it.",
      ],
      [
        "Allume des pas : l'effet ne joue que sur ceux-là.",
        "Light up steps: the effect only plays on those.",
      ],
      [
        "Dessine Env 1 et choisis sa cible pour faire bouger un réglage.",
        "Draw Env 1 and pick its target to move a setting.",
      ],
    ],
    groupes: [
      {
        titre: ["La chaîne", "The chain"],
        reglages: [
          {
            nom: ["La chaîne", "The chain"],
            quoi: [
              "Un disque par effet, dans l'ordre du son. Clique pour l'ouvrir, encore pour changer d'effet, tire pour le déplacer, clic droit pour copier, coller ou vider.",
              "One disc per effect, in the order of the sound. Click to open it, again to change the effect, drag to move it, right click to copy, paste or clear.",
            ],
            usage: [
              "L'anneau montre ses pas. Cmd et clic : le couper. Maj et clic : l'écouter seul.",
              "The ring shows its steps. Cmd click: mute it. Shift click: hear it alone.",
            ],
          },
          {
            nom: ["Choisir un effet", "Choosing an effect"],
            quoi: [
              "Ouvre tous les effets en dessins : filtres, saleté, mouvement, temps, hauteur, espace, spectre.",
              "Opens all the effects as drawings: filters, dirt, motion, time, pitch, space, spectrum.",
            ],
          },
          {
            nom: ["Les pas", "Steps"],
            quoi: [
              "Touche en couleur : l'effet joue pendant ce pas. Tire pour en allumer ou en éteindre plusieurs.",
              "Coloured key: the effect plays during this step. Drag to turn several on or off.",
            ],
            usage: [
              "Hors de ces pas le son passe intact.",
              "Outside these steps the sound goes through untouched.",
            ],
          },
          {
            nom: ["Marche", "On/off"],
            quoi: [
              "Allume ou coupe la place sans la vider.",
              "Turns the slot on or off without clearing it.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: [
              "N'entendre que cette place. Maj et clic : plusieurs.",
              "Hear only this slot. Shift click: several.",
            ],
          },
          {
            nom: ["Les motifs, 1 à 8", "Patterns 1 to 8"],
            quoi: [
              "Huit motifs, chacun ses pas et ses enveloppes. Clic droit : copier, vider.",
              "Eight patterns, each with its steps and envelopes. Right-click: copy, clear.",
            ],
            usage: [
              "Les notes MIDI de Do1 à Sol1 les appellent aussi.",
              "The MIDI notes from C1 to G1 call them too.",
            ],
          },
          {
            nom: ["Longueur", "Length"],
            quoi: [
              "Le nombre de pas du motif.",
              "The number of steps in the pattern.",
            ],
          },
          {
            nom: ["Durée d’un pas", "Step length"],
            quoi: [
              "1/32 pour hacher fin, 1/4 pour de longues phrases.",
              "1/32 to chop finely, 1/4 for long phrases.",
            ],
          },
          {
            nom: ["Hasard", "Random"],
            quoi: [
              "Une chaîne toute neuve : effets, réglages, pas et enveloppes.",
              "A brand new chain: effects, settings, steps and envelopes.",
            ],
            usage: [
              "Clique jusqu'à ce que ça groove, puis retouche.",
              "Click until it grooves, then touch it up.",
            ],
          },
          {
            nom: ["Le dé", "The die"],
            quoi: [
              "Tire au hasard les potards et les enveloppes de cette place, en gardant son effet.",
              "Randomises this slot's knobs and envelopes, keeping its effect.",
            ],
          },
          {
            nom: ["Vider", "Clear"],
            quoi: [
              "Enlève tous les effets. Cmd Z les rend.",
              "Removes every effect. Cmd Z brings them back.",
            ],
          },
        ],
      },
      {
        titre: ["Une place", "One slot"],
        reglages: [
          {
            nom: ["Potards 1 à 4", "Knobs 1 to 4"],
            quoi: [
              "Leurs noms changent avec l’effet (voir la liste plus bas). La valeur est écrite dessous. Double-clic : la valeur de départ.",
              "Their names change with the effect (see the list below). The value is written underneath. Double-click: the starting value.",
            ],
          },
          {
            nom: ["Mix de la place", "Slot mix"],
            quoi: [
              "Du son d'avant au son de l'effet. Les échos et les reverbs s'ajoutent.",
              "From the incoming sound to the effect. Echoes and reverbs are added on top.",
            ],
          },
          {
            nom: ["Volume de la place", "Slot volume"],
            quoi: [
              "Le niveau de l'effet seul.",
              "The level of the effect alone.",
            ],
          },
          {
            nom: ["Stéréo", "Stereo"],
            quoi: [
              "Écarte le premier potard entre la gauche et la droite : deux coupures, deux notes, deux temps d'écho.",
              "Splits the first knob between left and right: two cutoffs, two notes, two echo times.",
            ],
            usage: [
              "Un petit écart suffit pour que le son s'ouvre.",
              "A small gap is enough to open the sound up.",
            ],
          },
          {
            nom: ["Glide", "Glide"],
            quoi: [
              "Arrondit les marches de l'enveloppe : à zéro elles sautent, plus haut elles glissent.",
              "Rounds the steps of the envelope: at zero they jump, higher up they slide.",
            ],
          },
        ],
      },
      {
        titre: ["Les enveloppes", "Envelopes"],
        reglages: [
          {
            nom: ["Env 1 et Env 2", "Env 1 and Env 2"],
            quoi: [
              "Deux courbes par place, chacune fait bouger un réglage.",
              "Two curves per slot, each moving one setting.",
            ],
          },
          {
            nom: ["La courbe", "The curve"],
            quoi: [
              "Clique pour poser un point, tire-le, clic droit pour l'enlever. Alt et tirer courbe la ligne.",
              "Click to add a point, drag it, right-click to remove it. Alt drag bends the line.",
            ],
            usage: ["Cmd : sans la grille.", "Cmd: off the grid."],
          },
          {
            nom: ["Formes", "Shapes"],
            quoi: [
              "Des courbes toutes prêtes : descente, montée, pompe, coupures, marches, hasard.",
              "Ready made curves: down, up, pump, gates, stairs, random.",
            ],
          },
          {
            nom: ["Cible", "Target"],
            quoi: [
              "Le réglage que l'enveloppe fait bouger.",
              "The setting the envelope moves.",
            ],
          },
          {
            nom: ["Dosage", "Amount"],
            quoi: [
              "Jusqu'où l'enveloppe pousse le réglage, vers le haut ou vers le bas.",
              "How far the envelope pushes the setting, up or down.",
            ],
          },
          {
            nom: ["Longueur de la courbe", "Curve length"],
            quoi: [
              "La durée de la courbe, en mesure.",
              "The length of the curve, in time.",
            ],
          },
          {
            nom: ["Départ de la courbe", "Curve start"],
            quoi: [
              "Boucle : toujours en mesure. Bloc : repart à chaque tour du motif. Note : à chaque note. Suivre : le volume du son la remplace. Autour du réglage : en plus et en moins.",
              "Loop: always in time. Block: restarts on each pass of the pattern. Note: on each note. Follow: the sound's level replaces it. Around the setting: above and below.",
            ],
          },
        ],
      },
      {
        titre: ["Master et départ", "Master and start"],
        reglages: [
          {
            nom: ["Master", "Master"],
            quoi: [
              "Ce qui vaut pour toute la chaîne : Drive, Comp, basses, sortie, gamme et départ.",
              "What applies to the whole chain: Drive, Comp, bass, output, scale and start.",
            ],
            usage: [
              "Encore un clic revient à l'effet.",
              "Another click goes back to the effect.",
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Une saturation sur toute la chaîne.",
              "Saturation on the whole chain.",
            ],
          },
          {
            nom: ["Modèle de Drive", "Drive model"],
            quoi: [
              "Douze saturations : ampli, bande, transistor, pédale.",
              "Twelve saturations: amp, tape, transistor, pedal.",
            ],
            choix: [
              {
                nom: "Tube",
                quoi: ["une lampe, ronde.", "a tube, round."],
              },
              {
                nom: "Tape",
                quoi: ["une bande, douce.", "tape, soft."],
              },
              {
                nom: "Console",
                quoi: ["une table de mixage poussée.", "a pushed mixing desk."],
              },
              {
                nom: "Germanium",
                quoi: [
                  "un vieux transistor, granuleux.",
                  "an old transistor, grainy.",
                ],
              },
              {
                nom: "Iron",
                quoi: [
                  "un transformateur, épais dans le grave.",
                  "a transformer, thick in the lows.",
                ],
              },
              {
                nom: "Screamer",
                quoi: [
                  "une pédale verte, des médiums en avant.",
                  "a green pedal, mids up front.",
                ],
              },
              {
                nom: "Rodent",
                quoi: ["une pédale qui mord.", "a pedal that bites."],
              },
              {
                nom: "Muff",
                quoi: ["un mur, long et gras.", "a wall, long and fat."],
              },
              {
                nom: "Fuzz",
                quoi: ["carré, qui crache.", "square, spitting."],
              },
              {
                nom: "Diode",
                quoi: ["deux diodes, sec.", "two diodes, dry."],
              },
              {
                nom: "Clip",
                quoi: ["coupé net.", "cut clean off."],
              },
              {
                nom: "Fold",
                quoi: [
                  "replié sur lui-même, métallique.",
                  "folded onto itself, metallic.",
                ],
              },
            ],
          },
          {
            nom: ["Comp", "Comp"],
            quoi: [
              "Un compresseur à un seul bouton sur la sortie.",
              "A one-knob compressor on the output.",
            ],
          },
          {
            nom: ["Façon de Comp", "Comp type"],
            quoi: [
              "Comment Comp serre la sortie.",
              "How Comp squeezes the output.",
            ],
            choix: [
              {
                nom: "Squash",
                quoi: ["serre fort et pompe.", "squeezes hard and pumps."],
              },
              {
                nom: "Limit",
                quoi: [
                  "pousse contre un mur, plus fort sans dépasser.",
                  "pushes against a wall, louder without going over.",
                ],
              },
              {
                nom: "3 Bands",
                quoi: [
                  "graves, médiums et aigus chacun de leur côté.",
                  "lows, mids and highs each on their own.",
                ],
              },
              {
                nom: "Overkill",
                quoi: [
                  "écrase le fort et remonte le faible : énorme.",
                  "crushes the loud and lifts the quiet: huge.",
                ],
              },
            ],
          },
          {
            nom: ["Basses intactes", "Bass left dry"],
            quoi: [
              "Sous cette fréquence, le son d'origine passe à côté des effets.",
              "Below this frequency the original sound goes around the effects.",
            ],
            usage: [
              "Pour garder le kick et la basse solides.",
              "To keep kick and bass solid.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Du son d'origine à toute la chaîne.",
              "From the original sound to the whole chain.",
            ],
          },
          {
            nom: ["Sortie", "Output"],
            quoi: ["Le volume final.", "The final volume."],
          },
          {
            nom: ["Gamme", "Scale"],
            quoi: [
              "Les effets accordés tombent sur une note de cette gamme : Pitch Shift, Comb, Robot, FM, Note Loop.",
              "Tuned effects land on a note of this scale: Pitch Shift, Comb, Robot, FM, Note Loop.",
            ],
            usage: [
              "Une seule note tenue devient une mélodie dans la tonalité.",
              "A single held note becomes a melody in key.",
            ],
          },
          {
            nom: ["Tonique", "Root"],
            quoi: [
              "La note d'où part la gamme.",
              "The note the scale starts from.",
            ],
          },
          {
            nom: ["Départ", "Start"],
            quoi: [
              "Host : avec la Session. Gate : tant qu'une note est tenue. Latch : d'une note à la suivante.",
              "Host: with the Session. Gate: while a note is held. Latch: from one note to the next.",
            ],
          },
          {
            nom: ["Calage", "Quantize"],
            quoi: [
              "Attend la prochaine division avant de partir ou de changer de motif.",
              "Waits for the next division before starting or changing pattern.",
            ],
          },
          {
            nom: ["Ses notes", "Its notes"],
            quoi: [
              "La piste dont les notes pilotent les motifs.",
              "The track whose notes drive the patterns.",
            ],
          },
          {
            nom: ["Seed", "Seed"],
            quoi: [
              "Change les tirages de Shuffle, toujours les mêmes à la même mesure.",
              "Changes the Shuffle draws, always the same on the same bar.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Filtres", "Effects: Filters"],
        reglages: [
          {
            nom: ["Low Pass", "Low Pass"],
            quoi: [
              "Coupe les aigus. Potards : Cutoff, Res, Drive, Slope.",
              "Cuts the highs. Knobs: Cutoff, Res, Drive, Slope.",
            ],
          },
          {
            nom: ["High Pass", "High Pass"],
            quoi: [
              "Coupe les graves. Potards : Cutoff, Res, Drive, Slope.",
              "Cuts the lows. Knobs: Cutoff, Res, Drive, Slope.",
            ],
          },
          {
            nom: ["Band Pass", "Band Pass"],
            quoi: [
              "Ne garde qu'une bande. Potards : Cutoff, Res, Drive, Slope.",
              "Keeps a single band. Knobs: Cutoff, Res, Drive, Slope.",
            ],
          },
          {
            nom: ["Notch", "Notch"],
            quoi: [
              "Creuse une bande. Potards : Cutoff, Width, Stereo, Slope.",
              "Scoops a band out. Knobs: Cutoff, Width, Stereo, Slope.",
            ],
          },
          {
            nom: ["Dual", "Dual"],
            quoi: [
              "Coupe en bas et en haut en même temps. Potards : Center, Width, Res, Slope.",
              "Cuts lows and highs at once. Knobs: Center, Width, Res, Slope.",
            ],
          },
          {
            nom: ["Formant", "Formant"],
            quoi: [
              "Fait parler le son : A, E, I, O, U. Potards : Vowel, Res, Shift, Stereo.",
              "Makes the sound talk: A, E, I, O, U. Knobs: Vowel, Res, Shift, Stereo.",
            ],
          },
          {
            nom: ["Comb", "Comb"],
            quoi: [
              "Des échos très courts qui chantent une note. Potards : Pitch, Feedback, Damp, Stereo.",
              "Very short echoes that sing a note. Knobs: Pitch, Feedback, Damp, Stereo.",
            ],
          },
          {
            nom: ["Bell", "Bell"],
            quoi: [
              "Monte ou creuse une bande. Potards : Freq, Gain, Q, Stereo.",
              "Boosts or cuts a band. Knobs: Freq, Gain, Q, Stereo.",
            ],
          },
          {
            nom: ["Ladder", "Ladder"],
            quoi: [
              "Le gros filtre analogique, qui chante à fond. Potards : Cutoff, Res, Drive.",
              "The big analog filter, singing when pushed. Knobs: Cutoff, Res, Drive.",
            ],
          },
          {
            nom: ["Squelch", "Squelch"],
            quoi: [
              "Le filtre des lignes acides : liquide, puis il mord. Potards : Cutoff, Res, Drive, Bite.",
              "The filter of acid lines: liquid, then it bites. Knobs: Cutoff, Res, Drive, Bite.",
            ],
          },
          {
            nom: ["Scream", "Scream"],
            quoi: [
              "Un filtre qui crie dès que le son pousse. Potards : Cutoff, Res, Drive, High.",
              "A filter that screams as soon as the sound pushes. Knobs: Cutoff, Res, Drive, High.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Saleté", "Effects: Dirt"],
        reglages: [
          {
            nom: ["Saturate", "Saturate"],
            quoi: [
              "Chaud et plein. Potards : Drive, Tone, Bias, Output.",
              "Warm and full. Knobs: Drive, Tone, Bias, Output.",
            ],
          },
          {
            nom: ["Clip", "Clip"],
            quoi: [
              "Rabote les pointes, net. Potards : Drive, Knee, Tone, Output.",
              "Shaves the peaks, clean. Knobs: Drive, Knee, Tone, Output.",
            ],
          },
          {
            nom: ["Fold", "Fold"],
            quoi: [
              "Replie le son sur lui-même, métallique. Potards : Drive, Symmetry, Tone, Output.",
              "Folds the sound onto itself, metallic. Knobs: Drive, Symmetry, Tone, Output.",
            ],
          },
          {
            nom: ["Tube", "Tube"],
            quoi: [
              "Une lampe, avec ses harmoniques paires. Potards : Drive, Bias, Tone, Output.",
              "A tube, with its even harmonics. Knobs: Drive, Bias, Tone, Output.",
            ],
          },
          {
            nom: ["Rectify", "Rectify"],
            quoi: [
              "Retourne les creux : une octave au-dessus. Potards : Amount, Tone, Drive, Output.",
              "Flips the troughs: an octave above. Knobs: Amount, Tone, Drive, Output.",
            ],
          },
          {
            nom: ["Crush", "Crush"],
            quoi: [
              "Moins de bits et moins d'aigus, vieux sampler. Potards : Bits, Rate, Jitter, Tone.",
              "Fewer bits and fewer highs, old sampler. Knobs: Bits, Rate, Jitter, Tone.",
            ],
          },
          {
            nom: ["Degrade", "Degrade"],
            quoi: [
              "Cassette fatiguée : souffle, flottement, bande étroite. Potards : Rate, Noise, Wobble, Band.",
              "Worn tape: hiss, wobble, narrow band. Knobs: Rate, Noise, Wobble, Band.",
            ],
          },
          {
            nom: ["Distort", "Distort"],
            quoi: [
              "Douze saturations d'ampli, de bande et de pédale. Potards : Drive, Model, Bias, Tone.",
              "Twelve amp, tape and pedal saturations. Knobs: Drive, Model, Bias, Tone.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Niveau", "Effects: Level"],
        reglages: [
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Volume, place et largeur, pour les enveloppes. Potards : Volume, Pan, Width.",
              "Volume, position and width, for the envelopes. Knobs: Volume, Pan, Width.",
            ],
          },
          {
            nom: ["Compressor", "Compressor"],
            quoi: [
              "Resserre les écarts de volume. Potards : Amount, Attack, Release, Makeup.",
              "Tightens the volume differences. Knobs: Amount, Attack, Release, Makeup.",
            ],
          },
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Ne laisse passer que ce qui est fort. Potards : Threshold, Attack, Release, Floor.",
              "Only lets the loud parts through. Knobs: Threshold, Attack, Release, Floor.",
            ],
          },
          {
            nom: ["Tremolo", "Tremolo"],
            quoi: [
              "Le volume bat en mesure. Potards : Rate, Depth, Shape, Stereo.",
              "The volume pulses in time. Knobs: Rate, Depth, Shape, Stereo.",
            ],
          },
          {
            nom: ["Auto Pan", "Auto Pan"],
            quoi: [
              "Le son va de gauche à droite. Potards : Rate, Depth, Shape, Offset.",
              "The sound moves left to right. Knobs: Rate, Depth, Shape, Offset.",
            ],
          },
          {
            nom: ["Overkill", "Overkill"],
            quoi: [
              "Trois bandes écrasées et remontées : énorme. Potards : Amount, Time, Tilt, Output.",
              "Three bands crushed and lifted: huge. Knobs: Amount, Time, Tilt, Output.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Mouvement", "Effects: Movement"],
        reglages: [
          {
            nom: ["Chorus", "Chorus"],
            quoi: [
              "Épaissit avec des copies qui flottent. Potards : Speed, Depth, Delay, Stereo.",
              "Thickens with floating copies. Knobs: Speed, Depth, Delay, Stereo.",
            ],
          },
          {
            nom: ["Flanger", "Flanger"],
            quoi: [
              "Le balayage d'avion. Potards : Speed, Depth, Feedback, Stereo.",
              "The jet sweep. Knobs: Speed, Depth, Feedback, Stereo.",
            ],
          },
          {
            nom: ["Phaser", "Phaser"],
            quoi: [
              "Des creux qui montent et descendent. Potards : Speed, Depth, Feedback, Center.",
              "Notches that rise and fall. Knobs: Speed, Depth, Feedback, Center.",
            ],
          },
          {
            nom: ["Vibrato", "Vibrato"],
            quoi: [
              "La note tremble. Potards : Speed, Depth, Stereo, Shape.",
              "The note trembles. Knobs: Speed, Depth, Stereo, Shape.",
            ],
          },
          {
            nom: ["Ring Mod", "Ring Mod"],
            quoi: [
              "Multiplie par une note : robot, cloche. Potards : Freq, Shape, Spread, Tone.",
              "Multiplies by a note: robot, bell. Knobs: Freq, Shape, Spread, Tone.",
            ],
          },
          {
            nom: ["Freq Shift", "Freq Shift"],
            quoi: [
              "Décale toutes les fréquences : inharmonique. Potards : Shift, Feedback, Spread, Range.",
              "Shifts every frequency: inharmonic. Knobs: Shift, Feedback, Spread, Range.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Temps", "Effects: Time"],
        reglages: [
          {
            nom: ["Looper", "Looper"],
            quoi: [
              "Attrape un morceau et le répète. Potards : Size, Decay, Pitch, Reverse.",
              "Grabs a slice and repeats it. Knobs: Size, Decay, Pitch, Reverse.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: [
              "Rejoue à l'envers. Potards : Size, Smooth, Offset, Pitch.",
              "Plays it backwards. Knobs: Size, Smooth, Offset, Pitch.",
            ],
          },
          {
            nom: ["Tape Stop", "Tape Stop"],
            quoi: [
              "La bande ralentit et s'arrête. Potards : Time, Curve, Restart.",
              "The tape slows down and stops. Knobs: Time, Curve, Restart.",
            ],
          },
          {
            nom: ["Vari Speed", "Vari Speed"],
            quoi: [
              "La vitesse de la bande, avec la note. Potards : Speed, Glide, Wow, Smooth.",
              "Tape speed, pitch included. Knobs: Speed, Glide, Wow, Smooth.",
            ],
          },
          {
            nom: ["Stretch", "Stretch"],
            quoi: [
              "Étire sans changer de note. Potards : Speed, Grain, Jitter, Smooth.",
              "Stretches without changing pitch. Knobs: Speed, Grain, Jitter, Smooth.",
            ],
          },
          {
            nom: ["Slow", "Slow"],
            quoi: [
              "Moitié de la vitesse, morceau par morceau. Potards : Speed, Size, Pitch, Smooth.",
              "Half speed, slice by slice. Knobs: Speed, Size, Pitch, Smooth.",
            ],
          },
          {
            nom: ["Shuffle", "Shuffle"],
            quoi: [
              "Rejoue le passé dans le désordre. Potards : Size, Chance, Reverse, Range.",
              "Replays the past out of order. Knobs: Size, Chance, Reverse, Range.",
            ],
          },
          {
            nom: ["Scratch", "Scratch"],
            quoi: [
              "Va et vient sur la bande, comme un DJ. Potards : Rate, Depth, Shape, Smooth.",
              "Back and forth on the tape, like a DJ. Knobs: Rate, Depth, Shape, Smooth.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Hauteur", "Effects: Pitch"],
        reglages: [
          {
            nom: ["Pitch Shift", "Pitch Shift"],
            quoi: [
              "Monte ou descend la note. Potards : Semis, Fine, Grain, Spread.",
              "Moves the pitch up or down. Knobs: Semis, Fine, Grain, Spread.",
            ],
          },
          {
            nom: ["Robot", "Robot"],
            quoi: [
              "Un vocodeur : le son parle sur une note. Potards : Note, Shape, Shift, Res.",
              "A vocoder: the sound talks on a note. Knobs: Note, Shape, Shift, Res.",
            ],
          },
          {
            nom: ["FM", "FM"],
            quoi: [
              "Le son vibre à la vitesse d'une note : métal et cloches. Potards : Note, Amount, Self, Stereo.",
              "The sound vibrates at the speed of a note: metal and bells. Knobs: Note, Amount, Self, Stereo.",
            ],
          },
          {
            nom: ["Note Loop", "Note Loop"],
            quoi: [
              "Répète un morceau si court qu'il chante une note. Potards : Note, Length, Decay, Smooth.",
              "Repeats a piece so short that it sings a note. Knobs: Note, Length, Decay, Smooth.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Espace", "Effects: Space"],
        reglages: [
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "Des échos en mesure. Potards : Time, Feedback, Tone, Spread.",
              "Echoes in time. Knobs: Time, Feedback, Tone, Spread.",
            ],
          },
          {
            nom: ["Ping Pong", "Ping Pong"],
            quoi: [
              "Des échos qui rebondissent d'un côté à l'autre. Potards : Time, Feedback, Tone, Width.",
              "Echoes bouncing from side to side. Knobs: Time, Feedback, Tone, Width.",
            ],
          },
          {
            nom: ["Tape Echo", "Tape Echo"],
            quoi: [
              "Un écho à bande, chaud et flottant. Potards : Time, Feedback, Wow, Drive.",
              "A tape echo, warm and wobbly. Knobs: Time, Feedback, Wow, Drive.",
            ],
          },
          {
            nom: ["Back Echo", "Back Echo"],
            quoi: [
              "Des échos à l'envers. Potards : Time, Feedback, Tone, Spread.",
              "Backwards echoes. Knobs: Time, Feedback, Tone, Spread.",
            ],
          },
          {
            nom: ["Room", "Room"],
            quoi: [
              "Une pièce. Potards : Size, Decay, Damp, Pre.",
              "A room. Knobs: Size, Decay, Damp, Pre.",
            ],
          },
          {
            nom: ["LoFi Verb", "LoFi Verb"],
            quoi: [
              "Une reverb sale et étroite. Potards : Size, Decay, Crush, Tone.",
              "A dirty, narrow reverb. Knobs: Size, Decay, Crush, Tone.",
            ],
          },
          {
            nom: ["Void", "Void"],
            quoi: [
              "Une caverne sans fond. Potards : Size, Decay, Mod, Tone.",
              "A bottomless cave. Knobs: Size, Decay, Mod, Tone.",
            ],
          },
          {
            nom: ["Reflect", "Reflect"],
            quoi: [
              "Les murs tout près : claquement, tunnel, à l'envers. Potards : Size, Feedback, Shape, Width.",
              "Walls close by: slap, tunnel, reversed. Knobs: Size, Feedback, Shape, Width.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Spectre", "Effects: Spectrum"],
        reglages: [
          {
            nom: ["Spec Shift", "Spec Shift"],
            quoi: [
              "Déplace le spectre. Potards : Shift, Scale, Feedback, Tone.",
              "Moves the spectrum. Knobs: Shift, Scale, Feedback, Tone.",
            ],
          },
          {
            nom: ["Mirror", "Mirror"],
            quoi: [
              "Retourne le spectre autour d'une fréquence. Potards : Center, Amount, Tone.",
              "Flips the spectrum around a frequency. Knobs: Center, Amount, Tone.",
            ],
          },
          {
            nom: ["Spec Stretch", "Spec Stretch"],
            quoi: [
              "Écarte ou resserre les harmoniques. Potards : Stretch, Center, Tone.",
              "Spreads or squeezes the harmonics. Knobs: Stretch, Center, Tone.",
            ],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "Fige le son à l'instant du pas. Potards : Freeze, Decay, Shimmer, Tilt.",
              "Freezes the sound at the step. Knobs: Freeze, Decay, Shimmer, Tilt.",
            ],
          },
          {
            nom: ["Blur", "Blur"],
            quoi: [
              "Les instants se fondent les uns dans les autres. Potards : Amount, Tilt.",
              "Moments melt into each other. Knobs: Amount, Tilt.",
            ],
          },
          {
            nom: ["Zero", "Zero"],
            quoi: [
              "Une voix de machine, sur une seule note. Potards : Amount, Tone.",
              "A machine voice, on one note. Knobs: Amount, Tone.",
            ],
          },
          {
            nom: ["Whisper", "Whisper"],
            quoi: [
              "Le son devient un souffle. Potards : Amount, Tone.",
              "The sound turns into breath. Knobs: Amount, Tone.",
            ],
          },
          {
            nom: ["Spec Gate", "Spec Gate"],
            quoi: [
              "Enlève les faibles, ou les forts. Potards : Threshold, Invert, Tone.",
              "Removes the weak ones, or the strong ones. Knobs: Threshold, Invert, Tone.",
            ],
          },
          {
            nom: ["Scatter", "Scatter"],
            quoi: [
              "Éparpille le spectre au hasard. Potards : Amount, Range, Speed.",
              "Scatters the spectrum at random. Knobs: Amount, Range, Speed.",
            ],
          },
          {
            nom: ["Twist", "Twist"],
            quoi: [
              "Vrille les phases : ça tourbillonne. Potards : Amount, Rate.",
              "Twists the phases: it swirls. Knobs: Amount, Rate.",
            ],
          },
          {
            nom: ["Cascade", "Cascade"],
            quoi: [
              "Chaque fréquence a son propre écho. Potards : Time, Feedback, Tilt.",
              "Each frequency has its own echo. Knobs: Time, Feedback, Tilt.",
            ],
          },
          {
            nom: ["Corrupt", "Corrupt"],
            quoi: [
              "Comme un fichier abîmé. Potards : Holes, Smear, Rate.",
              "Like a damaged file. Knobs: Holes, Smear, Rate.",
            ],
          },
          {
            nom: ["Spec Verb", "Spec Verb"],
            quoi: [
              "Une reverb sans murs, faite du spectre. Potards : Decay, Bright, Attack, Haze.",
              "A reverb without walls, made of the spectrum. Knobs: Decay, Bright, Attack, Haze.",
            ],
          },
          {
            nom: ["Spec Comp", "Spec Comp"],
            quoi: [
              "Chaque fréquence compressée : tout sort devant. Potards : Amount, Speed, Tilt.",
              "Each frequency compressed: everything comes forward. Knobs: Amount, Speed, Tilt.",
            ],
          },
          {
            nom: ["Spec Wide", "Spec Wide"],
            quoi: [
              "Sème les fréquences à gauche et à droite. Potards : Amount, Size, Speed.",
              "Scatters the frequencies left and right. Knobs: Amount, Size, Speed.",
            ],
          },
          {
            nom: ["Stream", "Stream"],
            quoi: [
              "Un vieux fichier trop compressé, sous l'eau. Potards : Amount, Band, Dropouts.",
              "An old over-compressed file, under water. Knobs: Amount, Band, Dropouts.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Pompe de house", "House pumping"],
        [
          "Une place Gain, Env 1 en forme pompe sur Volume, longueur 1/4.",
          "One Gain slot, Env 1 with the pump shape on Volume, length 1/4.",
        ],
      ],
      [
        ["Filtre rythmé", "Rhythmic filter"],
        [
          "Une place Low Pass, Res 40 %, Env 1 en descente sur Cutoff.",
          "One Low Pass slot, Res 40 %, Env 1 falling on Cutoff.",
        ],
      ],
    ],
  },
  filter: {
    debut: [
      [
        "Clique + pour poser un filtre, puis choisis son type.",
        "Click + to add a filter, then pick its type.",
      ],
      [
        "Tire son point sur l'écran : de côté la fréquence, de haut en bas le gain.",
        "Drag its point on the screen: sideways for frequency, up and down for gain.",
      ],
      [
        "Molette sur le point : la pente. Cmd et tirer : la résonance.",
        "Wheel over the point: the slope. Cmd and drag: the resonance.",
      ],
      [
        "Pour le faire bouger, relie un LFO à Freq et règle sa durée.",
        "To make it move, link an LFO to Freq and set its length.",
      ],
    ],
    groupes: [
      {
        titre: ["Un filtre", "One filter"],
        reglages: [
          {
            nom: ["Type", "Type"],
            quoi: ["La forme du filtre.", "The shape of the filter."],
            choix: [
              {
                nom: "Low Pass",
                quoi: [
                  "garde les graves, enlève les aigus.",
                  "keeps the lows, removes the highs.",
                ],
              },
              {
                nom: "High Pass",
                quoi: [
                  "garde les aigus, enlève les graves.",
                  "keeps the highs, removes the lows.",
                ],
              },
              {
                nom: "Band Pass",
                quoi: [
                  "ne garde que ce qui est autour de la fréquence.",
                  "keeps only what's around the frequency.",
                ],
              },
              {
                nom: "Notch",
                quoi: [
                  "enlève seulement ce qui est autour.",
                  "removes only what's around it.",
                ],
              },
              {
                nom: "Bell",
                quoi: [
                  "monte ou creuse une bosse, comme un égaliseur.",
                  "raises or digs a bump, like an equalizer.",
                ],
              },
              {
                nom: "Low Shelf",
                quoi: [
                  "monte ou baisse tous les graves.",
                  "raises or lowers all the lows.",
                ],
              },
              {
                nom: "High Shelf",
                quoi: [
                  "monte ou baisse tous les aigus.",
                  "raises or lowers all the highs.",
                ],
              },
              {
                nom: "All Pass",
                quoi: [
                  "tourne la phase sans toucher au niveau. À doser avec Mix.",
                  "turns the phase without touching the level. Balance it with Mix.",
                ],
              },
              {
                nom: "Morph",
                quoi: [
                  "glisse d'un type à l'autre.",
                  "slides from one type to the other.",
                ],
              },
              {
                nom: "DJ",
                quoi: [
                  "un seul bouton : à gauche passe-bas, à droite passe-haut.",
                  "a single knob: low-pass on the left, high-pass on the right.",
                ],
              },
              {
                nom: "Comb",
                quoi: [
                  "une série de creux, un son de tube ou de flanger.",
                  "a series of notches, a tube or flanger sound.",
                ],
              },
              {
                nom: "Vowel",
                quoi: [
                  "fait parler le son, d'une voyelle à l'autre.",
                  "makes the sound talk, from one vowel to another.",
                ],
              },
              {
                nom: "Crush",
                quoi: [
                  "réduit la cadence du son, grain numérique.",
                  "lowers the sound's sample rate, digital grain.",
                ],
              },
              {
                nom: "Tilt Shelf",
                quoi: [
                  "penche tout le son autour de la fréquence : les graves d'un côté, les aigus de l'autre.",
                  "tilts the whole sound around the frequency: the lows one way, the highs the other.",
                ],
              },
              {
                nom: "Flat Tilt",
                quoi: [
                  "penche tout le spectre en ligne droite, plus clair ou plus sombre.",
                  "tilts the whole spectrum in a straight line, brighter or darker.",
                ],
              },
              {
                nom: "Brickwall",
                quoi: [
                  "coupe net, rien ne passe après la fréquence.",
                  "cuts dead, nothing gets past the frequency.",
                ],
              },
            ],
          },
          {
            nom: ["Freq, Res, Gain", "Freq, Res, Gain"],
            quoi: [
              "La fréquence où le filtre agit, la bosse autour, et ce qu'il monte ou enlève.",
              "The frequency the filter works at, the peak around it, and how much it boosts or cuts.",
            ],
          },
          {
            nom: ["Marche", "On/off"],
            quoi: [
              "Allume ou éteint ce filtre. Tu en as jusqu'à vingt-quatre, posés sur le même spectre.",
              "Turns this filter on or off. You have up to twenty-four, laid on the same spectrum.",
            ],
          },
          {
            nom: ["Pente", "Slope"],
            quoi: [
              "À quel point la coupe est raide. 6 dB est très doux, 96 dB très raide, Brickwall est un mur.",
              "How steep the cut is. 6 dB is very gentle, 96 dB very steep, Brickwall is a wall.",
            ],
            choix: [
              {
                nom: "6 dB",
                quoi: [
                  "à peine une pente, invisible.",
                  "hardly a slope, invisible.",
                ],
              },
              {
                nom: "12 dB",
                quoi: ["douce et naturelle.", "soft and natural."],
              },
              {
                nom: "18 dB",
                quoi: [
                  "douce, un peu plus décidée.",
                  "soft, a bit more decided.",
                ],
              },
              {
                nom: "24 dB",
                quoi: [
                  "franche, la pente d'un synthé.",
                  "firm, the slope of a synth.",
                ],
              },
              {
                nom: "30 dB",
                quoi: ["raide.", "steep."],
              },
              {
                nom: "36 dB",
                quoi: [
                  "raide, presque rien ne passe.",
                  "steep, almost nothing gets through.",
                ],
              },
              {
                nom: "48 dB",
                quoi: [
                  "très raide, une coupure de DJ.",
                  "very steep, a DJ cut.",
                ],
              },
              {
                nom: "72 dB",
                quoi: ["une falaise.", "a cliff."],
              },
              {
                nom: "96 dB",
                quoi: [
                  "une falaise, elle peut siffler.",
                  "a cliff, it can whistle.",
                ],
              },
            ],
          },
          {
            nom: ["Placement", "Placement"],
            quoi: [
              "Où ce filtre agit : toute la stéréo, un seul côté, le milieu ou les côtés.",
              "Where this filter acts: the whole stereo, one side only, the middle or the sides.",
            ],
            choix: [
              {
                nom: "Stereo",
                quoi: ["tout le son.", "the whole sound."],
              },
              {
                nom: "Left",
                quoi: ["seulement la gauche.", "only the left."],
              },
              {
                nom: "Right",
                quoi: ["seulement la droite.", "only the right."],
              },
              {
                nom: "Mid",
                quoi: [
                  "le centre : kick, basse, voix.",
                  "the centre: kick, bass, voice.",
                ],
              },
              {
                nom: "Side",
                quoi: [
                  "les côtés : largeur et réverbe.",
                  "the sides: width and reverb.",
                ],
              },
            ],
          },
          {
            nom: ["Morph", "Morph"],
            quoi: [
              "Passe d'un type de filtre à l'autre sans couture. En DJ : à gauche passe-bas, à droite passe-haut.",
              "Goes from one filter type to the other seamlessly. In DJ: low-pass on the left, high-pass on the right.",
            ],
          },
          {
            nom: ["Level", "Level"],
            quoi: [
              "Le volume de ce qui sort de ce filtre.",
              "The volume of what comes out of this filter.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "Décale le filtre entre la gauche et la droite.",
              "Offsets the filter between left and right.",
            ],
          },
          {
            nom: ["Écoute (casque)", "Listen (headphones)"],
            quoi: [
              "Écoute seulement la zone de ce filtre, le temps de trouver la bonne fréquence.",
              "Hear only this filter's zone, while you find the right frequency.",
            ],
          },
          {
            nom: ["Chemin", "Routing"],
            quoi: [
              "Série : un filtre après l'autre. Parallèle : tous côte à côte, puis additionnés. Paires : deux par deux.",
              "Serial: one filter after the other. Parallel: all side by side, then added up. Pairs: two by two.",
            ],
            choix: [
              {
                nom: "Série",
                quoi: [
                  "l'un après l'autre, comme un égaliseur.",
                  "one after the other, like an EQ.",
                ],
              },
              {
                nom: "Parallèle",
                quoi: [
                  "chacun part du son d'origine, puis on additionne.",
                  "each starts from the original sound, then they add up.",
                ],
              },
              {
                nom: "Paires",
                quoi: [
                  "deux par deux, puis additionnées.",
                  "two by two, then added.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["La dynamique", "Dynamics"],
        reglages: [
          {
            nom: ["Dyn", "Dyn"],
            quoi: [
              "Le gain du filtre bouge avec le volume du son : il s'ouvre ou se creuse seulement quand ça joue fort.",
              "The filter's gain moves with the volume of the sound: it opens or dips only when it plays loud.",
            ],
            usage: [
              "Creuse un médium qui agresse seulement quand il sort : le reste du temps, rien n'est touché.",
              "Dips a harsh midrange only when it jumps out: the rest of the time, nothing is touched.",
            ],
          },
          {
            nom: ["Thresh", "Thresh"],
            quoi: [
              "Le niveau à partir duquel Dynamics commence à agir.",
              "The level at which Dynamics starts to act.",
            ],
          },
          {
            nom: ["Auto", "Auto"],
            quoi: [
              "Le seuil se règle tout seul sur le niveau du son. Éteint, c'est Threshold qui décide.",
              "The threshold follows the level of the sound by itself. Off, Threshold decides.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que met la dynamique à réagir quand le son devient fort.",
              "How long the dynamics take to react when the sound gets loud.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met le filtre à revenir quand le son redescend.",
              "How long the filter takes to come back when the sound drops.",
            ],
          },
          {
            nom: ["Réagit à", "Reacts to"],
            quoi: [
              "Ce qui déclenche la dynamique de ce filtre.",
              "What triggers this filter's dynamics.",
            ],
            choix: [
              {
                nom: "Bande",
                quoi: [
                  "seulement le son autour de ce filtre.",
                  "only the sound around this filter.",
                ],
              },
            ],
          },
          {
            nom: ["Écoute", "Listens to"],
            quoi: [
              "Ce qui fait bouger le gain de ce filtre : le son de cette piste, ou celui d'une autre, ton kick par exemple.",
              "What moves this filter's gain: the sound of this track, or of another one, your kick for example.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "La dynamique n'écoute pas les graves sous cette fréquence. Le son, lui, ne change pas.",
              "The dynamics don't listen to the lows below this frequency. The sound itself doesn't change.",
            ],
          },
          {
            nom: ["High Cut", "High Cut"],
            quoi: [
              "La dynamique n'écoute pas les aigus au-dessus de cette fréquence. Le son, lui, ne change pas.",
              "The dynamics don't listen to the highs above this frequency. The sound itself doesn't change.",
            ],
          },
          {
            nom: ["Spectral", "Spectral"],
            quoi: [
              "Au lieu de bouger toute la bosse, seuls les pics qui dépassent bougent. Passe Filter EQ en Linear Phase.",
              "Instead of moving the whole bell, only the peaks that stick out move. Switches Filter EQ to Linear Phase.",
            ],
            usage: [
              "Idéal sur une voix ou une charley qui siffle : ça calme sans éteindre.",
              "Perfect on a voice or a whistling hat: it calms without dulling.",
            ],
          },
          {
            nom: ["Density", "Density"],
            quoi: [
              "La finesse du spectral. Peu : toute une région bouge ensemble. Beaucoup : chaque pic est traité à part.",
              "How fine the spectral is. Low: a whole region moves together. High: each peak is handled on its own.",
            ],
          },
          {
            nom: ["Tilt", "Tilt"],
            quoi: [
              "Le spectral compte les aigus plus fort, comme l'oreille. Éteint, les graves déclenchent plus souvent.",
              "The spectral counts the highs louder, like the ear. Off, the lows trigger more often.",
            ],
          },
        ],
      },
      {
        titre: ["Les LFO, les suiveurs, le pad", "LFOs, followers, pad"],
        reglages: [
          {
            nom: ["Steps", "Steps"],
            quoi: [
              "Combien de marches dans le dessin du LFO.",
              "How many steps in the LFO's drawing.",
            ],
          },
          {
            nom: ["Glide", "Glide"],
            quoi: [
              "Arrondit le passage d'une marche à la suivante.",
              "Rounds the move from one step to the next.",
            ],
          },
          {
            nom: ["Stereo", "Stereo"],
            quoi: [
              "Décale le LFO entre la gauche et la droite : le mouvement tourne autour de la tête.",
              "Offsets the LFO between left and right: the movement turns around your head.",
            ],
          },
          {
            nom: ["LFO 1 et 2", "LFO 1 and 2"],
            quoi: [
              "Qui relance l'autre : à chaque tour, le LFO qui mène remet l'autre à son départ. Les deux mouvements restent ensemble.",
              "Who restarts whom: on every cycle, the leading LFO sends the other back to its start. Both movements stay together.",
            ],
            usage: [
              "Donne-leur deux vitesses : le plus rapide repart avec le plus lent, et le dessin se répète.",
              "Give them two speeds: the faster one restarts with the slower one, and the pattern repeats.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: [
                  "chacun tourne à son rythme.",
                  "each one runs at its own pace.",
                ],
              },
              {
                nom: "1 > 2",
                quoi: [
                  "LFO 1 mène, LFO 2 repart avec lui.",
                  "LFO 1 leads, LFO 2 restarts with it.",
                ],
              },
              {
                nom: "2 > 1",
                quoi: [
                  "LFO 2 mène, LFO 1 repart avec lui.",
                  "LFO 2 leads, LFO 1 restarts with it.",
                ],
              },
            ],
          },
          {
            nom: ["Mode du suiveur", "Follower mode"],
            quoi: [
              "Niveau : suit le volume. Attaques : réagit surtout aux coups, un kick ou une caisse.",
              "Level: follows the volume. Transients: reacts mostly to hits, a kick or a snare.",
            ],
            choix: [
              {
                nom: "Niveau",
                quoi: [
                  "il suit le volume, en continu.",
                  "it follows the volume, continuously.",
                ],
              },
              {
                nom: "Attaques",
                quoi: [
                  "il ne bouge que sur les coups.",
                  "it only moves on the hits.",
                ],
              },
            ],
          },
          {
            nom: ["Sensitivity", "Sensitivity"],
            quoi: [
              "Combien le son pousse le suiveur. Monte si le filtre bouge peu.",
              "How hard the sound pushes the follower. Raise it if the filter barely moves.",
            ],
          },
          {
            nom: ["Sidechain", "Sidechain"],
            quoi: [
              "Ce que ce suiveur écoute : cette piste, ou une autre, ton kick par exemple.",
              "What this follower listens to: this track, or another one, your kick for example.",
            ],
          },
          {
            nom: ["Pad XY", "XY pad"],
            quoi: [
              "Une source de plus : ta main. Relie X et Y à deux réglages et joue-les ensemble.",
              "One more source: your hand. Link X and Y to two settings and play them together.",
            ],
          },
        ],
      },
      {
        titre: ["La sortie", "Output"],
        reglages: [
          {
            nom: ["Character", "Character"],
            quoi: [
              "La couleur ajoutée à la sortie de tous les filtres.",
              "The color added after all the filters.",
            ],
          },
          {
            nom: ["Clip", "Clip"],
            quoi: [
              "Arrondit ce qui dépasse : une grosse résonance ne passe jamais 0 dB.",
              "Rounds off what sticks out: a big resonance never goes over 0 dB.",
            ],
          },
          {
            nom: ["Auto Gain", "Auto Gain"],
            quoi: [
              "Rattrape le volume que les filtres ajoutent ou enlèvent, pour comparer à niveau égal.",
              "Makes up for the volume the filters add or remove, to compare at equal level.",
            ],
          },
          {
            nom: ["Scale", "Scale"],
            quoi: [
              "L'échelle de tous les gains à la fois. 0 % : la courbe est plate. 200 % : le double.",
              "The scale of all the gains at once. 0 %: the curve is flat. 200 %: double.",
            ],
          },
          {
            nom: ["Polarité", "Polarity"],
            quoi: [
              "Retourne le son : ce qui poussait tire. Utile quand deux micros se gênent.",
              "Flips the sound: what pushed now pulls. Useful when two mics get in each other's way.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "Décale ce qui sort de Filter EQ.",
              "Shifts what comes out of Filter EQ.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et le son filtré.",
              "The blend of the original and the filtered sound.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Comment les filtres se calculent : sans retard, au plus près de l'analogique, ou sans tourner la phase.",
              "How the filters are computed: with no delay, as close as possible to analog, or without turning the phase.",
            ],
            choix: [
              {
                nom: "Zero Latency",
                quoi: [
                  "aucun retard. Pour jouer en direct.",
                  "no delay. For playing live.",
                ],
              },
              {
                nom: "Natural Phase",
                quoi: [
                  "le son le plus proche de l'analogique, jusqu'en haut du spectre. Un tout petit retard.",
                  "the sound closest to analog, all the way up the spectrum. A very small delay.",
                ],
              },
              {
                nom: "Linear Phase",
                quoi: [
                  "la phase ne bouge pas, mais le retard est plus long. Pour un mix ou un master.",
                  "the phase doesn't move, but the delay is longer. For a mix or a master.",
                ],
              },
            ],
          },
          {
            nom: ["Résolution", "Resolution"],
            quoi: [
              "La finesse dans les graves en Linear Phase. Plus haut est plus précis, avec plus de retard.",
              "The precision in the lows in Linear Phase. Higher is more precise, with more delay.",
            ],
            choix: [
              {
                nom: "Low",
                quoi: [
                  "peu de retard, graves approximatifs.",
                  "little latency, rough lows.",
                ],
              },
              {
                nom: "Medium",
                quoi: ["le bon équilibre.", "the right balance."],
              },
              {
                nom: "High",
                quoi: [
                  "graves précis, plus de retard.",
                  "precise lows, more latency.",
                ],
              },
              {
                nom: "Very High",
                quoi: ["pour un master.", "for a master."],
              },
              {
                nom: "Maximum",
                quoi: [
                  "le plus fin, le plus long retard.",
                  "the finest, the longest latency.",
                ],
              },
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Montée avant le drop", "Rise before the drop"],
        [
          "High Pass 36 dB, Res 40 %, un LFO en dent de scie sur Freq, 8 mesures. Ou le preset Build Up.",
          "High Pass 36 dB, Res 40 %, a saw LFO on Freq, 8 bars. Or the Build Up preset.",
        ],
      ],
      [
        [
          "Basse qui laisse passer le kick",
          "Bass that makes room for the kick",
        ],
        [
          "Bell à 60 Hz, Dyn négatif, Écoute sur la piste du kick.",
          "Bell at 60 Hz, negative Dyn, listening to the kick track.",
        ],
      ],
    ],
  },
  disto: {
    debut: [
      [
        "Choisis un des six caractères (Warm, Punch, Tube, Bite, Crunch, Wreck).",
        "Pick one of the six characters (Warm, Punch, Tube, Bite, Crunch, Wreck).",
      ],
      [
        "Monte Drive jusqu'à entendre la couleur, ou tire la courbe vers le haut.",
        "Raise Drive until you hear the colour, or drag the curve up.",
      ],
      [
        "Laisse Auto allumé : le volume reste le même, tu juges le son.",
        "Keep Auto on: the volume stays the same, you judge the sound.",
      ],
      ["Dose avec le Mix de la sortie.", "Blend with the output Mix."],
    ],
    groupes: [
      {
        titre: ["Les caractères", "Characters"],
        reglages: [
          {
            nom: ["Warm", "Warm"],
            quoi: [
              "Une bande bien chaude. Elle épaissit et arrondit, sans jamais piquer.",
              "A nice hot tape. It thickens and rounds, never harsh.",
            ],
            usage: [
              "Sur une basse, un pad ou tout un groupe.",
              "On a bass, a pad or a whole group.",
            ],
          },
          {
            nom: ["Punch", "Punch"],
            quoi: [
              "Laisse claquer l'attaque, puis serre le reste.",
              "Lets the attack snap, then squeezes the rest.",
            ],
            usage: [
              "Sur un kick, une caisse, une boucle de batterie.",
              "On a kick, a snare, a drum loop.",
            ],
          },
          {
            nom: ["Tube", "Tube"],
            quoi: [
              "Une lampe poussée : ronde en bas, elle chante en montant.",
              "A pushed tube: round when low, it sings as it rises.",
            ],
            usage: [
              "Sur un synthé qui doit passer devant.",
              "On a synth that must come to the front.",
            ],
          },
          {
            nom: ["Bite", "Bite"],
            quoi: [
              "Coupe les sommets et ressort l'aigu. Net et mordant.",
              "Cuts the peaks and brings out the highs. Sharp and biting.",
            ],
            usage: [
              "Sur un lead, une ligne acide.",
              "On a lead, an acid line.",
            ],
          },
          {
            nom: ["Crunch", "Crunch"],
            quoi: [
              "Un ampli qui déborde, avec du grain partout.",
              "An overflowing amp, with grain everywhere.",
            ],
            usage: [
              "Sur une basse qui grogne ou une voix abîmée.",
              "On a growling bass or a damaged voice.",
            ],
          },
          {
            nom: ["Wreck", "Wreck"],
            quoi: [
              "Replie le son sur lui-même. Il ne reste plus grand-chose d'origine.",
              "Folds the sound onto itself. Not much of the original is left.",
            ],
            usage: [
              "Baisse Mix pour garder un peu du son propre dessous.",
              "Lower Mix to keep some of the clean sound underneath.",
            ],
          },
        ],
      },
      {
        titre: ["Un étage", "One stage"],
        reglages: [
          {
            nom: ["Étage", "Stage"],
            quoi: [
              "Allume ou éteint cet étage. Trois étages, chacun avec son circuit et son filtre.",
              "Turns this stage on or off. Three stages, each with its circuit and its filter.",
            ],
          },
          {
            nom: ["Circuit", "Circuit"],
            quoi: [
              "La machine qui sature. C'est elle qui donne le caractère : chaude, sale ou numérique.",
              "The machine that saturates. It gives the character: warm, dirty or digital.",
            ],
            choix: [
              {
                nom: "Triode",
                quoi: [
                  "lampe de préampli, ronde et chaude.",
                  "preamp tube, round and warm.",
                ],
              },
              {
                nom: "Pentode",
                quoi: [
                  "lampe de puissance, plus franche.",
                  "power tube, more direct.",
                ],
              },
              {
                nom: "Preamp",
                quoi: [
                  "un préampli de guitare, plusieurs lampes à la suite.",
                  "a guitar preamp, several tubes in a row.",
                ],
              },
              {
                nom: "Tape",
                quoi: [
                  "la bande : arrondit les coups et les aigus.",
                  "tape: rounds the hits and the highs.",
                ],
              },
              {
                nom: "Console",
                quoi: [
                  "une grosse console, à peine de grain.",
                  "a big console, barely any grain.",
                ],
              },
              {
                nom: "Germanium",
                quoi: [
                  "un vieux transistor, doux et un peu de travers.",
                  "an old transistor, soft and a little crooked.",
                ],
              },
              {
                nom: "Iron",
                quoi: [
                  "un transformateur, épaissit les graves.",
                  "a transformer, thickens the lows.",
                ],
              },
              {
                nom: "Screamer",
                quoi: [
                  "la pédale verte, tout dans le médium.",
                  "the green pedal, all in the mids.",
                ],
              },
              {
                nom: "Rodent",
                quoi: [
                  "pédale mordante, dure et nerveuse.",
                  "a biting pedal, hard and nervous.",
                ],
              },
              {
                nom: "Muff",
                quoi: [
                  "un mur de fuzz qui tient longtemps.",
                  "a wall of fuzz that holds for a long time.",
                ],
              },
              {
                nom: "Fuzz",
                quoi: ["sale et déchiré.", "dirty and torn."],
              },
              {
                nom: "Octave",
                quoi: [
                  "une octave de plus sort du fuzz.",
                  "an extra octave comes out of the fuzz.",
                ],
              },
              {
                nom: "Redline",
                quoi: [
                  "une table de mixage dans le rouge.",
                  "a mixing desk in the red.",
                ],
              },
              {
                nom: "Diode",
                quoi: [
                  "les sons faibles disparaissent, les forts grincent.",
                  "quiet sounds disappear, loud ones grind.",
                ],
              },
              {
                nom: "Clip",
                quoi: ["coupe net les sommets.", "cuts the peaks clean off."],
              },
              {
                nom: "Sine",
                quoi: [
                  "arrondit, puis retourne l'onde.",
                  "rounds, then turns the wave back.",
                ],
              },
              {
                nom: "Fold",
                quoi: [
                  "replie les sommets sur eux-mêmes.",
                  "folds the peaks onto themselves.",
                ],
              },
              {
                nom: "Rectify",
                quoi: [
                  "retourne la moitié du son vers le haut.",
                  "flips half of the sound upward.",
                ],
              },
              {
                nom: "Crush",
                quoi: [
                  "moins de bits et de cadence.",
                  "fewer bits and a lower rate.",
                ],
              },
              {
                nom: "Fractal",
                quoi: ["des plis dans les plis.", "folds inside folds."],
              },
              {
                nom: "Shards",
                quoi: ["des éclats de son cassé.", "shards of broken sound."],
              },
              {
                nom: "Static",
                quoi: [
                  "du parasite qui suit le son.",
                  "interference that follows the sound.",
                ],
              },
              {
                nom: "Warm",
                quoi: [
                  "une bande chaude, épaisse et douce.",
                  "a hot tape, thick and soft.",
                ],
              },
              {
                nom: "Punch",
                quoi: [
                  "l'attaque claque, le reste est serré.",
                  "the attack snaps, the rest is squeezed.",
                ],
              },
              {
                nom: "Tube",
                quoi: [
                  "une lampe poussée, qui chante.",
                  "a pushed tube that sings.",
                ],
              },
              {
                nom: "Bite",
                quoi: [
                  "net et mordant, tout dans l'aigu.",
                  "sharp and biting, all in the highs.",
                ],
              },
              {
                nom: "Crunch",
                quoi: ["un ampli qui déborde.", "an overflowing amp."],
              },
              {
                nom: "Wreck",
                quoi: [
                  "le son se replie sur lui-même.",
                  "the sound folds onto itself.",
                ],
              },
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Combien le son pousse dans le circuit. Plus tu montes, plus il sature.",
              "How hard the sound pushes into the circuit. The higher you go, the more it saturates.",
            ],
            usage: [
              "Peu : le son devient dense et présent. Beaucoup : il s'écrase et bave.",
              "A little: the sound gets dense and present. A lot: it flattens and drools.",
            ],
          },
          {
            nom: ["Bias", "Bias"],
            quoi: [
              "Décale le son dans le circuit : un côté sature avant l'autre. Plus d'harmoniques paires, jusqu'au son cassé.",
              "Shifts the sound inside the circuit: one side saturates before the other. More even harmonics, up to a broken sound.",
            ],
          },
          {
            nom: ["Dyn", "Dyn"],
            quoi: [
              "À gauche, écrase les coups avant de saturer. À droite, les fait ressortir.",
              "On the left, squashes the hits before saturating. On the right, brings them out.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Penche le son avant le circuit : plus de grave ou plus d'aigu à saturer.",
              "Tilts the sound before the circuit: more lows or more highs to saturate.",
            ],
          },
          {
            nom: ["Filtre", "Filter"],
            quoi: [
              "Un filtre pour cet étage seulement, avant ou après le circuit.",
              "A filter for this stage only, before or after the circuit.",
            ],
            choix: [
              {
                nom: "Low Pass",
                quoi: [
                  "garde les graves, enlève les aigus.",
                  "keeps the lows, removes the highs.",
                ],
              },
              {
                nom: "High Pass",
                quoi: [
                  "garde les aigus, enlève les graves.",
                  "keeps the highs, removes the lows.",
                ],
              },
              {
                nom: "Band Pass",
                quoi: [
                  "ne garde que ce qui est autour de la fréquence.",
                  "keeps only what's around the frequency.",
                ],
              },
              {
                nom: "Notch",
                quoi: [
                  "enlève seulement ce qui est autour.",
                  "removes only what's around it.",
                ],
              },
              {
                nom: "Peak",
                quoi: [
                  "monte une bosse : elle sature en premier.",
                  "raises a bump: it saturates first.",
                ],
              },
              {
                nom: "Comb",
                quoi: [
                  "une série de creux, un son de tube ou de flanger.",
                  "a series of notches, a tube or flanger sound.",
                ],
              },
              {
                nom: "Resample",
                quoi: [
                  "un vieux sampler, des reflets dans l'aigu.",
                  "an old sampler, reflections up high.",
                ],
              },
            ],
          },
          {
            nom: ["Après", "Post"],
            quoi: [
              "Allumé : le filtre passe après le circuit et l'adoucit. Éteint : avant, il choisit ce qui sature.",
              "On: the filter comes after the circuit and softens it. Off: before, it chooses what saturates.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: ["Écoute cet étage seul.", "Hear this stage alone."],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son qui entre dans l'étage et celui qui en sort.",
              "The mix between the sound going into the stage and the one coming out.",
            ],
            usage: [
              "Vers 30 %, le son d'origine garde ses attaques et la saturation passe dessous.",
              "Around 30%, the original keeps its attacks and the saturation sits underneath.",
            ],
          },
          {
            nom: ["Level", "Level"],
            quoi: [
              "Le volume à la sortie de cet étage, donc ce qui pousse le suivant.",
              "The volume at the output of this stage, so what pushes the next one.",
            ],
          },
        ],
      },
      {
        titre: ["La chaîne", "The chain"],
        reglages: [
          {
            nom: ["Chemin", "Routing"],
            quoi: [
              "Série : un étage après l'autre. Parallèle : côte à côte. Bandes : grave, médium, aigu. Mid Side : le milieu et les côtés. Boucle : le troisième tourne dans le retour.",
              "Serial: one stage after the other. Parallel: side by side. Bands: low, mid, high. Mid Side: the middle and the sides. Loop: the third runs in the feedback.",
            ],
            choix: [
              {
                nom: "Série",
                quoi: [
                  "un étage après l'autre, de plus en plus sale.",
                  "one stage after another, dirtier and dirtier.",
                ],
              },
              {
                nom: "Parallèle",
                quoi: [
                  "trois saturations côte à côte, puis mélangées.",
                  "three saturations side by side, then mixed.",
                ],
              },
              {
                nom: "Bandes",
                quoi: [
                  "grave, médium, aigu : chacun sa saturation.",
                  "low, mid, high: each its own saturation.",
                ],
              },
              {
                nom: "Mid Side",
                quoi: [
                  "le milieu et les côtés, séparément.",
                  "the middle and the sides, separately.",
                ],
              },
              {
                nom: "Boucle",
                quoi: [
                  "le troisième étage tourne dans le retour.",
                  "the third stage turns inside the feedback.",
                ],
              },
            ],
          },
          {
            nom: ["Coupure grave", "Low crossover"],
            quoi: [
              "Sous cette fréquence, le son va dans l'étage des graves.",
              "Below this frequency, the sound goes to the lows' stage.",
            ],
          },
          {
            nom: ["Coupure aiguë", "High crossover"],
            quoi: [
              "Au-dessus de cette fréquence, le son va dans l'étage des aigus.",
              "Above this frequency, the sound goes to the highs' stage.",
            ],
          },
          {
            nom: ["Punish", "Punish"],
            quoi: [
              "Ajoute 20 dB à l'entrée d'un coup. Pour quand ce n'est jamais assez.",
              "Adds 20 dB at the input at once. For when it's never enough.",
            ],
          },
          {
            nom: ["Thump", "Thump"],
            quoi: [
              "Une bosse sous la coupure des graves : l'épaisseur revient.",
              "A bump under the low cut: the weight comes back.",
            ],
          },
          {
            nom: ["Low cut", "Low cut"],
            quoi: [
              "Enlève les graves avant de saturer. Les basses restent propres.",
              "Removes the lows before saturating. The bass stays clean.",
            ],
            usage: [
              "80 à 120 Hz : la basse reste ronde, seul le reste grogne.",
              "80 to 120 Hz: the bass stays round, only the rest growls.",
            ],
          },
          {
            nom: ["High cut", "High cut"],
            quoi: [
              "Enlève les aigus après la saturation. Calme ce qui pique.",
              "Removes the highs after the saturation. Calms what stings.",
            ],
          },
          {
            nom: ["Steep", "Steep"],
            quoi: [
              "La coupure des aigus devient bien plus raide.",
              "The high cut gets much steeper.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Penche le son : plus grave à gauche, plus clair à droite.",
              "Tilts the sound: deeper on the left, brighter on the right.",
            ],
          },
          {
            nom: ["Support", "Medium"],
            quoi: [
              "Le son est posé sur un support avant de sortir, avec ses défauts.",
              "The sound is laid on a medium before going out, flaws included.",
            ],
            choix: [
              {
                nom: "Direct",
                quoi: [
                  "aucun support, le son tel quel.",
                  "no medium, the sound as it is.",
                ],
              },
              {
                nom: "Cassette",
                quoi: [
                  "une cassette, qui flotte et étouffe un peu.",
                  "a cassette, that floats and muffles a bit.",
                ],
              },
              {
                nom: "Vinyl",
                quoi: [
                  "un disque, avec son grain.",
                  "a record, with its grain.",
                ],
              },
              {
                nom: "12 Bit",
                quoi: ["un vieux sampler.", "an old sampler."],
              },
              {
                nom: "Radio",
                quoi: [
                  "une petite radio, tout dans le médium.",
                  "a small radio, all in the mids.",
                ],
              },
            ],
          },
          {
            nom: ["Comp", "Comp"],
            quoi: [
              "Un compresseur à la fin, pour tenir tout ça ensemble.",
              "A compressor at the end, to hold it all together.",
            ],
          },
          {
            nom: ["Sans les graves", "Lows left out"],
            quoi: [
              "Le compresseur n'écoute pas les graves : ton kick ne fait plus pomper le reste.",
              "The compressor doesn't hear the lows: your kick no longer pumps the rest.",
            ],
          },
          {
            nom: ["Auto", "Auto"],
            quoi: [
              "Garde le même volume quand tu montes Drive. Tu entends la couleur, pas juste plus fort.",
              "Keeps the same volume when you raise Drive. You hear the color, not just louder.",
            ],
          },
          {
            nom: ["Ceiling", "Ceiling"],
            quoi: [
              "Le son ne dépasse jamais 0 dB en sortant.",
              "The sound never goes over 0 dB on its way out.",
            ],
          },
          {
            nom: ["Qualité", "Quality"],
            quoi: [
              "Combien de fois plus vite les circuits calculent. Plus haut : moins de sifflements parasites dans l'aigu, plus de processeur.",
              "How many times faster the circuits compute. Higher: fewer stray whistles in the highs, more processor.",
            ],
          },
          {
            nom: ["Phase linéaire", "Linear phase"],
            quoi: [
              "Garde les attaques parfaitement alignées, au prix d'un peu de retard, que Sonaa Studio compense.",
              "Keeps attacks perfectly aligned, at the cost of a little delay, which Sonaa Studio compensates.",
            ],
          },
        ],
      },
      {
        titre: ["La modulation et la boucle", "Modulation and loop"],
        reglages: [
          {
            nom: ["Sidechain", "Sidechain"],
            quoi: [
              "Ce que le suiveur écoute : cette piste, ou une autre.",
              "What the follower listens to: this track, or another one.",
            ],
          },
          {
            nom: ["Sensitivity", "Sensitivity"],
            quoi: [
              "Combien le son pousse le suiveur. Monte si ça bouge peu.",
              "How hard the sound pushes the follower. Raise it if it barely moves.",
            ],
          },
          {
            nom: ["Hasard", "Noise"],
            quoi: [
              "La sorte de hasard qui bouge les réglages.",
              "The kind of chance that moves the settings.",
            ],
            choix: [
              {
                nom: "Wander",
                quoi: ["un hasard lent et lisse.", "slow, smooth chance."],
              },
              {
                nom: "Crackle",
                quoi: [
                  "des craquements, rares et secs.",
                  "crackles, rare and dry.",
                ],
              },
              {
                nom: "Brown",
                quoi: ["un grondement qui dérive.", "a rumble that drifts."],
              },
            ],
          },
          {
            nom: ["Vitesse du hasard", "Noise rate"],
            quoi: [
              "Combien de fois par seconde il change.",
              "How many times per second it changes.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Combien du son saturé revient dans l'entrée. Plus haut, elle chante toute seule.",
              "How much of the saturated sound returns to the input. Higher, it sings by itself.",
            ],
          },
          {
            nom: ["Accord de la boucle", "Loop tuning"],
            quoi: [
              "Temps : en millisecondes. Tempo : calée sur la Session. Note : elle chante cette note.",
              "Time: in milliseconds. Tempo: locked to the Session. Note: it sings that note.",
            ],
            choix: [
              {
                nom: "Temps",
                quoi: ["en millisecondes, libre.", "in milliseconds, free."],
              },
              {
                nom: "Tempo",
                quoi: ["calée sur la Session.", "in time with the Session."],
              },
              {
                nom: "Note",
                quoi: [
                  "elle chante la note que tu choisis.",
                  "it sings the note you choose.",
                ],
              },
            ],
          },
          {
            nom: ["Couleur de la boucle", "Loop colour"],
            quoi: [
              "La zone du spectre qui revient le plus.",
              "The zone of the spectrum that returns the most.",
            ],
          },
          {
            nom: ["Largeur de la boucle", "Loop width"],
            quoi: [
              "Étroite, elle siffle une seule note. Large, tout le son revient.",
              "Narrow, it whistles a single note. Wide, the whole sound returns.",
            ],
          },
          {
            nom: ["Invert", "Invert"],
            quoi: [
              "La boucle revient à l'envers : un autre timbre, plus creux.",
              "The loop returns upside down: another timbre, more hollow.",
            ],
          },
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "La boucle se tait quand plus rien n'entre.",
              "The loop goes quiet when nothing comes in.",
            ],
          },
          {
            nom: ["Les liaisons", "Links"],
            quoi: [
              "Tout ce que les sources font bouger. Tire la dose, la croix enlève.",
              "Everything the sources move. Drag the amount, the cross removes it.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Batterie qui colle", "Glued drums"],
        [
          "Warm, Drive 20 dB, Comp 30 %, Mix 60 %.",
          "Warm, Drive 20 dB, Comp 30 %, Mix 60 %.",
        ],
      ],
      [
        ["Basse grondante, sub propre", "Growling bass, clean sub"],
        [
          "Chemin Bandes, sature le médium, laisse les graves.",
          "Bands routing, drive the mids, leave the lows.",
        ],
      ],
    ],
  },
  hell: {
    debut: [
      [
        "Pars d'un preset : Hell surprend vite.",
        "Start from a preset: Hell gets wild fast.",
      ],
      [
        "Shift décale chaque écho un peu plus haut ou plus bas.",
        "Shift moves each echo a little higher or lower.",
      ],
      [
        "Feedback dit combien de tours fait la spirale.",
        "Feedback says how many turns the spiral makes.",
      ],
      [
        "Baisse Mix : à 20 ou 30 %, le son reste reconnaissable.",
        "Lower Mix: at 20 to 30 % the sound stays recognisable.",
      ],
    ],
    groupes: [
      {
        titre: ["La spirale", "The spiral"],
        reglages: [
          {
            nom: ["Shift", "Shift"],
            quoi: [
              "Décale toutes les fréquences du même nombre de Hz. Un peu : ça tourne. Beaucoup : plus rien n'est juste, c'est l'enfer.",
              "Shifts every frequency by the same number of Hz. A little: it turns. A lot: nothing is in tune anymore, it's hell.",
            ],
          },
          {
            nom: ["Plage", "Range"],
            quoi: ["Jusqu'où Shift peut aller.", "How far Shift can go."],
            choix: [
              {
                nom: "FINE",
                quoi: [
                  "de 0 à 200 Hz, pour la dérive et les battements.",
                  "0 to 200 Hz, for drift and beating.",
                ],
              },
              {
                nom: "WIDE",
                quoi: [
                  "jusqu'à plusieurs kHz, pour tout casser.",
                  "up to several kHz, to break everything.",
                ],
              },
              {
                nom: "SYNC",
                quoi: [
                  "le décalage bat sur le tempo.",
                  "the shift beats with the tempo.",
                ],
              },
              {
                nom: "MIDI",
                quoi: [
                  "la note que tu joues fixe le décalage.",
                  "the note you play sets the shift.",
                ],
              },
            ],
          },
          {
            nom: ["Sideband", "Sideband"],
            quoi: [
              "Les échos montent d'un côté, descendent de l'autre. Au centre : les deux.",
              "The echoes go up on one side, down on the other. In the center: both.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Combien de tours fait le son. À chaque tour, il est décalé encore.",
              "How many rounds the sound makes. On each one, it is shifted again.",
            ],
            usage: [
              "Haut, avec un petit Shift : la chute sans fin des breaks.",
              "High, with a small Shift: the endless fall of breakdowns.",
            ],
          },
          {
            nom: ["Temps", "Time"],
            quoi: [
              "L'écart entre deux tours de la spirale, calé sur le tempo.",
              "The gap between two rounds of the spiral, in time with the tempo.",
            ],
          },
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Allumé : les échos tombent sur le tempo. Éteint : en millisecondes.",
              "On: the echoes land on the tempo. Off: in milliseconds.",
            ],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Où commence le décalage. Avec Shift à zéro, c'est un phaser figé.",
              "Where the shift starts. With Shift at zero, it is a frozen phaser.",
            ],
          },
          {
            nom: ["Cross", "Cross"],
            quoi: ["Chaque écho change de côté.", "Each echo changes side."],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "Fige la spirale : ce qui tourne continue de tourner.",
              "Freezes the spiral: what is turning keeps turning.",
            ],
          },
        ],
      },
      {
        titre: ["La couleur", "Colour"],
        reglages: [
          {
            nom: ["Smear", "Smear"],
            quoi: [
              "Étale chaque écho jusqu'à en faire un nuage.",
              "Spreads each echo until it becomes a cloud.",
            ],
          },
          {
            nom: ["Spread", "Spread"],
            quoi: [
              "Décale la gauche et la droite en sens contraires. Très large.",
              "Shifts left and right in opposite directions. Very wide.",
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Une lampe dans la boucle : chaque tour est plus sale.",
              "A tube in the loop: each round is dirtier.",
            ],
          },
          {
            nom: ["Env > shift", "Env > shift"],
            quoi: [
              "Le volume du son pousse Shift : plus tu joues fort, plus ça décale.",
              "The sound's volume pushes Shift: the louder you play, the more it shifts.",
            ],
          },
          {
            nom: ["Anti refl", "Anti refl"],
            quoi: [
              "Empêche les fréquences de rebondir sous zéro : la descente reste propre.",
              "Keeps frequencies from bouncing back below zero: the descent stays clean.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: ["La largeur des échos.", "How wide the echoes are."],
          },
        ],
      },
      {
        titre: ["Filtres et LFO", "Filters and LFO"],
        reglages: [
          {
            nom: ["High pass", "High pass"],
            quoi: [
              "Enlève les graves à chaque tour : la spirale s'amincit.",
              "Removes lows on each round: the spiral gets thinner.",
            ],
          },
          {
            nom: ["Low pass", "Low pass"],
            quoi: [
              "Enlève les aigus à chaque tour : la spirale s'éloigne.",
              "Removes highs on each round: the spiral moves away.",
            ],
          },
          {
            nom: ["Forme du LFO", "LFO shape"],
            quoi: [
              "Le dessin du mouvement : rond, en pente, carré ou au hasard.",
              "The drawing of the movement: round, sloped, square or random.",
            ],
          },
          {
            nom: ["Vitesse du LFO", "LFO speed"],
            quoi: [
              "La durée d'un tour : lente, une respiration ; rapide, un tremblement.",
              "The length of one cycle: slow, it breathes; fast, it trembles.",
            ],
          },
          {
            nom: ["Sync du LFO", "LFO sync"],
            quoi: ["Cale ce LFO sur le tempo.", "Locks this LFO to the tempo."],
          },
          {
            nom: ["Amount", "Amount"],
            quoi: ["La force du LFO de Hell.", "The strength of Hell's LFO."],
          },
          {
            nom: ["Stéréo du LFO", "LFO stereo"],
            quoi: [
              "Le LFO bouge en sens contraires à gauche et à droite.",
              "The LFO moves in opposite ways left and right.",
            ],
          },
          {
            nom: ["Cible", "Target"],
            quoi: [
              "Ce que le LFO de Hell fait bouger.",
              "What Hell's LFO moves.",
            ],
            choix: [
              {
                nom: "FREQ",
                quoi: [
                  "la hauteur du décalage, une sirène.",
                  "the amount of shift, a siren.",
                ],
              },
              {
                nom: "PHASE",
                quoi: [
                  "la phase, un phaser qui tourne.",
                  "the phase, a turning phaser.",
                ],
              },
              {
                nom: "LOW-PASS",
                quoi: [
                  "le filtre, les échos s'ouvrent et se ferment.",
                  "the filter, the echoes open and close.",
                ],
              },
              {
                nom: "DELAY",
                quoi: [
                  "le temps, la hauteur se tord.",
                  "the time, the pitch bends.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["Entrée et sortie", "In and out"],
        reglages: [
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "La part d'enfer dans le son.",
              "How much hell in the sound.",
            ],
          },
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau qui entre dans l'effet.",
              "The level going into the effect.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Montée d’enfer", "Hell riser"],
        [
          "Shift +30 Hz, Feedback 75 %, Temps 1/16, puis coupe au drop.",
          "Shift +30 Hz, Feedback 75 %, Time 1/16, then cut at the drop.",
        ],
      ],
      [
        ["Léger flottement", "Gentle drift"],
        [
          "Range Fine, Shift 2 Hz, Feedback 30 %, Mix 25 %.",
          "Fine range, Shift 2 Hz, Feedback 30 %, Mix 25 %.",
        ],
      ],
    ],
  },
  vocoder: {
    debut: [
      [
        "Pose Vocoder sur la piste qui parle (voix, ou batterie).",
        "Put Vocoder on the track that talks (voice, or drums).",
      ],
      [
        "Choisis Carrier : le son que la voix fait parler. Drone n'a rien à brancher.",
        "Pick the Carrier: the sound the voice makes talk. Drone needs no wiring.",
      ],
      [
        "Mets Root sur la note de ton morceau.",
        "Set Root to the key of your track.",
      ],
      [
        "Bands pour la netteté, Formant pour la taille de la bouche.",
        "Bands for clarity, Formant for the size of the mouth.",
      ],
    ],
    groupes: [
      {
        titre: ["Le son qui parle", "The carrier"],
        reglages: [
          {
            nom: ["Carrier", "Carrier"],
            quoi: [
              "Le son que la voix fait parler.",
              "The sound that the voice makes talk.",
            ],
            usage: [
              "Une boucle de batterie marche aussi bien qu'une voix : elle joue l'accord.",
              "A drum loop works as well as a voice: it plays the chord.",
            ],
            choix: [
              {
                nom: "Drone",
                quoi: [
                  "un accord tenu tout seul : rien à brancher.",
                  "a chord held by itself: nothing to set up.",
                ],
              },
              {
                nom: "Notes",
                quoi: [
                  "les notes que tu joues, sur cette piste ou une autre.",
                  "the notes you play, on this track or another.",
                ],
              },
              {
                nom: "Track",
                quoi: [
                  "le son d'une autre piste.",
                  "the sound of another track.",
                ],
              },
              {
                nom: "Noise",
                quoi: [
                  "du souffle : la voix chuchote.",
                  "breath: the voice whispers.",
                ],
              },
            ],
          },
          {
            nom: ["L’autre piste", "The other track"],
            quoi: [
              "D'où viennent les notes, ou le son que la voix fait parler.",
              "Where the notes come from, or the sound that the voice makes talk.",
            ],
            usage: [
              "Un synthé tenu sur une autre piste, coupé là-bas : on ne l'entend que par la voix.",
              "A held synth on another track, silenced there: you only hear it through the voice.",
            ],
          },
          {
            nom: ["Root", "Root"],
            quoi: [
              "La note tenue par Drone. Mets celle de ton morceau.",
              "The note that Drone holds. Set the one of your track.",
            ],
          },
          {
            nom: ["Octave", "Octave"],
            quoi: [
              "La hauteur de l'accord tenu. Bas : un robot grave. Haut : fin et brillant.",
              "How high the held chord sits. Low: a deep robot. High: thin and bright.",
            ],
          },
          {
            nom: ["Chord", "Chord"],
            quoi: [
              "L'accord que la voix fait chanter.",
              "The chord that the voice makes sing.",
            ],
            choix: [
              {
                nom: "Note",
                quoi: ["une seule note, monotone.", "a single note, monotone."],
              },
              {
                nom: "Octaves",
                quoi: [
                  "la note sur trois octaves.",
                  "the note over three octaves.",
                ],
              },
              {
                nom: "Fifth",
                quoi: [
                  "note et quinte : dur, ni gai ni triste.",
                  "note and fifth: hard, neither happy nor sad.",
                ],
              },
              {
                nom: "Minor",
                quoi: ["mineur, sombre.", "minor, dark."],
              },
              {
                nom: "Minor 7",
                quoi: [
                  "mineur et sa septième : plus doux.",
                  "minor with its seventh: softer.",
                ],
              },
              {
                nom: "Minor 9",
                quoi: ["mineur, le plus riche.", "minor, the richest."],
              },
              {
                nom: "Major",
                quoi: ["majeur, clair.", "major, bright."],
              },
              {
                nom: "Sus 4",
                quoi: [
                  "en suspens : il attend la suite.",
                  "suspended: it waits for what comes next.",
                ],
              },
            ],
          },
          {
            nom: ["Shape", "Shape"],
            quoi: [
              "L'onde de l'accord : de la dent de scie, pleine, au carré, creux.",
              "The wave of the chord: from the saw, full, to the square, hollow.",
            ],
            usage: [
              "Le carré fait le robot de l'électro du début des années 80.",
              "The square makes the robot of early 80s electro.",
            ],
          },
          {
            nom: ["Detune", "Detune"],
            quoi: [
              "Désaccorde trois copies de chaque note, une par côté : le chœur devient large.",
              "Detunes three copies of each note, one per side: the choir gets wide.",
            ],
            usage: [
              "À zéro, une voix de machine, toute droite.",
              "At zero, a machine voice, dead straight.",
            ],
          },
          {
            nom: ["Noise", "Noise"],
            quoi: [
              "Ajoute du souffle à l'accord : les mots se comprennent mieux.",
              "Adds breath to the chord: the words are easier to make out.",
            ],
          },
          {
            nom: ["Air", "Air"],
            quoi: [
              "Sur les s et les ch, l'accord cède la place à du souffle : la voix reste une voix.",
              "On s and sh, the chord gives way to breath: the voice stays a voice.",
            ],
            usage: [
              "À zéro sur une batterie, sinon les charlestons soufflent.",
              "At zero on drums, otherwise the hi-hats hiss.",
            ],
          },
        ],
      },
      {
        titre: ["La bouche", "The mouth"],
        reglages: [
          {
            nom: ["L’écran", "The screen"],
            quoi: [
              "Chaque barre est une bande de la voix. Elle s'ouvre avec ce que la voix laisse passer de l'autre son ; fermée, il reste les lèvres. Tire de côté pour déplacer la bouche, de haut en bas pour élargir les bandes.",
              "Each bar is a band of the voice. It opens with what the voice lets through of the other sound; closed, only the lips remain. Drag sideways to move the mouth, up and down to widen the bands.",
            ],
          },
          {
            nom: ["Bands", "Bands"],
            quoi: [
              "En combien de bandes la voix est découpée. Peu : une machine. Beaucoup : on comprend chaque mot.",
              "How many bands the voice is cut into. Few: a machine. Many: every word is clear.",
            ],
            usage: [
              "16 à 20 pour le son des disques, 40 pour garder la voix.",
              "16 to 20 for the sound of records, 40 to keep the voice.",
            ],
          },
          {
            nom: ["Bandwidth", "Bandwidth"],
            quoi: [
              "La largeur de chaque bande. Étroites : elles sifflent. Larges : tout se fond.",
              "How wide each band is. Narrow: they whistle. Wide: everything blends.",
            ],
          },
          {
            nom: ["Formant", "Formant"],
            quoi: [
              "Déplace la bouche sans changer la note : vers le haut, petite et pincée ; vers le bas, un géant.",
              "Moves the mouth without changing the note: up, small and pinched; down, a giant.",
            ],
            usage: [
              "Un LFO lent dessus fait bouger une nappe comme une bouche.",
              "A slow LFO on it makes a pad move like a mouth.",
            ],
          },
          {
            nom: ["Tilt", "Tilt"],
            quoi: [
              "Penche le tout vers les graves ou vers les aigus.",
              "Tips the whole towards the lows or the highs.",
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: [
              "Où commence la première bande. En dessous, plus rien ne passe.",
              "Where the first band starts. Below it, nothing goes through.",
            ],
            usage: [
              "Vers 200 Hz, la basse du morceau garde sa place.",
              "Around 200 Hz, the bass of the track keeps its room.",
            ],
          },
          {
            nom: ["High", "High"],
            quoi: [
              "Où finit la dernière bande. Plus bas, le son se ferme comme une radio.",
              "Where the last band ends. Lower, the sound closes like a radio.",
            ],
          },
          {
            nom: ["Enhance", "Enhance"],
            quoi: [
              "Met toutes les bandes de l'autre son à la même force : les mots sortent même d'un son sombre.",
              "Brings all the bands of the other sound to the same strength: the words come out even of a dark sound.",
            ],
            usage: [
              "À zéro, l'autre son garde sa couleur.",
              "At zero, the other sound keeps its colour.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que met chaque bande à s'ouvrir. Court : les consonnes claquent. Long : tout devient mou.",
              "How long each band takes to open. Short: the consonants snap. Long: everything goes soft.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met chaque bande à se fermer. Court : sec. Long : la voix fond et traîne.",
              "How long each band takes to close. Short: dry. Long: the voice melts and lingers.",
            ],
            usage: [
              "Plus de 500 ms : une batterie devient une nappe.",
              "Over 500 ms: drums become a pad.",
            ],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "Garde la bouche comme elle est : la voyelle tient tant que c'est allumé.",
              "Keeps the mouth as it is: the vowel holds as long as it is on.",
            ],
            usage: [
              "Allume-le sur une syllabe, puis joue avec Formant.",
              "Turn it on during a syllable, then play with Formant.",
            ],
          },
        ],
      },
      {
        titre: ["La sortie", "Output"],
        reglages: [
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre la voix d'origine et l'effet.",
              "The blend between the original voice and the effect.",
            ],
            usage: [
              "90 % : un peu de la vraie voix, et les mots s'entendent mieux.",
              "90 %: a little of the real voice, and the words come through better.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Robot grave", "Deep robot"],
        [
          "Drone, octave 2, Minor 7, 16 bandes, Formant -3.",
          "Drone, octave 2, Minor 7, 16 bands, Formant -3.",
        ],
      ],
      [
        ["Batterie qui chante", "Singing drums"],
        [
          "Preset Drums Make Chords, puis change Root.",
          "Preset Drums Make Chords, then change Root.",
        ],
      ],
    ],
  },
  resonator: {
    debut: [
      [
        "Envoie-lui des coups : une batterie, des percussions.",
        "Feed it hits: drums, percussion.",
      ],
      [
        "Mets Root et Chord sur l'accord de ton morceau.",
        "Set Root and Chord to your track's chord.",
      ],
      [
        "Choisis Body : corde, tube, lame, cloche, plaque ou peau.",
        "Pick the Body: string, tube, bar, bell, plate or drum.",
      ],
      [
        "Decay pour la durée, Mix pour la dose.",
        "Decay for the length, Mix for the amount.",
      ],
    ],
    groupes: [
      {
        titre: ["L’accord", "Tuning"],
        reglages: [
          {
            nom: ["Play", "Play"],
            quoi: [
              "Ce qui accorde les cordes : un accord fixe, ou tes notes.",
              "What tunes the strings: a fixed chord, or your notes.",
            ],
            choix: [
              {
                nom: "Chord",
                quoi: [
                  "un accord tenu, rien à brancher.",
                  "a held chord, nothing to set up.",
                ],
              },
              {
                nom: "Notes",
                quoi: [
                  "les notes que tu joues, sur cette piste ou une autre.",
                  "the notes you play, on this track or another.",
                ],
              },
            ],
          },
          {
            nom: ["L’autre piste", "The other track"],
            quoi: [
              "D'où viennent les notes qui accordent les cordes.",
              "Where the notes that tune the strings come from.",
            ],
            usage: [
              "Une boucle de batterie ici, la ligne de basse là-bas : la batterie joue la basse.",
              "A drum loop here, the bass line there: the drums play the bass.",
            ],
          },
          {
            nom: ["Root", "Root"],
            quoi: [
              "La note des cordes. Mets celle de ton morceau.",
              "The note of the strings. Set the one of your track.",
            ],
          },
          {
            nom: ["Octave", "Octave"],
            quoi: [
              "Bas : de grosses cordes graves. Haut : du verre et du métal.",
              "Low: thick deep strings. High: glass and metal.",
            ],
          },
          {
            nom: ["Chord", "Chord"],
            quoi: [
              "L'accord que les coups font sonner.",
              "The chord that the hits make ring.",
            ],
            choix: [
              {
                nom: "Note",
                quoi: ["une seule note.", "a single note."],
              },
              {
                nom: "Octaves",
                quoi: [
                  "la note sur trois octaves.",
                  "the note over three octaves.",
                ],
              },
              {
                nom: "Fifth",
                quoi: [
                  "note et quinte : dur et neutre.",
                  "note and fifth: hard and neutral.",
                ],
              },
              {
                nom: "Minor",
                quoi: ["sombre.", "dark."],
              },
              {
                nom: "Minor 7",
                quoi: ["sombre et doux.", "dark and soft."],
              },
              {
                nom: "Minor 9",
                quoi: ["le plus riche.", "the richest."],
              },
              {
                nom: "Major",
                quoi: ["clair.", "bright."],
              },
              {
                nom: "Sus 4",
                quoi: ["en suspens.", "hanging."],
              },
            ],
          },
          {
            nom: ["Tune", "Tune"],
            quoi: [
              "Accorde les cordes au centième de demi-ton.",
              "Tunes the strings to a hundredth of a semitone.",
            ],
          },
          {
            nom: ["Glide", "Glide"],
            quoi: [
              "Le temps que mettent les cordes à glisser d'une note à l'autre.",
              "How long the strings take to slide from one note to the next.",
            ],
          },
        ],
      },
      {
        titre: ["Le corps", "The body"],
        reglages: [
          {
            nom: ["Body", "Body"],
            quoi: [
              "Ce que le son frappe. Chaque corps a ses propres harmoniques.",
              "What the sound strikes. Each body has its own harmonics.",
            ],
            usage: [
              "Corde et tube chantent juste. Cloche, plaque et peau sont plus sales.",
              "String and tube sing in tune. Bell, plate and skin are dirtier.",
            ],
            choix: [
              {
                nom: "String",
                quoi: [
                  "une corde, pleine et juste.",
                  "a string, full and in tune.",
                ],
              },
              {
                nom: "Tube",
                quoi: [
                  "un tuyau, creux comme une clarinette.",
                  "a pipe, hollow like a clarinet.",
                ],
              },
              {
                nom: "Bar",
                quoi: [
                  "une lame de bois ou de verre.",
                  "a bar of wood or glass.",
                ],
              },
              {
                nom: "Bell",
                quoi: [
                  "une cloche, avec sa note grave en dessous.",
                  "a bell, with its low note beneath.",
                ],
              },
              {
                nom: "Plate",
                quoi: [
                  "une plaque de métal, dense et sale.",
                  "a metal plate, dense and dirty.",
                ],
              },
              {
                nom: "Drum",
                quoi: ["une peau tendue.", "a stretched skin."],
              },
            ],
          },
          {
            nom: ["L’écran", "The screen"],
            quoi: [
              "Chaque corde est une harmonique, à sa place du grave à l'aigu, aussi longue qu'elle sonne. Un coup les fait vibrer. Tire vers le bas pour tout allonger, de côté pour que les aigus durent plus ou moins.",
              "Each string is a harmonic, in its place from low to high, as long as it rings. A hit makes them vibrate. Drag down to lengthen everything, sideways to make the highs last more or less.",
            ],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Combien de temps ça sonne après le coup.",
              "How long it rings after the hit.",
            ],
            usage: [
              "200 ms : une percussion accordée. 5 s : une nappe faite avec ta batterie.",
              "200 ms: a tuned percussion. 5 s: a pad made with your drums.",
            ],
          },
          {
            nom: ["Damp", "Damp"],
            quoi: [
              "Les aigus meurent plus vite que la note, comme du bois. À zéro, tout dure pareil, comme du métal.",
              "The highs die faster than the note, like wood. At zero, everything lasts the same, like metal.",
            ],
          },
          {
            nom: ["Stretch", "Stretch"],
            quoi: [
              "Écarte ou resserre les harmoniques sans bouger la note : le corps devient étrange.",
              "Spreads or squeezes the harmonics without moving the note: the body gets strange.",
            ],
            usage: [
              "Un peu : un vieux piano. Beaucoup : de la tôle.",
              "A little: an old piano. A lot: sheet metal.",
            ],
          },
          {
            nom: ["Bright", "Bright"],
            quoi: [
              "La force des harmoniques aiguës. À zéro, il ne reste presque que la note.",
              "How strong the high harmonics are. At zero, almost only the note is left.",
            ],
          },
          {
            nom: ["Position", "Position"],
            quoi: [
              "Où la corde est frappée : près du bord, fin et métallique ; au milieu, rond et creux.",
              "Where the string is struck: near the edge, thin and metallic; in the middle, round and hollow.",
            ],
          },
          {
            nom: ["Strike", "Strike"],
            quoi: [
              "Ne laisse passer que les attaques vers les cordes. À zéro, tout le son les fait vibrer.",
              "Lets only the attacks through to the strings. At zero, the whole sound makes them vibrate.",
            ],
            usage: [
              "Haut sur une batterie : chaque coup sonne net. Bas sur une basse ou une nappe.",
              "High on drums: each hit rings clean. Low on a bass or a pad.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "Sous cette hauteur, le son ne touche plus les cordes.",
              "Below this pitch, the sound no longer touches the strings.",
            ],
            usage: [
              "Vers 200 Hz, le kick ne les fait plus sonner.",
              "Around 200 Hz, the kick no longer makes them ring.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: [
              "Range les harmoniques à gauche et à droite. La note reste au centre.",
              "Places the harmonics left and right. The note stays in the centre.",
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Sature les cordes : les accords grondent.",
              "Saturates the strings: the chords growl.",
            ],
          },
        ],
      },
      {
        titre: ["La sortie", "Output"],
        reglages: [
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et les cordes.",
              "The blend between the original sound and the strings.",
            ],
            usage: [
              "À 100 %, on n'entend plus que ce qui sonne.",
              "At 100 %, you hear only what rings.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Percussions accordées", "Tuned percussion"],
        [
          "Bar, Minor, Decay 300 ms, Strike 80 %, Mix 40 %.",
          "Bar, Minor, Decay 300 ms, Strike 80 %, Mix 40 %.",
        ],
      ],
      [
        ["Nappe tirée d’une batterie", "A pad out of drums"],
        [
          "String, Decay 4 s, Damp 20 %, Mix 70 %.",
          "String, Decay 4 s, Damp 20 %, Mix 70 %.",
        ],
      ],
    ],
  },
  autoshift: {
    debut: [
      [
        "Il faut un son d'une seule note à la fois : voix, basse, lead.",
        "It needs one note at a time: voice, bass, lead.",
      ],
      [
        "Choisis la tonique et la gamme de ton morceau.",
        "Pick your track's key and scale.",
      ],
      [
        "Retune court : effet robot. Long : naturel.",
        "Short Retune: robot effect. Long: natural.",
      ],
      [
        "Semitones transpose, Formant change la taille de la voix.",
        "Semitones transposes, Formant changes the size of the voice.",
      ],
    ],
    groupes: [
      {
        titre: ["Corriger", "Correction"],
        reglages: [
          {
            nom: ["L’écran", "The screen"],
            quoi: [
              "Le fil clair : la note qui entre. Le ruban : celle qui sort. Les bandes sont les notes permises. Tire de haut en bas pour transposer, double-clic pour revenir à zéro.",
              "The pale thread: the note that comes in. The ribbon: the one that goes out. The bands are the allowed notes. Drag up and down to transpose, double-click to go back to zero.",
            ],
          },
          {
            nom: ["Tonique", "Root"],
            quoi: [
              "La première note de la gamme. Les presets n'y touchent pas : c'est celle de ton morceau.",
              "The first note of the scale. Presets leave it alone: it belongs to your song.",
            ],
          },
          {
            nom: ["Gamme", "Scale"],
            quoi: [
              "Les notes permises : la correction va toujours vers la plus proche.",
              "The allowed notes: the correction always goes to the nearest one.",
            ],
          },
          {
            nom: ["Les notes permises", "Allowed notes"],
            quoi: [
              "Les notes permises, en couleur. Un clic en ajoute ou en enlève une, un clic droit choisit la tonique.",
              "The allowed notes, in color. A click adds or removes one, a right-click picks the root.",
            ],
          },
          {
            nom: ["Strength", "Strength"],
            quoi: [
              "Combien la note est tirée vers la bonne hauteur. 100 % : elle tombe pile dessus. 0 % : aucune correction.",
              "How far the note is pulled to the right pitch. 100%: right on it. 0%: no correction.",
            ],
          },
          {
            nom: ["Retune", "Retune"],
            quoi: [
              "La vitesse de correction. Très court : l'effet robot. Long : naturel.",
              "The speed of the correction. Very short: the robot effect. Long: natural.",
            ],
          },
          {
            nom: ["Range", "Range"],
            quoi: [
              "Où chercher la note : aigu, médium ou grave. Le bon choix évite les erreurs. Plus c'est grave, plus il prend de retard, et Sonaa Studio le compense.",
              "Where to look for the note: high, mid or low. The right choice avoids mistakes. The lower it is, the more latency it adds, and Sonaa Studio makes up for it.",
            ],
            choix: [
              {
                nom: "High",
                quoi: ["voix haute, flûte, lead.", "high voice, flute, lead."],
              },
              {
                nom: "Mid",
                quoi: ["la plupart des voix.", "most voices."],
              },
              {
                nom: "Bass",
                quoi: [
                  "voix grave ou basse, plus de retard.",
                  "low voice or bass, more latency.",
                ],
              },
            ],
          },
          {
            nom: ["Live", "Live"],
            quoi: [
              "Moitié moins de retard, un peu moins de précision dans le grave. Pour chanter en direct.",
              "Half the latency, a little less precise in the lows. For singing live.",
            ],
          },
        ],
      },
      {
        titre: ["Transposer et timbre", "Transpose and timbre"],
        reglages: [
          {
            nom: ["Semitones", "Semitones"],
            quoi: [
              "Transpose d'un nombre fixe de demi-tons.",
              "Transposes by a fixed number of semitones.",
            ],
          },
          {
            nom: ["Degrees", "Degrees"],
            quoi: [
              "Transpose dans la gamme : toujours juste. 2 est une tierce, 4 une quinte.",
              "Transposes within the scale: always in tune. 2 is a third, 4 a fifth.",
            ],
          },
          {
            nom: ["Fine", "Fine"],
            quoi: [
              "L'accord fin, en centièmes de demi-ton.",
              "Fine tuning, in hundredths of a semitone.",
            ],
          },
          {
            nom: ["Formant", "Formant"],
            quoi: [
              "Change la taille de la voix sans changer la note : grave et large, ou petite.",
              "Changes the size of the voice without changing the note: deep and wide, or small.",
            ],
          },
          {
            nom: ["Follow", "Follow"],
            quoi: [
              "Combien le timbre suit la transposition. 0 % : la voix reste elle-même. 100 % : comme une bande qu'on accélère.",
              "How much the timbre follows the transposition. 0%: the voice stays itself. 100%: like a tape sped up.",
            ],
          },
        ],
      },
      {
        titre: ["Le mouvement", "Movement"],
        reglages: [
          {
            nom: ["Forme du LFO", "LFO shape"],
            quoi: [
              "Le mouvement qui se répète et fait bouger la hauteur, le timbre, le volume ou le pan.",
              "The repeating movement that shifts the pitch, the timbre, the volume or the pan.",
            ],
          },
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Allumé : le LFO suit le tempo. Éteint : il a sa propre vitesse.",
              "On: the LFO follows the tempo. Off: it has its own speed.",
            ],
          },
          {
            nom: ["Vitesse du LFO", "LFO speed"],
            quoi: [
              "La durée d'un tour : en temps avec Sync, en Hz sans.",
              "The length of one cycle: in beats with Sync, in Hz without.",
            ],
          },
          {
            nom: ["Retrig", "Retrig"],
            quoi: [
              "Le LFO repart du début à chaque nouvelle note.",
              "The LFO starts over at each new note.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "De combien le LFO monte et descend la note.",
              "How far the LFO moves the note up and down.",
            ],
          },
          {
            nom: ["Formant", "Formant"],
            quoi: [
              "De combien le LFO change la taille de la voix : elle parle.",
              "How much the LFO changes the size of the voice: it talks.",
            ],
          },
          {
            nom: ["Volume", "Volume"],
            quoi: [
              "De combien le LFO baisse le volume : un hachoir en rythme.",
              "How much the LFO lowers the volume: a chopper in time.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "De combien le LFO promène le son de gauche à droite.",
              "How far the LFO moves the sound from left to right.",
            ],
          },
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "Le temps avant que le LFO commence, après chaque nouvelle note.",
              "The time before the LFO starts, after each new note.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que prend le LFO pour arriver à sa pleine force.",
              "How long the LFO takes to reach full strength.",
            ],
          },
          {
            nom: ["Vibrato", "Vibrato"],
            quoi: [
              "Le tremblement de la note, comme une voix. 100 % : un demi-ton de chaque côté.",
              "The trembling of the note, like a voice. 100%: a semitone each way.",
            ],
            usage: [
              "Un peu, et une voix trop droite redevient humaine.",
              "A little, and a voice that is too straight turns human again.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "Combien de tremblements par seconde.",
              "How many wobbles per second.",
            ],
          },
          {
            nom: ["Vibrato Fade", "Vibrato Fade"],
            quoi: [
              "Le temps que prend le vibrato pour s'installer après le début d'une note.",
              "How long the vibrato takes to settle in after a note starts.",
            ],
          },
          {
            nom: ["Natural", "Natural"],
            quoi: [
              "Le vibrato varie un peu, comme celui d'un vrai chanteur.",
              "The vibrato varies a little, like a real singer's.",
            ],
          },
        ],
      },
      {
        titre: ["Notes MIDI et sortie", "MIDI notes and output"],
        reglages: [
          {
            nom: ["Notes", "Notes"],
            quoi: [
              "D'où viennent les notes. La gamme : il corrige. Une piste MIDI : ta voix chante ce qu'elle joue, et se tait entre ses notes.",
              "Where the notes come from. The scale: it corrects. A MIDI track: your voice sings what it plays, and goes silent between its notes.",
            ],
          },
          {
            nom: ["Voix", "Voices"],
            quoi: [
              "Combien de notes à la fois. Mono pour une mélodie, 2, 4 ou 8 pour des accords.",
              "How many notes at once. Mono for a melody, 2, 4 or 8 for chords.",
            ],
          },
          {
            nom: ["Glide", "Glide"],
            quoi: [
              "En Mono, le temps pour glisser d'une note à la suivante quand elles se touchent.",
              "In Mono, the time to slide from one note to the next when they touch.",
            ],
          },
          {
            nom: ["Hold", "Hold"],
            quoi: [
              "La note continue quand elle est relâchée, jusqu'à la suivante.",
              "The note keeps going when released, until the next one.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que prend chaque note MIDI pour arriver.",
              "How long each MIDI note takes to come in.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que prend chaque note MIDI pour s'éteindre.",
              "How long each MIDI note takes to fade out.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et le son travaillé. À moitié, une transposition devient une deuxième voix.",
              "The blend of the original and the processed sound. Halfway, a transposition becomes a second voice.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Voix robot", "Robot voice"],
        [
          "Strength 100 %, Retune au minimum, gamme mineure.",
          "Strength 100 %, Retune at minimum, minor scale.",
        ],
      ],
      [
        ["Deuxième voix", "Second voice"],
        ["Degrees 2, Mix 50 %.", "Degrees 2, Mix 50 %."],
      ],
    ],
  },
  "backline-fx": {
    debut: [
      [
        "Pose Backline FX sur ta piste : la guitare, la basse ou n'importe quel son.",
        "Put Backline FX on your track: guitar, bass or any sound.",
      ],
      ["Pars d'un preset.", "Start from a preset."],
      [
        "Clique une place vide du plancher et choisis une pédale.",
        "Click an empty place on the floor and pick a pedal.",
      ],
      [
        "Clique l'ampli ou le baffle pour en changer.",
        "Click the amp or the cabinet to change it.",
      ],
    ],
    groupes: [
      {
        titre: ["Le plancher", "The floor"],
        reglages: [
          {
            nom: ["Le plancher", "The floor"],
            quoi: [
              "Six pédales avant l'ampli, quatre après. Clique une place vide pour choisir une pédale.",
              "Six pedals before the amp, four after. Click an empty place to choose a pedal.",
            ],
            usage: [
              "Les saturations et les wahs vont d'habitude devant, les échos et les reverbs derrière.",
              "Drives and wahs usually go in front, echoes and reverbs behind.",
            ],
          },
          {
            nom: ["Les pédales", "The pedals"],
            quoi: [
              "Quarante-six pédales par famille. Un clic en pose une dans la place ouverte.",
              "Forty-six pedals by family. A click puts one in the open place.",
            ],
            usage: [
              "Annuler rend celle d'avant.",
              "Undo brings the previous one back.",
            ],
          },
          {
            nom: ["La pédale ouverte", "The open pedal"],
            quoi: [
              "Un clic l'allume ou la coupe.",
              "A click turns it on or off.",
            ],
          },
          {
            nom: ["Marche", "On/off"],
            quoi: [
              "Allume ou coupe cette pédale sans la perdre.",
              "Turns this pedal on or off without losing it.",
            ],
          },
          {
            nom: ["Potards 1 à 4", "Knobs 1 to 4"],
            quoi: [
              "Son nom change avec la pédale : sa valeur est écrite dessous.",
              "Its name changes with the pedal: its value is written below.",
            ],
            usage: [
              "Double-clic : la valeur de départ.",
              "Double-click: the starting value.",
            ],
          },
          {
            nom: ["Retirer", "Remove"],
            quoi: [
              "Vide cette place. Cmd Z rend la pédale.",
              "Empties this place. Cmd Z brings the pedal back.",
            ],
          },
          {
            nom: ["Circuit", "Circuit"],
            quoi: [
              "Quatre façons de saturer dans la même pédale. Le dessin est la vraie onde de chacune.",
              "Four ways to distort in the same pedal. The drawing is the real wave of each one.",
            ],
            usage: [
              "Change-le pendant que ça joue : les volumes sont égaux.",
              "Change it while it plays: the levels are matched.",
            ],
          },
          {
            nom: ["Tight", "Tight"],
            quoi: [
              "Enlève du grave avant la saturation.",
              "Removes low end before the distortion.",
            ],
            usage: [
              "Des notes graves nettes et serrées. À zéro, tout passe.",
              "Clean, tight low notes. At zero, everything goes through.",
            ],
          },
          {
            nom: ["Mid EQ", "Mid EQ"],
            quoi: [
              "Creuse ou pousse les médiums après la saturation.",
              "Scoops or lifts the mids after the distortion.",
            ],
            usage: [
              "Vers le haut, la guitare passe devant ; vers le bas, elle fait un mur.",
              "Up, the guitar steps forward; down, it makes a wall.",
            ],
          },
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Ferme la pédale entre les notes. À zéro, éteint.",
              "Shuts the pedal between notes. At zero, off.",
            ],
            usage: [
              "Des silences nets même à plein gain.",
              "Clean silences even at full gain.",
            ],
          },
          {
            nom: ["Dry", "Dry"],
            quoi: [
              "Remet un peu du son d'avant, sans saturation.",
              "Brings back some of the sound from before, undistorted.",
            ],
            usage: [
              "Pour une basse : le grave reste plein sous la saleté.",
              "For a bass: the lows stay full under the dirt.",
            ],
          },
        ],
      },
      {
        titre: ["Ampli et baffle", "Amp and cabinet"],
        reglages: [
          {
            nom: ["L’ampli", "The amp"],
            quoi: [
              "Il donne le grain et la réponse sous les doigts. Clique pour l'ouvrir et en changer.",
              "It gives the grit and the feel under your fingers. Click to open it and change it.",
            ],
            usage: [
              "Direct : pas d'ampli, tes pédales seules.",
              "Direct: no amp, your pedals alone.",
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Combien l'ampli est poussé : clair en bas, saturé en haut.",
              "How hard the amp is pushed: clean at the bottom, driven at the top.",
            ],
            usage: [
              "Joue moins fort et le son se nettoie, comme sur un vrai.",
              "Play softer and the sound cleans up, like on a real one.",
            ],
          },
          {
            nom: ["Bass", "Bass"],
            quoi: ["Les graves de l'ampli.", "The lows of the amp."],
            usage: [
              "Avec beaucoup de Gain, moins de graves garde les notes nettes.",
              "With a lot of Gain, less bass keeps the notes tight.",
            ],
          },
          {
            nom: ["Mid", "Mid"],
            quoi: [
              "Les médiums, là où vit une guitare.",
              "The mids, where a guitar lives.",
            ],
            usage: [
              "Vers le bas pour une rythmique lourde, vers le haut pour un solo.",
              "Down for a heavy rhythm, up for a solo.",
            ],
          },
          {
            nom: ["Treble", "Treble"],
            quoi: ["Les aigus de l'ampli.", "The highs of the amp."],
          },
          {
            nom: ["Presence", "Presence"],
            quoi: [
              "Le brillant tout en haut, après la puissance.",
              "The brightness at the very top, after the power stage.",
            ],
          },
          {
            nom: ["Volume", "Volume"],
            quoi: [
              "Le niveau de l'ampli seul, sans changer sa saturation.",
              "The level of the amp alone, without changing its drive.",
            ],
          },
          {
            nom: ["Le baffle", "The cabinet"],
            quoi: [
              "Le haut-parleur et le micro devant. Clique pour l'ouvrir.",
              "The speaker, and the microphone in front. Click to open it.",
            ],
            usage: [
              "Sans baffle, un ampli saturé grésille.",
              "Without a cabinet, a driven amp fizzes.",
            ],
          },
          {
            nom: ["Le micro", "The mic"],
            quoi: [
              "Tire-le : de côté, du centre du cône vers le bord, plus doux ; vers le bas, plus loin.",
              "Drag it: sideways, from the centre of the cone to its edge, softer; down, farther away.",
            ],
            usage: [
              "Près du centre pour percer dans un mix, vers le bord pour adoucir une saturation.",
              "Near the centre to cut through a mix, toward the edge to soften a distortion.",
            ],
          },
          {
            nom: ["Mic", "Mic"],
            quoi: [
              "La place du micro : au centre du cône, clair ; au bord, sombre.",
              "Where the microphone sits: at the centre of the cone, bright; at the edge, dark.",
            ],
          },
          {
            nom: ["Distance", "Distance"],
            quoi: [
              "Le micro s'éloigne : moins de graves, un peu du sol.",
              "The microphone moves away: less bass, a little of the floor.",
            ],
          },
          {
            nom: ["Room", "Room"],
            quoi: [
              "La pièce autour du baffle, en stéréo.",
              "The room around the cabinet, in stereo.",
            ],
          },
        ],
      },
      {
        titre: ["Entrée, sortie, accordeur", "In, out, tuner"],
        reglages: [
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau de ta guitare avant tout le reste.",
              "The level of your guitar before everything else.",
            ],
            usage: [
              "Trop faible, les saturations dorment ; trop fort, rien ne reste clair.",
              "Too low, the drives sleep; too high, nothing stays clean.",
            ],
          },
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Coupe le souffle entre les notes, avant tout le reste. À zéro, éteint.",
              "Cuts the hiss between notes, before everything else. At zero, off.",
            ],
            usage: [
              "Monte-le juste assez pour que le silence soit propre.",
              "Raise it just enough for a clean silence.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: [
              "Le niveau à la sortie du plugin.",
              "The level at the output of the plugin.",
            ],
          },
          {
            nom: ["Accordeur", "Tuner"],
            quoi: [
              "Montre la note que tu joues, avant tous les effets.",
              "Shows the note you play, before all the effects.",
            ],
          },
          {
            nom: ["Couper le son", "Mute"],
            quoi: [
              "Le silence pendant que tu t'accordes. Quitter l'accordeur rend le son.",
              "Silence while you tune. Leaving the tuner brings the sound back.",
            ],
          },
        ],
      },
      {
        titre: ["Les dix amplis et les baffles", "The amps and cabinets"],
        reglages: [
          {
            nom: ["Direct", "Direct"],
            quoi: [
              "Pas d'ampli : le son passe tel quel.",
              "No amp: the sound passes as it is.",
            ],
          },
          {
            nom: ["Glass", "Glass"],
            quoi: [
              "Clair et brillant, américain.",
              "Clean and bright, American.",
            ],
          },
          {
            nom: ["Jangle", "Jangle"],
            quoi: [
              "Clair qui accroche, anglais, des aigus qui sonnent.",
              "Clean with some bite, British, ringing highs.",
            ],
          },
          {
            nom: ["Tweed", "Tweed"],
            quoi: [
              "Petit et vieux, il cède dès qu'on joue fort.",
              "Small and old, it breaks up as soon as you dig in.",
            ],
          },
          {
            nom: ["Crunch", "Crunch"],
            quoi: [
              "Le rock classique : ça mord sans noyer.",
              "Classic rock: it bites without drowning.",
            ],
          },
          {
            nom: ["Lead", "Lead"],
            quoi: [
              "Long et chantant, des médiums épais.",
              "Long and singing, with thick mids.",
            ],
          },
          {
            nom: ["Stack", "Stack"],
            quoi: [
              "Beaucoup de gain, serré, les médiums creusés.",
              "A lot of gain, tight, scooped mids.",
            ],
          },
          {
            nom: ["Wall", "Wall"],
            quoi: [
              "Le plus lourd et le plus net.",
              "The heaviest and the tightest.",
            ],
          },
          {
            nom: ["Bass Tube", "Bass Tube"],
            quoi: [
              "Une grosse tête à lampes pour basse, chaude.",
              "A big, warm tube head for bass.",
            ],
          },
          {
            nom: ["Bass Punch", "Bass Punch"],
            quoi: [
              "Une tête de basse moderne, propre et rapide.",
              "A modern bass head, clean and fast.",
            ],
          },
          {
            nom: ["Bass Round", "Bass Round"],
            quoi: ["Une basse ronde et feutrée.", "A round, muffled bass."],
          },
          {
            nom: ["No Cab", "No Cab"],
            quoi: [
              "Pas de baffle : le son brut de l'ampli.",
              "No cabinet: the raw sound of the amp.",
            ],
          },
          {
            nom: ["1x10", "1x10"],
            quoi: ["Petit, serré, médium.", "Small, tight, in the mids."],
          },
          {
            nom: ["1x12 Open", "1x12 Open"],
            quoi: ["Ouvert à l'arrière : aéré.", "Open at the back: airy."],
          },
          {
            nom: ["2x12", "2x12"],
            quoi: ["Large et équilibré.", "Wide and balanced."],
          },
          {
            nom: ["4x12", "4x12"],
            quoi: [
              "Le gros baffle du rock, il pousse dans le bas.",
              "The big rock cabinet, it pushes the lows.",
            ],
          },
          {
            nom: ["4x12 Modern", "4x12 Modern"],
            quoi: ["Plus grave et plus creusé.", "Deeper and more scooped."],
          },
          {
            nom: ["1x15 Bass", "1x15 Bass"],
            quoi: ["Un seul grand cône, rond.", "A single big cone, round."],
          },
          {
            nom: ["4x10 Bass", "4x10 Bass"],
            quoi: ["Rapide et précis.", "Fast and precise."],
          },
          {
            nom: ["8x10 Bass", "8x10 Bass"],
            quoi: ["Le frigo : énorme.", "The fridge: enormous."],
          },
        ],
      },
      {
        titre: ["Pédales : Niveau", "Pedals: Level"],
        reglages: [
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Coupe le souffle sous un certain volume. Potards : Threshold, Release.",
              "Cuts the hiss below a certain volume. Knobs: Threshold, Release.",
            ],
          },
          {
            nom: ["Squeeze", "Squeeze"],
            quoi: [
              "Un compresseur : les notes durent et sont égales. Potards : Sustain, Attack, Level, Blend.",
              "A compressor: notes last and stay even. Knobs: Sustain, Attack, Level, Blend.",
            ],
          },
          {
            nom: ["Boost", "Boost"],
            quoi: [
              "Plus de volume, pour pousser l'ampli. Potards : Gain, Tone.",
              "More volume, to push the amp. Knobs: Gain, Tone.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Saturation", "Pedals: Drive"],
        reglages: [
          {
            nom: ["Overdrive", "Overdrive"],
            quoi: [
              "Une saturation douce avec des médiums en avant. Potards : Drive, Tone, Level.",
              "A soft drive with the mids forward. Knobs: Drive, Tone, Level.",
            ],
          },
          {
            nom: ["Distortion", "Distortion"],
            quoi: [
              "Une saturation franche et serrée. Potards : Drive, Tone, Level.",
              "A frank, tight distortion. Knobs: Drive, Tone, Level.",
            ],
          },
          {
            nom: ["Fuzz", "Fuzz"],
            quoi: [
              "Un transistor affamé : gros, sale, il crache quand la note meurt. Potards : Fuzz, Bias, Tone, Level.",
              "A starved transistor: big, dirty, it sputters as the note dies. Knobs: Fuzz, Bias, Tone, Level.",
            ],
          },
          {
            nom: ["Sustain Fuzz", "Sustain Fuzz"],
            quoi: [
              "Un mur gras qui tient longtemps, les médiums creusés. Potards : Sustain, Tone, Level.",
              "A thick wall that sustains, with scooped mids. Knobs: Sustain, Tone, Level.",
            ],
          },
          {
            nom: ["Octave Fuzz", "Octave Fuzz"],
            quoi: [
              "Un fuzz qui ajoute l'octave du dessus. Potards : Fuzz, Octave, Tone, Level.",
              "A fuzz that adds the octave above. Knobs: Fuzz, Octave, Tone, Level.",
            ],
          },
          {
            nom: ["Tube", "Tube"],
            quoi: [
              "Une lampe qui chauffe, de la chaleur au grain. Potards : Drive, Bias, Tone, Level.",
              "A tube heating up, from warmth to grit. Knobs: Drive, Bias, Tone, Level.",
            ],
          },
          {
            nom: ["Bass Drive", "Bass Drive"],
            quoi: [
              "Sature une basse et garde son grave propre à côté. Potards : Drive, Blend, Tone, Level.",
              "Drives a bass and keeps its clean low end beside. Knobs: Drive, Blend, Tone, Level.",
            ],
          },
          {
            nom: ["Crush", "Crush"],
            quoi: [
              "Moins de bits, moins d'échantillons : un son de vieille console. Potards : Bits, Rate, Tone, Level.",
              "Fewer bits, fewer samples: the sound of an old game console. Knobs: Bits, Rate, Tone, Level.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Filtres", "Pedals: Filters"],
        reglages: [
          {
            nom: ["Wah", "Wah"],
            quoi: [
              "La pédale qu'on bouge au pied. Move la bouge toute seule. Potards : Pedal, Q, Move, Mix.",
              "The pedal you rock with your foot. Move rocks it by itself. Knobs: Pedal, Q, Move, Mix.",
            ],
          },
          {
            nom: ["Auto Wah", "Auto Wah"],
            quoi: [
              "Un wah qui s'ouvre quand tu joues fort. Potards : Sensitivity, Range, Q, Mix.",
              "A wah that opens when you play hard. Knobs: Sensitivity, Range, Q, Mix.",
            ],
          },
          {
            nom: ["EQ", "EQ"],
            quoi: [
              "Quatre bandes pour creuser ou pousser. Potards : Low, Low Mid, High Mid, High.",
              "Four bands to cut or push. Knobs: Low, Low Mid, High Mid, High.",
            ],
          },
          {
            nom: ["Talk", "Talk"],
            quoi: [
              "La guitare dit des voyelles. Potards : Vowel, Sensitivity, Q, Mix.",
              "The guitar speaks vowels. Knobs: Vowel, Sensitivity, Q, Mix.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Hauteur", "Pedals: Pitch"],
        reglages: [
          {
            nom: ["Octaver", "Octaver"],
            quoi: [
              "Une et deux octaves plus bas, comme une basse avec toi. Potards : Octave 1, Octave 2, Dry, Tone.",
              "One and two octaves down, like a bass player with you. Knobs: Octave 1, Octave 2, Dry, Tone.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "Une deuxième note à l'intervalle choisi. Potards : Interval, Fine, Mix, Tone.",
              "A second note at the chosen interval. Knobs: Interval, Fine, Mix, Tone.",
            ],
          },
          {
            nom: ["Detune", "Detune"],
            quoi: [
              "Deux copies un peu fausses, à gauche et à droite. Potards : Spread, Delay, Mix.",
              "Two slightly detuned copies, left and right. Knobs: Spread, Delay, Mix.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Mouvement", "Pedals: Movement"],
        reglages: [
          {
            nom: ["Chorus", "Chorus"],
            quoi: [
              "Des copies qui ondulent : plus large, plus liquide. Potards : Rate, Depth, Mix, Tone.",
              "Copies that sway: wider, more liquid. Knobs: Rate, Depth, Mix, Tone.",
            ],
          },
          {
            nom: ["Flanger", "Flanger"],
            quoi: [
              "Un peigne qui balaie, comme un avion qui passe. Potards : Rate, Depth, Feedback, Mix.",
              "A comb that sweeps, like a plane passing by. Knobs: Rate, Depth, Feedback, Mix.",
            ],
          },
          {
            nom: ["Phaser", "Phaser"],
            quoi: [
              "Des creux qui voyagent dans le son. Potards : Rate, Depth, Feedback, Mix.",
              "Notches that travel through the sound. Knobs: Rate, Depth, Feedback, Mix.",
            ],
          },
          {
            nom: ["Tremolo", "Tremolo"],
            quoi: [
              "Le volume qui bat. Sync le cale au tempo. Potards : Rate, Depth, Shape, Sync.",
              "The volume pulsing. Sync locks it to the tempo. Knobs: Rate, Depth, Shape, Sync.",
            ],
          },
          {
            nom: ["Vibrato", "Vibrato"],
            quoi: [
              "La hauteur qui ondule. Potards : Rate, Depth.",
              "The pitch swaying. Knobs: Rate, Depth.",
            ],
          },
          {
            nom: ["Vibe", "Vibe"],
            quoi: [
              "Un phaser ancien, qui boite un peu. Potards : Rate, Depth, Mix.",
              "An old phaser with a slight limp. Knobs: Rate, Depth, Mix.",
            ],
          },
          {
            nom: ["Rotary", "Rotary"],
            quoi: [
              "Un haut-parleur qui tourne, comme derrière un orgue. Potards : Speed, Depth, Drive, Mix.",
              "A spinning speaker, like behind an organ. Knobs: Speed, Depth, Drive, Mix.",
            ],
          },
          {
            nom: ["Ring", "Ring"],
            quoi: [
              "Le son multiplié par une note : cloches et robots. Potards : Frequency, Tone, Mix.",
              "The sound multiplied by a note: bells and robots. Knobs: Frequency, Tone, Mix.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Échos", "Pedals: Echoes"],
        reglages: [
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "Des échos nets. Sync les cale au tempo. Potards : Time, Feedback, Mix, Sync.",
              "Clean echoes. Sync locks them to the tempo. Knobs: Time, Feedback, Mix, Sync.",
            ],
          },
          {
            nom: ["Tape Echo", "Tape Echo"],
            quoi: [
              "Un écho à bande : il s'use et il flotte. Potards : Time, Feedback, Mix, Wow.",
              "A tape echo: it wears out and it drifts. Knobs: Time, Feedback, Mix, Wow.",
            ],
          },
          {
            nom: ["Analog Echo", "Analog Echo"],
            quoi: [
              "Un écho sombre, qui se fond derrière. Potards : Time, Feedback, Mix, Tone.",
              "A dark echo that melts behind. Knobs: Time, Feedback, Mix, Tone.",
            ],
          },
          {
            nom: ["Ping Pong", "Ping Pong"],
            quoi: [
              "Les échos rebondissent de gauche à droite. Potards : Time, Feedback, Mix, Sync.",
              "The echoes bounce from left to right. Knobs: Time, Feedback, Mix, Sync.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: [
              "Chaque morceau revient à l'envers. Potards : Time, Feedback, Mix.",
              "Each piece comes back in reverse. Knobs: Time, Feedback, Mix.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Espaces", "Pedals: Spaces"],
        reglages: [
          {
            nom: ["Spring", "Spring"],
            quoi: [
              "Le ressort au fond d'un vieil ampli. Potards : Decay, Tone, Mix.",
              "The spring inside an old amp. Knobs: Decay, Tone, Mix.",
            ],
          },
          {
            nom: ["Room", "Room"],
            quoi: [
              "Une pièce, courte et naturelle. Potards : Size, Tone, Mix, Predelay.",
              "A room, short and natural. Knobs: Size, Tone, Mix, Predelay.",
            ],
          },
          {
            nom: ["Hall", "Hall"],
            quoi: [
              "Une grande salle. Potards : Decay, Tone, Mix, Predelay.",
              "A large hall. Knobs: Decay, Tone, Mix, Predelay.",
            ],
          },
          {
            nom: ["Shimmer", "Shimmer"],
            quoi: [
              "Une reverb qui monte à l'octave, comme un choeur. Potards : Decay, Shimmer, Mix, Tone.",
              "A reverb rising an octave, like a choir. Knobs: Decay, Shimmer, Mix, Tone.",
            ],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "Attrape le dernier instant et le tient. Monte Hold, joue par-dessus. Potards : Hold, Level, Tone.",
              "Grabs the last moment and holds it. Raise Hold, play on top. Knobs: Hold, Level, Tone.",
            ],
          },
        ],
      },
      {
        titre: ["Pédales : Distorsions féroces", "Pedals: Fierce distortion"],
        reglages: [
          {
            nom: ["Metal", "Metal"],
            quoi: [
              "Trois étages de gain l'un dans l'autre, et un médium à placer où tu veux. Potards : Drive, Mid, Mid Hz, Level.",
              "Three stages of gain, one into the next, and a mid you place where you want. Knobs: Drive, Mid, Mid Hz, Level.",
            ],
          },
          {
            nom: ["Chainsaw", "Chainsaw"],
            quoi: [
              "Un mur qui ronge : une saturation énorme, et deux bosses de médiums qui scient. Potards : Drive, Low, High, Level.",
              "A wall that gnaws: a huge distortion, and two humps in the mids that saw. Knobs: Drive, Low, High, Level.",
            ],
          },
          {
            nom: ["Gravel", "Gravel"],
            quoi: [
              "Un circuit trop lent pour le gain qu'on lui demande : les attaques deviennent du gravier. Potards : Drive, Tone, Level.",
              "A circuit too slow for the gain asked of it: attacks turn into gravel. Knobs: Drive, Tone, Level.",
            ],
          },
          {
            nom: ["Velcro", "Velcro"],
            quoi: [
              "Un fuzz à la pile presque morte : il se déchire, se ferme d'un coup, et siffle quand la note faiblit. Potards : Fuzz, Starve, Squeal, Level.",
              "A fuzz on a nearly dead battery: it rips, shuts at once, and squeals as the note fades. Knobs: Fuzz, Starve, Squeal, Level.",
            ],
          },
          {
            nom: ["Folder", "Folder"],
            quoi: [
              "L'onde ne s'écrase pas au plafond, elle se replie dessous : des harmoniques qui bougent avec ton jeu. Potards : Fold, Symmetry, Tone, Level.",
              "The wave is not crushed at the ceiling, it folds back under it: harmonics that move with your playing. Knobs: Fold, Symmetry, Tone, Level.",
            ],
          },
          {
            nom: ["Tri Band", "Tri Band"],
            quoi: [
              "Le grave, le milieu et l'aigu saturent chacun de leur côté. Potards : Low, Mid, High, Level.",
              "Lows, mids and highs each distort on their own. Knobs: Low, Mid, High, Level.",
            ],
          },
          {
            nom: ["Meltdown", "Meltdown"],
            quoi: [
              "Un ampli qui s'effondre sur l'attaque, gonfle, puis part en larsen à la note de Howl. Potards : Drive, Feedback, Howl, Level.",
              "An amp that collapses on the attack, swells, then feeds back at the note of Howl. Knobs: Drive, Feedback, Howl, Level.",
            ],
          },
          {
            nom: ["Torn", "Torn"],
            quoi: [
              "Un haut-parleur déchiré : il pousse bien, revient mal, et le papier vibre. Potards : Tear, Rattle, Tone, Level.",
              "A torn speaker: it pushes well, comes back badly, and the paper buzzes. Knobs: Tear, Rattle, Tone, Level.",
            ],
          },
          {
            nom: ["Square", "Square"],
            quoi: [
              "Ta note devient une onde carrée, avec l'octave du dessous et celle du dessus. Potards : Width, Sub, Up, Level.",
              "Your note becomes a square wave, with the octave below and the one above. Knobs: Width, Sub, Up, Level.",
            ],
          },
          {
            nom: ["Mangler", "Mangler"],
            quoi: [
              "Le son devient des nombres, et les nombres sont mélangés. Potards : Mangle, Rate, Tone, Level.",
              "The sound becomes numbers, and the numbers are scrambled. Knobs: Mangle, Rate, Tone, Level.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Synthé dans un ampli", "Synth through an amp"],
        [
          "Ampli Tweed, Gain 40 %, baffle 1x12 Open, un Spring.",
          "Tweed amp, Gain 40 %, 1x12 Open cabinet, a Spring.",
        ],
      ],
      [
        ["Pédales sans ampli", "Pedals, no amp"],
        [
          "Direct et No Cab, puis les pédales que tu veux.",
          "Direct and No Cab, then whatever pedals you like.",
        ],
      ],
    ],
  },
  comp: {
    debut: [
      [
        "Allume la machine qui convient : PUNCH pour les coups, VELVET pour la douceur, DRUM pour la batterie, GLUE pour coller.",
        "Switch on the machine you need: PUNCH for hits, VELVET for smoothness, DRUM for drums, GLUE to bind.",
      ],
      [
        "Tire le trait du seuil vers le bas, dans son écran.",
        "Drag the threshold line down, on its screen.",
      ],
      [
        "Regarde la réduction : 3 à 6 dB sur les coups forts suffisent.",
        "Watch the reduction: 3 to 6 dB on the loud hits is enough.",
      ],
      [
        "Laisse Auto allumé pour juger le son, pas le volume.",
        "Keep Auto on to judge the sound, not the volume.",
      ],
    ],
    groupes: [
      {
        titre: ["Les quatre machines", "The four machines"],
        reglages: [
          {
            nom: ["PUNCH", "PUNCH"],
            quoi: [
              "Le compresseur nerveux : il attrape les coups et leur donne du mordant. Kick, caisse claire, basse, voix.",
              "The nervous compressor: it grabs the hits and gives them bite. Kick, snare, bass, vocals.",
            ],
          },
          {
            nom: ["VELVET", "VELVET"],
            quoi: [
              "Le compresseur doux, avec ses lampes : il égalise sans se faire entendre. Voix, basse, nappes.",
              "The smooth compressor, with its tubes: it evens things out without being heard. Vocals, bass, pads.",
            ],
          },
          {
            nom: ["DRUM", "DRUM"],
            quoi: [
              "La machine à batterie : saturation, attaques et un grave qui résonne.",
              "The drum machine: saturation, attacks and a low end that rings.",
            ],
          },
          {
            nom: ["GLUE", "GLUE"],
            quoi: [
              "Le compresseur de bus : il colle plusieurs sons ensemble. À mettre sur un groupe ou sur Main.",
              "The bus compressor: it glues several sounds together. Put it on a group or on Main.",
            ],
          },
          {
            nom: ["Toute la chaîne", "The whole chain"],
            quoi: [
              "Le son avant et après les quatre machines, et tout ce qu'elles retirent ensemble.",
              "The sound before and after the four machines, and everything they take away together.",
            ],
          },
          {
            nom: ["Réduction", "Reduction"],
            quoi: [
              "Combien de dB Comp retire en ce moment. Le point garde le maximum, un clic l'efface.",
              "How many dB Comp is taking away right now. The dot holds the peak, a click clears it.",
            ],
          },
        ],
      },
      {
        titre: ["Les réglages communs", "Shared settings"],
        reglages: [
          {
            nom: ["Threshold", "Threshold"],
            quoi: [
              "Au-dessus de ce niveau, la machine baisse le son. Plus bas : elle travaille plus.",
              "Above this level, the machine turns the sound down. Lower: it works harder.",
            ],
            usage: [
              "Vise 3 à 6 dB retirés sur les coups forts : ça tient sans étouffer.",
              "Aim for 3 to 6 dB removed on the loud hits: it holds without choking.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps avant d'agir. Long : le coup passe et claque. Court : il est écrasé.",
              "The time before it acts. Long: the hit gets through and snaps. Short: it gets crushed.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps pour relâcher. Court : ça respire et ça pompe. Long : ça reste posé.",
              "The time to let go. Short: it breathes and pumps. Long: it stays steady.",
            ],
            usage: [
              "Cale-la pour que l'aiguille revienne juste avant le coup suivant : le groove pousse.",
              "Set it so the level comes back just before the next hit: the groove pushes.",
            ],
          },
          {
            nom: ["Mix de la machine", "Machine mix"],
            quoi: [
              "Le mélange entre le son qui entre dans cette machine et celui qui en sort. À moitié : compression parallèle.",
              "The blend between the sound entering this machine and the one leaving it. Halfway: parallel compression.",
            ],
          },
          {
            nom: ["Gain de la machine", "Machine gain"],
            quoi: [
              "Le volume à la sortie de cette machine, donc ce qui entre dans la suivante.",
              "The volume at the output of this machine, so what goes into the next one.",
            ],
          },
        ],
      },
      {
        titre: ["PUNCH", "PUNCH"],
        reglages: [
          {
            nom: ["Ratio", "Ratio"],
            quoi: [
              "Combien elle retient ce qui dépasse. 2:1 est discret, 6:1 punche, Nuke écrase tout.",
              "How much it holds back what goes over. 2:1 is subtle, 6:1 punches, Nuke crushes everything.",
            ],
            choix: [
              {
                nom: "1:1",
                quoi: [
                  "ne compresse pas, garde seulement la couleur.",
                  "does not compress, only keeps the color.",
                ],
              },
              {
                nom: "2:1",
                quoi: [
                  "très doux, on l'oublie.",
                  "very gentle, you forget it.",
                ],
              },
              {
                nom: "3:1",
                quoi: ["doux et rond.", "soft and round."],
              },
              {
                nom: "4:1",
                quoi: ["ferme, bon partout.", "firm, good everywhere."],
              },
              {
                nom: "6:1",
                quoi: ["punche, pour la batterie.", "punchy, for drums."],
              },
              {
                nom: "10:1",
                quoi: [
                  "serré, avec une fin qui traîne.",
                  "tight, with a tail that lingers.",
                ],
              },
              {
                nom: "20:1",
                quoi: ["presque un mur.", "almost a wall."],
              },
              {
                nom: "Nuke",
                quoi: [
                  "écrase tout, la pièce remonte.",
                  "crushes everything, the room comes up.",
                ],
              },
            ],
          },
          {
            nom: ["Couleur", "Colour"],
            quoi: [
              "Le grain ajouté en compressant : rien, chaud, ou sale.",
              "The grain added while compressing: none, warm, or dirty.",
            ],
            choix: [
              {
                nom: "Clean",
                quoi: ["aucun grain.", "no grain."],
              },
              {
                nom: "Warm",
                quoi: ["chaud et épais.", "warm and thick."],
              },
              {
                nom: "Grit",
                quoi: ["sale, il mord.", "dirty, it bites."],
              },
            ],
          },
          {
            nom: ["Edge", "Edge"],
            quoi: [
              "PUNCH écoute surtout le haut médium : il calme ce qui agresse et garde le corps.",
              "PUNCH mostly listens to the upper mids: it calms what is harsh and keeps the body.",
            ],
          },
          {
            nom: ["Slam", "Slam"],
            quoi: [
              "Plus le son entre fort, plus il ressort bas. Pour des batteries aplaties et sales.",
              "The louder the sound comes in, the quieter it goes out. For flat, dirty drums.",
            ],
          },
        ],
      },
      {
        titre: ["VELVET", "VELVET"],
        reglages: [
          {
            nom: ["Ratio", "Ratio"],
            quoi: [
              "Combien elle retient ce qui dépasse le seuil. Plus haut : plus serré.",
              "How much it holds back what goes over the threshold. Higher: tighter.",
            ],
          },
          {
            nom: ["Tube", "Tube"],
            quoi: [
              "Combien les lampes chauffent : de l'épaisseur, puis de la saturation.",
              "How hot the tubes run: thickness first, then saturation.",
            ],
          },
          {
            nom: ["Body", "Body"],
            quoi: [
              "Plus ou moins de grave, après la compression.",
              "More or less low end, after the compression.",
            ],
          },
          {
            nom: ["Air", "Air"],
            quoi: [
              "Plus ou moins d'aigu, après la compression. Ouvre une voix.",
              "More or less highs, after the compression. Opens up a vocal.",
            ],
          },
        ],
      },
      {
        titre: ["DRUM", "DRUM"],
        reglages: [
          {
            nom: ["Mode", "Mode"],
            quoi: ["La façon dont Drive sature.", "The way Drive saturates."],
            choix: [
              {
                nom: "Soft",
                quoi: ["rond.", "round."],
              },
              {
                nom: "Firm",
                quoi: ["plus franc.", "firmer."],
              },
              {
                nom: "Hard",
                quoi: [
                  "coupe net, avec plus de grave.",
                  "clips hard, with more low end.",
                ],
              },
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Pousse la batterie dans la saturation. Le volume reste le même si Auto est allumé.",
              "Pushes the drums into saturation. The volume stays the same when Auto is on.",
            ],
          },
          {
            nom: ["Crunch", "Crunch"],
            quoi: [
              "Croque le médium et l'aigu, sans toucher au grave.",
              "Bites into the mids and highs, without touching the lows.",
            ],
          },
          {
            nom: ["Damp", "Damp"],
            quoi: [
              "Coupe l'aigu que la saturation a ajouté.",
              "Cuts the highs that saturation added.",
            ],
          },
          {
            nom: ["Transients", "Transients"],
            quoi: [
              "À droite, les coups claquent plus. À gauche, ce qui traîne derrière eux disparaît.",
              "To the right, hits snap more. To the left, what trails behind them disappears.",
            ],
          },
          {
            nom: ["Boom", "Boom"],
            quoi: [
              "Un grave qui résonne à chaque coup, comme une peau qu'on frappe.",
              "A low note that rings on every hit, like a drum skin being struck.",
            ],
          },
          {
            nom: ["Boom Freq", "Boom Freq"],
            quoi: [
              "La note de ce grave. Accorde-la sur ton kick ou ta basse.",
              "The note of that low end. Tune it to your kick or your bass.",
            ],
          },
          {
            nom: ["Boom Decay", "Boom Decay"],
            quoi: [
              "Combien de temps ce grave résonne.",
              "How long that low end rings.",
            ],
          },
          {
            nom: ["Comp", "Comp"],
            quoi: [
              "Un petit compresseur à l'entrée de DRUM, déjà réglé pour la batterie.",
              "A small compressor at the input of DRUM, already set for drums.",
            ],
          },
        ],
      },
      {
        titre: ["GLUE", "GLUE"],
        reglages: [
          {
            nom: ["Ratio", "Ratio"],
            quoi: [
              "Combien elle retient ce qui dépasse le seuil. Plus haut : plus serré.",
              "How much it holds back what goes over the threshold. Higher: tighter.",
            ],
          },
          {
            nom: ["Range", "Range"],
            quoi: [
              "Le maximum que GLUE a le droit de retirer. À -3 dB, impossible d'écraser le mix.",
              "The most GLUE is allowed to take away. At -3 dB, the mix cannot be crushed.",
            ],
          },
          {
            nom: ["Soft Clip", "Soft Clip"],
            quoi: [
              "Arrondit les sommets à la sortie de GLUE : plus fort sans dépasser.",
              "Rounds the peaks at the output of GLUE: louder without going over.",
            ],
          },
          {
            nom: ["Release Auto", "Auto release"],
            quoi: [
              "La position Auto de Release : elle s'adapte au son, le classique du bus.",
              "The Auto position of Release: it follows the sound, the bus classic.",
            ],
          },
        ],
      },
      {
        titre: ["Entrée et sortie", "In and out"],
        reglages: [
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau qui entre. Plus haut : toutes les machines travaillent plus.",
              "The input level. Higher: every machine works harder.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "Les compresseurs n'écoutent pas sous cette fréquence : le kick ne fait plus pomper le reste. Le son, lui, garde ses graves.",
              "The compressors do not listen below this frequency: the kick stops pumping the rest. The sound itself keeps its lows.",
            ],
          },
          {
            nom: ["Sidechain", "Sidechain"],
            quoi: [
              "Ce que les compresseurs écoutent : cette piste, ou une autre.",
              "What the compressors listen to: this track, or another one.",
            ],
          },
          {
            nom: ["Stereo Link", "Stereo Link"],
            quoi: [
              "À 100 %, la gauche et la droite baissent ensemble. À 0 %, chacune pour soi.",
              "At 100 %, left and right go down together. At 0 %, each on its own.",
            ],
          },
          {
            nom: ["Auto Gain", "Auto Gain"],
            quoi: [
              "Rend le volume que la compression enlève. Tu compares le son, pas la force.",
              "Gives back the volume that compression takes away. You compare the sound, not the loudness.",
            ],
          },
          {
            nom: ["Plafond", "Ceiling"],
            quoi: [
              "Le son ne dépasse jamais 0 dB en sortant.",
              "The sound never goes over 0 dB on its way out.",
            ],
          },
          {
            nom: ["Qualité", "Quality"],
            quoi: [
              "Combien de fois plus vite Comp calcule. Plus haut : saturation plus propre dans l'aigu, plus de processeur.",
              "How many times faster Comp computes. Higher: cleaner saturation in the highs, more CPU.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et tout Comp.",
              "The blend between the original sound and all of Comp.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: [
              "Le volume à la sortie de Comp.",
              "The volume at the output of Comp.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Caisse claire qui claque", "Snare that cracks"],
        [
          "PUNCH, 4:1, Attack long, Release court, 4 à 6 dB retirés.",
          "PUNCH, 4:1, long Attack, short Release, 4 to 6 dB of reduction.",
        ],
      ],
      [
        ["Coller un bus", "Gluing a bus"],
        [
          "GLUE, 2:1, Attack 30 ms, Release Auto, 2 dB retirés.",
          "GLUE, 2:1, Attack 30 ms, Auto Release, 2 dB of reduction.",
        ],
      ],
    ],
  },
  multiband: {
    debut: [
      [
        "Place les coupures dans les creux de ton morceau.",
        "Put the crossovers in the dips of your track.",
      ],
      [
        "Dans chaque bande, tire le seuil vers le bas jusqu'à la voir travailler.",
        "In each band, drag the threshold down until you see it work.",
      ],
      [
        "Vise 1 à 3 dB retirés sur un mix, 3 à 6 sur une batterie.",
        "Aim for 1 to 3 dB of reduction on a mix, 3 to 6 on drums.",
      ],
      [
        "Dose tout d'un geste avec Amount.",
        "Dose everything at once with Amount.",
      ],
    ],
    groupes: [
      {
        titre: ["Les bandes", "The bands"],
        reglages: [
          {
            nom: ["La coupure", "Crossover"],
            quoi: [
              "La limite entre deux bandes. Tire-la de côté, par son trait ou par son chiffre. Elle ne passe jamais par-dessus la suivante. Double-clic : départ.",
              "The border between two bands. Drag it sideways, by its line or its number. It never crosses the next one. Double-click: default.",
            ],
            usage: [
              "Place-la dans un creux du morceau, jamais au milieu de la note de la basse.",
              "Put it in a gap of the track, never in the middle of the bass note.",
            ],
          },
          {
            nom: ["La bande", "The band"],
            quoi: [
              "Allume ou éteint cette bande. Éteinte, son passage du son n'est pas touché du tout.",
              "Turns this band on or off. Off, its part of the sound is not touched at all.",
            ],
          },
          {
            nom: ["Threshold", "Threshold"],
            quoi: [
              "Au-dessus de ce niveau, la bande est retenue. Plus bas : elle travaille plus. À 0 dB, elle ne retient rien.",
              "Above this level, the band is held back. Lower: it works harder. At 0 dB, it holds nothing back.",
            ],
            usage: [
              "Vise 1 à 3 dB retirés sur un mix, 3 à 6 sur une batterie.",
              "Aim for 1 to 3 dB removed on a mix, 3 to 6 on drums.",
            ],
          },
          {
            nom: ["Ratio", "Ratio"],
            quoi: [
              "Combien la bande retient ce qui dépasse. 1.5:1 ne s'entend presque pas, 4:1 est ferme, inf:1 est un mur.",
              "How much the band holds back what goes over. 1.5:1 is barely heard, 4:1 is firm, inf:1 is a wall.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps pour retenir, choisi tout seul entre ces deux bornes : au plus court sur un gros pic, plus long sinon. Le petit trait dit où il en est. Tire un bout, ou le milieu.",
              "The time to hold back, chosen on its own between these two ends: shortest on a big peak, longer otherwise. The small line shows where it is. Drag one end, or the middle.",
            ],
            usage: [
              "Long dans le grave, pour que le kick garde son coup. Court dans l'aigu.",
              "Long in the lows, so the kick keeps its punch. Short in the highs.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps pour relâcher, choisi tout seul entre ces deux bornes : court après un pic isolé, long quand la bande est retenue depuis longtemps. Ça ne pompe pas. Tire un bout, ou le milieu.",
              "The time to let go, chosen on its own between these two ends: short after a single peak, long when the band has been held for a while. It does not pump. Drag one end, or the middle.",
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Le volume de la bande, après la compression. Avec Match, tu changes l'équilibre du son, pas sa force.",
              "The band's volume, after compression. With Match, you change the balance of the sound, not its loudness.",
            ],
          },
          {
            nom: ["Level", "Level"],
            quoi: [
              "En parallèle : combien de cette bande compressée s'ajoute au son d'origine. Tout en bas : rien.",
              "In parallel: how much of this compressed band is added to the original sound. All the way down: none.",
            ],
          },
          {
            nom: ["Floor", "Floor"],
            quoi: [
              "Sous ce niveau, un son compte comme faible : c'est là que Lift agit.",
              "Below this level, a sound counts as quiet: that is where Lift works.",
            ],
          },
          {
            nom: ["Lift", "Lift"],
            quoi: [
              "À droite, les sons faibles remontent : détails, pièce, queues. À gauche, ils descendent : moins de souffle et de pièce. Au milieu : rien.",
              "To the right, quiet sounds come up: detail, room, tails. To the left, they go down: less noise and room. In the middle: nothing.",
            ],
            usage: [
              "Un peu dans l'aigu, et les détails d'un morceau reviennent sans le rendre plus fort.",
              "A little in the highs, and the details of a track come back without making it louder.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: [
              "Écoute cette bande seule. Tu peux en allumer plusieurs. Le projet ne le garde pas.",
              "Listen to this band alone. You can turn on several. The project does not keep it.",
            ],
            usage: [
              "Pour choisir une coupure : on entend tout de suite ce qui tombe du mauvais côté.",
              "To choose a crossover: you hear at once what falls on the wrong side.",
            ],
          },
          {
            nom: ["Lier", "Link"],
            quoi: [
              "Les bandes liées se règlent ensemble : bouge un réglage de l'une, les autres font le même chemin et gardent leurs écarts. Clic droit : toutes, ou aucune.",
              "Linked bands are set together: move a setting on one, the others travel the same distance and keep their offsets. Right-click: all, or none.",
            ],
          },
        ],
      },
      {
        titre: ["Ce qu'on voit", "What you see"],
        reglages: [
          {
            nom: ["Le volume de la bande", "Band volume"],
            quoi: [
              "Tire de haut en bas pour monter ou baisser la bande. La courbe suit ce que Multiband change en ce moment, et le chiffre au-dessus dit de combien de dB.",
              "Drag up and down to raise or lower the band. The curve follows what Multiband changes right now, and the number above says by how many dB.",
            ],
          },
          {
            nom: ["Le seuil à la souris", "Threshold by hand"],
            quoi: [
              "Tire de haut en bas, n'importe où dans la bande : au-dessus du trait, elle est retenue. La molette, ou Cmd et tirer, règle le Ratio. Chaque bande a sa couleur : vive, elle dépasse le seuil.",
              "Drag up and down, anywhere in the band: above the line, it is held back. The wheel, or Cmd and drag, sets the Ratio. Each band has its color: bright, it goes over the threshold.",
            ],
          },
          {
            nom: ["La courbe", "The curve"],
            quoi: [
              "De gauche à droite ce qui entre, de bas en haut ce qui sort. La bille suit le son. Tire de côté pour Thresh, de haut en bas pour Ratio.",
              "Left to right, what comes in; bottom to top, what goes out. The ball follows the sound. Drag sideways for Thresh, up and down for Ratio.",
            ],
          },
          {
            nom: ["Le plancher", "The floor"],
            quoi: [
              "Sous ce trait, Lift agit : la flèche dit s'il relève les sons faibles ou s'il les baisse. Tire-le de haut en bas.",
              "Below this line, Lift works: the arrow tells whether it raises quiet sounds or lowers them. Drag it up or down.",
            ],
          },
          {
            nom: ["Le volume entendu", "Loudness"],
            quoi: [
              "Le volume tel que l'oreille l'entend, sur trois secondes, avant et après Multiband. Avec Match, les deux se rejoignent.",
              "The volume the way the ear hears it, over three seconds, before and after Multiband. With Match, the two meet.",
            ],
          },
          {
            nom: ["Écouter la différence", "Listen to the difference"],
            quoi: [
              "N'entendre que ce que Multiband change, pour savoir ce qu'il enlève ou ajoute. Le projet ne le garde pas.",
              "Hear only what Multiband changes, to know what it removes or adds. The project does not keep it.",
            ],
            usage: [
              "Si tu reconnais le morceau en entier, tu en fais trop.",
              "If you recognise the whole track, you are overdoing it.",
            ],
          },
        ],
      },
      {
        titre: ["Le tout", "Everything"],
        reglages: [
          {
            nom: ["Amount", "Amount"],
            quoi: [
              "Tout ce que Multiband fait, d'un seul geste. 0 % : rien. 100 % : tes réglages. 200 % : deux fois plus.",
              "Everything Multiband does, in one move. 0%: nothing. 100%: your settings. 200%: twice as much.",
            ],
            usage: [
              "Règle les bandes un peu trop fort, puis reviens ici jusqu'à ce que ce soit juste bien.",
              "Set the bands a bit too strong, then come back here until it is just right.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "Multiplie tous les temps des cinq bandes. Plus petit : nerveux. Plus grand : posé.",
              "Multiplies every time in all five bands. Smaller: snappy. Larger: relaxed.",
            ],
          },
          {
            nom: ["RMS", "RMS"],
            quoi: [
              "Ce que les bandes écoutent. À gauche, les pics : ça attrape les coups. À droite, la moyenne : ça suit le volume, plus doux.",
              "What the bands listen to. To the left, the peaks: it catches the hits. To the right, the average: it follows the volume, gentler.",
            ],
          },
          {
            nom: ["Knee", "Knee"],
            quoi: [
              "La douceur du seuil. Grand : la bande commence à retenir avant, petit à petit. À 0 dB : d'un coup.",
              "How soft the threshold is. Large: the band starts holding back earlier, little by little. At 0 dB: all at once.",
            ],
          },
          {
            nom: ["Stereo Link", "Stereo Link"],
            quoi: [
              "À 100 %, les deux canaux baissent ensemble et l'image ne bouge pas. À 0 %, chacun pour soi.",
              "At 100%, both channels go down together and the image does not move. At 0%, each on its own.",
            ],
          },
          {
            nom: ["Parallel", "Parallel"],
            quoi: [
              "Le son d'origine reste entier, et les bandes compressées s'ajoutent par-dessus. Plus dense, sans perdre les coups. Gain devient Level.",
              "The original sound stays whole, and the compressed bands are added on top. Denser, without losing the hits. Gain becomes Level.",
            ],
            usage: [
              "Pour épaissir une batterie qui claque déjà bien.",
              "To thicken drums that already hit well.",
            ],
          },
          {
            nom: ["Match", "Match"],
            quoi: [
              "Garde le même volume qu'à l'entrée, tel que l'oreille l'entend. Tu compares le son, pas sa force.",
              "Keeps the same volume as the input, the way the ear hears it. You compare the sound, not its loudness.",
            ],
          },
          {
            nom: ["Les canaux", "Channels"],
            quoi: [
              "Ce que Multiband travaille : les deux côtés, le centre et les côtés à part, ou une seule de ces parties.",
              "What Multiband works on: both sides, the centre and the sides apart, or just one of these parts.",
            ],
            choix: [
              {
                nom: "Stereo",
                quoi: [
                  "les deux côtés, ensemble ou non selon Link.",
                  "both sides, together or not depending on Link.",
                ],
              },
              {
                nom: "Mid/Side",
                quoi: [
                  "le centre d'un côté, les côtés de l'autre. Link les garde ensemble.",
                  "the centre on one hand, the sides on the other. Link keeps them together.",
                ],
              },
              {
                nom: "Mid",
                quoi: [
                  "seulement ce qui est au centre.",
                  "only what is in the centre.",
                ],
              },
              {
                nom: "Side",
                quoi: ["seulement les côtés.", "only the sides."],
              },
              {
                nom: "Left",
                quoi: ["seulement la gauche.", "only the left."],
              },
              {
                nom: "Right",
                quoi: ["seulement la droite.", "only the right."],
              },
            ],
          },
          {
            nom: ["La pente", "Slope"],
            quoi: [
              "Comment les bandes se séparent. 12 dB : elles se fondent. 48 dB : elles se coupent net.",
              "How the bands separate. 12 dB: they blend. 48 dB: they split cleanly.",
            ],
            choix: [
              {
                nom: "12 dB",
                quoi: [
                  "les bandes se fondent, c'est le plus doux.",
                  "the bands blend, it is the softest.",
                ],
              },
              {
                nom: "24 dB",
                quoi: [
                  "le bon équilibre, bon partout.",
                  "the right balance, good everywhere.",
                ],
              },
              {
                nom: "48 dB",
                quoi: [
                  "chaque bande est bien séparée. Pour un grave précis.",
                  "each band is well separated. For a precise low end.",
                ],
              },
            ],
          },
          {
            nom: ["Qualité", "Quality"],
            quoi: [
              "Comment le son est coupé en bandes. High et Ultra : phase linéaire, le son ne bouge pas là où rien ne travaille. Live : sans retard, pour jouer.",
              "How the sound is split into bands. High and Ultra: linear phase, the sound does not change where nothing works. Live: no delay, for playing.",
            ],
            choix: [
              {
                nom: "Live",
                quoi: [
                  "aucun retard, pour jouer et enregistrer.",
                  "no delay, for playing and recording.",
                ],
              },
              {
                nom: "High",
                quoi: [
                  "phase linéaire : propre, avec un petit retard que Sonaa Studio compense.",
                  "linear phase: clean, with a small delay that Sonaa Studio makes up for.",
                ],
              },
              {
                nom: "Ultra",
                quoi: [
                  "phase linéaire, encore plus nette dans le grave. Pour finir un morceau.",
                  "linear phase, even sharper in the low end. For finishing a track.",
                ],
              },
            ],
          },
          {
            nom: ["Sidechain", "Sidechain"],
            quoi: [
              "Ce que les bandes écoutent : cette piste, ou une autre. Le kick peut creuser le grave d'une basse sans toucher au reste.",
              "What the bands listen to: this track, or another. The kick can carve the low end of a bass without touching the rest.",
            ],
            usage: [
              "Pratique sur un bus de synthés : ils se poussent seulement là où le kick passe.",
              "Handy on a synth bus: they move aside only where the kick goes.",
            ],
          },
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau qui entre. Plus haut : les cinq bandes travaillent plus.",
              "The level going in. Higher: all five bands work harder.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: [
              "Le volume à la sortie de Multiband.",
              "The volume at Multiband's output.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Batterie plus dense", "Denser drums"],
        [
          "Parallel allumé, 4:1 sur les bandes, puis Level à ton goût.",
          "Parallel on, 4:1 on the bands, then Level to taste.",
        ],
      ],
      [
        ["Le kick creuse la basse", "Kick ducks the bass"],
        [
          "Sidechain sur la piste du kick, seule la bande grave travaille.",
          "Sidechain on the kick track, only the low band works.",
        ],
      ],
    ],
  },
  punch: {
    debut: [
      [
        "Pose Punch sur une batterie ou une percussion.",
        "Put Punch on drums or percussion.",
      ],
      [
        "Attack à droite : ça claque. À gauche : ça s'adoucit.",
        "Attack to the right: it snaps. To the left: it softens.",
      ],
      [
        "Sustain décide de la longueur derrière le coup.",
        "Sustain sets how long the tail is.",
      ],
      [
        "Allume Auto Gain pour comparer à volume égal.",
        "Switch on Auto Gain to compare at equal volume.",
      ],
    ],
    groupes: [
      {
        titre: ["Le coup", "The hit"],
        reglages: [
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "À droite, le début de chaque coup claque plus fort. À gauche, il s'adoucit. Le reste du son ne bouge pas.",
              "To the right, the start of each hit snaps harder. To the left, it softens. The rest of the sound stays put.",
            ],
            usage: [
              "Une caisse molle qui se perd dans le mix : pousse à droite, elle passe devant.",
              "A soft snare lost in the mix: push right, it steps forward.",
            ],
          },
          {
            nom: ["Sustain", "Sustain"],
            quoi: [
              "À droite, ce qui suit le coup remonte : corps, pièce, queue. À gauche, le son devient court et sec.",
              "To the right, what follows the hit comes up: body, room, tail. To the left, the sound gets short and dry.",
            ],
            usage: [
              "À gauche, une boucle trop longue devient sèche et laisse de la place à la basse.",
              "To the left, a loop that rings too long turns dry and leaves room for the bass.",
            ],
          },
          {
            nom: ["Durée de l’attaque", "Attack length"],
            quoi: [
              "Combien de temps après le coup compte comme de l'attaque. Court : un clic. Long : tout l'impact.",
              "How much time after the hit counts as attack. Short: a click. Long: the whole impact.",
            ],
          },
          {
            nom: ["Durée du sustain", "Sustain length"],
            quoi: [
              "Jusqu'où Sustain agit après le coup. Court : juste derrière. Long : toute la queue.",
              "How far Sustain acts after the hit. Short: just behind it. Long: the whole tail.",
            ],
          },
          {
            nom: ["Floor", "Floor"],
            quoi: [
              "Sous ce niveau, Punch n'ajoute rien : le souffle et les petits bruits restent en bas.",
              "Below this level, Punch adds nothing: hiss and small noises stay down.",
            ],
          },
          {
            nom: ["L’onde", "The waveform"],
            quoi: [
              "Le son qui sort, en direct. Vif, au bout des barres : ce que Punch ajoute. Pâle : ce qu'il enlève. En bas, de combien de dB, l'attaque et le sustain chacun de sa couleur.",
              "The sound that comes out, live. Bright, at the end of the bars: what Punch adds. Pale: what it takes away. At the bottom, by how many dB, attack and sustain each in its own color.",
            ],
          },
          {
            nom: ["Le coup dessiné", "The drawn hit"],
            quoi: [
              "Un coup, avant en trait gris et après en couleur. Tire un point : haut et bas pour la force, de côté pour la durée. Double-clic : zéro.",
              "One hit, before as a grey line and after in color. Drag a point: up and down for strength, sideways for length. Double-click: zero.",
            ],
          },
        ],
      },
      {
        titre: ["Les trois bandes", "Three bands"],
        reglages: [
          {
            nom: ["Bands", "Bands"],
            quoi: [
              "Coupe le son en trois bandes. Chacune ajoute ses réglages à ceux du haut : resserre le grave, ouvre l'aigu.",
              "Splits the sound into three bands. Each adds its settings to the main ones: tighten the lows, open the highs.",
            ],
          },
          {
            nom: ["Coupure grave", "Low crossover"],
            quoi: [
              "La limite entre les graves et les médiums.",
              "The border between lows and mids.",
            ],
          },
          {
            nom: ["Coupure aiguë", "High crossover"],
            quoi: [
              "La limite entre les médiums et les aigus.",
              "The border between mids and highs.",
            ],
          },
          {
            nom: ["Attaque de la bande", "Band attack"],
            quoi: [
              "L'attaque de cette bande, en plus du grand réglage Attack.",
              "This band's attack, on top of the main Attack setting.",
            ],
          },
          {
            nom: ["Sustain de la bande", "Band sustain"],
            quoi: [
              "Le sustain de cette bande, en plus du grand réglage Sustain.",
              "This band's sustain, on top of the main Sustain setting.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: ["Écoute cette bande seule.", "Hear this band alone."],
          },
        ],
      },
      {
        titre: ["Où et comment", "Where and how"],
        reglages: [
          {
            nom: ["Où", "Where"],
            quoi: [
              "Stéréo : tout le son. Mid : seulement ce qui est au centre. Side : seulement les côtés.",
              "Stereo: the whole sound. Mid: only what is in the center. Side: only the sides.",
            ],
            choix: [
              {
                nom: "Stéréo",
                quoi: ["tout le son.", "the whole sound."],
              },
              {
                nom: "Mid",
                quoi: [
                  "le centre : kick, basse, voix.",
                  "the centre: kick, bass, voice.",
                ],
              },
              {
                nom: "Side",
                quoi: [
                  "les côtés : largeur et réverbe.",
                  "the sides: width and reverb.",
                ],
              },
            ],
          },
          {
            nom: ["Sidechain", "Sidechain"],
            quoi: [
              "Les coups viennent de cette piste, ou d'une autre : ton kick peut faire claquer une nappe.",
              "The hits come from this track, or from another one: your kick can make a pad snap.",
            ],
          },
          {
            nom: ["Lookahead", "Lookahead"],
            quoi: [
              "Écoute deux millisecondes d'avance : l'attaque est prise dès son tout début. Sonaa Studio compense le retard.",
              "Listens two milliseconds ahead: the attack is caught from its very start. Sonaa Studio compensates the delay.",
            ],
          },
          {
            nom: ["Écoute : Tout", "Listen: All"],
            quoi: [
              "Le son normal, tel qu'il sort.",
              "The normal sound, as it comes out.",
            ],
          },
          {
            nom: ["Écoute : Attaque", "Listen: Attack"],
            quoi: [
              "Écoute seulement ce que Punch prend pour de l'attaque. Pratique pour régler sa durée.",
              "Hear only what Punch takes as attack. Handy for setting its length.",
            ],
          },
          {
            nom: ["Écoute : Corps", "Listen: Body"],
            quoi: [
              "Écoute le son sans ses attaques.",
              "Hear the sound without its attacks.",
            ],
          },
          {
            nom: ["Écoute : Différence", "Listen: Difference"],
            quoi: [
              "Écoute seulement ce que Punch change.",
              "Hear only what Punch changes.",
            ],
          },
        ],
      },
      {
        titre: ["La sortie", "Output"],
        reglages: [
          {
            nom: ["Clip", "Clip"],
            quoi: [
              "Arrondit les coups qui dépassent le plafond. Plus fort, sans crête qui sort.",
              "Rounds off the hits that go over the ceiling. Louder, with no stray peak.",
            ],
          },
          {
            nom: ["Plafond", "Ceiling"],
            quoi: [
              "Le niveau que le son ne dépasse jamais quand Clip est allumé.",
              "The level the sound never goes over when Clip is on.",
            ],
          },
          {
            nom: ["Auto Gain", "Auto Gain"],
            quoi: [
              "Garde le même volume qu'avant Punch. Tu compares le claquant, pas juste plus fort.",
              "Keeps the same volume as before Punch. You compare the snap, not just louder.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et le son travaillé.",
              "The blend between the original sound and the processed one.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Kick qui passe devant", "Kick up front"],
        [
          "Attack vers la droite, Sustain un peu à gauche.",
          "Attack to the right, Sustain a little to the left.",
        ],
      ],
      [
        ["Boucle trop roomy", "Loop with too much room"],
        [
          "Sustain à gauche, Attack au milieu.",
          "Sustain to the left, Attack in the middle.",
        ],
      ],
    ],
  },
  duck: {
    debut: [
      [
        "Pose Duck sur la basse ou les nappes.",
        "Put Duck on the bass or the pads.",
      ],
      [
        "Depth dit de combien le volume plonge.",
        "Depth sets how far the volume dips.",
      ],
      [
        "Rate donne le rythme, ou allume Trigger pour suivre le kick.",
        "Rate sets the rhythm, or turn on Trigger to follow the kick.",
      ],
      [
        "Choisis une courbe prête, puis tire ses points.",
        "Pick a ready curve, then drag its points.",
      ],
    ],
    groupes: [
      {
        titre: ["La courbe", "The curve"],
        reglages: [
          {
            nom: ["Depth", "Depth"],
            quoi: [
              "Jusqu'où le volume descend. À 100 %, la piste disparaît sous le kick.",
              "How far down the volume goes. At 100 %, the track disappears under the kick.",
            ],
            usage: [
              "Autour de 50 %, la basse laisse passer le kick sans pomper. À fond : la pompe de la house.",
              "Around 50%, the bass lets the kick through without pumping. All the way: the house pump.",
            ],
          },
          {
            nom: ["Smooth", "Smooth"],
            quoi: [
              "Arrondit la courbe pour éviter les clics sur une basse.",
              "Rounds the curve to avoid clicks on a bass.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "La durée d'un cycle. Déclenché par un coup : la durée de la courbe après lui.",
              "The length of a cycle. When triggered by a hit: the length of the curve after it.",
            ],
          },
          {
            nom: ["Flip", "Flip"],
            quoi: [
              "Retourne la courbe : le son monte là où il descendait.",
              "Flips the curve: the sound rises where it fell.",
            ],
          },
          {
            nom: ["Courbes prêtes", "Ready curves"],
            quoi: [
              "Un clic pose cette courbe. Tu peux ensuite tirer ses points.",
              "One click puts this curve in. You can then drag its points.",
            ],
          },
          {
            nom: ["Snap", "Snap"],
            quoi: [
              "Les points se collent à la grille.",
              "Points stick to the grid.",
            ],
          },
        ],
      },
      {
        titre: ["Le déclencheur", "The trigger"],
        reglages: [
          {
            nom: ["Trigger", "Trigger"],
            quoi: [
              "Allumé : la courbe repart à chaque coup de la piste écoutée. Éteint : elle suit le tempo.",
              "On: the curve restarts on every hit of the track listened to. Off: it follows the tempo.",
            ],
          },
          {
            nom: ["Déclenché par", "Triggered by"],
            quoi: [
              "Audio : les coups de la piste écoutée. MIDI : ses notes, plus précis.",
              "Audio: the hits of the track listened to. MIDI: its notes, more precise.",
            ],
            choix: [
              {
                nom: "Audio",
                quoi: [
                  "les coups du son écouté.",
                  "the hits in the sound it listens to.",
                ],
              },
              {
                nom: "MIDI",
                quoi: [
                  "les notes de sa piste, sans aucun raté.",
                  "the notes of its track, never a miss.",
                ],
              },
            ],
          },
          {
            nom: ["Threshold", "Threshold"],
            quoi: [
              "Le niveau qu'un coup doit dépasser pour lancer la courbe.",
              "The level a hit must go over to start the curve.",
            ],
          },
          {
            nom: ["Hold", "Hold"],
            quoi: [
              "Le temps minimum entre deux coups : évite qu'un seul kick compte deux fois.",
              "The minimum time between two hits: keeps one kick from counting twice.",
            ],
          },
          {
            nom: ["SC Gain", "SC Gain"],
            quoi: [
              "Le niveau de ce que le déclencheur entend. Monte si des coups sont manqués.",
              "The level of what the trigger hears. Raise it if hits are missed.",
            ],
          },
          {
            nom: ["SC Mix", "SC Mix"],
            quoi: [
              "Le mélange entre la piste écoutée et la tienne, pour le déclencheur seulement.",
              "The mix between the track listened to and yours, for the trigger only.",
            ],
          },
          {
            nom: ["SC EQ", "SC EQ"],
            quoi: [
              "Filtre ce que le déclencheur entend, pour ne garder que le kick. Le son de ta piste ne change jamais.",
              "Filters what the trigger hears, to keep only the kick. Your track's sound never changes.",
            ],
          },
          {
            nom: ["Filtre du déclencheur", "Trigger filter"],
            quoi: [
              "Ce que le déclencheur garde pour repérer les coups.",
              "What the trigger keeps to spot the hits.",
            ],
          },
          {
            nom: ["Q", "Q"],
            quoi: [
              "La largeur du filtre du déclencheur.",
              "The width of the trigger's filter.",
            ],
          },
        ],
      },
      {
        titre: ["Les trois bandes", "Three bands"],
        reglages: [
          {
            nom: ["Bands", "Bands"],
            quoi: [
              "Coupe le son en trois bandes, chacune avec sa profondeur. Creuse les graves sous le kick sans toucher aux aigus.",
              "Splits the sound into three bands, each with its own depth. Dig out the lows under the kick without touching the highs.",
            ],
          },
          {
            nom: ["Coupure grave", "Low crossover"],
            quoi: [
              "La limite entre les graves et les médiums.",
              "The border between lows and mids.",
            ],
          },
          {
            nom: ["Coupure aiguë", "High crossover"],
            quoi: [
              "La limite entre les médiums et les aigus.",
              "The border between mids and highs.",
            ],
          },
          {
            nom: ["Graves", "Lows"],
            quoi: [
              "Combien les graves descendent. C'est là que le kick a besoin de place.",
              "How far the lows go down. That's where the kick needs room.",
            ],
          },
          {
            nom: ["Médiums", "Mids"],
            quoi: [
              "Combien les médiums descendent.",
              "How far the mids go down.",
            ],
          },
          {
            nom: ["Aigus", "Highs"],
            quoi: [
              "Combien les aigus descendent. Laisse-les haut pour garder l'air.",
              "How far the highs go down. Leave them up to keep the air.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: [
              "Écoute cette bande seule, avec son volume.",
              "Hear this band alone, with its volume.",
            ],
          },
        ],
      },
      {
        titre: ["Le grave", "The low end"],
        reglages: [
          {
            nom: ["Rotate", "Rotate"],
            quoi: [
              "Tourne la phase sous 120 Hz pour que la basse et le kick s'ajoutent au lieu de s'annuler. 52 ms de retard, que Sonaa Studio compense.",
              "Turns the phase below 120 Hz so the bass and the kick add up instead of canceling out. 52 ms of delay, which Sonaa Studio compensates.",
            ],
          },
          {
            nom: ["Angle", "Angle"],
            quoi: [
              "De combien la phase du grave tourne. Cherche l'endroit où le grave est le plus fort.",
              "How far the phase of the lows turns. Look for the spot where the lows are strongest.",
            ],
          },
          {
            nom: ["Match", "Match"],
            quoi: [
              "Écoute trois secondes de kick et de basse, puis trouve l'angle tout seul.",
              "Listens to three seconds of kick and bass, then finds the angle by itself.",
            ],
          },
          {
            nom: ["Mono", "Mono"],
            quoi: [
              "Bass : le grave au centre, le reste garde sa largeur. Mono : tout au centre.",
              "Bass: the lows in the center, the rest keeps its width. Mono: everything in the center.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: [
                  "la largeur reste telle quelle.",
                  "the width stays as it is.",
                ],
              },
              {
                nom: "Bass",
                quoi: [
                  "le grave au centre, le reste garde sa largeur.",
                  "the lows in the centre, the rest keeps its width.",
                ],
              },
              {
                nom: "Mono",
                quoi: ["tout au centre.", "everything in the centre."],
              },
            ],
          },
          {
            nom: ["Mono Freq", "Mono Freq"],
            quoi: [
              "Sous cette fréquence, tout est au centre.",
              "Below this frequency, everything is in the center.",
            ],
          },
        ],
      },
      {
        titre: ["Le gate au pas", "Step gate"],
        reglages: [
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Un gate au pas, sur une mesure, à la place de la courbe. Elle est gardée.",
              "A step gate, over one bar, instead of the curve. The curve is kept.",
            ],
          },
          {
            nom: ["Pattern", "Pattern"],
            quoi: [
              "Huit motifs à toi pour le gate.",
              "Eight patterns of your own for the gate.",
            ],
          },
          {
            nom: ["Pas", "Step"],
            quoi: ["La durée d'un pas du gate.", "The length of a gate step."],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "La longueur de chaque pas ouvert.",
              "The length of each open step.",
            ],
          },
          {
            nom: ["Fade", "Fade"],
            quoi: [
              "Adoucit le début et la fin de chaque pas.",
              "Softens the start and the end of each step.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["La pompe de la house", "House pumping"],
        [
          "Trigger éteint, Rate 1/4, Depth à fond.",
          "Trigger off, Rate 1/4, Depth all the way.",
        ],
      ],
      [
        ["La basse laisse passer le kick", "Bass makes room for the kick"],
        [
          "Trigger sur la piste du kick, Depth autour de 50 %.",
          "Trigger on the kick track, Depth around 50 %.",
        ],
      ],
    ],
  },
  gate: {
    debut: [
      [
        "Choisis ce qui ouvre la porte : le volume (Level) ou des notes (Notes).",
        "Pick what opens the gate: volume (Level) or notes (Notes).",
      ],
      [
        "Descends Threshold jusqu'à ce qu'elle s'ouvre sur les bons coups.",
        "Lower Threshold until it opens on the right hits.",
      ],
      ["Règle Attack, Hold et Release.", "Set Attack, Hold and Release."],
      ["Floor : jusqu'où elle se ferme.", "Floor: how far it closes."],
    ],
    groupes: [
      {
        titre: ["Ce qui ouvre", "What opens it"],
        reglages: [
          {
            nom: ["Trigger", "Trigger"],
            quoi: [
              "Ce qui ouvre la porte : le volume du son, ou des notes.",
              "What opens the gate: the level of the sound, or notes.",
            ],
            usage: [
              "Notes sur une nappe tenue : elle devient un rythme que tu joues au clavier.",
              "Notes on a held pad: it becomes a rhythm that you play on the keyboard.",
            ],
            choix: [
              {
                nom: "Level",
                quoi: [
                  "le volume, comme une porte classique.",
                  "the level, like a classic gate.",
                ],
              },
              {
                nom: "Notes",
                quoi: [
                  "chaque note l'ouvre, celles de la piste ou d'une autre.",
                  "each note opens it, from this track or another.",
                ],
              },
            ],
          },
          {
            nom: ["La piste qui commande", "The driving track"],
            quoi: [
              "Le son, ou les notes, d'une autre piste ouvrent la porte de celle-ci.",
              "The sound, or the notes, of another track open the gate of this one.",
            ],
            usage: [
              "Des charlestons qui ouvrent une nappe : elle prend leur groove.",
              "Hi-hats that open a pad: it takes on their groove.",
            ],
          },
          {
            nom: ["Listen", "Listen"],
            quoi: [
              "Fait entendre ce qui commande la porte, après Low Cut et High Cut. Pour viser juste.",
              "Plays what controls the gate, after Low Cut and High Cut. To aim right.",
            ],
          },
          {
            nom: ["Threshold", "Threshold"],
            quoi: [
              "Le volume à partir duquel la porte s'ouvre. Plus haut, seuls les coups les plus forts passent.",
              "The level from which the gate opens. Higher, only the loudest hits go through.",
            ],
          },
          {
            nom: ["Return", "Return"],
            quoi: [
              "De combien le son doit redescendre avant qu'elle se referme. Sans lui, un son qui tremble au seuil la fait battre.",
              "How far the sound must fall before it closes again. Without it, a sound that wavers at the threshold makes it flutter.",
            ],
            usage: [
              "3 à 6 dB pour une batterie, 10 et plus pour une fin qui traîne.",
              "3 to 6 dB for drums, 10 and up for a long tail.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "Enlève les graves de ce qui commande la porte. Le son que tu entends n'est pas touché.",
              "Takes the lows out of what controls the gate. The sound you hear is not touched.",
            ],
            usage: [
              "Sur une boucle : le kick n'ouvre plus rien, les charlestons oui.",
              "On a loop: the kick opens nothing any more, the hi-hats do.",
            ],
          },
          {
            nom: ["High Cut", "High Cut"],
            quoi: [
              "Enlève les aigus de ce qui commande la porte : il ne reste que le corps, un kick par exemple.",
              "Takes the highs out of what controls the gate: only the body is left, a kick for example.",
            ],
          },
          {
            nom: ["Flip", "Flip"],
            quoi: [
              "À l'envers : elle se ferme quand le son passe le seuil, et laisse passer le reste.",
              "Upside down: it closes when the sound goes over the threshold, and lets the rest through.",
            ],
            usage: [
              "En écoutant le kick : un trou net à chaque coup.",
              "While listening to the kick: a clean hole at every hit.",
            ],
          },
        ],
      },
      {
        titre: ["Les temps", "Timing"],
        reglages: [
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps que met la porte à s'ouvrir. Court : le claquant reste. Long : le son arrive en fondu, comme joué à l'envers.",
              "How long the gate takes to open. Short: the snap stays. Long: the sound fades in, as if played backwards.",
            ],
          },
          {
            nom: ["Hold", "Hold"],
            quoi: [
              "Le temps où elle reste ouverte une fois le son redescendu.",
              "How long it stays open once the sound has dropped.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met la porte à se fermer. Court : une coupe nette. Long : le son meurt tout seul.",
              "How long the gate takes to close. Short: a clean cut. Long: the sound dies away by itself.",
            ],
          },
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Chaque coup ouvre la porte pour une durée en notes, même si le son est plus long ou plus court.",
              "Each hit opens the gate for a length in notes, even if the sound is longer or shorter.",
            ],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "La durée que chaque coup ouvre, en notes, au tempo de la Session.",
              "The length each hit opens, in notes, at the tempo of the Session.",
            ],
            usage: [
              "1/16 sur des noires : une nappe hachée, tout droit.",
              "1/16 on quarter notes: a chopped pad, dead straight.",
            ],
          },
          {
            nom: ["Look", "Look"],
            quoi: [
              "Prend de l'avance : la porte est déjà ouverte quand le coup arrive. Il retarde la piste d'autant, rattrapé partout.",
              "Looks ahead: the gate is already open when the hit arrives. It delays the track by as much, made up everywhere.",
            ],
            usage: [
              "0 ms pour jouer en direct, 1 ms suffit pour garder un claquant.",
              "0 ms to play live, 1 ms is enough to keep a snap.",
            ],
            choix: [
              {
                nom: "0 ms",
                quoi: ["aucun retard.", "no delay."],
              },
              {
                nom: "1 ms",
                quoi: ["assez pour une batterie.", "enough for drums."],
              },
              {
                nom: "5 ms",
                quoi: [
                  "pour une attaque lente sans rien perdre du coup.",
                  "for a slow attack without losing any of the hit.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["La sortie et l'écran", "Output and screen"],
        reglages: [
          {
            nom: ["Floor", "Floor"],
            quoi: [
              "Ce qui reste du son quand la porte est fermée. Tout en bas, le silence. Plus haut, il recule sans disparaître.",
              "What is left of the sound when the gate is closed. All the way down, silence. Higher, it steps back without vanishing.",
            ],
            usage: [
              "-10 à -20 dB pour calmer une boucle sans qu'on entende la coupe.",
              "-10 to -20 dB to calm a loop without hearing the cut.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son d'origine et le son coupé.",
              "The blend between the original sound and the gated one.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: ["Le volume à la sortie.", "The output volume."],
          },
          {
            nom: ["La porte", "The gate"],
            quoi: [
              "Pâle : ce qui arrive. En couleur : ce qui passe. À droite, la porte s'ouvre et se ferme avec le son. Tire la ligne du seuil, les pointillés disent où elle se referme.",
              "Pale: what arrives. In color: what gets through. On the right, the gate opens and closes with the sound. Drag the threshold line, the dots show where it closes again.",
            ],
          },
          {
            nom: ["Les trois points", "The three points"],
            quoi: [
              "Comment la porte s'ouvre, reste ouverte, puis se ferme. Tire les trois points : Attack, Hold, Release. Celui de Release monte et descend aussi, pour Floor.",
              "How the gate opens, stays open, then closes. Drag the three dots: Attack, Hold, Release. The Release one also goes up and down, for Floor.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Nappe rythmée", "Rhythmic pad"],
        [
          "Trigger Notes, Sync allumé, Length 1/16.",
          "Trigger Notes, Sync on, Length 1/16.",
        ],
      ],
      [
        ["Boucle plus sèche", "Drier loop"],
        ["Floor à -15 dB, Release court.", "Floor at -15 dB, short Release."],
      ],
    ],
  },
  clipper: {
    debut: [
      [
        "Pose Clipper sur la batterie ou à la fin du mix.",
        "Put Clipper on the drums or at the end of the mix.",
      ],
      [
        "Monte Drive : plus fort, sans que les sommets dépassent.",
        "Raise Drive: louder, with no peak going over.",
      ],
      ["Soft arrondit la coupe.", "Soft rounds the cut."],
      [
        "Allume Match, puis écoute ce qui est coupé avec Listen.",
        "Switch on Match, then hear what is cut with Listen.",
      ],
    ],
    groupes: [
      {
        titre: ["Les réglages", "Settings"],
        reglages: [
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Pousse le son dans le plafond : plus fort, sans que les sommets dépassent.",
              "Pushes the sound into the ceiling: louder, without the peaks going over.",
            ],
          },
          {
            nom: ["Soft", "Soft"],
            quoi: [
              "À 0 %, la coupe est nette et garde le claquant. Plus haut, le son s'arrondit avant le plafond, plus chaud.",
              "At 0 %, the cut is sharp and keeps the snap. Higher, the sound rounds off before the ceiling, warmer.",
            ],
          },
          {
            nom: ["Plafond", "Ceiling"],
            quoi: [
              "Le niveau que le son ne dépasse pas, et à un rien près entre deux échantillons. Pour un master, -1 dB est un bon départ.",
              "The level the sound doesn't go over, and barely ever between two samples. For a master, -1 dB is a good start.",
            ],
          },
          {
            nom: ["Match", "Match"],
            quoi: [
              "Baisse la sortie d'autant que Drive monte. Tu compares à volume égal, sans te faire avoir par le plus fort.",
              "Lowers the output as much as Drive goes up. You compare at the same volume, without being fooled by the louder one.",
            ],
          },
          {
            nom: ["Listen", "Listen"],
            quoi: [
              "Écoute seulement ce qui est coupé. Si tu reconnais le morceau, tu coupes beaucoup.",
              "Listen only to what is cut. If you recognize the track, you're cutting a lot.",
            ],
          },
        ],
      },
      {
        titre: ["Ce qu'on voit", "What you see"],
        reglages: [
          {
            nom: ["Le niveau", "The level"],
            quoi: [
              "Sous la ligne, ce qui reste, de la couleur de sa force ; au-dessus, ce que le plafond coupe. Tire la ligne pour bouger le plafond, tire ailleurs pour pousser le son dedans.",
              "Below the line, what remains, in the color of its strength; above, what the ceiling cuts. Drag the line to move the ceiling, drag elsewhere to push the sound into it.",
            ],
          },
          {
            nom: ["La courbe", "The curve"],
            quoi: [
              "De gauche à droite ce qui entre, de bas en haut ce qui sort. Tire le coude vers le bas pour l'arrondir.",
              "Left to right, what goes in; bottom to top, what comes out. Drag the bend down to round it.",
            ],
          },
          {
            nom: ["Coupé, Sortie", "Clipped, Output"],
            quoi: [
              "Le plus gros sommet coupé et le niveau de sortie, sur les deux dernières secondes. De 1 à 3 dB, ça ne s'entend presque pas.",
              "The biggest peak cut and the output level, over the last two seconds. From 1 to 3 dB, you can barely hear it.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Batterie plus forte", "Louder drums"],
        [
          "Drive 3 dB, Soft 20 %, Match allumé.",
          "Drive 3 dB, Soft 20 %, Match on.",
        ],
      ],
      [
        ["Fin de mix", "End of the mix"],
        [
          "Plafond -1 dB, 1 à 3 dB coupés.",
          "Ceiling -1 dB, 1 to 3 dB clipped.",
        ],
      ],
    ],
  },
  limiter: {
    debut: [
      ["Pose Limiter en dernier sur le Main.", "Put Limiter last on the Main."],
      [
        "Règle Ceiling : -1 dB pour le streaming.",
        "Set Ceiling: -1 dB for streaming.",
      ],
      [
        "Monte Gain jusqu'à 2 à 4 dB de baisse sur les coups forts.",
        "Raise Gain until the loud hits are reduced by 2 to 4 dB.",
      ],
      ["Éteins Match avant d'exporter.", "Turn Match off before exporting."],
    ],
    groupes: [
      {
        titre: ["Les réglages", "Settings"],
        reglages: [
          {
            nom: ["Style", "Style"],
            quoi: [
              "Ce que le limiteur fait des attaques : les baisser avec le reste, ou les laisser toucher le plafond.",
              "What the limiter does with attacks: lower them with the rest, or let them touch the ceiling.",
            ],
            usage: [
              "Punch pour un morceau de club, Clean pour des nappes et des voix.",
              "Punch for a club track, Clean for pads and vocals.",
            ],
            choix: [
              {
                nom: "Clean",
                quoi: [
                  "tout baisse ensemble, sans aucune saturation.",
                  "everything drops together, with no saturation at all.",
                ],
              },
              {
                nom: "Punch",
                quoi: [
                  "les attaques touchent le plafond et s'y arrondissent, le kick garde son devant.",
                  "attacks touch the ceiling and round off there, the kick keeps its front.",
                ],
              },
              {
                nom: "Loud",
                quoi: [
                  "encore plus de coups arrondis et un retour rapide : le plus fort des trois.",
                  "even more rounded hits and a fast return: the loudest of the three.",
                ],
              },
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Pousse le son contre le plafond : tout monte, les crêtes restent où elles sont.",
              "Pushes the sound against the ceiling: everything comes up, the peaks stay where they are.",
            ],
            usage: [
              "Allume Match pour juger sans te faire avoir par le volume.",
              "Turn on Match to judge without being fooled by the level.",
            ],
          },
          {
            nom: ["Ceiling", "Ceiling"],
            quoi: [
              "Le niveau que rien ne dépasse, même entre deux échantillons, là où un lecteur ou un MP3 pourrait saturer.",
              "The level nothing goes over, even between two samples, where a player or an MP3 could clip.",
            ],
            usage: [
              "-1 dB pour le streaming, -0,3 dB pour un fichier de club.",
              "-1 dB for streaming, -0.3 dB for a club file.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps que met le volume à remonter. Court : plus fort, mais la basse peut grincer. Long : plus doux, le morceau respire.",
              "How long the level takes to come back up. Short: louder, but the bass can rasp. Long: gentler, the track breathes.",
            ],
          },
          {
            nom: ["Auto", "Auto"],
            quoi: [
              "Un pic isolé se rattrape vite, un long passage lentement. Release donne toujours la vitesse générale.",
              "A single peak recovers fast, a long passage slowly. Release still sets the overall speed.",
            ],
          },
          {
            nom: ["Look", "Look"],
            quoi: [
              "L'avance que prend le volume pour baisser avant la crête. Courte : plus de mordant. Longue : plus propre. Le retard de la piste ne change pas.",
              "How early the level starts to drop before the peak. Short: more bite. Long: cleaner. The delay of the track does not change.",
            ],
          },
          {
            nom: ["Link", "Link"],
            quoi: [
              "À 100 %, les deux côtés baissent ensemble et l'image reste en place. À 0 %, chacun pour soi : plus fort et plus large, mais elle peut bouger.",
              "At 100 %, both sides drop together and the image stays in place. At 0 %, each on its own: louder and wider, but it can move.",
            ],
          },
          {
            nom: ["Match", "Match"],
            quoi: [
              "Rend à la sortie le volume que Gain a ajouté. On entend ce que le limiteur fait au son, pas qu'il est plus fort.",
              "Takes back at the output the level that Gain added. You hear what the limiter does to the sound, not that it is louder.",
            ],
            usage: [
              "Éteins-le avant d'exporter.",
              "Turn it off before you export.",
            ],
          },
          {
            nom: ["Listen", "Listen"],
            quoi: [
              "Fait entendre seulement ce qui est enlevé. Des coups secs : tout va bien. De la musique : tu pousses trop.",
              "Plays only what is taken out. Dry hits: all is well. Music: you are pushing too hard.",
            ],
          },
        ],
      },
      {
        titre: ["Ce qu'on voit", "What you see"],
        reglages: [
          {
            nom: ["Le plafond", "The ceiling line"],
            quoi: [
              "Au-dessus de la ligne : ce qui dépassait. Suspendu en haut : de combien le volume baisse. Tire vers le haut pour pousser le son, ou prends la ligne.",
              "Above the line: what went over. Hanging from the top: how far the level drops. Drag up to push the sound, or grab the line.",
            ],
            usage: [
              "Une baisse de 2 à 4 dB sur les coups forts passe inaperçue. Au-delà, le morceau commence à respirer.",
              "A drop of 2 to 4 dB on the loud hits goes unnoticed. Beyond that, the track starts to breathe.",
            ],
          },
          {
            nom: ["Volume et crête", "Loudness and peak"],
            quoi: [
              "Le volume tel qu'on l'entend, en LUFS : sur trois secondes, puis sur tout ce qui est passé. La crête, même entre deux échantillons. La plus forte baisse. Un clic repart de zéro.",
              "The level as you hear it, in LUFS: over three seconds, then over everything that played. The peak, even between two samples. The biggest drop. A click starts over.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Club", "Club"],
        [
          "Style Punch, Ceiling -0,3 dB, Auto allumé.",
          "Punch style, Ceiling -0.3 dB, Auto on.",
        ],
      ],
      [
        ["Streaming", "Streaming"],
        [
          "Style Clean, Ceiling -1 dB, vise -14 LUFS.",
          "Clean style, Ceiling -1 dB, aim for -14 LUFS.",
        ],
      ],
    ],
  },
  zenith: {
    debut: [
      [
        "Pose Zenith en dernier sur le Main et joue le passage le plus fort.",
        "Put Zenith last on the Main and play the loudest part.",
      ],
      [
        "Choisis un style et un but de volume.",
        "Pick a style and a loudness goal.",
      ],
      [
        "Clique Analyser au milieu, puis Appliquer.",
        "Click Analyse in the middle, then Apply.",
      ],
      [
        "Ouvre un étage pour le retoucher. Cmd Z rend tes réglages.",
        "Open a module to fine-tune it. Cmd Z brings your settings back.",
      ],
    ],
    groupes: [
      {
        titre: ["L'assistant", "The assistant"],
        reglages: [
          {
            nom: ["Analyser", "Analyse"],
            quoi: [
              "Écoute ton morceau, mesure tout, règle les étages et monte au volume choisi. Joue le passage le plus fort : douze secondes suffisent.",
              "Listens to your track, measures everything, sets the stages and rises to the chosen loudness. Play the loudest passage: twelve seconds are enough.",
            ],
            usage: [
              "Rien ne change avant Appliquer, et Cmd Z rend tout.",
              "Nothing changes before Apply, and Cmd Z gives everything back.",
            ],
          },
          {
            nom: ["Appliquer", "Apply"],
            quoi: [
              "Pose tous les réglages trouvés par l'assistant.",
              "Puts in all the settings the assistant found.",
            ],
            usage: ["Cmd Z rend les tiens.", "Cmd Z gives yours back."],
          },
          {
            nom: ["Annuler", "Cancel"],
            quoi: [
              "Arrête l'assistant et garde tes réglages.",
              "Stops the assistant and keeps your settings.",
            ],
          },
          {
            nom: ["Rapport", "Report"],
            quoi: [
              "Montre le dernier rapport de l'assistant.",
              "Shows the assistant's last report.",
            ],
          },
          {
            nom: ["Style", "Style"],
            quoi: [
              "La couleur que l'assistant et Balance visent.",
              "The colour the assistant and Balance aim for.",
            ],
            usage: [
              "Reference : la cible est ton propre morceau, choisi dans l'onglet Reference.",
              "Reference: the target is your own track, chosen in the Reference tab.",
            ],
            choix: [
              {
                nom: "Universal",
                quoi: [
                  "une balance neutre, pour tout ce qui n'a pas sa ligne.",
                  "a neutral balance, for anything without its own line.",
                ],
              },
              {
                nom: "Indie Dance",
                quoi: [
                  "un bas rond et des médiums présents.",
                  "a round bottom and present mids.",
                ],
              },
              {
                nom: "Minimal",
                quoi: [
                  "beaucoup de grave, des médiums dégagés, un haut fin.",
                  "lots of lows, clear mids, a fine top.",
                ],
              },
              {
                nom: "Techno",
                quoi: [
                  "un kick large et un haut brillant.",
                  "a wide kick and a bright top.",
                ],
              },
              {
                nom: "House",
                quoi: [
                  "un grave franc, des voix et des charleys devant.",
                  "solid lows, voices and hats up front.",
                ],
              },
              {
                nom: "Electro",
                quoi: [
                  "des médiums et un haut mordants.",
                  "biting mids and highs.",
                ],
              },
              {
                nom: "Disco",
                quoi: [
                  "une basse chaude, un milieu plein.",
                  "a warm bass, a full middle.",
                ],
              },
              {
                nom: "Ambient",
                quoi: [
                  "peu d'aigu, une grande image.",
                  "few highs, a big image.",
                ],
              },
              {
                nom: "Hip Hop",
                quoi: [
                  "un très gros bas, une voix claire.",
                  "a very big bottom, a clear voice.",
                ],
              },
              {
                nom: "Pop",
                quoi: [
                  "une voix devant, un haut ouvert.",
                  "a voice up front, an open top.",
                ],
              },
              {
                nom: "Rock",
                quoi: [
                  "un milieu épais, un grave court.",
                  "a thick middle, short lows.",
                ],
              },
              {
                nom: "Acoustic",
                quoi: [
                  "peu de grave profond, un son naturel.",
                  "little deep bass, a natural sound.",
                ],
              },
              {
                nom: "Reference",
                quoi: [
                  "la cible devient le morceau choisi dans Reference.",
                  "the target becomes the track chosen in Reference.",
                ],
              },
            ],
          },
          {
            nom: ["Le but", "Goal"],
            quoi: [
              "Le volume que l'assistant atteint, mesuré en LUFS.",
              "The loudness the assistant reaches, measured in LUFS.",
            ],
            usage: [
              "Les plateformes ramènent tout vers -14 : au-delà, c'est pour le club ou pour le caractère.",
              "Streaming platforms bring everything back to about -14: beyond that, it is for the club or for character.",
            ],
            choix: [
              {
                nom: "Natural",
                quoi: [
                  "-16 LUFS : presque rien n'est écrasé.",
                  "-16 LUFS: almost nothing is squashed.",
                ],
              },
              {
                nom: "Streaming",
                quoi: [
                  "-14 LUFS : le volume des plateformes.",
                  "-14 LUFS: the loudness of streaming platforms.",
                ],
              },
              {
                nom: "Loud",
                quoi: [
                  "-11 LUFS : dense, encore vivant.",
                  "-11 LUFS: dense, still alive.",
                ],
              },
              {
                nom: "Club",
                quoi: [
                  "-9 LUFS : le volume des morceaux de DJ.",
                  "-9 LUFS: the loudness of DJ tracks.",
                ],
              },
              {
                nom: "Max",
                quoi: [
                  "-7 LUFS : très fort, les attaques y perdent.",
                  "-7 LUFS: very loud, attacks suffer.",
                ],
              },
            ],
          },
          {
            nom: ["Intensity", "Intensity"],
            quoi: [
              "Jusqu'où l'assistant a le droit d'aller vers la cible.",
              "How far the assistant may go towards the target.",
            ],
            usage: [
              "Baisse-la si ton mix est déjà comme tu l'aimes.",
              "Lower it if your mix is already the way you like it.",
            ],
          },
        ],
      },
      {
        titre: ["La chaîne et les écrans", "Chain and screens"],
        reglages: [
          {
            nom: ["Les étages", "The modules"],
            quoi: [
              "Le son les traverse de gauche à droite. Clique un étage pour l'ouvrir, son voyant pour l'allumer, tire-le pour changer l'ordre. Clic droit : le reste.",
              "The sound goes through them from left to right. Click a stage to open it, its light to turn it on, drag it to change the order. Right-click: the rest.",
            ],
            usage: [
              "Un étage éteint ne touche à rien. Clic droit : écouter ce qu'il change, réglages de départ, ordre habituel.",
              "A stage that is off touches nothing. Right-click: hear what it changes, starting settings, usual order.",
            ],
          },
          {
            nom: ["Le volume", "The loudness gauge"],
            quoi: [
              "Les traits en couleur : le volume à l'instant. Le trait clair : sur trois secondes, le chiffre au milieu. Le triangle est le but, les traits du dedans ce que le limiteur enlève.",
              "The coloured marks: the loudness right now. The light mark: over three seconds, the number in the middle. The triangle is the goal, the inner marks what the limiter takes off.",
            ],
            usage: [
              "Un clic remet les mesures à zéro.",
              "A click resets the meters.",
            ],
          },
          {
            nom: ["L’écran de l’étage", "Module screen"],
            quoi: [
              "Il montre ce que l'étage fait au son, et se tire : de haut en bas son réglage principal, ses limites de côté.",
              "It shows what the stage does to the sound, and can be dragged: up and down for its main setting, sideways for its limits.",
            ],
            usage: [
              "Double-clic : la valeur de départ. Dans l'égaliseur, il ajoute ou enlève une bande, et la molette règle son Q.",
              "Double-click: the starting value. In the equalizer it adds or removes a band, and the wheel sets its Q.",
            ],
          },
          {
            nom: ["Master", "Master"],
            quoi: [
              "Les cinq grands gestes, et ce que l'assistant raconte.",
              "The five big moves, and what the assistant tells you.",
            ],
          },
          {
            nom: ["Mesures", "Meters"],
            quoi: [
              "Les couleurs du son contre la cible, le volume dans le temps, la largeur de chaque bande.",
              "The colours of the sound against the target, loudness over time, the width of each band.",
            ],
          },
          {
            nom: ["Reference", "Reference"],
            quoi: [
              "Notre plugin Reference, dans Zenith : compare ton master à tes morceaux préférés, au même volume.",
              "Our Reference plugin, inside Zenith: compare your master with your favourite tracks, at the same loudness.",
            ],
            usage: [
              "Une Reference déjà sur cette piste sert aussi ici.",
              "A Reference already on this track is used here too.",
            ],
          },
          {
            nom: ["Le deuxième écran", "Second screen"],
            quoi: [
              "Choisis ce qui se voit à côté : les couleurs du son contre la cible, le volume dans le temps, la largeur, ou les cinq grands gestes.",
              "Choose what shows beside it: the colors of the sound against the target, the loudness over time, the width, or the five big gestures.",
            ],
            usage: [
              "Il reste là quand tu passes d'un étage à l'autre : tu règles, et tu vois ce que ça change.",
              "It stays there as you go from stage to stage: you adjust, and you see what it changes.",
            ],
          },
          {
            nom: ["Marche", "On/off"],
            quoi: [
              "Allume ou éteint cet étage. Éteint, le son passe intact.",
              "Turns this stage on or off. Off, the sound passes untouched.",
            ],
          },
          {
            nom: ["Mix de l’étage", "Module mix"],
            quoi: [
              "Du son d'avant au son de l'étage.",
              "From the sound before to the sound of the stage.",
            ],
            usage: [
              "Un étage trop fort à 50 % sonne souvent juste.",
              "A stage that is too strong often sounds right at 50%.",
            ],
          },
          {
            nom: ["Où il travaille", "Where it works"],
            quoi: [
              "Sur tout, sur le centre ou sur les côtés seulement.",
              "On everything, on the centre or on the sides only.",
            ],
            usage: [
              "Le centre pour la voix et le kick, les côtés pour l'air.",
              "The centre for the voice and the kick, the sides for air.",
            ],
            choix: [
              {
                nom: "Stereo",
                quoi: [
                  "gauche et droite, tout le son.",
                  "left and right, the whole sound.",
                ],
              },
              {
                nom: "Mid",
                quoi: [
                  "ce qui est au centre : voix, kick, basse.",
                  "what is in the centre: voice, kick, bass.",
                ],
              },
              {
                nom: "Side",
                quoi: [
                  "ce qui est sur les côtés : pièces, nappes, doublages.",
                  "what is on the sides: rooms, pads, doubles.",
                ],
              },
            ],
          },
          {
            nom: ["Écouter ce qu’il change", "Hear what it changes"],
            quoi: [
              "Fait entendre seulement ce que cet étage ajoute ou enlève.",
              "Plays only what this stage adds or removes.",
            ],
            usage: [
              "Si tu reconnais la voix ou le kick entiers, il travaille trop.",
              "If you recognise the whole voice or kick, it is working too hard.",
            ],
          },
          {
            nom: ["Les mémoires", "Memories"],
            quoi: [
              "Quatre versions de tout le plugin. Clique pour passer de l'une à l'autre.",
              "Four versions of the whole plugin. Click to go from one to another.",
            ],
            usage: [
              "Un master par lettre, puis compare avec Match.",
              "One master per letter, then compare with Match.",
            ],
          },
        ],
      },
      {
        titre: ["Les cinq gestes", "Five big moves"],
        reglages: [
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Plus sombre à gauche, plus clair à droite.",
              "Darker to the left, brighter to the right.",
            ],
            usage: [
              "Allume l'égaliseur tout seul.",
              "Turns the equalizer on by itself.",
            ],
          },
          {
            nom: ["Loudness", "Loudness"],
            quoi: [
              "Moins fort ou plus fort, sans jamais passer le plafond.",
              "Quieter or louder, never going past the ceiling.",
            ],
            usage: [
              "Allume le Maximizer tout seul.",
              "Turns the Maximizer on by itself.",
            ],
          },
          {
            nom: ["Movement", "Movement"],
            quoi: [
              "À gauche plus tenu et collé, à droite plus d'attaque.",
              "Tighter and more glued to the left, more attack to the right.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: [
              "Plus serré ou plus large ; le grave reste au centre.",
              "Narrower or wider; the lows stay in the centre.",
            ],
          },
          {
            nom: ["Clearness", "Clearness"],
            quoi: [
              "Ouvre le son et dégage ce qui se cache.",
              "Opens the sound and clears what is hiding.",
            ],
          },
        ],
      },
      {
        titre: ["Revive et Rebalance", "Revive and Rebalance"],
        reglages: [
          {
            nom: ["Revive : Amount", "Revive: Amount"],
            quoi: [
              "Combien d'attaque il redonne.",
              "How much attack it gives back.",
            ],
            usage: [
              "Pour un mix arrivé déjà trop limité.",
              "For a mix that arrived already too limited.",
            ],
          },
          {
            nom: ["Speed", "Speed"],
            quoi: [
              "La longueur des attaques qu'il relève.",
              "The length of the attacks it lifts.",
            ],
            usage: [
              "Court pour les charleys, long pour le kick.",
              "Short for hats, long for the kick.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Penche l'effet vers le bas ou vers le haut du son.",
              "Tilts the effect towards the bottom or the top of the sound.",
            ],
          },
          {
            nom: ["Voice", "Voice"],
            quoi: [
              "Monte ou baisse ce qui ressemble à une voix, au centre.",
              "Raises or lowers what looks like a voice, in the centre.",
            ],
            usage: [
              "Deux ou trois dB suffisent, au-delà ça s'entend.",
              "Two or three dB are enough, beyond that you hear it work.",
            ],
          },
          {
            nom: ["Bass", "Bass"],
            quoi: [
              "Monte ou baisse la basse et le grave tenu.",
              "Raises or lowers the bass and held lows.",
            ],
          },
          {
            nom: ["Drums", "Drums"],
            quoi: ["Monte ou baisse les coups.", "Raises or lowers the hits."],
          },
          {
            nom: ["Rest", "Rest"],
            quoi: [
              "Monte ou baisse tout le reste : accords, nappes, effets.",
              "Raises or lowers everything else: chords, pads, effects.",
            ],
          },
        ],
      },
      {
        titre: ["Equalizer", "Equalizer"],
        reglages: [
          {
            nom: ["Amount", "Amount"],
            quoi: [
              "Dose toute la courbe d'un coup : 0 % à plat, 200 % le double.",
              "Doses the whole curve at once: 0% flat, 200% double.",
            ],
            usage: [
              "Trouve la courbe en exagérant, puis redescends.",
              "Find the curve by exaggerating, then come back down.",
            ],
          },
          {
            nom: ["La forme", "Shape"],
            quoi: [
              "Ce que cette bande fait à sa fréquence.",
              "What this band does at its frequency.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["la bande dort.", "the band sleeps."],
              },
              {
                nom: "Bell",
                quoi: ["une bosse ou un creux.", "a bump or a dip."],
              },
              {
                nom: "Low Shelf",
                quoi: [
                  "tout le bas, monté ou baissé.",
                  "all the bottom, raised or lowered.",
                ],
              },
              {
                nom: "High Shelf",
                quoi: [
                  "tout le haut, monté ou baissé.",
                  "all the top, raised or lowered.",
                ],
              },
              {
                nom: "Low Cut",
                quoi: [
                  "enlève le bas sous la fréquence.",
                  "removes the bottom below the frequency.",
                ],
              },
              {
                nom: "High Cut",
                quoi: [
                  "enlève le haut au-dessus.",
                  "removes the top above it.",
                ],
              },
              {
                nom: "Notch",
                quoi: [
                  "une entaille étroite, contre une résonance.",
                  "a narrow cut, against a resonance.",
                ],
              },
              {
                nom: "Tilt",
                quoi: [
                  "penche tout le son autour de la fréquence.",
                  "tilts the whole sound around the frequency.",
                ],
              },
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: ["La fréquence de la bande.", "The frequency of the band."],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "De combien elle monte ou baisse.",
              "How much it goes up or down.",
            ],
            usage: [
              "En mastering, un dB s'entend déjà.",
              "In mastering, one dB is already heard.",
            ],
          },
          {
            nom: ["Q", "Q"],
            quoi: [
              "Large à gauche, étroit à droite.",
              "Wide to the left, narrow to the right.",
            ],
            usage: [
              "Large pour colorer, étroit pour corriger.",
              "Wide to colour, narrow to correct.",
            ],
          },
          {
            nom: ["Dynamic", "Dynamic"],
            quoi: [
              "La bande bouge quand le son est fort : en moins elle retient, en plus elle pousse.",
              "The band moves when the sound is loud: below zero it holds back, above it pushes.",
            ],
            usage: [
              "Un grave qui déborde seulement sur certaines notes.",
              "Lows that overflow only on some notes.",
            ],
          },
          {
            nom: ["Threshold", "Threshold"],
            quoi: [
              "À partir de quel volume la bande bouge.",
              "From which level the band moves.",
            ],
          },
        ],
      },
      {
        titre: ["Balance et Clarity", "Balance and Clarity"],
        reglages: [
          {
            nom: ["Balance : Amount", "Balance: Amount"],
            quoi: [
              "De combien les couleurs s'approchent de la cible.",
              "How close the colours get to the target.",
            ],
            usage: [
              "Vers 30 % ça se sent sans s'entendre.",
              "Around 30% you feel it without hearing it.",
            ],
          },
          {
            nom: ["Speed", "Speed"],
            quoi: [
              "En combien de temps il suit le morceau.",
              "How quickly it follows the track.",
            ],
            usage: [
              "Lent, il corrige le mix ; rapide, il corrige chaque passage.",
              "Slow, it corrects the mix; fast, it corrects each passage.",
            ],
          },
          {
            nom: ["Smooth", "Smooth"],
            quoi: [
              "Des corrections larges, ou plus précises.",
              "Broad corrections, or more precise ones.",
            ],
          },
          {
            nom: ["Ce qu’il a le droit de faire", "What it may do"],
            quoi: [
              "Remonter et baisser, ou baisser seulement.",
              "Raise and lower, or only lower.",
            ],
            choix: [
              {
                nom: "Shape",
                quoi: [
                  "il remonte ce qui manque et baisse ce qui dépasse.",
                  "it raises what is missing and lowers what sticks out.",
                ],
              },
              {
                nom: "Cut",
                quoi: [
                  "il baisse seulement, plus sûr sur un mix chargé.",
                  "it only lowers, safer on a busy mix.",
                ],
              },
            ],
          },
          {
            nom: ["Tilt", "Tilt"],
            quoi: [
              "Penche la cible, plus sombre ou plus claire.",
              "Tilts the target, darker or brighter.",
            ],
          },
          {
            nom: ["Hits", "Hits"],
            quoi: [
              "Laisse passer les attaques sans les corriger.",
              "Lets attacks through without correcting them.",
            ],
          },
          {
            nom: ["Clarity : Amount", "Clarity: Amount"],
            quoi: [
              "Combien ce qui se cache ressort.",
              "How much what is hiding comes out.",
            ],
            usage: [
              "Monte jusqu'à l'entendre, puis baisse d'un tiers.",
              "Raise it until you hear it, then lower it by a third.",
            ],
          },
          {
            nom: ["Tilt", "Tilt"],
            quoi: [
              "Penche le résultat, plus chaud ou plus clair.",
              "Tilts the result, warmer or brighter.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: ["En combien de temps il réagit.", "How quickly it reacts."],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "En combien de temps il relâche.",
              "How quickly it lets go.",
            ],
          },
          {
            nom: ["From", "From"],
            quoi: [
              "Sous cette fréquence il ne touche à rien.",
              "Below this frequency it touches nothing.",
            ],
            usage: ["Le grave garde son poids.", "The lows keep their weight."],
          },
        ],
      },
      {
        titre: ["Smooth, Low End et Impact", "Smooth, Low End and Impact"],
        reglages: [
          {
            nom: ["Smooth : Amount", "Smooth: Amount"],
            quoi: [
              "De combien il baisse ce qui pique.",
              "How much it lowers what stings.",
            ],
            usage: [
              "Il ne coupe que ce qui dépasse, au moment où ça dépasse.",
              "It only cuts what sticks out, at the moment it does.",
            ],
          },
          {
            nom: ["Sense", "Sense"],
            quoi: [
              "Ce qu'il prend pour une pointe : seulement les plus fines, ou les bosses aussi.",
              "What it takes for a spike: only the thinnest, or the bumps too.",
            ],
          },
          {
            nom: ["Speed", "Speed"],
            quoi: [
              "Vite pour les s et les cymbales, lent pour les résonances.",
              "Fast for s sounds and cymbals, slow for resonances.",
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: [
              "Il ne travaille pas sous cette fréquence.",
              "It does not work below this frequency.",
            ],
          },
          {
            nom: ["High", "High"],
            quoi: [
              "Il ne travaille pas au-dessus de cette fréquence.",
              "It does not work above this frequency.",
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: [
              "Jusqu'où va le grave que cet étage règle.",
              "How far up the lows this stage handles go.",
            ],
          },
          {
            nom: ["Punch", "Punch"],
            quoi: [
              "Plus ou moins d'attaque dans le kick et la basse.",
              "More or less attack in the kick and the bass.",
            ],
          },
          {
            nom: ["Sustain", "Sustain"],
            quoi: [
              "Des notes graves plus longues ou plus courtes.",
              "Longer or shorter low notes.",
            ],
            usage: [
              "Vers la gauche si le bas traîne dans la salle.",
              "To the left if the low end drags in the room.",
            ],
          },
          {
            nom: ["Weight", "Weight"],
            quoi: ["Le poids de tout le grave.", "The weight of all the lows."],
          },
          {
            nom: ["Steady", "Steady"],
            quoi: [
              "Les notes trop fortes reculent, les faibles avancent.",
              "Notes that are too loud step back, weak ones step forward.",
            ],
            usage: [
              "Une basse dont certaines notes disparaissent.",
              "A bass where some notes disappear.",
            ],
          },
          {
            nom: ["Mono", "Mono"],
            quoi: [
              "Sous cette fréquence, tout revient au centre.",
              "Below this frequency, everything returns to the centre.",
            ],
            usage: [
              "Entre 100 et 150 Hz pour le club et le vinyle.",
              "Between 100 and 150 Hz for clubs and vinyl.",
            ],
          },
          {
            nom: ["Low Ear", "Low Ear"],
            quoi: [
              "Ajoute les harmoniques qui font deviner le grave sur un petit haut-parleur.",
              "Adds the harmonics that let you guess the lows on a small speaker.",
            ],
            usage: ["Écoute sur ton téléphone.", "Listen on your phone."],
          },
          {
            nom: ["Attaque par bande", "Attack per band"],
            quoi: [
              "Plus de claquant vers la droite, plus rond vers la gauche.",
              "Snappier to the right, rounder to the left.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "La longueur de ce qu'il appelle une attaque.",
              "The length of what it calls an attack.",
            ],
          },
        ],
      },
      {
        titre: ["Dynamics et Glue", "Dynamics and Glue"],
        reglages: [
          {
            nom: ["Threshold", "Threshold"],
            quoi: [
              "Au-dessus de ce volume, la bande est retenue.",
              "Above this level, the band is held back.",
            ],
            usage: [
              "Vise un ou deux dB de moins, pas dix.",
              "Aim for one or two dB less, not ten.",
            ],
          },
          {
            nom: ["Ratio", "Ratio"],
            quoi: ["De combien elle est retenue.", "How much it is held back."],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps laissé aux coups avant de serrer.",
              "The time left to the hits before it squeezes.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: ["Le temps pour relâcher.", "The time to let go."],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Le volume de la bande après.",
              "The level of the band afterwards.",
            ],
          },
          {
            nom: ["Knee", "Knee"],
            quoi: [
              "Un seuil net, ou une entrée en douceur.",
              "A hard threshold, or a gentle entry.",
            ],
          },
          {
            nom: ["Auto Gain", "Auto Gain"],
            quoi: [
              "Rend à chaque bande le volume que la compression lui a pris.",
              "Gives each band back the level compression took from it.",
            ],
          },
          {
            nom: ["Link", "Link"],
            quoi: [
              "Les deux côtés baissent ensemble, ou chacun pour soi.",
              "Both sides go down together, or each on its own.",
            ],
          },
          {
            nom: ["Lift", "Lift"],
            quoi: [
              "Remonte aussi ce qui est faible.",
              "Also raises what is quiet.",
            ],
            usage: [
              "Un peu, pour un son plus dense sans toucher aux attaques.",
              "A little, for a denser sound without touching the attacks.",
            ],
          },
          {
            nom: ["Glue : Threshold", "Glue: Threshold"],
            quoi: [
              "Au-dessus de ce volume, tout le mix est tenu ensemble.",
              "Above this level, the whole mix is held together.",
            ],
            usage: [
              "Un à trois dB sur le kick, et tout colle.",
              "One to three dB on the kick, and everything glues.",
            ],
          },
          {
            nom: ["Ratio", "Ratio"],
            quoi: ["De combien il retient.", "How much it holds back."],
            usage: [
              "2 pour coller, 4 et plus pour pomper.",
              "2 to glue, 4 and more to pump.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Lente, le kick passe ; rapide, il recule.",
              "Slow, the kick gets through; fast, it steps back.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Cale-la pour que l'aiguille revienne avant le kick suivant.",
              "Set it so the needle comes back before the next kick.",
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: ["Rend le volume perdu.", "Gives the lost level back."],
          },
          {
            nom: ["Auto Release", "Auto Release"],
            quoi: [
              "Relâche vite après un coup, lentement après un passage fort.",
              "Lets go quickly after a hit, slowly after a loud passage.",
            ],
          },
          {
            nom: ["Caractère", "Character"],
            quoi: ["La façon de serrer.", "The way it squeezes."],
            choix: [
              {
                nom: "Clean",
                quoi: [
                  "discret, le moins de couleur.",
                  "discreet, the least colour.",
                ],
              },
              {
                nom: "Punch",
                quoi: [
                  "serre net, les coups ressortent.",
                  "squeezes hard, hits stand out.",
                ],
              },
              {
                nom: "Smooth",
                quoi: [
                  "entre doucement, relâche doucement.",
                  "comes in gently, lets go gently.",
                ],
              },
            ],
          },
          {
            nom: ["Ear Cut", "Ear Cut"],
            quoi: [
              "Le compresseur n'écoute pas sous cette fréquence, le kick ne fait plus pomper le reste.",
              "The compressor does not listen below this frequency, so the kick stops pumping the rest.",
            ],
          },
        ],
      },
      {
        titre: ["Exciter, Tape et Imager", "Exciter, Tape and Imager"],
        reglages: [
          {
            nom: ["Le grain", "Flavour"],
            quoi: [
              "Le genre d'harmoniques ajoutées à cette bande.",
              "The kind of harmonics added to this band.",
            ],
            choix: [
              {
                nom: "Warm",
                quoi: [
                  "doux et rond, presque invisible.",
                  "soft and round, almost invisible.",
                ],
              },
              {
                nom: "Tape",
                quoi: [
                  "une bande magnétique : les crêtes s'arrondissent.",
                  "magnetic tape: peaks get rounder.",
                ],
              },
              {
                nom: "Tube",
                quoi: [
                  "une lampe : le milieu épaissit.",
                  "a tube: the middle thickens.",
                ],
              },
              {
                nom: "Triode",
                quoi: [
                  "une lampe plus ouverte, un brin d'octave.",
                  "a more open tube, a touch of octave.",
                ],
              },
              {
                nom: "Retro",
                quoi: [
                  "un vieux transistor, le plus mordant.",
                  "an old transistor, the most biting.",
                ],
              },
            ],
          },
          {
            nom: ["Les harmoniques", "Harmonics"],
            quoi: ["Combien il en ajoute.", "How many it adds."],
            usage: [
              "Peu dans le bas, un peu plus dans le haut.",
              "A little in the lows, a bit more in the highs.",
            ],
          },
          {
            nom: ["La vitesse", "Tape speed"],
            quoi: ["En pouces par seconde.", "In inches per second."],
            choix: [
              {
                nom: "7.5",
                quoi: [
                  "bas gonflé, haut adouci.",
                  "fuller bottom, softer top.",
                ],
              },
              {
                nom: "15",
                quoi: ["le son des studios.", "the studio sound."],
              },
              {
                nom: "30",
                quoi: [
                  "le plus propre et le plus brillant.",
                  "the cleanest and brightest.",
                ],
              },
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Combien la bande est poussée.",
              "How hard the tape is pushed.",
            ],
            usage: [
              "Jusqu'à ce que les crêtes s'arrondissent, pas plus.",
              "Until the peaks get rounder, no more.",
            ],
          },
          {
            nom: ["Bias", "Bias"],
            quoi: [
              "Le réglage de la machine : plus sale et brillant, ou plus doux.",
              "How the machine is set: dirtier and brighter, or softer.",
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: ["Le bas de la bande.", "The low end of the tape."],
          },
          {
            nom: ["High", "High"],
            quoi: ["Le haut de la bande.", "The top end of the tape."],
          },
          {
            nom: ["Spread", "Spread"],
            quoi: [
              "Fabrique de la largeur dans un son presque mono.",
              "Makes width in a sound that is almost mono.",
            ],
            usage: [
              "Vérifie en mono : le centre ne bouge pas.",
              "Check in mono: the centre does not move.",
            ],
          },
          {
            nom: ["Recover", "Recover"],
            quoi: [
              "Rend à la somme mono ce qu'une image trop large lui a pris.",
              "Gives the mono sum back what an image too wide took from it.",
            ],
          },
          {
            nom: ["La largeur par bande", "Width per band"],
            quoi: [
              "Plus serrée à gauche, plus large à droite.",
              "Narrower to the left, wider to the right.",
            ],
            usage: [
              "Laisse Low au centre, ouvre High.",
              "Leave Low in the centre, open High.",
            ],
          },
          {
            nom: ["Split 1", "Split 1"],
            quoi: [
              "La frontière entre Low et Low Mid, la même pour tous les étages à quatre bandes.",
              "The border between Low and Low Mid, the same for every four-band stage.",
            ],
          },
          {
            nom: ["Split 2", "Split 2"],
            quoi: [
              "La frontière entre Low Mid et High Mid.",
              "The border between Low Mid and High Mid.",
            ],
          },
          {
            nom: ["Split 3", "Split 3"],
            quoi: [
              "La frontière entre High Mid et High.",
              "The border between High Mid and High.",
            ],
          },
        ],
      },
      {
        titre: ["Maximizer et sortie", "Maximizer and output"],
        reglages: [
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Pousse le son contre le plafond : c'est le volume du master.",
              "Pushes the sound against the ceiling: this is the loudness of the master.",
            ],
            usage: [
              "Arrête-toi quand le kick commence à perdre son claquant.",
              "Stop when the kick starts losing its snap.",
            ],
          },
          {
            nom: ["Ceiling", "Ceiling"],
            quoi: [
              "Ce que rien ne dépasse, crêtes entre les échantillons comprises.",
              "What nothing goes past, peaks between samples included.",
            ],
            usage: [
              "-1 dB pour les plateformes, -0,3 pour un WAV de club.",
              "-1 dB for streaming platforms, -0.3 for a club WAV.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps pour rendre le volume après une crête.",
              "The time to give the level back after a peak.",
            ],
          },
          {
            nom: ["Le caractère", "Character"],
            quoi: ["Comment il traite les attaques.", "How it treats attacks."],
            choix: [
              {
                nom: "Clean",
                quoi: ["le plus transparent.", "the most transparent."],
              },
              {
                nom: "Punch",
                quoi: ["laisse claquer les attaques.", "lets attacks snap."],
              },
              {
                nom: "Loud",
                quoi: [
                  "le plus fort, le plus dense.",
                  "the loudest, the densest.",
                ],
              },
            ],
          },
          {
            nom: ["Auto", "Auto"],
            quoi: [
              "Release s'adapte : vite après un coup, lentement après un long passage.",
              "Release adapts: fast after a hit, slow after a long passage.",
            ],
          },
          {
            nom: ["Lift", "Lift"],
            quoi: [
              "Remonte les détails faibles sans toucher aux crêtes.",
              "Raises quiet details without touching the peaks.",
            ],
          },
          {
            nom: ["Soft Clip", "Soft Clip"],
            quoi: [
              "Arrondit les crêtes avant le limiteur.",
              "Rounds the peaks before the limiter.",
            ],
            usage: [
              "Quelques pour cent font gagner un dB de volume.",
              "A few percent win you one dB of loudness.",
            ],
          },
          {
            nom: ["Hits", "Hits"],
            quoi: [
              "Redonne du relief aux attaques avant de limiter.",
              "Gives attacks some relief back before limiting.",
            ],
          },
          {
            nom: ["Link", "Link"],
            quoi: [
              "Les deux côtés baissent ensemble, ou chacun pour soi.",
              "Both sides go down together, or each on its own.",
            ],
          },
          {
            nom: ["Input", "Input"],
            quoi: [
              "Le niveau avant tous les étages.",
              "The level before all the stages.",
            ],
            usage: [
              "Vise des crêtes vers -6 dB à l'entrée.",
              "Aim for peaks around -6 dB going in.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: [
              "Le niveau après tout, plafond du Maximizer compris.",
              "The level after everything, the Maximizer's ceiling included.",
            ],
            usage: [
              "Laisse-le à zéro pour garder le plafond.",
              "Leave it at zero to keep the ceiling.",
            ],
          },
          {
            nom: ["Match", "Match"],
            quoi: [
              "Ramène la sortie au volume de l'entrée, pour juger sans se faire avoir par le plus fort.",
              "Brings the output back to the loudness of the input, so louder doesn't fool you.",
            ],
            usage: [
              "Éteins-le avant d'exporter.",
              "Turn it off before you export.",
            ],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Comment l'égaliseur traite le temps.",
              "How the equalizer handles time.",
            ],
            usage: [
              "Live pour mixer, Linear pour le master final.",
              "Live for mixing, Linear for the final master.",
            ],
            choix: [
              {
                nom: "Live",
                quoi: [
                  "aucun retard de plus, le son le plus naturel.",
                  "no added delay, the most natural sound.",
                ],
              },
              {
                nom: "Linear",
                quoi: [
                  "aucune bande ne se décale, au prix d'un retard et d'attaques un peu plus molles.",
                  "no band shifts, at the cost of a delay and slightly softer attacks.",
                ],
              },
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Master de club", "Club master"],
        [
          "Style Techno ou House, but Club, Analyser, puis Appliquer.",
          "Techno or House style, Club goal, Analyse, then Apply.",
        ],
      ],
      [
        ["Comme mon morceau préféré", "Like my favourite track"],
        [
          "Charge-le dans l’onglet Reference, Style Reference, puis Analyser.",
          "Load it in the Reference tab, Style Reference, then Analyse.",
        ],
      ],
    ],
  },
};
