/* THE TUTORIALS of the samplers (Mika, 2 January 2027: « slice etc. tutoriel
 * comment faire »). Every gesture was read in the app's code. */

//ms comment : One tutorial: its title, its numbered steps and maybe a picture of the app
export interface Tuto {
  //ms comment : Title, in French then in English
  readonly titre: readonly [string, string];
  //ms comment : Name and width of the picture in images/, without language
  readonly image?: readonly [string, number];
  //ms comment : The steps, in French then in English
  readonly pas: readonly (readonly [string, string])[];
}

//ms comment : The tutorials of each plugin
export const TUTOS: Readonly<Record<string, readonly Tuto[]>> = {
  sampler: [
    {
      titre: ["Découper une boucle (Slice)", "Chop a loop (Slice)"],
      image: ["tuto-slice", 880],
      pas: [
        [
          "Glisse une boucle sur une piste MIDI vide : un Sampler s'y pose avec elle.",
          "Drag a loop onto an empty MIDI track: a Sampler lands there with it.",
        ],
        [
          "Clique le mode Slice : une tranche par note, à partir de C1.",
          "Click the Slice mode: one slice per note, from C1 up.",
        ],
        [
          "Choisis la coupe : Transients (aux attaques), Beats (sur la grille), Regions (parts égales) ou Manual.",
          "Pick how it cuts: Transients (on the hits), Beats (on the grid), Regions (equal parts) or Manual.",
        ],
        [
          "Avec Transients, Sens règle combien d'attaques sont prises.",
          "With Transients, Sens sets how many hits are picked up.",
        ],
        [
          "Double-clic dans l'onde : une coupe de plus. Double-clic sur une coupe : elle part. Tire-la pour la déplacer.",
          "Double-click the wave: one more cut. Double-click a cut: it goes. Drag it to move it.",
        ],
        [
          "Clique une tranche pour l'entendre, puis règle sur la page Tranche : Pitch, Gain, Pan, Reverse, Mute.",
          "Click a slice to hear it, then set it on the Slice page: Pitch, Gain, Pan, Reverse, Mute.",
        ],
        [
          "Bouton Clip : clique-le puis clique une case, ou tire-le dessus. La boucle devient des notes que tu peux déplacer.",
          "Clip button: click it then click a slot, or drag it there. The loop becomes notes you can move around.",
        ],
      ],
    },
    {
      titre: ["Tenir un son en boucle", "Loop a sound to hold it"],
      image: ["tuto-boucle", 880],
      pas: [
        [
          "Reste en mode Classic et allume Loop.",
          "Stay in Classic mode and switch Loop on.",
        ],
        [
          "Tire les deux bouts de la barre jaune pour choisir le passage, son milieu pour le déplacer.",
          "Drag both ends of the yellow bar to pick the part, its middle to move it.",
        ],
        [
          "Snap pose les bords sans clic. Page Lecture, Fade adoucit le raccord.",
          "Snap places the edges without clicks. On the Playback page, Fade smooths the seam.",
        ],
        [
          "Joue au clavier : Root dit quelle note donne la hauteur du fichier.",
          "Play the keys: Root says which note gives the file's own pitch.",
        ],
      ],
    },
    {
      titre: [
        "Ranger ton kit sur les notes (Map)",
        "Lay your kit on the notes (Map)",
      ],
      image: ["tuto-map", 880],
      pas: [
        [
          "Clique Map, puis lâche plusieurs sons d'un coup : un par note.",
          "Click Map, then drop several sounds at once: one per note.",
        ],
        [
          "Tire une colonne pour changer de note, ses côtés pour en couvrir plusieurs, son haut et son bas pour la force de frappe.",
          "Drag a column to change note, its sides to cover several, its top and bottom for velocity.",
        ],
        [
          "Double-clic dans le vide : ajoute un son là.",
          "Double-click an empty spot: adds a sound there.",
        ],
        [
          "Page Zone : Root, Pitch, Gain, Pan, Reverse, Loop. Choke coupe un son quand un autre du même groupe part.",
          "Zone page: Root, Pitch, Gain, Pan, Reverse, Loop. Choke cuts a sound when another of its group starts.",
        ],
      ],
    },
    {
      titre: ["Façonner la note (Enveloppes)", "Shape the note (Envelopes)"],
      image: ["tuto-enveloppes", 880],
      pas: [
        [
          "Page Enveloppes : Amp règle le volume de la note. Tire les points de la courbe.",
          "Envelopes page: Amp sets the volume of the note. Drag the points of the curve.",
        ],
        [
          "Attack lent : le son monte. Release long : il traîne après la touche.",
          "Slow Attack: the sound swells. Long Release: it rings after the key.",
        ],
        [
          "Env 2 fait bouger le filtre ou la hauteur : allume le filtre et monte son dosage.",
          "Env 2 moves the filter or the pitch: switch the filter on and raise its amount.",
        ],
      ],
    },
    {
      titre: ["Ajouter des effets", "Add effects"],
      image: ["tuto-effets", 880],
      pas: [
        [
          "Page Effets : clique une vignette pour la choisir, son petit rond l'allume.",
          "Effects page: click a tile to pick it, its little circle switches it on.",
        ],
        ["Règle ses potards dessous.", "Set its knobs below."],
        [
          "Tire une vignette à gauche ou à droite : l'ordre des effets change.",
          "Drag a tile left or right: the order of effects changes.",
        ],
      ],
    },
  ],
  "one-shot": [
    {
      titre: ["Préparer un coup net", "Make a clean hit"],
      pas: [
        [
          "Pose One Shot et lâche un son dessus.",
          "Add One Shot and drop a sound on it.",
        ],
        [
          "Tire les bords de l'onde : Start et Length gardent le bon morceau.",
          "Drag the edges of the wave: Start and Length keep the right part.",
        ],
        [
          "Tire l'onde de côté : Decay raccourcit ou allonge la queue.",
          "Drag the wave sideways: Decay shortens or lengthens the tail.",
        ],
        [
          "Molette ou pincement : zoom. Double-clic : tout revoir.",
          "Scroll or pinch: zoom. Double-click: see it all again.",
        ],
      ],
    },
    {
      titre: ["Le transformer avec un effet", "Transform it with an effect"],
      pas: [
        [
          "Choisis un effet avec la liste FX ou ses flèches.",
          "Pick an effect with the FX list or its arrows.",
        ],
        [
          "Clique dans son écran : le point suit la souris et règle deux choses d'un coup. Lâche pour écouter.",
          "Click in its screen: the dot follows the mouse and sets two things at once. Let go to listen.",
        ],
        [
          "Amount dose l'effet : à zéro le son reste intact.",
          "Amount doses the effect: at zero the sound is untouched.",
        ],
      ],
    },
    {
      titre: ["Jouer plus fort ouvre le son", "Play harder, open the sound"],
      pas: [
        ["Allume Filter et baisse Freq.", "Switch Filter on and lower Freq."],
        [
          "En bas à droite, choisis Velocity vers Filter, puis monte Mod.",
          "Bottom right, choose Velocity to Filter, then raise Mod.",
        ],
        [
          "Les notes fortes sonnent plus claires que les douces.",
          "Hard notes now sound brighter than soft ones.",
        ],
      ],
    },
    {
      titre: ["En faire une mélodie", "Make it a melody"],
      pas: [
        [
          "Allume Key, en haut à droite : chaque note change la hauteur.",
          "Switch Key on, top right: each note changes the pitch.",
        ],
        [
          "C3 donne la hauteur du fichier. Transp et Detune accordent le reste.",
          "C3 plays the file's own pitch. Transp and Detune tune the rest.",
        ],
      ],
    },
  ],
  cargo: [
    {
      titre: ["Monter ton kit", "Build your kit"],
      pas: [
        [
          "Choisis un kit, ou pars d'un Cargo vide.",
          "Pick a kit, or start from an empty Cargo.",
        ],
        [
          "Lâche un son ou un instrument sur un pad.",
          "Drop a sound or an instrument on a pad.",
        ],
        [
          "Clic sur un pad : il sonne, et ses plugins se montrent.",
          "Click a pad: it plays, and its plugins show.",
        ],
        [
          "Clic droit sur un pad : Renommer, Note, Copier vers, Vider.",
          "Right-click a pad: Rename, Note, Copy to, Empty.",
        ],
      ],
    },
    {
      titre: [
        "Le charley fermé coupe l'ouvert",
        "Closed hat cuts the open one",
      ],
      pas: [
        [
          "Clic droit sur le charley ouvert, Choke, 1.",
          "Right-click the open hat, Choke, 1.",
        ],
        [
          "Même chose sur le fermé, groupe 1.",
          "Same on the closed hat, group 1.",
        ],
        [
          "Quand l'un part, l'autre se tait.",
          "When one starts, the other stops.",
        ],
      ],
    },
    {
      titre: ["Un effet sur un seul pad", "An effect on one pad only"],
      pas: [
        ["Glisse un effet sur le pad voulu.", "Drag an effect onto the pad."],
        ["Il ne touche que ce son-là.", "It only touches that sound."],
        [
          "Déplie Cargo sur sa piste : chaque pad a sa sous-piste avec volume, pan et envois.",
          "Unfold Cargo on its track: each pad has its own sub-track with level, pan and sends.",
        ],
      ],
    },
    {
      titre: ["Écrire le rythme", "Write the beat"],
      pas: [
        [
          "Double-clic sur une case vide de la piste : un clip MIDI.",
          "Double-click an empty slot of the track: a MIDI clip.",
        ],
        [
          "Dans le clip, les noms des pads remplacent les touches du piano.",
          "In the clip, pad names replace the piano keys.",
        ],
        [
          "Clique pour poser les coups. Fold ne garde que les pads qui ont un son.",
          "Click to place hits. Fold keeps only the pads that have a sound.",
        ],
      ],
    },
  ],
  "drum-box": [
    {
      titre: ["Faire un beat", "Make a beat"],
      pas: [
        [
          "Choisis un preset, ou Clear pour partir de zéro.",
          "Pick a preset, or Clear to start from nothing.",
        ],
        [
          "Clique le nom d'une piste (BD, SD...), puis clique ses seize pas.",
          "Click a track name (BD, SD...), then click its sixteen steps.",
        ],
        [
          "Appuie sur Play. M coupe une piste, S la joue seule.",
          "Press Play. M mutes a track, S solos it.",
        ],
        [
          "Rec : ce que tu joues sur les pads ou au clavier s'écrit dans les pas.",
          "Rec: what you play on the pads or keys is written into the steps.",
        ],
      ],
    },
    {
      titre: ["Marier un sample et un synthé", "Marry a sample and a synth"],
      image: ["tuto-synth", 1230],
      pas: [
        [
          "Ouvre la page Synth et clique une machine : Deep, Punch, Clap...",
          "Open the Synth page and click a machine: Deep, Punch, Clap...",
        ],
        [
          "Blend dose le sample contre la machine.",
          "Blend sets the sample against the machine.",
        ],
        [
          "Split donne le grave à la machine et l'aigu au sample.",
          "Split gives the lows to the machine and the highs to the sample.",
        ],
        ["Off revient au sample seul.", "Off goes back to the sample alone."],
      ],
    },
    {
      titre: [
        "Changer un réglage pas par pas",
        "Change a setting step by step",
      ],
      pas: [
        [
          "Tourne un réglage : la ligne sous les pas prend son nom.",
          "Turn a setting: the row under the steps takes its name.",
        ],
        [
          "Tire dans cette ligne, sous un pas : ce pas a sa propre valeur.",
          "Drag in that row, under a step: that step gets its own value.",
        ],
        [
          "Double-clic : il reprend celle de la piste.",
          "Double-click: it takes the track's value back.",
        ],
      ],
    },
    {
      titre: ["Enchaîner des patterns", "Chain patterns"],
      image: ["tuto-patterns", 1230],
      pas: [
        [
          "Passe en mode Patterns : seize patterns par banque.",
          "Switch to Patterns mode: sixteen patterns per bank.",
        ],
        [
          "Un clic : il part à la fin du tour. Double-clic : tout de suite.",
          "One click: it starts at the end of the loop. Double-click: right away.",
        ],
        [
          "Tire un pattern sur un autre pour le copier, puis change sa copie.",
          "Drag a pattern onto another to copy it, then change the copy.",
        ],
        [
          "Menu Suite : ajoute les patterns dans l'ordre, ils se suivent et recommencent.",
          "Chain menu: add patterns in order, they follow each other and start over.",
        ],
      ],
    },
    {
      titre: ["Le poser dans la Session", "Put it in the Session"],
      pas: [
        [
          "Clique Clip, puis une case de la piste.",
          "Click Clip, then a slot of the track.",
        ],
        [
          "Le pattern devient des notes et Seq s'éteint : le clip a pris la suite.",
          "The pattern becomes notes and Seq switches off: the clip took over.",
        ],
      ],
    },
  ],
};
