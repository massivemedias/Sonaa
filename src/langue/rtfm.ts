/* LES MOTS DU RTFM, hors des guides eux-memes (ADR-153). Le texte de chaque
 * guide est dans src/studio/rtfm/<plugin>.fr.ts et .en.ts. */

//ms comment : A mission of the small Arp: what to do, then what you hear
type Mission = readonly [string, string];

//ms comment : Words of the manual
export interface TexteRtfm {
  //ms comment : Text: "Read The Fuckin' Manual!"
  readonly nom: string;
  //ms comment : Title for the search engines
  readonly titreSeo: string;
  //ms comment : Description for the search engines
  readonly description: string;
  //ms comment : Sentence under the big title
  readonly phrase: string;
  //ms comment : Text: "Open the Arp guide"
  readonly ouvrir: (nom: string) => string;
  //ms comment : Text: "Every plugin"
  readonly tous: string;
  //ms comment : Text: "One guide at a time. Arp opens the way."
  readonly tousTexte: string;
  //ms comment : Text: "Which plugin?"
  readonly chercher: string;
  //ms comment : Text: "No plugin by that name."
  readonly rien: string;
  //ms comment : Text: "Guide ready"
  readonly pret: string;
  //ms comment : Text: "Guide coming"
  readonly bientot: string;
  //ms comment : Said on the plugin asked by the app when its guide is not ready
  readonly demande: (nom: string) => string;
  //ms comment : Text: "See its page"
  readonly fiche: string;
  //ms comment : Text: "Plugins"
  readonly plugins: string;
  //ms comment : Name of the menu of the manual, for the screen readers
  readonly menu: string;
  //ms comment : Text: "The manual, plugin by plugin", in the menu of Sonaa Studio
  readonly dansStudio: string;
  //ms comment : Text: "Chapters"
  readonly chapitres: string;
  //ms comment : Text: "Back to all the guides"
  readonly retour: string;
  //ms comment : Text: "Next"
  readonly suivant: string;
  //ms comment : Text: "Previous"
  readonly precedent: string;
  //ms comment : Text: "Play"
  readonly jouer: string;
  //ms comment : Text: "Stop"
  readonly stop: string;
  //ms comment : Text: "With sound"
  readonly avecSon: string;
  //ms comment : Text: "Mute"
  readonly sansSon: string;
  //ms comment : Text: "Read more"
  readonly plus: string;
  //ms comment : Text: "Same as there"
  readonly pareil: string;
  //ms comment : Text: "Here"
  readonly ici: string;
  //ms comment : Text: "Find a setting"
  readonly chercherReglage: string;
  //ms comment : Text: "No setting by that name."
  readonly rienReglage: string;
  //ms comment : Text: "In the app"
  readonly dansLApp: string;
  //ms comment : Text: "Step 2 of 6"
  readonly pasSur: (n: number, total: number) => string;
  //ms comment : Text: "Read the Arp guide", on the page of the plugin
  readonly lireLeGuide: (nom: string) => string;
  //ms comment : Text: "Sound not loaded. Try again."
  readonly panne: string;
  //ms comment : Words of the small Arp
  readonly jouet: {
    //ms comment : Text: "Shuffle"
    readonly hasard: string;
    //ms comment : Text: "Start over"
    readonly refaire: string;
    //ms comment : Text: "Wave"
    readonly onde: string;
    //ms comment : Text: "Step 3"
    readonly pas: (n: number) => string;
    //ms comment : Text: "silence"
    readonly silence: string;
    //ms comment : Text: "Accent"
    readonly accent: string;
    //ms comment : Text: "Slide"
    readonly slide: string;
    //ms comment : How to use the grid
    readonly mode: string;
    //ms comment : Text: "Missions"
    readonly missions: string;
    //ms comment : The six missions, in the order of the code
    readonly liste: readonly [Mission, Mission, Mission, Mission, Mission, Mission];
    //ms comment : Said when all is done
    readonly bravo: string;
  };
}

//ms comment : The French 'of' in front of a name: d'Arp, de Wave
const de = (nom: string): string => (/^[aeiouh]/i.test(nom) ? `d’${nom}` : `de ${nom}`);

//ms comment : The manual in French
export const RTFM_FR: TexteRtfm = {
  nom: 'Read The Fuckin’ Manual !',
  titreSeo: 'RTFM, le mode d’emploi de Sonaa Studio, plugin par plugin · SONAA',
  description: 'Les guides des plugins de Sonaa Studio : on écoute, on essaie, on comprend. Sons, animations, tutoriels et réglages expliqués.',
  phrase: 'Le mode d’emploi de Sonaa Studio. On écoute, on essaie, on comprend.',
  ouvrir: (nom) => `Ouvrir le guide ${de(nom)}`,
  tous: 'Tous les plugins',
  tousTexte: 'Un guide à la fois. Arp ouvre le bal.',
  chercher: 'Quel plugin ?',
  rien: 'Aucun plugin de ce nom.',
  pret: 'Guide prêt',
  bientot: 'Guide bientôt',
  demande: (nom) => `Le guide ${de(nom)} arrive. En attendant, l’essentiel est ici.`,
  fiche: 'Voir sa page',
  plugins: 'Plugins',
  menu: 'Menu du mode d’emploi',
  dansStudio: 'Le mode d’emploi (RTFM)',
  chapitres: 'Chapitres',
  retour: 'Tous les guides',
  suivant: 'Suivant',
  precedent: 'Précédent',
  jouer: 'Écouter',
  stop: 'Arrêter',
  avecSon: 'Avec le son',
  sansSon: 'Couper le son',
  plus: 'En savoir plus',
  pareil: 'Comme là-bas',
  ici: 'Ici, en plus',
  chercherReglage: 'Trouver un réglage',
  rienReglage: 'Aucun réglage de ce nom.',
  dansLApp: 'Dans l’app',
  pasSur: (n, total) => `Pas ${n} sur ${total}`,
  lireLeGuide: (nom) => `Lire le guide complet ${de(nom)}`,
  panne: 'Le son n’est pas venu. Réessaie.',
  jouet: {
    hasard: 'Au hasard',
    refaire: 'Recommencer',
    onde: 'Onde',
    pas: (n) => `Pas ${n}`,
    silence: 'silence',
    accent: 'Accent',
    slide: 'Slide',
    mode: 'Clique dans une colonne pour poser une note, reclique dessus pour l’enlever.',
    missions: 'Six missions',
    liste: [
      ['Appuie sur Écouter', 'La ligne tourne.'],
      ['Baisse Cutoff', 'Elle s’éloigne, comme derrière un mur.'],
      ['Monte Res', 'Le filtre se met à chanter.'],
      ['Pose trois accents de plus', 'La ligne commence à danser.'],
      ['Allume un slide', 'La note coule dans la suivante.'],
      ['Monte LFO', 'Le filtre bouge tout seul.'],
    ],
    bravo: 'Voilà. Tu sais te servir d’Arp.',
  },
};

//ms comment : The manual in English
export const RTFM_EN: TexteRtfm = {
  nom: 'Read The Fuckin’ Manual!',
  titreSeo: 'RTFM, the Sonaa Studio manual, plugin by plugin · SONAA',
  description: 'The guides to the Sonaa Studio plugins: listen, try, get it. Sounds, animations, tutorials and every setting explained.',
  phrase: 'The Sonaa Studio manual. Listen, try, get it.',
  ouvrir: (nom) => `Open the ${nom} guide`,
  tous: 'Every plugin',
  tousTexte: 'One guide at a time. Arp goes first.',
  chercher: 'Which plugin?',
  rien: 'No plugin by that name.',
  pret: 'Guide ready',
  bientot: 'Guide coming soon',
  demande: (nom) => `The ${nom} guide is on its way. Until then, here is the short version.`,
  fiche: 'See its page',
  plugins: 'Plugins',
  menu: 'Menu of the manual',
  dansStudio: 'The manual (RTFM)',
  chapitres: 'Chapters',
  retour: 'All the guides',
  suivant: 'Next',
  precedent: 'Previous',
  jouer: 'Listen',
  stop: 'Stop',
  avecSon: 'With sound',
  sansSon: 'Mute',
  plus: 'Read more',
  pareil: 'Just like there',
  ici: 'Here, on top',
  chercherReglage: 'Find a setting',
  rienReglage: 'No setting by that name.',
  dansLApp: 'In the app',
  pasSur: (n, total) => `Step ${n} of ${total}`,
  lireLeGuide: (nom) => `Read the full ${nom} guide`,
  panne: 'The sound did not load. Try again.',
  jouet: {
    hasard: 'Shuffle',
    refaire: 'Start over',
    onde: 'Wave',
    pas: (n) => `Step ${n}`,
    silence: 'silence',
    accent: 'Accent',
    slide: 'Slide',
    mode: 'Click in a column to set a note, click it again to remove it.',
    missions: 'Six missions',
    liste: [
      ['Press Listen', 'The line goes round.'],
      ['Lower Cutoff', 'It moves away, as if behind a wall.'],
      ['Raise Res', 'The filter starts to sing.'],
      ['Add three more accents', 'The line starts to dance.'],
      ['Turn on a slide', 'The note flows into the next.'],
      ['Raise LFO', 'The filter moves on its own.'],
    ],
    bravo: 'There you go. You know how to use Arp.',
  },
};
