/* LES LIBELLES DE LA PAGE SONAA STUDIO, en francais et en anglais.
 *
 * Ils entrent dans le dictionnaire de langue.ts par une seule cle,
 * `studioPage`, comme les demos. Voir
 * docs/adr/ADR-136-page-sonaa-studio.md.
 *
 * CHAQUE CHIFFRE VIENT DU LOGICIEL : les plugins de son navigateur, les sons
 * de sa banque, les styles de ses clips. En changer un ici sans regarder
 * la-bas ferait mentir la page. */

import type { NomDeMotif } from '../studio/Motifs.tsx';
import type { FamilleStudio, SlugPlugin } from '../studio/plugins.ts';

//ms comment : Title and text of a chapter
interface Chapitre {
  //ms comment : Text: "Plus eight pieces"
  readonly titre: string;
  //ms comment : Text: "Kick, Snare, Hat, Clap, Tom, Cymbal, Bell and Perc, without a single..."
  readonly texte: string;
}

//ms comment : Every text of the Sonaa Studio page
export interface TexteStudioPage {
  //ms comment : Text: "An electronic music studio in a single window: 46 instruments and..."
  readonly phrase: string;
  //ms comment : Text: "Menu", the list of the bar on a narrow screen
  readonly menu: string;
  //ms comment : Text: "The 46 Sonaa Studio plugins"
  readonly programme: string;
  //ms comment : Name of each family of plugins
  readonly familles: Record<FamilleStudio, string>;
  //ms comment : Text: "The plugins, at their real size"
  readonly rangee: string;
  //ms comment : Text: "Previous plugin"
  readonly precedent: string;
  //ms comment : Text: "Next plugin"
  readonly suivant: string;
  //ms comment : What each plugin does
  readonly plugins: Record<SlugPlugin, string>;
  /** La phrase de son affiche : elle vend, `plugins` explique. */
  //ms comment : Sentence on the poster of each plugin
  readonly slogans: Record<NomDeMotif, string>;
  //ms comment : Texts of the drum poster
  readonly pieces: Chapitre;
  /** Les quatre themes, sous le nom que le logiciel leur donne. */
  //ms comment : Texts of the poster of the four themes
  readonly habits: Chapitre & { readonly noms: readonly [string, string, string, string] };
  /** La petite fenetre « Me prevenir » (src/studio/Prevenir.tsx). */
  //ms comment : Texts of the small window to be told of the release
  readonly fenetre: {
    readonly titre: string;
    readonly texte: string;
    /** Sous le nombre de jours, ecrit en grand. */
    readonly jours: (n: number) => string;
    readonly adresse: string;
    readonly motDePasse: (n: number) => string;
    readonly bouton: string;
    readonly envoi: string;
    /** L'accord. La changer demande de changer ACCORD dans src/lib/prevenir.ts. */
    readonly accord: string;
    readonly merciTitre: string;
    readonly merciTexte: (adresse: string) => string;
    /** Pour qui avait deja un compte. */
    readonly merciDeja: (adresse: string) => string;
    /** Pour qui est deja connecte : un clic suffit. */
    readonly dejaConnecte: (adresse: string) => string;
    readonly erreurAdresse: string;
    readonly erreurReseau: string;
    readonly fermer: string;
    readonly stopTitre: string;
    readonly stopTexte: string;
    readonly stopBouton: string;
    readonly stopFait: string;
    readonly stopFaitTexte: string;
  };
  /** Son onglet dans l'admin. */
  //ms comment : Texts of the waiting list, in the admin
  readonly attente: {
    readonly onglet: string;
    readonly compte: (n: number) => string;
    readonly regle: string;
    readonly vide: string;
    readonly langue: string;
    readonly copier: string;
    readonly copie: string;
    readonly csv: string;
  };
  /** Le bouton « Activer la beta », dans l'admin (ADR-152). */
  //ms comment : Texts of the release button, in the admin
  readonly sortie: {
    readonly fermee: string;
    readonly ouverte: (quand: string) => string;
    readonly aucun: string;
    readonly paquetsPrets: (mac: string, windows: string) => string;
    readonly paquetsManquent: (mac: string, windows: string, minimum: string) => string;
    readonly cleManque: string;
    readonly lettrePrete: (n: number) => string;
    readonly lettreEnCours: string;
    readonly lettreRatee: string;
    readonly lettrePartie: (n: number, quand: string) => string;
    readonly activer: string;
    readonly activation: string;
    readonly renvoyer: string;
    readonly confirmer: (n: number) => string;
    readonly confirmerLiens: string;
    readonly activee: string;
    readonly essai: string;
    readonly essaiParti: string;
    readonly refermer: string;
    readonly confirmerRefermer: string;
    readonly refermee: string;
    //ms comment : Sentence for each refusal, by its name
    readonly erreurs: Readonly<Record<string, string>> & { readonly panne: string };
  };
  /** La beta et son interrupteur, dans l'admin (ADR-150). */
  //ms comment : Texts of the beta switch, in the admin
  readonly beta: {
    readonly onglet: string;
    readonly eteinte: string;
    readonly regle: string;
    readonly eteindre: string;
    readonly rallumer: string;
    readonly confirmer: string;
    readonly garde: string;
    readonly dateFausse: string;
    readonly dernierJour: string;
    readonly versionMin: string;
    readonly messageFr: string;
    readonly messageEn: string;
    readonly boutonFr: string;
    readonly boutonEn: string;
    readonly lien: string;
    readonly enregistrer: string;
    readonly version: string;
    readonly vu: string;
    readonly retours: string;
    readonly couper: string;
    readonly ouverte: (jour: string) => string;
    readonly finie: (jour: string) => string;
    readonly compte: (n: number) => string;
  };
  /** Sa licence : acheter, essai, ordinateurs (ADR-151). */
  //ms comment : Texts of the page of the licence
  readonly licence: {
    readonly titre: string;
    readonly fermee: string;
    readonly achat: string;
    readonly cadeau: string;
    readonly essaiFini: string;
    readonly acheter: string;
    readonly postesAide: string;
    readonly ordinateur: string;
    readonly retirer: string;
    readonly retirerSur: string;
    readonly merci: string;
    readonly pasPaye: string;
    readonly panne: string;
    readonly essai: (jour: string) => string;
    readonly sans: (jours: number) => string;
    readonly moitie: (prix: string) => string;
    readonly comprend: (postes: number) => string;
    readonly postes: (n: number, max: number) => string;
  };
  /** La vente, dans l'admin (ADR-151). */
  //ms comment : Texts of the sale, in the admin
  readonly vente: {
    readonly ouverte: string;
    readonly fermee: string;
    readonly ouvrir: string;
    readonly fermer: string;
    readonly prix: string;
    readonly devise: string;
    readonly usd: string;
    readonly cad: string;
    readonly eur: string;
    readonly rembourser: string;
    readonly rembourseRate: string;
    readonly rembourserSur: (courriel: string, prix: string) => string;
    readonly rembourse: (courriel: string) => string;
    readonly rembourseGarde: (courriel: string) => string;
    readonly prixFaux: string;
    readonly prixDabord: string;
    readonly genre: string;
    readonly cadeau: string;
    readonly le: string;
    readonly postes: string;
    readonly retirer: string;
    readonly rendre: string;
    readonly offrir: string;
    readonly regle: (jours: number, postes: number) => string;
    readonly confirmer: (prix: string) => string;
    readonly retirerSur: (courriel: string) => string;
    readonly offrirSur: (courriel: string) => string;
    readonly offert: (courriel: string) => string;
    readonly compte: (n: number) => string;
  };
  /** Les bogues et demandes envoyes depuis le logiciel, dans l'admin. */
  //ms comment : Texts of the messages about the app, in the admin
  readonly retours: {
    readonly compte: (n: number) => string;
    readonly vide: string;
    readonly message: string;
    readonly version: string;
    readonly auteur: string;
    readonly recu: string;
    readonly regler: string;
    readonly rouvrir: string;
    readonly sujet: string;
    readonly genres: { readonly bogue: string; readonly changement: string };
  };
  //ms comment : Texts of the chapter about the views
  readonly vues: Chapitre;
  //ms comment : Texts of the chapter about the synths
  readonly synthes: Chapitre;
  //ms comment : Texts of the chapter about the drums
  readonly batteries: Chapitre;
  //ms comment : Texts of the chapter about the decks
  readonly platines: Chapitre;
  //ms comment : Texts of the chapter about the effects
  readonly effets: Chapitre;
  //ms comment : Text: "In the box"
  readonly boiteTitre: string;
  //ms comment : List of texts, the first one is "Computer"
  readonly boite: readonly (readonly [string, string])[];
}

//ms comment : The French texts
export const STUDIO_PAGE_FR: TexteStudioPage = {
  phrase:
    'Un studio de musique électronique dans une seule fenêtre\u00a0: 46 instruments et effets faits maison, ' +
    'des clips pour chaque style de l’atlas, et de la place pour tes plugins.',
  menu: 'Menu',
  programme: 'Les 46 plugins de Sonaa Studio',
  familles: {
    synthes: 'Synthés',
    batteries: 'Batteries',
    platines: 'Platines',
    timbre: 'Timbre',
    espace: 'Espace',
    dynamique: 'Dynamique',
    outils: 'Outils',
  },
  rangee: 'Les plugins, à leur vraie taille',
  precedent: 'Plugin précédent',
  suivant: 'Plugin suivant',
  plugins: {
    limbo: 'Des nappes et des drones qui changent pendant des minutes.',
    wave: 'Tables d’ondes, FM, samples et grains\u00a0: quatre oscillateurs et 245 tables.',
    bass: 'Vingt styles de basses, du sub au dubstep, chacun avec sa propre face. Un clic, et le son est prêt.',
    touch: 'Chaque doigt a son propre son. Fait pour les claviers MPE, il se joue aussi sans.',
    'drum-box': 'Seize pistes, vingt-six machines de synthèse à marier à tes samples, 64 pas et huit effets.',
    cargo: 'Soixante-quatre pads, et dans chacun un instrument et ses effets.',
    decks: 'Deux platines, un mixer et un looper dans une piste.',
    arp: 'Tiens un accord\u00a0: il en fait une suite, avec son synthé et ses effets.',
    patch: 'Relie des modules et fabrique ton instrument, jusqu’aux images qui bougent avec le son.',
    tandem: 'Le synthé de tous les jours\u00a0: deux oscillateurs, deux filtres, et six gestes pour tout changer.',
    vintage: 'Six synthés d’époque, chacun avec sa façade, ses vrais boutons et ses filtres.',
    filter: 'Un égaliseur qui bouge\u00a0: 24 filtres, quatre LFO et trois façons de traiter la phase.',
    disto: 'Trois étages et 22 circuits, de la lampe tiède au signal en ruine.',
    reverb: 'De la petite pièce à la cathédrale, et une gated reverb pour les caisses.',
    sampler: 'Un son joué au clavier, d’un coup ou coupé en tranches, ou plusieurs répartis sur les touches. Et huit effets.',
    comp: 'Quatre compresseurs à la suite, chacun avec son caractère.',
    hell: 'Un écho qui change de hauteur à chaque tour.',
    delay: 'Des échos de bande calés au tempo, avec leur chorus et leur réverbe, jusqu’au gel.',
    multiband: 'Cinq bandes, et un seuil à tirer dans chacune.',
    vocoder: 'La forme d’une voix, posée sur un accord.',
    resonator: 'Ton son fait vibrer des cordes, des tubes ou des cloches accordés.',
    editor: 'Un morceau entier\u00a0: sa boucle, ses quatre voix, au tempo de la session.',
    glitch: 'Une grille où l’on pose des blocs\u00a0: dix effets coupent, répètent et tordent le son en rythme.',
    punch: 'Plus d’attaque, ou moins de queue.',
    duck: 'La basse s’efface sous le kick, selon la courbe que tu dessines.',
    kick: 'Une grosse caisse en quatre couches, sa hauteur et son volume dessinés sur l’onde.',
    snare: 'Une caisse claire que l’on voit jouer, avec sa gated reverb.',
    hat: 'Des charleys, blancs, roses ou métalliques.',
    clap: 'Des mains plus ou moins ensemble, et leur salle.',
    tom: 'Des toms qui tombent, de la peau au laser.',
    cymbal: 'Crash, ride et splash, du métal qui tient.',
    bell: 'Cloches, claves et cowbells.',
    perc: 'Des percussions FM, du bongo au zap.',
    'one-shot': 'Un son, une frappe, et neuf effets dans sa lecture.',
    tuner: 'Tes playlists, écoutées dans une piste.',
    chorus: 'Six machines, du chorus discret au haut-parleur qui tourne.',
    phaser: 'Phaser et flanger, et deux modes qui montent ou descendent sans fin.',
    autopan: 'Le son va de gauche à droite, calé au tempo.',
    autoshift: 'Une voix juste, transposée, ou franchement robot.',
    notes: 'Une note devient un accord, une gamme ou un écho.',
    gate: 'Une porte qui s’ouvre au volume, ou sur des notes.',
    clipper: 'Il coupe les crêtes et ne touche à rien d’autre.',
    limiter: 'Le dernier étage\u00a0: rien ne passe le plafond.',
    scope: 'L’onde, le cercle, le spectre et le relief de ce que tu entends.',
    utility: 'Largeur, phase, gain, basses en mono\u00a0: ce qu’il faut partout.',
    'patch-fx': 'Le même atelier que Patch, pour fabriquer un effet.',
  },
  slogans: {
    limbo: 'Un accord, et dix minutes de voyage.',
    wave: 'Des ondes à tordre.',
    bass: 'Le grave, tout de suite.',
    touch: 'Cinq doigts, cinq sons.',
    tandem: 'Le premier qu’on ouvre.',
    vintage: 'Le vieux son, sans la poussière.',
    arp: 'Il joue le reste.',
    patch: 'Le synthé qui n’existe pas encore.',
    'drum-box': 'La boîte qui cogne.',
    cargo: 'Charge, tout rentre.',
    decks: 'Mixe dans ton morceau.',
    sampler: 'Coupe, mélange, rejoue.',
    editor: 'Sors la voix. Garde la boucle.',
    filter: 'Il ne tient pas en place.',
    disto: 'Du tiède au détruit.',
    reverb: 'Plus grand que la pièce.',
    hell: 'Chaque tour tombe plus bas.',
    comp: 'Serre fort, ça tient.',
  },
  pieces: { titre: 'Et huit pièces', texte: 'Kick, Snare, Hat, Clap, Tom, Cymbal, Bell et Perc, sans un seul sample.' },
  habits: {
    titre: 'Quatre Rétro',
    texte: 'La même session, quatre habits. Tu choisis le tien dans un menu, sans arrêter la musique.',
    noms: ['Brun et ruban', 'Bleu nuit', 'Crème', 'Vert sapin'],
  },
  fenetre: {
    titre: 'Inscris-toi à la bêta.',
    texte: 'Elle est gratuite, le 2 janvier, sur Mac et Windows. Le lien arrive dans ta boîte, et ton compte SONAA ouvre le logiciel.',
    jours: (n) => (n === 1 ? 'jour avant la sortie' : 'jours avant la sortie'),
    adresse: 'Ton adresse courriel',
    motDePasse: (n) => `Mot de passe (${n} caractères au moins)`,
    bouton: 'S’inscrire à la bêta',
    envoi: 'Un instant',
    accord:
      'En t’inscrivant, tu crées ton compte SONAA et tu acceptes de recevoir par courriel l’annonce de la sortie et les ' +
      'nouvelles de Sonaa Studio, envoyées par SONAA, à Montréal (bonjour@sonaa.ca). Chaque envoi a son lien pour te désabonner.',
    merciTitre: 'C’est fait.',
    merciTexte: (adresse) => `Ton compte SONAA est prêt. Le jour de la sortie, un courriel part vers ${adresse}.`,
    merciDeja: (adresse) =>
      `Tu as déjà un compte SONAA, c’est lui qui ouvrira le logiciel. Le jour de la sortie, un courriel part vers ${adresse}.`,
    dejaConnecte: (adresse) => `Ton compte SONAA est déjà prêt. Un clic, et le lien de la bêta gratuite part vers ${adresse} le 2 janvier.`,
    erreurAdresse: 'Cette adresse ne semble pas complète.',
    erreurReseau: 'Ça n’a pas marché. Réessaie dans un instant, ou écris à bonjour@sonaa.ca.',
    fermer: 'Fermer',
    stopTitre: 'Ne plus recevoir nos courriels\u00a0?',
    stopTexte: 'Ton adresse sort de la liste de Sonaa Studio.',
    stopBouton: 'Me désabonner',
    stopFait: 'C’est fait.',
    stopFaitTexte: 'Tu ne recevras plus rien de cette liste.',
  },
  attente: {
    onglet: 'Liste du Studio',
    compte: (n) => (n < 2 ? `${n} personne attend Sonaa Studio` : `${n} personnes attendent Sonaa Studio`),
    regle:
      'Elles ont accepté de recevoir l’annonce de la sortie et les nouvelles du Studio, rien d’autre. ' +
      'Chaque envoi doit porter le lien de désabonnement de la personne\u00a0: il est dans le fichier.',
    vide: 'Personne pour l’instant.',
    langue: 'Langue',
    copier: 'Copier les adresses',
    copie: 'Copié',
    csv: 'Télécharger le fichier (CSV)',
  },
  sortie: {
    fermee: 'Les téléchargements sont fermés',
    ouverte: (quand) => `Les téléchargements sont ouverts depuis le ${quand}`,
    aucun: 'aucune',
    paquetsPrets: (mac, windows) => `L’app est prête\u00a0: Mac ${mac}, Windows ${windows}.`,
    paquetsManquent: (mac, windows, minimum) => `Il faut une version plus récente en ligne, ${minimum} au moins. En ce moment\u00a0: Mac ${mac}, Windows ${windows}.`,
    cleManque: 'Le courriel ne peut pas partir\u00a0: il manque la clé de Resend dans Supabase (RESEND_API_KEY).',
    lettrePrete: (n) => `Le courriel de sortie est prêt, il ira à ${n} personnes.`,
    lettreEnCours: 'Le courriel de sortie est en train de partir.',
    lettreRatee: 'Le courriel de sortie n’est pas parti.',
    lettrePartie: (n, quand) => `Le courriel de sortie est parti à ${n} personnes le ${quand}.`,
    activer: 'Activer la bêta',
    activation: 'Ça part\u2026',
    renvoyer: 'Envoyer le courriel',
    confirmer: (n) => `Ouvrir les téléchargements et envoyer le courriel à ${n} personnes\u00a0? Un courriel parti ne revient pas.`,
    confirmerLiens: 'Rouvrir les téléchargements\u00a0? Le courriel est déjà parti, il ne repartira pas.',
    activee: 'La bêta est ouverte.',
    essai: 'M’envoyer un essai',
    essaiParti: 'L’essai est parti, regarde ta boîte de réception.',
    refermer: 'Refermer les téléchargements',
    confirmerRefermer: 'Retirer les liens de téléchargement du site\u00a0?',
    refermee: 'Les liens sont retirés du site.',
    erreurs: {
      paquets: 'L’app en ligne est trop vieille, rien n’est parti.',
      cle: 'Il manque la clé de Resend, rien n’est parti.',
      en_cours: 'Le courriel est déjà en train de partir.',
      lettre: 'Le courriel n’est pas parti. Réessaie\u00a0: personne ne le recevra deux fois.',
      moderation: 'Ce bouton est réservé à la modération.',
      panne: 'Ça n’a pas marché. Réessaie dans un instant.',
    },
  },
  beta: {
    onglet: 'Bêta du Studio',
    ouverte: (jour) => `L’app marche jusqu’au ${jour}`,
    finie: (jour) => `La bêta est finie depuis le ${jour}`,
    eteinte: 'La bêta est éteinte',
    regle:
      'Un changement compte au prochain lancement de l’app, jamais pendant que quelqu’un joue. Une fois finie, ' +
      'l’app ouvre, enregistre et exporte toujours les projets déjà commencés.',
    eteindre: 'Éteindre pour tout le monde',
    rallumer: 'Rallumer',
    confirmer: 'Éteindre la bêta pour tout le monde\u00a0?',
    garde: 'C’est enregistré.',
    dateFausse: 'Choisis une date.',
    dernierJour: 'Dernier jour de la bêta, à Montréal',
    versionMin: 'Plus vieille version permise, le dernier nombre (0\u00a0: toutes)',
    messageFr: 'Message en français',
    messageEn: 'Message en anglais',
    boutonFr: 'Mot du bouton en français',
    boutonEn: 'Mot du bouton en anglais',
    lien: 'Page ouverte par le bouton',
    enregistrer: 'Enregistrer',
    compte: (n) => (n === 0 ? 'Personne n’a encore ouvert la bêta' : n === 1 ? '1 personne a ouvert la bêta' : `${n} personnes ont ouvert la bêta`),
    version: 'Version',
    vu: 'Dernière ouverture',
    retours: 'Messages envoyés',
    couper: 'Éteindre',
  },
  licence: {
    titre: 'Ta licence de Sonaa Studio',
    fermee: 'Sonaa Studio n’est pas encore en vente.',
    achat: 'Sonaa Studio est à toi pour toujours.',
    cadeau: 'Sonaa Studio est à toi pour toujours. Merci pour ton aide pendant la bêta.',
    essai: (jour) => `Ton essai gratuit va jusqu’au ${jour}.`,
    essaiFini: 'Ton essai gratuit est fini. Tes projets s’ouvrent, s’enregistrent et s’exportent toujours.',
    sans: (jours) => `Essaie-le gratuitement pendant ${jours} jours, ou achète-le une fois pour toutes.`,
    moitie: (prix) => `Moitié prix parce que tu as essayé la bêta (${prix} pour les autres).`,
    comprend: (postes) => `Un seul paiement, pas d’abonnement, sur ${postes} de tes ordinateurs, Mac ou Windows.`,
    acheter: 'Acheter Sonaa Studio',
    postes: (n, max) => `${n} de tes ${max} ordinateurs`,
    postesAide: 'Un ordinateur s’ajoute tout seul quand tu y ouvres Sonaa Studio.',
    ordinateur: 'Ordinateur',
    retirer: 'Retirer',
    retirerSur: 'Retirer cet ordinateur\u00a0? Sonaa Studio s’y arrêtera dans les 35 jours.',
    merci: 'Merci\u00a0! Retourne dans Sonaa Studio, il s’ouvre tout seul.',
    pasPaye: 'Le paiement n’est pas passé. Rien n’a été pris.',
    panne: 'Impossible pour l’instant. Réessaie dans un moment.',
  },
  vente: {
    ouverte: 'La vente est ouverte',
    fermee: 'La vente est fermée',
    regle: (jours, postes) =>
      `Essai gratuit de ${jours} jours, ${postes} ordinateurs par licence, moitié prix pour ceux qui ont ouvert la bêta avant sa fin.`,
    ouvrir: 'Ouvrir la vente',
    fermer: 'Fermer la vente',
    confirmer: (prix) => `Ouvrir la vente à ${prix}\u00a0?`,
    prix: 'Prix normal, dans chaque monnaie (vide\u00a0: pas décidé)',
    devise: 'Monnaie',
    usd: 'Dollars américains',
    cad: 'Dollars canadiens',
    eur: 'Euros',
    rembourser: 'Rembourser',
    rembourserSur: (courriel, prix) => `Rembourser ${prix} à ${courriel} et retirer son accès\u00a0? Ça ne s’annule pas.`,
    rembourse: (courriel) => `${courriel} est remboursé et n’a plus accès à Sonaa Studio.`,
    rembourseGarde: (courriel) => `${courriel} est remboursé, mais garde l’accès : une autre licence est encore active.`,
    rembourseRate: 'Le remboursement n’a pas pu être confirmé. Réessaie\u00a0: Stripe ne rembourse jamais deux fois.',
    prixFaux: 'Écris les trois prix, par exemple 20 ou 19,50.',
    prixDabord: 'Écris et enregistre d’abord les trois prix.',
    compte: (n) => (n === 0 ? 'Personne n’a encore de licence' : n === 1 ? '1 licence' : `${n} licences`),
    genre: 'Payé',
    cadeau: 'Cadeau',
    le: 'Depuis',
    postes: 'Ordinateurs',
    retirer: 'Retirer',
    rendre: 'Rendre',
    retirerSur: (courriel) => `Retirer la licence de ${courriel}\u00a0?`,
    offrir: 'Offrir à vie',
    offrirSur: (courriel) => `Offrir Sonaa Studio à vie à ${courriel}\u00a0?`,
    offert: (courriel) => `Sonaa Studio est offert à ${courriel}.`,
  },
  retours: {
    compte: (n) => (n === 0 ? 'Tout est réglé' : n === 1 ? '1 message à régler' : `${n} messages à régler`),
    vide: 'Aucun message pour l’instant. Ils arrivent depuis Sonaa Studio, menu Aide.',
    message: 'Message',
    version: 'Version et ordinateur',
    auteur: 'De',
    recu: 'Reçu le',
    regler: 'Réglé',
    rouvrir: 'Rouvrir',
    sujet: 'Ton message sur Sonaa Studio',
    genres: { bogue: 'Bogue', changement: 'Changement' },
  },
  vues: {
    titre: 'Live et Track',
    texte:
      'Dans Live, tu lances des clips et tu cherches. Dans Track, tu montes le morceau de l’intro à ' +
      'l’outro, avec son automation et ses prises. La touche Tab passe de l’un à l’autre, et la musique continue.',
  },
  synthes: {
    titre: 'Synthés',
    texte:
      'Huit synthés, du drone qui évolue pendant dix minutes à la basse prête en un clic. ' +
      'Wave, Tandem et Touch lisent le MPE\u00a0: chaque doigt a son geste.',
  },
  batteries: {
    titre: 'Batteries',
    texte:
      'Drum Box, c’est la boîte à rythmes et ses seize pistes. Cargo, c’est ton kit à toi\u00a0: ce que tu ' +
      'veux sur chaque pad, à partir de 37 kits. Et huit pièces à prendre une par une, sans un seul sample.',
  },
  platines: {
    titre: 'Platines',
    texte:
      'Decks pose deux platines dans une piste, et ce que tu mixes s’enregistre dans le morceau. ' +
      'Editor tire des boucles d’un titre entier. Sampler joue le reste au clavier.',
  },
  effets: {
    titre: 'Effets',
    texte:
      'Vingt-trois effets où tout se tire à la souris, et où la courbe à l’écran est celle qu’on entend. ' +
      'Chaque réglage peut suivre un LFO, une enveloppe ou une autre piste.',
  },
  boiteTitre: 'Dans la boîte',
  boite: [
    ['Ordinateur', 'Mac Apple ou Intel (macOS 11 et plus), ou PC sous Windows 10 ou 11.'],
    ['Tes plugins', 'VST3 et CLAP, et Audio Units sur Mac.'],
    ['Sons', '301 sons et boucles, tous joués par les instruments de Sonaa Studio.'],
    ['Clips', 'Les 257 styles de l’atlas, de la batterie à l’ambiance, à glisser dans une piste.'],
    ['Machines', 'Tes synthés et boîtes à rythmes jouent en MIDI, calés sur la session.'],
    ['Export', 'WAV, AIFF et FLAC, en un fichier ou piste par piste.'],
    ['Langues', 'Français, anglais et espagnol.'],
  ],
};

//ms comment : The English texts
export const STUDIO_PAGE_EN: TexteStudioPage = {
  phrase:
    'An electronic music studio in a single window: 46 instruments and effects of our own, ' +
    'clips for every style in the atlas, and room for your plugins.',
  menu: 'Menu',
  programme: 'The 46 Sonaa Studio plugins',
  familles: {
    synthes: 'Synths',
    batteries: 'Drums',
    platines: 'Decks',
    timbre: 'Tone',
    espace: 'Space',
    dynamique: 'Dynamics',
    outils: 'Tools',
  },
  rangee: 'The plugins, at their real size',
  precedent: 'Previous plugin',
  suivant: 'Next plugin',
  plugins: {
    limbo: 'Pads and drones that keep changing for minutes.',
    wave: 'Wavetables, FM, samples and grains: four oscillators and 245 tables.',
    bass: 'Twenty bass styles, from sub to dubstep, each with a panel of its own. One click and the sound is ready.',
    touch: 'Every finger gets its own sound. Made for MPE keyboards, playable without one.',
    'drum-box': 'Sixteen tracks, twenty-six synth engines to blend with your samples, 64 steps and eight effects.',
    cargo: 'Sixty-four pads, each with its own instrument and effects.',
    decks: 'Two decks, a mixer and a looper inside a track.',
    arp: 'Hold a chord and it turns it into a sequence, with its own synth and effects.',
    patch: 'Wire modules together and build your own instrument, right up to visuals that move with the sound.',
    tandem: 'The everyday synth: two oscillators, two filters, and six gestures that change everything.',
    vintage: 'Six synths from another era, each with its own front panel, real knobs and filters.',
    filter: 'An equalizer that moves: 24 filters, four LFOs and three phase modes.',
    disto: 'Three stages and 22 circuits, from a warm tube to a ruined signal.',
    reverb: 'From a small room to a cathedral, plus a gated reverb for snares.',
    sampler: 'One sound played on the keys, in one shot or cut into slices, or several spread across the keys. Plus eight effects.',
    comp: 'Four compressors in a row, each with its own character.',
    hell: 'An echo that shifts pitch on every pass.',
    delay: 'Tape echoes locked to the tempo, with their own chorus and reverb, all the way to freeze.',
    multiband: 'Five bands, and a threshold to drag in each one.',
    vocoder: 'The shape of a voice, laid over a chord.',
    resonator: 'Your sound sets tuned strings, tubes or bells ringing.',
    editor: 'A whole track: its loop, its four stems, at the tempo of the session.',
    glitch: 'A grid you drop blocks on: ten effects cut, repeat and bend the sound in time.',
    punch: 'More attack, or less tail.',
    duck: 'The bass steps aside for the kick, along the curve you draw.',
    kick: 'A kick in four layers, its pitch and volume drawn right on the wave.',
    snare: 'A snare you can watch being played, with its own gated reverb.',
    hat: 'Hi-hats, white, pink or metallic.',
    clap: 'Hands more or less together, and the room around them.',
    tom: 'Falling toms, from skin to laser.',
    cymbal: 'Crash, ride and splash, metal that holds.',
    bell: 'Bells, claves and cowbells.',
    perc: 'FM percussion, from bongo to zap.',
    'one-shot': 'One sound, one hit, and nine effects in its playback.',
    tuner: 'Your playlists, played inside a track.',
    chorus: 'Six machines, from a discreet chorus to a spinning speaker.',
    phaser: 'Phaser and flanger, and two modes that rise or fall forever.',
    autopan: 'The sound travels left to right, locked to the tempo.',
    autoshift: 'A voice in tune, transposed, or plainly robotic.',
    notes: 'One note becomes a chord, a scale or an echo.',
    gate: 'A gate that opens on volume, or on notes.',
    clipper: 'It cuts the peaks and touches nothing else.',
    limiter: 'The last stage: nothing gets past the ceiling.',
    scope: 'The wave, circle, spectrum and relief of what you hear.',
    utility: 'Width, phase, gain, mono bass: what every track needs.',
    'patch-fx': 'The same workshop as Patch, for building an effect.',
  },
  slogans: {
    limbo: 'One chord, and ten minutes of travel.',
    wave: 'Waves to bend.',
    bass: 'Low end, right away.',
    touch: 'Five fingers, five sounds.',
    tandem: 'The first one you open.',
    vintage: 'The old sound, minus the dust.',
    arp: 'It plays the rest.',
    patch: 'The synth that doesn’t exist yet.',
    'drum-box': 'The box that hits hard.',
    cargo: 'Load it up, it all fits.',
    decks: 'Mix inside your track.',
    sampler: 'Slice it, shuffle it, play it back.',
    editor: 'Pull out the vocal. Keep the loop.',
    filter: 'It won’t sit still.',
    disto: 'From warm to wrecked.',
    reverb: 'Bigger than the room.',
    hell: 'Every pass falls lower.',
    comp: 'Squeeze hard, it holds.',
  },
  pieces: { titre: 'Plus eight pieces', texte: 'Kick, Snare, Hat, Clap, Tom, Cymbal, Bell and Perc, without a single sample.' },
  habits: {
    titre: 'Four Retros',
    texte: 'The same session, four looks. Pick yours from a menu, without stopping the music.',
    noms: ['Brown and ribbon', 'Night blue', 'Cream', 'Fir green'],
  },
  fenetre: {
    titre: 'Sign up for the beta.',
    texte: 'It is free, on January 2, on Mac and Windows. The link lands in your inbox, and your SONAA account opens the app.',
    jours: (n) => (n === 1 ? 'day until release' : 'days until release'),
    adresse: 'Your email address',
    motDePasse: (n) => `Password (at least ${n} characters)`,
    bouton: 'Sign up for the beta',
    envoi: 'One moment',
    accord:
      'By signing up, you create your SONAA account and agree to receive the release announcement and Sonaa Studio news by ' +
      'email, sent by SONAA, in Montreal (bonjour@sonaa.ca). Every email has its own unsubscribe link.',
    merciTitre: 'You’re in.',
    merciTexte: (adresse) => `Your SONAA account is ready. On release day, an email goes out to ${adresse}.`,
    merciDeja: (adresse) =>
      `You already have a SONAA account, and it will open the app. On release day, an email goes out to ${adresse}.`,
    dejaConnecte: (adresse) => `Your SONAA account is ready. One click, and the free beta link goes out to ${adresse} on January 2.`,
    erreurAdresse: 'This address looks incomplete.',
    erreurReseau: 'That didn’t work. Try again in a moment, or write to bonjour@sonaa.ca.',
    fermer: 'Close',
    stopTitre: 'Stop getting our emails?',
    stopTexte: 'Your address comes off the Sonaa Studio list.',
    stopBouton: 'Unsubscribe',
    stopFait: 'Done.',
    stopFaitTexte: 'You won’t get anything else from this list.',
  },
  attente: {
    onglet: 'Studio list',
    compte: (n) => (n === 1 ? '1 person is waiting for Sonaa Studio' : `${n} people are waiting for Sonaa Studio`),
    regle:
      'They agreed to get the release announcement and Studio news, nothing else. ' +
      'Every email must carry the person’s own unsubscribe link: it is in the file.',
    vide: 'Nobody yet.',
    langue: 'Language',
    copier: 'Copy the addresses',
    copie: 'Copied',
    csv: 'Download the file (CSV)',
  },
  sortie: {
    fermee: 'Downloads are closed',
    ouverte: (quand) => `Downloads have been open since ${quand}`,
    aucun: 'none',
    paquetsPrets: (mac, windows) => `The app is ready: Mac ${mac}, Windows ${windows}.`,
    paquetsManquent: (mac, windows, minimum) => `A newer version must be online, ${minimum} at least. Right now: Mac ${mac}, Windows ${windows}.`,
    cleManque: 'The email can’t go out: the Resend key is missing in Supabase (RESEND_API_KEY).',
    lettrePrete: (n) => `The release email is ready, it will go to ${n} people.`,
    lettreEnCours: 'The release email is going out.',
    lettreRatee: 'The release email did not go out.',
    lettrePartie: (n, quand) => `The release email went to ${n} people on ${quand}.`,
    activer: 'Open the beta',
    activation: 'Sending\u2026',
    renvoyer: 'Send the email',
    confirmer: (n) => `Open the downloads and send the email to ${n} people? A sent email can’t be taken back.`,
    confirmerLiens: 'Open the downloads again? The email already went out, it won’t be sent again.',
    activee: 'The beta is open.',
    essai: 'Send me a test',
    essaiParti: 'The test is on its way, check your inbox.',
    refermer: 'Close the downloads',
    confirmerRefermer: 'Take the download links off the site?',
    refermee: 'The links are off the site.',
    erreurs: {
      paquets: 'The app online is too old, nothing was sent.',
      cle: 'The Resend key is missing, nothing was sent.',
      en_cours: 'The email is already going out.',
      lettre: 'The email did not go out. Try again: nobody will get it twice.',
      moderation: 'This button is for moderators only.',
      panne: 'That didn’t work. Try again in a moment.',
    },
  },
  beta: {
    onglet: 'Studio beta',
    ouverte: (jour) => `The app works until ${jour}`,
    finie: (jour) => `The beta ended on ${jour}`,
    eteinte: 'The beta is off',
    regle:
      'A change counts the next time the app opens, never while someone is playing. Once it is over, the app still ' +
      'opens, saves and exports the projects already started.',
    eteindre: 'Turn off for everybody',
    rallumer: 'Turn back on',
    confirmer: 'Turn the beta off for everybody?',
    garde: 'Saved.',
    dateFausse: 'Pick a date.',
    dernierJour: 'Last day of the beta, in Montreal',
    versionMin: 'Oldest version allowed, the last number (0: all of them)',
    messageFr: 'Message in French',
    messageEn: 'Message in English',
    boutonFr: 'Button in French',
    boutonEn: 'Button in English',
    lien: 'Page the button opens',
    enregistrer: 'Save',
    compte: (n) => (n === 0 ? 'Nobody has opened the beta yet' : n === 1 ? '1 person opened the beta' : `${n} people opened the beta`),
    version: 'Version',
    vu: 'Last opened',
    retours: 'Messages sent',
    couper: 'Turn off',
  },
  licence: {
    titre: 'Your Sonaa Studio licence',
    fermee: 'Sonaa Studio is not on sale yet.',
    achat: 'Sonaa Studio is yours for good.',
    cadeau: 'Sonaa Studio is yours for good. Thank you for your help during the beta.',
    essai: (jour) => `Your free trial runs until ${jour}.`,
    essaiFini: 'Your free trial is over. Your projects still open, save and export.',
    sans: (jours) => `Try it free for ${jours} days, or buy it once and for all.`,
    moitie: (prix) => `Half price because you tried the beta (${prix} for everybody else).`,
    comprend: (postes) => `One payment, no subscription, on ${postes} of your computers, Mac or Windows.`,
    acheter: 'Buy Sonaa Studio',
    postes: (n, max) => `${n} of your ${max} computers`,
    postesAide: 'A computer adds itself when you open Sonaa Studio on it.',
    ordinateur: 'Computer',
    retirer: 'Remove',
    retirerSur: 'Remove this computer? Sonaa Studio will stop there within 35 days.',
    merci: 'Thank you! Go back to Sonaa Studio, it opens by itself.',
    pasPaye: 'The payment did not go through. Nothing was taken.',
    panne: 'Not possible right now. Try again in a moment.',
  },
  vente: {
    ouverte: 'The sale is open',
    fermee: 'The sale is closed',
    regle: (jours, postes) =>
      `Free ${jours}-day trial, ${postes} computers per licence, half price for those who opened the beta before its end.`,
    ouvrir: 'Open the sale',
    fermer: 'Close the sale',
    confirmer: (prix) => `Open the sale at ${prix}?`,
    prix: 'Normal price, in each currency (empty: not decided)',
    devise: 'Currency',
    usd: 'US dollars',
    cad: 'Canadian dollars',
    eur: 'Euros',
    rembourser: 'Refund',
    rembourserSur: (courriel, prix) => `Refund ${prix} to ${courriel} and take the access back? This cannot be undone.`,
    rembourse: (courriel) => `${courriel} was refunded and has lost access to Sonaa Studio.`,
    rembourseGarde: (courriel) => `${courriel} was refunded but keeps access: another licence is still active.`,
    rembourseRate: 'The refund could not be confirmed. Try again: Stripe never refunds twice.',
    prixFaux: 'Type the three prices, such as 20 or 19.50.',
    prixDabord: 'Type and save the three prices first.',
    compte: (n) => (n === 0 ? 'Nobody has a licence yet' : n === 1 ? '1 licence' : `${n} licences`),
    genre: 'Paid',
    cadeau: 'Gift',
    le: 'Since',
    postes: 'Computers',
    retirer: 'Take back',
    rendre: 'Give back',
    retirerSur: (courriel) => `Take back the licence of ${courriel}?`,
    offrir: 'Give for life',
    offrirSur: (courriel) => `Give Sonaa Studio for life to ${courriel}?`,
    offert: (courriel) => `Sonaa Studio was given to ${courriel}.`,
  },
  retours: {
    compte: (n) => (n === 0 ? 'Everything is sorted' : n === 1 ? '1 message to sort' : `${n} messages to sort`),
    vide: 'No messages yet. They come from Sonaa Studio, Help menu.',
    message: 'Message',
    version: 'Version and computer',
    auteur: 'From',
    recu: 'Received',
    regler: 'Sorted',
    rouvrir: 'Reopen',
    sujet: 'Your message about Sonaa Studio',
    genres: { bogue: 'Bug', changement: 'Change' },
  },
  vues: {
    titre: 'Live and Track',
    texte:
      'In Live, you launch clips and look for ideas. In Track, you lay the tune out from intro to outro, with its ' +
      'automation and its takes. The Tab key switches between them and the music keeps going.',
  },
  synthes: {
    titre: 'Synths',
    texte:
      'Eight synths, from a drone that evolves for ten minutes to a bass that is ready in one click. ' +
      'Wave, Tandem and Touch read MPE: every finger has its own gesture.',
  },
  batteries: {
    titre: 'Drums',
    texte:
      'Drum Box is the drum machine, with its sixteen tracks. Cargo is your own kit: whatever you want on every pad, ' +
      'starting from 37 kits. And eight pieces to pick one by one, without a single sample.',
  },
  platines: {
    titre: 'Decks',
    texte:
      'Decks puts two turntables inside a track, and whatever you mix is recorded into the tune. ' +
      'Editor pulls loops out of a whole song. Sampler plays the rest on the keys.',
  },
  effets: {
    titre: 'Effects',
    texte:
      'Twenty-three effects where everything drags with the mouse, and the curve on screen is the one you hear. ' +
      'Any setting can follow an LFO, an envelope or another track.',
  },
  boiteTitre: 'In the box',
  boite: [
    ['Computer', 'Apple or Intel Mac (macOS 11 and later), or a PC with Windows 10 or 11.'],
    ['Your plugins', 'VST3 and CLAP, plus Audio Units on Mac.'],
    ['Sounds', '301 sounds and loops, all played by Sonaa Studio’s own instruments.'],
    ['Clips', 'All 257 styles of the atlas, from drums to ambience, ready to drop into a track.'],
    ['Hardware', 'Your synths and drum machines play over MIDI, in time with the session.'],
    ['Export', 'WAV, AIFF and FLAC, as one file or track by track.'],
    ['Languages', 'English, French and Spanish.'],
  ],
};
