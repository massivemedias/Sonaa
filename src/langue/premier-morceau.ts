/* LES MOTS DE LA PAGE « TA PREMIERE TRACK ». Voir docs/adr/ADR-158-premier-morceau.md.
 * Les noms des boutons, des menus et des clips sont ceux que le logiciel
 * affiche, dans chaque langue : ils se changent la-bas d'abord. */

//ms comment : One step of the page
export interface EtapeDuMorceau {
  //ms comment : Name of its picture, in public/studio/premier/
  readonly image: string;
  //ms comment : What to do, in a few words
  readonly nom: string;
  //ms comment : How to do it
  readonly texte: string;
  //ms comment : What the picture shows
  readonly alt: string;
}

//ms comment : Texts of the page that leads to a first track
export interface TextePremierMorceau {
  //ms comment : Name in the menus
  readonly menu: string;
  //ms comment : Link to the film, on the main page
  readonly demo: string;
  //ms comment : Title of the page
  readonly titre: string;
  //ms comment : Title in the browser tab
  readonly titreSeo: string;
  //ms comment : Sentence under the title
  readonly chapeau: string;
  //ms comment : What the film shows, for people who cannot see it and for search engines
  readonly film: string;
  //ms comment : The steps, in order
  readonly etapes: readonly EtapeDuMorceau[];
  //ms comment : What comes next: title, then a question and its answer each time
  readonly suiteTitre: string;
  readonly suite: readonly { readonly q: string; readonly r: string }[];
}

//ms comment : The French texts
export const PREMIER_MORCEAU_FR: TextePremierMorceau = {
  menu: 'Ta première track',
  demo: 'La démo, du premier clip à l’export',
  titre: 'Ta première track',
  titreSeo: 'Ta première track dans Sonaa Studio, étape par étape · SONAA',
  chapeau: 'Dix gestes, de la fenêtre vide au fichier fini, mastering compris. Aucune note à écrire.',
  film: 'La démo de Sonaa Studio\u00a0: une première track, du premier clip au mastering et à l’export.',
  etapes: [
    { image: 'chercher', nom: 'Trouve un style', texte: 'À gauche, ouvre Clips. En haut, tape un style\u00a0: indie dance, par exemple. Il y en a 257.', alt: 'La liste des clips du style Indie Dance, à gauche de la fenêtre' },
    { image: 'ecouter', nom: 'Écoute', texte: 'Un clic sur un clip le fait entendre. Ici, Raw Concrete, une batterie.', alt: 'Le clip Raw Concrete choisi dans la liste' },
    { image: 'glisser', nom: 'Glisse-la sur une piste', texte: 'Attrape Raw Concrete et lâche-la sur la première piste. Son instrument arrive avec elle, déjà réglé.', alt: 'Le clip Raw Concrete tiré de la liste vers la première piste' },
    { image: 'lancer', nom: 'Lance-la', texte: 'Clique sur le triangle du clip. Il tourne en boucle.', alt: 'Le clip Raw Concrete qui joue, et ses pads en bas' },
    { image: 'cinq', nom: 'Ajoute la basse, une boucle, une sirène', texte: 'Load Bearing, la basse, sur la piste 2. Locked Groove, une boucle qui hypnotise, sur la piste 3. Lâche Empty Car Park et Far Alarm à droite des pistes\u00a0: chacun arrive avec la sienne. Lance-les, un par un\u00a0: chaque clip attend la mesure suivante pour entrer, tu tombes toujours juste.', alt: 'Cinq clips qui jouent ensemble : batterie, basse, boucle, nappe et sirène' },
    { image: 'tourner', nom: 'Change le son', texte: 'Clique sur le nom de la piste 2\u00a0: en bas, les potards de la basse. Tourne Filter vers le bas, elle s’assombrit. Vers le haut, elle s’ouvre.', alt: 'Le potard Filter de la basse en train de tourner' },
    { image: 'mastering', nom: 'Fais le mastering', texte: 'À gauche, ouvre Effets, tape zenith et glisse-le sur Main, tout à droite. Choisis le style Indie Dance, clique au milieu du rond, laisse jouer cinq secondes, clique encore, puis Appliquer. Il te dit ce qu’il a fait, en mots. Tu le veux plus sombre\u00a0? Un clic sur Rapport le range, puis tourne Tone vers le bas.', alt: 'Zenith sur le Main, avec son rapport de mastering' },
    { image: 'dupliquer', nom: 'Fais une intro', texte: 'À droite, un clic droit sur la ligne 1, puis Dupliquer. Sur la ligne 1, clique sur la batterie et efface-la avec la touche Suppr\u00a0: la ligne 1 est ton intro, la ligne 2 ton moment fort.', alt: 'Le menu de la ligne 1, sur Dupliquer' },
    { image: 'track', nom: 'Monte ta track', texte: 'Un clic droit sur chaque ligne, puis «\u00a0Ajouter à la fin de Track\u00a0». Ouvre Track, en haut à droite, et appuie sur le bouton Track au-dessus des pistes\u00a0: c’est lui qui joue maintenant. Tout choisir, puis Dupliquer, dans le menu Édition, double ta track.', alt: 'La track posée dans la vue Track, avec ses cinq pistes' },
    { image: 'exporter', nom: 'Exporte', texte: 'Menu Fichier, «\u00a0Exporter...\u00a0», puis Exporter. Tu as un vrai fichier WAV, à envoyer à qui tu veux. Au même endroit, sonaa.ca le publie sur ta page.', alt: 'La fenêtre Exporter' },
  ],
  suiteTitre: 'Et après',
  suite: [
    { q: 'Changer les notes', r: 'Clique sur un clip, puis sur Clip, en bas à droite\u00a0: ses notes s’ouvrent. Tire-les, efface-les, ajoutes-en d’un double-clic.' },
    { q: 'Changer d’instrument', r: 'Les flèches à côté du nom d’un son passent au suivant. Le clip garde ses notes.' },
    { q: 'Jouer toi-même', r: 'Choisis une piste avec un instrument\u00a0: les lettres du clavier jouent des notes, et une machine MIDI aussi.' },
  ],
};

//ms comment : The English texts
export const PREMIER_MORCEAU_EN: TextePremierMorceau = {
  menu: 'Your first track',
  demo: 'The demo, from first clip to export',
  titre: 'Your first track',
  titreSeo: 'Your first track in Sonaa Studio, step by step · SONAA',
  chapeau: 'Ten moves, from an empty window to a finished file, mastering included. No notes to write.',
  film: 'The Sonaa Studio demo: a first track, from the first clip to the master and the export.',
  etapes: [
    { image: 'chercher', nom: 'Find a style', texte: 'On the left, open Clips. At the top, type a style: indie dance, for example. There are 257.', alt: 'The list of Indie Dance clips, on the left of the window' },
    { image: 'ecouter', nom: 'Listen', texte: 'One click on a clip plays it. Here, Raw Concrete, a drum clip.', alt: 'The Raw Concrete clip selected in the list' },
    { image: 'glisser', nom: 'Drag it onto a track', texte: 'Grab Raw Concrete and drop it on the first track. Its instrument comes with it, already set up.', alt: 'The Raw Concrete clip dragged from the list to the first track' },
    { image: 'lancer', nom: 'Launch it', texte: 'Click the triangle on the clip. It loops.', alt: 'The Raw Concrete clip playing, with its pads below' },
    { image: 'cinq', nom: 'Add the bass, a loop, a siren', texte: 'Load Bearing, the bass, on track 2. Locked Groove, a loop that hypnotizes, on track 3. Drop Empty Car Park and Far Alarm to the right of the tracks: each one brings its own. Launch them one by one: each clip waits for the next bar to come in, so you are always on time.', alt: 'Five clips playing together: drums, bass, loop, pad and siren' },
    { image: 'tourner', nom: 'Change the sound', texte: 'Click the name of track 2: the knobs of the bass are below. Turn Filter down and it gets darker. Turn it up and it opens.', alt: 'The Filter knob of the bass being turned' },
    { image: 'mastering', nom: 'Master it', texte: 'On the left, open Effects, type zenith and drag it onto Main, on the far right. Pick the Indie Dance style, click the middle of the circle, let it play for five seconds, click again, then Apply. It tells you what it did, in words. Want it darker? Click Report to put it away, then turn Tone down.', alt: 'Zenith on the Main, with its mastering report' },
    { image: 'dupliquer', nom: 'Make an intro', texte: 'On the right, right-click row 1, then Duplicate. On row 1, click the drums and remove them with the Delete key: row 1 is your intro, row 2 is your main part.', alt: 'The menu of row 1, on Duplicate' },
    { image: 'track', nom: 'Build the track', texte: 'Right-click each row, then “Add to the end of Track”. Open Track, at the top right, and press the Track button above the tracks: that is what plays now. Select all, then Duplicate, in the Edit menu, makes it twice as long.', alt: 'The song laid out in the Track view, with its five tracks' },
    { image: 'exporter', nom: 'Export', texte: 'File menu, “Export...”, then Export. You get a real WAV file to send to anyone. In the same place, sonaa.ca publishes it on your page.', alt: 'The Export window' },
  ],
  suiteTitre: 'What next',
  suite: [
    { q: 'Change the notes', r: 'Click a clip, then Clip at the bottom right: its notes open. Drag them, delete them, add some with a double-click.' },
    { q: 'Change the instrument', r: 'The arrows next to the name of a sound go to the next one. The clip keeps its notes.' },
    { q: 'Play it yourself', r: 'Pick a track with an instrument: the letters of the keyboard play notes, and so does a MIDI controller.' },
  ],
};
