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
  readonly choix?: readonly { readonly nom: string; readonly nomEn?: string; readonly quoi: Deux }[];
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
                nomEn: "Serial",
                quoi: [
                  "l'un après l'autre, comme un égaliseur.",
                  "one after the other, like an EQ.",
                ],
              },
              {
                nom: "Parallèle",
                nomEn: "Parallel",
                quoi: [
                  "chacun part du son d'origine, puis on additionne.",
                  "each starts from the original sound, then they add up.",
                ],
              },
              {
                nom: "Paires",
                nomEn: "Pairs",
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
                nomEn: "Band",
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
                nomEn: "Level",
                quoi: [
                  "il suit le volume, en continu.",
                  "it follows the volume, continuously.",
                ],
              },
              {
                nom: "Attaques",
                nomEn: "Transients",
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
                nomEn: "Serial",
                quoi: [
                  "un étage après l'autre, de plus en plus sale.",
                  "one stage after another, dirtier and dirtier.",
                ],
              },
              {
                nom: "Parallèle",
                nomEn: "Parallel",
                quoi: [
                  "trois saturations côte à côte, puis mélangées.",
                  "three saturations side by side, then mixed.",
                ],
              },
              {
                nom: "Bandes",
                nomEn: "Bands",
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
                nomEn: "Loop",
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
                nomEn: "Time",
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
                nomEn: "Stereo",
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
  notes: {
    debut: [
      [
        "Pose Notes devant un instrument : il change les notes avant qu'elles sonnent.",
        "Put Notes before an instrument: it changes the notes before they sound.",
      ],
      [
        "Choisis la tonique et la gamme de ton morceau.",
        "Pick the key and scale of your track.",
      ],
      [
        "Choisis un accord : une touche en joue plusieurs.",
        "Pick a chord: one key plays several.",
      ],
      [
        "Ajoute de l'écho ou du hasard pour faire bouger.",
        "Add echo or chance to make it move.",
      ],
    ],
    groupes: [
      {
        titre: ["L’écran et la gamme", "Screen and scale"],
        reglages: [
          {
            nom: ["Presets", "Presets"],
            quoi: [
              "Les réglages tout prêts de Notes, et les tiens. La tonique reste la tienne.",
              "The ready-made settings of Notes, and yours. The key stays yours.",
            ],
          },
          {
            nom: ["Les notes", "The notes"],
            quoi: [
              "Contour pâle : ce que tu joues. En couleur : ce qui part vers l'instrument, une couleur par note de l'accord. Tire de haut en bas pour transposer, de côté pour égrener l'accord.",
              "Pale outline: what you play. In color: what goes to the instrument, one color per note of the chord. Drag up and down to transpose, sideways to strum the chord.",
            ],
            usage: [
              "Les notes du clip ne changent pas : éteins l'effet, tu retrouves les tiennes.",
              "The notes of the clip do not change: turn the effect off and yours are back.",
            ],
          },
          {
            nom: ["Transpose", "Transpose"],
            quoi: [
              "Monte ou descend tout ce que tu joues, avant la gamme.",
              "Moves everything you play up or down, before the scale.",
            ],
            usage: [
              "-12 : la même ligne, une octave plus bas.",
              "-12: the same line, one octave lower.",
            ],
          },
          {
            nom: ["Key", "Key"],
            quoi: [
              "La tonique du morceau. Un preset ne la change jamais.",
              "The key of the track. A preset never changes it.",
            ],
          },
          {
            nom: ["Scale", "Scale"],
            quoi: [
              "Ramène chaque note à la plus proche de la gamme : plus de fausse note.",
              "Brings each note to the closest one in the scale: no more wrong notes.",
            ],
            usage: [
              "Les accords la suivent aussi : chaque degré prend le sien, mineur ou majeur.",
              "Chords follow it too: each degree takes its own, minor or major.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["aucune, tout passe.", "none, everything goes through."],
              },
              {
                nom: "Minor",
                quoi: ["une gamme sombre du disco.", "a dark scale for disco."],
              },
              {
                nom: "Dorian",
                quoi: [
                  "mineure, un peu plus claire.",
                  "minor, a little brighter.",
                ],
              },
              {
                nom: "Phrygian",
                quoi: [
                  "mineure, orientale et inquiète.",
                  "minor, eastern and uneasy.",
                ],
              },
              {
                nom: "Harmonic Minor",
                quoi: ["mineure, dramatique.", "minor, dramatic."],
              },
              {
                nom: "Minor Penta",
                quoi: [
                  "cinq notes, impossible de se tromper.",
                  "five notes, impossible to go wrong.",
                ],
              },
              {
                nom: "Blues",
                quoi: [
                  "la pentatonique et sa note bleue.",
                  "the pentatonic and its blue note.",
                ],
              },
              {
                nom: "Major",
                quoi: ["claire, joyeuse.", "bright, happy."],
              },
              {
                nom: "Mixolydian",
                quoi: ["majeure, plus funk.", "major, funkier."],
              },
              {
                nom: "Lydian",
                quoi: ["majeure, rêveuse.", "major, dreamy."],
              },
              {
                nom: "Major Penta",
                quoi: [
                  "cinq notes, toujours souriante.",
                  "five notes, always smiling.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["Les accords", "Chords"],
        reglages: [
          {
            nom: ["Chord", "Chord"],
            quoi: [
              "Une touche joue tout un accord. Sans gamme, il est mineur.",
              "One key plays a whole chord. Without a scale, it is minor.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["une seule note.", "a single note."],
              },
              {
                nom: "Octave",
                quoi: ["la note et son octave.", "the note and its octave."],
              },
              {
                nom: "Fifth",
                quoi: [
                  "note, quinte, octave : dur et neutre.",
                  "note, fifth, octave: hard and neutral.",
                ],
              },
              {
                nom: "Triad",
                quoi: [
                  "l'accord simple, trois notes.",
                  "the plain chord, three notes.",
                ],
              },
              {
                nom: "Seventh",
                quoi: ["quatre notes, plus doux.", "four notes, softer."],
              },
              {
                nom: "Ninth",
                quoi: [
                  "cinq notes, le plus riche.",
                  "five notes, the richest.",
                ],
              },
              {
                nom: "Sus 2",
                quoi: [
                  "ouvert, sans dire majeur ni mineur.",
                  "open, neither major nor minor.",
                ],
              },
              {
                nom: "Sus 4",
                quoi: [
                  "en suspens, il attend la suite.",
                  "hanging, it waits for what comes next.",
                ],
              },
            ],
          },
          {
            nom: ["Voicing", "Voicing"],
            quoi: [
              "Quelle note de l'accord est en bas.",
              "Which note of the chord sits at the bottom.",
            ],
            choix: [
              {
                nom: "Smooth",
                quoi: [
                  "il reste près de l'accord d'avant : un seul doigt sonne comme deux mains.",
                  "it stays close to the chord before: one finger sounds like two hands.",
                ],
              },
            ],
          },
          {
            nom: ["Spread", "Spread"],
            quoi: [
              "Écarte les notes de l'accord. Serré : un bloc. Large : il respire.",
              "Spreads the notes of the chord. Tight: a block. Wide: it breathes.",
            ],
          },
          {
            nom: ["Bass", "Bass"],
            quoi: [
              "Ajoute la note de l'accord une octave plus bas.",
              "Adds the root of the chord one octave lower.",
            ],
            usage: [
              "Coupe-la si une vraie basse joue déjà en dessous.",
              "Turn it off if a real bass already plays below.",
            ],
          },
          {
            nom: ["Strum", "Strum"],
            quoi: [
              "Les notes de l'accord partent l'une après l'autre, comme sur une guitare.",
              "The notes of the chord start one after another, as on a guitar.",
            ],
            usage: [
              "10 à 20 ms : à peine, et l'accord est moins raide. 100 : une harpe.",
              "10 to 20 ms: barely, and the chord is less stiff. 100: a harp.",
            ],
          },
          {
            nom: ["Direction", "Direction"],
            quoi: [
              "Dans quel sens l'accord s'égrène.",
              "Which way the chord is strummed.",
            ],
            choix: [
              {
                nom: "Both",
                quoi: [
                  "un accord monte, le suivant descend.",
                  "one chord goes up, the next comes down.",
                ],
              },
              {
                nom: "Random",
                quoi: ["dans le désordre.", "in no order."],
              },
            ],
          },
        ],
      },
      {
        titre: ["Le hasard", "Chance"],
        reglages: [
          {
            nom: ["Chance", "Chance"],
            quoi: [
              "La chance que chaque note soit jouée. Plus bas, il y a des trous, jamais les mêmes.",
              "The chance that each note plays. Lower, there are gaps, never the same ones.",
            ],
            usage: [
              "80 % sur des charlestons : la boucle ne lasse plus.",
              "80 % on hi-hats: the loop stops being tiring.",
            ],
          },
          {
            nom: ["Wander", "Wander"],
            quoi: [
              "La chance que chaque note parte ailleurs, dans la gamme.",
              "The chance that each note goes somewhere else, inside the scale.",
            ],
            usage: [
              "30 % avec Octave : une basse disco qui saute toute seule.",
              "30 % with Octave: a disco bass that jumps by itself.",
            ],
          },
          {
            nom: ["Distance", "Distance"],
            quoi: [
              "Jusqu'où une note peut partir : en degrés de la gamme, ou une octave.",
              "How far a note can go: in steps of the scale, or one octave.",
            ],
          },
          {
            nom: ["Loop", "Loop"],
            quoi: [
              "Le hasard se répète toutes les 1, 2, 4 ou 8 mesures. Éteint : il change sans cesse.",
              "The randomness repeats every 1, 2, 4 or 8 bars. Off: it keeps changing.",
            ],
            usage: [
              "C'est ce qui fait d'un hasard un groove.",
              "This is what turns chance into a groove.",
            ],
          },
          {
            nom: ["Dice", "Dice"],
            quoi: [
              "Un autre hasard. Clique jusqu'à ce que ça groove, il est gardé avec le projet.",
              "Another roll. Click until it grooves, it is kept with the project.",
            ],
          },
        ],
      },
      {
        titre: ["La force et la durée", "Strength and length"],
        reglages: [
          {
            nom: ["Dynamics", "Dynamics"],
            quoi: [
              "À 0 toutes les notes ont la même force. À 200 % les nuances sont doublées.",
              "At 0 every note has the same strength. At 200 % the nuances are doubled.",
            ],
          },
          {
            nom: ["Velocity", "Velocity"],
            quoi: [
              "Toutes les notes plus fortes ou plus douces, sans perdre les nuances.",
              "All the notes louder or softer, without losing the nuances.",
            ],
          },
          {
            nom: ["Human", "Human"],
            quoi: [
              "La force de chaque note varie un peu, au hasard.",
              "The strength of each note varies a little, at random.",
            ],
            usage: [
              "20 à 40 % sur une ligne écrite à la souris.",
              "20 to 40 % on a line drawn with the mouse.",
            ],
          },
          {
            nom: ["Loose", "Loose"],
            quoi: [
              "Chaque note arrive un peu en retard, jamais du même temps.",
              "Each note comes a little late, never by the same time.",
            ],
            usage: [
              "5 à 15 ms : un musicien. 40 : il a bu.",
              "5 to 15 ms: a musician. 40: he has been drinking.",
            ],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "Toutes les notes durent pareil, quelle que soit la façon dont tu les joues.",
              "All the notes last the same, however you play them.",
            ],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "La durée de chaque note, au tempo de la Session.",
              "How long each note lasts, at the tempo of the Session.",
            ],
            usage: [
              "1/16 : un stab sec, même si tu gardes la touche.",
              "1/16: a dry stab, even if you hold the key.",
            ],
          },
        ],
      },
      {
        titre: ["L’écho", "Echo"],
        reglages: [
          {
            nom: ["Echo", "Echo"],
            quoi: [
              "Combien de fois la note se rejoue. Ce sont de vraies notes : le filtre et l'enveloppe repartent à chacune.",
              "How many times the note plays again. They are real notes: the filter and envelope restart on each.",
            ],
          },
          {
            nom: ["Echo Beat", "Echo Beat"],
            quoi: [
              "Le temps entre deux répétitions, calé sur la Session et son swing.",
              "The time between two repeats, locked to the Session and its swing.",
            ],
            usage: [
              "1/8 D : le rebond qui remplit une ligne vide.",
              "1/8 D: the bounce that fills an empty line.",
            ],
          },
          {
            nom: ["Fade", "Fade"],
            quoi: [
              "De combien chaque répétition est plus douce que la précédente.",
              "How much softer each repeat is than the one before.",
            ],
          },
          {
            nom: ["Climb", "Climb"],
            quoi: [
              "Chaque répétition monte ou descend de tant de degrés dans la gamme.",
              "Each repeat goes up or down by that many steps in the scale.",
            ],
            usage: [
              "2 avec une gamme : un arpège qui grimpe. 7 : une octave à chaque fois.",
              "2 with a scale: an arpeggio that climbs. 7: an octave each time.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Un doigt, des accords", "One finger, chords"],
        [
          "Gamme Minor, Chord Triad, Voicing Smooth.",
          "Minor scale, Triad chord, Smooth voicing.",
        ],
      ],
      [
        ["Une montée", "A climb"],
        [
          "Echo 4, Echo Beat 1/16, Climb +1, Fade 30 %.",
          "Echo 4, Echo Beat 1/16, Climb +1, Fade 30%.",
        ],
      ],
    ],
  },
  scope: {
    debut: [
      [
        "Pose Scope au bout d'une piste : il montre sans rien changer au son.",
        "Put Scope at the end of a track: it shows without changing the sound.",
      ],
      [
        "Choisis la vue : Onde, Cercle, Spectre ou Relief.",
        "Pick the view: Wave, Circle, Spectrum or Relief.",
      ],
      [
        "Règle Sync sur Tempo pour que l'image tienne en place.",
        "Set Sync to Tempo so the picture holds still.",
      ],
      [
        "Gèle l'image pour zoomer et mesurer.",
        "Freeze the picture to zoom and measure.",
      ],
    ],
    groupes: [
      {
        titre: ["Les quatre vues", "The four views"],
        reglages: [
          {
            nom: ["L'onde", "The wave"],
            quoi: [
              "Le son dessiné, sa couleur change avec sa force. Molette pour zoomer, clique pour mesurer.",
              "The sound drawn, its color changes with its strength. Wheel to zoom, click to measure.",
            ],
          },
          {
            nom: ["Le cercle", "The circle"],
            quoi: [
              "La largeur et la phase : une ligne debout, c'est du mono ; un nuage, c'est large ; couché, c'est en opposition.",
              "Width and phase: a standing line is mono; a cloud is wide; lying down, it's out of phase.",
            ],
          },
          {
            nom: ["Le spectre", "The spectrum"],
            quoi: [
              "Les graves à gauche, les aigus à droite. Survole pour lire la fréquence et la note.",
              "Lows on the left, highs on the right. Hover to read the frequency and the note.",
            ],
          },
          {
            nom: ["Mesures", "Bars"],
            quoi: [
              "Le niveau, la crête, la phase et la note de ce qui passe. Un clic remet la crête et le LUFS à zéro.",
              "The level, the peak, the phase and the note of what's passing. A click resets the peak and the LUFS.",
            ],
          },
        ],
      },
      {
        titre: ["Tenir l’image", "Holding the picture"],
        reglages: [
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Ce qui tient l'image en place : rien, le tempo, la note jouée, ou un coup qui dépasse le seuil.",
              "What holds the image still: nothing, the tempo, the note played, or a hit over the threshold.",
            ],
            choix: [
              {
                nom: "Libre",
                nomEn: "Free",
                quoi: [
                  "l'image défile, rien ne la tient.",
                  "the picture runs, nothing holds it.",
                ],
              },
              {
                nom: "Tempo",
                quoi: [
                  "une mesure reste en place : parfait pour un kick.",
                  "a bar stays in place: perfect for a kick.",
                ],
              },
              {
                nom: "Note",
                quoi: [
                  "l'onde d'une note reste immobile.",
                  "the wave of a note stays still.",
                ],
              },
              {
                nom: "Seuil",
                nomEn: "Threshold",
                quoi: [
                  "chaque coup lance une nouvelle image.",
                  "each hit starts a new picture.",
                ],
              },
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "Combien de temps musical tient dans l'image.",
              "How much musical time fits in the image.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "Combien de temps tient dans l'image.",
              "How much time fits in the image.",
            ],
          },
          {
            nom: ["Cycles", "Cycles"],
            quoi: [
              "Combien de périodes de la note on voit.",
              "How many periods of the note you see.",
            ],
          },
          {
            nom: ["Seuil", "Threshold"],
            quoi: [
              "Le niveau qu'un coup doit dépasser pour lancer l'image.",
              "The level a hit must go over to start the image.",
            ],
          },
          {
            nom: ["Hold", "Hold"],
            quoi: [
              "Le temps minimum avant une nouvelle image.",
              "The minimum time before a new image.",
            ],
          },
          {
            nom: ["Single", "Single"],
            quoi: [
              "Attend le prochain coup, le montre, et fige.",
              "Waits for the next hit, shows it, and freezes.",
            ],
          },
          {
            nom: ["Gel", "Freeze"],
            quoi: [
              "Fige l'image. On peut encore zoomer et mesurer.",
              "Freezes the image. You can still zoom and measure.",
            ],
          },
        ],
      },
      {
        titre: ["Les canaux et l’autre piste", "Channels and the other track"],
        reglages: [
          {
            nom: ["Canaux", "Channels"],
            quoi: [
              "Mono, gauche et droite, milieu et côtés, ou trois bandes de couleurs.",
              "Mono, left and right, mid and side, or three colored bands.",
            ],
            choix: [
              {
                nom: "Mono",
                quoi: [
                  "une seule onde, les deux côtés ensemble.",
                  "a single wave, both sides together.",
                ],
              },
              {
                nom: "L R",
                quoi: [
                  "la gauche et la droite, séparées.",
                  "left and right, apart.",
                ],
              },
              {
                nom: "M S",
                quoi: ["le milieu et les côtés.", "the middle and the sides."],
              },
              {
                nom: "Bandes",
                nomEn: "Bands",
                quoi: [
                  "graves, médiums, aigus, une couleur chacun.",
                  "lows, mids, highs, one colour each.",
                ],
              },
            ],
          },
          {
            nom: ["Autre piste", "Other track"],
            quoi: [
              "Une autre piste à voir en même temps, ton kick par exemple.",
              "Another track to see at the same time, your kick for example.",
            ],
          },
          {
            nom: ["Follow", "Follow"],
            quoi: [
              "Allumé : c'est l'autre piste qui cale l'image. Parfait pour voir une basse contre ton kick.",
              "On: the other track holds the image. Perfect to see a bass against your kick.",
            ],
          },
        ],
      },
      {
        titre: ["L’affichage", "Display"],
        reglages: [
          {
            nom: ["Zoom", "Zoom"],
            quoi: [
              "Agrandit l'onde. Le son ne change jamais.",
              "Enlarges the wave. The sound never changes.",
            ],
          },
          {
            nom: ["Auto", "Auto"],
            quoi: [
              "L'onde remplit l'écran toute seule, quel que soit son niveau.",
              "The wave fills the screen by itself, whatever its level.",
            ],
          },
          {
            nom: ["Trail", "Trail"],
            quoi: [
              "Combien de temps la lumière reste après le passage.",
              "How long the light stays after the pass.",
            ],
          },
          {
            nom: ["Beam", "Beam"],
            quoi: [
              "L'épaisseur et la lumière du trait.",
              "The thickness and the light of the line.",
            ],
          },
          {
            nom: ["Cercle", "Circle"],
            quoi: [
              "Stéréo : la largeur et la phase. Anneau : l'onde enroulée sur elle-même.",
              "Stereo: the width and the phase. Ring: the wave wound around itself.",
            ],
            choix: [
              {
                nom: "Stéréo",
                nomEn: "Stereo",
                quoi: ["la largeur et la phase.", "width and phase."],
              },
              {
                nom: "Anneau",
                nomEn: "Ring",
                quoi: [
                  "l'onde enroulée sur elle-même.",
                  "the wave rolled up on itself.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["Spectre et relief", "Spectrum and relief"],
        reglages: [
          {
            nom: ["Style", "Style"],
            quoi: [
              "La courbe, le sonogramme qui défile, ou les deux.",
              "The curve, the scrolling sonogram, or both.",
            ],
            choix: [
              {
                nom: "Courbe",
                nomEn: "Curve",
                quoi: ["le spectre du moment.", "the spectrum right now."],
              },
              {
                nom: "Sonogramme",
                nomEn: "Sonogram",
                quoi: [
                  "le spectre qui défile dans le temps.",
                  "the spectrum scrolling through time.",
                ],
              },
              {
                nom: "Les deux",
                nomEn: "Both",
                quoi: [
                  "la courbe, et son passé dessous.",
                  "the curve, with its past below.",
                ],
              },
            ],
          },
          {
            nom: ["Slope", "Slope"],
            quoi: [
              "Penche le spectre pour qu'un mix équilibré paraisse plat. 4,5 dB est un bon repère.",
              "Tilts the spectrum so a balanced mix looks flat. 4.5 dB is a good reference.",
            ],
          },
          {
            nom: ["Range", "Range"],
            quoi: [
              "Jusqu'où on descend dans le faible.",
              "How far down into the quiet we go.",
            ],
          },
          {
            nom: ["Fall", "Fall"],
            quoi: [
              "La vitesse à laquelle les crêtes retombent.",
              "How fast the peaks fall back.",
            ],
          },
          {
            nom: ["Relief", "Relief"],
            quoi: [
              "Le son en trois dimensions, le temps qui s'éloigne. Des vagues, ou des montagnes.",
              "The sound in three dimensions, time moving away. Waves, or mountains.",
            ],
            choix: [
              {
                nom: "Onde",
                nomEn: "Wave",
                quoi: ["des vagues qui s'éloignent.", "waves moving away."],
              },
              {
                nom: "Spectre",
                nomEn: "Spectrum",
                quoi: [
                  "des montagnes : les graves à gauche.",
                  "mountains: lows on the left.",
                ],
              },
            ],
          },
          {
            nom: ["Height", "Height"],
            quoi: ["La hauteur du relief.", "The height of the relief."],
          },
          {
            nom: ["Rows", "Rows"],
            quoi: [
              "Combien de lignes, donc combien de temps on voit derrière.",
              "How many lines, so how much time you see behind.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Kick contre basse", "Kick against bass"],
        [
          "Sur la basse, Autre piste : le kick. Sync Tempo, regarde qui passe en premier.",
          "On the bass, Other track: the kick. Tempo sync, see who comes first.",
        ],
      ],
      [
        ["Mix en mono ?", "Mono safe?"],
        [
          "Vue Cercle : une ligne debout, c’est du mono ; un nuage couché, attention.",
          "Circle view: an upright line is mono; a flat cloud, watch out.",
        ],
      ],
    ],
  },
  utility: {
    debut: [
      [
        "Pose Utility où tu en as besoin : au départ, le son passe tel quel.",
        "Put Utility where you need it: at first the sound goes through untouched.",
      ],
      [
        "Gain pour le volume, Width pour la largeur.",
        "Gain for level, Width for stereo width.",
      ],
      [
        "Allume Bass Mono pour centrer le grave.",
        "Turn on Bass Mono to centre the low end.",
      ],
      ["Clique Mono pour vérifier ton mix.", "Click Mono to check your mix."],
    ],
    groupes: [
      {
        titre: ["Les canaux", "Channels"],
        reglages: [
          {
            nom: ["Presets", "Presets"],
            quoi: [
              "Les sons tout prêts d'Utility, et les tiens. Un preset ne touche ni à Gain ni à Mute.",
              "Utility's ready-made sounds, and yours. A preset never touches Gain or Mute.",
            ],
          },
          {
            nom: ["Les canaux", "Channels"],
            quoi: [
              "Stereo : tout passe. Left ou Right : un seul côté, au centre. Swap : les deux échangés. Side : seulement ce qui diffère entre les deux.",
              "Stereo: everything passes. Left or Right: one side only, in the centre. Swap: both sides trade places. Side: only what differs between them.",
            ],
            choix: [
              {
                nom: "Stereo",
                quoi: [
                  "tout passe, chacun de son côté.",
                  "everything passes, each on its side.",
                ],
              },
              {
                nom: "Left",
                quoi: [
                  "la gauche seule, au centre.",
                  "the left only, in the centre.",
                ],
              },
              {
                nom: "Right",
                quoi: [
                  "la droite seule, au centre.",
                  "the right only, in the centre.",
                ],
              },
              {
                nom: "Swap",
                quoi: [
                  "la gauche et la droite échangées.",
                  "left and right swapped.",
                ],
              },
              {
                nom: "Side",
                quoi: [
                  "seulement ce qui diffère entre les deux.",
                  "only what differs between the two.",
                ],
              },
            ],
          },
          {
            nom: ["Phase L", "Phase L"],
            quoi: [
              "Retourne la gauche. Si la basse revient d'un coup, les deux côtés se battaient.",
              "Flips the left side. If the bass suddenly comes back, the two sides were fighting.",
            ],
          },
          {
            nom: ["Phase R", "Phase R"],
            quoi: [
              "Retourne la droite. Si la basse revient d'un coup, les deux côtés se battaient.",
              "Flips the right side. If the bass suddenly comes back, the two sides were fighting.",
            ],
          },
          {
            nom: ["Delay L", "Delay L"],
            quoi: [
              "Retarde la gauche. De 5 à 30 ms, le son s'élargit et penche à droite. Vérifie toujours en mono.",
              "Delays the left side. From 5 to 30 ms, the sound widens and leans right. Always check in mono.",
            ],
          },
          {
            nom: ["Delay R", "Delay R"],
            quoi: [
              "Retarde la droite. De 5 à 30 ms, le son s'élargit et penche à gauche. Vérifie toujours en mono.",
              "Delays the right side. From 5 to 30 ms, the sound widens and leans left. Always check in mono.",
            ],
          },
        ],
      },
      {
        titre: ["La largeur et le grave", "Width and low end"],
        reglages: [
          {
            nom: ["Width", "Width"],
            quoi: [
              "La largeur. 0 % : mono. 100 % : comme à l'entrée. Au-dessus, les côtés montent. Ce qu'on entend en mono ne change jamais.",
              "The width. 0%: mono. 100%: same as the input. Above that, the sides get louder. What you hear in mono never changes.",
            ],
          },
          {
            nom: ["Mono", "Mono"],
            quoi: [
              "Tout au centre, pour entendre ton morceau comme sur un système mono.",
              "Everything in the centre, to hear your track as on a mono system.",
            ],
          },
          {
            nom: ["Bass Mono", "Bass Mono"],
            quoi: [
              "Met au centre tout ce qui est sous la fréquence d'à côté. Le kick et la basse restent solides, le reste garde sa largeur.",
              "Puts everything below the frequency next to it in the centre. Kick and bass stay solid, the rest keeps its width.",
            ],
          },
          {
            nom: ["La coupure", "The cutoff"],
            quoi: [
              "Sous cette fréquence, tout est au centre. 120 Hz pour un kick et une basse.",
              "Below this frequency, everything is in the centre. 120 Hz for a kick and a bass.",
            ],
          },
          {
            nom: ["Écouter la basse", "Listen to the bass"],
            quoi: [
              "N'entendre que ce que Bass Mono met au centre, le temps de choisir la fréquence. Le projet ne le garde pas.",
              "Hear only what Bass Mono puts in the centre, while you choose the frequency. The project doesn't keep it.",
            ],
          },
        ],
      },
      {
        titre: ["Le volume", "Level"],
        reglages: [
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Le volume, de rien du tout à +35 dB.",
              "The volume, from nothing at all to +35 dB.",
            ],
          },
          {
            nom: ["Balance", "Balance"],
            quoi: [
              "Penche le son d'un côté : l'autre baisse, rien ne monte.",
              "Leans the sound to one side: the other goes down, nothing goes up.",
            ],
          },
          {
            nom: ["Mute", "Mute"],
            quoi: [
              "Coupe le son, sans clic.",
              "Cuts the sound, without a click.",
            ],
          },
          {
            nom: ["DC", "DC"],
            quoi: [
              "Enlève le décalage continu, tout ce qui est sous 4 Hz. Ça ne s'entend pas, mais ça rend de la place aux crêtes.",
              "Removes the DC offset, everything below 4 Hz. You can't hear it, but it gives the peaks some room back.",
            ],
          },
          {
            nom: ["Normaliser", "Normalize"],
            quoi: [
              "Règle Gain une fois, pour que la plus haute crête entendue tombe sur le niveau d'à côté. Fais d'abord jouer le passage le plus fort.",
              "Sets Gain once, so the highest peak heard lands on the level next to it. Play the loudest part first.",
            ],
          },
          {
            nom: ["Le niveau visé", "Target level"],
            quoi: [
              "Où Normaliser pose la crête. -6 dB laisse de la place aux effets d'après.",
              "Where Normalize puts the peak. -6 dB leaves room for the effects that follow.",
            ],
          },
        ],
      },
      {
        titre: ["Les mesures", "Meters"],
        reglages: [
          {
            nom: ["L'image stéréo", "The stereo image"],
            quoi: [
              "Où est le son : en haut le centre, à 45° un seul côté, plus bas ce qui s'annule en mono. Le trait clair : la basse. Tire l'arc pour Width, la pointe pour Balance. Double-clic : départ.",
              "Where the sound is: the center at the top, one side only at 45°, lower down what cancels in mono. The pale line: the bass. Drag the arc for Width, the tip for Balance. Double-click: default.",
            ],
          },
          {
            nom: ["La corrélation", "Correlation"],
            quoi: [
              "À +1, les deux côtés disent la même chose. À 0, ils n'ont rien en commun. Sous 0, une partie du son disparaît en mono.",
              "At +1, both sides say the same thing. At 0, they have nothing in common. Below 0, part of the sound disappears in mono.",
            ],
          },
          {
            nom: ["Crête et LUFS", "Peak and LUFS"],
            quoi: [
              "La plus haute crête depuis le début, et le volume tel qu'on l'entend sur trois secondes. Un clic repart de zéro.",
              "The highest peak since the start, and the loudness you hear over three seconds. A click starts again from zero.",
            ],
          },
          {
            nom: ["Le niveau", "The level"],
            quoi: [
              "Ce qui sort d'Utility, à gauche et à droite : la crête en doux, le volume moyen en vif. Un clic remet la crête à zéro.",
              "What comes out of Utility, left and right: the peak in a soft tone, the average level in a bright one. A click resets the peak.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Grave solide en club", "Solid club low end"],
        ["Bass Mono, coupure à 120 Hz.", "Bass Mono, cut at 120 Hz."],
      ],
      [
        ["Élargir une nappe", "Widening a pad"],
        [
          "Width 140 %, puis vérifie en Mono.",
          "Width 140%, then check in Mono.",
        ],
      ],
    ],
  },
  "patch-fx": {
    debut: [
      [
        "Pose Patch FX sur une piste, puis ouvre l'atelier en l'agrandissant.",
        "Put Patch FX on a track, then open the workshop by enlarging it.",
      ],
      [
        "Pars d'un patch prêt, ou tire un module sur un câble.",
        "Start from a ready patch, or drag a module onto a cable.",
      ],
      [
        "Relie une sortie qui bouge à un réglage : il s'anime.",
        "Link a moving output to a setting: it comes alive.",
      ],
      [
        "Choisis huit potards pour la piste, ou dessine ta face.",
        "Choose eight knobs for the track, or draw your own panel.",
      ],
    ],
    groupes: [
      {
        titre: ["L’atelier", "The workshop"],
        reglages: [
          {
            nom: ["Atelier, Face ou Image", "Workshop, Panel or Picture"],
            quoi: [
              "Atelier : tes modules et leurs câbles. Face : ce que tu montres du plugin, dessiné par toi. Image : ce que ton schéma dessine.",
              "Workshop: your modules and their cables. Panel: what you show of the plugin, drawn by you. Picture: what your patch draws.",
            ],
            usage: [
              "Tu passes de l'un à l'autre quand tu veux, le son continue.",
              "Switch between them any time, the sound keeps going.",
            ],
          },
          {
            nom: ["Partir d'ici", "Start from here"],
            quoi: [
              "Pose un patch prêt à jouer de cette famille. Un autre clic passe au suivant.",
              "Loads a ready-to-play patch from this family. Another click moves to the next one.",
            ],
            usage: [
              "Annuler rend celui d'avant.",
              "Undo brings the previous one back.",
            ],
          },
          {
            nom: ["Surprise", "Surprise"],
            quoi: [
              "Invente un patch entier : ses modules, ses câbles, ses réglages. Il est écouté à part avant d'arriver, donc il sonne toujours, à un volume normal.",
              "Invents a whole patch: its modules, its cables, its settings. It is checked on the side before it arrives, so it always makes sound, at a normal volume.",
            ],
            usage: [
              "Reclique tant que rien ne te plaît.",
              "Keep clicking until you like something.",
            ],
          },
          {
            nom: ["Muter", "Mutate"],
            quoi: [
              "Garde le schéma et décale un peu ses réglages : le même son, en cousin. Le volume ne bouge pas.",
              "Keeps the patch and shifts its settings a little: the same sound, as a cousin. The volume stays put.",
            ],
            usage: [
              "Pour décliner un son que tu aimes déjà.",
              "To make variations of a sound you already like.",
            ],
          },
          {
            nom: ["Ranger", "Tidy"],
            quoi: [
              "Remet les modules en ordre, de gauche à droite, dans le sens du son. Rien ne change à l'oreille.",
              "Puts the modules back in order, left to right, the way the sound flows. Nothing changes to the ear.",
            ],
          },
          {
            nom: ["Le schéma", "The diagram"],
            quoi: [
              "Ce que fait ce plugin, en petit. Un clic sur un module montre ses potards ici. Double-clic : ouvrir l'atelier.",
              "What this plugin does, in small. Click a module to show its knobs here. Double-click: open the workshop.",
            ],
          },
          {
            nom: ["Revenir", "Back"],
            quoi: [
              "Revient aux potards choisis pour la piste.",
              "Goes back to the knobs chosen for the track.",
            ],
          },
          {
            nom: ["Le son en rond", "The sound in a circle"],
            quoi: [
              "L'onde qui sort de Patch, enroulée sur elle-même : la basse fait de grandes vagues, l'aigu des dents. Au milieu, son niveau.",
              "The wave coming out of Patch, wrapped around itself: bass makes big swells, treble makes teeth. In the middle, its level.",
            ],
          },
          {
            nom: ["Glisser un module ici", "Slip a module in here"],
            quoi: [
              "Un clic : la liste des modules de son. Celui que tu prends se branche sur ce câble.",
              "One click: the list of sound modules. The one you pick plugs into this cable.",
            ],
          },
          {
            nom: ["Nombre de voix", "Voices"],
            quoi: [
              "Combien de notes peuvent sonner en même temps. À 1, les notes liées glissent sans relancer l'enveloppe.",
              "How many notes can sound at once. At 1, tied notes glide without restarting the envelope.",
            ],
            usage: [
              "1 pour une basse, 8 pour des accords.",
              "1 for a bass, 8 for chords.",
            ],
          },
          {
            nom: ["Glide", "Glide"],
            quoi: [
              "Le temps pour glisser d'une note à la suivante.",
              "The time to slide from one note to the next.",
            ],
          },
          {
            nom: ["Sortie protégée", "Output protected"],
            quoi: [
              "Le son montait trop fort : Patch le retient. Baisse Volume, Feedback ou un Gain.",
              "The sound was getting too loud: Patch holds it back. Lower Volume, Feedback or a Gain.",
            ],
          },
        ],
      },
      {
        titre: ["L’atelier : gestes", "Workshop moves"],
        reglages: [
          {
            nom: ["L'atelier", "The workshop"],
            quoi: [
              "Tire le fond pour te déplacer, Cmd et la molette pour zoomer, Maj W pour tout voir. Double-clic ou clic droit : ajouter un module.",
              "Drag the background to move around, Cmd and scroll to zoom, Shift W to see everything. Double-click or right-click: add a module.",
            ],
            usage: [
              "Glisse un module sur un câble : il s'y branche tout seul.",
              "Drop a module on a cable: it plugs itself in.",
            ],
          },
          {
            nom: ["Un câble", "A cable"],
            quoi: [
              "Bleu : du son. Jaune : un mouvement. Blanc : une image. Tire son bout pour le débrancher, Suppr pour l'enlever, double-clic pour glisser un module au milieu.",
              "Blue: sound. Yellow: a movement. White: a picture. Pull its end to unplug it, Delete to remove it, double-click to slip a module in the middle.",
            ],
          },
          {
            nom: ["Le dosage", "The amount"],
            quoi: [
              "De combien ce câble fait bouger le réglage. Tire de côté : plus, moins, ou à l'envers. Double-clic : la valeur de départ.",
              "How much this cable moves the setting. Drag sideways: more, less, or reversed. Double-click: the starting value.",
            ],
          },
          {
            nom: ["Chercher un module", "Find a module"],
            quoi: [
              "Écris un nom, ou ce que tu veux faire : hasard, voix, rythme. Entrée pose le premier.",
              "Type a name, or what you want to do: random, voice, rhythm. Enter adds the first one.",
            ],
          },
          {
            nom: ["Les pas", "The steps"],
            quoi: [
              "Un clic allume ou éteint un pas. Tire de haut en bas pour sa hauteur, de côté pour dessiner les suivants. Double-clic : zéro.",
              "Click to turn a step on or off. Drag up and down for its height, sideways to draw the next ones. Double-click: zero.",
            ],
          },
          {
            nom: ["La courbe du filtre", "The filter curve"],
            quoi: [
              "Tire-la : de côté pour Freq, de haut en bas pour Res. Elle bouge avec ce que les câbles lui font.",
              "Drag it: sideways for Freq, up and down for Res. It moves with what the cables do to it.",
            ],
          },
        ],
      },
      {
        titre: ["Les modules de son", "Sound modules"],
        reglages: [
          {
            nom: ["In", "In"],
            quoi: [
              "Relie-le aussi directement à Mix : tu gardes le son d'origine à côté de l'effet.",
              "Also wire it straight to Mix: you keep the dry sound next to the effect.",
            ],
          },
          {
            nom: ["Osc", "Osc"],
            quoi: [
              "Deux Osc à peine désaccordés avec Fine, dans un Mix : déjà un gros son.",
              "Two Osc barely detuned with Fine, into a Mix: already a big sound.",
            ],
          },
          {
            nom: ["Noise", "Noise"],
            quoi: [
              "Avec une enveloppe très courte sur un Amp : l'attaque d'une caisse ou une charley.",
              "With a very short envelope on an Amp: the attack of a snare, or a hat.",
            ],
          },
          {
            nom: ["String", "String"],
            quoi: [
              "Suivi d'un Drive et d'un Space, une corde seule fait déjà un lead sombre.",
              "Followed by a Drive and a Space, a single string already makes a dark lead.",
            ],
          },
          {
            nom: ["Table", "Table"],
            quoi: [
              "Un LFO lent sur Position : le timbre se transforme sans jamais claquer.",
              "A slow LFO on Position: the timbre changes shape without ever clicking.",
            ],
          },
          {
            nom: ["FM", "FM"],
            quoi: [
              "Une Env courte sur Amount : une cloche. Longue : un cuivre qui s'ouvre.",
              "A short Env on Amount: a bell. A long one: a brass that opens up.",
            ],
          },
          {
            nom: ["Swarm", "Swarm"],
            quoi: [
              "Douze voix, Spread vers 30 %, puis un Ladder : la nappe épaisse des grands morceaux lents.",
              "Twelve voices, Spread around 30 %, then a Ladder: the thick pad of big slow tracks.",
            ],
          },
          {
            nom: ["Sample", "Sample"],
            quoi: [
              "Un Euclid sur Gate et un Random sur Start : une boucle qui se découpe toute seule.",
              "A Euclid on Gate and a Random on Start: a loop that slices itself.",
            ],
          },
          {
            nom: ["Grains", "Grains"],
            quoi: [
              "Glisse une voix dedans, Speed à zéro, un Chaos sur Position : elle flotte sans fin.",
              "Drop a voice in, Speed at zero, a Chaos on Position: it floats forever.",
            ],
          },
          {
            nom: ["Body", "Body"],
            quoi: [
              "Branche un Noise très court dans In : tu frappes l'objet avec ce que tu veux.",
              "Plug a very short Noise into In: you hit the object with whatever you like.",
            ],
          },
          {
            nom: ["Drum", "Drum"],
            quoi: [
              "Relie Clock à Hit : un kick qui tourne sans clip.",
              "Link Clock to Hit: a kick that runs without a clip.",
            ],
          },
          {
            nom: ["Voice", "Voice"],
            quoi: [
              "Un LFO lent sur Vowel et beaucoup de Space : un chœur au loin.",
              "A slow LFO on Vowel and lots of Space: a distant choir.",
            ],
          },
          {
            nom: ["Track", "Track"],
            quoi: [
              "Dans Press, sur Side : ton patch s'efface sous le kick. Dans Vowel : ta batterie parle.",
              "Into Press, on Side: your patch ducks under the kick. Into Vowel: your drums talk.",
            ],
          },
          {
            nom: ["Filter", "Filter"],
            quoi: [
              "Low 24, Res vers 60 % et une enveloppe sur Freq : une basse acide.",
              "Low 24, Res around 60 % and an envelope on Freq: an acid bass.",
            ],
          },
          {
            nom: ["Ladder", "Ladder"],
            quoi: [
              "Drive vers 18 dB et Res vers 70 % : la basse acide qui crie.",
              "Drive around 18 dB and Res around 70 %: the screaming acid bass.",
            ],
          },
          {
            nom: ["Vowel", "Vowel"],
            quoi: [
              "Sur une basse, avec un Steps vers Vowel : elle articule une phrase.",
              "On a bass, with a Steps into Vowel: it speaks a phrase.",
            ],
          },
          {
            nom: ["Comb", "Comb"],
            quoi: [
              "Après un Noise court : une corde. Après une batterie : du métal accordé.",
              "After a short Noise: a string. After drums: tuned metal.",
            ],
          },
          {
            nom: ["Amp", "Amp"],
            quoi: [
              "Sans rien sur Level, il laisse passer le son en continu : pose une Env dessus pour faire des notes.",
              "With nothing on Level, it lets the sound through all the time: put an Env on it to make notes.",
            ],
          },
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "Avant un filtre, il lui donne de la matière. Après, il mord dans la résonance.",
              "Before a filter, it gives it something to chew on. After, it bites into the resonance.",
            ],
          },
          {
            nom: ["Fold", "Fold"],
            quoi: [
              "Nourris-le d'un sinus et mets une Env sur Folds : le timbre s'ouvre comme un filtre, en plus sauvage.",
              "Feed it a sine and put an Env on Folds: the timbre opens like a filter, only wilder.",
            ],
          },
          {
            nom: ["Crush", "Crush"],
            quoi: [
              "Une Env sur Rate : l'attaque est propre, la fin s'effrite.",
              "An Env on Rate: the attack is clean, the tail crumbles.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "Un LFO sur Pan : le son se promène. Garde le grave au milieu.",
              "An LFO on Pan: the sound wanders. Keep the low end in the middle.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Un LFO lent sur Blend : le son change de couleur tout seul.",
              "A slow LFO on Blend: the sound changes colour by itself.",
            ],
          },
          {
            nom: ["Mixer", "Mixer"],
            quoi: [
              "Quatre sources, quatre enveloppes sur leurs Level : un son en couches.",
              "Four sources, four envelopes on their Level: a layered sound.",
            ],
          },
          {
            nom: ["Split", "Split"],
            quoi: [
              "Drive sur Mid, rien sur Low : ça mord sans salir la basse.",
              "Drive on Mid, nothing on Low: it bites without dirtying the bass.",
            ],
          },
          {
            nom: ["Switch", "Switch"],
            quoi: [
              "Quatre sources et un Steps sur Pick : un son différent à chaque pas.",
              "Four sources and a Steps on Pick: a different sound on every step.",
            ],
          },
          {
            nom: ["EQ", "EQ"],
            quoi: [
              "Un LFO sur Mid Freq avec Mid à +12 : une voyelle qui se balade.",
              "An LFO on Mid Freq with Mid at +12: a wandering vowel.",
            ],
          },
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "Time à 1/8 D et un peu de Ping Pong : le rebond de la dub.",
              "Time at 1/8 D with a little Ping Pong: the dub bounce.",
            ],
          },
          {
            nom: ["Space", "Space"],
            quoi: [
              "Un Filter High 12 juste après : la réverbe reste grande sans brouiller la basse.",
              "A High 12 Filter right after: the reverb stays big without muddying the bass.",
            ],
          },
          {
            nom: ["Chorus", "Chorus"],
            quoi: [
              "Garde le grave en dehors : Split, puis Chorus sur High seulement.",
              "Keep the lows out: Split, then Chorus on High only.",
            ],
          },
          {
            nom: ["Phaser", "Phaser"],
            quoi: [
              "Un LFO de 8 mesures sur Freq : la nappe tourne sans qu'on sache pourquoi.",
              "An 8 bar LFO on Freq: the pad turns and nobody knows why.",
            ],
          },
          {
            nom: ["Shift", "Shift"],
            quoi: [
              "De 0,2 à 2 Hz avec un peu de Feedback : un phaser qui monte sans fin.",
              "From 0.2 to 2 Hz with a little Feedback: a phaser that rises forever.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "+12 et Feedback devant un Space : le halo brillant des nappes d'ambiance.",
              "+12 and Feedback before a Space: the bright halo of ambient pads.",
            ],
          },
          {
            nom: ["Freeze", "Freeze"],
            quoi: [
              "Un Clock vers Hold : le son se fige et repart, en cadence.",
              "A Clock into Hold: the sound freezes and starts again, in time.",
            ],
          },
          {
            nom: ["Out", "Out"],
            quoi: [
              "Plusieurs sons peuvent y arriver : ils s'additionnent, et la sortie reste protégée.",
              "Several sounds can arrive here: they add up, and the output stays protected.",
            ],
          },
          {
            nom: ["Scope", "Scope"],
            quoi: [
              "Glisse-le sur un câble pour voir ce qui y passe.",
              "Drop it on a cable to see what runs through it.",
            ],
          },
        ],
      },
      {
        titre: ["Les modules qui font bouger", "Movement modules"],
        reglages: [
          {
            nom: ["Env", "Env"],
            quoi: [
              "La même enveloppe sur Level et sur Freq : le son s'ouvre et se ferme avec la note.",
              "The same envelope on Level and on Freq: the sound opens and closes with the note.",
            ],
          },
          {
            nom: ["LFO", "LFO"],
            quoi: [
              "Deux LFO de vitesses différentes sur le même réglage : ça ne se répète presque jamais.",
              "Two LFOs at different speeds on the same setting: it hardly ever repeats.",
            ],
          },
          {
            nom: ["Steps", "Steps"],
            quoi: [
              "Gate vers une Env et Value vers Tune : une séquence complète dans une seule carte.",
              "Gate to an Env and Value to Tune: a whole sequence in a single card.",
            ],
          },
          {
            nom: ["Follow", "Follow"],
            quoi: [
              "Sur le Freq d'un filtre : plus tu joues fort, plus il s'ouvre.",
              "On a filter's Freq: the louder you play, the more it opens.",
            ],
          },
          {
            nom: ["Math", "Math"],
            quoi: [
              "A x B avec un LFO et une Env : le mouvement n'arrive que quand la note est là.",
              "A x B with an LFO and an Env: the movement only comes while the note is there.",
            ],
          },
          {
            nom: ["Smooth", "Smooth"],
            quoi: [
              "Après Steps ou Random : les sauts deviennent un glissé.",
              "After Steps or Random: the jumps turn into a glide.",
            ],
          },
          {
            nom: ["Euclid", "Euclid"],
            quoi: [
              "5 coups sur 16, un deuxième Euclid à 7 sur 16 : ils se croisent et ça roule.",
              "5 hits over 16, a second Euclid at 7 over 16: they cross and it rolls.",
            ],
          },
          {
            nom: ["Curve", "Curve"],
            quoi: [
              "Dessine une pompe et envoie-la vers Level d'un Amp : le sidechain sans kick.",
              "Draw a pump and send it to an Amp's Level: sidechain without a kick.",
            ],
          },
          {
            nom: ["Random", "Random"],
            quoi: [
              "Vers Scale puis vers Pitch : une mélodie qui s'écrit toute seule, toujours juste.",
              "Into Scale then Pitch: a melody that writes itself, always in key.",
            ],
          },
          {
            nom: ["Chaos", "Chaos"],
            quoi: [
              "X sur le filtre, Y sur le panoramique, Z sur la réverbe : tout bouge ensemble sans se répéter.",
              "X on the filter, Y on the pan, Z on the reverb: everything moves together, never the same.",
            ],
          },
          {
            nom: ["Clock", "Clock"],
            quoi: [
              "Vers Divide, Chance et Logic : tu construis ton propre séquenceur.",
              "Into Divide, Chance and Logic: you build your own sequencer.",
            ],
          },
          {
            nom: ["Express", "Express"],
            quoi: [
              "Slide vers Freq, Press vers Level : chaque doigt a son son.",
              "Slide to Freq, Press to Level: every finger has its own sound.",
            ],
          },
          {
            nom: ["Scale", "Scale"],
            quoi: [
              "New vers Gate d'une Env : une note part chaque fois que la hauteur change.",
              "New into an Env's Gate: a note starts each time the pitch changes.",
            ],
          },
          {
            nom: ["Chord", "Chord"],
            quoi: [
              "Sous un Steps : la même suite d'accords, une seule note à écrire.",
              "Below a Steps: the same run of chords, only one note to write.",
            ],
          },
          {
            nom: ["Chance", "Chance"],
            quoi: [
              "Yes vers une caisse, No vers une charley : jamais deux mesures pareilles.",
              "Yes to a snare, No to a hat: never two bars alike.",
            ],
          },
          {
            nom: ["Divide", "Divide"],
            quoi: [
              "Count vers Pick d'un Switch : on change de son tous les quatre coups.",
              "Count into a Switch's Pick: a new sound every four hits.",
            ],
          },
          {
            nom: ["Logic", "Logic"],
            quoi: [
              "Deux Euclid dans And : seulement les coups qu'ils ont en commun.",
              "Two Euclids into And: only the hits they share.",
            ],
          },
          {
            nom: ["Wait", "Wait"],
            quoi: [
              "Entre une Env et le volume d'une deuxième couche : elle répond à la première.",
              "Between an Env and the volume of a second layer: it answers the first.",
            ],
          },
        ],
      },
      {
        titre: ["Tes mains", "Your hands"],
        reglages: [
          {
            nom: ["Notes", "Notes"],
            quoi: [
              "Pitch vers Tune d'un second Osc, ou Velocity vers Freq : jouer fort ouvre le filtre.",
              "Pitch to Tune on a second Osc, or Velocity to Freq: playing hard opens the filter.",
            ],
          },
          {
            nom: ["Press", "Press"],
            quoi: [
              "Un Track vers Side, le kick dedans : le patch pompe avec lui.",
              "A Track into Side with the kick in it: the patch pumps with it.",
            ],
          },
          {
            nom: ["Knob", "Knob"],
            quoi: [
              "Clic droit : le montrer dans la piste. Un seul geste ouvre le filtre, la réverbe et le grain.",
              "Right-click: show it in the track. One move opens the filter, the reverb and the grit.",
            ],
          },
          {
            nom: ["Button", "Button"],
            quoi: [
              "Vers Hold d'un Freeze : un clic et tout se fige.",
              "Into a Freeze's Hold: one click and everything freezes.",
            ],
          },
          {
            nom: ["Pad", "Pad"],
            quoi: [
              "X vers Freq, Y vers Folds : tu joues le timbre du bout du doigt.",
              "X to Freq, Y to Folds: you play the timbre with a fingertip.",
            ],
          },
          {
            nom: ["Memo", "Memo"],
            quoi: [
              "Pour te rappeler quoi tourner, ou l'expliquer à quelqu'un.",
              "To remember what to turn, or explain it to someone.",
            ],
          },
        ],
      },
      {
        titre: ["Les modules d’image", "Picture modules"],
        reglages: [
          {
            nom: ["Bands", "Bands"],
            quoi: [
              "Le son d'entrée sur In, puis Low vers la taille d'un Tunnel et Hit vers un flash : l'image danse avec le kick.",
              "Your sound into In, then Low to the size of a Tunnel and Hit to a flash: the picture dances with the kick.",
            ],
          },
          {
            nom: ["Tunnel", "Tunnel"],
            quoi: [
              "Low de Bands sur Width, puis un Trail derrière : le tunnel respire avec la basse.",
              "Low from Bands to Width, then a Trail after it: the tunnel breathes with the bass.",
            ],
          },
          {
            nom: ["Points", "Dots"],
            quoi: [
              "Un peu de Trail et de Glow derrière : des étoiles qui filent.",
              "A little Trail and Glow after it: shooting stars.",
            ],
          },
          {
            nom: ["Trace", "Trace"],
            quoi: [
              "Relie-y le son que tu veux voir. Floor avec un Trail derrière : un relief qui s'éloigne.",
              "Connect the sound you want to see. Floor with a Trail after it: a landscape moving away.",
            ],
          },
          {
            nom: ["Shape", "Shape"],
            quoi: [
              "Avec Copies et un peu de Turn, une seule forme devient un vortex.",
              "With Copies and a bit of Turn, a single shape becomes a vortex.",
            ],
          },
          {
            nom: ["Lines", "Lines"],
            quoi: [
              "Passe-les dans un Mirror : elles deviennent une rosace.",
              "Run them through a Mirror: they become a rosette.",
            ],
          },
          {
            nom: ["Cloud", "Cloud"],
            quoi: [
              "Une bonne matière de départ : mets un Colour derrière pour choisir ses teintes.",
              "Good raw material: put a Colour after it to choose its shades.",
            ],
          },
          {
            nom: ["Photo", "Photo"],
            quoi: [
              "Ta pochette dans un Mirror ou un Glitch : un visuel de soirée en dix secondes.",
              "Your cover through a Mirror or a Glitch: club visuals in ten seconds.",
            ],
          },
          {
            nom: ["Word", "Word"],
            quoi: [
              "Écris ton nom / ton label / la date, et branche Hit de Bands : un mot par coup de kick.",
              "Write your name / your label / the date, and connect Hit from Bands: one word per kick.",
            ],
          },
          {
            nom: ["Mirror", "Mirror"],
            quoi: [
              "Un LFO très lent sur X : le kaléidoscope ne refait jamais la même figure.",
              "A very slow LFO on X: the kaleidoscope never makes the same figure twice.",
            ],
          },
          {
            nom: ["Trail", "Trail"],
            quoi: [
              "Presque tout devient hypnotique devant lui. Garde Zoom petit.",
              "Almost anything turns hypnotic in front of it. Keep Zoom small.",
            ],
          },
          {
            nom: ["Warp", "Warp"],
            quoi: [
              "Low de Bands sur Amount : l'image ondule avec la basse.",
              "Low from Bands to Amount: the picture ripples with the bass.",
            ],
          },
          {
            nom: ["Glitch", "Glitch"],
            quoi: [
              "Hit de Bands sur Hit : il ne casse que sur les coups.",
              "Hit from Bands to Hit: it only breaks on the beats.",
            ],
          },
          {
            nom: ["Colour", "Colour"],
            quoi: [
              "Juste avant Screen : toutes tes images prennent les mêmes couleurs, comme une affiche.",
              "Right before Screen: all your pictures share the same colours, like a poster.",
            ],
          },
          {
            nom: ["Blend", "Blend"],
            quoi: [
              "Difference entre un Cloud et un Word : le mot reste lisible sur tout.",
              "Difference between a Cloud and a Word: the word stays readable over anything.",
            ],
          },
          {
            nom: ["Move", "Move"],
            quoi: [
              "Un Pad sur X et Y : tu promènes l'image du doigt.",
              "A Pad on X and Y: you move the picture with your finger.",
            ],
          },
          {
            nom: ["Glow", "Glow"],
            quoi: [
              "En dernier, avant Screen. Un peu suffit.",
              "Last, before Screen. A little is enough.",
            ],
          },
          {
            nom: ["Fractal", "Fractal"],
            quoi: [
              "Tint à zéro et un Colour derrière : la même plongée change d'époque. Un Pad sur X et Y : tu passes d'une fractale à l'autre du doigt.",
              "Tint at zero and a Colour after it: the same dive changes era. A Pad on X and Y: you slide from one fractal to another with a finger.",
            ],
          },
          {
            nom: ["World", "World"],
            quoi: [
              "Low de Bands sur Shape : les murs respirent avec la basse. Hit de Bands : les creux s'allument à chaque kick.",
              "Low from Bands on Shape: the walls breathe with the bass. Hit from Bands: the hollows light up on every kick.",
            ],
          },
          {
            nom: ["Nest", "Nest"],
            quoi: [
              "Mets-y ta pochette, un World ou un Word : Spiral la fait tomber dans elle-même sans fin.",
              "Put your cover art, a World or a Word in it: Spiral makes it fall into itself forever.",
            ],
          },
          {
            nom: ["Screen", "Screen"],
            quoi: [
              "Un seul par schéma. Relie Hit de Bands à Hit pour un éclat sur chaque kick.",
              "Only one per patch. Connect Hit from Bands to Hit for a flash on every kick.",
            ],
          },
          {
            nom: ["L'image", "The picture"],
            quoi: [
              "Ce que montre ton module Screen, en direct. Tire dedans : tu tournes le premier Pad de ton schéma. Double-clic : plein écran.",
              "What your Screen module shows, live. Drag inside: you turn the first Pad of your patch. Double-click: full screen.",
            ],
            usage: [
              "Pose un Pad, relie X et Y à deux réglages, et joue l'image comme un instrument.",
              "Add a Pad, connect X and Y to two controls, and play the picture like an instrument.",
            ],
          },
          {
            nom: ["Images toutes prêtes", "Ready-made pictures"],
            quoi: [
              "Un clic en pose une dans ton schéma, déjà branchée sur ton son. Elle remplace l'image d'avant, Annuler la rend.",
              "One click puts it in your patch, already wired to your sound. It replaces the previous picture, Undo brings it back.",
            ],
            usage: [
              "Prends-en une, puis change un module ou une palette : c'est la tienne.",
              "Take one, then change a module or a palette: it is yours.",
            ],
          },
          {
            nom: ["Plein écran", "Full screen"],
            quoi: [
              "L'image seule, sur tout l'écran ou sur le projecteur. Échap ou un double-clic la ferme.",
              "The picture alone, filling your screen or the projector. Escape or a double-click closes it.",
            ],
            usage: [
              "Deuxième écran branché : tu choisis lequel, et Sonaa Studio reste sur l'autre.",
              "With a second screen connected, you choose which one, and Sonaa Studio stays on the other.",
            ],
          },
        ],
      },
      {
        titre: ["Les blocs prêts", "Ready blocks"],
        reglages: [
          {
            nom: ["Plus de blocs", "More blocks"],
            quoi: [
              "Les blocs qui ne tiennent pas ici.",
              "The blocks that do not fit here.",
            ],
          },
          {
            nom: ["Bloc Sub", "Sub block"],
            quoi: [
              "Ajoute un sinus une octave dessous, avec sa propre enveloppe.",
              "Adds a sine one octave below, with its own envelope.",
            ],
            usage: [
              "Quand le son manque de poids.",
              "When the sound lacks weight.",
            ],
          },
          {
            nom: ["Bloc Stack", "Stack block"],
            quoi: [
              "Ajoute sept dents de scie désaccordées et leur filtre.",
              "Adds seven detuned saws and their filter.",
            ],
            usage: [
              "Quand le son est trop maigre.",
              "When the sound is too thin.",
            ],
          },
          {
            nom: ["Bloc Air", "Air block"],
            quoi: [
              "Ajoute un souffle aigu et large par-dessus le son.",
              "Adds a high, wide breath on top of the sound.",
            ],
            usage: ["Pour qu'une nappe respire.", "To let a pad breathe."],
          },
          {
            nom: ["Bloc Bell", "Bell block"],
            quoi: [
              "Ajoute une cloche FM sur chaque note.",
              "Adds an FM bell on each note.",
            ],
            usage: [
              "Pour une attaque qui brille.",
              "For an attack that shines.",
            ],
          },
          {
            nom: ["Bloc Sweep", "Sweep block"],
            quoi: [
              "Ajoute un filtre qu'un LFO ouvre et ferme en une mesure.",
              "Adds a filter that an LFO opens and closes over one bar.",
            ],
          },
          {
            nom: ["Bloc Acid", "Acid block"],
            quoi: [
              "Ajoute un filtre en échelle, très résonant, que chaque note ouvre d'un coup.",
              "Adds a very resonant ladder filter that each note snaps open.",
            ],
            usage: ["Sur une basse qui roule.", "On a rolling bass."],
          },
          {
            nom: ["Bloc Dirt", "Dirt block"],
            quoi: [
              "Ajoute une saturation : plus d'harmoniques, plus de grain.",
              "Adds saturation: more harmonics, more grit.",
            ],
          },
          {
            nom: ["Bloc Wobble", "Wobble block"],
            quoi: [
              "Fait onduler la couleur du son au tempo.",
              "Makes the colour of the sound sway in tempo.",
            ],
            usage: [
              "Tourne Wobble pour changer sa vitesse.",
              "Turn Wobble to change its speed.",
            ],
          },
          {
            nom: ["Bloc Drift", "Drift block"],
            quoi: [
              "Fait dériver la couleur du son sans jamais se répéter.",
              "Lets the colour of the sound drift without ever repeating.",
            ],
            usage: [
              "Pour qu'un son tenu reste vivant.",
              "To keep a held sound alive.",
            ],
          },
          {
            nom: ["Bloc Melody", "Melody block"],
            quoi: [
              "Une suite de seize pas joue la mélodie : tiens une note, elle fait le reste.",
              "A sixteen-step sequence plays the melody: hold a note, it does the rest.",
            ],
            usage: [
              "Clique les pas dans l'atelier pour la changer.",
              "Click the steps in the workshop to change it.",
            ],
          },
          {
            nom: ["Bloc Rhythm", "Rhythm block"],
            quoi: [
              "Un rythme euclidien rejoue la note tenue, chaque coup d'une couleur un peu différente.",
              "A Euclidean rhythm replays the held note, each hit in a slightly different colour.",
            ],
          },
          {
            nom: ["Bloc Echo", "Echo block"],
            quoi: [
              "Ajoute un écho calé sur le tempo, d'un côté à l'autre.",
              "Adds an echo locked to the tempo, from side to side.",
            ],
          },
          {
            nom: ["Bloc Hall", "Hall block"],
            quoi: ["Ajoute une grande réverbération.", "Adds a large reverb."],
          },
          {
            nom: ["Bloc Pump", "Pump block"],
            quoi: [
              "Le son s'efface sur chaque temps et remonte, comme sous un kick.",
              "The sound ducks on every beat and rises back, as if under a kick.",
            ],
          },
          {
            nom: ["Bloc Wide", "Wide block"],
            quoi: [
              "Ajoute un chorus large : le son s'ouvre en stéréo.",
              "Adds a wide chorus: the sound opens up in stereo.",
            ],
          },
          {
            nom: ["Bloc Talk", "Talk block"],
            quoi: [
              "Ajoute un filtre à voyelles qui bouge tout seul : le son parle.",
              "Adds a vowel filter that moves by itself: the sound talks.",
            ],
          },
          {
            nom: ["Bloc Phase", "Phase block"],
            quoi: ["Ajoute un phaser lent.", "Adds a slow phaser."],
          },
          {
            nom: ["Bloc Chop", "Chop block"],
            quoi: [
              "Hache le son en doubles croches, neuf coups sur seize.",
              "Chops the sound in sixteenths, nine hits out of sixteen.",
            ],
            usage: ["Sur un accord tenu.", "On a held chord."],
          },
          {
            nom: ["Bloc Crush", "Crush block"],
            quoi: [
              "Baisse la résolution du son : granuleux, numérique.",
              "Lowers the resolution of the sound: gritty, digital.",
            ],
          },
          {
            nom: ["Bloc Ring", "Ring block"],
            quoi: [
              "Fait résonner un petit tube accordé derrière le son : du métal.",
              "Makes a small tuned tube ring behind the sound: metal.",
            ],
          },
          {
            nom: ["Bloc Touch", "Touch block"],
            quoi: [
              "Le volume de ce qui entre ouvre la couleur du son : plus tu joues fort, plus ça s'ouvre.",
              "The level of what comes in opens the colour of the sound: the louder you play, the more it opens.",
            ],
          },
        ],
      },
      {
        titre: ["Ta face", "Your panel"],
        reglages: [
          {
            nom: ["Essayer", "Try it"],
            quoi: [
              "Allumé, tes pièces se jouent : tu tournes les potards pour de vrai. Éteint, tu les déplaces.",
              "On, your pieces play: the knobs really turn. Off, you move them around.",
            ],
            usage: [
              "Un tour pour vérifier que tout tombe sous la main.",
              "A quick check that everything falls under your hand.",
            ],
          },
          {
            nom: ["Ta face", "Your panel"],
            quoi: [
              "Glisse une pièce de gauche, ou un réglage : il arrive déjà relié. Tire dans le vide pour en choisir plusieurs.",
              "Drag a piece from the left, or a control: it arrives already linked. Drag on empty space to select several.",
            ],
            usage: [
              "Clic droit : tout choisir, ou une face proposée.",
              "Right-click: select all, or a suggested panel.",
            ],
          },
          {
            nom: ["Une pièce", "A piece"],
            quoi: [
              "Tire pour la déplacer, elle s'aimante aux autres. Alt : une copie. Cmd : sans l'aimant. Maj : tout droit.",
              "Drag to move it, it snaps to the others. Alt: a copy. Cmd: no snapping. Shift: in a straight line.",
            ],
            usage: [
              "Les flèches du clavier la bougent d'un point, de huit avec Maj.",
              "The arrow keys move it by one point, by eight with Shift.",
            ],
          },
          {
            nom: ["Changer sa taille", "Resize it"],
            quoi: [
              "Tire un coin ou un côté. Maj garde les proportions.",
              "Drag a corner or a side. Shift keeps the proportions.",
            ],
            usage: [
              "Un potard peut remplir toute la face.",
              "A knob can fill the whole panel.",
            ],
          },
          {
            nom: ["La largeur de la face", "The panel width"],
            quoi: [
              "Tire ce bord : la face s'élargit ou se resserre. Sa hauteur est celle de la piste.",
              "Drag this edge: the panel gets wider or narrower. Its height is the track's.",
            ],
            usage: [
              "Étroite, elle laisse de la place aux effets d'à côté.",
              "Narrow, it leaves room for the effects next to it.",
            ],
          },
          {
            nom: ["Ce qu'elle commande", "What it controls"],
            quoi: [
              "Le module et le réglage que cette pièce fait bouger, ou montre.",
              "The module and the control this piece moves, or shows.",
            ],
            usage: [
              "Deux pièces peuvent commander le même réglage.",
              "Two pieces can drive the same control.",
            ],
          },
          {
            nom: ["De haut en bas", "Up and down"],
            quoi: [
              "Le second réglage du pad : celui que la hauteur fait bouger.",
              "The pad's second control: the one that height moves.",
            ],
            usage: [
              "Prends-en un qui va bien avec le premier.",
              "Pick one that goes well with the first.",
            ],
          },
          {
            nom: ["Son nom", "Its name"],
            quoi: [
              "Ce qui est écrit sur la pièce. Vide, elle porte le nom de son réglage. Sur un Pad, une barre sépare les deux : Cutoff / Res.",
              "What is written on the piece. Empty, it carries its control's name. On a Pad, a slash separates the two: Cutoff / Res.",
            ],
            usage: [
              "Un mot à toi se retient mieux que Freq 2.",
              "Your own word is easier to remember than Freq 2.",
            ],
          },
          {
            nom: ["Le texte", "The text"],
            quoi: ["Ce qui est écrit.", "What is written."],
            usage: [
              "Double-clic sur le texte l'écrit aussi, sur place.",
              "Double-clicking the text edits it in place too.",
            ],
          },
          {
            nom: ["Le style", "The style"],
            quoi: [
              "La façon dont la pièce est dessinée. Ce qu'elle fait ne change pas.",
              "How the piece is drawn. What it does doesn't change.",
            ],
            usage: [
              "Un seul style par rangée, la face reste claire.",
              "One style per row keeps the panel clear.",
            ],
          },
          {
            nom: ["La couleur", "The colour"],
            quoi: [
              "Les premières suivent ton thème, les autres restent les mêmes partout. Le plus ouvre toutes les couleurs.",
              "The first ones follow your theme, the others stay the same everywhere. The plus opens every colour.",
            ],
            usage: [
              "Une couleur par rôle : le son, le mouvement.",
              "One colour per role: the sound, the movement.",
            ],
          },
          {
            nom: ["Ta couleur", "Your color"],
            quoi: [
              "Tire dans le champ, choisis la teinte dessous, ou tape son code.",
              "Drag in the field, pick the hue below, or type its code.",
            ],
            usage: [
              "Le code vient d'une pochette ? Colle-le ici.",
              "Is the code from a cover? Paste it here.",
            ],
          },
          {
            nom: ["De côté", "Sideways"],
            quoi: [
              "Sa place depuis le bord gauche, en points.",
              "Its place from the left edge, in points.",
            ],
            usage: [
              "Deux pièces au même X sont alignées.",
              "Two pieces with the same X are aligned.",
            ],
          },
          {
            nom: ["De haut en bas", "Up and down"],
            quoi: [
              "Sa place depuis le haut, en points.",
              "Its place from the top, in points.",
            ],
            usage: [
              "Le même Y pour toute une rangée.",
              "The same Y for a whole row.",
            ],
          },
          {
            nom: ["Sa largeur", "Its width"],
            quoi: ["En points.", "In points."],
            usage: [
              "La même pour chaque potard d'une rangée.",
              "The same for every knob in a row.",
            ],
          },
          {
            nom: ["Sa hauteur", "Its height"],
            quoi: ["En points.", "In points."],
            usage: ["La face en fait 208.", "The panel is 208 high."],
          },
          {
            nom: ["La taille du texte", "The text size"],
            quoi: ["De 12 à 72 points.", "From 12 to 72 points."],
            usage: [
              "Grand pour le nom, petit pour le reste.",
              "Big for the name, small for the rest.",
            ],
          },
          {
            nom: ["L'arrondi", "The roundness"],
            quoi: [
              "Des coins droits aux coins tout ronds. Pour un trait, son épaisseur.",
              "From square corners to fully round ones. For a line, its thickness.",
            ],
            usage: [
              "Le même partout, la face se tient.",
              "The same everywhere holds the panel together.",
            ],
          },
          {
            nom: ["Le bas de la course", "The bottom of the travel"],
            quoi: [
              "D'où part la pièce quand elle est tout en bas.",
              "Where the piece starts when it is all the way down.",
            ],
            usage: [
              "Un filtre qui ne se ferme jamais tout à fait.",
              "A filter that never closes completely.",
            ],
          },
          {
            nom: ["Le haut de la course", "The top of the travel"],
            quoi: [
              "Où s'arrête la pièce quand elle est tout en haut.",
              "Where the piece stops when it is all the way up.",
            ],
            usage: [
              "Plus bas que le début, la pièce va à l'envers.",
              "Lower than the start, the piece runs backwards.",
            ],
          },
          {
            nom: ["La transparence", "The transparency"],
            quoi: [
              "À 100 % elle est pleine, plus bas on voit ce qu'il y a derrière.",
              "At 100% it is solid, lower you see what is behind.",
            ],
            usage: [
              "Une image à 20 % fait un fond.",
              "A picture at 20% makes a background.",
            ],
          },
          {
            nom: ["Nom visible", "Show name"],
            quoi: [
              "Montre ou cache le nom au-dessus.",
              "Shows or hides the name above.",
            ],
            usage: [
              "Sans nom quand le dessin parle tout seul.",
              "No name when the drawing speaks for itself.",
            ],
          },
          {
            nom: ["Valeur visible", "Show value"],
            quoi: ["Montre ou cache le chiffre.", "Shows or hides the number."],
            usage: [
              "Cache-la et joue à l'oreille.",
              "Hide it and play by ear.",
            ],
          },
          {
            nom: ["Son geste", "Its gesture"],
            quoi: [
              "Il reste allumé jusqu'au prochain clic, ou seulement tant que tu appuies.",
              "It stays on until the next click, or only while you hold it.",
            ],
            usage: [
              "Tant qu'on appuie : parfait pour un Freeze ou un Repeat.",
              "While held: perfect for a Freeze or a Repeat.",
            ],
          },
          {
            nom: ["Devant", "Front"],
            quoi: [
              "La pièce passe par-dessus les autres.",
              "The piece goes on top of the others.",
            ],
            usage: ["Un texte sur une image.", "Text over a picture."],
          },
          {
            nom: ["Derrière", "Back"],
            quoi: [
              "La pièce passe sous les autres.",
              "The piece goes under the others.",
            ],
            usage: ["Un bloc sous ses potards.", "A block under its knobs."],
          },
          {
            nom: ["Enlever", "Remove"],
            quoi: [
              "La pièce s'en va. Le module et son réglage restent.",
              "The piece goes away. The module and its control stay.",
            ],
            usage: ["Suppr fait pareil.", "Delete does the same."],
          },
          {
            nom: ["À gauche", "Left"],
            quoi: [
              "Les pièces choisies s'alignent sur celle qui est le plus à gauche.",
              "The selected pieces line up with the leftmost one.",
            ],
          },
          {
            nom: ["Au milieu", "Middle"],
            quoi: [
              "Les pièces choisies se mettent sur une même colonne.",
              "The selected pieces line up in one column.",
            ],
          },
          {
            nom: ["À droite", "Right"],
            quoi: [
              "Les pièces choisies s'alignent sur celle qui est le plus à droite.",
              "The selected pieces line up with the rightmost one.",
            ],
          },
          {
            nom: ["En haut", "Top"],
            quoi: [
              "Les pièces choisies s'alignent sur la plus haute.",
              "The selected pieces line up with the highest one.",
            ],
          },
          {
            nom: ["Au centre", "Centre"],
            quoi: [
              "Les pièces choisies se mettent sur une même rangée.",
              "The selected pieces line up in one row.",
            ],
          },
          {
            nom: ["En bas", "Bottom"],
            quoi: [
              "Les pièces choisies s'alignent sur la plus basse.",
              "The selected pieces line up with the lowest one.",
            ],
          },
          {
            nom: ["Répartir de côté", "Spread across"],
            quoi: [
              "Le même vide entre chacune, de gauche à droite.",
              "The same gap between each, from left to right.",
            ],
          },
          {
            nom: ["Répartir de haut en bas", "Spread from top to bottom"],
            quoi: [
              "Le même vide entre chacune, de haut en bas.",
              "The same gap between each, from top to bottom.",
            ],
          },
          {
            nom: ["Proposer une face", "Suggest a panel"],
            quoi: [
              "Une face toute faite pour ton schéma : ses réglages qui comptent et son plus beau dessin. Un autre clic en propose une autre.",
              "A ready-made panel for your patch: its key controls and its best picture. Click again for another one.",
            ],
            usage: [
              "Pars de là, puis change ce que tu veux.",
              "Start there, then change what you like.",
            ],
          },
          {
            nom: ["La largeur", "The width"],
            quoi: [
              "La largeur de ta face, en points.",
              "Your panel's width, in points.",
            ],
            usage: [
              "Son bord droit se tire aussi, au milieu.",
              "Its right edge can be dragged too.",
            ],
          },
          {
            nom: ["Dans la piste", "In the track"],
            quoi: [
              "Ce que la piste montre : ta face, ou les huit potards et le petit schéma.",
              "What the track shows: your panel, or the eight knobs and the small patch.",
            ],
            usage: [
              "Garde le schéma le temps de finir.",
              "Keep the patch until you are done.",
            ],
          },
          {
            nom: ["Tout enlever", "Remove all"],
            quoi: [
              "La face redevient vide. Le schéma ne change pas.",
              "The panel is empty again. The patch doesn't change.",
            ],
            usage: ["Cmd Z la rend.", "Cmd Z brings it back."],
          },
          {
            nom: ["L'image", "The picture"],
            quoi: [
              "Un fichier PNG, JPG ou SVG. Il est copié avec la session.",
              "A PNG, JPG or SVG file. It is copied with the session.",
            ],
            usage: [
              "Une texture sombre à 30 % derrière les potards.",
              "A dark texture at 30% behind the knobs.",
            ],
          },
          {
            nom: ["En faire un plugin", "Make it a plugin"],
            quoi: [
              "Ton schéma et sa face deviennent un plugin à ton nom, rangé avec les autres dans le navigateur.",
              "Your patch and its panel become a plugin with your name on it, next to the others in the browser.",
            ],
            usage: [
              "Il se pose sur une piste, et il a ses propres presets.",
              "Drop it on a track; it has its own presets.",
            ],
          },
        ],
      },
      {
        titre: ["Les pièces d’une face", "Panel parts"],
        reglages: [
          {
            nom: ["Potard", "Knob"],
            quoi: [
              "Se tourne en tirant de haut en bas. Quatre styles.",
              "Drag up and down to turn it. Four styles.",
            ],
            usage: [
              "Le grand au milieu pour ce qui compte, les petits autour.",
              "The big one in the middle for what matters, the small ones around it.",
            ],
          },
          {
            nom: ["Fader", "Fader"],
            quoi: [
              "Debout s'il est plus haut que large, couché sinon.",
              "Upright if it is taller than wide, otherwise flat.",
            ],
            usage: [
              "Une rangée de faders pour doser plusieurs modules.",
              "A row of faders to balance several modules.",
            ],
          },
          {
            nom: ["Bouton", "Button"],
            quoi: [
              "Allume et éteint. Sur un réglage qui n'est pas un bouton, il saute d'un bout à l'autre de sa course.",
              "Turns on and off. On a control that is not a switch, it jumps from one end of its travel to the other.",
            ],
            usage: [
              "Un filtre ouvert ou fermé d'un clic.",
              "A filter open or closed in one click.",
            ],
          },
          {
            nom: ["Liste", "List"],
            quoi: [
              "Choisit dans une liste : une onde, un type de filtre, un son.",
              "Picks from a list: a wave, a filter type, a sound.",
            ],
            usage: [
              "En cases quand il y a peu de choix, tout se voit.",
              "As boxes when there are few choices, everything shows.",
            ],
          },
          {
            nom: ["Pad", "Pad"],
            quoi: [
              "Deux réglages d'un seul geste : un de côté, un de haut en bas.",
              "Two controls in one gesture: one sideways, one up and down.",
            ],
            usage: [
              "Freq de côté et Res de haut en bas : le filtre au doigt.",
              "Freq sideways and Res up and down: the filter at your fingertip.",
            ],
          },
          {
            nom: ["Écran", "Display"],
            quoi: [
              "Le dessin vivant d'un module, comme sur sa carte. Il se tire aussi.",
              "A module's live picture, as on its card. You can drag it too.",
            ],
            usage: [
              "La table d'ondes ou le nuage de grains, en grand sur ta face.",
              "The wavetable or the grain cloud, big on your panel.",
            ],
          },
          {
            nom: ["Vumètre", "VU meter"],
            quoi: [
              "Le niveau de la sortie, ou de n'importe quel module.",
              "The level of the output, or of any module.",
            ],
            usage: [
              "En rond, il bat avec le kick.",
              "As a circle, it beats with the kick.",
            ],
          },
          {
            nom: ["Texte", "Text"],
            quoi: [
              "Un nom, un titre, un mot. Double-clic pour l'écrire.",
              "A name, a title, a word. Double-click to write it.",
            ],
            usage: [
              "Le nom de ta machine en grand.",
              "Your machine's name in big letters.",
            ],
          },
          {
            nom: ["Image", "Picture"],
            quoi: [
              "Une photo, un logo, une texture : PNG, JPG ou SVG.",
              "A photo, a logo, a texture: PNG, JPG or SVG.",
            ],
            usage: [
              "Lâche un fichier directement sur la face.",
              "Drop a file straight onto the panel.",
            ],
          },
          {
            nom: ["Forme", "Shape"],
            quoi: [
              "Un bloc, un cadre, un rond ou un trait.",
              "A block, a frame, a circle or a line.",
            ],
            usage: [
              "Derrière un groupe de potards, il les range ensemble.",
              "Behind a group of knobs, it holds them together.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Écho dub", "Dub echo"],
        [
          "Delay à 1/8 D, Feedback 60 %, un filtre sur le retour.",
          "Delay at 1/8 D, Feedback 60%, a filter on the return.",
        ],
      ],
      [
        ["Filtre qui suit le son", "Filter that follows"],
        [
          "In vers Follow, Follow sur Freq d’un filtre.",
          "In into Follow, Follow onto a filter Freq.",
        ],
      ],
    ],
  },
  reference: {
    debut: [
      [
        "Reference est déjà au bout du Main. Glisse-y des morceaux que tu aimes.",
        "Reference already sits at the end of Main. Drop tracks you love onto it.",
      ],
      [
        "Clique A pour ton mix, B pour la référence.",
        "Click A for your mix, B for the reference.",
      ],
      [
        "Laisse Match : comparer plus fort, c'est tricher.",
        "Keep Match on: comparing louder is cheating.",
      ],
      [
        "Lis l'écran Conseils, corrige, recompare.",
        "Read the Advice screen, fix, compare again.",
      ],
    ],
    groupes: [
      {
        titre: ["A contre B", "A against B"],
        reglages: [
          {
            nom: ["Le duel", "The duel"],
            quoi: [
              "À gauche ton mix, à droite la référence. Plus ils se ressemblent, plus ils se recouvrent : au milieu, le pourcentage. Chaque couronne est une partie du son, du grave dehors à l'aigu dedans.",
              "Your mix on the left, the reference on the right. The closer they sound, the more they overlap: the percentage is in the middle. Each ring is a part of the sound, from the lows outside to the highs inside.",
            ],
            usage: [
              "Le chiffre guide, il ne juge pas : 100 % serait une copie.",
              "The number is a guide, not a judge: 100% would be a copy.",
            ],
          },
          {
            nom: ["A, ton mix", "A, your mix"],
            quoi: [
              "Tu entends ton morceau. Tant que Match ne le touche pas, il sort au bit près. C'est là que la session s'ouvre.",
              "You hear your song. As long as Match leaves it alone, it comes out bit for bit. This is where the session opens.",
            ],
          },
          {
            nom: ["B, la référence", "B, the reference"],
            quoi: [
              "Tu entends le morceau choisi à la place de ton mix. Un clic sur A et tu reviens. L'export ne l'entend jamais.",
              "You hear the chosen track instead of your mix. Click A to come back. Export never hears it.",
            ],
            usage: [
              "Passe de l'un à l'autre toutes les quelques secondes : les différences sautent aux oreilles.",
              "Switch every few seconds: the differences jump out.",
            ],
          },
          {
            nom: ["Match", "Match"],
            quoi: [
              "Met les deux au même volume, pour ne pas préférer le plus fort.",
              "Puts both at the same volume, so the louder one does not win.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["", ""],
              },
              {
                nom: "Mix",
                quoi: ["", ""],
              },
              {
                nom: "Cible",
                nomEn: "Target",
                quoi: ["", ""],
              },
              {
                nom: "Réf",
                nomEn: "Ref",
                quoi: ["", ""],
              },
              {
                nom: "Égal",
                nomEn: "Even",
                quoi: ["", ""],
              },
            ],
          },
          {
            nom: ["Cible", "Target"],
            quoi: [
              "Le niveau où Match met les deux, en LUFS.",
              "The level where Match puts both, in LUFS.",
            ],
            usage: [
              "-14 pour les plateformes d'écoute, autour de -8 pour un club.",
              "-14 for streaming, around -8 for a club.",
            ],
          },
          {
            nom: ["Trim", "Trim"],
            quoi: [
              "Monte ou baisse la référence, en plus du réglage Match.",
              "Raises or lowers the reference, on top of Match.",
            ],
          },
          {
            nom: ["Reset", "Reset"],
            quoi: [
              "Reprend la mesure de ton mix à zéro.",
              "Starts measuring your mix again from zero.",
            ],
            usage: [
              "Après un gros changement dans ton mix.",
              "After a big change in your mix.",
            ],
          },
        ],
      },
      {
        titre: ["Les morceaux", "The tracks"],
        reglages: [
          {
            nom: ["Les références", "The references"],
            quoi: [
              "16 morceaux au plus, les mêmes dans tous tes projets. Le chiffre dit à quel point ton mix lui ressemble. Tire une ligne pour la ranger.",
              "16 tracks at most, the same in all your projects. The number says how close your mix is to it. Drag a line to move it.",
            ],
          },
          {
            nom: ["Morceau de référence", "Reference track"],
            quoi: [
              "Celui que B fait entendre. La liste est la même dans tous tes projets.",
              "The one B plays. The list is the same in all your projects.",
            ],
          },
          {
            nom: ["Ajouter des morceaux", "Add tracks"],
            quoi: [
              "WAV, AIFF, MP3, M4A ou FLAC. Tu peux aussi les glisser sur Reference, un dossier entier compris.",
              "WAV, AIFF, MP3, M4A or FLAC. You can also drag them onto Reference, a whole folder included.",
            ],
          },
          {
            nom: ["Le morceau de référence", "The reference track"],
            quoi: [
              "Un clic y va. Tire pour faire une boucle, double-clic pour l'enlever. Les chiffres sont les repères, la molette zoome.",
              "Click to go there. Drag to make a loop, double-click to remove it. The numbers are the markers, the wheel zooms.",
            ],
          },
          {
            nom: ["Boucle", "Loop"],
            quoi: [
              "Le passage le plus fort, quatre mesures d'ici, moitié, double, avancer, reculer, et caler la référence sur ton morceau.",
              "The loudest passage, four bars from here, half, double, forward, back, and lining the reference up with your song.",
            ],
          },
          {
            nom: ["Repères", "Markers"],
            quoi: [
              "Quatre endroits du morceau, chacun avec sa boucle. Clic droit sur la forme d'onde pour les poser.",
              "Four places in the track, each with its own loop. Right-click the waveform to set them.",
            ],
            usage: [
              "L'intro, le drop, le break et la fin : la même partie se compare à la même partie.",
              "Intro, drop, break and ending: compare the same part with the same part.",
            ],
          },
          {
            nom: ["Lecture", "Playback"],
            quoi: [
              "Où en est la référence quand tu passes sur B.",
              "Where the reference is when you switch to B.",
            ],
            choix: [
              {
                nom: "Libre",
                nomEn: "Free",
                quoi: ["", ""],
              },
              {
                nom: "Synchro",
                nomEn: "Sync",
                quoi: ["", ""],
              },
              {
                nom: "Repère",
                nomEn: "Marker",
                quoi: ["", ""],
              },
              {
                nom: "Manuel",
                nomEn: "Manual",
                quoi: ["", ""],
              },
            ],
          },
          {
            nom: ["Lecture de la référence", "Play the reference"],
            quoi: [
              "Lance ou arrête la référence, sans toucher à ta session.",
              "Starts or stops the reference without touching your session.",
            ],
          },
          {
            nom: ["Décalage", "Offset"],
            quoi: [
              "En Synchro, avance ou retarde la référence de quelques millisecondes.",
              "In Sync, moves the reference earlier or later by a few milliseconds.",
            ],
            usage: [
              "Quand les deux kicks ne tombent pas tout à fait ensemble.",
              "When the two kicks do not quite land together.",
            ],
          },
          {
            nom: ["Garder ce mix", "Keep this mix"],
            quoi: [
              "Enregistre ton mix tel qu'il joue maintenant et l'ajoute à la liste, calé sur le morceau.",
              "Records your mix as it plays now and adds it to the list, in time with the song.",
            ],
            usage: [
              "Garde la version d'hier, et compare celle d'aujourd'hui d'un clic.",
              "Keep yesterday's version and compare today's with one click.",
            ],
          },
        ],
      },
      {
        titre: ["L’écoute", "Listening"],
        reglages: [
          {
            nom: ["Écoute par bande", "Band listening"],
            quoi: [
              "N'écoute qu'une partie du spectre, pour ton mix comme pour la référence.",
              "Hear only one part of the spectrum, for your mix and the reference alike.",
            ],
            usage: [
              "Sub seul : le grave de ton morceau tient-il à côté ?",
              "Sub alone: does the low end of your song hold up next to it?",
            ],
            choix: [
              {
                nom: "Libre",
                nomEn: "Free",
                quoi: ["", ""],
              },
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: [
              "Le bas de la partie écoutée, quand Écoute est sur Libre.",
              "The bottom of the part you hear, when Listen is on Free.",
            ],
          },
          {
            nom: ["High", "High"],
            quoi: [
              "Le haut de la partie écoutée, quand Écoute est sur Libre.",
              "The top of the part you hear, when Listen is on Free.",
            ],
          },
          {
            nom: ["Coupure des bandes", "Band slope"],
            quoi: [
              "À quel point ce qui est autour de la partie écoutée est coupé net.",
              "How sharply what lies around the part you hear is cut.",
            ],
          },
          {
            nom: ["Sortie", "Output"],
            quoi: [
              "Comment les deux côtés sont entendus. Ton mix n'est pas changé à l'export.",
              "How the two sides are heard. Your export is not changed.",
            ],
            choix: [
              {
                nom: "Stéréo",
                nomEn: "Stereo",
                quoi: ["", ""],
              },
              {
                nom: "Mono",
                quoi: ["", ""],
              },
              {
                nom: "Gauche",
                nomEn: "Left",
                quoi: ["", ""],
              },
              {
                nom: "Droite",
                nomEn: "Right",
                quoi: ["", ""],
              },
              {
                nom: "Côtés",
                nomEn: "Sides",
                quoi: ["", ""],
              },
              {
                nom: "Inversé",
                nomEn: "Swapped",
                quoi: ["", ""],
              },
              {
                nom: "Différence",
                nomEn: "Difference",
                quoi: ["", ""],
              },
            ],
          },
          {
            nom: ["Boucle seule", "Loop only"],
            quoi: [
              "Les mesures ne tiennent compte que de la boucle, pas du morceau entier.",
              "The measurements only look at the loop, not at the whole track.",
            ],
            usage: [
              "Ton drop contre son drop : une intro calme ne fausse plus rien.",
              "Your drop against its drop: a quiet intro no longer skews anything.",
            ],
          },
        ],
      },
      {
        titre: ["Les écrans", "The screens"],
        reglages: [
          {
            nom: ["L'analyse", "The analysis"],
            quoi: [
              "Ton mix en bleu, la référence en couleurs chaudes. Clique dans le spectre pour n'écouter que cette partie, tire pour choisir la tienne, double-clic pour tout rendre.",
              "Your mix in blue, the reference in warm colors. Click in the spectrum to hear only that part, drag to pick your own, double-click to get everything back.",
            ],
            usage: [
              "Écart montre ce que ton mix a en trop ou en moins, et Conseils par où commencer.",
              "Gap shows what your mix has too much or too little of, and Advice where to start.",
            ],
          },
          {
            nom: ["Le deuxième écran", "The second screen"],
            quoi: [
              "Choisis ce qui se voit à côté du grand écran : une autre page, ou la liste de tes morceaux.",
              "Choose what sits beside the main screen: another page, or the list of your songs.",
            ],
            usage: [
              "Niveaux à côté du Spectre : le ton et le volume d'un seul coup d'œil.",
              "Levels beside Spectrum: tone and loudness at a glance.",
            ],
          },
          {
            nom: ["À côté", "Beside it"],
            quoi: [
              "Une autre page, vivante en même temps que la première. Son nom, en haut, la change.",
              "Another page, live at the same time as the first. Its name, at the top, changes it.",
            ],
          },
          {
            nom: ["Les six écrans", "The six screens"],
            quoi: [
              "Spectre, Écart, Stéréo, Dynamique, Niveaux et Conseils, tous en direct. Un clic ouvre l'écran en grand.",
              "Spectrum, Gap, Stereo, Dynamics, Levels and Advice, all live. Click to open one full size.",
            ],
          },
          {
            nom: ["Affichage", "Display"],
            quoi: [
              "Le dessin du spectre, sa vitesse, sa pente, son échelle, et ce qui reste à l'écran : les crêtes ou une photo du mix.",
              "How the spectrum is drawn, its speed, tilt and scale, and what stays on screen: the peaks or a picture of the mix.",
            ],
            usage: [
              "Prends une photo, change ton mix, et regarde ce qui a bougé.",
              "Take a picture, change your mix, and see what moved.",
            ],
          },
          {
            nom: ["Poser un EQ", "Add an EQ"],
            quoi: [
              "Pose un Filter EQ sur le Main, réglé pour rapprocher le ton de ton mix de celui de la référence. Jamais plus de 6 dB.",
              "Puts a Filter EQ on the Main, set to bring the tone of your mix closer to the reference. Never more than 6 dB.",
            ],
            usage: [
              "Coupe-le et rallume-le : s'il a raison, corrige plutôt la piste en cause.",
              "Switch it off and on: if it is right, fix the track behind it instead.",
            ],
          },
        ],
      },
      {
        titre: ["Le test à l’aveugle", "Blind test"],
        reglages: [
          {
            nom: ["Test à l'aveugle", "Blind test"],
            quoi: [
              "Huit manches : deux sons sans nom, au même volume. Trouve lequel est ton mix.",
              "Eight rounds: two sounds without a name, at the same volume. Find which one is your mix.",
            ],
            usage: [
              "Si tu te trompes une fois sur deux, ton mix tient à côté.",
              "If you are wrong half the time, your mix holds up.",
            ],
          },
          {
            nom: ["Le son 1", "Sound 1"],
            quoi: [
              "Fait entendre le premier des deux sons cachés.",
              "Plays the first of the two hidden sounds.",
            ],
          },
          {
            nom: ["Le son 2", "Sound 2"],
            quoi: [
              "Fait entendre le deuxième des deux sons cachés.",
              "Plays the second of the two hidden sounds.",
            ],
          },
          {
            nom: ["Ta réponse", "Your answer"],
            quoi: [
              "Dis lequel est ton mix, et la manche suivante commence.",
              "Say which one is your mix, and the next round starts.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Vérifier le grave", "Checking the low end"],
        [
          "Écoute Grave, passe A puis B.",
          "Listen to Low only, switch A then B.",
        ],
      ],
      [
        ["Drop contre drop", "Drop against drop"],
        [
          "Lecture Synchro, pose un repère sur son drop.",
          "Sync playback, put a cue on its drop.",
        ],
      ],
    ],
  },
  radar: {
    debut: [
      [
        "Branche un micro et place-le où tu écoutes.",
        "Plug in a microphone and put it where you listen.",
      ],
      [
        "Choisis son entrée, monte Level doucement.",
        "Pick its input, raise Level gently.",
      ],
      [
        "Lance Test quelques secondes et lis la note.",
        "Run the Test for a few seconds and read the score.",
      ],
      [
        "Déplace enceintes ou chaise, mesure encore, puis Correction.",
        "Move speakers or chair, measure again, then Correction.",
      ],
    ],
    groupes: [
      {
        titre: ["Mesurer", "Measuring"],
        reglages: [
          {
            nom: ["Choisir un micro", "Choose a mic"],
            quoi: [
              "Ouvre la page Audio des Préférences, où se choisit l'entrée.",
              "Opens the Audio page of Preferences, where the input is chosen.",
            ],
          },
          {
            nom: ["Entrée du micro", "Mic input"],
            quoi: [
              "Le numéro de l'entrée de ta carte son où est branché le micro. Il n'est jamais envoyé dans tes enceintes.",
              "The number of the input of your audio interface the mic is plugged into. It is never sent to your speakers.",
            ],
            usage: [
              "Un micro de mesure dit vrai. Celui de l'ordinateur donne juste une idée.",
              "A measurement mic tells the truth. The one in the computer only gives an idea.",
            ],
          },
          {
            nom: ["Niveau du micro", "Mic level"],
            quoi: [
              "Ce que le micro entend en ce moment.",
              "What the mic hears right now.",
            ],
          },
          {
            nom: ["Test", "Test"],
            quoi: [
              "Remplace la musique par un son de mesure, le temps de mesurer. Il s'éteint tout seul si tu fermes Radar, et ne part jamais dans un export.",
              "Replaces the music with a test sound while it measures. It stops by itself if you close Radar, and never goes into an export.",
            ],
            usage: [
              "Pose le micro à la place de ta tête, attends dix secondes.",
              "Put the mic where your head goes, wait ten seconds.",
            ],
          },
          {
            nom: ["Son de test", "Test sound"],
            quoi: [
              "Ce que tes enceintes jouent pendant le test.",
              "What your speakers play during the test.",
            ],
            choix: [
              {
                nom: "Bruit rose",
                nomEn: "Pink noise",
                quoi: ["", ""],
              },
              {
                nom: "Balayage",
                nomEn: "Sweep",
                quoi: ["", ""],
              },
            ],
          },
          {
            nom: ["Enceintes", "Speakers"],
            quoi: [
              "Les deux ensemble, ou une seule.",
              "Both together, or only one.",
            ],
            usage: [
              "Mesure la gauche, puis la droite : une différence dans le grave vient de la pièce.",
              "Measure the left, then the right: a difference in the low end comes from the room.",
            ],
          },
          {
            nom: ["Level", "Level"],
            quoi: [
              "Le volume du test. Commence bas.",
              "The volume of the test. Start low.",
            ],
            usage: [
              "Assez fort pour couvrir le bruit de la pièce, sans te faire mal aux oreilles.",
              "Loud enough to cover the noise of the room, without hurting your ears.",
            ],
          },
          {
            nom: ["Ce qui est mesuré", "What is measured"],
            quoi: [
              "Ce qui sort de Sonaa Studio, ou ce que le micro entend.",
              "What comes out of Sonaa Studio, or what the mic hears.",
            ],
          },
          {
            nom: ["Étalonner", "Calibrate"],
            quoi: [
              "Cale les dB du micro sur un vrai sonomètre : tourne jusqu'à lire le même chiffre. Avant ça, c'est une estimation.",
              "Sets the dB of the mic against a real sound meter: turn until you read the same number. Before that, it is an estimate.",
            ],
          },
          {
            nom: ["Reset", "Reset"],
            quoi: [
              "Reprend toutes les mesures à zéro.",
              "Starts all the measurements again from zero.",
            ],
            usage: [
              "Après avoir bougé le micro ou une enceinte.",
              "After moving the mic or a speaker.",
            ],
          },
        ],
      },
      {
        titre: ["Lire", "Reading"],
        reglages: [
          {
            nom: ["Le radar", "The radar"],
            quoi: [
              "Ta pièce d'un coup d'oeil : chaque rayon est une tranche du son, du grave à l'aigu. Il dépasse là où la pièce en rajoute, il rentre là où elle en mange. Au milieu, la note sur 100.",
              "Your room at a glance: each ray is a slice of the sound, from low to high. It sticks out where the room adds, it pulls in where the room eats. In the middle, the score out of 100.",
            ],
            usage: [
              "Correction allumée, il montre ce que tu entends vraiment.",
              "With Correct on, it shows what you really hear.",
            ],
          },
          {
            nom: ["L'écran", "The screen"],
            quoi: [
              "Pièce : ce que ta pièce fait au son. Échos : ce qui rebondit, et de combien de mètres. Bandes et Niveaux : ce qui sort ou ce que le micro entend. Conseils : par quoi commencer.",
              "Room: what your room does to the sound. Echoes: what bounces, and by how many metres. Bands and Levels: what goes out or what the mic hears. Advice: where to start.",
            ],
            usage: [
              "La courbe pâlit là où la mesure est peu sûre.",
              "The curve fades where the measurement is unsure.",
            ],
          },
          {
            nom: ["Les cinq écrans", "The five screens"],
            quoi: [
              "Pièce, Échos, Bandes, Niveaux et Conseils, tous en direct. Un clic ouvre l'écran en grand.",
              "Room, Echoes, Bands, Levels and Advice, all live. A click opens the screen large.",
            ],
          },
          {
            nom: ["But", "Target"],
            quoi: [
              "La forme que tu veux dans ta pièce. La note, les conseils et la correction la suivent.",
              "The shape you want in your room. The score, the advice and the correction follow it.",
            ],
            choix: [
              {
                nom: "Plat",
                nomEn: "Flat",
                quoi: ["", ""],
              },
              {
                nom: "Doux",
                nomEn: "Soft",
                quoi: ["", ""],
              },
              {
                nom: "Club",
                quoi: ["", ""],
              },
            ],
          },
          {
            nom: ["Lissage", "Smoothing"],
            quoi: [
              "En parts d'octave. Fin, on voit chaque détail ; large, on voit la tendance.",
              "In parts of an octave. Fine shows every detail; wide shows the trend.",
            ],
          },
          {
            nom: ["Vitesse", "Rate"],
            quoi: [
              "Combien de temps la mesure se souvient. Sans fin garde tout depuis le Reset.",
              "How long the measurement remembers. Endless keeps everything since Reset.",
            ],
            usage: [
              "Lente ou Sans fin quand la pièce est bruyante.",
              "Slow or endless when the room is noisy.",
            ],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Montre en plus si les fréquences arrivent en même temps. Une ligne calme est bon signe.",
              "Also shows whether the frequencies arrive together. A calm line is a good sign.",
            ],
          },
          {
            nom: ["Pente", "Slope"],
            quoi: [
              "Penche l'affichage pour qu'un mix équilibré paraisse droit, en dB par octave.",
              "Tilts the display so that a balanced mix looks straight, in dB per octave.",
            ],
          },
          {
            nom: ["Pondération", "Weighting"],
            quoi: [
              "A suit l'oreille à volume normal, C à fort volume, Z ne pèse rien.",
              "A follows the ear at normal volume, C at high volume, Z weighs nothing.",
            ],
            usage: [
              "A pour protéger tes oreilles, C pour surveiller le grave.",
              "A to protect your ears, C to watch the low end.",
            ],
          },
          {
            nom: ["But", "Target"],
            quoi: [
              "Le niveau à viser, tracé dans l'historique.",
              "The level to aim for, drawn in the history.",
            ],
            usage: [
              "-14 pour les plateformes d'écoute, autour de -8 pour un club.",
              "-14 for streaming, around -8 for a club.",
            ],
          },
        ],
      },
      {
        titre: ["Corriger", "Correcting"],
        reglages: [
          {
            nom: ["Places", "Places"],
            quoi: [
              "Garde la mesure de plusieurs endroits, six au plus. La correction se fait sur leur moyenne.",
              "Keeps the measurement of several places, six at most. The correction is made from their average.",
            ],
            usage: [
              "Ta place, puis une main à gauche, à droite et devant.",
              "Your seat, then a hand to the left, to the right and in front.",
            ],
          },
          {
            nom: ["Correction", "Correct"],
            quoi: [
              "Quelques filtres qui rapprochent ta pièce du but. Pour ton écoute seulement : jamais dans un export. La même dans tous tes projets.",
              "A few filters that bring your room closer to the target. For your listening only: never in an export. The same in all your projects.",
            ],
            usage: [
              "Coupe-la et rallume-la pour comparer. Éteins-la au casque.",
              "Turn it off and on to compare. Turn it off on headphones.",
            ],
          },
          {
            nom: ["Corriger ma pièce", "Correct my room"],
            quoi: [
              "Calcule la correction depuis la mesure et l'allume. Elle baisse les bosses et ne remplit presque pas les creux.",
              "Works out the correction from the measurement and turns it on. It lowers the bumps and hardly fills the dips.",
            ],
            usage: [
              "Un creux vient de deux sons qui s'annulent : le monter ne sert à rien.",
              "A dip comes from two sounds that cancel out: boosting it is useless.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Trouver la bonne place", "Finding the spot"],
        [
          "Mesure, bouge la chaise de 20 cm, garde la meilleure note.",
          "Measure, move the chair 20 cm, keep the best score.",
        ],
      ],
      [
        ["Correction sage", "Gentle correction"],
        [
          "Six places autour de ta tête, But Doux, puis Corriger.",
          "Six places around your head, Soft goal, then Correct.",
        ],
      ],
    ],
  },
  sampler: {
    debut: [
      [
        "Pose Sampler sur une piste MIDI, puis lâche un son dessus.",
        "Put Sampler on a MIDI track, then drop a sound on it.",
      ],
      [
        "Classic : au clavier. 1-Shot : un coup. Slice : une tranche par note. Map : plusieurs sons.",
        "Classic: on the keyboard. 1-Shot: one hit. Slice: one cut per note. Map: several sounds.",
      ],
      [
        "Tire les bords de l'onde pour garder le bon morceau.",
        "Drag the edges of the wave to keep the right part.",
      ],
      [
        "Bouton Clip : les tranches deviennent un clip MIDI sur ta piste.",
        "Clip button: the slices become a MIDI clip on your track.",
      ],
    ],
    groupes: [
      {
        titre: ["Modes et son", "Modes and sound"],
        reglages: [
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "Classic : le son se joue au clavier et peut boucler. 1-Shot : il part au complet à chaque frappe. Slice : il est coupé, une tranche par note à partir de C1. Map : plusieurs sons, chacun sur ses notes.",
              "Classic: the sound plays on the keyboard and can loop. 1-Shot: it plays whole on every hit. Slice: it is cut, one slice per note from C1. Map: several sounds, each on its own notes.",
            ],
            choix: [
              {
                nom: "Map",
                quoi: [
                  "plusieurs sons, chacun sur ses notes et ses forces.",
                  "several sounds, each on its own notes and velocities.",
                ],
              },
              {
                nom: "Classic",
                quoi: [
                  "il se joue au clavier et peut boucler.",
                  "it plays on the keyboard and can loop.",
                ],
              },
              {
                nom: "1-Shot",
                quoi: [
                  "il part au complet à chaque frappe.",
                  "it plays in full on every hit.",
                ],
              },
              {
                nom: "Slice",
                quoi: [
                  "il est coupé, une tranche par note dès C1.",
                  "it is cut up, one slice per note from C1.",
                ],
              },
            ],
          },
          {
            nom: ["Onde", "Waveform"],
            quoi: [
              "Le fichier et les sons du même dossier. Dépose un son sur la face pour le remplacer.",
              "The file and the sounds in the same folder. Drop a sound on the face to replace it.",
            ],
          },
          {
            nom: ["Ajouter des sons", "Add sounds"],
            quoi: [
              "Choisis un ou plusieurs fichiers : chacun prend la première note libre.",
              "Choose one or more files: each takes the first free note.",
            ],
          },
          {
            nom: ["Les pages", "The pages"],
            quoi: [
              "Une page à la fois : clique un mot pour ouvrir ses réglages. Le point s'allume quand la page change le son.",
              "One page at a time: click a word to open its settings. The dot lights up when the page changes the sound.",
            ],
          },
          {
            nom: ["Clip", "Clip"],
            quoi: [
              "Tire-le dans une case ou sur une piste : les notes qui rejouent ton son, tes tranches ou ta carte. Un simple clic le met sous la souris.",
              "Drag it to a slot or a track: the notes that replay your sound, your slices or your map. A plain click puts it under the mouse.",
            ],
          },
          {
            nom: ["Start", "Start"],
            quoi: [
              "Où la lecture commence dans le fichier. Saute un silence ou une attaque trop lente.",
              "Where playback starts in the file. Skip a silence or an attack that's too slow.",
            ],
          },
          {
            nom: ["End", "End"],
            quoi: [
              "Où la lecture s'arrête dans le fichier.",
              "Where playback stops in the file.",
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Le niveau du fichier, avant tout le reste.",
              "The level of the file, before everything else.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "Transpose le son, en demi-tons. Sans Warp, plus haut veut aussi dire plus court.",
              "Transposes the sound, in semitones. Without Warp, higher also means shorter.",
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
            nom: ["Reverse", "Reverse"],
            quoi: ["Joue le son à l'envers.", "Plays the sound backwards."],
          },
          {
            nom: ["Root", "Root"],
            quoi: [
              "La touche qui joue le son à sa hauteur d'origine. Mets-y la note du sample pour rester accordé.",
              "The key that plays the sound at its original pitch. Put the sample's note here to stay in tune.",
            ],
          },
          {
            nom: ["Voix", "Vocals"],
            quoi: [
              "Combien de notes sonnent en même temps. À 1, une note coupe l'autre et Glide se fait entendre.",
              "How many notes sound at once. At 1, one note cuts the other and Glide is heard.",
            ],
          },
          {
            nom: ["Glide", "Glide"],
            quoi: [
              "Le temps pour glisser d'une note à la suivante.",
              "The time to slide from one note to the next.",
            ],
          },
          {
            nom: ["Vélocité vers volume", "Velocity to volume"],
            quoi: [
              "Combien la force de la frappe change le volume.",
              "How much the strength of the hit changes the volume.",
            ],
          },
        ],
      },
      {
        titre: ["La boucle et le temps", "Loop and time"],
        reglages: [
          {
            nom: ["Boucle", "Loop"],
            quoi: [
              "Allumé : le passage choisi tourne tant que la touche est tenue. Idéal pour une nappe.",
              "On: the chosen passage loops while the key is held. Ideal for a pad.",
            ],
          },
          {
            nom: ["Sens de la boucle", "Loop direction"],
            quoi: [
              "Forward : elle recommence du début. Ping-Pong : elle va et revient, ce qui cache souvent le raccord.",
              "Forward: it starts over. Ping-Pong: it goes back and forth, which often hides the seam.",
            ],
            choix: [
              {
                nom: "Forward",
                quoi: [
                  "elle recommence du début.",
                  "it starts over from the beginning.",
                ],
              },
              {
                nom: "Ping-Pong",
                quoi: [
                  "elle va et revient, sans raccord.",
                  "it goes back and forth, no seam.",
                ],
              },
            ],
          },
          {
            nom: ["Début de boucle", "Loop start"],
            quoi: ["Où la boucle recommence.", "Where the loop starts over."],
          },
          {
            nom: ["Fin de boucle", "Loop end"],
            quoi: [
              "Où la boucle repart en arrière.",
              "Where the loop goes back.",
            ],
          },
          {
            nom: ["Fondu de boucle", "Loop fade"],
            quoi: [
              "Mélange la fin de la boucle avec son début. Monte-le si tu entends un clic à chaque tour.",
              "Blends the end of the loop with its start. Raise it if you hear a click on each pass.",
            ],
          },
          {
            nom: ["Fade In", "Fade In"],
            quoi: [
              "Adoucit le début. Quelques millisecondes enlèvent un clic.",
              "Softens the start. A few milliseconds remove a click.",
            ],
          },
          {
            nom: ["Fade Out", "Fade Out"],
            quoi: [
              "Adoucit la fin, ou le relâchement de la touche.",
              "Softens the end, or the release of the key.",
            ],
          },
          {
            nom: ["Warp", "Warp"],
            quoi: [
              "Allumé : le son suit le tempo de la Session, et la note change sa hauteur sans changer sa durée.",
              "On: the sound follows the Session tempo, and the note changes its pitch without changing its length.",
            ],
          },
          {
            nom: ["Type de Warp", "Warp type"],
            quoi: [
              "Complex garde le timbre d'un morceau ou d'une voix. Beats garde le claquant d'une batterie.",
              "Complex keeps the timbre of a song or a voice. Beats keeps the snap of drums.",
            ],
            choix: [
              {
                nom: "Complex",
                quoi: [
                  "garde le timbre : morceau, voix, nappe.",
                  "keeps the tone: track, voice, pad.",
                ],
              },
              {
                nom: "Beats",
                quoi: [
                  "garde le claquant : batterie, boucle.",
                  "keeps the snap: drums, loops.",
                ],
              },
            ],
          },
          {
            nom: ["BPM du son", "Sound BPM"],
            quoi: [
              "Le tempo d'origine du fichier. S'il est faux, le Warp tombe à côté.",
              "The file's original tempo. If it's wrong, Warp lands off the beat.",
            ],
          },
          {
            nom: ["Grain", "Grain"],
            quoi: [
              "La taille des morceaux de Beats. Courts pour une batterie, longs pour un son tenu.",
              "The size of the Beats pieces. Short for drums, long for a held sound.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "La vitesse de lecture, sans changer la note : 0,5 deux fois plus lent, 2 deux fois plus vite.",
              "Playback speed, without changing the note: 0.5 is half speed, 2 is double speed.",
            ],
          },
          {
            nom: ["Mode de frappe", "Trigger mode"],
            quoi: [
              "Trigger : la frappe va au bout. Gate : elle dure tant que la touche est tenue.",
              "Trigger: the hit plays to the end. Gate: it lasts while the key is held.",
            ],
          },
        ],
      },
      {
        titre: ["Les tranches (Slice)", "Slices"],
        reglages: [
          {
            nom: ["Façon de couper", "Slicing method"],
            quoi: [
              "Transients : à chaque attaque. Beats : à durée fixe. Regions : en parts égales. Manual : là où tu cliques.",
              "Transients: at every attack. Beats: at a fixed length. Regions: in equal parts. Manual: where you click.",
            ],
          },
          {
            nom: ["Durée des tranches", "Slice length"],
            quoi: [
              "La durée de chaque tranche, en temps musical.",
              "The length of each slice, in musical time.",
            ],
          },
          {
            nom: ["Sensibilité", "Sensitivity"],
            quoi: [
              "Plus haut, les petites attaques créent aussi une tranche.",
              "Higher, small attacks also make a slice.",
            ],
          },
          {
            nom: ["Nombre de tranches", "Number of slices"],
            quoi: [
              "En combien de parts égales le son est coupé.",
              "How many equal parts the sound is cut into.",
            ],
          },
          {
            nom: ["Lecture des tranches", "Slice playback"],
            quoi: [
              "Mono : une tranche coupe la précédente. Poly : elles se superposent. Thru : la lecture continue dans les tranches suivantes.",
              "Mono: a slice cuts the previous one. Poly: they overlap. Thru: playback continues into the next slices.",
            ],
            choix: [
              {
                nom: "Mono",
                quoi: [
                  "une tranche coupe la précédente.",
                  "a slice cuts the previous one.",
                ],
              },
              {
                nom: "Poly",
                quoi: ["elles se superposent.", "they overlap."],
              },
              {
                nom: "Thru",
                quoi: [
                  "la lecture continue dans les suivantes.",
                  "playback carries on into the next ones.",
                ],
              },
            ],
          },
          {
            nom: ["Hauteur de la tranche", "Slice pitch"],
            quoi: [
              "Transpose seulement la tranche choisie.",
              "Transposes only the chosen slice.",
            ],
          },
          {
            nom: ["Gain de la tranche", "Slice gain"],
            quoi: [
              "Le niveau de la tranche choisie seulement.",
              "The level of the chosen slice only.",
            ],
          },
          {
            nom: ["Pan de la tranche", "Slice pan"],
            quoi: [
              "Place la tranche choisie entre la gauche et la droite.",
              "Places the chosen slice between left and right.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: [
              "Joue la tranche choisie à l'envers.",
              "Plays the chosen slice backwards.",
            ],
          },
          {
            nom: ["Mute", "Mute"],
            quoi: [
              "La tranche choisie ne joue plus.",
              "The chosen slice no longer plays.",
            ],
          },
        ],
      },
      {
        titre: ["La carte (Map)", "The map"],
        reglages: [
          {
            nom: ["La carte", "The map"],
            quoi: [
              "Un son par plaque : de gauche à droite ses notes, de bas en haut la force de la frappe. Clique pour l'entendre, tire-la pour la changer de note, ses bords pour l'étendre, Alt pour la copier. Dépose plusieurs sons d'un coup.",
              "One plate per sound: left to right its notes, bottom to top the velocity. Click to hear it, drag it to another note, its edges to widen it, Alt to copy it. Drop several sounds at once.",
            ],
          },
          {
            nom: ["Layers", "Layers"],
            quoi: [
              "Ce qui se passe quand plusieurs sons sont sur la même note et la même force.",
              "What happens when several sounds share the same note and velocity.",
            ],
            choix: [
              {
                nom: "Layer",
                quoi: ["ils jouent tous ensemble.", "they all play together."],
              },
              {
                nom: "Round Robin",
                quoi: ["chacun son tour.", "each in turn."],
              },
              {
                nom: "Random",
                quoi: [
                  "un au hasard à chaque frappe.",
                  "a random one on each hit.",
                ],
              },
            ],
          },
          {
            nom: ["Root du son", "Root of the sound"],
            quoi: [
              "La note qui joue ce son à sa hauteur d'origine.",
              "The note that plays this sound at its original pitch.",
            ],
          },
          {
            nom: ["Hauteur du son", "Pitch of the sound"],
            quoi: [
              "Transpose seulement le son choisi dans la carte.",
              "Transposes only the sound chosen in the map.",
            ],
          },
          {
            nom: ["Gain du son", "Gain of the sound"],
            quoi: [
              "Le niveau du son choisi seulement.",
              "The level of the chosen sound only.",
            ],
          },
          {
            nom: ["Pan du son", "Pan of the sound"],
            quoi: [
              "Place le son choisi entre la gauche et la droite.",
              "Places the chosen sound between left and right.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: [
              "Joue le son choisi à l'envers.",
              "Plays the chosen sound backwards.",
            ],
          },
          {
            nom: ["Loop", "Loop"],
            quoi: [
              "Le son choisi tourne tant que la touche est tenue. Mets la carte sur Gate.",
              "The chosen sound loops while the key is held. Set the map to Gate.",
            ],
          },
          {
            nom: ["Mute", "Mute"],
            quoi: [
              "Le son choisi ne joue plus.",
              "The chosen sound no longer plays.",
            ],
          },
          {
            nom: ["Choke", "Choke"],
            quoi: [
              "Deux sons du même groupe se coupent l'un l'autre, comme un hat qu'on ferme.",
              "Two sounds of the same group cut each other, like a hat being closed.",
            ],
          },
        ],
      },
      {
        titre: ["La matière", "Grit"],
        reglages: [
          {
            nom: ["Punch", "Punch"],
            quoi: [
              "Fait ressortir l'attaque de chaque note et creuse ce qui suit.",
              "Brings out the attack of each note and hollows what follows.",
            ],
          },
          {
            nom: ["Punch Time", "Punch Time"],
            quoi: [
              "La durée du creux qui suit l'attaque.",
              "How long the dip after the attack lasts.",
            ],
          },
          {
            nom: ["8-Bit", "8-Bit"],
            quoi: [
              "De ton son intact, à zéro, au vieux sampler, à fond.",
              "From your untouched sound, at zero, to the old sampler, at full.",
            ],
          },
          {
            nom: ["8-Bit Rate", "8-Bit Rate"],
            quoi: [
              "La cadence du vieux sampler : plus bas, plus de grain.",
              "The rate of the old sampler: lower, more grain.",
            ],
          },
          {
            nom: ["FM", "FM"],
            quoi: [
              "Un oscillateur tord la lecture du son : du grondement au métal.",
              "An oscillator bends the playback: from rumble to metal.",
            ],
          },
          {
            nom: ["FM Freq", "FM Freq"],
            quoi: [
              "La note de l'oscillateur qui tord. Grave : ça gronde. Aigu : ça sonne métal.",
              "The note of the bending oscillator. Low: it growls. High: it sounds metallic.",
            ],
          },
          {
            nom: ["Ring", "Ring"],
            quoi: [
              "Multiplie le son par une note pure : cloches et robots.",
              "Multiplies the sound by a pure note: bells and robots.",
            ],
          },
          {
            nom: ["Ring Freq", "Ring Freq"],
            quoi: [
              "La note qui multiplie. Très grave : un tremblement. Plus haut : une cloche.",
              "The tone that multiplies. Very low: a tremble. Higher: a bell.",
            ],
          },
          {
            nom: ["Sub", "Sub"],
            quoi: [
              "Ajoute une onde grave sous le son, le temps de la note.",
              "Adds a low wave under the sound, for as long as the note.",
            ],
          },
          {
            nom: ["Sub Freq", "Sub Freq"],
            quoi: [
              "La note de l'onde grave. 50 Hz est entre un sol et un sol dièse.",
              "The note of the low wave. 50 Hz sits between G and G sharp.",
            ],
          },
          {
            nom: ["Noise", "Noise"],
            quoi: [
              "Ajoute un souffle qui suit le volume du son.",
              "Adds a hiss that follows the level of the sound.",
            ],
          },
          {
            nom: ["Noise Freq", "Noise Freq"],
            quoi: [
              "La couleur du souffle : sourd à gauche, clair à droite.",
              "The colour of the hiss: dull on the left, bright on the right.",
            ],
          },
        ],
      },
      {
        titre: ["Le filtre", "Filter"],
        reglages: [
          {
            nom: ["Filtre", "Filter"],
            quoi: [
              "Allume ou éteint le filtre.",
              "Turns the filter on or off.",
            ],
          },
          {
            nom: ["Courbe", "Curve"],
            quoi: [
              "Tire le point : de côté pour la fréquence, en hauteur pour la résonance.",
              "Drag the point: sideways for the frequency, up for the resonance.",
            ],
          },
          {
            nom: ["Type de filtre", "Filter type"],
            quoi: [
              "Ce qu'il garde : les graves, les aigus, ou le milieu.",
              "What it keeps: the lows, the highs, or the middle.",
            ],
          },
          {
            nom: ["Key", "Key"],
            quoi: [
              "Le filtre s'ouvre avec les notes aiguës.",
              "The filter opens with high notes.",
            ],
          },
          {
            nom: ["Vélocité vers filtre", "Velocity to filter"],
            quoi: [
              "Une frappe forte ouvre le filtre. En négatif, elle le ferme.",
              "A hard hit opens the filter. Negative, it closes it.",
            ],
          },
        ],
      },
      {
        titre: ["Les enveloppes", "Envelopes"],
        reglages: [
          {
            nom: ["Enveloppe du volume", "Volume envelope"],
            quoi: [
              "La forme du son dans le temps. Tire ses poignées.",
              "The shape of the sound over time. Drag its handles.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le temps pour monter au début de la note.",
              "The time to rise at the start of the note.",
            ],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Le temps pour redescendre jusqu'à Sustain.",
              "The time to come back down to Sustain.",
            ],
          },
          {
            nom: ["Sustain", "Sustain"],
            quoi: [
              "Le niveau gardé tant que la note tient.",
              "The level kept while the note holds.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps pour s'éteindre une fois la touche relâchée.",
              "The time to die away once the key is released.",
            ],
          },
          {
            nom: ["Amp", "Amp"],
            quoi: [
              "L'enveloppe du volume : comment chaque note arrive, tient et s'éteint.",
              "The volume envelope: how each note comes in, holds and dies away.",
            ],
          },
          {
            nom: ["Env 2", "Env 2"],
            quoi: [
              "L'enveloppe libre : elle bouge le filtre, la hauteur, et tout ce que la matrice lui donne.",
              "The free envelope: it moves the filter, the pitch, and everything the matrix gives it.",
            ],
          },
          {
            nom: ["Enveloppe libre", "Free envelope"],
            quoi: [
              "La deuxième enveloppe : elle bouge le filtre, la hauteur, et tout ce que la matrice lui donne. Tire ses points.",
              "The second envelope: it moves the filter, the pitch, and anything the matrix gives it. Drag its points.",
            ],
          },
          {
            nom: ["Env 2 Attack", "Env 2 Attack"],
            quoi: [
              "Le temps que met la deuxième enveloppe à monter.",
              "How long the second envelope takes to rise.",
            ],
          },
          {
            nom: ["Env 2 Decay", "Env 2 Decay"],
            quoi: [
              "Le temps que met la deuxième enveloppe à redescendre jusqu'à Sustain.",
              "How long the second envelope takes to come back down to Sustain.",
            ],
          },
          {
            nom: ["Env 2 Sustain", "Env 2 Sustain"],
            quoi: [
              "Le niveau que garde la deuxième enveloppe tant que la note tient.",
              "The level the second envelope keeps while the note holds.",
            ],
          },
          {
            nom: ["Env 2 Release", "Env 2 Release"],
            quoi: [
              "Le temps que met la deuxième enveloppe à finir, touche relâchée.",
              "How long the second envelope takes to finish, once the key is released.",
            ],
          },
          {
            nom: ["Enveloppe vers filtre", "Envelope to filter"],
            quoi: [
              "De combien l'enveloppe ouvre le filtre. En négatif, elle le ferme.",
              "How far the envelope opens the filter. Negative, it closes it.",
            ],
          },
          {
            nom: ["Enveloppe vers hauteur", "Envelope to pitch"],
            quoi: [
              "De combien l'enveloppe monte ou baisse la note. Un petit coup vers le haut donne de l'attaque.",
              "How far the envelope raises or lowers the note. A small jump up adds attack.",
            ],
          },
        ],
      },
      {
        titre: ["Les LFO", "LFOs"],
        reglages: [
          {
            nom: ["Courbe du LFO", "LFO curve"],
            quoi: [
              "Le mouvement qui se répète : il peut bouger le filtre, la hauteur, le volume et le pan.",
              "The movement that repeats: it can move the filter, the pitch, the volume and the pan.",
            ],
          },
          {
            nom: ["LFO 1", "LFO 1"],
            quoi: [
              "Le premier mouvement qui se répète, avec ses quatre doses : filtre, hauteur, volume et pan.",
              "The first repeating movement, with its four amounts: filter, pitch, volume and pan.",
            ],
          },
          {
            nom: ["LFO 2", "LFO 2"],
            quoi: [
              "Le deuxième mouvement. Choisis dans la page Matrice ce qu'il bouge.",
              "The second movement. Choose what it moves in the Matrix page.",
            ],
          },
          {
            nom: ["Forme du LFO 1", "LFO 1 shape"],
            quoi: [
              "Le dessin du mouvement : rond, en pente, carré ou au hasard.",
              "The drawing of the movement: round, sloped, square or random.",
            ],
          },
          {
            nom: ["Vitesse du LFO 1", "LFO 1 rate"],
            quoi: [
              "Combien de fois par seconde le mouvement se répète.",
              "How many times per second the movement repeats.",
            ],
          },
          {
            nom: ["Sync du LFO 1", "LFO 1 sync"],
            quoi: [
              "Allumé : le LFO suit le tempo de la Session. Éteint : il se règle en Hz.",
              "On: the LFO follows the Session tempo. Off: it's set in Hz.",
            ],
          },
          {
            nom: ["Division du LFO 1", "LFO 1 division"],
            quoi: [
              "La durée d'un tour, calée sur le tempo.",
              "The length of a turn, locked to the tempo.",
            ],
          },
          {
            nom: ["Retrig du LFO 1", "LFO 1 retrig"],
            quoi: [
              "Allumé : le LFO repart à chaque note. Éteint : il tourne librement.",
              "On: the LFO restarts on every note. Off: it runs freely.",
            ],
          },
          {
            nom: ["LFO vers filtre", "LFO to filter"],
            quoi: [
              "De combien le LFO ouvre et ferme le filtre.",
              "How far the LFO opens and closes the filter.",
            ],
          },
          {
            nom: ["LFO vers hauteur", "LFO to pitch"],
            quoi: [
              "De combien le LFO bouge la note. Un peu : un vibrato.",
              "How far the LFO moves the note. A little: a vibrato.",
            ],
          },
          {
            nom: ["LFO vers volume", "LFO to volume"],
            quoi: [
              "De combien le LFO creuse le volume. En carré et calé au tempo : un gate.",
              "How far the LFO dips the volume. Square and locked to the tempo: a gate.",
            ],
          },
          {
            nom: ["LFO vers pan", "LFO to pan"],
            quoi: [
              "De combien le son se promène de gauche à droite.",
              "How far the sound wanders from left to right.",
            ],
          },
          {
            nom: ["Courbe du LFO 2", "LFO 2 curve"],
            quoi: [
              "Un deuxième mouvement qui se répète. Choisis dans la matrice ce qu'il bouge.",
              "A second repeating movement. Choose what it moves in the matrix.",
            ],
          },
          {
            nom: ["Forme du LFO 2", "LFO 2 shape"],
            quoi: [
              "Le dessin du mouvement : rond, en pente, carré ou au hasard.",
              "The drawing of the movement: round, sloped, square or random.",
            ],
          },
          {
            nom: ["Vitesse du LFO 2", "LFO 2 rate"],
            quoi: [
              "Combien de fois par seconde le mouvement se répète.",
              "How many times per second the movement repeats.",
            ],
          },
          {
            nom: ["Sync du LFO 2", "LFO 2 sync"],
            quoi: [
              "Allumé : le LFO suit le tempo de la Session. Éteint : il se règle en Hz.",
              "On: the LFO follows the Session tempo. Off: it's set in Hz.",
            ],
          },
          {
            nom: ["Division du LFO 2", "LFO 2 division"],
            quoi: [
              "La durée d'un tour, calée sur le tempo.",
              "The length of a turn, locked to the tempo.",
            ],
          },
          {
            nom: ["Retrig du LFO 2", "LFO 2 retrig"],
            quoi: [
              "Allumé : le LFO repart à chaque note. Éteint : il tourne librement.",
              "On: the LFO restarts on every note. Off: it runs freely.",
            ],
          },
        ],
      },
      {
        titre: ["La matrice", "Matrix"],
        reglages: [
          {
            nom: ["Source", "Source"],
            quoi: [
              "Ce qui fait bouger le réglage d'à côté, note par note.",
              "What moves the setting beside it, note by note.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["la ligne ne fait rien.", "the line does nothing."],
              },
              {
                nom: "Velocity",
                quoi: ["la force de ta frappe.", "how hard you hit."],
              },
              {
                nom: "Key",
                quoi: [
                  "la note jouée : grave ou aiguë.",
                  "the note played: low or high.",
                ],
              },
              {
                nom: "Env 2",
                quoi: ["la deuxième enveloppe.", "the second envelope."],
              },
              {
                nom: "LFO 1",
                quoi: ["le premier LFO.", "the first LFO."],
              },
              {
                nom: "LFO 2",
                quoi: ["le deuxième LFO.", "the second LFO."],
              },
              {
                nom: "Random",
                quoi: [
                  "une valeur au hasard, une par note.",
                  "a random value, one per note.",
                ],
              },
              {
                nom: "Wheel",
                quoi: [
                  "la molette de ton clavier.",
                  "the wheel of your keyboard.",
                ],
              },
              {
                nom: "Pressure",
                quoi: [
                  "l'appui du doigt après la frappe.",
                  "the finger's pressure after the hit.",
                ],
              },
              {
                nom: "Slide",
                quoi: [
                  "le glissé du doigt sur ton contrôleur.",
                  "your finger sliding on the controller.",
                ],
              },
            ],
          },
          {
            nom: ["Cible", "Target"],
            quoi: [
              "Le réglage qui bouge. Chaque note bouge le sien.",
              "The setting that moves. Each note moves its own.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["la ligne ne fait rien.", "the line does nothing."],
              },
              {
                nom: "Pitch",
                quoi: ["la hauteur de la note.", "how high the note is."],
              },
              {
                nom: "Cutoff",
                quoi: [
                  "le filtre s'ouvre ou se ferme.",
                  "the filter opens or closes.",
                ],
              },
              {
                nom: "Res",
                quoi: [
                  "le filtre siffle plus ou moins.",
                  "the filter whistles more or less.",
                ],
              },
              {
                nom: "Volume",
                quoi: ["le volume de la note.", "the level of the note."],
              },
              {
                nom: "Pan",
                quoi: [
                  "sa place entre la gauche et la droite.",
                  "its place between left and right.",
                ],
              },
              {
                nom: "Start",
                quoi: [
                  "l'endroit du son où la note part.",
                  "where in the sound the note starts.",
                ],
              },
              {
                nom: "Time",
                quoi: [
                  "la vitesse de lecture, sans changer la note.",
                  "playback speed, without changing the note.",
                ],
              },
              {
                nom: "Punch",
                quoi: [
                  "l'attaque ressort plus ou moins.",
                  "the attack stands out more or less.",
                ],
              },
              {
                nom: "8-Bit",
                quoi: ["plus ou moins de grain.", "more or less grit."],
              },
              {
                nom: "FM",
                quoi: ["du grondement au métal.", "from rumble to metal."],
              },
              {
                nom: "Ring",
                quoi: ["des cloches et des robots.", "bells and robots."],
              },
              {
                nom: "Sub",
                quoi: ["une onde grave dessous.", "a low wave underneath."],
              },
              {
                nom: "Noise",
                quoi: [
                  "un souffle qui suit le coup.",
                  "a hiss that follows the hit.",
                ],
              },
            ],
          },
          {
            nom: ["Dose", "Amount"],
            quoi: [
              "De combien ça bouge, et dans quel sens. Au milieu : rien. Double-clic pour y revenir.",
              "How much it moves, and which way. In the middle: nothing. Double-click to go back there.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Drive, EQ, Comp", "Effects: Drive, EQ, Comp"],
        reglages: [
          {
            nom: ["Drive", "Drive"],
            quoi: [
              "La saturation : onze circuits, de la bande au bit crusher. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "Saturation: eleven circuits, from tape to bit crusher. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Circuit", "Circuit"],
            quoi: [
              "Ce qui sature : chacun son grain.",
              "What saturates: each has its own grit.",
            ],
            choix: [
              {
                nom: "Tape",
                quoi: ["une bande : rond et doux.", "tape: round and soft."],
              },
              {
                nom: "Triode",
                quoi: [
                  "une lampe : chaude, un peu de travers.",
                  "a tube: warm, slightly skewed.",
                ],
              },
              {
                nom: "Console",
                quoi: [
                  "une vieille table : à peine, mais plus dense.",
                  "an old desk: barely there, but denser.",
                ],
              },
              {
                nom: "Germanium",
                quoi: [
                  "un vieux transistor : rugueux et maigre.",
                  "an old transistor: rough and thin.",
                ],
              },
              {
                nom: "Screamer",
                quoi: [
                  "une pédale verte : les médiums devant.",
                  "a green pedal: mids up front.",
                ],
              },
              {
                nom: "Muff",
                quoi: [
                  "un mur épais qui tient.",
                  "a thick wall that sustains.",
                ],
              },
              {
                nom: "Fuzz",
                quoi: ["presque un carré, sauvage.", "almost a square, wild."],
              },
              {
                nom: "Clip",
                quoi: ["coupe net : dur et fort.", "cuts flat: hard and loud."],
              },
              {
                nom: "Fold",
                quoi: [
                  "replie l'onde : métallique.",
                  "folds the wave: metallic.",
                ],
              },
              {
                nom: "Rectify",
                quoi: [
                  "retourne le bas de l'onde : une octave de plus.",
                  "flips the bottom of the wave: an octave up.",
                ],
              },
              {
                nom: "Crush",
                quoi: [
                  "des marches dans l'onde : numérique.",
                  "steps in the wave: digital.",
                ],
              },
            ],
          },
          {
            nom: ["Force du Drive", "Drive amount"],
            quoi: [
              "Pousse le son dans le circuit. Le volume reste à peu près le même.",
              "Pushes the sound into the circuit. The level stays about the same.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "Plus sombre à gauche, plus clair à droite, après la saturation.",
              "Darker on the left, brighter on the right, after the saturation.",
            ],
          },
          {
            nom: ["Bias", "Bias"],
            quoi: [
              "Sature un côté de l'onde plus que l'autre : plus chaud, plus cassé.",
              "Saturates one side of the wave more than the other: warmer, more broken.",
            ],
          },
          {
            nom: ["EQ", "EQ"],
            quoi: [
              "Un égaliseur : une coupure grave et trois bandes. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "An equaliser: a low cut and three bands. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Low Cut", "Low Cut"],
            quoi: [
              "Enlève tout ce qui est plus grave.",
              "Removes everything lower.",
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: [
              "Monte ou baisse les graves, sous 120 Hz environ.",
              "Raises or lowers the lows, below about 120 Hz.",
            ],
          },
          {
            nom: ["Mid", "Mid"],
            quoi: [
              "Monte ou creuse les médiums, autour de Freq.",
              "Raises or dips the mids, around Freq.",
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: [
              "L'endroit que Mid monte ou creuse.",
              "The spot that Mid raises or dips.",
            ],
          },
          {
            nom: ["High", "High"],
            quoi: ["Monte ou baisse les aigus.", "Raises or lowers the highs."],
          },
          {
            nom: ["Comp", "Comp"],
            quoi: [
              "Resserre le son et le fait frapper. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "Tightens the sound and makes it hit. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Amount", "Amount"],
            quoi: [
              "De combien le son est serré. Le volume est rattrapé tout seul.",
              "How tight the sound gets. The level is made up by itself.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Long : l'attaque passe, le son claque. Court : tout est tenu.",
              "Long: the attack gets through, the sound snaps. Short: everything is held.",
            ],
          },
          {
            nom: ["Release", "Release"],
            quoi: [
              "Le temps pour relâcher. Cale-le à l'oreille sur le rythme.",
              "The time to let go. Set it by ear to the rhythm.",
            ],
          },
          {
            nom: ["Punch", "Punch"],
            quoi: [
              "Fait ressortir les attaques à droite, les adoucit à gauche.",
              "Brings out the attacks to the right, softens them to the left.",
            ],
          },
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son qui arrive et l'effet.",
              "The blend between the incoming sound and the effect.",
            ],
          },
        ],
      },
      {
        titre: [
          "Effets : Stutter, Chorus, Phaser",
          "Effects: Stutter, Chorus, Phaser",
        ],
        reglages: [
          {
            nom: ["Stutter", "Stutter"],
            quoi: [
              "Attrape un morceau et le répète sur la grille. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "Grabs a piece and repeats it on the grid. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Every", "Every"],
            quoi: [
              "Tous les combien le passage revient. Hold : sans arrêt.",
              "How often the passage comes back. Hold: all the time.",
            ],
          },
          {
            nom: ["Grid", "Grid"],
            quoi: [
              "La durée du morceau répété.",
              "The length of the repeated piece.",
            ],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "La durée du passage, en seizièmes du cycle : à 4, le dernier quart.",
              "The length of the passage, in sixteenths of the cycle: at 4, the last quarter.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "Chaque répétition monte ou descend un peu plus.",
              "Each repeat goes a little higher or lower.",
            ],
          },
          {
            nom: ["Chance", "Chance"],
            quoi: [
              "La chance que le passage arrive. Plus bas : une surprise de temps en temps.",
              "The odds that the passage happens. Lower: a surprise now and then.",
            ],
          },
          {
            nom: ["Chorus", "Chorus"],
            quoi: [
              "Des copies qui bougent : plus large, plus épais. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "Moving copies: wider and thicker. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Type de Chorus", "Chorus type"],
            quoi: [
              "La machine : combien de copies, et comment elles bougent.",
              "The machine: how many copies, and how they move.",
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
            nom: ["Vitesse du Chorus", "Chorus rate"],
            quoi: [
              "La vitesse du va-et-vient des copies.",
              "How fast the copies move back and forth.",
            ],
          },
          {
            nom: ["Force du Chorus", "Chorus amount"],
            quoi: [
              "De combien les copies bougent.",
              "How much the copies move.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: [
              "La place des copies entre les deux enceintes.",
              "The place of the copies between the speakers.",
            ],
          },
          {
            nom: ["Phaser", "Phaser"],
            quoi: [
              "Des creux qui voyagent dans le son. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "Notches travelling through the sound. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Type de Phaser", "Phaser type"],
            quoi: [
              "Phaser : quelques creux. Flanger : partout. Rise et Fall ne reviennent jamais.",
              "Phaser: a few notches. Flanger: everywhere. Rise and Fall never come back.",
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
            nom: ["Vitesse du Phaser", "Phaser rate"],
            quoi: [
              "La vitesse du voyage des creux.",
              "How fast the notches travel.",
            ],
          },
          {
            nom: ["Force du Phaser", "Phaser amount"],
            quoi: [
              "Jusqu'où les creux voyagent.",
              "How far the notches travel.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Renvoie l'effet dans lui-même : il se met à siffler.",
              "Feeds the effect back into itself: it starts to whistle.",
            ],
          },
        ],
      },
      {
        titre: ["Effets : Echo, Reverb", "Effects: Echo, Reverb"],
        reglages: [
          {
            nom: ["Echo", "Echo"],
            quoi: [
              "Des répétitions calées sur le tempo. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "Repeats locked to the tempo. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "L'écart entre deux échos, calé sur le tempo.",
              "The gap between two echoes, locked to the tempo.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Combien d'échos. Près de 100 %, ils ne s'arrêtent presque plus.",
              "How many echoes. Near 100 %, they hardly stop.",
            ],
          },
          {
            nom: ["Couleur de l’écho", "Echo tone"],
            quoi: [
              "La couleur des échos : sourds à gauche, maigres à droite.",
              "The colour of the echoes: dull on the left, thin on the right.",
            ],
          },
          {
            nom: ["Ping-Pong", "Ping-Pong"],
            quoi: [
              "À droite, les échos sautent d'un côté à l'autre. À gauche, ils restent au milieu.",
              "To the right, the echoes jump from side to side. To the left, they stay in the middle.",
            ],
          },
          {
            nom: ["Reverb", "Reverb"],
            quoi: [
              "Le lieu autour du son, de la petite pièce au ciel. Clique son point pour l'allumer. Tire la vignette pour changer l'ordre.",
              "The space around the sound, from a small room to the sky. Click its dot to turn it on. Drag the tile to change the order.",
            ],
          },
          {
            nom: ["Size", "Size"],
            quoi: [
              "La taille du lieu, de la petite pièce au hangar.",
              "The size of the space, from a small room to a hangar.",
            ],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Le temps que met la réverbe à s'éteindre.",
              "How long the reverb takes to die away.",
            ],
          },
          {
            nom: ["Couleur de la réverbe", "Reverb tone"],
            quoi: [
              "La clarté de la réverbe : sombre à gauche, brillante à droite.",
              "How bright the reverb is: dark on the left, shiny on the right.",
            ],
          },
          {
            nom: ["Shimmer", "Shimmer"],
            quoi: [
              "Ajoute à la réverbe des notes une octave plus haut, qui s'envolent.",
              "Adds notes one octave higher to the reverb, taking off.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Un break retourné", "A chopped break"],
        [
          "Mode Slice, coupe aux attaques, bouton Clip, puis change l’ordre des notes.",
          "Slice mode, cut on attacks, Clip button, then reorder the notes.",
        ],
      ],
      [
        ["Une nappe d’un seul son", "A pad from one sound"],
        [
          "Loop allumée, Loop fade, Attack lente, Reverb.",
          "Loop on, Loop fade, slow Attack, Reverb.",
        ],
      ],
    ],
  },
  "one-shot": {
    debut: [
      [
        "Pose One Shot et lâche un seul son dessus.",
        "Put One Shot down and drop a single sound on it.",
      ],
      [
        "Tire l'onde de côté pour régler Decay, ses bords pour Start et Length.",
        "Drag the wave sideways for Decay, its edges for Start and Length.",
      ],
      [
        "Choisis un effet et monte Amount : l'onde montre ce qu'on entend.",
        "Pick an effect and raise Amount: the wave shows what you hear.",
      ],
      [
        "Clique dans l'écran de l'effet pour écouter le coup.",
        "Click in the effect screen to hear the hit.",
      ],
    ],
    groupes: [
      {
        titre: ["Le son", "The sound"],
        reglages: [
          {
            nom: ["Le son", "The sound"],
            quoi: [
              "Le fichier, son dossier, et des traitements tout prêts. Dépose un son sur la face pour le remplacer.",
              "The file, its folder, and ready-made treatments. Drop a sound on the face to replace it.",
            ],
          },
          {
            nom: ["Start", "Start"],
            quoi: [
              "Où la lecture commence dans le fichier. Saute un silence ou une attaque trop lente.",
              "Where playback starts in the file. Skip a silence or an attack that's too slow.",
            ],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "Quelle part du fichier est jouée.",
              "How much of the file is played.",
            ],
          },
          {
            nom: ["Gain", "Gain"],
            quoi: [
              "Le niveau du fichier, avant tout le reste.",
              "The level of the file, before everything else.",
            ],
          },
          {
            nom: ["Hold", "Hold"],
            quoi: [
              "Le temps gardé à plein volume avant la descente.",
              "The time held at full volume before the fall.",
            ],
          },
          {
            nom: ["Transp", "Transp"],
            quoi: [
              "Transpose le son, en demi-tons. Plus haut, il est aussi plus court.",
              "Transposes the sound, in semitones. Higher, it's also shorter.",
            ],
          },
          {
            nom: ["Mode", "Mode"],
            quoi: [
              "Trigger : la frappe va au bout. Gate : elle dure tant que la touche est tenue, puis descend.",
              "Trigger: the hit plays to the end. Gate: it lasts while the key is held, then falls.",
            ],
          },
          {
            nom: ["Vélocité", "Velocity"],
            quoi: [
              "Combien la force de la frappe change le volume.",
              "How much the strength of the hit changes the volume.",
            ],
          },
          {
            nom: ["Key", "Key"],
            quoi: [
              "Allumé : la note jouée change la hauteur, C3 donne la hauteur du fichier. Éteint : toutes les notes font la même frappe.",
              "On: the note played changes the pitch, C3 gives the file's pitch. Off: every note plays the same hit.",
            ],
          },
        ],
      },
      {
        titre: ["Le filtre et la modulation", "Filter and modulation"],
        reglages: [
          {
            nom: ["Type de filtre", "Filter type"],
            quoi: [
              "Ce qu'il garde : les graves, les aigus, ou le milieu.",
              "What it keeps: the lows, the highs, or the middle.",
            ],
          },
          {
            nom: ["Filtre", "Filter"],
            quoi: [
              "Allume ou éteint le filtre.",
              "Turns the filter on or off.",
            ],
          },
          {
            nom: ["Source", "Source"],
            quoi: [
              "Ce qui bouge le réglage choisi : la vélocité, le slide ou le hasard.",
              "What moves the chosen setting: velocity, slide or chance.",
            ],
            choix: [
              {
                nom: "Velocity",
                quoi: ["la force de ta frappe.", "how hard you hit."],
              },
              {
                nom: "Slide",
                quoi: [
                  "le glissé du doigt sur ton contrôleur.",
                  "your finger sliding on the controller.",
                ],
              },
            ],
          },
          {
            nom: ["Cible", "Target"],
            quoi: [
              "Le réglage que la source fait bouger.",
              "The setting the source moves.",
            ],
            choix: [
              {
                nom: "Filter",
                quoi: [
                  "le filtre s'ouvre ou se ferme.",
                  "the filter opens or closes.",
                ],
              },
              {
                nom: "Res",
                quoi: [
                  "le filtre siffle plus ou moins.",
                  "the filter whistles more or less.",
                ],
              },
              {
                nom: "Attack",
                quoi: [
                  "le son arrive plus ou moins vite.",
                  "the sound comes in faster or slower.",
                ],
              },
              {
                nom: "Hold",
                quoi: [
                  "le corps du son, plus ou moins long.",
                  "the body of the sound, longer or shorter.",
                ],
              },
              {
                nom: "Decay",
                quoi: [
                  "le coup est court, ou long.",
                  "the hit is short, or long.",
                ],
              },
              {
                nom: "Pitch",
                quoi: [
                  "la hauteur, jamais tout à fait la même.",
                  "the pitch, never quite the same.",
                ],
              },
              {
                nom: "FX ?",
                quoi: [
                  "le réglage de l'effet choisi.",
                  "the setting of the chosen effect.",
                ],
              },
            ],
          },
          {
            nom: ["Force", "Strength"],
            quoi: [
              "De combien il bouge, et dans quel sens.",
              "How far it moves, and which way.",
            ],
          },
        ],
      },
      {
        titre: ["Les neuf effets", "The nine effects"],
        reglages: [
          {
            nom: ["Effet", "Effect"],
            quoi: [
              "Allume ou éteint l'effet choisi dessous.",
              "Turns the effect chosen below on or off.",
            ],
          },
          {
            nom: ["Type d'effet", "Effect type"],
            quoi: [
              "Neuf façons de transformer le son pendant qu'il est lu.",
              "Nine ways to transform the sound while it plays.",
            ],
            choix: [
              {
                nom: "Stretch",
                quoi: [
                  "étire le son sans changer sa note.",
                  "stretches the sound without changing its pitch.",
                ],
              },
              {
                nom: "Loop",
                quoi: [
                  "répète un tout petit morceau, un bégaiement.",
                  "repeats a tiny piece, a stutter.",
                ],
              },
              {
                nom: "Pitch Env",
                quoi: [
                  "la hauteur plonge au début, un coup de poing.",
                  "the pitch dives at the start, a punch.",
                ],
              },
              {
                nom: "Punch",
                quoi: [
                  "l'attaque ressort, la suite se creuse.",
                  "the attack stands out, what follows dips.",
                ],
              },
              {
                nom: "8-Bit",
                quoi: ["un vieux sampler, rugueux.", "an old sampler, rough."],
              },
              {
                nom: "FM",
                quoi: ["du grondement au métal.", "from rumble to metal."],
              },
              {
                nom: "Ring Mod",
                quoi: ["des cloches et des robots.", "bells and robots."],
              },
              {
                nom: "Sub Osc",
                quoi: ["une onde grave dessous.", "a low wave underneath."],
              },
              {
                nom: "Noise",
                quoi: [
                  "un souffle qui suit le coup.",
                  "a hiss that follows the hit.",
                ],
              },
            ],
          },
          {
            nom: ["Stretch", "Stretch"],
            quoi: [
              "Étire le son sans changer sa hauteur.",
              "Stretches the sound without changing its pitch.",
            ],
          },
          {
            nom: ["Grain", "Grain"],
            quoi: [
              "La taille des petits morceaux répétés. Courts : robotique. Longs : on les entend.",
              "The size of the small repeated pieces. Short: robotic. Long: you hear them.",
            ],
          },
          {
            nom: ["Loop", "Loop"],
            quoi: [
              "Combien on entend la petite boucle. À zéro, ton son est intact ; à fond, il ne reste qu'elle.",
              "How much of the small loop you hear. At zero your sound is untouched; at full only the loop is left.",
            ],
          },
          {
            nom: ["Loop Length", "Loop Length"],
            quoi: [
              "La longueur de la petite boucle. Longue : un bégaiement. Très courte : une note.",
              "The length of the small loop. Long: a stutter. Very short: a note.",
            ],
          },
          {
            nom: ["Offset", "Offset"],
            quoi: [
              "Où la petite boucle se place dans le son.",
              "Where the small loop sits in the sound.",
            ],
          },
          {
            nom: ["Pitch Env", "Pitch Env"],
            quoi: [
              "De combien la hauteur part plus haut, ou plus bas, avant de retomber.",
              "How much higher, or lower, the pitch starts before settling.",
            ],
          },
          {
            nom: ["Pitch Time", "Pitch Time"],
            quoi: [
              "Le temps pour revenir à la bonne hauteur.",
              "The time to come back to the right pitch.",
            ],
          },
          {
            nom: ["Punch", "Punch"],
            quoi: [
              "Fait ressortir l'attaque et creuse ce qui suit.",
              "Brings out the attack and dips what follows.",
            ],
          },
          {
            nom: ["Punch Time", "Punch Time"],
            quoi: [
              "La durée du creux qui suit l'attaque.",
              "How long the dip after the attack lasts.",
            ],
          },
          {
            nom: ["8-Bit", "8-Bit"],
            quoi: [
              "De ton son intact, à zéro, au vieux sampler, à fond.",
              "From your untouched sound, at zero, to the old sampler, at full.",
            ],
          },
          {
            nom: ["8-Bit Rate", "8-Bit Rate"],
            quoi: [
              "La cadence du vieux sampler : plus bas, plus de grain.",
              "The rate of the old sampler: lower, more grain.",
            ],
          },
          {
            nom: ["8-Bit Decay", "8-Bit Decay"],
            quoi: [
              "Les aigus s'éteignent au fil du son. Court : vite sourd. Long : il reste clair.",
              "The highs fade along the sound. Short: quickly dull. Long: it stays bright.",
            ],
          },
          {
            nom: ["FM", "FM"],
            quoi: [
              "Un oscillateur tord la lecture du son : du grondement au métal.",
              "An oscillator bends the playback: from rumble to metal.",
            ],
          },
          {
            nom: ["Ring Mod", "Ring Mod"],
            quoi: [
              "Multiplie le son par une note pure : cloches et robots.",
              "Multiplies the sound by a pure note: bells and robots.",
            ],
          },
          {
            nom: ["Sub", "Sub"],
            quoi: [
              "Ajoute une onde grave sous le son, idéale pour un kick trop mince. Elle dure le temps de Hold et Decay.",
              "Adds a low wave under the sound, ideal for a kick that's too thin. It lasts as long as Hold and Decay.",
            ],
          },
          {
            nom: ["Noise", "Noise"],
            quoi: [
              "Ajoute un souffle par-dessus le son. Il dure le temps de Hold et Decay.",
              "Adds a breath on top of the sound. It lasts as long as Hold and Decay.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Kick qui tape", "A punchy kick"],
        [
          "Effet Punch, Decay court, Sub au besoin.",
          "Punch effect, short Decay, Sub if needed.",
        ],
      ],
      [
        ["Stab lo-fi", "Lo-fi stab"],
        [
          "Effet 8-Bit, baisse la fréquence, filtre passe-bas.",
          "8-Bit effect, lower the rate, low-pass filter.",
        ],
      ],
    ],
  },
  cargo: {
    debut: [
      [
        "Pose Cargo sur une piste MIDI et choisis un kit.",
        "Put Cargo on a MIDI track and pick a kit.",
      ],
      [
        "64 pads, une note chacun à partir de C1.",
        "64 pads, one note each from C1 up.",
      ],
      [
        "Lâche un son ou un instrument sur un pad : il a sa sous-piste et ses effets.",
        "Drop a sound or an instrument on a pad: it gets its own lane and effects.",
      ],
      [
        "Agrandis Cargo pour voir la console des seize pads.",
        "Enlarge Cargo to see the mixer of the sixteen pads.",
      ],
    ],
    groupes: [
      {
        titre: ["Les pads", "The pads"],
        reglages: [
          {
            nom: ["Un pad", "A pad"],
            quoi: [
              "Un clic le joue et montre ses plugins à droite. Tire-le sur un autre pour échanger leurs places, avec Alt pour le copier. Dépose un son ou un plugin dessus. Clic droit : choke, note et le reste.",
              "Click to play it and show its plugins on the right. Drag it onto another to swap them, with Alt to copy. Drop a sound or a plugin on it. Right-click for choke, note and the rest.",
            ],
            usage: [
              "Sa note est celle du clip : C1 pour le premier, un demi-ton par pad.",
              "Its note is the clip's: C1 for the first, one semitone per pad.",
            ],
          },
          {
            nom: ["Pad vide", "Empty pad"],
            quoi: [
              "Dépose un son du navigateur ou du Finder, ou un plugin. Plusieurs sons d'un coup : un par pad, à la suite.",
              "Drop a sound from the browser or the Finder, or a plugin. Several sounds at once: one per pad, in order.",
            ],
          },
          {
            nom: ["Les 64 pads", "The 64 pads"],
            quoi: [
              "Cinq pages de seize pads, chacune part d'un C. Les points clairs ont un son, ils s'allument quand ils jouent. Clique pour voir une page.",
              "Five pages of sixteen pads, each starting on a C. Bright dots have a sound and light up when they play. Click to see a page.",
            ],
            usage: [
              "La première suffit pour une batterie. Ses quatre pads du haut reviennent en bas de la suivante.",
              "The first is enough for a drum kit. Its top four pads come back at the bottom of the next one.",
            ],
          },
          {
            nom: ["Le nom du pad", "The pad's name"],
            quoi: [
              "Double-clique pour l'écrire. Tu le retrouves dans la vue Clip, à la place des touches du clavier.",
              "Double-click to type it. It also shows in the Clip view, in place of the piano keys.",
            ],
          },
          {
            nom: ["Note", "Note"],
            quoi: [
              "La note que reçoivent les plugins de ce pad. C3 : le son à sa hauteur d'origine.",
              "The note this pad's plugins receive. C3: the sound at its original pitch.",
            ],
            usage: [
              "Une basse ou un stab sur un pad : choisis ici la note qu'il joue.",
              "A bass or a stab on a pad: choose here which note it plays.",
            ],
          },
          {
            nom: ["Choke", "Choke"],
            quoi: [
              "Deux pads du même groupe se coupent l'un l'autre, comme un hat qu'on ferme.",
              "Two pads in the same group cut each other off, like closing a hi-hat.",
            ],
            usage: [
              "Mets le hat ouvert et le hat fermé dans le même groupe.",
              "Put the open hat and the closed hat in the same group.",
            ],
            choix: [
              {
                nom: "Aucun",
                nomEn: "None",
                quoi: ["rien ne coupe ce pad.", "nothing cuts this pad."],
              },
              {
                nom: "1",
                quoi: [
                  "groupe 1 : dans nos kits, les hats.",
                  "group 1: the hats, in our kits.",
                ],
              },
              {
                nom: "2",
                quoi: ["groupe 2.", "group 2."],
              },
              {
                nom: "3",
                quoi: ["groupe 3.", "group 3."],
              },
              {
                nom: "4",
                quoi: ["groupe 4.", "group 4."],
              },
              {
                nom: "5",
                quoi: ["groupe 5.", "group 5."],
              },
              {
                nom: "6",
                quoi: ["groupe 6.", "group 6."],
              },
              {
                nom: "7",
                quoi: ["groupe 7.", "group 7."],
              },
              {
                nom: "8",
                quoi: ["groupe 8.", "group 8."],
              },
            ],
          },
          {
            nom: ["Couper ce pad", "Mute this pad"],
            quoi: [
              "Il se tait, les autres continuent.",
              "It goes quiet, the others keep playing.",
            ],
          },
          {
            nom: ["Solo de ce pad", "Solo this pad"],
            quoi: [
              "On n'entend plus que lui, et les autres pads en solo.",
              "You only hear this one, and any other soloed pads.",
            ],
          },
        ],
      },
      {
        titre: ["La console", "The mixer"],
        reglages: [
          {
            nom: ["Volume", "Volume"],
            quoi: [
              "Le volume de ce pad, après ses effets.",
              "This pad's volume, after its effects.",
            ],
            usage: [
              "Baisse les hats et le shaker avant de monter le kick.",
              "Turn the hats and shaker down before turning the kick up.",
            ],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "Place ce pad entre la gauche et la droite.",
              "Places this pad between left and right.",
            ],
            usage: [
              "Le kick et le snare au centre, les toms et les percussions de chaque côté.",
              "Kick and snare in the middle, toms and percussion on each side.",
            ],
          },
          {
            nom: ["Mute", "Mute"],
            quoi: [
              "Coupe ce pad. Les autres continuent.",
              "Mutes this pad. The others keep playing.",
            ],
          },
          {
            nom: ["Solo", "Solo"],
            quoi: [
              "On n'entend plus que ce pad, et les autres pads en solo.",
              "You only hear this pad, and any other soloed pads.",
            ],
          },
          {
            nom: ["La console", "The mixer"],
            quoi: [
              "Seize tranches, une par pad de la page : volume, pan, Mute, Solo, choke et note.",
              "Sixteen strips, one per pad on the page: volume, pan, Mute, Solo, choke and note.",
            ],
          },
        ],
      },
      {
        titre: ["Kits et macros", "Kits and macros"],
        reglages: [
          {
            nom: ["Kits", "Kits"],
            quoi: [
              "Les kits tout prêts, et les tiens.",
              "The ready-made kits, and yours.",
            ],
          },
          {
            nom: ["Changer de kit", "Change kit"],
            quoi: [
              "Ouvre la liste des kits dans le navigateur. Celui que tu choisis remplace tous les pads.",
              "Opens the list of kits in the browser. The one you choose replaces all the pads.",
            ],
          },
          {
            nom: ["Enregistrer le kit", "Save the kit"],
            quoi: [
              "Garde le kit entier dans ta Sonaa Library : chaque pad, ses plugins, son volume, et les macros.",
              "Keeps the whole kit in your Sonaa Library: each pad, its plugins, its volume, and the macros.",
            ],
          },
          {
            nom: ["Macros de Cargo", "Cargo's macros"],
            quoi: [
              "Montre ou cache ses macros : chacune peut piloter des réglages de plusieurs pads à la fois. Nos kits arrivent avec les leurs.",
              "Shows or hides its macros: each can drive settings on several pads at once. Our kits come with their own.",
            ],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Charleys qui se coupent", "Hats that choke"],
        [
          "Mets le charley ouvert et le fermé dans le même Choke.",
          "Put the open and closed hats in the same Choke.",
        ],
      ],
      [
        ["Sidechain sur le kick", "Sidechain on the kick"],
        [
          "Sur la basse, Duck écoute Cargo, son : le kick.",
          "On the bass, Duck listens to Cargo, sound: the kick.",
        ],
      ],
    ],
  },
  "drum-box": {
    debut: [
      [
        "Pose Drum Box et choisis un preset : le pattern joue avec Play.",
        "Put Drum Box down and pick a preset: the pattern plays with Play.",
      ],
      [
        "Les seize pistes sont les colonnes. Clique les pas en bas.",
        "The sixteen tracks are the columns. Click the steps below.",
      ],
      [
        "Les onglets en haut changent la page : Source, Synth, Shape, Filter...",
        "The tabs at the top change the page: Source, Synth, Shape, Filter...",
      ],
      [
        "Bouton Clip : le pattern devient un clip MIDI.",
        "Clip button: the pattern becomes a MIDI clip.",
      ],
    ],
    groupes: [
      {
        titre: ["Général", "General"],
        reglages: [
          {
            nom: ["Volume", "Volume"],
            quoi: [
              "Le volume de la boîte à rythmes.",
              "The drum machine's volume.",
            ],
          },
          {
            nom: ["Filter", "Filter"],
            quoi: [
              "Un filtre DJ sur tout : à gauche les aigus partent, à droite les graves.",
              "A DJ filter over everything: on the left the highs go, on the right the lows.",
            ],
          },
          {
            nom: ["Sidechain", "Sidechain"],
            quoi: [
              "Combien le kick creuse le reste.",
              "How much the kick dips the rest.",
            ],
          },
          {
            nom: ["Seq", "Seq"],
            quoi: [
              "Le séquenceur joue avec la lecture de Sonaa Studio. Éteint : seules les notes de tes clips jouent.",
              "The sequencer plays along with Sonaa Studio. Off: only the notes of your clips play.",
            ],
          },
          {
            nom: ["Swing", "Swing"],
            quoi: [
              "Retarde un pas sur deux. Le swing de Sonaa Studio agit déjà : le plus fort des deux gagne.",
              "Delays every other step. Sonaa Studio's swing already applies: the stronger of the two wins.",
            ],
          },
          {
            nom: ["Crossfader", "Crossfader"],
            quoi: [
              "Passe de la scène A à la scène B.",
              "Goes from scene A to scene B.",
            ],
            usage: [
              "Une scène sombre, une scène ouverte : la montée se joue d'un seul doigt.",
              "One dark scene, one open scene: play the build-up with one finger.",
            ],
          },
        ],
      },
      {
        titre: ["La source", "Source"],
        reglages: [
          {
            nom: ["Level", "Level"],
            quoi: ["Le volume de la piste.", "The volume of the track."],
          },
          {
            nom: ["Pan", "Pan"],
            quoi: [
              "La place de la piste entre gauche et droite.",
              "Where the track sits between left and right.",
            ],
          },
          {
            nom: ["Tune", "Tune"],
            quoi: [
              "La hauteur du son, en demi-tons.",
              "The pitch of the sound, in semitones.",
            ],
          },
          {
            nom: ["Fine", "Fine"],
            quoi: [
              "La hauteur, au centième près.",
              "The pitch, to the nearest cent.",
            ],
          },
          {
            nom: ["Start", "Start"],
            quoi: ["Le son démarre plus loin.", "The sound starts further in."],
          },
          {
            nom: ["Length", "Length"],
            quoi: [
              "La part du son qui est jouée.",
              "How much of the sound is played.",
            ],
          },
          {
            nom: ["Reverse", "Reverse"],
            quoi: ["Le son se joue à l'envers.", "The sound plays backwards."],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Le temps que met le son à s'éteindre. Full : jusqu'au bout.",
              "How long the sound takes to die away. Full: to the very end.",
            ],
          },
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "Le son monte doucement au lieu de claquer.",
              "The sound rises gently instead of snapping.",
            ],
          },
          {
            nom: ["Hold", "Hold"],
            quoi: [
              "Le temps à plein volume avant de descendre.",
              "Time at full volume before it falls.",
            ],
          },
        ],
      },
      {
        titre: ["La synthèse", "Synth"],
        reglages: [
          {
            nom: ["Blend", "Blend"],
            quoi: [
              "Le sample d'un côté, le synthé de l'autre. Au milieu, les deux à pleine force.",
              "The sample on one side, the synth on the other. In the middle, both at full strength.",
            ],
          },
          {
            nom: ["Split", "Split"],
            quoi: [
              "Le synthé garde le grave, le sample prend l'aigu : les deux ne se marchent plus dessus.",
              "The synth keeps the lows, the sample takes the highs: they stop fighting.",
            ],
            usage: [
              "Un sub du synthé sous un vrai kick.",
              "A synth sub under a real kick.",
            ],
          },
          {
            nom: ["Pitch", "Pitch"],
            quoi: [
              "La hauteur du synthé seul, en demi-tons. Le sample ne bouge pas.",
              "The pitch of the synth alone, in semitones. The sample stays put.",
            ],
          },
          {
            nom: ["Decay", "Decay"],
            quoi: [
              "Le temps que le synthé met à s'éteindre.",
              "How long the synth takes to die out.",
            ],
          },
          {
            nom: ["Réglage A", "Setting A"],
            quoi: [
              "Chaque machine a ses quatre réglages à elle, avec leur nom.",
              "Each machine has its own four settings, with their names.",
            ],
          },
          {
            nom: ["Réglage B", "Setting B"],
            quoi: [
              "Chaque machine a ses quatre réglages à elle, avec leur nom.",
              "Each machine has its own four settings, with their names.",
            ],
          },
          {
            nom: ["Réglage C", "Setting C"],
            quoi: [
              "Chaque machine a ses quatre réglages à elle, avec leur nom.",
              "Each machine has its own four settings, with their names.",
            ],
          },
          {
            nom: ["Réglage D", "Setting D"],
            quoi: [
              "Chaque machine a ses quatre réglages à elle, avec leur nom.",
              "Each machine has its own four settings, with their names.",
            ],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Retourne l'onde du synthé. Essaie quand le grave disparaît : les deux sons se retrouvent.",
              "Flips the synth's wave. Try it when the low end vanishes: the two sounds line up again.",
            ],
          },
        ],
      },
      {
        titre: ["La forme du coup", "Shape"],
        reglages: [
          {
            nom: ["Punch", "Punch"],
            quoi: [
              "Plus d'attaque, ou un coup plus doux.",
              "More attack, or a softer hit.",
            ],
          },
          {
            nom: ["Body", "Body"],
            quoi: [
              "Ce qui suit l'attaque : plus long et plein, ou sec.",
              "What follows the attack: long and full, or dry.",
            ],
          },
          {
            nom: ["Grit", "Grit"],
            quoi: [
              "La saturation du coup, avant le filtre.",
              "The hit's saturation, before the filter.",
            ],
          },
          {
            nom: ["Style", "Style"],
            quoi: [
              "De quelle façon Grit salit le son.",
              "How Grit dirties the sound.",
            ],
            choix: [
              {
                nom: "Tape",
                quoi: [
                  "rond, comme une bande poussée trop fort.",
                  "round, like tape pushed too hard.",
                ],
              },
              {
                nom: "Tube",
                quoi: [
                  "chaud, un côté plus que l'autre.",
                  "warm, one side more than the other.",
                ],
              },
              {
                nom: "Clip",
                quoi: ["coupé net, dur.", "cut flat, hard."],
              },
              {
                nom: "Fold",
                quoi: [
                  "l'onde se replie : du métal.",
                  "the wave folds back: metal.",
                ],
              },
              {
                nom: "Diode",
                quoi: [
                  "un petit circuit qui grince.",
                  "a small circuit that squeaks.",
                ],
              },
              {
                nom: "Rectify",
                quoi: [
                  "une octave de plus, comme une fuzz.",
                  "an extra octave, like a fuzz.",
                ],
              },
            ],
          },
          {
            nom: ["Bits", "Bits"],
            quoi: [
              "Moins de définition : le grain des vieux samplers.",
              "Less definition: the grain of old samplers.",
            ],
          },
          {
            nom: ["Rate", "Rate"],
            quoi: [
              "Une fréquence plus basse : l'aigu se casse en métal.",
              "A lower sample rate: the highs break into metal.",
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: ["Le grave de ce coup seul.", "The lows of this hit alone."],
          },
          {
            nom: ["High", "High"],
            quoi: ["L'aigu de ce coup seul.", "The highs of this hit alone."],
          },
        ],
      },
      {
        titre: ["Le filtre", "Filter"],
        reglages: [
          {
            nom: ["Filtre", "Filter"],
            quoi: [
              "LP garde les graves, HP les aigus, BP seulement le milieu.",
              "LP keeps the lows, HP the highs, BP only the middle.",
            ],
            choix: [
              {
                nom: "LP",
                quoi: [
                  "garde les graves, enlève les aigus.",
                  "keeps the lows, removes the highs.",
                ],
              },
              {
                nom: "HP",
                quoi: [
                  "garde les aigus, enlève les graves.",
                  "keeps the highs, removes the lows.",
                ],
              },
              {
                nom: "BP",
                quoi: [
                  "ne garde que ce qui est autour de la fréquence.",
                  "keeps only what's around the frequency.",
                ],
              },
            ],
          },
          {
            nom: ["Freq", "Freq"],
            quoi: [
              "La fréquence du filtre de la piste.",
              "The frequency of the track's filter.",
            ],
          },
          {
            nom: ["Reso", "Reso"],
            quoi: [
              "Fait siffler le filtre autour de sa fréquence.",
              "Makes the filter whistle around its frequency.",
            ],
          },
          {
            nom: ["Env", "Env"],
            quoi: [
              "Chaque coup ouvre le filtre, ou le ferme à gauche.",
              "Each hit opens the filter, or closes it to the left.",
            ],
          },
          {
            nom: ["Attack du filtre", "Filter attack"],
            quoi: [
              "Le temps que met le filtre à bouger.",
              "How long the filter takes to move.",
            ],
          },
          {
            nom: ["Decay du filtre", "Filter decay"],
            quoi: [
              "Le temps que met le filtre à revenir.",
              "How long the filter takes to come back.",
            ],
          },
          {
            nom: ["Slope", "Slope"],
            quoi: ["La pente du filtre.", "The filter's slope."],
            choix: [
              {
                nom: "12 dB",
                quoi: [
                  "douce, elle laisse passer un peu.",
                  "gentle, it lets a little through.",
                ],
              },
              {
                nom: "24 dB",
                quoi: ["raide, elle coupe net.", "steep, it cuts clean."],
              },
            ],
          },
        ],
      },
      {
        titre: ["Envois", "Sends"],
        reglages: [
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "À gauche plus sombre, à droite plus brillant.",
              "Darker to the left, brighter to the right.",
            ],
          },
          {
            nom: ["Dist", "Dist"],
            quoi: [
              "Combien la piste envoie dans Drive.",
              "How much the track sends to Drive.",
            ],
          },
          {
            nom: ["Chorus", "Chorus"],
            quoi: [
              "Combien la piste envoie dans Chorus.",
              "How much the track sends to Chorus.",
            ],
          },
          {
            nom: ["Delay", "Delay"],
            quoi: [
              "Combien la piste envoie dans Delay.",
              "How much the track sends to Delay.",
            ],
          },
          {
            nom: ["Reverb", "Reverb"],
            quoi: [
              "Combien la piste envoie dans Reverb.",
              "How much the track sends to Reverb.",
            ],
          },
          {
            nom: ["Hell", "Hell"],
            quoi: [
              "Combien la piste envoie dans Hell.",
              "How much the track sends to Hell.",
            ],
          },
        ],
      },
      {
        titre: ["Les deux LFO", "The two LFOs"],
        reglages: [
          {
            nom: ["LFO 1 vitesse", "LFO 1 rate"],
            quoi: [
              "La durée d'un tour, calée sur le tempo.",
              "The length of a turn, locked to the tempo.",
            ],
          },
          {
            nom: ["LFO 1 forme", "LFO 1 shape"],
            quoi: [
              "Le dessin que suit le mouvement.",
              "The shape the movement follows.",
            ],
            choix: [
              {
                nom: "Saw",
                quoi: [
                  "monte, puis retombe d'un coup.",
                  "rises, then drops at once.",
                ],
              },
              {
                nom: "Ramp",
                quoi: ["tombe, comme après un coup.", "falls, as after a hit."],
              },
              {
                nom: "Exp",
                quoi: [
                  "monte de plus en plus vite, puis retombe d'un coup.",
                  "climbs faster and faster, then drops at once.",
                ],
              },
            ],
          },
          {
            nom: ["LFO 1 cible", "LFO 1 target"],
            quoi: [
              "Le réglage de la piste que le LFO fait bouger.",
              "The track setting the LFO moves.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["il ne bouge rien.", "it moves nothing."],
              },
              {
                nom: "Pitch",
                quoi: [
                  "la hauteur : un laser, ou un kick qui plonge.",
                  "the pitch: a laser, or a kick that dives.",
                ],
              },
              {
                nom: "Freq",
                quoi: [
                  "le filtre s'ouvre et se ferme.",
                  "the filter opens and closes.",
                ],
              },
              {
                nom: "Reso",
                quoi: [
                  "le filtre siffle plus ou moins.",
                  "the filter whistles more or less.",
                ],
              },
              {
                nom: "Volume",
                quoi: [
                  "des coups fantômes, jamais au même niveau.",
                  "ghost hits, never at the same level.",
                ],
              },
              {
                nom: "Pan",
                quoi: [
                  "le son se promène de gauche à droite.",
                  "the sound wanders from left to right.",
                ],
              },
              {
                nom: "Dist",
                quoi: [
                  "la saturation va et vient.",
                  "the saturation comes and goes.",
                ],
              },
              {
                nom: "Delay",
                quoi: [
                  "un coup sur deux part dans l'écho.",
                  "every other hit goes into the echo.",
                ],
              },
              {
                nom: "Reverb",
                quoi: [
                  "la pièce s'ouvre par moments.",
                  "the room opens up now and then.",
                ],
              },
              {
                nom: "Tone",
                quoi: [
                  "plus sombre, puis plus clair.",
                  "darker, then brighter.",
                ],
              },
              {
                nom: "Decay",
                quoi: [
                  "le coup est court, puis long.",
                  "the hit is short, then long.",
                ],
              },
            ],
          },
          {
            nom: ["LFO 1 Depth", "LFO 1 Depth"],
            quoi: [
              "La force du LFO, dans un sens ou dans l'autre.",
              "How strong the LFO is, one way or the other.",
            ],
          },
          {
            nom: ["LFO 1 Phase", "LFO 1 Phase"],
            quoi: ["Où le tour commence.", "Where the cycle starts."],
          },
          {
            nom: ["LFO 1 mode", "LFO 1 mode"],
            quoi: [
              "Free tourne sans arrêt, Trig repart à chaque coup, Hold se fige, One fait un tour, Half un demi.",
              "Free never stops, Trig restarts on each hit, Hold freezes, One plays one cycle, Half plays half.",
            ],
            usage: [
              "Clic droit : choisir les coups qui le relancent.",
              "Right-click: choose the hits that restart it.",
            ],
            choix: [
              {
                nom: "Free",
                quoi: ["il tourne sans arrêt.", "it runs non-stop."],
              },
              {
                nom: "Trig",
                quoi: ["il repart à chaque coup.", "it restarts on every hit."],
              },
              {
                nom: "Hold",
                quoi: [
                  "chaque coup fige une valeur.",
                  "each hit freezes a value.",
                ],
              },
              {
                nom: "One",
                quoi: [
                  "un seul tour, comme une enveloppe.",
                  "a single cycle, like an envelope.",
                ],
              },
              {
                nom: "Half",
                quoi: [
                  "un demi-tour, puis il reste là.",
                  "half a cycle, then it stays there.",
                ],
              },
            ],
          },
          {
            nom: ["LFO 1 Fade", "LFO 1 Fade"],
            quoi: [
              "Le mouvement arrive peu à peu, ou s'éteint.",
              "The movement comes in gradually, or dies away.",
            ],
          },
          {
            nom: ["LFO 2 vitesse", "LFO 2 rate"],
            quoi: [
              "La durée d'un tour, calée sur le tempo.",
              "The length of a turn, locked to the tempo.",
            ],
          },
          {
            nom: ["LFO 2 forme", "LFO 2 shape"],
            quoi: [
              "Le dessin que suit le mouvement.",
              "The shape the movement follows.",
            ],
            choix: [
              {
                nom: "Saw",
                quoi: [
                  "monte, puis retombe d'un coup.",
                  "rises, then drops at once.",
                ],
              },
              {
                nom: "Ramp",
                quoi: ["tombe, comme après un coup.", "falls, as after a hit."],
              },
              {
                nom: "Exp",
                quoi: [
                  "monte de plus en plus vite, puis retombe d'un coup.",
                  "climbs faster and faster, then drops at once.",
                ],
              },
            ],
          },
          {
            nom: ["LFO 2 cible", "LFO 2 target"],
            quoi: [
              "Le réglage de la piste que le LFO fait bouger.",
              "The track setting the LFO moves.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["il ne bouge rien.", "it moves nothing."],
              },
              {
                nom: "Pitch",
                quoi: [
                  "la hauteur : un laser, ou un kick qui plonge.",
                  "the pitch: a laser, or a kick that dives.",
                ],
              },
              {
                nom: "Freq",
                quoi: [
                  "le filtre s'ouvre et se ferme.",
                  "the filter opens and closes.",
                ],
              },
              {
                nom: "Reso",
                quoi: [
                  "le filtre siffle plus ou moins.",
                  "the filter whistles more or less.",
                ],
              },
              {
                nom: "Volume",
                quoi: [
                  "des coups fantômes, jamais au même niveau.",
                  "ghost hits, never at the same level.",
                ],
              },
              {
                nom: "Pan",
                quoi: [
                  "le son se promène de gauche à droite.",
                  "the sound wanders from left to right.",
                ],
              },
              {
                nom: "Dist",
                quoi: [
                  "la saturation va et vient.",
                  "the saturation comes and goes.",
                ],
              },
              {
                nom: "Delay",
                quoi: [
                  "un coup sur deux part dans l'écho.",
                  "every other hit goes into the echo.",
                ],
              },
              {
                nom: "Reverb",
                quoi: [
                  "la pièce s'ouvre par moments.",
                  "the room opens up now and then.",
                ],
              },
              {
                nom: "Tone",
                quoi: [
                  "plus sombre, puis plus clair.",
                  "darker, then brighter.",
                ],
              },
              {
                nom: "Decay",
                quoi: [
                  "le coup est court, puis long.",
                  "the hit is short, then long.",
                ],
              },
            ],
          },
          {
            nom: ["LFO 2 Depth", "LFO 2 Depth"],
            quoi: [
              "La force du LFO, dans un sens ou dans l'autre.",
              "How strong the LFO is, one way or the other.",
            ],
          },
          {
            nom: ["LFO 2 Phase", "LFO 2 Phase"],
            quoi: ["Où le tour commence.", "Where the cycle starts."],
          },
          {
            nom: ["LFO 2 mode", "LFO 2 mode"],
            quoi: [
              "Free tourne sans arrêt, Trig repart à chaque coup, Hold se fige, One fait un tour, Half un demi.",
              "Free never stops, Trig restarts on each hit, Hold freezes, One plays one cycle, Half plays half.",
            ],
            usage: [
              "Clic droit : choisir les coups qui le relancent.",
              "Right-click: choose the hits that restart it.",
            ],
            choix: [
              {
                nom: "Free",
                quoi: ["il tourne sans arrêt.", "it runs non-stop."],
              },
              {
                nom: "Trig",
                quoi: ["il repart à chaque coup.", "it restarts on every hit."],
              },
              {
                nom: "Hold",
                quoi: [
                  "chaque coup fige une valeur.",
                  "each hit freezes a value.",
                ],
              },
              {
                nom: "One",
                quoi: [
                  "un seul tour, comme une enveloppe.",
                  "a single cycle, like an envelope.",
                ],
              },
              {
                nom: "Half",
                quoi: [
                  "un demi-tour, puis il reste là.",
                  "half a cycle, then it stays there.",
                ],
              },
            ],
          },
          {
            nom: ["LFO 2 Fade", "LFO 2 Fade"],
            quoi: [
              "Le mouvement arrive peu à peu, ou s'éteint.",
              "The movement comes in gradually, or dies away.",
            ],
          },
        ],
      },
      {
        titre: ["Drive et Crush", "Drive and Crush"],
        reglages: [
          {
            nom: ["Drive Amount", "Drive Amount"],
            quoi: [
              "La dose de saturation sur toute la machine.",
              "The amount of saturation on the whole machine.",
            ],
          },
          {
            nom: ["Style", "Style"],
            quoi: [
              "Le caractère de la saturation : bande, console, transfo ou lampes.",
              "The character of the saturation: tape, desk, transformer or tubes.",
            ],
            choix: [
              {
                nom: "MM",
                quoi: [
                  "le mélange maison, dense et rond.",
                  "the house blend, dense and round.",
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
                nom: "Desk",
                quoi: [
                  "une grosse console, à peine de grain.",
                  "a big console, barely any grain.",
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
                nom: "Tube",
                quoi: [
                  "lampe de préampli, ronde et chaude.",
                  "preamp tube, round and warm.",
                ],
              },
              {
                nom: "Pent",
                quoi: [
                  "lampe de puissance, plus franche.",
                  "power tube, more direct.",
                ],
              },
            ],
          },
          {
            nom: ["Punish", "Punish"],
            quoi: [
              "Pousse la saturation beaucoup plus loin.",
              "Pushes the saturation much further.",
            ],
          },
          {
            nom: ["Auto", "Auto"],
            quoi: [
              "Garde le même volume quand tu pousses.",
              "Keeps the same volume when you push.",
            ],
          },
          {
            nom: ["Output", "Output"],
            quoi: [
              "Le volume après la saturation.",
              "The volume after the saturation.",
            ],
          },
          {
            nom: ["Drive Mix", "Drive Mix"],
            quoi: [
              "À 0 % le son propre, à 100 % seulement le son saturé.",
              "At 0 % the clean sound, at 100 % only the saturated one.",
            ],
          },
          {
            nom: ["Low cut", "Low cut"],
            quoi: [
              "Enlève les basses avant la saturation : le kick reste net.",
              "Removes the lows before the saturation: the kick stays clean.",
            ],
          },
          {
            nom: ["Thump", "Thump"],
            quoi: [
              "Rend du poids au bas du spectre.",
              "Gives weight back to the low end.",
            ],
          },
          {
            nom: ["Tone", "Tone"],
            quoi: [
              "À gauche plus sombre, à droite plus brillant.",
              "Darker to the left, brighter to the right.",
            ],
          },
          {
            nom: ["High cut", "High cut"],
            quoi: [
              "Adoucit le haut après la saturation.",
              "Softens the top after the saturation.",
            ],
          },
          {
            nom: ["Steep", "Steep"],
            quoi: ["Une coupe des aigus plus raide.", "A steeper high cut."],
          },
          {
            nom: ["Crush Amount", "Crush Amount"],
            quoi: [
              "La dose de grain numérique.",
              "The amount of digital grit.",
            ],
          },
          {
            nom: ["Crush Rate", "Crush Rate"],
            quoi: [
              "Divise la cadence du son : plus rauque, plus vieux.",
              "Divides the sample rate: rougher, older.",
            ],
          },
        ],
      },
      {
        titre: ["Chorus, Delay, Reverb", "Chorus, Delay, Reverb"],
        reglages: [
          {
            nom: ["Chorus Amount", "Chorus Amount"],
            quoi: ["La dose de chorus.", "The amount of chorus."],
          },
          {
            nom: ["Chorus Rate", "Chorus Rate"],
            quoi: [
              "La vitesse à laquelle le chorus ondule.",
              "How fast the chorus sways.",
            ],
          },
          {
            nom: ["Depth", "Depth"],
            quoi: ["La profondeur de l'ondulation.", "How deep the sway goes."],
          },
          {
            nom: ["Delay Amount", "Delay Amount"],
            quoi: ["Le volume des échos.", "The volume of the echoes."],
          },
          {
            nom: ["Time", "Time"],
            quoi: [
              "Le temps entre deux échos, calé sur le tempo.",
              "The time between two echoes, locked to the tempo.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Combien de fois l'écho revient.",
              "How many times the echo comes back.",
            ],
          },
          {
            nom: ["Delay Tone", "Delay Tone"],
            quoi: [
              "Des échos plus sombres ou plus clairs.",
              "Darker or brighter echoes.",
            ],
          },
          {
            nom: ["Reverb Amount", "Reverb Amount"],
            quoi: ["Le volume de la réverbe.", "The volume of the reverb."],
          },
          {
            nom: ["Size", "Size"],
            quoi: ["La durée de la réverbe.", "The length of the reverb."],
          },
          {
            nom: ["Reverb Tone", "Reverb Tone"],
            quoi: [
              "La brillance de la réverbe.",
              "The brightness of the reverb.",
            ],
          },
          {
            nom: ["Pre delay", "Pre delay"],
            quoi: [
              "Le silence avant la réverbe : le coup reste devant.",
              "The silence before the reverb: the hit stays in front.",
            ],
          },
          {
            nom: ["Gate", "Gate"],
            quoi: [
              "Coupe la réverbe net après chaque coup, façon années 80.",
              "Cuts the reverb short after each hit, eighties style.",
            ],
          },
        ],
      },
      {
        titre: ["Hell (décalage de fréquence)", "Hell (frequency shifter)"],
        reglages: [
          {
            nom: ["Mix", "Mix"],
            quoi: [
              "Le mélange entre le son et l'enfer.",
              "The mix between the sound and hell.",
            ],
          },
          {
            nom: ["Range", "Range"],
            quoi: [
              "Jusqu'où Shift peut aller. Sync le cale sur le tempo.",
              "How far Shift can go. Sync locks it to the tempo.",
            ],
            choix: [
              {
                nom: "Fine",
                quoi: [
                  "de 0 à 200 Hz, pour la dérive et les battements.",
                  "0 to 200 Hz, for drift and beating.",
                ],
              },
              {
                nom: "Wide",
                quoi: [
                  "jusqu'à plusieurs kHz, pour tout casser.",
                  "up to several kHz, to break everything.",
                ],
              },
              {
                nom: "Sync",
                quoi: [
                  "le décalage bat sur le tempo.",
                  "the shift beats with the tempo.",
                ],
              },
            ],
          },
          {
            nom: ["Shift", "Shift"],
            quoi: [
              "Décale toutes les fréquences vers le haut ou le bas.",
              "Shifts every frequency up or down.",
            ],
            usage: [
              "Clic droit : jusqu'où il peut aller.",
              "Right-click: how far it can go.",
            ],
          },
          {
            nom: ["Phase", "Phase"],
            quoi: [
              "Le point de départ du décalage : change la couleur.",
              "Where the shift starts: changes the colour.",
            ],
          },
          {
            nom: ["Band", "Band"],
            quoi: [
              "Garde le décalage vers le haut, vers le bas, ou les deux.",
              "Keeps the upward shift, the downward one, or both.",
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
            nom: ["Time", "Time"],
            quoi: [
              "Le temps entre deux tours.",
              "The time between two rounds.",
            ],
            usage: [
              "Clic droit : calé sur le tempo, ou libre.",
              "Right-click: locked to the tempo, or free.",
            ],
          },
          {
            nom: ["Sync", "Sync"],
            quoi: [
              "Cale le temps des échos sur le tempo.",
              "Locks the echo time to the tempo.",
            ],
          },
          {
            nom: ["Feedback", "Feedback"],
            quoi: [
              "Combien de tours le son fait. Haut : une spirale sans fin.",
              "How many rounds the sound makes. High: an endless spiral.",
            ],
            usage: [
              "Clic droit : Cross, chaque écho change de côté.",
              "Right-click: Cross, each echo switches sides.",
            ],
          },
          {
            nom: ["Filter", "Filter"],
            quoi: [
              "Assombrit chaque tour un peu plus.",
              "Darkens each round a little more.",
            ],
          },
          {
            nom: ["Cross", "Cross"],
            quoi: ["Chaque écho change de côté.", "Each echo changes side."],
          },
          {
            nom: ["Smear", "Smear"],
            quoi: [
              "Étale chaque écho jusqu'à en faire un nuage.",
              "Spreads each echo until it becomes a cloud.",
            ],
          },
          {
            nom: ["LFO", "LFO"],
            quoi: [
              "Ce que le LFO de Hell fait bouger.",
              "What Hell's LFO moves.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: ["il ne bouge rien.", "it moves nothing."],
              },
              {
                nom: "Freq",
                quoi: [
                  "la hauteur du décalage, une sirène.",
                  "the amount of shift, a siren.",
                ],
              },
              {
                nom: "Phase",
                quoi: [
                  "la phase, un phaser qui tourne.",
                  "the phase, a turning phaser.",
                ],
              },
              {
                nom: "Delay",
                quoi: [
                  "le temps, la hauteur se tord.",
                  "the time, the pitch bends.",
                ],
              },
            ],
          },
          {
            nom: ["LFO rate", "LFO rate"],
            quoi: ["La vitesse du LFO de Hell.", "The speed of Hell's LFO."],
            usage: [
              "Clic droit : calé sur le tempo, ou en sens contraires à gauche et à droite.",
              "Right-click: locked to the tempo, or opposite ways left and right.",
            ],
          },
          {
            nom: ["LFO sync", "LFO sync"],
            quoi: ["Cale ce LFO sur le tempo.", "Locks this LFO to the tempo."],
          },
          {
            nom: ["LFO amt", "LFO amt"],
            quoi: ["La force du LFO de Hell.", "The strength of Hell's LFO."],
          },
          {
            nom: ["Stereo", "Stereo"],
            quoi: [
              "Le LFO bouge en sens contraires à gauche et à droite.",
              "The LFO moves in opposite ways left and right.",
            ],
          },
        ],
      },
      {
        titre: ["Compresseur", "Compressor"],
        reglages: [
          {
            nom: ["Comp Amount", "Comp Amount"],
            quoi: [
              "La dose de compression sur toute la machine.",
              "The amount of compression on the whole machine.",
            ],
          },
          {
            nom: ["Thresh", "Thresh"],
            quoi: [
              "Le volume à partir duquel il serre.",
              "The level from which it squeezes.",
            ],
          },
          {
            nom: ["Ratio", "Ratio"],
            quoi: [
              "Combien il serre au-dessus du seuil.",
              "How hard it squeezes above the threshold.",
            ],
            usage: [
              "Clic droit : Knee, une entrée douce ou franche.",
              "Right-click: Knee, a soft or hard entry.",
            ],
          },
          {
            nom: ["Knee", "Knee"],
            quoi: [
              "Une entrée douce ou franche dans la compression.",
              "A gentle or a firm entry into compression.",
            ],
          },
          {
            nom: ["Comp Attack", "Comp Attack"],
            quoi: [
              "Le temps avant de serrer. Lent : les coups claquent.",
              "The time before it squeezes. Slow: the hits snap.",
            ],
          },
          {
            nom: ["Comp Release", "Comp Release"],
            quoi: [
              "Le temps pour lâcher. Auto s'adapte au son.",
              "The time to let go. Auto adapts to the sound.",
            ],
          },
          {
            nom: ["Makeup", "Makeup"],
            quoi: [
              "Remonte le volume après. Auto le fait tout seul.",
              "Brings the volume back up. Auto does it by itself.",
            ],
          },
          {
            nom: ["SC filter", "SC filter"],
            quoi: [
              "Le compresseur n'écoute plus les basses : le kick ne le déclenche plus seul.",
              "The compressor stops listening to the lows: the kick no longer triggers it alone.",
            ],
            choix: [
              {
                nom: "Off",
                quoi: [
                  "il écoute tout, le kick aussi.",
                  "it hears everything, the kick too.",
                ],
              },
              {
                nom: "60 Hz",
                quoi: [
                  "il ignore le fond du kick.",
                  "it ignores the bottom of the kick.",
                ],
              },
              {
                nom: "120 Hz",
                quoi: [
                  "il n'entend presque plus le kick.",
                  "it hardly hears the kick any more.",
                ],
              },
            ],
          },
        ],
      },
      {
        titre: ["Sur toute la batterie", "On the whole kit"],
        reglages: [
          {
            nom: ["Attack", "Attack"],
            quoi: [
              "L'attaque de toute la batterie : devant, ou adoucie.",
              "The attack of the whole kit: up front, or softened.",
            ],
          },
          {
            nom: ["Body", "Body"],
            quoi: [
              "Ce qui suit chaque coup : la pièce remonte, ou tout devient sec.",
              "What follows each hit: the room comes up, or everything turns dry.",
            ],
          },
          {
            nom: ["Clip", "Clip"],
            quoi: [
              "Un plafond doux sur toute la batterie : plus fort sans dépasser.",
              "A soft ceiling on the whole kit: louder without going over.",
            ],
          },
          {
            nom: ["Low", "Low"],
            quoi: [
              "Le grave de toute la batterie.",
              "The lows of the whole kit.",
            ],
          },
          {
            nom: ["Mid", "Mid"],
            quoi: [
              "Le milieu : creusé, le kick et les hats respirent ; monté, tout avance.",
              "The mids: scooped, the kick and hats breathe; boosted, everything steps forward.",
            ],
          },
          {
            nom: ["Mid freq", "Mid freq"],
            quoi: ["Où Mid agit.", "Where Mid works."],
          },
          {
            nom: ["High", "High"],
            quoi: [
              "L'aigu de toute la batterie.",
              "The highs of the whole kit.",
            ],
          },
          {
            nom: ["Mono bass", "Mono bass"],
            quoi: [
              "Sous cette fréquence, tout est au milieu : le grave tient en club.",
              "Below this frequency everything is centred: the low end holds in a club.",
            ],
          },
          {
            nom: ["Width", "Width"],
            quoi: ["De mono à très large.", "From mono to very wide."],
          },
        ],
      },
    ],
    recettes: [
      [
        ["Kick et basse", "Kick and bass"],
        [
          "Sidechain à 40 %, Mono bass allumé.",
          "Sidechain at 40%, Mono bass on.",
        ],
      ],
      [
        ["Rendre un pattern vivant", "Bring a pattern alive"],
        [
          "Swing 12 %, Vary sur les charleys, un LFO lent sur Decay.",
          "Swing 12%, Vary on the hats, a slow LFO on Decay.",
        ],
      ],
    ],
  },
};
