/* LES LIBELLES DES DEMOS POUR LES LABELS, en francais et en anglais.
 *
 * Ils vivent dans leur fichier et entrent dans le dictionnaire de langue.ts
 * par une seule cle, `demos`, comme la page de Sonaa Studio : deux cents lignes ajoutees
 * au meme endroit de langue.ts par deux branches font un conflit a chaque
 * fusion. Voir docs/adr/ADR-134-demos-pour-les-labels.md. */

import type { CodeErreur, Decision, StatutLabel } from '../lib/demos.ts';

//ms comment : Every text about the demos for labels
export interface TexteDemos {
  /* Les portes, en tete de l'annuaire des labels et sur une fiche. */
  //ms comment : Text: "Send a demo to labels"
  readonly porteDeposer: string;
  //ms comment : Text: "I run a label"
  readonly porteRadar: string;
  //ms comment : Text: "This label listens to demos on SONAA."
  readonly ficheEcoute: string;
  //ms comment : Text: "Send it a demo"
  readonly ficheEnvoyer: string;
  /* La page. */
  //ms comment : Text: "Demos for labels"
  readonly titre: string;
  //ms comment : Text: "Artists upload a track and pick twenty seconds. Verified labels find..."
  readonly lede: string;
  //ms comment : Text: "Submit a demo"
  readonly ongletDeposer: string;
  //ms comment : Text: "My demos"
  readonly ongletMiennes: string;
  //ms comment : Text: "Label radar"
  readonly ongletRadar: string;
  //ms comment : Text: "The database is unavailable right now. Try again in a few minutes."
  readonly baseIndisponible: string;
  //ms comment : Text: "Loading..."
  readonly chargement: string;
  //ms comment : Text: "Could not load. Reload the page."
  readonly erreurLecture: string;
  //ms comment : Text: "Sign in"
  readonly seConnecter: string;
  //ms comment : Sentence shown for each error
  readonly erreur: Record<CodeErreur, string>;
  /* Le depot. */
  //ms comment : Text: "Sign in to submit a demo. Your account lets you follow who listens..."
  readonly connexionArtiste: string;
  //ms comment : List of texts, the first one is "You upload your track and pick the twenty seconds a label hears first."
  readonly commentCaMarche: readonly string[];
  //ms comment : Text: "Drop your track here, or tap to choose a file."
  readonly zone: string;
  //ms comment : Text: "WAV, FLAC, MP3, M4A or OGG, 200 MB at most."
  readonly zoneFormats: string;
  //ms comment : Text: "Browsers cannot play this format. Export to WAV, FLAC or MP3."
  readonly formatRefuse: string;
  //ms comment : Text: "This file is over 200 MB. Export it to FLAC or MP3 320."
  readonly tropLourd: string;
  //ms comment : Text: "Change file"
  readonly changerFichier: string;
  //ms comment : Text: "Tap the waveform to place the twenty-second clip labels hear first."
  readonly extraitAide: string;
  //ms comment : Text that changes with its values, such as "Clip from ... to ..."
  readonly extraitDe: (debut: string, fin: string) => string;
  //ms comment : Text: "Play the clip"
  readonly ecouterExtrait: string;
  //ms comment : Text: "Play it all"
  readonly ecouterTout: string;
  //ms comment : Text: "Pause"
  readonly pause: string;
  //ms comment : Text: "Seek in the track"
  readonly avancer: string;
  //ms comment : Text: "Track title"
  readonly champTitre: string;
  //ms comment : Text: "Artist name"
  readonly champArtiste: string;
  //ms comment : Text: "Styles, three at most, so the right labels find it"
  readonly champStyles: string;
  //ms comment : Text: "BPM"
  readonly champBpm: string;
  //ms comment : Text: "Key (Camelot)"
  readonly champTonalite: string;
  //ms comment : Text: "I don't know"
  readonly tonaliteInconnue: string;
  //ms comment : Text: "8A is A minor, 8B is C major."
  readonly aideTonalite: string;
  //ms comment : Text: "A word about the track"
  readonly champDescription: string;
  //ms comment : Text: "Its story, the gear, whether it came out elsewhere."
  readonly aideDescription: string;
  //ms comment : Text: "Contact"
  readonly champContact: string;
  //ms comment : Text: "Email, SoundCloud or Instagram. Only a label that shortlists your..."
  readonly aideContact: string;
  //ms comment : Text: "Where to send it"
  readonly destinations: string;
  //ms comment : Text: "To the radar"
  readonly auRadar: string;
  //ms comment : Text: "Every verified label can play it and filter it by style."
  readonly auRadarAide: string;
  //ms comment : Text: "And privately to"
  readonly enPrive: string;
  //ms comment : Text: "No label listens to demos here yet. The radar is waiting for them."
  readonly aucunLabelOuvert: string;
  //ms comment : Text: "A word for the labels you picked"
  readonly champMessage: string;
  //ms comment : Text: "This track is mine, and I have the right to offer it to labels."
  readonly droits: string;
  //ms comment : Text: "Send the demo"
  readonly envoyer: string;
  //ms comment : Text that changes with its values, such as "Uploading, ...%"
  readonly envoi: (pourcent: number) => string;
  //ms comment : Text: "Demo sent. My demos will show when a label plays or shortlists it."
  readonly envoyee: string;
  //ms comment : Text: "See my demos"
  readonly voirMiennes: string;
  //ms comment : Text that changes with its values, such as "These sends did not go through: .... The demo is uploaded, you can..."
  readonly refuses: (noms: string) => string;
  //ms comment : Text: "Choose a file."
  readonly choisirFichier: string;
  //ms comment : Text: "Choose at least one style."
  readonly choisirStyle: string;
  //ms comment : Text: "Choose the radar or at least one label."
  readonly choisirDestination: string;
  /* Mes demos. */
  //ms comment : Text: "You have not submitted a demo yet."
  readonly aucuneDemo: string;
  //ms comment : Text: "Submit a demo"
  readonly deposerUne: string;
  //ms comment : Text: "Sent:"
  readonly envoyeeA: string;
  //ms comment : Text: "radar"
  readonly radar: string;
  //ms comment : Name of each decision, for the artist
  readonly decisionArtiste: Record<Decision, string>;
  //ms comment : Text: "No label has played it yet."
  readonly personneEncore: string;
  //ms comment : Text: "Also send to"
  readonly envoyerAussi: string;
  //ms comment : Text: "Choose"
  readonly envoyerAussiChoisir: string;
  //ms comment : Text: "Remove the demo"
  readonly supprimer: string;
  //ms comment : Text: "Remove this demo? Labels will no longer be able to play it."
  readonly confirmerSuppression: string;
  //ms comment : Text that changes with its values, such as "Submitted ..."
  readonly deposeeLe: (date: string) => string;
  /* Le radar. */
  //ms comment : Text: "Sign in to open your label's radar."
  readonly connexionLabel: string;
  //ms comment : List of texts, the first one is "The radar gathers the demos submitted on SONAA, sorted by style, each..."
  readonly radarIntro: readonly string[];
  //ms comment : Text: "Represent a label"
  readonly demandeTitre: string;
  //ms comment : Text: "Tell us which label you represent and how to check it. The radar..."
  readonly demandeIntro: string;
  //ms comment : Text: "Label"
  readonly champLabel: string;
  //ms comment : Text: "Search the directory. If it is not there, type its name."
  readonly aideLabel: string;
  //ms comment : Text that changes with its values, such as "Use "...", not in the directory"
  readonly labelHorsAnnuaire: (nom: string) => string;
  //ms comment : Text: "Your role"
  readonly champRole: string;
  //ms comment : Text: "Founder, A&R, artistic director."
  readonly aideRole: string;
  //ms comment : Text: "How to check it"
  readonly champPreuve: string;
  //ms comment : Text: "An email at the label's domain, a page that names you, a Discogs or..."
  readonly aidePreuve: string;
  //ms comment : Text: "The styles the label listens to"
  readonly champStylesLabel: string;
  //ms comment : Text: "Request access"
  readonly demander: string;
  //ms comment : Text: "Request sent. The radar will open here once it is checked."
  readonly demandeEnvoyee: string;
  //ms comment : Name of each state of a label account
  readonly statut: Record<StatutLabel, string>;
  //ms comment : Text: "Withdraw"
  readonly retirerDemande: string;
  //ms comment : Text: "My labels"
  readonly mesLabels: string;
  //ms comment : Text that changes with its values, such as "... radar"
  readonly radarDe: (label: string) => string;
  //ms comment : Text: "Represent another label"
  readonly autreLabel: string;
  //ms comment : Text: "The styles you listen to"
  readonly vosStyles: string;
  //ms comment : Text: "The radar opens on these styles, and artists see them before sending."
  readonly vosStylesAide: string;
  //ms comment : Text: "Save"
  readonly enregistrer: string;
  //ms comment : Text: "Edit"
  readonly modifier: string;
  //ms comment : Text: "Change"
  readonly changerLabel: string;
  //ms comment : Text: "Saved."
  readonly enregistre: string;
  //ms comment : Text: "Styles"
  readonly filtreStyles: string;
  //ms comment : Text: "All"
  readonly tousStyles: string;
  //ms comment : Text: "Min BPM"
  readonly filtreBpmMin: string;
  //ms comment : Text: "Max BPM"
  readonly filtreBpmMax: string;
  //ms comment : Text: "Key"
  readonly filtreTonalite: string;
  //ms comment : Text: "All"
  readonly toutesTonalites: string;
  //ms comment : Text: "Status"
  readonly filtreEtat: string;
  //ms comment : Name of each list of demos
  readonly etats: Record<'nouvelles' | 'retenues' | 'signees' | 'passees' | 'toutes', string>;
  //ms comment : Text: "Sent to us only"
  readonly seulementPrivees: string;
  //ms comment : Text that changes with its values, such as "... demos"
  readonly nDemos: (n: number) => string;
  //ms comment : Text: "No demo matches these filters."
  readonly aucuneRadar: string;
  //ms comment : Text that changes with its values, such as "Sent to ..."
  readonly privee: (label: string) => string;
  //ms comment : Text: "The artist's note"
  readonly motArtiste: string;
  //ms comment : Text: "Twenty-second clip. Shortlisting unlocks the full track."
  readonly extraitSeulement: string;
  //ms comment : Name of each decision, for the label
  readonly decisionLabel: Record<Decision, string>;
  //ms comment : Text: "Shortlist"
  readonly retenir: string;
  //ms comment : Text: "Sign"
  readonly signer: string;
  //ms comment : Text: "Pass"
  readonly passer: string;
  //ms comment : Text: "A word for the artist (optional)"
  readonly messagePourArtiste: string;
  //ms comment : Text: "Artist contact"
  readonly contactArtiste: string;
  //ms comment : Text: "The artist left no contact."
  readonly sansContact: string;
  /* La moderation. */
  //ms comment : Texts of the admin
  readonly admin: {
    readonly ongletLabels: string;
    readonly ongletDemos: string;
    readonly introLabels: string;
    readonly introDemos: string;
    readonly aucuneDemande: string;
    readonly aucuneDemo: string;
    readonly verifier: string;
    readonly refuser: string;
    readonly remettre: string;
    readonly courriel: string;
    readonly preuve: string;
    readonly role: string;
    readonly styles: string;
    readonly demandeeLe: (date: string) => string;
    readonly envois: (n: number, radar: boolean) => string;
    readonly retenues: (n: number) => string;
    readonly supprimer: string;
    readonly confirmer: string;
  };
}

//ms comment : The French texts
export const DEMOS_FR: TexteDemos = {
  porteDeposer: 'Envoyer une démo aux labels',
  porteRadar: 'Je représente un label',
  ficheEcoute: 'Ce label écoute ses démos sur SONAA.',
  ficheEnvoyer: 'Lui envoyer une démo',
  titre: 'Démos pour les labels',
  lede: 'Les artistes déposent un morceau et choisissent vingt secondes. Les labels vérifiés les trouvent par style, retiennent ce qui leur plaît et reçoivent alors le contact.',
  ongletDeposer: 'Déposer une démo',
  ongletMiennes: 'Mes démos',
  ongletRadar: 'Radar des labels',
  baseIndisponible: 'La base est indisponible pour le moment. Réessaie dans quelques minutes.',
  chargement: 'Chargement…',
  erreurLecture: 'Lecture impossible. Recharge la page.',
  seConnecter: 'Se connecter',
  erreur: {
    demos_plafond: 'Dix démos au plus par compte. Retires-en une pour en déposer une autre.',
    demos_semaine: 'Cinq démos par semaine au plus. Reviens dans quelques jours.',
    envois_mois: 'Vingt envois privés par mois au plus. Le radar, lui, reste ouvert.',
    label_ferme: 'Ce label n’écoute plus ses démos ici.',
    label_non_verifie: 'Ce compte n’est pas encore vérifié pour ce label.',
    deja_demande: 'Tu as déjà fait une demande pour ce label.',
    erreur: 'Une erreur est survenue. Réessaie.',
  },
  connexionArtiste: 'Connecte-toi pour déposer une démo. Ton compte sert à suivre qui l’écoute et qui la retient.',
  commentCaMarche: [
    'Tu déposes ton morceau, tu choisis les vingt secondes qu’un label entend en premier.',
    'Tu l’envoies au radar, que tous les labels vérifiés parcourent par style, ou en privé à un label qui écoute ici.',
    'Tu vois quand un label l’écoute. S’il la retient, il reçoit ton contact et peut t’écrire.',
  ],
  zone: 'Glisse ton morceau ici, ou touche pour choisir un fichier.',
  zoneFormats: 'WAV, FLAC, MP3, M4A ou OGG, 200 Mo au plus.',
  formatRefuse: 'Ce format ne se lit pas dans un navigateur. Exporte en WAV, FLAC ou MP3.',
  tropLourd: 'Ce fichier dépasse 200 Mo. Exporte-le en FLAC ou en MP3 320.',
  changerFichier: 'Changer de fichier',
  extraitAide: 'Touche l’onde pour placer l’extrait de vingt secondes que les labels entendront en premier.',
  extraitDe: (debut, fin) => `Extrait de ${debut} à ${fin}`,
  ecouterExtrait: 'Écouter l’extrait',
  ecouterTout: 'Écouter en entier',
  pause: 'Pause',
  avancer: 'Avancer dans le morceau',
  champTitre: 'Titre du morceau',
  champArtiste: 'Nom d’artiste',
  champStyles: 'Styles, trois au plus, pour que les bons labels la trouvent',
  champBpm: 'BPM',
  champTonalite: 'Tonalité (Camelot)',
  tonaliteInconnue: 'Je ne sais pas',
  aideTonalite: '8A est la mineur, 8B do majeur.',
  champDescription: 'Un mot sur le morceau',
  aideDescription: 'Son histoire, les machines, s’il est déjà sorti ailleurs.',
  champContact: 'Contact',
  aideContact: 'Courriel, SoundCloud ou Instagram. Seul un label qui retient ta démo le voit.',
  destinations: 'À qui l’envoyer',
  auRadar: 'Au radar',
  auRadarAide: 'Tous les labels vérifiés peuvent l’écouter et la filtrer par style.',
  enPrive: 'Et en privé à',
  aucunLabelOuvert: 'Aucun label n’écoute encore ses démos ici. Le radar les attend.',
  champMessage: 'Un mot pour les labels choisis',
  droits: 'Ce morceau est à moi, et j’ai le droit de le proposer à des labels.',
  envoyer: 'Envoyer la démo',
  envoi: (p) => `Envoi en cours, ${p} %`,
  envoyee: 'Démo envoyée. Tu verras dans Mes démos quand un label l’écoute ou la retient.',
  voirMiennes: 'Voir mes démos',
  refuses: (noms) => `Ces envois n’ont pas pu partir : ${noms}. La démo est déposée, tu peux réessayer depuis Mes démos.`,
  choisirFichier: 'Choisis un fichier.',
  choisirStyle: 'Choisis au moins un style.',
  choisirDestination: 'Choisis le radar ou au moins un label.',
  aucuneDemo: 'Tu n’as pas encore déposé de démo.',
  deposerUne: 'Déposer une démo',
  envoyeeA: 'Envoyée :',
  radar: 'radar',
  decisionArtiste: {
    ecoute: 'a écouté',
    retenu: 'l’a retenue',
    passe: 'a passé',
    signe: 'veut la signer',
  },
  personneEncore: 'Aucun label ne l’a encore écoutée.',
  envoyerAussi: 'Envoyer aussi à',
  envoyerAussiChoisir: 'Choisir',
  supprimer: 'Retirer la démo',
  confirmerSuppression: 'Retirer cette démo ? Les labels ne pourront plus l’écouter.',
  deposeeLe: (d) => `Déposée le ${d}`,
  connexionLabel: 'Connecte-toi pour ouvrir le radar de ton label.',
  radarIntro: [
    'Le radar réunit les démos déposées sur SONAA, classées par style, avec un extrait de vingt secondes choisi par l’artiste.',
    'Chaque compte label est vérifié à la main avant d’ouvrir. Retenir une démo débloque le morceau entier et le contact de l’artiste.',
  ],
  demandeTitre: 'Représenter un label',
  demandeIntro: 'Dis-nous quel label tu représentes et comment le vérifier. Le radar s’ouvre dès que la demande est validée.',
  champLabel: 'Label',
  aideLabel: 'Cherche dans l’annuaire. S’il n’y est pas, écris son nom.',
  labelHorsAnnuaire: (nom) => `Utiliser « ${nom} », absent de l’annuaire`,
  champRole: 'Ton rôle',
  aideRole: 'Fondateur, A&R, direction artistique.',
  champPreuve: 'Comment le vérifier',
  aidePreuve: 'Un courriel au domaine du label, une page où ton nom apparaît, un lien Discogs ou Bandcamp.',
  champStylesLabel: 'Les styles que le label écoute',
  demander: 'Demander l’accès',
  demandeEnvoyee: 'Demande envoyée. Le radar s’ouvrira ici dès qu’elle sera vérifiée.',
  statut: {
    demande: 'en attente de vérification',
    verifie: 'vérifié',
    refuse: 'refusé',
  },
  retirerDemande: 'Retirer',
  mesLabels: 'Mes labels',
  radarDe: (label) => `Le radar de ${label}`,
  autreLabel: 'Représenter un autre label',
  vosStyles: 'Les styles que vous écoutez',
  vosStylesAide: 'Le radar s’ouvre sur ces styles, et les artistes les voient avant d’envoyer.',
  enregistrer: 'Enregistrer',
  modifier: 'Modifier',
  changerLabel: 'Changer',
  enregistre: 'Enregistré.',
  filtreStyles: 'Styles',
  tousStyles: 'Tous',
  filtreBpmMin: 'BPM min.',
  filtreBpmMax: 'BPM max.',
  filtreTonalite: 'Tonalité',
  toutesTonalites: 'Toutes',
  filtreEtat: 'État',
  etats: {
    nouvelles: 'À écouter',
    retenues: 'Retenues',
    signees: 'Signées',
    passees: 'Passées',
    toutes: 'Toutes',
  },
  seulementPrivees: 'Envoyées à nous seulement',
  nDemos: (n) => (n === 0 ? 'Aucune démo' : n === 1 ? '1 démo' : `${n} démos`),
  aucuneRadar: 'Aucune démo ne correspond à ces filtres.',
  privee: (label) => `Envoyée à ${label}`,
  motArtiste: 'Le mot de l’artiste',
  extraitSeulement: 'Extrait de vingt secondes. Retenir débloque le morceau entier.',
  decisionLabel: {
    ecoute: 'écoutée',
    retenu: 'retenue',
    passe: 'passée',
    signe: 'signée',
  },
  retenir: 'Retenir',
  signer: 'Signer',
  passer: 'Passer',
  messagePourArtiste: 'Un mot pour l’artiste (facultatif)',
  contactArtiste: 'Contact de l’artiste',
  sansContact: 'L’artiste n’a pas laissé de contact.',
  admin: {
    ongletLabels: 'Comptes label',
    ongletDemos: 'Démos',
    introLabels: 'Les demandes de compte label. Vérifier ouvre le radar à la personne et ajoute le label à la liste de ceux qui écoutent.',
    introDemos: 'Toutes les démos déposées, avec leur auteur et leurs envois.',
    aucuneDemande: 'Aucune demande.',
    aucuneDemo: 'Aucune démo.',
    verifier: 'Vérifier',
    refuser: 'Refuser',
    remettre: 'Remettre en attente',
    courriel: 'Courriel',
    preuve: 'Preuve',
    role: 'Rôle',
    styles: 'Styles',
    demandeeLe: (d) => `Demandé le ${d}`,
    envois: (n, radar) => `${n} envoi${n > 1 ? 's' : ''}${radar ? ', au radar' : ''}`,
    retenues: (n) => `${n} fois retenue`,
    supprimer: 'Supprimer',
    confirmer: 'Supprimer cette démo et son fichier ?',
  },
};

//ms comment : The English texts
export const DEMOS_EN: TexteDemos = {
  porteDeposer: 'Send a demo to labels',
  porteRadar: 'I run a label',
  ficheEcoute: 'This label listens to demos on SONAA.',
  ficheEnvoyer: 'Send it a demo',
  titre: 'Demos for labels',
  lede: 'Artists upload a track and pick twenty seconds. Verified labels find them by style, shortlist what they like and then get the contact.',
  ongletDeposer: 'Submit a demo',
  ongletMiennes: 'My demos',
  ongletRadar: 'Label radar',
  baseIndisponible: 'The database is unavailable right now. Try again in a few minutes.',
  chargement: 'Loading…',
  erreurLecture: 'Could not load. Reload the page.',
  seConnecter: 'Sign in',
  erreur: {
    demos_plafond: 'Ten demos at most per account. Remove one to upload another.',
    demos_semaine: 'Five demos a week at most. Come back in a few days.',
    envois_mois: 'Twenty private sends a month at most. The radar stays open.',
    label_ferme: 'This label no longer listens to demos here.',
    label_non_verifie: 'This account is not verified for this label yet.',
    deja_demande: 'You already asked for this label.',
    erreur: 'Something went wrong. Try again.',
  },
  connexionArtiste: 'Sign in to submit a demo. Your account lets you follow who listens and who shortlists it.',
  commentCaMarche: [
    'You upload your track and pick the twenty seconds a label hears first.',
    'You send it to the radar, which every verified label browses by style, or privately to a label that listens here.',
    'You see when a label plays it. If it shortlists you, it gets your contact and can write to you.',
  ],
  zone: 'Drop your track here, or tap to choose a file.',
  zoneFormats: 'WAV, FLAC, MP3, M4A or OGG, 200 MB at most.',
  formatRefuse: 'Browsers cannot play this format. Export to WAV, FLAC or MP3.',
  tropLourd: 'This file is over 200 MB. Export it to FLAC or MP3 320.',
  changerFichier: 'Change file',
  extraitAide: 'Tap the waveform to place the twenty-second clip labels hear first.',
  extraitDe: (debut, fin) => `Clip from ${debut} to ${fin}`,
  ecouterExtrait: 'Play the clip',
  ecouterTout: 'Play it all',
  pause: 'Pause',
  avancer: 'Seek in the track',
  champTitre: 'Track title',
  champArtiste: 'Artist name',
  champStyles: 'Styles, three at most, so the right labels find it',
  champBpm: 'BPM',
  champTonalite: 'Key (Camelot)',
  tonaliteInconnue: 'I don’t know',
  aideTonalite: '8A is A minor, 8B is C major.',
  champDescription: 'A word about the track',
  aideDescription: 'Its story, the gear, whether it came out elsewhere.',
  champContact: 'Contact',
  aideContact: 'Email, SoundCloud or Instagram. Only a label that shortlists your demo sees it.',
  destinations: 'Where to send it',
  auRadar: 'To the radar',
  auRadarAide: 'Every verified label can play it and filter it by style.',
  enPrive: 'And privately to',
  aucunLabelOuvert: 'No label listens to demos here yet. The radar is waiting for them.',
  champMessage: 'A word for the labels you picked',
  droits: 'This track is mine, and I have the right to offer it to labels.',
  envoyer: 'Send the demo',
  envoi: (p) => `Uploading, ${p}%`,
  envoyee: 'Demo sent. My demos will show when a label plays or shortlists it.',
  voirMiennes: 'See my demos',
  refuses: (noms) => `These sends did not go through: ${noms}. The demo is uploaded, you can try again from My demos.`,
  choisirFichier: 'Choose a file.',
  choisirStyle: 'Choose at least one style.',
  choisirDestination: 'Choose the radar or at least one label.',
  aucuneDemo: 'You have not submitted a demo yet.',
  deposerUne: 'Submit a demo',
  envoyeeA: 'Sent:',
  radar: 'radar',
  decisionArtiste: {
    ecoute: 'listened',
    retenu: 'shortlisted it',
    passe: 'passed',
    signe: 'wants to sign it',
  },
  personneEncore: 'No label has played it yet.',
  envoyerAussi: 'Also send to',
  envoyerAussiChoisir: 'Choose',
  supprimer: 'Remove the demo',
  confirmerSuppression: 'Remove this demo? Labels will no longer be able to play it.',
  deposeeLe: (d) => `Submitted ${d}`,
  connexionLabel: 'Sign in to open your label’s radar.',
  radarIntro: [
    'The radar gathers the demos submitted on SONAA, sorted by style, each with a twenty-second clip picked by the artist.',
    'Every label account is checked by hand before it opens. Shortlisting a demo unlocks the full track and the artist’s contact.',
  ],
  demandeTitre: 'Represent a label',
  demandeIntro: 'Tell us which label you represent and how to check it. The radar opens as soon as the request is approved.',
  champLabel: 'Label',
  aideLabel: 'Search the directory. If it is not there, type its name.',
  labelHorsAnnuaire: (nom) => `Use “${nom}”, not in the directory`,
  champRole: 'Your role',
  aideRole: 'Founder, A&R, artistic director.',
  champPreuve: 'How to check it',
  aidePreuve: 'An email at the label’s domain, a page that names you, a Discogs or Bandcamp link.',
  champStylesLabel: 'The styles the label listens to',
  demander: 'Request access',
  demandeEnvoyee: 'Request sent. The radar will open here once it is checked.',
  statut: {
    demande: 'waiting for review',
    verifie: 'verified',
    refuse: 'declined',
  },
  retirerDemande: 'Withdraw',
  mesLabels: 'My labels',
  radarDe: (label) => `${label} radar`,
  autreLabel: 'Represent another label',
  vosStyles: 'The styles you listen to',
  vosStylesAide: 'The radar opens on these styles, and artists see them before sending.',
  enregistrer: 'Save',
  modifier: 'Edit',
  changerLabel: 'Change',
  enregistre: 'Saved.',
  filtreStyles: 'Styles',
  tousStyles: 'All',
  filtreBpmMin: 'Min BPM',
  filtreBpmMax: 'Max BPM',
  filtreTonalite: 'Key',
  toutesTonalites: 'All',
  filtreEtat: 'Status',
  etats: {
    nouvelles: 'To listen',
    retenues: 'Shortlisted',
    signees: 'Signed',
    passees: 'Passed',
    toutes: 'All',
  },
  seulementPrivees: 'Sent to us only',
  nDemos: (n) => (n === 0 ? 'No demos' : n === 1 ? '1 demo' : `${n} demos`),
  aucuneRadar: 'No demo matches these filters.',
  privee: (label) => `Sent to ${label}`,
  motArtiste: 'The artist’s note',
  extraitSeulement: 'Twenty-second clip. Shortlisting unlocks the full track.',
  decisionLabel: {
    ecoute: 'played',
    retenu: 'shortlisted',
    passe: 'passed',
    signe: 'signed',
  },
  retenir: 'Shortlist',
  signer: 'Sign',
  passer: 'Pass',
  messagePourArtiste: 'A word for the artist (optional)',
  contactArtiste: 'Artist contact',
  sansContact: 'The artist left no contact.',
  admin: {
    ongletLabels: 'Label accounts',
    ongletDemos: 'Demos',
    introLabels: 'Label account requests. Verifying opens the radar to the person and adds the label to the ones that listen.',
    introDemos: 'Every submitted demo, with its author and where it was sent.',
    aucuneDemande: 'No requests.',
    aucuneDemo: 'No demos.',
    verifier: 'Verify',
    refuser: 'Decline',
    remettre: 'Back to pending',
    courriel: 'Email',
    preuve: 'Proof',
    role: 'Role',
    styles: 'Styles',
    demandeeLe: (d) => `Requested ${d}`,
    envois: (n, radar) => `${n} send${n > 1 ? 's' : ''}${radar ? ', on the radar' : ''}`,
    retenues: (n) => `Shortlisted ${n} time${n > 1 ? 's' : ''}`,
    supprimer: 'Delete',
    confirmer: 'Delete this demo and its file?',
  },
};
