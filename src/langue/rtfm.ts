/* LES MOTS DU RTFM, hors des guides eux-memes (ADR-155). Le texte de chaque
 * guide est dans src/studio/rtfm/<plugin>.fr.ts et .en.ts. */

//ms comment : Words of the manual
export interface TexteRtfm {
  //ms comment : Text: "Read the Fu***** manual"
  readonly nom: string;
  //ms comment : Title for the search engines
  readonly titreSeo: string;
  //ms comment : Description for the search engines
  readonly description: string;
  //ms comment : Sentence under the big title
  readonly phrase: string;
  //ms comment : Text: "The whole manual in one PDF", before its three languages
  readonly livre: string;
  //ms comment : Text: "250 pages, 19 MB", after the languages
  readonly livrePoids: string;
  //ms comment : Text: "Open the Arp guide"
  readonly ouvrir: (nom: string) => string;
  //ms comment : Text: "Coming next"
  readonly tous: string;
  //ms comment : Text: "The other plugins get theirs one by one. Click a face to see what it does."
  readonly tousTexte: string;
  //ms comment : Said on the plugin asked by the app when its guide is not ready
  readonly demande: (nom: string) => string;
  //ms comment : Text: "Chapters"
  readonly chapitres: string;
  //ms comment : Text: "Back to all the guides"
  readonly retour: string;
  //ms comment : Text: "Stop"
  readonly stop: string;
  //ms comment : Text: "Watch and listen"
  readonly avecSon: string;
  //ms comment : Text: "Same as there"
  readonly pareil: string;
  //ms comment : Text: "Here"
  readonly ici: string;
  //ms comment : Text: "In the app"
  readonly dansLApp: string;
  //ms comment : Text: "Read the Arp guide", on the page of the plugin
  readonly lireLeGuide: (nom: string) => string;
  //ms comment : Text: "Sound not loaded. Try again."
  readonly panne: string;
}

//ms comment : The French 'of' in front of a name: d'Arp, de Wave
const de = (nom: string): string => (/^[aeiouh]/i.test(nom) ? `d’${nom}` : `de ${nom}`);

//ms comment : The manual in French
export const RTFM_FR: TexteRtfm = {
  nom: 'Read the Fu***** manual',
  titreSeo: 'RTFM, le mode d’emploi de Sonaa Studio, plugin par plugin · SONAA',
  description: 'Les guides des plugins de Sonaa Studio : on écoute, on essaie, on comprend. Sons, images, tutoriels et réglages expliqués.',
  phrase: 'Le mode d’emploi de Sonaa Studio. On écoute, on essaie, on comprend.',
  livre: 'Tout le manuel en PDF',
  livrePoids: '250 pages, 19 Mo',
  ouvrir: (nom) => `Ouvrir le guide ${de(nom)}`,
  tous: 'Les prochains',
  tousTexte: 'Un guide à la fois. En attendant, touche un plugin pour voir ce qu’il fait.',
  demande: (nom) => `Le guide ${de(nom)} arrive. En attendant, sa page dit l’essentiel.`,
  chapitres: 'Chapitres',
  retour: 'Tous les guides',
  stop: 'Arrêter',
  avecSon: 'Voir et écouter',
  pareil: 'Comme là-bas',
  ici: 'Ici, en plus',
  dansLApp: 'Dans l’app',
  lireLeGuide: (nom) => `Lire le guide complet ${de(nom)}`,
  panne: 'Le son n’est pas venu. Réessaie.',
};

//ms comment : The manual in English
export const RTFM_EN: TexteRtfm = {
  nom: 'Read the Fu***** manual',
  titreSeo: 'RTFM, the Sonaa Studio manual, plugin by plugin · SONAA',
  description: 'The guides to the Sonaa Studio plugins: listen, try, get it. Sounds, pictures, tutorials and every setting explained.',
  phrase: 'The Sonaa Studio manual. Listen, try, get it.',
  livre: 'The whole manual as a PDF',
  livrePoids: '250 pages, 19 MB',
  ouvrir: (nom) => `Open the ${nom} guide`,
  tous: 'Coming next',
  tousTexte: 'One guide at a time. Until then, tap a plugin to see what it does.',
  demande: (nom) => `The ${nom} guide is on its way. Until then, its page has the short version.`,
  chapitres: 'Chapters',
  retour: 'All the guides',
  stop: 'Stop',
  avecSon: 'Watch and listen',
  pareil: 'Just like there',
  ici: 'Here, on top',
  dansLApp: 'In the app',
  lireLeGuide: (nom) => `Read the full ${nom} guide`,
  panne: 'The sound did not load. Try again.',
};
