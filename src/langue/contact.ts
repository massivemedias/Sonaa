/* LES MOTS DE LA FENETRE DE CONTACT, DE LA PAGE D'AIDE ET DE LA COMMANDE A 0 $.
 * Voir docs/adr/ADR-154-ecrire-a-sonaa.md. Les noms des boutons et des menus du
 * logiciel sont ceux qu'il affiche : ils se changent la-bas d'abord. */

import type { SujetDeMessage } from '../lib/contact.ts';
import type { QuestionReponse } from './studio-seo.ts';

//ms comment : Texts of the contact window, the help page and the order page
export interface TexteContact {
  //ms comment : Name of the button
  readonly bouton: string;
  //ms comment : Title of the window
  readonly titre: string;
  //ms comment : Words on the poster of the window, one per line
  readonly affiche: readonly string[];
  //ms comment : Name of the list of subjects
  readonly sujet: string;
  //ms comment : Names of the two groups of subjects
  readonly groupes: { readonly site: string; readonly studio: string };
  //ms comment : Name of each subject
  readonly sujets: Readonly<Record<SujetDeMessage, string>>;
  //ms comment : Name of the message field
  readonly message: string;
  //ms comment : What to say when something is broken
  readonly conseilPanne: string;
  //ms comment : What to say about a bug of the app
  readonly conseilBogue: string;
  //ms comment : Name of the email field
  readonly courriel: string;
  //ms comment : Send button
  readonly envoyer: string;
  //ms comment : What goes along with the message
  readonly note: string;
  //ms comment : Title once it is sent
  readonly merciTitre: string;
  //ms comment : Sentence once it is sent; adresse = email left, null for none
  readonly merci: (adresse: string | null) => string;
  //ms comment : What can go wrong
  readonly erreurs: { readonly court: string; readonly adresse: string; readonly trop: string; readonly echec: string };
  //ms comment : Link that opens the mail app with the message already written, when sending failed
  readonly secours: string;
  //ms comment : Texts at the end of the main page of Sonaa Studio
  readonly fin: { readonly titre: string; readonly texte: string };
  //ms comment : Texts of the messages in the admin
  readonly admin: {
    readonly onglet: string;
    readonly titre: string;
    readonly studio: string;
    readonly vide: string;
    readonly page: string;
    readonly sansAdresse: string;
    readonly reponse: string;
  };
  //ms comment : Texts of the help page of Sonaa Studio
  readonly aide: {
    readonly menu: string;
    readonly titre: string;
    readonly titreSeo: string;
    readonly chapeau: string;
    readonly installer: string;
    readonly etapes: readonly { readonly nom: string; readonly suite: readonly string[] }[];
    readonly manuelTitre: string;
    readonly manuelTexte: string;
    readonly manuelBouton: string;
    readonly pannesTitre: string;
    readonly pannes: readonly QuestionReponse[];
    readonly ecrireTitre: string;
    readonly ecrireTexte: string;
    readonly ecrireBouton: string;
    readonly discordTitre: string;
    readonly discordTexte: string;
    readonly discordBouton: string;
  };
  //ms comment : Texts of the order page, free during the beta
  readonly commande: {
    readonly menu: string;
    readonly titre: string;
    readonly titreSeo: string;
    readonly chapeau: string;
    readonly recu: string;
    readonly produit: string;
    readonly lignes: readonly (readonly [string, string])[];
    readonly prix: string;
    readonly taxes: string;
    readonly total: string;
    readonly zero: string;
    readonly compte: string;
    readonly compteCree: string;
    readonly acces: string;
    readonly accesJusquau: (jour: string) => string;
    readonly joursRestants: (n: number) => string;
    readonly bouton: string;
    readonly commandee: string;
    readonly finieTitre: string;
    readonly finieTexte: string;
    readonly sansCarte: string;
    readonly surTelephone: string;
    readonly suiteTitre: string;
    readonly suiteAvant: readonly string[];
    readonly suiteApres: readonly string[];
    readonly questionsTitre: string;
    readonly questions: readonly QuestionReponse[];
  };
}

//ms comment : The French texts
export const CONTACT_FR: TexteContact = {
  bouton: 'Contact',
  titre: 'Écris-nous.',
  affiche: ['Un mot,', 'une erreur,', 'une idée.'],
  sujet: 'C’est à propos de quoi\u00a0?',
  groupes: { site: 'Le site', studio: 'Sonaa Studio' },
  sujets: {
    commentaire: 'Un commentaire',
    panne: 'Quelque chose ne marche pas',
    erreur: 'Une info à corriger',
    autre: 'Autre chose',
    'studio-bogue': 'Un bogue',
    'studio-idee': 'Une idée',
    'studio-question': 'Une question',
    'studio-compte': 'Mon compte ou un paiement',
  },
  message: 'Ton message',
  conseilPanne: 'Dis ce que tu faisais, ce que tu attendais et ce qui s’est passé.',
  conseilBogue:
    'Dis ce que tu faisais, ce que tu attendais et ce qui s’est passé, et si tu es sur Mac ou sur Windows. ' +
    'Dans le logiciel, le menu Aide fait la même chose et joint ta version tout seul.',
  courriel: 'Ton courriel, si tu veux une réponse',
  envoyer: 'Envoyer',
  note: 'SONAA, à Montréal, reçoit ton message avec l’adresse de cette page et le nom de ton navigateur.',
  merciTitre: 'Merci.',
  merci: (adresse) => (adresse ? `Ton message est arrivé. La réponse, s’il en faut une, viendra à ${adresse}.` : 'Ton message est arrivé.'),
  erreurs: {
    court: 'Écris au moins quelques mots.',
    adresse: 'Cette adresse ne semble pas complète.',
    trop: 'Beaucoup de monde écrit en ce moment. Réessaie dans une minute.',
    echec: 'Ton message n’est pas parti, mais il est toujours là.',
  },
  secours: 'L’envoyer depuis ta boîte courriel',
  fin: { titre: 'Une question\u00a0?', texte: 'L’aide répond aux plus fréquentes. Pour le reste, écris-nous ou passe sur Discord.' },
  admin: {
    onglet: 'Messages',
    titre: 'Depuis le site',
    studio: 'Depuis le logiciel',
    vide: 'Aucun message pour l’instant. Ils arrivent par le bouton Contact, en bas de chaque page.',
    page: 'Page et navigateur',
    sansAdresse: 'Pas d’adresse',
    reponse: 'Ton message à SONAA',
  },
  aide: {
    menu: 'Aide',
    titre: 'Aide',
    titreSeo: 'Aide de Sonaa Studio : installer, relier son compte, régler le son · SONAA',
    chapeau: 'Installer Sonaa Studio, le relier à ton compte, et quoi faire quand ça coince.',
    installer: 'Installer',
    etapes: [
      {
        nom: 'Sur Mac',
        suite: [
          'Ouvre le fichier téléchargé et suis l’installeur.',
          'Lance Sonaa Studio, dans le dossier Applications.',
          'Ton navigateur s’ouvre\u00a0: connecte-toi à ton compte SONAA. C’est une seule fois, ensuite tout marche sans Internet.',
          'Au premier enregistrement, macOS demande l’accès au micro\u00a0: c’est pour l’entrée de ta carte son.',
        ],
      },
      {
        nom: 'Sur Windows',
        suite: [
          'Ouvre le fichier téléchargé.',
          'Windows peut dire que l’éditeur est inconnu\u00a0: clique sur «\u00a0Informations complémentaires\u00a0», puis sur «\u00a0Exécuter quand même\u00a0».',
          'Suis l’installeur, puis lance Sonaa Studio.',
          'Ton navigateur s’ouvre\u00a0: connecte-toi à ton compte SONAA. C’est une seule fois, ensuite tout marche sans Internet.',
        ],
      },
    ],
    manuelTitre: 'Le mode d’emploi des plugins',
    manuelTexte: 'Comment on joue de chaque plugin, avec des sons à écouter. Arp est prêt, les autres arrivent.',
    manuelBouton: 'Ouvrir le RTFM',
    pannesTitre: 'Quand ça coince',
    pannes: [
      { q: 'Je n’entends rien', r: 'Dans Préférences, onglet Audio, choisis ta carte ou tes haut-parleurs comme sortie. Sur Windows, essaie aussi un autre mode de la liste, WASAPI partagé par exemple.' },
      { q: 'Le son craque', r: 'Dans Préférences, onglet Audio, monte le tampon à 512, ou prends le profil Léger.' },
      { q: 'Un de mes plugins n’apparaît pas', r: 'Dans Préférences, onglet Plugins, clique sur «\u00a0Chercher les nouveaux plugins\u00a0». Sonaa Studio ouvre les VST3 et les CLAP, et les Audio Units sur Mac, pas les VST2.' },
      { q: 'Il manque un son ou un plugin à mon projet', r: 'Menu Affichage, «\u00a0Ce qui manque au projet\u00a0»\u00a0: la fenêtre montre ce qui manque et permet de le remplacer.' },
      { q: 'J’ai abîmé ma session', r: 'Chaque enregistrement garde une version complète. Menu Fichier, «\u00a0Versions...\u00a0», et tu reviens à celle d’avant.' },
      { q: 'Je ne sais pas à quoi sert un bouton', r: 'Laisse la souris dessus\u00a0: une bulle l’explique. La touche I les allume ou les coupe.' },
      { q: 'Windows 11 bloque l’installation sans me laisser le choix', r: 'C’est le Contrôle intelligent des applications, qui refuse les logiciels qu’il ne connaît pas encore. Écris-nous, on te dira quand une version passe.' },
    ],
    ecrireTitre: 'Pas trouvé\u00a0?',
    ecrireTexte: 'Un message par problème, c’est plus facile à suivre.',
    ecrireBouton: 'Nous écrire',
    discordTitre: 'Discord',
    discordTexte: 'Pour parler aux autres, faire écouter tes tracks, demander un coup de main ou proposer une idée. En français et en anglais.',
    discordBouton: 'Rejoindre le Discord',
  },
  commande: {
    menu: 'Obtenir la bêta',
    titre: 'Obtenir la bêta',
    titreSeo: 'Obtenir la bêta de Sonaa Studio, 0 $ · SONAA',
    chapeau: 'Le studio entier, sur Mac et Windows, sans rien payer.',
    recu: 'Ta commande',
    produit: 'Sonaa Studio, version bêta',
    lignes: [
      ['52 instruments et effets', 'Compris'],
      ['329 sons et boucles', 'Compris'],
      ['Clips des 257 styles', 'Compris'],
      ['Mises à jour de la bêta', 'Comprises'],
    ],
    prix: 'Prix',
    taxes: 'Taxes',
    total: 'Total',
    zero: '0\u00a0$',
    compte: 'Ton compte',
    compteCree: 'Créé avec la commande',
    acces: 'Ton accès',
    accesJusquau: (jour) => `Jusqu’au ${jour}`,
    joursRestants: (n) => (n === 1 ? 'jour de bêta restant' : 'jours de bêta restants'),
    bouton: 'Commander pour 0\u00a0$',
    commandee: 'C’est commandé. Le lien arrive dans ta boîte dès l’ouverture, samedi 2 janvier à 14\u00a0h, heure de Montréal.',
    finieTitre: 'Merci d’avoir participé à cette bêta\u00a0!',
    finieTexte: 'Elle est finie. Tes projets s’ouvrent, s’enregistrent et s’exportent toujours.',
    sansCarte: 'Aucune carte demandée.',
    surTelephone: 'Sonaa Studio s’installe sur un ordinateur\u00a0: ouvre sonaa.ca/studio/ sur ton Mac ou ton PC.',
    suiteTitre: 'Comment ça se passe',
    suiteAvant: [
      'Tu commandes\u00a0: ça crée ton compte SONAA, gratuit lui aussi.',
      'Le 2 janvier, le lien arrive dans ta boîte.',
      'Tu installes, tu ouvres, et ton compte relie le logiciel.',
    ],
    suiteApres: [
      'Tu commandes\u00a0: ça crée ton compte SONAA, gratuit lui aussi.',
      'Tu télécharges le fichier de ton ordinateur et tu l’installes.',
      'Tu ouvres Sonaa Studio, et ton compte le relie. Une seule fois.',
      'Le logiciel te dit combien de jours il te reste.',
    ],
    questionsTitre: 'Avant de dire oui',
    questions: [
      { q: 'Pourquoi c’est gratuit\u00a0?', r: 'C’est une bêta\u00a0: tu fais ta musique, et tu nous dis ce qui coince.' },
      { q: 'Jusqu’à quand\u00a0?', r: 'La bêta est prévue jusqu’au 29 janvier 2027.' },
      { q: 'Et après\u00a0?', r: 'Tes projets s’ouvrent, s’enregistrent et s’exportent toujours. Un projet neuf demandera la nouvelle version, qui pourrait être payante.' },
      { q: 'Est-ce que je serai facturé tout seul\u00a0?', r: 'Non. On ne te demande aucune carte, donc rien ne peut partir sans toi.' },
      { q: 'Quel ordinateur\u00a0?', r: 'Un Mac Apple ou Intel avec macOS 11 ou plus, ou un PC sous Windows 10 ou 11.' },
    ],
  },
};

//ms comment : The English texts
export const CONTACT_EN: TexteContact = {
  bouton: 'Contact',
  titre: 'Write to us.',
  affiche: ['A word,', 'a mistake,', 'an idea.'],
  sujet: 'What is it about?',
  groupes: { site: 'The site', studio: 'Sonaa Studio' },
  sujets: {
    commentaire: 'A comment',
    panne: 'Something doesn’t work',
    erreur: 'Something to correct',
    autre: 'Something else',
    'studio-bogue': 'A bug',
    'studio-idee': 'An idea',
    'studio-question': 'A question',
    'studio-compte': 'My account or a payment',
  },
  message: 'Your message',
  conseilPanne: 'Tell us what you were doing, what you expected and what happened.',
  conseilBogue:
    'Tell us what you were doing, what you expected and what happened, and whether you are on Mac or Windows. ' +
    'In the app, the Help menu does the same and adds your version by itself.',
  courriel: 'Your email, if you want an answer',
  envoyer: 'Send',
  note: 'SONAA, in Montreal, receives your message with the address of this page and the name of your browser.',
  merciTitre: 'Thank you.',
  merci: (adresse) => (adresse ? `Your message arrived. If it needs an answer, it will come to ${adresse}.` : 'Your message arrived.'),
  erreurs: {
    court: 'Write at least a few words.',
    adresse: 'This address looks incomplete.',
    trop: 'Many people are writing right now. Try again in a minute.',
    echec: 'Your message was not sent, but it is still here.',
  },
  secours: 'Send it from your mail app',
  fin: { titre: 'A question?', texte: 'The help page answers the usual ones. For the rest, write to us or drop by Discord.' },
  admin: {
    onglet: 'Messages',
    titre: 'From the site',
    studio: 'From the app',
    vide: 'No messages yet. They come from the Contact button, at the bottom of every page.',
    page: 'Page and browser',
    sansAdresse: 'No address',
    reponse: 'Your message to SONAA',
  },
  aide: {
    menu: 'Help',
    titre: 'Help',
    titreSeo: 'Sonaa Studio help: install, connect your account, set up sound · SONAA',
    chapeau: 'Install Sonaa Studio, connect it to your account, and what to do when something gets stuck.',
    installer: 'Install',
    etapes: [
      {
        nom: 'On Mac',
        suite: [
          'Open the downloaded file and follow the installer.',
          'Start Sonaa Studio, in the Applications folder.',
          'Your browser opens: sign in to your SONAA account. Just once, then everything works offline.',
          'The first time you record, macOS asks for the microphone: that is for the input of your sound card.',
        ],
      },
      {
        nom: 'On Windows',
        suite: [
          'Open the downloaded file.',
          'Windows may say the publisher is unknown: click “More info”, then “Run anyway”.',
          'Follow the installer, then start Sonaa Studio.',
          'Your browser opens: sign in to your SONAA account. Just once, then everything works offline.',
        ],
      },
    ],
    manuelTitre: 'The plugin manual',
    manuelTexte: 'How to play each plugin, with sounds to listen to. Arp is ready, the others are on their way.',
    manuelBouton: 'Open the RTFM',
    pannesTitre: 'When it gets stuck',
    pannes: [
      { q: 'I hear nothing', r: 'In Preferences, Audio tab, choose your sound card or speakers as the output. On Windows, also try another mode from the list, WASAPI shared for example.' },
      { q: 'The sound crackles', r: 'In Preferences, Audio tab, raise the buffer to 512, or take the Light profile.' },
      { q: 'One of my plugins is missing from the list', r: 'In Preferences, Plugins tab, click “Look for new plugins”. Sonaa Studio opens VST3 and CLAP, and Audio Units on Mac, not VST2.' },
      { q: 'My project is missing a sound or a plugin', r: 'Display menu, “What the project is missing”: the window shows what is gone and lets you replace it.' },
      { q: 'I broke my session', r: 'Every save keeps a full version. File menu, “Versions...”, and you go back to the one before.' },
      { q: 'I don’t know what a button does', r: 'Rest the mouse on it: a bubble explains it. The I key turns them on or off.' },
      { q: 'Windows 11 blocks the installer and gives me no choice', r: 'That is Smart App Control, which refuses apps it does not know yet. Write to us, and we will tell you when a version gets through.' },
    ],
    ecrireTitre: 'Didn’t find it?',
    ecrireTexte: 'One message per problem is easier to follow.',
    ecrireBouton: 'Write to us',
    discordTitre: 'Discord',
    discordTexte: 'To talk with other users, share your tracks, ask for a hand or suggest an idea. In English and in French.',
    discordBouton: 'Join the Discord',
  },
  commande: {
    menu: 'Get the beta',
    titre: 'Get the beta',
    titreSeo: 'Get the Sonaa Studio beta, $0 · SONAA',
    chapeau: 'The whole studio, on Mac and Windows, for nothing.',
    recu: 'Your order',
    produit: 'Sonaa Studio, beta version',
    lignes: [
      ['52 instruments and effects', 'Included'],
      ['329 sounds and loops', 'Included'],
      ['Clips for the 257 styles', 'Included'],
      ['Beta updates', 'Included'],
    ],
    prix: 'Price',
    taxes: 'Taxes',
    total: 'Total',
    zero: '$0',
    compte: 'Your account',
    compteCree: 'Created with the order',
    acces: 'Your access',
    accesJusquau: (jour) => `Until ${jour}`,
    joursRestants: (n) => (n === 1 ? 'day of beta left' : 'days of beta left'),
    bouton: 'Order for $0',
    commandee: 'It is ordered. The link lands in your inbox at the opening, Saturday January 2 at 2 pm, Montreal time.',
    finieTitre: 'Thank you for taking part in this beta!',
    finieTexte: 'It is over. Your projects still open, save and export.',
    sansCarte: 'No card needed.',
    surTelephone: 'Sonaa Studio installs on a computer: open sonaa.ca/en/studio/ on your Mac or PC.',
    suiteTitre: 'How it goes',
    suiteAvant: ['You order: it creates your SONAA account, free as well.', 'On January 2, the link lands in your inbox.', 'You install, you open, and your account connects the app.'],
    suiteApres: [
      'You order: it creates your SONAA account, free as well.',
      'You download the file for your computer and install it.',
      'You open Sonaa Studio, and your account connects it. Just once.',
      'The app tells you how many days you have left.',
    ],
    questionsTitre: 'Before you say yes',
    questions: [
      { q: 'Why is it free?', r: 'It is a beta: you make your music, and you tell us what gets stuck.' },
      { q: 'Until when?', r: 'The beta is planned until January 29, 2027.' },
      { q: 'And then?', r: 'Your projects still open, save and export. A new project will need the new version, which may not be free.' },
      { q: 'Will I be charged automatically?', r: 'No. We never ask for a card, so nothing can be charged without you.' },
      { q: 'Which computer?', r: 'An Apple or Intel Mac with macOS 11 or later, or a PC with Windows 10 or 11.' },
    ],
  },
};
