/* LES MOTS DE LA PAGE « TON PREMIER MORCEAU ». Voir docs/adr/ADR-158-premier-morceau.md.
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
  menu: 'Ton premier morceau',
  demo: 'La démo en une minute',
  titre: 'Ton premier morceau',
  titreSeo: 'Ton premier morceau dans Sonaa Studio, étape par étape · SONAA',
  chapeau: 'Neuf gestes, de la fenêtre vide au fichier fini. Aucune note à écrire.',
  film: 'La démo de Sonaa Studio\u00a0: un premier morceau en une minute, du premier clip à l’export.',
  etapes: [
    { image: 'chercher', nom: 'Trouve un style', texte: 'À gauche, ouvre Clips. En haut, tape un style\u00a0: indie dance, par exemple. Il y en a 257.', alt: 'La liste des clips du style Indie Dance, à gauche de la fenêtre' },
    { image: 'ecouter', nom: 'Écoute', texte: 'Un clic sur un clip le fait entendre. Ici, Back Alley, une batterie.', alt: 'Le clip Back Alley choisi dans la liste' },
    { image: 'glisser', nom: 'Glisse-la sur une piste', texte: 'Attrape Back Alley et lâche-la sur la première piste. Son instrument arrive avec elle, déjà réglé.', alt: 'Le clip Back Alley tiré de la liste vers la première piste' },
    { image: 'lancer', nom: 'Lance-la', texte: 'Clique sur le triangle du clip. Il tourne en boucle.', alt: 'Le clip Back Alley qui joue, et sa boîte à rythmes en bas' },
    { image: 'trois', nom: 'Ajoute une basse et une mélodie', texte: 'Octave Sidewalk sur la piste 2, Sixteen Lanes sur la piste 3, et tu les lances. Chaque clip attend la mesure suivante pour entrer\u00a0: tu tombes toujours juste.', alt: 'Trois clips qui jouent ensemble : batterie, basse et mélodie' },
    { image: 'tourner', nom: 'Change le son', texte: 'En bas, les potards du clip choisi. Tourne Filter vers le bas\u00a0: le son s’assombrit. Vers le haut, il s’ouvre.', alt: 'Le potard Filter de la mélodie en train de tourner' },
    { image: 'dupliquer', nom: 'Fais une intro', texte: 'À droite, un clic droit sur la ligne 1, puis Dupliquer. Sur la ligne 1, clique sur la mélodie et efface-la avec la touche Suppr\u00a0: la ligne 1 est ton intro, la ligne 2 ton moment fort.', alt: 'Le menu de la ligne 1, sur Dupliquer' },
    { image: 'track', nom: 'Monte le morceau', texte: 'Un clic droit sur chaque ligne, puis «\u00a0Ajouter à la fin de Track\u00a0». Ouvre Track, en haut à droite, et appuie sur le bouton Track puis sur Lecture. Tout choisir, puis Dupliquer, dans le menu Édition, double le morceau.', alt: 'Le morceau posé dans la vue Track, avec ses trois pistes' },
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
  demo: 'The one-minute demo',
  titre: 'Your first track',
  titreSeo: 'Your first track in Sonaa Studio, step by step · SONAA',
  chapeau: 'Nine moves, from an empty window to a finished file. No notes to write.',
  film: 'The Sonaa Studio demo: a first track in one minute, from the first clip to the export.',
  etapes: [
    { image: 'chercher', nom: 'Find a style', texte: 'On the left, open Clips. At the top, type a style: indie dance, for example. There are 257.', alt: 'The list of Indie Dance clips, on the left of the window' },
    { image: 'ecouter', nom: 'Listen', texte: 'One click on a clip plays it. Here, Back Alley, a drum clip.', alt: 'The Back Alley clip selected in the list' },
    { image: 'glisser', nom: 'Drag it onto a track', texte: 'Grab Back Alley and drop it on the first track. Its instrument comes with it, already set up.', alt: 'The Back Alley clip dragged from the list to the first track' },
    { image: 'lancer', nom: 'Launch it', texte: 'Click the triangle on the clip. It loops.', alt: 'The Back Alley clip playing, with its drum machine below' },
    { image: 'trois', nom: 'Add a bass line and a melody', texte: 'Octave Sidewalk on track 2, Sixteen Lanes on track 3, then launch them. Each clip waits for the next bar to come in, so you are always on time.', alt: 'Three clips playing together: drums, bass and melody' },
    { image: 'tourner', nom: 'Change the sound', texte: 'Below are the knobs of the selected clip. Turn Filter down and the sound gets darker. Turn it up and it opens.', alt: 'The Filter knob of the melody being turned' },
    { image: 'dupliquer', nom: 'Make an intro', texte: 'On the right, right-click row 1, then Duplicate. On row 1, click the melody and remove it with the Delete key: row 1 is your intro, row 2 is your main part.', alt: 'The menu of row 1, on Duplicate' },
    { image: 'track', nom: 'Build the track', texte: 'Right-click each row, then “Add to the end of Track”. Open Track, at the top right, press the Track button, then Play. Select all, then Duplicate, in the Edit menu, makes it twice as long.', alt: 'The song laid out in the Track view, with its three tracks' },
    { image: 'exporter', nom: 'Export', texte: 'File menu, “Export...”, then Export. You get a real WAV file to send to anyone. In the same place, sonaa.ca publishes it on your page.', alt: 'The Export window' },
  ],
  suiteTitre: 'What next',
  suite: [
    { q: 'Change the notes', r: 'Click a clip, then Clip at the bottom right: its notes open. Drag them, delete them, add some with a double-click.' },
    { q: 'Change the instrument', r: 'The arrows next to the name of a sound go to the next one. The clip keeps its notes.' },
    { q: 'Play it yourself', r: 'Pick a track with an instrument: the letters of the keyboard play notes, and so does a MIDI controller.' },
  ],
};
