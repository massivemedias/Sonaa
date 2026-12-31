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
              "50 to 70 % for a dark disco sound, beyond that it takes all the room.",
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
};
