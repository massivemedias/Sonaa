/* LA LANGUE DE L'INTERFACE, decidee une fois au chargement.

   CE QUI EST TRADUIT ET CE QUI NE L'EST PAS, et la distinction est nette.

   L'INTERFACE est traduite : les boutons, les etats du lecteur, les libelles
   de navigation, tout ce que la machine dit d'elle-meme. Ces phrases sont
   ecrites ici, a la main, dans les deux langues.

   LE CORPUS NE L'EST PAS. Les 219 descriptions de genres sont un texte
   d'auteur, ecrit en francais, avec des choix de formulation qui portent des
   nuances de filiation. Les faire traduire par une machine reviendrait a
   publier sous le nom de Mika des phrases qu'il n'a pas ecrites et qu'il ne
   peut pas relire. Le projet refuse d'inventer une date ou un identifiant de
   video ; il refuse de la meme facon d'inventer sa propre prose. Les visiteurs
   dont le navigateur n'est pas en francais le lisent donc en francais, et
   l'interface le leur DIT au lieu de le laisser deviner.

   Les noms de genres ne sont pas traduits non plus : « Acid House » est un
   nom propre, pas une expression.

   AJOUTER UNE LANGUE tient en un objet de plus dans ce fichier. Le type
   force a le remplir en entier : il est impossible d'en publier un a moitie
   traduit sans que la compilation le refuse. */

import { langueDuChemin } from '../lib/chemins.ts';
import { DEMOS_EN, DEMOS_FR, type TexteDemos } from './demos.ts';
import { STUDIO_PAGE_EN, STUDIO_PAGE_FR, type TexteStudioPage } from './studio-page.ts';
import { STUDIO_SEO_EN, STUDIO_SEO_FR, type StudioSeoDict } from './studio-seo.ts';

export type Langue = 'fr' | 'en';

/* ON RESPECTE L'ORDRE DECLARE PAR LA PERSONNE, sans le corriger.

   J'avais d'abord ecrit l'inverse ici : que l'anglais en tete et le francais
   en second devait donner du francais, puisque le corpus est en francais. La
   mesure a montre que le code faisait autre chose, et c'est le code qui avait
   raison. Une liste de langues est un ordre de PREFERENCE ; la retourner
   revient a decider a la place de quelqu'un qu'il lira mieux dans sa seconde
   langue. L'avis en tete des descriptions dit ce qu'il faut savoir, et il
   suffit.

   On parcourt quand meme la liste entiere : un navigateur regle sur
   allemand puis francais recevra du francais, ce qui est bien sa preference
   parmi celles qu'on sait servir. */
/* ═══ LE CHOIX DE LA PERSONNE PASSE AVANT CELUI DE SON NAVIGATEUR ═══
 *
 * La detection reste, et elle reste en premiere position pour qui n'a rien
 * demande : c'est la meilleure supposition possible sans rien exiger. Mais
 * une supposition ne doit jamais l'emporter sur une decision. Quelqu'un qui
 * lit le francais depuis un ordinateur regle en anglais, au bureau, sur une
 * machine partagee, avait jusqu'ici le site en anglais et aucun moyen de le
 * dire.
 *
 * ON RECHARGE LA PAGE APRES LE CHOIX, ET C'EST ASSUME. Le dictionnaire est lu
 * au moment ou chaque module s'evalue : les libelles du menu, les groupes de
 * la navigation, les etiquettes du lecteur sont figes a l'import. Les rendre
 * reactifs demanderait de faire passer la langue par un contexte React et de
 * retoucher une centaine d'appels a `t`, pour un geste qu'on fait une fois
 * dans une visite. Un rechargement est honnete : il garantit qu'AUCUN
 * fragment ne reste dans l'ancienne langue, ce qu'une bascule partielle ne
 * garantit pas. L'adresse porte la route, donc on revient au meme endroit. */

const CLE_LANGUE = 'sonaa-langue';

function langueRangee(): Langue | null {
  try {
    const brut = localStorage.getItem(CLE_LANGUE);
    return brut === 'fr' || brut === 'en' ? brut : null;
  } catch {
    /* Navigation privee, stockage refuse : on retombe sur la detection. */
    return null;
  }
}

function langueDuNavigateur(): Langue {
  const liste =
    typeof navigator !== 'undefined' && Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [typeof navigator !== 'undefined' ? navigator.language : 'fr'];
  for (const l of liste) {
    const code = (l ?? '').slice(0, 2).toLowerCase();
    if (code === 'fr') return 'fr';
    if (code === 'en') return 'en';
  }
  /* Ni francais ni anglais : l'anglais porte plus loin comme langue de
     relais, et le corpus reste en francais de toute facon. */
  return 'en';
}

/* UNE PAGE SOUS /en/ EST EN ANGLAIS : c'est ce que le lien promettait a qui
   l'a suivi depuis un moteur de recherche. Le choix range garde la main. */
function langueDeLAdresse(): Langue | null {
  try {
    return typeof location !== 'undefined' && langueDuChemin(location.pathname) === 'en' ? 'en' : null;
  } catch {
    return null;
  }
}

export const langue: Langue = langueRangee() ?? langueDeLAdresse() ?? langueDuNavigateur();

/** Vrai quand la langue vient d'un choix explicite et non de la detection.
    Le selecteur s'en sert pour ne pas allumer un bouton que personne n'a
    presse : tant que rien n'est choisi, aucune des deux langues n'est
    « la sienne », meme si l'une des deux est affichee. */
export const langueEstChoisie: boolean = langueRangee() !== null;

/** Range le choix et recharge. Ne fait rien si c'est deja la langue en cours
    ET qu'elle avait ete choisie : recharger pour rien ferait clignoter la
    page sans rien changer. */
export function choisirLangue(voulue: Langue): void {
  if (voulue === langue && langueEstChoisie) return;
  try {
    localStorage.setItem(CLE_LANGUE, voulue);
  } catch {
    /* Sans stockage, le choix ne survivra pas au rechargement. On recharge
       quand meme : la page repartira sur la detection, ce qui est visible et
       donc comprehensible, alors qu'un bouton sans effet ne l'est pas. */
  }
  window.location.reload();
}

/* L'ATTRIBUT `lang` DE LA PAGE SUIT, et ce n'est pas une politesse. Il
   commande la coupure des mots, les guillemets des correcteurs, et surtout ce
   qu'un lecteur d'ecran prononce : un texte francais lu par une voix anglaise
   est litteralement incomprehensible. */
if (typeof document !== 'undefined') document.documentElement.lang = langue;

/* LA BILLETTERIE (7 decembre 2026), voir docs/adr/ADR-129-billetterie.md. */
type StatutBillets = 'brouillon' | 'en_vente' | 'termine' | 'annule';
type ResultatPorte = 'entre' | 'deja' | 'annule' | 'inconnu';
interface DictBillets {
  readonly titre: string;
  readonly ficheAcheter: string;
  readonly ficheVendre: string;
  readonly vendusPar: (organisateur: string) => string;
  readonly toutInclus: string;
  readonly taxesIncluses: string;
  readonly complet: string;
  readonly restant: (n: number) => string;
  readonly gratuit: string;
  readonly moins: string;
  readonly plus: string;
  readonly total: string;
  readonly nom: string;
  readonly courriel: string;
  readonly payer: (prix: string) => string;
  readonly reserver: string;
  readonly envoi: string;
  readonly versPaiement: string;
  readonly erreurs: Readonly<Record<string, string>>;
  readonly erreurAutre: string;
  readonly conditions: string;
  readonly introuvable: string;
  readonly chargementEchoue: string;
  readonly merciTitre: string;
  readonly merciPaye: string;
  readonly merciAttente: string;
  readonly merciGratuit: string;
  readonly voirBillet: (n: number, type: string) => string;
  readonly billetPresenter: string;
  readonly billetEntre: (heure: string) => string;
  readonly billetAnnule: string;
  readonly billetInconnu: string;
  readonly billetTaxes: (tps: string, tvq: string) => string;
  readonly billetValider: string;
  readonly billetQr: string;
  readonly orgTitre: string;
  readonly orgLede: string;
  readonly orgConnexion: string;
  readonly orgSeConnecter: string;
  readonly orgProfil: string;
  readonly orgNom: string;
  readonly orgCourriel: string;
  readonly orgTps: string;
  readonly orgTvq: string;
  readonly orgEnregistrer: string;
  readonly orgEnregistre: string;
  readonly orgStripeTitre: string;
  readonly orgStripeExplication: (exemple: string) => string;
  readonly orgStripeBrancher: string;
  readonly orgStripeReprendre: string;
  readonly orgStripePret: string;
  readonly orgStripeAttente: string;
  readonly orgStripeIndispo: string;
  readonly orgStripeExistant: string;
  readonly orgStripeRefuse: string;
  readonly orgStripeDeja: string;
  readonly orgStripeErreur: string;
  readonly orgEvenements: string;
  readonly orgNouvelle: string;
  readonly orgAucune: string;
  readonly orgModifier: string;
  readonly orgTitreSoiree: string;
  readonly orgVille: string;
  readonly orgLieu: string;
  readonly orgAdresse: string;
  readonly orgDebut: string;
  readonly orgDescription: string;
  readonly orgSoireeId: string;
  readonly orgStatut: string;
  readonly statuts: Readonly<Record<StatutBillets, string>>;
  readonly orgTypes: string;
  readonly orgTypeNom: string;
  readonly orgTypePrix: string;
  readonly orgTypeQuantite: string;
  readonly orgTypeFin: string;
  readonly orgTypeAjouter: string;
  readonly orgTypeRetirer: string;
  readonly orgCommissionDe: (prix: string) => string;
  readonly orgSauver: string;
  readonly orgFermer: string;
  readonly orgErreur: (champ: string) => string;
  readonly orgVendus: string;
  readonly orgEntres: string;
  readonly orgBrut: string;
  readonly orgCommission: string;
  readonly orgNet: string;
  readonly orgLienVente: string;
  readonly orgLienPorte: string;
  readonly orgLienPorteNote: string;
  readonly orgNouvelleCle: string;
  readonly orgExport: string;
  readonly orgCopier: string;
  readonly orgCopie: string;
  readonly porteTitre: string;
  readonly portePortier: string;
  readonly porteCamera: string;
  readonly porteArreter: string;
  readonly porteSaisie: string;
  readonly porteValider: string;
  readonly porteHorsReseau: string;
  readonly porteAttente: (n: number) => string;
  readonly porteCompteur: (entres: number, total: number) => string;
  readonly porteResultats: Readonly<Record<ResultatPorte, string>>;
  readonly porteDeja: (heure: string, par: string | null) => string;
  readonly porteCleRefusee: string;
  readonly porteSansCamera: string;
  readonly porteCharger: string;
  readonly porteListeDu: (heure: string) => string;
  /* Ajouts du 7 decembre 2026 : le niveau de Ticket Tailor. */
  readonly porteOnglets: Readonly<Record<'scan' | 'liste' | 'vente', string>>;
  readonly porteMauvaisePorte: string;
  readonly porteGroupeEntre: (n: number) => string;
  readonly porteFaireEntrerAutres: (n: number) => string;
  readonly porteFaireEntrer: string;
  readonly porteAnnulerEntree: string;
  readonly porteCameraRefusee: string;
  readonly porteLecteurExterne: string;
  readonly porteReglages: string;
  readonly porteTypesDeLaPorte: string;
  readonly porteSon: string;
  readonly porteChercher: string;
  readonly porteAucun: string;
  readonly porteInvite: string;
  readonly porteEntreA: (heure: string) => string;
  readonly porteImprimer: string;
  readonly porteType: string;
  readonly porteCode: string;
  readonly porteVenteFermee: string;
  readonly porteVenteType: string;
  readonly porteVenteQuantite: string;
  readonly porteVenteNom: string;
  readonly porteVenteAEncaisser: (montant: string) => string;
  readonly porteVenteValider: string;
  readonly porteVenteReseau: string;
  readonly porteVenteFaite: (billets: number, montant: string) => string;
  readonly porteVenteNote: string;
  readonly porteVenteEnLigne: string;
  readonly porteVenteEnLigneNote: string;
  readonly prixLibreDes: (prix: string) => string;
  readonly prixLibreMontant: string;
  readonly prixLibreTropBas: string;
  readonly enVenteLe: (date: string) => string;
  readonly places: (n: number) => string;
  readonly minimum: (n: number) => string;
  readonly codePromo: string;
  readonly codeAppliquer: string;
  readonly codeValide: (code: string) => string;
  readonly attenteTitre: string;
  readonly attenteExplication: string;
  readonly attenteValider: string;
  readonly attenteFaite: string;
  readonly retrouverLien: string;
  readonly retrouverTitre: string;
  readonly retrouverLede: string;
  readonly retrouverValider: string;
  readonly retrouverFait: string;
  readonly billetTransfere: string;
  readonly billetAgenda: string;
  readonly billetGoogle: string;
  readonly billetImprimer: string;
  readonly donnerTitre: string;
  readonly donnerExplication: string;
  readonly donnerValider: string;
  readonly donnerFait: (courriel: string) => string;
  readonly donnerRefuse: string;
  readonly orgNotifier: string;
  readonly orgChamps: Readonly<Record<string, string>>;
  readonly orgCapacite: string;
  readonly orgListeAttente: string;
  readonly orgVentePorte: string;
  readonly orgRappel: string;
  readonly orgTypePrixMin: string;
  readonly orgTypeOptions: string;
  readonly orgTypeDescription: string;
  readonly orgTypeDebut: string;
  readonly orgTypePlaces: string;
  readonly orgTypeMin: string;
  readonly orgTypeMax: string;
  readonly orgTypeApres: string;
  readonly orgTypeApresAucun: string;
  readonly orgTypePrixLibre: string;
  readonly orgTypeCache: string;
  readonly orgCodes: string;
  readonly orgCodesNote: string;
  readonly orgCode: string;
  readonly orgCodeUtilise: (n: number) => string;
  readonly orgCodeGenre: string;
  readonly orgCodeGenres: Readonly<Record<'pc' | 'fixe' | 'acces', string>>;
  readonly orgCodePc: string;
  readonly orgCodeFixe: string;
  readonly orgCodeMax: string;
  readonly orgCodeFin: string;
  readonly orgCodeTypes: string;
  readonly orgCodeDebloque: string;
  readonly orgCodeAjouter: string;
  readonly orgChercherCommande: string;
  readonly orgSources: Readonly<Record<'en_ligne' | 'invite' | 'porte' | 'manuel', string>>;
  readonly orgRemboursee: string;
  readonly orgRembourseEnPartie: (montant: string) => string;
  readonly orgValide: string;
  readonly orgStatutsBillet: Readonly<Record<'annule' | 'transfere', string>>;
  readonly orgRembourserBillet: (montant: string) => string;
  readonly orgRembourser: string;
  readonly orgRembourserConfirmer: (montant: string) => string;
  readonly orgRembourseFait: string;
  readonly orgRenvoyer: string;
  readonly orgRenvoye: string;
  readonly orgInvitesTitre: string;
  readonly orgInvitesNote: string;
  readonly orgInvitesListe: string;
  readonly orgInvitesExemple: string;
  readonly orgInvitesEnvoyer: string;
  readonly orgInvitesAjouter: (n: number) => string;
  readonly orgInvitesFait: (personnes: number, billets: number) => string;
  readonly orgAttenteTitre: (n: number) => string;
  readonly orgAttenteNote: string;
  readonly orgAttentePrevenu: (date: string) => string;
  readonly orgAttentePrevenir: string;
  readonly orgAttentePrevenus: (n: number) => string;
  readonly orgMessageTitre: string;
  readonly orgMessageNote: string;
  readonly orgMessageSujet: string;
  readonly orgMessagePour: string;
  readonly orgMessageTous: string;
  readonly orgMessageTexte: string;
  readonly orgMessageEnvoyer: string;
  readonly orgMessageFait: (n: number) => string;
  readonly orgRapport: string;
  readonly orgRapportTypes: string;
  readonly orgRapportSources: string;
  readonly orgRapportRembourse: string;
  readonly orgRapportJours: string;
  readonly orgRapportEntrees: string;
  readonly orgAnnulerTitre: string;
  readonly orgAnnulerNote: string;
  readonly orgAnnuler: string;
  readonly orgAnnulerConfirmer: string;
  readonly orgAnnulerEnCours: (n: number) => string;
  readonly orgAnnulerFait: (n: number) => string;
  readonly orgInvites: string;
  readonly orgPorte: string;
  readonly orgAttente: string;
  readonly orgAffiche: string;
  readonly orgIntegrer: string;
  readonly orgDupliquer: string;
  readonly orgCommandes: string;
  /* Ajouts du 8 decembre 2026 : la suite de Ticket Tailor. */
  readonly extras: string;
  readonly extraNote: string;
  readonly donTitre: string;
  readonly donMontant: string;
  readonly donDes: (prix: string) => string;
  readonly fraisInclus: (frais: string) => string;
  readonly questionsTitre: string;
  readonly obligatoire: string;
  readonly choisir: string;
  readonly nomsTitre: string;
  readonly conditionsOrganisateur: string;
  readonly accepterConditions: string;
  readonly infolettreCase: (organisateur: string) => string;
  readonly reporteeDe: (avant: string) => string;
  readonly autresDates: string;
  readonly ouvertureTitre: string;
  readonly ouvertureExplication: string;
  readonly ouvertureValider: string;
  readonly ouvertureFaite: string;
  readonly payerTitre: string;
  readonly payerVers: string;
  readonly payerFait: string;
  readonly extraPresenter: (type: string) => string;
  readonly extraRemis: (heure: string) => string;
  readonly billetReporte: (avant: string) => string;
  readonly porteExtraRemis: string;
  readonly porteExtraDeja: string;
  readonly porteExtra: string;
  readonly porteVenteCarte: string;
  readonly porteCarteMontrer: (montant: string) => string;
  readonly porteCarteAttente: string;
  readonly porteCartePayee: (billets: number) => string;
  readonly porteCarteExpiree: string;
  readonly porteCarteAbandonner: string;
  readonly porteCarteNote: string;
  readonly porteModeComptant: string;
  readonly porteNouvelleVente: string;
  readonly orgTypeGenre: string;
  readonly orgGenres: Readonly<Record<'billet' | 'extra' | 'don', string>>;
  readonly orgDonNote: string;
  readonly orgFrais: string;
  readonly orgFraisAbsorbes: string;
  readonly orgFraisAcheteur: string;
  readonly orgPrixAffiche: (prix: string) => string;
  readonly orgAchat: string;
  readonly orgQuestions: string;
  readonly orgQuestionLibelle: string;
  readonly orgQuestionGenre: string;
  readonly orgQuestionGenres: Readonly<Record<'texte' | 'choix' | 'case', string>>;
  readonly orgQuestionChoix: string;
  readonly orgQuestionObligatoire: string;
  readonly orgQuestionAjouter: string;
  readonly orgNomsParBillet: string;
  readonly orgConditions: string;
  readonly orgInfolettre: string;
  readonly orgMessageAchat: string;
  readonly orgRetenues: string;
  readonly orgPublierLe: string;
  readonly orgLiens: string;
  readonly orgLiensNote: string;
  readonly orgLienNom: string;
  readonly orgLienCode: string;
  readonly orgLienAjouter: string;
  readonly orgLienVues: (n: number) => string;
  readonly orgManuel: string;
  readonly orgExtras: string;
  readonly orgDons: string;
  readonly orgCarte: string;
  readonly orgReponses: string;
  readonly orgInfolettreOui: string;
  readonly orgViaLien: (code: string) => string;
  readonly orgNote: string;
  readonly orgAnnulerCommande: string;
  readonly orgAnnulerCommandeConfirmer: string;
  readonly orgAnnuleFait: string;
  readonly orgManuelleTitre: string;
  readonly orgManuelleNote: string;
  readonly orgManuelleMontant: string;
  readonly orgManuelleEnvoyer: string;
  readonly orgManuelleAjouter: string;
  readonly orgManuelleFaite: (n: number) => string;
  readonly orgPaniersTitre: (n: number) => string;
  readonly orgPaniersNote: string;
  readonly orgRelancer: string;
  readonly orgRelance: (date: string) => string;
  readonly orgRelanceFaite: string;
  readonly orgReporterTitre: string;
  readonly orgReporterNote: string;
  readonly orgReporterNouvelle: string;
  readonly orgReporter: string;
  readonly orgReporterFait: (n: number) => string;
  readonly orgReporteeDe: (date: string) => string;
  readonly orgSerieTitre: string;
  readonly orgSerieNote: string;
  readonly orgSerieCombien: string;
  readonly orgSerieFrequence: string;
  readonly orgSerieFrequences: Readonly<Record<'1' | '7' | '14' | '28', string>>;
  readonly orgSerieCreer: (n: number) => string;
  readonly orgSerieFaite: (n: number) => string;
  readonly orgProgramme: (date: string) => string;
  readonly orgAttenteOuverture: string;
  readonly orgRapportLiens: string;
  readonly orgRapportVues: string;
}

interface Dictionnaire {
  /** Les demos pour les labels, ecrites dans demos.ts. */
  readonly demos: TexteDemos;
  /** La page de Sonaa Studio, ecrite dans studio-page.ts. */
  readonly studioPage: TexteStudioPage;
  /** Les guides, familles et FAQ SEO de Sonaa Studio (studio-seo.ts). */
  readonly studioSeo: StudioSeoDict;
  readonly parcourir: string;
  readonly revenir: string;
  readonly chercherUnGenre: string;
  readonly fermerRecherche: string;
  readonly nomDunGenre: string;
  readonly aucunGenreDeCeNom: string;
  readonly retourAtlas: string;
  /** « 219 genres, 14 familles. Appuyez sur une famille. » */
  /* LA DECENNIE DE NAISSANCE D'UNE FAMILLE, sur sa tuile. Prise du plus
     ancien genre qu'elle contient. */
  readonly decennie: (d: number) => string;
  /* LE CHAPEAU DE LA PAGE DES STYLES, sous son titre d'affiche (ADR-125) :
     il remplace les trois boites a grand chiffre de la v2. Le nombre de
     morceaux arrive deja formate dans la langue du site. */
  readonly stylesChapeau: (morceaux: string) => string;
  readonly genresAppuyez: (n: number) => string;
  readonly nGenres: (n: number) => string;
  readonly nDerives: (n: number) => string;
  readonly nMorceaux: (n: number) => string;
  readonly etiquetteGenres: string;
  readonly etiquetteMorceaux: string;
  readonly bpm: (bas: number, haut: number) => string;
  readonly ecouter: string;
  readonly pause: string;
  readonly lecture: string;
  readonly morceauPrecedent: string;
  readonly morceauSuivant: string;
  readonly aucunMorceau: string;
  readonly lectureEnCours: string;
  readonly origine: string;
  readonly chargement: string;
  readonly appuyezEncoreCourt: string;
  readonly appuyezEncore: string;
  readonly pisteIllisible: string;
  readonly aPropos: string;
  readonly index: string;
  readonly navigationDuSite: string;
  readonly choixDeLangue: string;
  readonly villeLibelle: string;
  readonly nGenresSurTotal: (n: number, total: number) => string;
  readonly genresPrincipauxSur: (n: number, total: number) => string;
  readonly encoreNCaracteres: (n: number) => string;
  readonly nDerivesDirects: (n: number) => string;
  readonly derivesEtDescendance: (nom: string, d: number, total: number) => string;
  readonly releveDu: (quand: string) => string;
  readonly fondateurDeLaFamille: (famille: string) => string;
  readonly villeDattacheEnregistree: (ville: string) => string;
  readonly noteDeModeration: (note: string) => string;
  readonly nSoireesAVenir: (n: number) => string;
  readonly rienPourLaRechercheRa: (quoi: string, ville: string) => string;
  readonly rienDAnnonce: (quand: string, ville: string, style: string | null) => string;
  readonly raNeDistinguePas: string;
  readonly rechercheElargieA: (valeur: string) => string;
  readonly aucunEquivalentDe: string;
  readonly chezRaVoiciTout: string;
  readonly raNeCouvrePas: (ville: string) => string;
  readonly raNeRepondPas: string;
  readonly propositionEnregistree: string;
  readonly ouElleSoutenue: string;
  readonly propositionAccepteePasAuto: string;
  readonly toutVoir: string;
  readonly indexIntro: (familles: number, genres: number) => string;
  readonly genresDeLaFamille: (nom: string) => string;
  readonly pageDemandeConnexion: string;
  readonly pasModerateur: string;
  readonly propositionsEnAttenteTete: string;
  readonly corpusParCommit: string;
  readonly leGenre: string;
  readonly vuesParMorceau: string;
  readonly connecte: string;
  readonly enTantQue: (nom: string) => string;
  readonly sousLePseudonyme: (pseudo: string) => string;
  readonly virguleModerateur: string;
  readonly genresLeRevendiquent: (combien: number) => string;
  readonly aucuneVilleDeCeNom: (combien: number) => string;
  readonly peutLeurEchapper: string;
  readonly roleOrigine: string;
  readonly roleCanon: string;
  readonly legendeOrigine: string;
  readonly installerIosAvant: string;
  readonly partager: string;
  readonly installerIosApres: string;
  readonly compris: string;
  readonly fermerLaFiche: string;
  readonly stylesDeCetArtiste: string;
  readonly lesArtistesDuStyle: string;
  /** La provenance ET la date : un relevé sans date se lit comme une vérité
      intemporelle. */
  readonly artistesDouVientLaListe: (quand: string) => string;
  readonly moisPrecedent: string;
  readonly moisSuivant: string;
  readonly choixSurCetteMachine: string;
  readonly effacer: string;
  /** « SONAA connaît 20 villes. » Le nombre change, la phrase aussi. */
  readonly sonaaConnaitNVilles: (n: number) => string;
  readonly voirLaFiche: string;
  readonly replierLaFiche: string;
  readonly plateau: string;
  readonly ouLibelle: string;
  readonly quandLibelle: string;
  readonly combien: string;
  readonly organisePar: string;
  readonly lAnnonce: string;
  readonly pasDeDetailIci: string;
  readonly ouvrirChezLaSource: string;
  readonly jusqua: string;
  readonly echap: string;
  readonly moderationMenu: string;
  readonly deconnexion: string;
  readonly reessayer: string;
  readonly pastilleParentAutreFamille: string;
  readonly parFamille: string;
  readonly parEpoque: string;
  readonly aucunCommentaireSignale: string;
  readonly seConnecterDiscussion: string;
  readonly proposerUneTrack: string;
  readonly signalerUneCorrection: string;
  readonly lienConnexionPartiVers: string;
  readonly allerListeFamilles: string;
  readonly chaineChronologiqueCourt: string;
  readonly nonDisponibleSurCetteVersion: string;
  readonly elleAjouteLesDecisions: string;
  readonly lecteurPasCharge: string;
  readonly seConnecterPourVoter: string;
  readonly referenceEtablie: string;
  readonly medianeDe: string;
  readonly sourceIndiquee: string;
  readonly reporteeDansLeCorpus: string;
  readonly filtreSur: string;
  readonly seDeconnecter: string;
  readonly mettreAJour: string;
  readonly plusTard: string;
  readonly ecouterCourt: string;
  readonly voirSurLaCarte: string;
  readonly tuSaisDansQuelGenre: string;
  readonly choisirGenreEtProposer: string;
  readonly chercheLeGenreCiDessus: string;
  readonly artistesSepares: string;
  readonly stylesSepares: string;
  readonly aujourdhuiOnglet: string;
  readonly finDeSemaineOnglet: string;
  readonly joursSuivantsOnglet: string;
  readonly quandAujourdhui: string;
  readonly quandWeekend: string;
  readonly quandSuite: string;
  readonly ledeCalendrier: string;
  readonly changerDeVille: string;
  readonly fermerCourt: string;
  readonly tousLesStyles: string;
  readonly lectureAgenda: string;
  readonly lieuNonAnnonce: string;
  readonly ajouteeALaMain: string;
  readonly choisirTiret: string;
  /** « 4 soirées aujourd’hui à Montréal. » Le pluriel n'est pas le meme
      dans les deux langues, la phrase est donc construite ici. */
  readonly compteurSoirees: (n: number, quand: string, ville: string, reste: string) => string;
  readonly compteurRecherche: (n: number, quoi: string, ville: string) => string;
  readonly lesNpremieres: (n: number) => string;
  readonly styleAvecNombre: (n: number) => string;

  /* ═══ L'INTERFACE, TRADUITE POUR DE VRAI ═══
     Mika a teste en anglais et a vu ce qui restait en francais. Ces cent huit
     libelles etaient ecrits en dur dans vingt-trois composants : le selecteur
     de langue les traversait sans les voir. Ils passent tous par ici
     maintenant, ce qui rend le controle de type utile : il devient impossible
     d'en ajouter un dans une seule langue. */
  readonly revenirAccueil: string;
  readonly sonaaRevenirAccueil: string;
  readonly chercherUnGenreCourt: string;
  readonly chercherGenreArbre: string;
  readonly sonaaRevenirAtlas: string;
  readonly revenirAtlasCourt: string;
  readonly remonterNiveau: string;
  readonly deployerChemin: string;
  readonly replierChemin: string;
  readonly controlesNavigation: string;
  readonly chercherGenreArtisteLabel: string;
  readonly zoomArriere: string;
  readonly zoomArriereTouche: string;
  readonly ouvrirIndex: string;
  readonly aideChercher: string;
  readonly aideOuvrirGenre: string;
  readonly aideSeDeplacer: string;
  readonly aideRemonter: string;
  readonly aideVueEnsemble: string;
  readonly aideOuvrirDerives: string;
  readonly chercherSalleArtisteSoiree: string;
  readonly chercherDansAffichees: string;
  readonly unInstant: string;
  readonly choisissezVille: string;
  readonly unJour: string;
  readonly ceSoir: string;
  /* LA COLONNE DE DROITE DE LA VUE DE LECTURE. Voir ColonneLecture.tsx. */
  readonly aLireAussi: string;
  readonly ceSoirA: (ville: string) => string;
  readonly voirToutLeCalendrier: string;
  readonly demain: string;
  readonly toutesLesDates: string;
  readonly autreDate: string;
  readonly ajouterPlus: string;
  readonly surTroisMois: string;
  readonly votreProfil: string;
  readonly ilsNeCouvrentPasTout: string;
  readonly parentAutreFamille: string;
  readonly chaineChronologique: string;
  readonly ouvrirTracksEtFiche: string;
  readonly filiationDebattue: string;
  readonly identifiantDuGenre: string;
  readonly commentairesSignales: string;
  readonly fermerRouvrirCommentaires: string;
  readonly lectureDeLaFile: string;
  readonly masqueCourt: string;
  readonly placeholderCommentaire: string;
  readonly ecrireUnMessage: string;
  readonly desapprouver: string;
  readonly commentairesFermes: string;
  readonly personneNaEcrit: string;
  readonly messageRetire: string;
  readonly aSoutenirOuContester: string;
  readonly nomSurLaSortie: string;
  readonly surQuoiVousAppuyez: string;
  readonly lesPropositionsEnAttente: string;
  readonly ceQuiDoitChanger: string;
  readonly ceQuiDevraitEtreEcrit: string;
  readonly leGenreDontIlDescend: string;
  readonly choisirUnGenre: string;
  readonly votreAdresse: string;
  readonly neeDe: string;
  readonly aDonne: string;
  readonly revenirNavigation: string;
  readonly genresDansLeTemps: string;
  readonly moderation: string;
  readonly revenirAccueilTexte: string;
  readonly lesPropositions: string;
  readonly laPageDesPropositions: string;
  readonly accepterNePublieRien: string;
  readonly laFileEstVide: string;
  readonly rouvrirLecteur: string;
  readonly reglerLargeurColonne: string;
  readonly fermerLecteur: string;
  readonly profilCourt: string;
  readonly ouvrirLaRecherche: string;
  readonly artisteResultat: string;
  readonly selonSource: (source: string) => string;
  readonly sesStyles: string;
  readonly toucherUnStyle: string;
  readonly leNews: string;
  readonly ledeNews: string;
  readonly newsRayons: string;
  readonly newsTout: string;
  readonly newsProduction: string;
  readonly newsDjing: string;
  readonly newsScene: string;
  readonly toutesLesSources: string;
  readonly newsIndisponibles: string;
  readonly aucunArticle: string;
  readonly newsMisesAJour: (quand: string) => string;
  readonly newsALaUne: string;
  readonly newsEnBref: string;
  readonly lireSur: (site: string) => string;
  readonly lireLaSuiteSur: (source: string) => string;
  readonly extraitSeulement: string;
  readonly articleHorsFlux: string;
  readonly retourAuxNews: string;
  readonly articleEnLecture: string;
  readonly articleIllisible: string;
  readonly newsEtAussi: string;
  readonly newsALireEnsuite: string;
  readonly newsToutLu: string;
  readonly lesSources: string;
  readonly sourcesIntro: string;
  readonly voirSesArticles: string;
  readonly pasDeFlux: string;
  readonly ilYaMinutes: (n: number) => string;
  readonly ilYaHeures: (n: number) => string;
  readonly ilYaJours: (n: number) => string;
  readonly hier: string;
  readonly nomDunGenreOuArtiste: string;
  readonly ongletCompte: string;
  readonly ongletMixtapes: string;
  readonly ongletEvenements: string;
  readonly mesPropositions: string;
  readonly ajouterUneSoiree: string;
  readonly ajouterCourt: string;
  readonly ajouterSoireeIntro: string;
  readonly connexionPourAjouter: string;
  readonly titreLibelle: string;
  readonly dateLibelle: string;
  readonly heureLibelle: string;
  readonly salleLibelle: string;
  readonly afficheLibelle: string;
  readonly choisirUneAffiche: string;
  readonly changerLAffiche: string;
  readonly retirerLAffiche: string;
  readonly afficheAide: string;
  readonly lienBillets: string;
  readonly annonceLibelle: string;
  readonly enregistrementEnCours: string;
  readonly enregistrementImpossible: string;
  readonly ajouterLaSoiree: string;
  readonly ilFautTitreEtDate: string;
  readonly imagePourInstagram: string;
  readonly imageEnCours: string;
  readonly imagePrete: string;
  readonly imageImpossible: string;
  readonly copierLeTexteDuPost: string;
  readonly texteCopie: string;
  readonly copieImpossible: string;
  readonly retirerLaSoiree: string;
  readonly confirmerRetraitSoiree: string;
  readonly retraitImpossible: string;
  readonly mesSoirees: string;
  readonly mesSoireesIntro: string;
  readonly collerLeLien: string;
  readonly remplir: string;
  readonly lienAide: string;
  readonly remplirALaMain: string;
  readonly lectureDeLaPage: string;
  readonly ficheRemplie: (source: string) => string;
  readonly heureAVerifier: string;
  readonly dejaAuCalendrier: string;
  readonly pageIllisible: string;
  readonly lectureImpossibleLien: string;
  readonly adresseLibelle: string;
  readonly prixLibelle: string;
  readonly organisateurLibelle: string;
  readonly prixEtOrganisateur: string;
  readonly aCompleter: string;
  readonly laPage: string;
  readonly soireeAjoutee: string;
  readonly soireesAVenirTitre: string;
  readonly moderationSoireesAilleurs: string;
  readonly ouvrirLAdministration: string;
  readonly aucuneSoireeDeposee: string;
  readonly soireeDepubliee: string;
  readonly lectureImpossible: string;
  readonly sourceMembre: string;
  readonly ouvrirLecteur: string;
  readonly precedente: string;
  readonly positionDansLaTrack: string;
  readonly ouvrirSurYoutube: string;
  readonly reduireLecteur: string;
  readonly rouvrirColonneGenre: string;
  readonly arreter: string;
  readonly filiationDebattueMinuscule: string;
  readonly ficheARelire: string;
  readonly auditeursLastfm: string;
  readonly peuDocumenteLastfm: string;
  readonly ficheEnBrouillon: string;
  readonly sansLabelFondateur: string;
  readonly aucunNeProduitPlus: string;
  readonly artistesCles: string;
  readonly conventionArbre: string;
  readonly rienUneFeuille: string;
  readonly charnieres: string;
  readonly aussiRevendiquee: string;
  readonly aussiAppele: string;
  readonly votreVille: string;
  readonly aucuneVilleEnregistree: string;
  readonly soutenirProposition: string;
  readonly contesterProposition: string;
  readonly noteModerationFacultative: string;
  readonly noteModeration: string;
  readonly votreProposition: string;
  readonly proposeLe: string;
  readonly propositionAccepteeNentrePas: string;
  readonly voirTousLesGenres: string;
  readonly fileDeModeration: string;
  readonly lectureDesPropositions: string;
  readonly nouvelleVersionPrete: string;
  readonly installerSonaa: string;
  readonly surEcranAccueil: string;
  readonly revenirRecherche: string;
  readonly chercherGenreArtisteTrackLabel: string;
  readonly morceauPasDansAtlas: string;
  readonly rienNeCorrespond: string;
  readonly soireesAjouteesMain: string;
  readonly toutesLesVilles: string;
  readonly provenanceLibelle: string;
  readonly provenanceToutes: (n: number) => string;
  readonly provenanceMembres: (n: number) => string;
  readonly provenancePasses: (n: number) => string;
  readonly ajouteeParMembre: (qui: string | null) => string;
  readonly ajouteeParPasse: (source: string) => string;
  readonly chercherUneSoiree: string;
  readonly aucuneSoireeDansLaVille: string;
  readonly retirerCourt: string;
  readonly sourceMain: string;
  readonly soireesAdminIntro: string;
  readonly lesQuatorzeFamilles: string;
  readonly choisirLaVue: string;
  readonly cliquezUneVue: string;
  readonly enFrancais: string;
  readonly enAnglais: string;
  readonly chemin: string;
  /* Le seul endroit ou l'interface avoue une limite : les textes de genres
     sont en francais et ne seront pas traduits par une machine. */
  readonly texteEnFrancais: string | null;
  readonly machines: string;
  readonly sonorites: string;
  readonly labels: string;
  readonly artistes: string;
  readonly aPropSujet: string;
  readonly cettePiste: string;
  readonly lHistoire: string;
  readonly produireCeStyle: string;
  readonly coursTempo: string;
  readonly coursRythme: string;
  readonly coursBasse: string;
  readonly coursSons: string;
  readonly coursArrangement: string;
  readonly coursMix: string;
  readonly coursEtapes: string;
  readonly coursReperes: string;
  readonly coursSources: string;
  readonly coursOutils: string;
  readonly memeGenreQue: (nom: string) => string;
  readonly coursEnPreparation: string;
  readonly coursAvis: string;
  /** Le credit d'une photo de machine dont l'auteur n'est pas connu. */
  readonly auteurNonIndique: string;
  readonly lesLabels: string;
  readonly navLabels: string;
  /* Les sous-menus de la barre du haut : voir sous-menus.ts. */
  readonly menuToutesLesDates: string;
  readonly menuParMarque: string;
  readonly menuAnnuaire: string;
  readonly menuClubs: string;
  readonly menuFestivals: string;
  readonly menuSalles: string;
  readonly menuEspaces: string;
  readonly menuEcouter: string;
  readonly labelsChercher: string;
  readonly labelsTriConnus: string;
  readonly labelsTriAlpha: string;
  readonly labelsTousPays: string;
  readonly labelsAucun: string;
  readonly labelsALaUne: string;
  readonly labelsSceneQuebec: (n: number) => string;
  readonly labelsFiltreQuebec: (n: number) => string;
  readonly labelQuebecCanada: string;
  readonly labelsCarteTitre: string;
  readonly labelsCarteSousTitre: (nLabels: number, nVilles: number, nPays: number) => string;
  readonly labelsCarteVilles: string;
  readonly labelsCarteToutesVilles: (n: number) => string;
  readonly labelsCarteRetour: string;
  readonly labelsCarteSansVille: string;
  readonly labelsCarteNombre: (n: number) => string;
  readonly labelsZoneMonde: string;
  readonly labelsZoneMontreal: string;
  readonly labelsZoneAmeriques: string;
  readonly labelsZoneEurope: string;
  readonly labelsZoneAsieAfrique: string;
  readonly labelMaisonMere: (lieu: string) => string;
  readonly labelVoirSurCarte: string;
  readonly labelsTous: (n: number) => string;
  readonly labelLogoCredit: (credit: string) => string;
  readonly labelDansLeStyle: (style: string, n: number) => string;
  readonly labelTousSesMorceaux: (n: number) => string;
  readonly labelVoirLeStyle: (style: string) => string;
  readonly labelRienDansCeStyle: (style: string) => string;
  readonly labelsDuStyleAide: (label: string, style: string) => string;
  readonly tableVoie: (n: number) => string;
  readonly labelsChapeau: (n: number) => string;
  readonly labelFonde: (annee: number) => string;
  readonly labelPar: (noms: readonly string[]) => string;
  readonly labelSite: string;
  readonly labelVoirDiscogs: string;
  readonly labelLireWikipedia: string;
  readonly labelSourceDiscogs: string;
  readonly labelDansLAtlas: (n: number) => string;
  readonly labelAucunMorceau: string;
  readonly labelSortiesConnues: string;
  readonly labelSortiesAide: string;
  readonly labelDernieresSorties: string;
  readonly labelDernieresSortiesAide: string;
  readonly labelDansLesNews: string;
  readonly labelCollectionneurs: (n: number) => string;
  readonly labelStyles: string;
  readonly labelIntrouvable: string;
  readonly labelTousLesLabels: string;
  readonly rechercheLeLabel: string;
  readonly labelResultat: (n: number) => string;
  readonly coursRegleTitre: string;
  readonly coursSansTempo: string;
  readonly coursPlageBpm: (a: number, b: number) => string;
  readonly coursGrilleTitre: string;
  readonly coursGrilleAide: string;
  readonly coursEcouterMotif: (bpm: number) => string;
  readonly coursArreterMotif: string;
  readonly coursMesure: (n: number) => string;
  readonly coursMachinesTitre: string;
  readonly coursAutresOutils: string;
  readonly coursEcouterRepere: string;
  readonly tutoSonsTitre: string;
  readonly tutoSonsMode: string;
  readonly tutoEnsemble: string;
  readonly tutoEnsembleAide: string;
  readonly tutoAvecLeReste: string;
  readonly tutoSeul: string;
  readonly tutoEcouterEtape: (n: number) => string;
  readonly tutoSuivant: (nom: string) => string;
  readonly tutoToutEnsemble: string;
  readonly tutoErreur: string;
  readonly tutoALOreille: string;
  readonly tutoSpectre: string;
  readonly tutoSpectreAide: string;
  readonly tutoLeReste: string;
  readonly tutoCourbeAvant: string;
  readonly tutoVerifier: string;
  readonly tutoAllerPlusLoin: string;
  readonly tutoProvenance: string;
  readonly instrKick: string;
  readonly instrCaisse: string;
  readonly instrClap: string;
  readonly instrRim: string;
  readonly instrCharley: string;
  readonly instrCharleyOuvert: string;
  readonly instrRide: string;
  readonly instrPerc: string;
  readonly outilMachine: string;
  readonly outilPlugin: string;
  readonly outilDaw: string;
  readonly outilSamples: string;
  readonly outilMateriel: string;
  readonly laFabrication: string;
  readonly ficheTechnique: string;
  readonly tempo: string;
  readonly apparition: string;
  readonly descendance: string;
  readonly nGenresDerives: (n: number) => string;
  readonly vers: string;
  readonly motDeLAuteur: string;
  readonly positionDansLeMorceau: string;
  readonly reculer: string;
  readonly avancer: string;
  readonly seConnecter: string;
  readonly connexion: string;
  readonly fermer: string;
  readonly usageConnexion: string;
  readonly continuerGoogle: string;
  readonly continuerFacebook: string;
  readonly continuerApple: string;
  readonly exempleCourriel: string;
  readonly fournisseurIndisponible: (nom: string) => string;
  readonly ou: string;
  readonly lienParti: string;
  readonly tonAdresse: string;
  readonly envoiEnCours: string;
  readonly recevoirLien: string;
  /* Le mot de passe, et le panneau de connexion qui va avec. */
  readonly serviceIndisponible: string;
  readonly adresseInvalide: string;
  readonly identifiantsFaux: string;
  readonly courrielNonConfirme: string;
  readonly motDePasseTropCourt: (n: number) => string;
  readonly compteExiste: string;
  readonly confirmationPartie: string;
  readonly quotaCourriel: string;
  readonly motDePasse: string;
  readonly creerUnCompte: string;
  readonly creerMonCompte: string;
  readonly creerCompteUsage: string;
  readonly usageInscription: string;
  readonly ouAvecTonCourriel: string;
  readonly compteCree: string;
  readonly pasEncoreDeCompte: string;
  readonly motDePasseOublie: string;
  readonly lienALaPlace: string;
  readonly motDePasseALaPlace: string;
  readonly nouveauMotDePasse: string;
  readonly enregistrerMotDePasse: string;
  readonly motDePasseChange: string;
  readonly lienReinitParti: string;
  readonly usageEcoute: string;
  /* L'administration. */
  readonly adminMenu: string;
  readonly adminTitre: string;
  readonly adminReserve: string;
  readonly adminMembres: string;
  readonly adminMixtapes: string;
  readonly adminSoirees: string;
  readonly adminCommentaires: string;
  readonly adminArtistes: string;
  readonly adminComptes: (n: number) => string;
  readonly adminInscritLe: string;
  readonly adminDerniereConnexion: string;
  readonly adminMoyen: string;
  readonly adminArtiste: string;
  readonly adminNMixtapes: (n: number, publies: number) => string;
  readonly adminNSoirees: (n: number) => string;
  readonly adminJamais: string;
  readonly adminToutesLesMixtapes: string;
  readonly adminAucuneMixtape: string;
  readonly adminDeposePar: string;
  readonly adminConfirmerRetrait: (titre: string) => string;
  readonly adminDemandesIntro: string;
  readonly adminAucuneDemande: string;
  readonly adminLectureImpossible: string;
  readonly promesseDonnees: string;
  /* Etats du lecteur, cote moteur. */
  readonly erreurRetiree: string;
  readonly erreurNonAutorisee: string;
  readonly erreurIdentifiant: string;
  readonly erreurIllisible: string;
  readonly passageSuivant: string;
  readonly aucuneLisible: string;
  readonly sansVideo: string;
  readonly lecteurBloque: string;
  readonly lecteurIndisponible: string;
  readonly googleNonConfiguree: string;
  readonly lienPerime: string;
  readonly connexionRefusee: string;
  readonly connexionEchouee: string;

  /* ── Les sets DJ ── */
  /* TRACKS : les mixtapes et les morceaux (Mika, 26 decembre 2026, ADR-144). */
  readonly laBoutique: string;
  readonly tracksTout: string;
  readonly tracksMorceaux: string;
  readonly tracksMixtapes: string;
  readonly natureMorceau: string;
  readonly natureMixtape: string;
  readonly tracksAucunMorceau: string;
  readonly voirPlusDeTracks: string;
  readonly faitAvecStudio: string;
  readonly sonPrive: string;
  readonly sonPriveGerer: string;
  readonly choisirNature: string;
  readonly natureMorceauAide: string;
  readonly natureMixtapeAide: string;
  readonly quiPeutEcouter: string;
  readonly visibilitePublic: string;
  readonly visibilitePublicAide: string;
  readonly visibilitePrive: string;
  readonly visibilitePriveAide: string;
  readonly droitsSurLeSon: string;
  readonly sonDeposePrive: string;
  readonly pochetteDessiner: string;
  readonly pochetteAssistant: {
    readonly titre: string;
    readonly question: string;
    readonly exemple: string;
    readonly ecrire: string;
    readonly dessins: string;
    readonly couleurs: string;
    readonly auHasard: string;
    readonly dautres: string;
    readonly avecTitre: string;
    readonly proposition: (n: number, dessin: string) => string;
    readonly figures: Readonly<Record<string, string>>;
    readonly fonds: Readonly<Record<string, string>>;
  };
  readonly studioConnexion: {
    readonly titre: string;
    readonly question: (nom: string) => string;
    readonly explication: string;
    readonly oui: string;
    readonly non: string;
    readonly connexion: string;
    readonly enCours: string;
    readonly refuse: string;
    readonly rate: string;
    readonly lienAbime: string;
  };
  readonly monProfil: string;
  /* LE PROFIL ET LE MENU DU COMPTE, refaits le 18 octobre 2026. */
  readonly voirMaPagePublique: string;
  readonly villeAide: string;
  readonly villeEtiquette: string;
  readonly villeActuellement: (ville: string) => string;
  readonly retirerMaVille: string;
  readonly villeRetiree: string;
  readonly effacementImpossible: string;
  readonly regleElectronique: string;
  readonly styleRequis: string;
  readonly mesMixtapesMenu: string;
  readonly membreSonaa: string;
  readonly moderateurBadge: string;
  /* LA PAGE D'UNE MIXTAPE, sociale depuis le 18 octobre 2026 :
     MixtapeSociale.tsx et GenerateurReel.tsx. */
  readonly compteRequisMixtape: string;
  /* ═══ LES STATISTIQUES (27 octobre 2026) ═══ Voir Statistiques.tsx. */
  readonly statsInconnu: string;
  readonly statsMobile: string;
  readonly statsTablette: string;
  readonly statsOrdinateur: string;
  readonly statsPeriode: string;
  readonly statsUnAn: string;
  readonly statsNJours: (n: number) => string;
  readonly statsVsAvant: string;
  readonly statsRienEncore: string;
  readonly pagesDuSite: {
    readonly accueil: string;
    readonly mixtape: string;
    readonly artiste: string;
    readonly mixtapes: string;
    readonly marques: string;
    readonly suivis: string;
    readonly lecture: string;
    readonly news: string;
    readonly calendrier: string;
    readonly atlas: string;
    readonly labels: string;
    readonly profil: string;
    readonly admin: string;
    readonly trackid: string;
  };
  readonly statsDirect: string;
  readonly pageEtDetail: (page: string, detail: string) => string;
  readonly statsEnCeMoment: (n: number) => string;
  readonly statsNoteSite: string;
  readonly statsVisiteurs: string;
  readonly statsPagesVues: string;
  readonly statsSessions: string;
  readonly statsPagesParSession: string;
  readonly statsVisiteursParJour: string;
  readonly statsVisiteursMot: string;
  readonly statsDetailJour: (visiteurs: number, vues: number) => string;
  readonly statsPages: string;
  readonly statsSources: string;
  readonly statsPays: string;
  readonly statsVilles: string;
  readonly statsAppareils: string;
  readonly statsLangues: string;
  readonly statsMixtapesEcoutees: string;
  readonly statsMinutesCourt: (m: number) => string;
  readonly statsHeures: string;
  readonly statsPagesVuesMot: string;
  readonly statsDetailHeure: (v: number) => string;
  readonly statsMesEcoutes: string;
  readonly statsNoteArtiste: string;
  readonly statsEcoutesTotal: string;
  readonly statsAuditeurs: string;
  readonly statsMinutesEcoutees: string;
  readonly statsDureeMoyenne: string;
  readonly statsEcoutesCompletes: string;
  readonly statsVuesDeMesPages: string;
  readonly statsCommentaires: string;
  readonly statsAuditeursParJour: string;
  readonly statsAuditeursMot: string;
  readonly statsDetailEcoute: (auditeurs: number, minutes: number) => string;
  readonly statsSourcesEcoute: string;
  readonly statsParMixtape: string;
  readonly statsMixtape: string;
  readonly adminStats: string;
  readonly ongletStats: string;
  readonly formatSansPerte: (format: string) => string;
  readonly ficheDuree: string;
  readonly ficheMiseEnLigne: string;
  readonly ficheEcoutes: string;
  readonly ficheAuditeurs: string;
  readonly ficheMinutes: string;
  readonly fichePays: string;
  readonly ficheFichier: string;
  readonly ficheEcoute: string;
  readonly ficheAac: string;
  readonly ficheMixtape: string;
  readonly tracklistTitre: string;
  readonly tracklistFacultative: string;
  readonly tracklistExemple: string;
  readonly tracklistAide: string;
  /* ═══ LES NEWS PAR MARQUE ═══ Voir MarquesNews.tsx. */
  readonly newsVueFil: string;
  readonly newsVueMarques: string;
  readonly newsVueSuivis: string;
  readonly newsVues: string;
  readonly marquesTitre: string;
  readonly marquesLede: string;
  readonly chercherMarque: string;
  readonly groupeSynthes: string;
  readonly groupeDj: string;
  readonly groupeLogiciels: string;
  readonly groupePlugins: string;
  readonly nProduits: (n: number) => string;
  readonly nCeMois: (n: number) => string;
  readonly nActus: (n: number) => string;
  readonly toutesLesMarques: string;
  readonly siteOfficiel: string;
  readonly voirChez: (boutique: string) => string;
  readonly affiliationAvis: string;
  /** La phrase qu'Amazon exige, mot pour mot, a cote de ses liens. */
  readonly amazonAvis: string;
  /* Les textes du motif rythmique dessine par le Reel du jeudi (atlas/rythme/video.ts). */
  readonly rythmeMesure: string;
  readonly rythmeSections: readonly [string, string, string, string];
  readonly suiviMarque: string;
  readonly suivreQuoi: (nom: string) => string;
  readonly nePlusSuivre: (nom: string) => string;
  readonly compteRequisSuivi: string;
  readonly genreTout: string;
  readonly genreArticles: string;
  readonly genreVideos: string;
  readonly genreDiscussions: string;
  readonly toutesLesMachines: string;
  readonly voirTout: string;
  readonly afficherPlus: string;
  readonly aucuneActuMarque: string;
  readonly mesMachinesTitre: string;
  readonly mesMachinesLede: string;
  readonly aucunSuivi: string;
  readonly parcourirLesMarques: string;
  readonly voirSurYoutube: string;
  readonly marqueIntrouvable: string;
  readonly lesMachines: string;
  readonly machinesTrouvees: string;
  readonly aucuneMarqueTrouvee: string;
  readonly jAime: string;
  readonly nJaime: (n: number) => string;
  readonly copierLeLien: string;
  readonly lienCopie: string;
  readonly partagerAilleurs: string;
  readonly creerUnReel: string;
  readonly commentairesMixtape: (n: number) => string;
  readonly ecrireUnCommentaire: string;
  readonly aCetInstant: (t: string) => string;
  readonly commentaireAstuceInstant: string;
  readonly publierCommentaire: string;
  readonly aucunCommentaireMixtape: string;
  readonly ecoutesMot: string;
  readonly jAimeMot: string;
  readonly voirLeProfil: string;
  readonly dAutresMixtapes: string;
  readonly reelTitre: string;
  readonly reelAide: string;
  readonly reelDebut: (t: string) => string;
  readonly reelFond: string;
  readonly reelFondFlou: string;
  readonly reelFondSombre: string;
  readonly reelFondNoir: string;
  readonly reelLancer: string;
  readonly reelEnCours: (s: number) => string;
  readonly reelPret: string;
  readonly reelTelecharger: string;
  readonly reelPartager: string;
  readonly reelRecommencer: string;
  readonly reelImpossible: string;
  readonly reelGarderOuvert: string;
  readonly ecouterSurSonaa: string;
  readonly lieuPublic: string;
  readonly lieuPublicAide: string;
  readonly banniere: string;
  readonly banniereAide: string;
  readonly mesReseaux: string;
  readonly mesReseauxAide: string;
  readonly reseauxEnregistres: string;
  readonly lienInvalide: (reseau: string) => string;
  readonly lieuExemple: string;
  readonly identifiantExemple: string;
  readonly siteExemple: string;
  readonly raExemple: string;
  readonly baseIndisponible: string;
  readonly connexionRequiseProfil: string;
  readonly identitePublique: string;
  readonly changerLaPhoto: string;
  readonly photoLimite: string;
  readonly nomDArtiste: string;
  readonly nomDArtistePlaceholder: string;
  readonly presentation: string;
  readonly enregistrer: string;
  readonly creerMonProfil: string;
  readonly nomRequis: string;
  readonly profilEnregistre: string;
  readonly photoEnregistree: string;
  readonly artisteSansNom: string;
  readonly formatImageRefuse: string;
  readonly imageTropLourde: (taille: string) => string;
  readonly deposerUneMixtape: string;
  readonly limitesDepot: (max: string) => string;
  readonly fichierAudio: string;
  readonly titreDeLaMixtape: string;
  readonly genresDeLaMixtape: (n: number) => string;
  readonly choisirLesStyles: string;
  readonly changerLesStyles: string;
  readonly fermerLesStyles: string;
  readonly chercherUnStyle: string;
  readonly aucunStyleTrouve: string;
  readonly pochette: string;
  readonly deposerUnePochette: string;
  readonly pochetteAide: string;
  readonly retirerLaPochette: string;
  readonly pochetteCompressee: (avant: string, apres: string) => string;
  readonly fermerLImage: string;
  readonly voirLAfficheEnGrand: string;
  readonly carteBouton: string;
  readonly carteVoirLaCarte: string;
  readonly passeesBouton: string;
  readonly joursPassesGroupe: string;
  readonly hierMenu: string;
  readonly passeesVoir: string;
  readonly quandPassees: string;
  readonly carteDesSoireesA: (ville: string) => string;
  readonly carteSalleEtNombre: (salle: string, n: number) => string;
  readonly carteSansLieu: (n: number) => string;
  readonly carteCeSoirBat: string;
  readonly carteItineraire: string;
  readonly carteZoomPlus: string;
  readonly carteZoomMoins: string;
  readonly carteAideMolette: string;
  readonly carteAideMac: string;
  readonly carteAideDoigts: string;
  readonly itineraireModes: string;
  readonly itineraireMode: (mode: 'pied' | 'velo' | 'auto') => string;
  readonly itineraireVous: string;
  readonly itineraireConfidentialite: string;
  readonly itineraireDemandePosition: string;
  readonly itinerairePositionRefusee: string;
  readonly itineraireCalcul: string;
  readonly itineraireEchec: string;
  readonly itineraireSalleIntrouvable: string;
  readonly itineraireEtapes: string;
  readonly itineraireRetour: string;
  readonly itineraireFermer: string;
  readonly miseBadge: string;
  readonly miseALAffiche: string;
  readonly miseALAfficheNote: string;
  readonly miseOffre: string;
  readonly miseTitre: string;
  readonly miseExplication: (ville: string, jusqua: string) => string;
  readonly misePrix: (prix: string, jours: number) => string;
  readonly miseNom: string;
  readonly miseCourriel: string;
  readonly miseMessage: string;
  readonly misePayer: (prix: string) => string;
  readonly miseEnvoyer: string;
  readonly miseConditionsPaiement: string;
  readonly miseConditionsDemande: string;
  readonly miseRecue: (courriel: string) => string;
  readonly miseEnvoi: string;
  readonly miseVersPaiement: string;
  readonly miseEchec: string;
  readonly miseTropTard: string;
  readonly misePayee: string;
  readonly miseAttente: string;
  readonly adminMises: string;
  readonly adminRefresh: string;
  readonly refreshTitre: string;
  readonly refreshExplication: string;
  readonly refreshQuoi: string;
  readonly refreshPartie: (p: 'labels' | 'artistes' | 'calendrier' | 'festivals' | 'lieux' | 'styles') => string;
  readonly refreshCout: (jetons: number, dollars: number) => string;
  readonly refreshAccepter: string;
  readonly refreshAnnuler: string;
  readonly refreshBouton: string;
  readonly refreshEnCours: string;
  readonly refreshLance: string;
  readonly refreshErreur: (raison: string) => string;
  readonly refreshAValider: string;
  readonly refreshPublier: string;
  readonly refreshPasses: string;
  readonly refreshStatut: (etat: string, issue: string | null) => string;
  readonly refreshJournal: string;
  readonly adminNouveautes: string;
  readonly nouveautesTitre: string;
  readonly nouveautesExplication: string;
  readonly nouveautesAucunePr: string;
  readonly nouveautesQuellePr: string;
  readonly nouveautesRien: string;
  readonly nouveautesCategorie: (c: 'festival' | 'lieu' | 'style', n: number) => string;
  readonly nouveautesSource: string;
  readonly nouveautesGarder: string;
  readonly nouveautesEcarter: string;
  readonly nouveautesEnregistrer: string;
  readonly nouveautesEnregistre: (n: number) => string;
  readonly adminReel: string;
  readonly reelDuJeudi: (jeudi: string) => string;
  readonly reelChapeau: (ville: string, dates: string) => string;
  readonly reelDates: (du: string, au: string) => string;
  readonly reelOuverture: string;
  readonly reelSoirees: string;
  readonly reelNews: string;
  readonly reelMixtapes: string;
  readonly reelLabel: string;
  readonly reelStyle: string;
  readonly reelFin: string;
  readonly reelFinSous: string;
  readonly reelChargement: string;
  readonly reelRien: string;
  readonly reelChoixStyle: string;
  readonly reelPourquoi: (vues: number, mentions: number) => string;
  readonly reelApercu: string;
  readonly reelArreter: string;
  readonly reelFabriquer: (secondes: number) => string;
  readonly reelFabrication: (secondes: number) => string;
  readonly reelSilence: string;
  readonly reelEchec: string;
  readonly adminMisesExplication: string;
  readonly adminMisesAucune: string;
  readonly adminMiseStatut: (statut: string) => string;
  readonly adminMiseOffrir: string;
  readonly adminMiseRetirer: string;
  readonly adminMiseVerifier: string;
  readonly adminMiseSoiree: string;
  readonly adminMiseOrganisateur: string;
  readonly adminMiseMontant: string;
  readonly adminMiseJusqua: string;
  readonly adminMiseDemandee: string;
  readonly adminMiseEtat: string;
  readonly adminMiseConfirmerRetrait: (titre: string) => string;
  readonly etape: (type: string, sens: string | null, rue: string | null, sortie: number | null) => string;
  readonly carteChargement: string;
  readonly calALaUne: string;
  readonly calLesAutres: string;
  readonly modifier: string;
  readonly annuler: string;
  readonly titreRequis: string;
  readonly changementsNonEnregistres: string;
  readonly retirerLeStyle: (nom: string) => string;
  readonly lesArtistes: string;
  /* LA PAGE DES MIXTAPES N'AVAIT PAS DE CHAPEAU, la seule des cinq sections
     dans ce cas. Elle ouvrait sur un titre puis une grille de portraits, sans
     une phrase pour dire ce qu'on ecoute ici ni qui l'a depose. */
  readonly ledeMixtapes: string;
  /* ═══ LA COUCHE MARCHANDE ═══ Ouverte le 17 septembre 2026, phase 0 : les
     mots existent, la vente n'existe pas encore. Voir docs/adr/ADR-084. */
  readonly lesTracks: string;
  /* ═══ L'ACCUEIL ═══ La banniere en tete du calendrier. Voir HeroAccueil. */
  readonly heroTitre: string;
  readonly heroPhrase: string;
  readonly heroCeSoir: (n: number) => string;
  readonly heroWeekend: (n: number) => string;
  readonly heroVilleAutre: string;
  readonly heroChoisirVille: string;
  /* L'ACCUEIL, voir src/accueil/Accueil.tsx. */
  readonly accueilOnglet: string;
  readonly accueilCeSoirA: (ville: string) => string;
  readonly accueilExplorer: (n: number) => string;
  readonly accueilStylesMot: string;
  readonly accueilLabelsMot: string;
  readonly accueilVillesMot: string;
  readonly accueilSoireesTitre: string;
  readonly accueilSoireesSous: (ville: string) => string;
  readonly accueilSoireesSansVille: string;
  readonly accueilToutLeCalendrier: string;
  readonly accueilStylesTitre: (n: number, familles: number) => string;
  readonly accueilStylesSous: string;
  readonly accueilOuvrirAtlas: string;
  readonly accueilLabelsTitre: string;
  readonly accueilLabelsSous: string;
  readonly accueilNewsSous: string;
  readonly accueilToutesLesNews: string;
  readonly accueilMixtapesSous: string;
  readonly accueilToutesLesMixtapes: string;
  readonly accueilPorteVilles: (n: number) => string;
  readonly accueilPorteStyles: (n: number) => string;
  readonly accueilPorteLabels: (n: string) => string;
  readonly accueilPorteMixtapes: string;
  /** Les deux portes ajoutees le 14 novembre 2026 : tout le menu a l'accueil. */
  readonly accueilPorteNewsNom: string;
  readonly accueilPorteNews: string;
  readonly accueilPorteAtlasNom: string;
  readonly accueilPorteAtlas: (n: number) => string;
  readonly accueilMixtapesTitre: string;
  readonly accueilNStyles: (n: number) => string;
  /* L'ANNONCE DE SONAA STUDIO, voir src/accueil/AnnonceStudio.tsx. */
  readonly studioPorte: string;
  readonly studioPrevenir: string;
  readonly studioPrevenirSujet: string;
  readonly studioTelecharger: { readonly mac: string; readonly windows: string };
  readonly studioCompte: string;
  readonly studioVersion: (version: string) => string;
  readonly studioApres: string;
  readonly studioWindows: string;
  readonly studioSavoir: string;
  readonly studioEcrans: Record<
    'live' | 'track' | 'clips',
    { readonly nom: string; readonly detail: string; readonly image: string }
  >;
  readonly heroAffiches: string;
  readonly tracksChapeau: string;
  readonly tracksBientot: string;
  /* LA PAGE QUE RENDENT #/tracks ET #/panier TANT QUE RIEN NE SE VEND.
     Voir src/config.ts et src/marchand/MarchandFerme.tsx. */
  readonly marchandFermeTexte: string;
  readonly marchandFermeQuoi: string;
  readonly marchandFermeRetour: string;
  readonly tracksBientotTexte: string;
  readonly lePanier: string;
  readonly panierVide: string;
  readonly panierVideAide: string;
  readonly panierOuvrir: string;
  readonly panierFermer: string;
  readonly panierSousTotal: string;
  readonly panierNArticles: (n: number) => string;
  readonly plusDeLiens: string;
  readonly fermerLeMenu: string;
  /* Les trois pages legales. Leur structure existe, leur texte est chez
     l'avocat : chaque section porte son titre et la mention d'attente. */
  readonly conditionsTitre: string;
  readonly conditionsObjet: string;
  readonly conditionsCompte: string;
  readonly conditionsContenus: string;
  readonly conditionsVente: string;
  readonly conditionsResponsabilite: string;
  readonly conditionsDroit: string;
  readonly confidentialiteTitre: string;
  readonly confidentialiteCollecte: string;
  readonly confidentialiteCollecteCorps: string;
  readonly confidentialiteUsage: string;
  readonly confidentialiteConservation: string;
  readonly confidentialiteDroits: string;
  readonly confidentialiteContact: string;
  readonly mentionsTitre: string;
  readonly mentionsEditeur: string;
  readonly mentionsHebergement: string;
  readonly mentionsContact: string;
  readonly mentionsPropriete: string;
  /** Les liens d'affiliation et la phrase qu'Amazon exige aussi sur le site. */
  readonly mentionsAffiliation: string;
  readonly mentionsAffiliationCorps: string;
  readonly mentionsCartographie: string;
  readonly mentionsCartographieCorps: string;
  readonly juridiqueEnRedaction: string;
  readonly piedIndex: string;
  readonly piedPropositions: string;
  readonly piedCode: string;
  /** « 2 en ligne » : le nombre seul, la ville vient a cote. */
  readonly piedEnLigne: (n: number) => string;
  /** LES TITRES COURTS DU LEGAL, pour le pied seulement : les pages gardent
      leur titre complet, et le menu « Plus » du telephone aussi. */
  readonly conditionsCourt: string;
  readonly confidentialiteCourt: string;
  readonly mentionsCourt: string;
  readonly piedAjouterEvenement: string;
  readonly piedDeposerMixtape: string;
  readonly stockageUtilise: (u: string, max: string) => string;
  readonly stockageSansLimite: (u: string) => string;
  readonly voirTousLesArtistes: (n: number) => string;
  readonly nMixtapes: (n: number) => string;
  readonly aucunArtiste: string;
  readonly mixtapesDeLaCommunaute: string;
  readonly voirLArtiste: string;
  readonly artisteIntrouvable: string;
  readonly retourAuxArtistes: string;
  /* « ATLAS » DEPUIS LE 11 OCTOBRE 2026, et non plus « Styles ». Mika :
     « faudrait renommer Style en Atlas finalement, c'est mieux ». Le nom
     seul change : les adresses /styles/ restent, elles sont indexees. */
  readonly lesStyles: string;
  readonly leCalendrier: string;
  readonly leJeu: string;
  readonly descriptionFacultative: string;
  readonly deposer: string;
  readonly etapeOnde: string;
  readonly etapeEnvoi: string;
  readonly etapeEnvoiPourcent: (n: number) => string;
  readonly etapeLigne: string;
  readonly formatAudioRefuse: string;
  readonly audioTropLourd: (taille: string, max: string) => string;
  readonly mixtapeDeposee: string;
  readonly mesMixtapes: (n: number) => string;
  readonly aucuneMixtapeDeposee: string;
  readonly aucuneMixtapePubliee: string;
  readonly dureeInconnue: string;
  readonly publie: string;
  readonly brouillon: string;
  readonly nEcoutes: (n: number) => string;
  readonly publier: string;
  readonly depublier: string;
  readonly supprimer: string;
  readonly confirmerSuppression: (titre: string) => string;
  readonly mixtapeIntrouvable: string;
  readonly retourAuxMixtapes: string;
  readonly mixtapeIllisible: string;
  readonly avancerDansLaMixtape: string;
  /** Unite de taille de fichier. « Mo » en francais, « MB » en anglais : le
      chiffre etait bon mais l'unite restait francaise dans l'interface
      anglaise, ce qui se lit comme une faute de frappe. */
  readonly uniteMo: string;
  readonly uniteGo: string;
  readonly deposerOuCliquer: string;
  readonly deposerLeFichier: string;
  readonly formatsAcceptes: string;
  readonly sansPerte: string;
  readonly aiffRefuse: string;
  readonly sansPerteTropLourd: (
    taille: string,
    max: string,
    minutesWav: number,
    minutesFlac: number
  ) => string;
  readonly lesClubsEtFestivals: string;
  readonly clubsMenu: string;
  readonly clubsEtFestivalsTitre: string;
  readonly clubsEtFestivalsChapeau: (nClubs: number, nVilles: number, nFestivals: number, nPays: number) => string;
  readonly clubsTout: string;
  readonly clubsSeulement: (n: number) => string;
  readonly festivalsSeulement: (n: number) => string;
  readonly sallesSeulement: (n: number) => string;
  readonly clubsCarteMondiale: string;
  readonly clubsCarteVueMonde: string;
  readonly clubsZoneAtlantique: string;
  readonly clubsZoneAmerique: string;
  readonly clubsZoneEurope: string;
  readonly clubsTousLesPays: string;
  readonly clubsToutesLesVilles: string;
  readonly clubsChercherLieu: string;
  readonly clubsSectionTitre: string;
  readonly clubsSectionSousTitre: (nVilles: number) => string;
  readonly festivalsSectionTitre: string;
  readonly festivalsSectionSousTitre: (nPays: number) => string;
  readonly sallesSectionTitre: string;
  readonly sallesSectionSousTitre: string;
  readonly lieuTypeClub: string;
  readonly lieuTypeSalle: string;
  readonly lieuTypeFestival: string;
  readonly lieuCapacite: (n: number) => string;
  readonly lieuDepuis: (annee: number) => string;
  /** Dates de la prochaine edition annoncee, jours ISO AAAA-MM-JJ. */
  readonly lieuProchaineEdition: (debut: string, fin: string) => string;
  readonly lieuSiteOfficiel: string;
  /** Salle trouvee sur les cartes (fiche legere) : sa phrase et son lien. */
  readonly lieuDecouvertDesc: (adresse: string | null) => string;
  readonly lieuDecouvertBadge: string;
  readonly lieuVoirGoogleMaps: string;
  readonly lieuVoirOpenStreetMap: string;
  /** Le compte Instagram du lieu, a cote de son site. */
  readonly lieuInstagram: string;
  readonly lieuVoirCalendrierVille: (ville: string) => string;
  readonly lieuCentrerCarte: string;
  /** La carte en plein ecran au telephone, et le retour. */
  readonly lieuAgrandirCarte: string;
  readonly lieuReduireCarte: string;
  readonly lieuAucunResultat: string;
  readonly lieuReinitialiserFiltres: string;
  readonly lieuNClubs: (n: number) => string;
  readonly lieuNClubsSeuls: (n: number) => string;
  readonly lieuNSallesSeules: (n: number) => string;
  readonly lieuSallesSecondairesTitre: (n: number) => string;
  readonly lieuSallesSecondairesBadge: string;
  readonly lieuSalleTaillePetite: string;
  readonly lieuSalleTailleMoyenne: string;
  readonly lieuSalleTailleGrande: string;
  /* Espaces a louer pour des soirees electroniques (28 novembre 2026). */
  readonly espacesSeulement: (n: number) => string;
  readonly espacesSectionTitre: string;
  readonly espacesSectionSousTitre: string;
  readonly espacesBadge: string;
  readonly lieuTypeEspace: string;
  readonly lieuNEspaces: (n: number) => string;
  readonly lieuCapaciteNonPubliee: string;
  readonly lieuSourceVerifiee: string;
  readonly lieuGenresEspace: Readonly<Record<string, string>>;
  readonly lieuProchainesSoirees: string;
  readonly lieuNSoireesAVenir: (n: number) => string;
  readonly lieuChargementSoirees: string;
  readonly lieuAucuneSoireeAnnoncee: string;
  readonly lieuVoirToutesSoireesLieu: (n: number) => string;
  readonly lieuNFestivals: (n: number) => string;
  readonly lieuChercherDansZone: string;
  readonly lieuZoneVisibleActive: string;
  readonly lieuClassementFrequentation: string;
  readonly lieuVoirToutClassement: (nAutres: number, debut: number, fin: number) => string;
  readonly lieuReduireTop5: string;
  readonly menuHamburgerOuvrir: string;
  readonly menuHamburgerFermer: string;
  readonly menuSectionEspace: string;
  readonly menuSectionLegal: string;
  /* Les encarts et la page « Annoncez sur SONAA » (ADR-128). */
  readonly encartMention: (annonceur: string) => string;
  readonly encartLibreMention: string;
  readonly encartLibreTexte: string;
  readonly encartLibreLien: string;
  readonly bil: DictBillets;
  readonly annoncerTitre: string;
  readonly annoncerLede: string;
  readonly annoncerPublicTitre: string;
  readonly annoncerPublicCorps: string;
  readonly annoncerChiffresTitre: string;
  readonly annoncerVisiteurs: string;
  readonly annoncerVues: string;
  readonly annoncerCanada: string;
  readonly annoncerMobile: string;
  readonly annoncerChiffresNote: string;
  readonly annoncerEmplacementsTitre: string;
  readonly annoncerEmplacementNom: Record<'accueil' | 'cours' | 'marque' | 'calendrier', string>;
  readonly annoncerEmplacementCorps: Record<'accueil' | 'cours' | 'marque' | 'calendrier', string>;
  readonly annoncerFormatTitre: string;
  readonly annoncerFormatCorps: string;
  readonly annoncerPisteTitre: string;
  readonly annoncerPisteCorps: string;
  readonly annoncerRapportTitre: string;
  readonly annoncerRapportCorps: string;
  readonly annoncerTarifTitre: string;
  readonly annoncerTarifCorps: string;
  readonly annoncerFormTitre: string;
  readonly annoncerNom: string;
  readonly annoncerEntreprise: string;
  readonly annoncerCourriel: string;
  readonly annoncerMessage: string;
  readonly annoncerEnvoyer: string;
  readonly annoncerEnvoi: string;
  readonly annoncerEnvoye: string;
  readonly annoncerErreur: string;
  readonly adminAnnonces: string;
  readonly adminEncartsTitre: string;
  readonly adminEncartsVide: string;
  readonly adminEncartsColonnes: readonly [string, string, string, string, string];
  readonly adminDemandesTitre: (n: number) => string;
  readonly adminDemandesVide: string;
  readonly menuRechercher: string;
}

/* Une plage de jours en toutes lettres : « 5 au 8 mars 2027 », « March 5 to 8, 2027 ».
   Les jours sont des chaines ISO AAAA-MM-JJ, lues a midi UTC pour ne pas
   glisser d'un jour selon le fuseau. */
function plageDeJours(debut: string, fin: string, locale: 'fr-CA' | 'en-CA'): string {
  const jour = (iso: string): Date => new Date(`${iso}T12:00:00Z`);
  const a = jour(debut);
  const b = jour(fin);
  const complet = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  if (debut === fin) return complet.format(a);
  const fr = locale === 'fr-CA';
  const memeAnnee = a.getUTCFullYear() === b.getUTCFullYear();
  const memeMois = memeAnnee && a.getUTCMonth() === b.getUTCMonth();
  if (memeMois) {
    return fr
      ? `${a.getUTCDate()} au ${complet.format(b)}`
      : `${new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(a)} to ${b.getUTCDate()}, ${b.getUTCFullYear()}`;
  }
  const sansAnnee = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const gauche = memeAnnee ? sansAnnee.format(a) : complet.format(a);
  return fr ? `${gauche} au ${complet.format(b)}` : `${gauche} to ${complet.format(b)}`;
}

const FR: Dictionnaire = {
  demos: DEMOS_FR,
  studioPage: STUDIO_PAGE_FR,
  studioSeo: STUDIO_SEO_FR,
  parcourir: 'Parcourir',
  revenir: 'Revenir',
  chercherUnGenre: 'Chercher un genre',
  fermerRecherche: 'Fermer la recherche',
  nomDunGenre: "Nom d'un genre",
  aucunGenreDeCeNom: 'Aucun genre de ce nom.',
  retourAtlas: "SONAA, revenir à l'accueil",
  decennie: (d) => `Années ${d}`,
  stylesChapeau: (m) => `Leur histoire, leurs morceaux, leurs labels, et un cours pour produire chacun. ${m} morceaux à écouter.`,
  genresAppuyez: (n) => `${n} genres. Appuyez pour ouvrir.`,
  nGenres: (n) => `${n} genres`,
  nDerives: (n) => `${n} dérivé${n > 1 ? 's' : ''}`,
  nMorceaux: (n) => `${n} morceau${n > 1 ? 'x' : ''}`,
  etiquetteGenres: 'Genres',
  etiquetteMorceaux: 'Morceaux',
  bpm: (b, h) => `${b} à ${h} BPM`,
  ecouter: 'Écouter',
  pause: 'Pause',
  lecture: 'Lecture',
  morceauPrecedent: 'Morceau précédent',
  morceauSuivant: 'Morceau suivant',
  aucunMorceau: "Aucun morceau n'est encore renseigné pour ce genre.",
  lectureEnCours: 'Lecture en cours',
  origine: 'origine',
  chargement: 'Chargement…',
  appuyezEncoreCourt: 'Appuyez encore pour le son',
  appuyezEncore: 'Appuyez encore pour lancer le son.',
  pisteIllisible: 'Piste illisible',
  aPropos: 'À propos',
  index: 'Index',
  navigationDuSite: 'Navigation du site',
  choixDeLangue: 'Langue de l’interface',
  villeLibelle: "Ville",
  nGenresSurTotal: (n, total) => `${n} genre${n > 1 ? 's' : ''} sur ${total}`,
  genresPrincipauxSur: (n, total) => `Genres principaux (${n} sur ${total})`,
  encoreNCaracteres: (n) => `encore ${n} caractère${n > 1 ? 's' : ''}`,
  nDerivesDirects: (n) => `${n} dérivé${n > 1 ? 's' : ''} direct${n > 1 ? 's' : ''}`,
  derivesEtDescendance: (nom, d, total) => `${nom} · ${d} dérivé${d > 1 ? 's' : ''} direct${d > 1 ? 's' : ''}, ${total} genre${total > 1 ? 's' : ''} au total`,
  releveDu: (quand) => ` · relevé du ${quand}`,
  fondateurDeLaFamille: (famille) => `fondateur de la famille ${famille}`,
  villeDattacheEnregistree: (ville) => `Ville d’attache enregistrée : ${ville}.`,
  noteDeModeration: (note) => `Note de modération : ${note}`,
  nSoireesAVenir: (n) => `${n} soirée${n > 1 ? 's' : ''} à venir`,
  rienPourLaRechercheRa: (quoi, ville) => `Rien qui corresponde à « ${quoi} » parmi les soirées que Resident Advisor annonce à ${ville} sur les trois prochains mois.`,
  rienDAnnonce: (quand, ville, style) => `Rien d’annoncé ${quand} à ${ville}${style ? ` en ${style}` : ''}. Regardez les jours suivants, ou changez de style.`,
  raNeDistinguePas: "Resident Advisor ne distingue pas",
  rechercheElargieA: (valeur) => ` : la recherche a été élargie à « ${valeur} ».`,
  aucunEquivalentDe: "Aucun équivalent de",
  chezRaVoiciTout: " chez Resident Advisor : voici tout ce qui se joue en ville.",
  raNeCouvrePas: (ville) => `Resident Advisor ne couvre pas ${ville}. La ville reste dans SONAA, ses soirées viendront d’ailleurs.`,
  raNeRepondPas: "Resident Advisor ne répond pas : les soirées de cette ville ne peuvent pas s’afficher pour l’instant.",
  propositionEnregistree: "Proposition enregistrée. Elle apparaît dès maintenant dans",
  ouElleSoutenue: ", où elle peut être soutenue ou contestée avant d’être tranchée.",
  propositionAccepteePasAuto: "Une proposition acceptée n’entre pas automatiquement dans l’atlas : elle est reportée à la main dans le corpus, avec ses sources.",
  toutVoir: "tout voir",
  indexIntro: (familles, genres) => `Navigation hiérarchique des ${familles} familles et de leurs ${genres} genres. Le même contenu et les mêmes liens que l’espace, sans les visuels.`,
  genresDeLaFamille: (nom) => `Genres de la famille ${nom}`,
  pageDemandeConnexion: "Cette page demande une connexion. Elle ne montre rien de plus que",
  pasModerateur: "Votre compte n’est pas modérateur. La file ci-dessous est de toute façon publique : elle est visible sur",
  propositionsEnAttenteTete: "Les propositions en attente, la plus soutenue en tête.",
  corpusParCommit: " : le corpus se modifie par commit, avec ses sources. Marquez « reportée dans le corpus » une fois le travail réellement fait.",
  leGenre: "Le genre",
  vuesParMorceau: "vues par morceau sur YouTube",
  connecte: "Connecté",
  enTantQue: (nom) => ` en tant que ${nom}`,
  sousLePseudonyme: (pseudo) => ` sous le pseudonyme ${pseudo}`,
  virguleModerateur: ", modérateur",
  genresLeRevendiquent: (combien) => `${combien} genres le revendiquent, la scène ne tranche pas`,
  aucuneVilleDeCeNom: (combien) => `Aucune ville de ce nom. SONAA en connaît ${combien} pour le moment.`,
  peutLeurEchapper: "une soirée qui passe de la techno sans se dire soirée techno peut leur échapper.",
  roleOrigine: "origine",
  roleCanon: "canon",
  legendeOrigine: "le morceau qui fonde le genre",
  installerIosAvant: "Pour garder SONAA sur votre écran d’accueil : touchez",
  partager: "Partager",
  installerIosApres: "en bas de l’écran, puis",
  compris: "Compris",
  fermerLaFiche: "Fermer la fiche",
  stylesDeCetArtiste: "Styles de cet artiste",
  lesArtistesDuStyle: "Les artistes de ce style",
  artistesDouVientLaListe: (quand) =>
    `Classés par nombre d’auditeurs chez Last.fm, et retenus quand leurs disques confirment le style chez Discogs. Relevé du ${quand}.`,
  moisPrecedent: "Mois précédent",
  moisSuivant: "Mois suivant",
  choixSurCetteMachine:
    "Le choix reste sur cette machine ; pour le garder d’un appareil à l’autre, mettez-le dans",
  effacer: "Effacer",
  sonaaConnaitNVilles: (n) => `SONAA connaît ${n} villes.`,
  voirLaFiche: "Voir la fiche complète",
  replierLaFiche: "Replier",
  plateau: "Plateau",
  ouLibelle: "Où",
  quandLibelle: "Quand",
  combien: "Combien",
  organisePar: "Organisé par",
  lAnnonce: "L’annonce",
  pasDeDetailIci: "Resident Advisor ne donne pas le détail de cette soirée à SONAA. Ce qui est ci-dessus est tout ce qu’il annonce.",
  ouvrirChezLaSource: "Ouvrir chez la source",
  jusqua: "jusqu’à",
  echap: "Échap",
  moderationMenu: "Modération",
  deconnexion: "Déconnexion",
  reessayer: "Réessayer",
  pastilleParentAutreFamille: "Une pastille signale un parent d'une autre famille",
  parFamille: "Par famille",
  parEpoque: "Par époque",
  aucunCommentaireSignale: "Aucun commentaire signalé. La file ne montre que les messages signalés ou masqués.",
  seConnecterDiscussion: "Se connecter pour participer à la discussion",
  proposerUneTrack: "Proposer une track",
  signalerUneCorrection: "Signaler une correction",
  lienConnexionPartiVers: "Un lien de connexion vient de partir vers",
  allerListeFamilles: "Aller à la liste des familles",
  chaineChronologiqueCourt: "Chaîne chronologique",
  nonDisponibleSurCetteVersion: "Non disponible sur cette version du site.",
  elleAjouteLesDecisions: ", elle ajoute les décisions.",
  lecteurPasCharge: "Le lecteur YouTube n’a pas pu se charger. La pochette reste affichée.",
  seConnecterPourVoter: "Se connecter pour voter et proposer des morceaux",
  referenceEtablie: "une référence établie",
  medianeDe: "médiane de",
  sourceIndiquee: "source indiquée",
  reporteeDansLeCorpus: "Reportée dans le corpus",
  filtreSur: "Filtré sur",
  seDeconnecter: "Se déconnecter",
  mettreAJour: "Mettre à jour",
  plusTard: "Plus tard",
  ecouterCourt: "Écouter",
  voirSurLaCarte: "Voir sur la carte",
  tuSaisDansQuelGenre: "Tu sais dans quel genre il va ? Propose-le, on le relira.",
  choisirGenreEtProposer: "Choisir le genre et proposer",
  chercheLeGenreCiDessus: "Cherche le genre ci-dessus, ouvre-le, puis « Proposer une track ».",
  artistesSepares: "Artistes, séparés par des virgules",
  stylesSepares: "Styles, séparés par des virgules",
  aujourdhuiOnglet: "Aujourd’hui",
  finDeSemaineOnglet: "Fin de semaine",
  joursSuivantsOnglet: "Les jours suivants",
  quandAujourdhui: "aujourd’hui",
  quandWeekend: "en fin de semaine",
  quandSuite: "dans les jours qui viennent",
  ledeCalendrier: "Ce qui se joue dans votre ville, dans les styles que vous suivez. Les soirées viennent de Resident Advisor, de Ticketmaster, de Shotgun, d’Eventbrite, de Lepointdevente et de saisies à la main ; chaque titre renvoie à sa source, et la pastille dit laquelle.",
  changerDeVille: "Changer de ville",
  fermerCourt: "Fermer",
  tousLesStyles: "Tous les styles",
  lectureAgenda: "Lecture de l’agenda…",
  lieuNonAnnonce: "Lieu non annoncé",
  ajouteeALaMain: "ajoutée à la main",
  choisirTiret: "Choisir…",
  compteurSoirees: (n, quand, ville, reste) =>
    `${n} soirée${n > 1 ? 's' : ''} ${quand} à ${ville}${reste}.`,
  compteurRecherche: (n, quoi, ville) =>
    `${n} soirée${n > 1 ? 's' : ''} pour « ${quoi} » à ${ville}, sur les trois prochains mois.`,
  lesNpremieres: (n) => `, les ${n} premières`,
  styleAvecNombre: (n) => `Styles (${n})`,

  revenirAccueil: "Revenir à l’accueil",
  sonaaRevenirAccueil: "SONAA, revenir à l’accueil",
  chercherUnGenreCourt: "Chercher un genre",
  chercherGenreArbre: "Chercher un genre dans l’arbre",
  sonaaRevenirAtlas: "SONAA, revenir à la vue Atlas",
  revenirAtlasCourt: "Revenir à l’Atlas",
  remonterNiveau: "Remonter d’un niveau",
  deployerChemin: "Déployer le chemin complet",
  replierChemin: "Replier le chemin",
  controlesNavigation: "Contrôles de navigation",
  chercherGenreArtisteLabel: "Chercher un genre, un artiste, un label",
  zoomArriere: "Zoom arrière",
  zoomArriereTouche: "Zoom arrière (-)",
  ouvrirIndex: "Ouvrir l’index, navigation complète des familles et des genres",
  aideChercher: "chercher un genre, un artiste, un label",
  aideOuvrirGenre: "ouvrir un genre, ses tracks et ses dérivés",
  aideSeDeplacer: "se déplacer",
  aideRemonter: "remonter d’un niveau",
  aideVueEnsemble: "revenir à la vue d’ensemble",
  aideOuvrirDerives: "ouvrir un genre et ses dérivés",
  chercherSalleArtisteSoiree: "Chercher une salle, un artiste, une soirée",
  chercherDansAffichees: "Chercher dans les soirées affichées",
  unInstant: "Un instant…",
  choisissezVille: "Choisissez une ville.",
  unJour: "Un jour",
  ceSoir: "Ce soir",
  aLireAussi: "À lire aussi",
  ceSoirA: (ville) => `Ce soir à ${ville}`,
  voirToutLeCalendrier: "Tout le calendrier",
  demain: "Demain",
  toutesLesDates: "Tout",
  autreDate: "Autre date",
  ajouterPlus: "+ Ajouter",
  surTroisMois: "sur les trois prochains mois",
  votreProfil: "votre profil",
  ilsNeCouvrentPasTout: "Ils ne couvrent pas tout",
  parentAutreFamille: "Parent d’une autre famille",
  chaineChronologique: "Chaîne chronologique",
  ouvrirTracksEtFiche: "Ouvrir les tracks et la fiche du genre",
  filiationDebattue: "Filiation débattue",
  identifiantDuGenre: "identifiant du genre, par exemple dubtechno",
  commentairesSignales: "Commentaires signalés",
  fermerRouvrirCommentaires: "Fermer ou rouvrir les commentaires d’un genre",
  lectureDeLaFile: "Lecture de la file…",
  masqueCourt: "masqué",
  placeholderCommentaire: "Ce que tu sais de ce genre, ce que tu écoutes.",
  ecrireUnMessage: "Écrire un message",
  desapprouver: "Désapprouver",
  commentairesFermes: "Les commentaires sont fermés sur ce genre.",
  personneNaEcrit: "Personne n’a encore écrit sur ce genre.",
  messageRetire: "Message retiré par la modération.",
  aSoutenirOuContester: "à soutenir ou contester",
  nomSurLaSortie: "Nom tel qu’il figure sur la sortie",
  surQuoiVousAppuyez: "Sur quoi vous appuyez-vous ? Une pochette, une interview, une date de sortie, une écoute.",
  lesPropositionsEnAttente: "les propositions en attente",
  ceQuiDoitChanger: "Ce qui doit changer",
  ceQuiDevraitEtreEcrit: "Ce qui devrait être écrit",
  leGenreDontIlDescend: "Le genre dont il descend, selon vous",
  choisirUnGenre: "Choisir un genre…",
  votreAdresse: "Votre adresse",
  neeDe: "Née de",
  aDonne: "A donné",
  revenirNavigation: "Revenir à la navigation",
  genresDansLeTemps: "les genres dans le temps, par famille",
  moderation: "Modération",
  revenirAccueilTexte: "Revenir à l’accueil",
  lesPropositions: "les propositions",
  laPageDesPropositions: "la page des propositions",
  accepterNePublieRien: "Accepter ne publie rien",
  laFileEstVide: "La file est vide.",
  rouvrirLecteur: "Rouvrir le lecteur",
  reglerLargeurColonne: "Régler la largeur de la colonne, flèches gauche et droite",
  fermerLecteur: "Fermer le lecteur",
  profilCourt: "Profil",
  ouvrirLaRecherche: "Rechercher un genre, un artiste, un morceau",
  artisteResultat: "Artiste",
  selonSource: (source) => `styles selon ${source}`,
  sesStyles: "Les styles qu’il joue, du plus présent au moins :",
  toucherUnStyle: "Touchez un style pour ouvrir sa fiche.",
  leNews: "News",
  ledeNews: "Ce qui se dit en ce moment dans la musique électronique : les machines et les logiciels qui sortent, les techniques de production, le monde du DJing, la scène. Vingt magazines relus matin et soir ; chaque titre mène à son site.",
  newsRayons: "Rayons",
  newsTout: "Tout",
  newsProduction: "Production",
  newsDjing: "DJing",
  newsScene: "Scène",
  toutesLesSources: "Toutes les sources",
  newsIndisponibles: "Les news ne sont pas disponibles pour l’instant. Réessayez dans un moment.",
  aucunArticle: "Aucun article dans ce rayon pour l’instant.",
  newsMisesAJour: (quand) => `Dernière relève des flux : ${quand}.`,
  newsALaUne: 'À la une',
  newsEnBref: 'En bref',
  lireSur: (site) => `Lire l’article original sur ${site}`,
  lireLaSuiteSur: (source) => `Lire la suite sur ${source}`,
  extraitSeulement: 'Ce magazine ne publie qu’un extrait dans son flux. La suite se lit chez lui.',
  articleHorsFlux: 'Cet article n’est plus dans le flux du magazine. Il se lit chez lui.',
  retourAuxNews: 'Retour aux news',
  articleEnLecture: 'Lecture de l’article…',
  articleIllisible: 'Cet article ne se laisse pas lire ici.',
  newsEtAussi: 'Et aussi',
  newsALireEnsuite: 'À lire ensuite',
  newsToutLu: 'Vous avez tout lu. La prochaine édition arrive dans quelques heures.',
  lesSources: "Les sources",
  sourcesIntro: "Les sites que SONAA relit. Ceux qui n’offrent plus de flux restent dans la liste : allez-y directement.",
  voirSesArticles: "Ses articles",
  pasDeFlux: "sans flux",
  ilYaMinutes: (n) => (n < 2 ? "à l’instant" : `il y a ${n} min`),
  ilYaHeures: (n) => `il y a ${n} h`,
  ilYaJours: (n) => `il y a ${n} jours`,
  hier: "hier",
  nomDunGenreOuArtiste: "Un genre, un artiste…",
  ongletCompte: "Compte",
  ongletMixtapes: 'Tracks',
  ongletEvenements: "Événements",
  mesPropositions: "Mes propositions",
  ajouterUneSoiree: "Ajouter un événement",
  ajouterCourt: "Ajouter un événement",
  ajouterSoireeIntro: "Elle apparaît dans le calendrier tout de suite, avec la mention « membre ». Vous pourrez ensuite en tirer l’image pour Instagram depuis sa fiche ou depuis votre profil.",
  connexionPourAjouter: "Pour ajouter une soirée, connectez-vous : elle sera rattachée à votre compte, et vous seul pourrez la retirer.",
  titreLibelle: "Titre",
  dateLibelle: "Date",
  heureLibelle: "Heure de début",
  salleLibelle: "Salle",
  afficheLibelle: "Affiche",
  choisirUneAffiche: "Choisir une affiche",
  changerLAffiche: "Changer l’affiche",
  retirerLAffiche: "Retirer l’affiche",
  afficheAide: "JPEG, PNG ou WebP. Le format carré ou 4:5 donne la plus belle story.",
  lienBillets: "Lien pour les billets",
  annonceLibelle: "Annonce",
  enregistrementEnCours: "Enregistrement…",
  enregistrementImpossible: "Enregistrement impossible.",
  ajouterLaSoiree: "Ajouter la soirée",
  ilFautTitreEtDate: "Il faut au moins un titre et une date.",
  imagePourInstagram: "Image pour Instagram (9:16)",
  imageEnCours: "L’image se dessine…",
  imagePrete: "Image prête : elle est dans vos téléchargements, et ci-dessous. Sur téléphone, appuyez longuement dessus pour l’enregistrer.",
  imageImpossible: "L’image n’a pas pu être dessinée.",
  copierLeTexteDuPost: "Copier le texte du post",
  texteCopie: "Texte copié. Collez-le dans la légende de votre post ou de votre story.",
  copieImpossible: "Copie impossible dans ce navigateur.",
  retirerLaSoiree: "Retirer la soirée",
  confirmerRetraitSoiree: "Retirer cette soirée du calendrier ? Elle ne pourra pas être récupérée.",
  retraitImpossible: "Retrait impossible.",
  mesSoirees: "Mes soirées",
  mesSoireesIntro: "Ajoutez une soirée au calendrier, puis tirez-en l’image pour Instagram et le texte du post.",
  aucuneSoireeDeposee: "Aucune soirée à venir pour l’instant. Collez un lien ci-dessus pour en ajouter une.",
  collerLeLien: "Collez le lien de la soirée",
  remplir: "Remplir",
  lienAide: "Facebook, Resident Advisor, Eventbrite, Lepointdevente ou la page de la salle : SONAA lit la page et remplit la fiche. Vous corrigez ce qui manque.",
  remplirALaMain: "Pas de lien ? Remplir à la main",
  lectureDeLaPage: "Lecture de la page…",
  ficheRemplie: (source) => `Fiche remplie depuis ${source}. Vérifiez-la avant de l’ajouter.`,
  heureAVerifier: "La page ne donne pas l’heure : indiquez-la.",
  dejaAuCalendrier: "Cette soirée est déjà au calendrier. Vous pouvez quand même l’ajouter à votre nom.",
  pageIllisible: "Cette page ne se laisse pas lire. Complétez la fiche à la main.",
  lectureImpossibleLien: "La lecture du lien a échoué. Réessayez, ou complétez la fiche à la main.",
  adresseLibelle: "Adresse",
  prixLibelle: "Prix",
  organisateurLibelle: "Organisateur",
  prixEtOrganisateur: "Prix et organisateur",
  aCompleter: "à compléter",
  laPage: "la page",
  soireeAjoutee: "Soirée ajoutée. Elle est au calendrier.",
  soireesAVenirTitre: "À venir",
  moderationSoireesAilleurs: "Toutes les soirées ajoutées à la main, de tous les comptes, se gèrent dans l’administration.",
  ouvrirLAdministration: "Ouvrir l’administration",
  soireeDepubliee: "Retirée du calendrier par un modérateur",
  lectureImpossible: "Lecture impossible.",
  sourceMembre: "membre",
  ouvrirLecteur: "Ouvrir le lecteur",
  precedente: "Précédente",
  positionDansLaTrack: "Position dans la track",
  ouvrirSurYoutube: "Ouvrir sur YouTube",
  reduireLecteur: "Réduire le lecteur",
  rouvrirColonneGenre: "Rouvrir la colonne du genre",
  arreter: "Arrêter",
  filiationDebattueMinuscule: "filiation débattue",
  ficheARelire: "fiche à relire",
  auditeursLastfm: "auditeurs sur Last.fm",
  peuDocumenteLastfm: "peu documenté sur Last.fm",
  ficheEnBrouillon: "fiche en brouillon, à relire",
  sansLabelFondateur: "sans label fondateur identifié",
  aucunNeProduitPlus: "aucun, le genre ne produit plus",
  artistesCles: "Artistes clés",
  conventionArbre: "par convention d’arbre, ce n’est pas une filiation",
  rienUneFeuille: "rien, c’est une feuille",
  charnieres: "Charnières",
  aussiRevendiquee: "aussi revendiquée par",
  aussiAppele: "Aussi appelé",
  votreVille: "Votre ville",
  aucuneVilleEnregistree: "Aucune ville enregistrée.",
  soutenirProposition: "Soutenir cette proposition",
  contesterProposition: "Contester cette proposition",
  noteModerationFacultative: "Note de modération, facultative",
  noteModeration: "Note de modération",
  votreProposition: "votre proposition",
  proposeLe: "Proposé :",
  propositionAccepteeNentrePas: "Une proposition acceptée n’entre pas d’elle-même dans l’atlas",
  voirTousLesGenres: "Voir tous les genres",
  fileDeModeration: "File de modération",
  lectureDesPropositions: "Lecture des propositions…",
  nouvelleVersionPrete: "Une nouvelle version de l’atlas est prête.",
  installerSonaa: "Installer SONAA pour l’ouvrir hors ligne, sans barre de navigateur.",
  surEcranAccueil: "Sur l’écran d’accueil",
  revenirRecherche: "Revenir à la recherche",
  chercherGenreArtisteTrackLabel: "Chercher un genre, un artiste, un track ou un label",
  morceauPasDansAtlas: "Ce morceau n’est pas encore dans l’atlas.",
  rienNeCorrespond: "Rien ne correspond.",
  soireesAjouteesMain: "Soirées hors Resident Advisor",
  toutesLesVilles: "Toutes les villes",
  provenanceLibelle: "Origine",
  provenanceToutes: (n) => `Toutes (${n})`,
  provenanceMembres: (n) => `Par les membres (${n})`,
  provenancePasses: (n) => `Passes et scripts (${n})`,
  ajouteeParMembre: (qui) => (qui ? `Ajoutée par ${qui}` : "Ajoutée par un membre"),
  ajouteeParPasse: (source) => `Passe ${source}`,
  chercherUneSoiree: "Chercher un titre ou une salle",
  aucuneSoireeDansLaVille: "Aucune soirée à venir ici.",
  retirerCourt: "Retirer",
  sourceMain: "À la main",
  soireesAdminIntro: "Resident Advisor est lu en direct ; ce qui s’ajoute ici couvre le reste : Facebook, les salles hors réseau, les promoteurs. Tout apparaît au calendrier aussitôt.",
  lesQuatorzeFamilles: "Les quatorze familles",
  choisirLaVue: "Choisir la vue",
  cliquezUneVue: "Cliquez une vue pour entrer dans la carte :",
  enFrancais: 'Afficher l’interface en français',
  enAnglais: 'Afficher l’interface en anglais',
  chemin: 'Chemin',
  texteEnFrancais: null,
  machines: 'Machines',
  sonorites: 'Le son',
  labels: 'Labels',
  artistes: 'Artistes',
  aPropSujet: 'Le genre',
  cettePiste: 'Cette piste',
  lHistoire: 'L\u2019histoire',
  produireCeStyle: 'Produire ce style',
  coursTempo: 'Tempo et groove',
  coursRythme: 'La rythmique',
  coursBasse: 'La basse',
  coursSons: 'Les sons',
  coursArrangement: 'L’arrangement',
  coursMix: 'Le mix',
  coursEtapes: 'Pour commencer',
  coursReperes: 'À écouter en travaillant',
  coursSources: 'Sources',
  coursOutils: 'Les plugins et machines',
  memeGenreQue: (nom) => `Même style que ${nom}`,
  coursEnPreparation: 'Le cours de ce style est en préparation.',
  coursAvis: 'Un cours écrit pour SONAA, en français, à partir des sources citées en bas. C’est un point de départ, à adapter.',
  auteurNonIndique: 'auteur non indiqué',
  lesLabels: 'Les labels',
  navLabels: 'Labels',
  menuToutesLesDates: 'Toutes les dates',
  menuParMarque: 'Par marque',
  menuAnnuaire: 'Tous les labels',
  menuClubs: 'Clubs',
  menuFestivals: 'Festivals',
  menuSalles: 'Salles de spectacle',
  menuEspaces: 'Espaces à louer',
  menuEcouter: 'Tout écouter',
  labelsChercher: 'Chercher un label',
  labelsTriConnus: 'Les plus connus',
  labelsTriAlpha: 'De A à Z',
  labelsTousPays: 'Tous les pays',
  labelsAucun: 'Aucun label ne correspond.',
  labelsALaUne: 'À la une',
  labelsSceneQuebec: (n) => `Labels du Québec (${n})`,
  labelsFiltreQuebec: (n) => `Québec (${n})`,
  labelQuebecCanada: 'Québec, Canada',
  labelsCarteTitre: 'Carte mondiale des maisons mères',
  labelsCarteSousTitre: (nLabels, nVilles, nPays) =>
    `${nLabels.toLocaleString('fr-CA')} labels dans ${nVilles} villes de ${nPays} pays, là où chacun est établi même quand ses artistes viennent d’ailleurs. Zoomez sur une ville, ou touchez-la, pour voir la liste de ses labels.`,
  labelsCarteVilles: 'Les villes',
  labelsCarteToutesVilles: (n) => `Afficher les ${n} villes`,
  labelsCarteRetour: 'Retour à la carte',
  labelsCarteSansVille: 'Ville non renseignée',
  labelsCarteNombre: (n) => `${n.toLocaleString('fr-CA')} label${n > 1 ? 's' : ''}`,
  labelsZoneMonde: 'Monde',
  labelsZoneMontreal: 'Montréal & Québec',
  labelsZoneAmeriques: 'Amériques',
  labelsZoneEurope: 'Europe',
  labelsZoneAsieAfrique: 'Asie, Afrique & Océanie',
  labelMaisonMere: (lieu) => `Maison mère : ${lieu}`,
  labelVoirSurCarte: 'Voir la maison mère sur la carte',
  labelsTous: (n) => `Tous les labels (${n})`,
  labelLogoCredit: (credit) => `Logo : ${credit}`,
  labelDansLeStyle: (style, n) => `${style} : ${n} morceau${n > 1 ? 'x' : ''} dans l’atlas`,
  labelTousSesMorceaux: (n) => `Tous ses morceaux (${n})`,
  labelVoirLeStyle: (style) => `La fiche du style ${style}`,
  labelRienDansCeStyle: (style) => `L’atlas n’a pas encore de morceau ${style} de ce label : voici tous les autres.`,
  labelsDuStyleAide: (label, style) => `${label} : ses morceaux de ${style}`,
  tableVoie: (n) => `Voie ${n}`,
  labelsChapeau: (n) => `${n} labels de musique électronique : leur histoire, leurs disques les plus connus et leurs morceaux dans l’atlas.`,
  labelFonde: (annee) => `Fondé en ${annee}`,
  labelPar: (noms) => `par ${noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}` : noms[0] ?? ''}`,
  labelSite: 'Site du label',
  labelVoirDiscogs: 'Discogs',
  labelLireWikipedia: 'Lire la suite sur Wikipédia (texte sous licence CC BY-SA)',
  labelSourceDiscogs: 'Présentation tirée de Discogs.',
  labelDansLAtlas: (n) => `Dans l’atlas : ${n} morceau${n > 1 ? 'x' : ''}`,
  labelAucunMorceau: 'L’atlas ne contient pas encore de morceau de ce label.',
  labelSortiesConnues: 'Les sorties les plus connues',
  labelSortiesAide: 'Classées par le nombre de collectionneurs qui les possèdent sur Discogs.',
  labelDernieresSorties: 'Dernières sorties',
  labelDernieresSortiesAide: 'Les plus récentes chez Discogs, rafraîchies chaque semaine, et relevées à la main sur Bandcamp quand Discogs tarde.',
  labelDansLesNews: 'Dans les news',
  labelCollectionneurs: (n) => `${n.toLocaleString('fr-CA')} collectionneurs`,
  labelStyles: 'Ses styles dans l’atlas',
  labelIntrouvable: 'Ce label n’a pas encore de page.',
  labelTousLesLabels: 'Tous les labels',
  rechercheLeLabel: 'Labels',
  labelResultat: (n) => `${n} morceau${n > 1 ? 'x' : ''} dans l’atlas`,
  coursRegleTitre: 'Le tempo',
  coursSansTempo: 'Pas de tempo : le temps est libre.',
  coursPlageBpm: (a, b) => `${a} à ${b}`,
  coursGrilleTitre: 'La batterie, pas à pas',
  coursGrilleAide: 'Une mesure en doubles croches, lue dans le cours. Chaque case pleine est un coup ; les plus vives sont accentuées, les plus pâles sont des notes fantômes.',
  coursEcouterMotif: (bpm) => `Écouter à ${bpm} BPM`,
  coursArreterMotif: 'Arrêter',
  coursMesure: (n) => `Mesure ${n}`,
  coursMachinesTitre: 'Les machines',
  coursAutresOutils: 'Logiciels et autres outils',
  coursEcouterRepere: 'Écouter',
  tutoSonsTitre: 'Les sons, pas à pas',
  tutoSonsMode: 'Choisis un son, lance la boucle, puis passe d’une étape à l’autre\u00a0: ça change sans s’arrêter. Mets un casque, un téléphone ne joue pas le grave.',
  tutoEnsemble: 'Ensemble',
  tutoEnsembleAide: 'Clique le nom d’un son pour le couper.',
  tutoAvecLeReste: 'Avec le reste',
  tutoSeul: 'Seul',
  tutoEcouterEtape: (n) => `Écouter l’étape ${n}`,
  tutoSuivant: (nom) => `Son suivant : ${nom}`,
  tutoToutEnsemble: 'Écouter les sons ensemble',
  tutoErreur: 'Le son ne s’est pas chargé. Vérifie ta connexion et réessaie.',
  tutoALOreille: 'À l’oreille',
  tutoSpectre: 'Du grave à l’aigu',
  tutoSpectreAide: 'Mesuré sur la boucle de l’étape choisie.',
  tutoLeReste: 'Le reste',
  tutoCourbeAvant: 'Étape d’avant',
  tutoVerifier: 'Avant de passer à la suite',
  tutoAllerPlusLoin: 'Pour aller plus loin',
  tutoProvenance: 'Sons fabriqués pour SONAA avec les réglages écrits ici, sur des coups de boîtes à rythmes libres de droits.',
  instrKick: 'Kick',
  instrCaisse: 'Caisse claire',
  instrClap: 'Clap',
  instrRim: 'Rimshot',
  instrCharley: 'Charley fermé',
  instrCharleyOuvert: 'Charley ouvert',
  instrRide: 'Ride',
  instrPerc: 'Percussions',
  outilMachine: 'Machine',
  outilPlugin: 'Plugin',
  outilDaw: 'Logiciel',
  outilSamples: 'Banque de sons',
  outilMateriel: 'Matériel',
  laFabrication: 'La fabrication',
  ficheTechnique: 'Fiche technique',
  tempo: 'Tempo',
  apparition: 'Apparition',
  descendance: 'Descendance',
  nGenresDerives: (n) => `${n} genre${n > 1 ? 's' : ''}`,
  vers: 'vers',
  motDeLAuteur: 'Le mot de Mika',
  positionDansLeMorceau: 'Position dans le morceau',
  reculer: 'Reculer de 10 secondes',
  avancer: 'Avancer de 10 secondes',
  seConnecter: 'Se connecter',
  connexion: 'Connexion',
  fermer: 'Fermer',
  usageConnexion: 'Connecte-toi pour proposer des morceaux, voter et commenter.',
  continuerGoogle: 'Continuer avec Google',
  continuerFacebook: 'Continuer avec Facebook',
  continuerApple: 'Continuer avec Apple',
  exempleCourriel: 'toi@exemple.com',
  fournisseurIndisponible: (nom) => `La connexion ${nom} n’est pas disponible. Utilisez votre courriel ci-dessous.`,
  ou: 'ou',
  lienParti:
    'Un lien de connexion vient de partir. Ouvre-le depuis ce navigateur, tu reviendras exactement ici.',
  tonAdresse: 'Ton adresse',
  envoiEnCours: 'Envoi…',
  recevoirLien: 'Recevoir un lien',
  serviceIndisponible: 'La connexion n’est pas disponible ici.',
  adresseInvalide: 'Cette adresse ne ressemble pas à une adresse courriel.',
  identifiantsFaux: 'Adresse ou mot de passe incorrect.',
  courrielNonConfirme: 'Cette adresse n’a pas encore été confirmée : regarde dans ta boîte, et dans les indésirables.',
  motDePasseTropCourt: (n) => `Le mot de passe doit faire au moins ${n} caractères.`,
  compteExiste: 'Un compte existe déjà avec cette adresse. Connecte-toi, ou demande un nouveau mot de passe.',
  confirmationPartie: 'Un courriel de confirmation vient de partir : ouvre-le, puis reviens te connecter.',
  quotaCourriel:
    'Trop de courriels sont partis depuis SONAA dans la dernière heure. Réessaie dans une heure, ou connecte-toi avec Google.',
  motDePasse: 'Mot de passe',
  creerUnCompte: 'Créer un compte',
  creerMonCompte: 'Créer mon compte',
  creerCompteUsage: 'Une adresse courriel et un mot de passe d’au moins 8 caractères, c’est tout. Aucun courriel à confirmer.',
  usageInscription: 'Un compte pour écouter les sets, garder tes écoutes, proposer des morceaux et voter.',
  ouAvecTonCourriel: 'ou avec ton courriel',
  compteCree: 'Compte créé, tu es connecté.',
  pasEncoreDeCompte: 'Pas encore de compte ?',
  motDePasseOublie: 'Mot de passe oublié ?',
  lienALaPlace: 'Recevoir un lien de connexion par courriel à la place',
  motDePasseALaPlace: 'Se connecter avec un mot de passe',
  nouveauMotDePasse: 'Nouveau mot de passe',
  enregistrerMotDePasse: 'Enregistrer le mot de passe',
  motDePasseChange: 'Mot de passe enregistré. Tu es connecté.',
  lienReinitParti: 'Un courriel vient de partir : ouvre-le pour choisir un nouveau mot de passe.',
  usageEcoute: 'Connecte-toi pour écouter les tracks et les morceaux de l’atlas. C’est gratuit, et ça prend dix secondes.',
  adminMenu: 'Admin',
  adminTitre: 'Administration',
  adminReserve: 'Cette page est réservée à l’administration du site.',
  adminMembres: 'Membres',
  adminMixtapes: 'Tracks',
  adminSoirees: 'Soirées',
  adminCommentaires: 'Commentaires',
  adminArtistes: 'Artistes demandés',
  adminComptes: (n) => `${n} compte${n > 1 ? 's' : ''}`,
  adminInscritLe: 'Inscrit le',
  adminDerniereConnexion: 'Dernière connexion',
  adminMoyen: 'Connexion',
  adminArtiste: 'Artiste',
  adminNMixtapes: (n, publies) => `${n} son${n > 1 ? 's' : ''}, dont ${publies} public${publies > 1 ? 's' : ''}`,
  adminNSoirees: (n) => `${n} soirée${n > 1 ? 's' : ''}`,
  adminJamais: 'jamais',
  adminToutesLesMixtapes: 'Tous les sons, publics ou privés, avec qui les a déposés.',
  adminAucuneMixtape: 'Aucun son déposé pour l’instant.',
  adminDeposePar: 'déposé par',
  adminConfirmerRetrait: (titre) => `Retirer « ${titre} » définitivement ? Le fichier audio sera effacé.`,
  adminDemandesIntro:
    'Les noms d’artistes cherchés sur le site sans qu’aucune source ne les connaisse. La moisson de la nuit les redemande.',
  adminAucuneDemande: 'Aucune demande en attente.',
  adminLectureImpossible: 'Lecture impossible.',
  promesseDonnees:
    'Ton adresse n’est affichée nulle part, ni pour toi ni pour les autres : ' +
    'ton pseudonyme public est calculé de façon non réversible.',
  erreurRetiree: 'a été retirée de YouTube',
  erreurNonAutorisee: "n'est pas autorisée hors de YouTube",
  erreurIdentifiant: 'a un identifiant invalide',
  erreurIllisible: 'est illisible',
  passageSuivant: 'Passage à la suivante.',
  aucuneLisible: "Aucune piste de cette liste n'est lisible.",
  sansVideo: "Cette piste n'a pas de vidéo associée.",
  lecteurBloque: 'Le lecteur YouTube est bloqué par une extension du navigateur.',
  lecteurIndisponible: "Le lecteur YouTube n'a pas pu se charger.",
  googleNonConfiguree:
    'La connexion Google n’est pas encore configurée sur ce site. Utilisez votre courriel ci-dessous.',
  lienPerime:
    'Ce lien de connexion a expiré ou a déjà servi. C’est fréquent : un lien ne vaut qu’une fois, ' +
    'et certains services de courriel l’ouvrent avant vous pour le vérifier. Demandez-en un autre ci-dessous.',
  connexionRefusee:
    'La connexion a été refusée avant d’aboutir. Rien n’a été enregistré. Vous pouvez recommencer ci-dessous.',
  connexionEchouee:
    'La connexion n’a pas abouti. Rien n’a été enregistré. Vous pouvez recommencer ci-dessous.',

  laBoutique: 'Boutique',
  tracksTout: 'Tout',
  tracksMorceaux: 'Morceaux',
  tracksMixtapes: 'Mixtapes',
  natureMorceau: 'Morceau',
  natureMixtape: 'Mixtape',
  tracksAucunMorceau: 'Aucun morceau pour l’instant. Le premier peut être le vôtre.',
  voirPlusDeTracks: 'En voir plus',
  faitAvecStudio: 'Fait avec Sonaa Studio',
  sonPrive: 'Ce son est privé : personne d’autre ne peut ouvrir cette page.',
  sonPriveGerer: 'Le rendre public',
  choisirNature: 'C’est quoi ?',
  natureMorceauAide: 'Une production à vous.',
  natureMixtapeAide: 'Un set mixé de plusieurs morceaux.',
  quiPeutEcouter: 'Qui peut l’écouter ?',
  visibilitePublic: 'Tout le monde',
  visibilitePublicAide: 'Il est dans Tracks tout de suite.',
  visibilitePrive: 'Moi, et personne d’autre',
  visibilitePriveAide: 'Il reste dans votre profil. Vous le publiez quand vous voulez.',
  droitsSurLeSon: 'J’ai le droit de publier ce son : il est de moi, ou j’ai l’accord de ses auteurs.',
  sonDeposePrive: 'C’est déposé, et privé. Vous le publiez d’ici quand vous voulez.',
  pochetteDessiner: 'Dessiner une pochette',
  pochetteAssistant: {
    titre: 'Dessiner une pochette',
    question: 'Votre son, il ressemble à quoi ?',
    exemple: 'un coucher de soleil, la nuit',
    ecrire: 'Cliquez sur celle que vous aimez.',
    dessins: 'Le dessin',
    couleurs: 'Le fond',
    auHasard: 'Au choix',
    dautres: 'D’autres idées',
    avecTitre: 'Écrire le titre dessus',
    proposition: (n, dessin) => `Proposition ${n} : ${dessin}`,
    figures: { soleil: 'Soleil', ruban: 'Ruban', arches: 'Arches', vagues: 'Vagues', disque: 'Disque', rayons: 'Rayons', collines: 'Collines', fleur: 'Fleur', colonnes: 'Colonnes', tunnel: 'Tunnel', globe: 'Globe', virages: 'Virages' },
    fonds: { brun: 'Brun', nuit: 'Nuit', sapin: 'Sapin', creme: 'Crème', orange: 'Orange' },
  },
  studioConnexion: {
    titre: 'Relier Sonaa Studio',
    question: (nom) => `Relier Sonaa Studio au compte de ${nom} ?`,
    explication: 'Sonaa Studio s’ouvrira avec votre compte et pourra publier des tracks à votre nom, quand vous le demandez. Ne dites oui que si vous venez de le demander dans Sonaa Studio.',
    oui: 'Oui, relier',
    non: 'Non',
    connexion: 'Connectez-vous à SONAA pour relier Sonaa Studio à votre compte.',
    enCours: 'Je relie...',
    refuse: 'Rien n’est relié. Vous pouvez fermer cette page.',
    rate: 'Ça n’a pas marché. Recommencez depuis Sonaa Studio.',
    lienAbime: 'Ce lien n’est pas complet. Recommencez depuis Sonaa Studio.',
  },
  monProfil: 'Mon profil',
  voirMaPagePublique: 'Voir ma page publique',
  villeAide:
    'Elle sert à ouvrir le calendrier sur les bonnes soirées, sur tous vos appareils. Elle n’est montrée à personne. ' +
    'Vous pouvez la changer ou la retirer quand vous voulez.',
  villeEtiquette: 'Ville d’attache',
  villeActuellement: (v) => `Actuellement : ${v}`,
  retirerMaVille: 'Retirer ma ville',
  villeRetiree: 'Ville retirée de votre profil.',
  effacementImpossible: 'Effacement impossible.',
  regleElectronique:
    'SONAA est réservé à la musique électronique. Choisissez au moins un style de l’atlas : ' +
    'un set ou une track hors des styles de l’atlas sera supprimé.',
  styleRequis: 'Choisissez au moins un style de l’atlas pour déposer.',
  mesMixtapesMenu: 'Mes tracks',
  membreSonaa: 'Membre de SONAA',
  moderateurBadge: 'Modérateur',
  compteRequisMixtape: 'Créez un compte pour aimer et commenter les tracks. C’est gratuit et ça prend dix secondes.',
  statsInconnu: 'Inconnu',
  statsMobile: 'Téléphone',
  statsTablette: 'Tablette',
  statsOrdinateur: 'Ordinateur',
  statsPeriode: 'Période',
  statsUnAn: '1 an',
  statsNJours: (n) => `${n} jours`,
  statsVsAvant: 'par rapport à la période d’avant',
  statsRienEncore: 'Rien encore sur cette période.',
  pagesDuSite: {
    accueil: 'Accueil',
    mixtape: 'Mixtape',
    artiste: 'Page d’artiste',
    mixtapes: 'Tracks',
    marques: 'News par marque',
    suivis: 'Mes machines',
    lecture: 'Lecture d’un article',
    news: 'News',
    calendrier: 'Calendrier',
    atlas: 'Atlas',
    labels: 'Labels',
    profil: 'Profil',
    admin: 'Administration',
    trackid: 'Track ID',
  },
  statsDirect: 'Accès direct',
  pageEtDetail: (page, detail) => `${page} · ${detail}`,
  statsEnCeMoment: (n) => `${n} ${n > 1 ? 'personnes' : 'personne'} sur le site en ce moment`,
  statsNoteSite: 'Mesuré depuis le 27 octobre 2026, sans cookie ni adresse IP gardée. Un visiteur est une personne d’un jour : la même personne trois jours de suite compte pour trois. Les robots ne sont pas comptés.',
  statsVisiteurs: 'Visiteurs',
  statsPagesVues: 'Pages vues',
  statsSessions: 'Visites',
  statsPagesParSession: 'Pages par visite',
  statsVisiteursParJour: 'Visiteurs par jour',
  statsVisiteursMot: 'visiteurs',
  statsDetailJour: (v, p) => `${v} visiteur${v > 1 ? 's' : ''}, ${p} page${p > 1 ? 's' : ''} vue${p > 1 ? 's' : ''}`,
  statsPages: 'Pages les plus vues',
  statsSources: 'D’où arrivent les visites',
  statsPays: 'Pays',
  statsVilles: 'Villes',
  statsAppareils: 'Appareils',
  statsLangues: 'Langues du navigateur',
  statsMixtapesEcoutees: 'Tracks les plus écoutées (auditeurs)',
  statsMinutesCourt: (m) => `· ${m} min`,
  statsHeures: 'Pages vues selon l’heure (Montréal)',
  statsPagesVuesMot: 'pages vues',
  statsDetailHeure: (v) => `${v} page${v > 1 ? 's' : ''} vue${v > 1 ? 's' : ''}`,
  statsMesEcoutes: 'Les écoutes de mes tracks',
  statsNoteArtiste: 'Mesuré depuis le 27 octobre 2026, sans cookie ni adresse IP gardée. Un auditeur est une personne d’un jour ; seules les secondes vraiment écoutées comptent, pas les sauts dans le son. Personne ne voit ces chiffres à part toi.',
  statsEcoutesTotal: 'Écoutes (depuis le dépôt)',
  statsAuditeurs: 'Auditeurs',
  statsMinutesEcoutees: 'Minutes écoutées',
  statsDureeMoyenne: 'Durée moyenne d’écoute',
  statsEcoutesCompletes: 'Écoutes jusqu’au bout',
  statsVuesDeMesPages: 'Vues de mes pages',
  statsCommentaires: 'Commentaires',
  statsAuditeursParJour: 'Auditeurs par jour',
  statsAuditeursMot: 'auditeurs',
  statsDetailEcoute: (a, m) => `${a} auditeur${a > 1 ? 's' : ''}, ${m} min écoutée${m > 1 ? 's' : ''}`,
  statsSourcesEcoute: 'D’où viennent les auditeurs',
  statsParMixtape: 'Par son',
  statsMixtape: 'Titre',
  adminStats: 'Statistiques',
  ongletStats: 'Statistiques',
  formatSansPerte: (f) => `Sans perte (${f})`,
  ficheDuree: 'Durée',
  ficheMiseEnLigne: 'Mise en ligne',
  ficheEcoutes: 'Écoutes',
  ficheAuditeurs: 'Auditeurs',
  ficheMinutes: 'Minutes écoutées',
  fichePays: 'Pays',
  ficheFichier: 'Fichier déposé',
  ficheEcoute: 'Écoute',
  ficheAac: 'AAC 192 kbit/s',
  ficheMixtape: 'La fiche',
  tracklistTitre: 'Tracklist',
  tracklistFacultative: 'Tracklist (facultative)',
  tracklistExemple: '0:00 Artiste - Titre\n4:32 Artiste - Titre',
  tracklistAide: 'Une ligne par morceau. Un temps en début de ligne devient un lien vers cet instant.',
  newsVueFil: 'Le fil',
  newsVueMarques: 'Marques',
  newsVueSuivis: 'Mes machines',
  newsVues: 'Vues des news',
  marquesTitre: 'Les marques',
  marquesLede: 'Constructeurs, éditeurs et fabricants de plugins. Pour chacun, les articles, les vidéos et les discussions, machine par machine. Suivez celles que vous aimez : leurs news arrivent dans « Mes machines ».',
  chercherMarque: 'Chercher une marque ou une machine',
  groupeSynthes: 'Synthés, boîtes à rythmes et samplers',
  groupeDj: 'Matériel DJ',
  groupeLogiciels: 'Éditeurs de logiciels',
  groupePlugins: 'Plugins',
  nProduits: (n) => `${n} produit${n > 1 ? 's' : ''}`,
  nCeMois: (n) => `${n} ce mois-ci`,
  nActus: (n) => `${n} article${n > 1 ? 's' : ''}, vidéos et discussions`,
  toutesLesMarques: 'Toutes les marques',
  siteOfficiel: 'Site officiel',
  voirChez: (boutique) => `Voir chez ${boutique}`,
  affiliationAvis:
    'Les liens « Voir chez » sont des liens d’affiliation : un achat fait par eux rapporte une petite commission à SONAA, sans frais pour vous.',
  amazonAvis: 'En tant que Partenaire Amazon, SONAA réalise un bénéfice sur les achats remplissant les conditions requises.',
  rythmeMesure: 'MESURE',
  rythmeSections: ['DROP', 'MONTÉE', 'SILENCE', 'DROP'],
  suiviMarque: 'Suivi',
  suivreQuoi: (nom) => `Suivre ${nom}`,
  nePlusSuivre: (nom) => `Ne plus suivre ${nom}`,
  compteRequisSuivi: 'Créez un compte pour suivre vos marques et vos machines : leurs news arrivent dans « Mes machines ».',
  genreTout: 'Tout',
  genreArticles: 'Articles',
  genreVideos: 'Vidéos',
  genreDiscussions: 'Discussions',
  toutesLesMachines: 'Toutes',
  voirTout: 'Voir tout',
  afficherPlus: 'Afficher plus',
  aucuneActuMarque: 'Rien pour l’instant. La moisson passe deux fois par jour.',
  mesMachinesTitre: 'Mes machines',
  mesMachinesLede: 'Les news des marques et des machines que vous suivez, au même endroit.',
  aucunSuivi: 'Vous ne suivez encore rien. Ouvrez une marque et appuyez sur « Suivre », pour elle entière ou pour une seule machine.',
  parcourirLesMarques: 'Parcourir les marques',
  voirSurYoutube: 'Voir sur YouTube',
  marqueIntrouvable: 'Cette marque n’est pas encore dans la liste.',
  lesMachines: 'Les machines',
  machinesTrouvees: 'Machines',
  aucuneMarqueTrouvee: 'Aucune marque ni machine de ce nom.',
  jAime: 'J’aime',
  nJaime: (n) => (n === 0 ? 'J’aime' : `${n} j’aime`),
  copierLeLien: 'Copier le lien',
  lienCopie: 'Lien copié',
  partagerAilleurs: 'Partager ailleurs…',
  creerUnReel: 'Créer un reel (Instagram, TikTok)',
  commentairesMixtape: (n) => (n === 0 ? 'Commentaires' : `${n} commentaire${n > 1 ? 's' : ''}`),
  ecrireUnCommentaire: 'Écrire un commentaire…',
  aCetInstant: (x) => `À ${x} du mix`,
  commentaireAstuceInstant: 'Lancez le son pour commenter un instant précis.',
  publierCommentaire: 'Publier',
  aucunCommentaireMixtape: 'Aucun commentaire pour l’instant. Soyez le premier.',
  ecoutesMot: 'Écoutes',
  jAimeMot: 'J’aime',
  voirLeProfil: 'Voir le profil',
  dAutresMixtapes: 'À écouter ensuite',
  reelTitre: 'Créer un reel',
  reelAide:
    'Une vidéo verticale d’une minute, avec la pochette, le titre, la description et un extrait du son. ' +
    'Elle se fabrique en direct : comptez une minute, et gardez cet onglet ouvert.',
  reelDebut: (x) => `L’extrait commence à ${x}`,
  reelFond: 'Fond',
  reelFondFlou: 'Pochette floutée',
  reelFondSombre: 'Pochette sombre',
  reelFondNoir: 'Noir',
  reelLancer: 'Fabriquer la vidéo',
  reelEnCours: (s) => `Fabrication… ${s} s sur 60`,
  reelPret: 'Votre reel est prêt.',
  reelTelecharger: 'Télécharger la vidéo',
  reelPartager: 'Partager la vidéo',
  reelRecommencer: 'Recommencer',
  reelImpossible: 'Ce navigateur ne sait pas fabriquer de vidéo. Essayez avec Chrome ou Safari à jour.',
  reelGarderOuvert: 'Gardez cet onglet au premier plan pendant la fabrication.',
  ecouterSurSonaa: 'Écoutez sur sonaa.ca',
  lieuPublic: 'Lieu',
  lieuPublicAide: 'Affiché sur votre page publique, par exemple « Montréal, Canada ». Différent de votre ville d’attache, qui reste privée.',
  banniere: 'Bannière',
  banniereAide: 'L’image large en tête de votre page publique. Une image horizontale, au moins 1200 pixels de large.',
  mesReseaux: 'Mes réseaux',
  mesReseauxAide: 'Une adresse complète, ou seulement votre identifiant : « maudite-machine » suffit pour SoundCloud.',
  reseauxEnregistres: 'Réseaux enregistrés.',
  lienInvalide: (reseau) => `${reseau} : cette adresse n’est pas une adresse web.`,
  lieuExemple: 'Montréal, Canada',
  identifiantExemple: '@identifiant',
  siteExemple: 'monsite.com',
  raExemple: 'nom-sur-ra',
  baseIndisponible: "Le dépôt de sons n'est pas actif sur cette version du site.",
  connexionRequiseProfil: 'Connectez-vous pour créer votre profil et déposer un son.',
  identitePublique: 'Mon identité publique',
  changerLaPhoto: 'Changer la photo',
  photoLimite: 'JPEG, PNG ou WebP, 30 Mo au plus. Elle est allégée au dépôt.',
  nomDArtiste: 'Nom d’artiste',
  nomDArtistePlaceholder: 'Le nom qui s’affichera sous vos tracks',
  presentation: 'Présentation',
  enregistrer: 'Enregistrer',
  creerMonProfil: 'Créer mon profil',
  nomRequis: 'Il faut un nom pour signer un son.',
  profilEnregistre: 'Profil enregistré.',
  photoEnregistree: 'Photo enregistrée.',
  artisteSansNom: 'Sans nom',
  formatImageRefuse: 'Format refusé. JPEG, PNG ou WebP seulement.',
  imageTropLourde: (taille) => `Image de ${taille} : la limite est de 2 Mo.`,
  deposerUneMixtape: 'Déposer un son',
  limitesDepot: (max) =>
    `FLAC, WAV, MP3, M4A ou OGG, ${max} au plus par fichier, soit environ douze heures ` +
    `de FLAC sans perte ou six heures de WAV. Votre fichier est gardé tel quel ; l’écoute en ligne passe ` +
    `par une copie AAC à 192 kbit/s, plus légère à charger. ` +
    `Public ou privé, vous choisissez plus bas, et vous pouvez changer à tout moment.`,
  fichierAudio: 'Fichier audio',
  titreDeLaMixtape: 'Titre',
  genresDeLaMixtape: (n) => `Styles, pour le ranger dans l’atlas (${n} au plus)`,
  choisirLesStyles: 'Choisir des styles',
  changerLesStyles: 'Changer les styles',
  fermerLesStyles: 'Fermer',
  chercherUnStyle: 'Chercher un style…',
  aucunStyleTrouve: 'Aucun style ne correspond.',
  pochette: 'Pochette',
  deposerUnePochette: 'Glissez une image, ou cliquez',
  pochetteAide: 'N’importe quelle taille : elle est recompressée ici avant l’envoi.',
  retirerLaPochette: 'Retirer la pochette',
  pochetteCompressee: (avant, apres) => `Pochette prête : ${avant} → ${apres}`,
  fermerLImage: 'Fermer l’image',
  voirLAfficheEnGrand: 'Voir l’affiche en grand',
  carteBouton: 'Carte',
  carteVoirLaCarte: 'Voir les soirées sur une carte',
  passeesBouton: 'Passées',
  joursPassesGroupe: 'Jours passés',
  hierMenu: 'Hier',
  passeesVoir: 'Voir les soirées des deux derniers mois',
  quandPassees: 'ces deux derniers mois',
  carteDesSoireesA: (ville) => `Carte des soirées à ${ville}`,
  carteSalleEtNombre: (salle, n) => `${salle}, ${n} soirée${n > 1 ? 's' : ''}`,
  carteSansLieu: (n) => (n > 1 ? `${n} soirées sans adresse connue ne sont pas sur la carte.` : 'Une soirée sans adresse connue n’est pas sur la carte.'),
  carteCeSoirBat: 'La salle bat : il s’y joue quelque chose ce soir.',
  carteItineraire: 'Itinéraire',
  carteZoomPlus: 'Rapprocher',
  carteZoomMoins: 'Éloigner',
  carteAideMolette: 'Ctrl et la molette pour zoomer dans la carte',
  carteAideMac: 'Pincez le trackpad, ou ⌘ et la molette, pour zoomer dans la carte',
  carteAideDoigts: 'Deux doigts pour déplacer la carte',
  itineraireModes: 'Comment y aller',
  itineraireMode: (mode) => ({ pied: 'À pied', velo: 'Vélo', auto: 'Voiture' })[mode],
  itineraireVous: 'Vous êtes ici',
  itineraireConfidentialite: 'Votre position sert seulement à tracer le trajet. SONAA ne la garde pas.',
  itineraireDemandePosition: 'Autorisez votre position pour voir le chemin depuis là où vous êtes.',
  itinerairePositionRefusee: 'Sans votre position, la carte montre seulement la salle. Autorisez-la dans votre navigateur pour voir le chemin.',
  itineraireCalcul: 'Calcul du trajet…',
  itineraireEchec: 'Le trajet n’a pas pu être calculé. Réessayez dans un instant.',
  itineraireSalleIntrouvable: 'Cette salle n’est pas encore située sur la carte. Réessayez dans quelques secondes.',
  itineraireEtapes: 'Les étapes',
  itineraireRetour: 'Retour aux soirées',
  itineraireFermer: 'Fermer l’itinéraire',
  miseBadge: 'Mise en avant',
  miseALAffiche: 'À l’affiche',
  miseALAfficheNote: 'Des soirées mises en avant par leurs organisateurs.',
  miseOffre: 'Vous organisez cette soirée ? Mettez-la en avant',
  miseTitre: 'Mettre cette soirée en avant',
  miseExplication: (ville, jusqua) =>
    `En tête du calendrier de ${ville}, dans la bannière d’accueil et sur la carte, avec la mention « Mise en avant », jusqu’au ${jusqua}.`,
  misePrix: (prix, jours) => `${prix} pour ${jours} jour${jours > 1 ? 's' : ''}`,
  miseNom: 'Votre nom ou celui du collectif',
  miseCourriel: 'Votre courriel',
  miseMessage: 'Un mot pour nous (facultatif)',
  misePayer: (prix) => `Payer ${prix}`,
  miseEnvoyer: 'Envoyer la demande',
  miseConditionsPaiement:
    'Paiement unique par Stripe, sans abonnement. La mise en avant s’arrête après la soirée. SONAA peut refuser une soirée, et la rembourse alors.',
  miseConditionsDemande:
    'Nous vous écrivons sous 24 heures pour le paiement. La mise en avant commence dès qu’il est reçu et s’arrête après la soirée.',
  miseRecue: (courriel) => `Demande reçue. Nous vous écrivons sous 24 heures à ${courriel}.`,
  miseEnvoi: 'Envoi…',
  miseVersPaiement: 'Ouverture du paiement…',
  miseEchec: 'La demande n’a pas pu être envoyée. Réessayez dans un instant.',
  miseTropTard: 'Cette soirée est passée : elle ne peut plus être mise en avant.',
  misePayee: 'Paiement reçu. Votre soirée est maintenant en tête du calendrier. Merci.',
  miseAttente: 'Stripe n’a pas encore confirmé le paiement. Si vous avez payé, la soirée passera en tête sous peu.',
  adminMises: 'Mises en avant',
  adminRefresh: 'Refresh',
  refreshTitre: 'Aller chercher les nouveautés',
  refreshExplication:
    'Le bouton lance une tâche sur GitHub : sorties et labels Discogs et Bandcamp, artistes, soirées des billetteries, dates des prochains festivals, et propositions de festivals, lieux et styles absents. Tout arrive dans une PR à relire. Rien ne part en ligne avant que tu la fusionnes et lances la publication.',
  refreshQuoi: 'Quoi rafraîchir',
  refreshPartie: (p) =>
    ({ labels: 'Labels et sorties', artistes: 'Artistes', calendrier: 'Calendrier des soirées', festivals: 'Festivals (dates et nouveaux)', lieux: 'Clubs et espaces', styles: 'Styles' })[p],
  refreshBouton: 'REFRESH',
  refreshEnCours: 'Refresh en cours',
  refreshCout: (jetons, dollars) =>
    jetons === 0
      ? 'Ce refresh ne passe pas par Claude : aucun jeton, gratuit.'
      : `Ce refresh va utiliser environ ${jetons.toLocaleString('fr-CA')} jetons Claude, soit à peu près ${dollars.toFixed(2).replace('.', ',')} $US. Plafond : 0,50 $US. La passe automatique, elle, ne coûte rien. Le compte exact sera écrit dans la PR.`,
  refreshAccepter: 'Accepter',
  refreshAnnuler: 'Annuler',
  refreshLance: 'Lancé. La passe apparaît ici dans quelques secondes, et dure de 10 à 40 minutes.',
  refreshErreur: (raison) => `Impossible de joindre le refresh : ${raison}.`,
  refreshAValider: 'À valider',
  refreshPublier: 'Fusionner la PR, puis lancer npm run publier depuis le Mac.',
  refreshPasses: 'Dernières passes',
  refreshStatut: (etat, issue) =>
    etat === 'queued' ? 'En file' : etat !== 'completed' ? 'En cours' : issue === 'success' ? 'Terminée' : issue === 'cancelled' ? 'Annulée' : 'Échouée',
  refreshJournal: 'Journal',
  adminNouveautes: 'Nouveautés',
  nouveautesTitre: 'Ce que le refresh propose',
  nouveautesExplication:
    'Festivals, clubs et espaces, styles trouvés par la recherche et absents de l’atlas. Garde ou écarte chacun : tes choix sont écrits dans la PR du refresh, et ce que tu gardes sera monté en fiche complète à la session suivante.',
  nouveautesAucunePr: 'Aucune PR de refresh ouverte. Lance un refresh depuis l’onglet Refresh.',
  nouveautesQuellePr: 'PR',
  nouveautesRien: 'Cette PR ne contient aucune proposition.',
  nouveautesCategorie: (c, n) => `${{ festival: 'Festivals', lieu: 'Clubs et espaces', style: 'Styles' }[c]} (${n})`,
  nouveautesSource: 'Source',
  nouveautesGarder: 'Garder',
  nouveautesEcarter: 'Écarter',
  nouveautesEnregistrer: 'Enregistrer mes choix',
  nouveautesEnregistre: (n) => `Enregistré dans la PR : ${n} proposition${n > 1 ? 's' : ''} gardée${n > 1 ? 's' : ''}.`,
  adminReel: 'Reel du jeudi',
  reelDuJeudi: (jeudi) => `Le reel du jeudi ${jeudi}`,
  reelChapeau: (ville, dates) =>
    `Les soirées de la fin de semaine à ${ville} (${dates}), les news de la semaine, les tracks les plus écoutées et le label de la semaine. Décochez ce qui ne doit pas y être, puis fabriquez la vidéo.`,
  reelDates: (du, au) => `du ${du} au ${au}`,
  reelOuverture: 'Agenda',
  reelSoirees: 'Soirées',
  reelNews: 'News',
  reelMixtapes: 'Tracks',
  reelLabel: 'Label',
  reelStyle: 'Style :',
  reelFin: 'Calendrier complet',
  reelFinSous: 'Soirées, tracks et 257 styles',
  reelChargement: 'Préparation du reel…',
  reelRien: 'Rien cette semaine.',
  reelChoixStyle: 'Le style qui joue',
  reelPourquoi: (vues, mentions) =>
    vues === 0 && mentions === 0
      ? 'à son tour cette semaine'
      : [vues ? `${vues} vue${vues > 1 ? 's' : ''} sur SONAA` : '', mentions ? `cité dans ${mentions} news` : ''].filter(Boolean).join(', '),
  reelApercu: 'Aperçu muet',
  reelArreter: 'Arrêter',
  reelFabriquer: (secondes) => `Fabriquer le reel (${secondes} s)`,
  reelFabrication: (secondes) => `Fabrication, encore ${secondes} s`,
  reelSilence: 'La fabrication est muette : la musique va dans le fichier, pas dans les haut-parleurs.',
  reelEchec: 'La vidéo n’a pas pu être fabriquée dans ce navigateur. Essayez avec Chrome.',
  adminMisesExplication:
    'Offrir active une mise en avant sans paiement en ligne (Interac, échange, cadeau). Retirer l’enlève du calendrier ; un remboursement se fait dans Stripe.',
  adminMisesAucune: 'Aucune demande pour l’instant.',
  adminMiseStatut: (statut) =>
    ({ demandee: 'En attente du paiement', payee: 'Payée', offerte: 'Offerte', retiree: 'Retirée' })[statut] ?? statut,
  adminMiseOffrir: 'Offrir',
  adminMiseRetirer: 'Retirer',
  adminMiseVerifier: 'Vérifier le paiement',
  adminMiseSoiree: 'Soirée',
  adminMiseOrganisateur: 'Organisateur',
  adminMiseMontant: 'Prix',
  adminMiseJusqua: 'Jusqu’au',
  adminMiseDemandee: 'Demandée le',
  adminMiseEtat: 'État',
  adminMiseConfirmerRetrait: (titre) => `Retirer la mise en avant de « ${titre} » ?`,
  etape: (type, sens, rue, sortie) => {
    const sur = rue ? ` sur ${rue}` : '';
    if (type === 'depart') return `Partez${sur}`;
    if (type === 'arrive') return 'Vous êtes arrivé';
    if (type === 'roundabout' || type === 'rotary') return `Au rond-point, prenez la ${sortie ?? 1}${sortie === 1 || sortie == null ? 're' : 'e'} sortie${sur}`;
    if (sens === 'uturn') return `Faites demi-tour${sur}`;
    const cote: Record<string, string> = {
      right: 'à droite',
      left: 'à gauche',
      'slight right': 'légèrement à droite',
      'slight left': 'légèrement à gauche',
      'sharp right': 'franchement à droite',
      'sharp left': 'franchement à gauche',
    };
    if (type === 'fork' && sens && cote[sens]) return `À l’embranchement, restez ${cote[sens]}${sur}`;
    if (sens && cote[sens] && type !== 'new name' && type !== 'continue') return `Tournez ${cote[sens]}${sur}`;
    return `Continuez${rue ? ` sur ${rue}` : ' tout droit'}`;
  },
  carteChargement: 'La carte se prépare…',
  calALaUne: 'À ne pas manquer',
  calLesAutres: 'Toutes les autres soirées',
  modifier: 'Modifier',
  annuler: 'Annuler',
  titreRequis: 'Il faut un titre.',
  changementsNonEnregistres: 'Modifications non enregistrées',
  retirerLeStyle: (nom) => `Retirer ${nom}`,
  lesArtistes: 'Artistes',
  ledeMixtapes:
    'Les morceaux et les mixtapes des membres, à écouter en entier. ' +
    'Chaque son dit qui l’a fait et dans quels styles il se tient.',
  lesTracks: 'Tracks',
  heroTitre: 'Ne manque plus une soirée',
  heroPhrase:
    'Toutes les soirées électroniques de votre ville, relevées chaque jour chez Resident Advisor, ' +
    'Ticketmaster, Shotgun, Eventbrite et Lepointdevente, et ajoutées à la main par les organisateurs.',
  heroCeSoir: (n) => (n === 0 ? 'Rien ce soir' : n === 1 ? '1 soirée ce soir' : `${n} soirées ce soir`),
  heroWeekend: (n) => (n === 0 ? 'Rien en fin de semaine' : n === 1 ? '1 en fin de semaine' : `${n} en fin de semaine`),
  heroVilleAutre: 'Changer de ville',
  heroChoisirVille: 'Choisir votre ville',
  accueilOnglet: 'Soirées, styles, labels et news de la musique électronique',
  accueilCeSoirA: (v) => `Ce soir à ${v}`,
  accueilExplorer: (n) => `Explorer les ${n} styles`,
  accueilStylesMot: 'styles',
  accueilLabelsMot: 'labels',
  accueilVillesMot: 'villes',
  accueilSoireesTitre: 'Ce soir, on sort où ?',
  accueilSoireesSous: (v) => `Les prochaines soirées à ${v}.`,
  accueilSoireesSansVille: 'Choisissez votre ville pour voir ce qui se joue ce soir.',
  accueilToutLeCalendrier: 'Tout le calendrier',
  accueilStylesTitre: (n, f) => `${n} styles, ${f} familles`,
  accueilStylesSous: 'Leur histoire, leurs morceaux, leurs labels, et un cours pour produire chacun.',
  accueilOuvrirAtlas: 'Tous les styles',
  accueilLabelsTitre: 'Fraîchement sortis',
  accueilLabelsSous: 'Les dernières sorties des labels de l’atlas, relevées chez Discogs.',
  accueilNewsSous: 'Machines, logiciels, studios et scène, relevés deux fois par jour.',
  accueilToutesLesNews: 'Toutes les news',
  accueilMixtapesSous: 'Des mixtapes et des morceaux déposés par les artistes, à écouter ici en haute qualité.',
  accueilToutesLesMixtapes: 'Toutes les tracks',
  accueilPorteVilles: (n) => `Les soirées de ${n} villes`,
  accueilPorteStyles: (n) => `${n} styles et leur histoire`,
  accueilPorteLabels: (n) => `${n} labels et leurs sorties`,
  accueilPorteMixtapes: 'Mixtapes et morceaux',
  accueilPorteNewsNom: 'News',
  accueilPorteNews: 'L’actu du studio et des scènes',
  accueilPorteAtlasNom: 'Atlas',
  accueilPorteAtlas: (n) => `Les clubs de ${n} villes`,
  accueilMixtapesTitre: 'Tracks',
  accueilNStyles: (n) => `${n} style${n > 1 ? 's' : ''}`,
  studioPorte: '46 instruments et effets',
  studioPrevenir: 'Me prévenir à la sortie',
  studioPrevenirSujet: 'Sonaa Studio, prévenez-moi à la sortie',
  studioTelecharger: { mac: 'Télécharger pour Mac', windows: 'Télécharger pour Windows' },
  studioCompte: 'Un compte SONAA gratuit suffit pour télécharger Sonaa Studio. Le même compte l’ouvre au premier lancement.',
  studioVersion: (v) => `Version ${v}, gratuite. Au premier lancement, Sonaa Studio se relie à votre compte.`,
  studioApres: 'Ouvrez le fichier téléchargé, puis lancez Sonaa Studio : il se relie à votre compte.',
  studioWindows: 'Windows peut dire que l’éditeur est inconnu : cliquez sur « Informations complémentaires », puis sur « Exécuter quand même ».',
  studioSavoir: 'En savoir plus',
  studioEcrans: {
    live: {
      nom: 'Live',
      detail: 'Des clips qu’on lance, scène par scène',
      image: 'Sonaa Studio, la vue Live : une piste par colonne, un clip par case, la console en dessous',
    },
    track: {
      nom: 'Track',
      detail: 'Le morceau monté de gauche à droite, avec son automation',
      image: 'Sonaa Studio, la vue Track : l’arrangement d’un morceau, de l’intro à l’outro, avec ses courbes',
    },
    clips: {
      nom: 'Clips',
      detail: 'Les 257 styles de l’atlas en clips prêts à glisser',
      image: 'Sonaa Studio, la banque de clips ouverte sur le dark disco, et les notes d’une basse',
    },
  },
  heroAffiches: 'Les prochaines soirées',
  tracksChapeau:
    'Les morceaux des artistes de SONAA, achetés directement à celles et ceux qui les ont faits.',
  tracksBientot: 'Bientôt',
  marchandFermeTexte:
    'Il n’y a rien à acheter sur SONAA pour l’instant. Cette adresse restera la même le jour où la vente ouvrira.',
  marchandFermeQuoi: 'Ce qui vient',
  marchandFermeRetour: 'Voir les soirées',
  tracksBientotTexte:
    'La vente ouvre bientôt. Les artistes pourront déposer leurs morceaux, fixer leur prix, ' +
    'et recevoir l’argent sans intermédiaire de plus que la banque.',
  lePanier: 'Panier',
  panierVide: 'Votre panier est vide.',
  panierVideAide: 'Rien ne se vend encore sur SONAA. Cela vient.',
  panierOuvrir: 'Ouvrir le panier',
  panierFermer: 'Fermer le panier',
  panierSousTotal: 'Sous-total',
  panierNArticles: (n) => (n <= 1 ? `${n} article` : `${n} articles`),
  plusDeLiens: 'Plus',
  fermerLeMenu: 'Fermer le menu',
  conditionsTitre: 'Conditions d’utilisation',
  conditionsObjet: 'Ce qu’est le service',
  conditionsCompte: 'Le compte',
  conditionsContenus: 'Ce que vous déposez',
  conditionsVente: 'La vente',
  conditionsResponsabilite: 'Responsabilités',
  conditionsDroit: 'Droit applicable',
  confidentialiteTitre: 'Politique de confidentialité',
  confidentialiteCollecte: 'Ce qui est collecté',
  confidentialiteCollecteCorps:
    'Si vous choisissez une ville dans votre profil ou dans la liste du calendrier, la modération de SONAA la voit dans la liste des comptes, avec votre adresse courriel. Elle n’est jamais publiée, et vous pouvez la retirer à tout moment depuis votre profil. Sans ville choisie, votre compte n’est rattaché à aucune ville. Si vous laissez votre adresse courriel pour être prévenu de Sonaa Studio, SONAA la garde avec la langue du site, la date et la phrase que vous avez acceptée. Elle sert à l’annonce de la sortie et aux nouvelles de Sonaa Studio, seule la modération la voit, et chaque envoi porte un lien pour vous désabonner. Télécharger Sonaa Studio et l’ouvrir la première fois demande un compte ; le logiciel garde sur votre ordinateur de quoi le reconnaître, et n’envoie de votre musique que ce que vous publiez. Si vous signalez un bogue depuis Sonaa Studio, SONAA garde votre message avec la version du logiciel, votre système et votre compte, pour corriger et vous répondre. Pour faire effacer votre adresse, écrivez à bonjour@sonaa.ca.',
  confidentialiteUsage: 'À quoi cela sert',
  confidentialiteConservation: 'Combien de temps',
  confidentialiteDroits: 'Vos droits',
  confidentialiteContact: 'Nous écrire',
  mentionsTitre: 'Mentions légales',
  mentionsEditeur: 'L’éditeur',
  mentionsHebergement: 'L’hébergement',
  mentionsContact: 'Contact',
  mentionsPropriete: 'Propriété intellectuelle',
  mentionsAffiliation: 'Liens d’affiliation',
  mentionsAffiliationCorps:
    'Les liens « Voir chez » des cours et des pages de marques mènent à des boutiques partenaires : Plugin Boutique, Reverb (par le réseau Awin) et Amazon.ca. Un achat fait par eux rapporte une petite commission à SONAA, sans frais pour l’acheteur. En tant que Partenaire Amazon, SONAA réalise un bénéfice sur les achats remplissant les conditions requises.',
  mentionsCartographie: 'Cartographie',
  mentionsCartographieCorps:
    'Les cartes interactives de SONAA sont rendues avec MapLibre GL à partir des tuiles vectorielles d’OpenFreeMap (© OpenMapTiles). Les données géographiques proviennent d’OpenStreetMap (© les contributeurs d’OpenStreetMap, sous licence ODbL).',
  juridiqueEnRedaction: 'Texte juridique en rédaction, à recevoir de l’avocat.',
  piedIndex: 'Index des 257 genres',
  piedPropositions: 'Propositions du public',
  piedCode: 'GitHub',
  piedEnLigne: (n) => `${n} en ligne`,
  conditionsCourt: 'Conditions',
  confidentialiteCourt: 'Confidentialité',
  mentionsCourt: 'Mentions',
  piedAjouterEvenement: 'Ajouter un événement',
  piedDeposerMixtape: 'Déposer un son',
  stockageUtilise: (u, max) => `${u} utilisés sur ${max}.`,
  stockageSansLimite: (u) => `${u} déposés, sans limite sur ce compte.`,
  voirTousLesArtistes: (n) => `Voir les ${n} artistes`,
  nMixtapes: (n) => (n <= 1 ? `${n} son` : `${n} sons`),
  aucunArtiste: 'Personne n’a encore publié de son.',
  mixtapesDeLaCommunaute: 'Tracks déposées dans ce style',
  voirLArtiste: 'Voir toutes ses tracks',
  artisteIntrouvable: 'Cet artiste n’a pas de son public.',
  retourAuxArtistes: 'Revenir aux artistes',
  lesStyles: 'Styles',
  /* « Calendrier » en francais depuis le 29 octobre 2026 : Mika veut le menu
     en francais (il gardait « Calendar » dans les deux langues depuis le
     7 septembre). */
  leCalendrier: 'Calendrier',
  leJeu: 'Jeu',
  descriptionFacultative: 'Description, si vous voulez',
  deposer: 'Déposer',
  etapeOnde: 'Lecture de la forme d’onde…',
  etapeEnvoi: 'Envoi du fichier…',
  etapeEnvoiPourcent: (n) => `Envoi… ${n} %`,
  etapeLigne: 'Enregistrement…',
  formatAudioRefuse: 'Format refusé. MP3, M4A, AAC, OGG ou WAV seulement.',
  audioTropLourd: (taille, max) =>
    `Fichier de ${taille} : la limite est de ${max}. Réencodez en 128 kbps, ou coupez-le en deux.`,
  mixtapeDeposee: 'C’est en ligne dans Tracks.',
  mesMixtapes: (n) => (n === 0 ? 'Mes tracks' : n === 1 ? '1 son déposé' : `${n} sons déposés`),
  aucuneMixtapeDeposee: 'Rien de déposé pour l’instant.',
  aucuneMixtapePubliee: 'Aucune mixtape publiée pour l’instant.',
  dureeInconnue: 'Durée inconnue',
  publie: 'Public',
  brouillon: 'Privé',
  nEcoutes: (n) => (n <= 1 ? `${n} écoute` : `${n} écoutes`),
  publier: 'Rendre public',
  depublier: 'Rendre privé',
  supprimer: 'Supprimer',
  confirmerSuppression: (titre) => `Supprimer « ${titre} » et son fichier, définitivement ?`,
  mixtapeIntrouvable: 'Ce son n’existe pas, ou n’est plus public.',
  retourAuxMixtapes: 'Revenir à Tracks',
  mixtapeIllisible: 'Le fichier n’a pas pu être lu.',
  avancerDansLaMixtape: 'Avancer dans le son',
  uniteMo: 'Mo',
  uniteGo: 'Go',
  deposerOuCliquer: 'Déposer ou cliquer',
  deposerLeFichier: 'Glissez votre son ici, ou cliquez',
  formatsAcceptes: 'FLAC ou WAV sans perte, ou MP3, M4A, OGG',
  sansPerte: 'sans perte',
  aiffRefuse:
    'AIFF et ALAC ne sont lus ni par Chrome ni par Firefox : le son serait muet pour ' +
    'presque tout le monde. Exportez en FLAC, qui est sans perte lui aussi, plus léger, ' +
    'et lu partout.',
  sansPerteTropLourd: (taille, max, minutesWav, minutesFlac) =>
    `Fichier de ${taille}, et la limite est de ${max}. Cela couvre environ ` +
    `${minutesWav} minutes de WAV ou ${minutesFlac} minutes de FLAC. Au-delà, ` +
    `c'est le total de stockage gratuit qui se remplit : exportez en FLAC, ` +
    `sans perte et deux fois plus léger.`,
  lesClubsEtFestivals: 'Atlas · Clubs, salles & festivals',
  clubsMenu: 'Atlas',
  clubsEtFestivalsTitre: 'Atlas des clubs, salles et festivals',
  clubsEtFestivalsChapeau: (nClubs, nVilles, nFestivals, nPays) =>
    `${nClubs} clubs et salles de référence dans ${nVilles} villes et ${nFestivals} grands festivals électroniques (1 000+ personnes) classés dans ${nPays} pays, réunis sur une carte interactive mondiale.`,
  clubsTout: 'Tout',
  clubsSeulement: (n) => `Clubs & bars musicaux (${n})`,
  festivalsSeulement: (n) => `Festivals (${n})`,
  sallesSeulement: (n) => `Salles de spectacle (${n})`,
  clubsCarteMondiale: 'Carte interactive mondiale · Clubs, bars musicaux & festivals',
  clubsCarteVueMonde: 'Monde',
  clubsZoneAtlantique: 'Am. du Nord & Europe',
  clubsZoneAmerique: 'Amérique du Nord',
  clubsZoneEurope: 'Europe',
  clubsTousLesPays: 'Tous les pays',
  clubsToutesLesVilles: 'Toutes les villes',
  clubsChercherLieu: 'Chercher un club, un bar musical, un festival, une salle, une ville…',
  clubsSectionTitre: 'Les meilleurs clubs et bars musicaux par ville',
  clubsSectionSousTitre: (nVilles) => `Sélection des clubs, afterhours et bars musicaux électroniques de référence dans ${nVilles} villes, avec leurs prochaines soirées à l’affiche.`,
  festivalsSectionTitre: 'Les meilleurs festivals par pays (1 000+ personnes)',
  festivalsSectionSousTitre: (nPays) => `Grands rassemblements de musique électronique de plus de 1 000 personnes dans ${nPays} pays.`,
  sallesSectionTitre: 'Salles de spectacle par ville',
  sallesSectionSousTitre: 'Salles de concert et de spectacle qui accueillent aussi des soirées électroniques, avec leurs prochaines dates.',
  lieuTypeClub: 'Club · Bar musical',
  lieuTypeSalle: 'Salle de spectacle',
  lieuTypeFestival: 'Festival',
  lieuCapacite: (n) => (n > 0 ? `${n.toLocaleString('fr-CA')} places` : ''),
  lieuDepuis: (annee) => `Depuis ${annee}`,
  lieuProchaineEdition: (debut, fin) => `Prochaine édition : ${plageDeJours(debut, fin, 'fr-CA')}`,
  lieuSiteOfficiel: 'Site officiel',
  lieuDecouvertDesc: (adresse) =>
    `Boîte de nuit ou salle repérée sur les cartes${adresse ? `, ${adresse}` : ''}. Fiche à compléter : styles, capacité et soirées viendront.`,
  lieuDecouvertBadge: 'Repéré sur les cartes',
  lieuVoirGoogleMaps: 'Voir sur Google Maps',
  lieuVoirOpenStreetMap: 'Voir sur OpenStreetMap',
  lieuInstagram: 'Instagram',
  lieuVoirCalendrierVille: (ville) => `Soirées à ${ville}`,
  lieuCentrerCarte: 'Voir sur la carte',
  lieuAgrandirCarte: 'Plein écran',
  lieuReduireCarte: 'Fermer la carte',
  lieuAucunResultat: 'Aucun club, bar musical, salle ni festival ne correspond à ces filtres.',
  lieuReinitialiserFiltres: 'Réinitialiser les filtres',
  lieuNClubs: (n) => `${n} club${n > 1 ? 's' : ''} & bar${n > 1 ? 's' : ''} musica${n > 1 ? 'ux' : 'l'}`,
  lieuNClubsSeuls: (n) => `${n} club${n > 1 ? 's' : ''} & bar${n > 1 ? 's' : ''}`,
  lieuNSallesSeules: (n) => `${n} salle${n > 1 ? 's' : ''} de spectacle`,
  lieuSallesSecondairesTitre: (n) => `Salles à louer & salles de spectacle (${n})`,
  lieuSalleTaillePetite: 'Moins de 500 places',
  lieuSalleTailleMoyenne: '500 à 1 999 places',
  lieuSalleTailleGrande: '2 000 places et plus',
  lieuSallesSecondairesBadge: 'Salles',
  espacesSeulement: (n) => `Espaces à louer (${n})`,
  espacesSectionTitre: 'Espaces à louer pour des soirées, par ville',
  espacesSectionSousTitre: 'Lofts, entrepôts, galeries et centres d’art que l’on loue pour une nuit, et où les collectifs montent leurs soirées techno, house et afters. Adresse et location vérifiées ; capacité seulement quand elle est publiée.',
  espacesBadge: 'Location',
  lieuTypeEspace: 'Espace à louer',
  lieuNEspaces: (n) => `${n} espace${n > 1 ? 's' : ''} à louer`,
  lieuCapaciteNonPubliee: 'Capacité non publiée',
  lieuSourceVerifiee: 'Source vérifiée',
  lieuGenresEspace: {
    loft: 'Loft',
    entrepot: 'Entrepôt',
    galerie: 'Galerie',
    'centre-art': 'Centre d’art',
    'espace-evenementiel': 'Espace événementiel',
    usine: 'Ancienne usine',
    eglise: 'Ancienne église',
    theatre: 'Théâtre',
    autre: 'Lieu atypique',
  },
  lieuProchainesSoirees: 'Prochaines soirées',
  lieuNSoireesAVenir: (n) => `${n} soirée${n > 1 ? 's' : ''} à venir`,
  lieuChargementSoirees: 'Chargement des prochaines soirées…',
  lieuAucuneSoireeAnnoncee: 'Aucune soirée annoncée pour le moment dans ce lieu.',
  lieuVoirToutesSoireesLieu: (n) => `Voir les ${n} soirées au calendrier`,
  lieuNFestivals: (n) => `${n} festival${n > 1 ? 's' : ''}`,
  lieuChercherDansZone: 'Chercher dans cette zone',
  lieuZoneVisibleActive: 'Zone visible · Tout afficher',
  lieuClassementFrequentation: 'Classés par fréquentation',
  lieuVoirToutClassement: (nAutres, debut, fin) =>
    `Afficher les ${nAutres} autres lieux classés (#${String(debut).padStart(2, '0')} à #${String(fin).padStart(2, '0')})`,
  lieuReduireTop5: 'Réduire au top 5',
  menuHamburgerOuvrir: 'Ouvrir le menu',
  menuHamburgerFermer: 'Fermer le menu',
  menuSectionEspace: 'Espace & outils',
  menuSectionLegal: 'Informations légales',
  encartMention: (annonceur) => `Annonce · ${annonceur}`,
  encartLibreMention: 'Espace à louer',
  encartLibreTexte: 'Votre magasin, votre label ou votre soirée ici, devant celles et ceux qui produisent, mixent et sortent.',
  encartLibreLien: 'Annoncer sur SONAA',
  bil: {
    titre: 'Billets',
    ficheAcheter: 'Billets sur SONAA',
    ficheVendre: 'Vous organisez cette soirée ? Vendez vos billets sur SONAA',
    vendusPar: (o) => `Vendus par ${o}`,
    toutInclus: 'Prix tout inclus',
    taxesIncluses: 'taxes incluses',
    complet: 'Complet',
    restant: (n) => (n === 1 ? 'Dernier billet' : `${n} restants`),
    gratuit: 'Gratuit',
    moins: 'Un de moins',
    plus: 'Un de plus',
    total: 'Total',
    nom: 'Nom',
    courriel: 'Courriel',
    payer: (prix) => `Payer ${prix}`,
    reserver: 'Réserver',
    envoi: 'Envoi…',
    versPaiement: 'Vers le paiement…',
    erreurs: {
      complet: "Il n'en reste plus assez. Baissez la quantité.",
      'evenement ferme': "La vente est fermée pour cette soirée.",
      'trop de demandes': 'Trop de commandes à la suite. Réessayez dans une minute.',
      'billet indisponible': "Ce billet n'est plus en vente.",
      'quantite refusee': 'Dix billets au plus par commande.',
      'paiement non configure': "Le paiement en ligne n'est pas encore ouvert.",
      'code invalide': 'Ce code ne marche pas pour cette soirée.',
      'code epuise': 'Ce code a déjà servi le nombre de fois prévu.',
      'vente refusee': "La vente à la porte n'est pas ouverte, ou le lien de porte a changé.",
      'trop de messages': 'Trois messages par jour au plus. Réessayez demain.',
      'rien a rembourser': 'Rien à rembourser sur cette commande.',
      'Stripe refuse le remboursement': 'Stripe refuse le remboursement. Regardez le solde de votre compte Stripe.',
      'aucun billet': 'Aucun billet à envoyer.',
      'commande inconnue': 'Commande introuvable.',
      'evenement inconnu': 'Soirée introuvable.',
      'profil d organisateur d abord': "Enregistrez d'abord votre profil.",
      'reponses manquantes': 'Répondez aux questions obligatoires.',
      'noms manquants': 'Indiquez un nom pour chaque billet.',
      'conditions refusees': "Acceptez les conditions de l'organisateur pour continuer.",
      'commande fermee': "Ce paiement n'est plus ouvert. Demandez à la porte de recommencer.",
      gratuit: "Un billet gratuit n'a rien à payer par carte : faites-le entrer avec « Encaissé ».",
      'date refusee': 'Choisissez une date à venir, différente de la date actuelle.',
      'deja relance': 'Cette personne a déjà été relancée.',
    },
    erreurAutre: "La commande n'a pas pu partir. Réessayez.",
    conditions: "Votre nom et votre courriel servent à vous envoyer vos billets, et sont transmis à l'organisateur de la soirée. Le paiement passe par Stripe, directement au compte de l'organisateur.",
    introuvable: "Ces billets ne sont pas en vente sur SONAA.",
    chargementEchoue: 'La page ne répond pas. Réessayez dans un instant.',
    merciTitre: 'Merci',
    merciPaye: 'Paiement reçu. Vos billets partent par courriel dans la minute.',
    merciAttente: "Le paiement se confirme. Vos billets partiront par courriel dès qu'il sera confirmé.",
    merciGratuit: "C'est réservé. Vos billets partent aussi par courriel.",
    voirBillet: (n, type) => `Billet ${n}, ${type}`,
    billetPresenter: 'Présentez ce code à la porte. Il fait entrer une personne, une fois.',
    billetEntre: (heure) => `Entré à ${heure}`,
    billetAnnule: 'Billet annulé',
    billetInconnu: 'Billet introuvable.',
    billetTaxes: (tps, tvq) => `Dont TPS ${tps} et TVQ ${tvq}`,
    billetValider: "Valider l'entrée",
    billetQr: 'Code QR du billet',
    orgTitre: 'Vendre ses billets sur SONAA',
    orgLede: "L'argent va directement sur votre compte Stripe. Vous suivez les ventes et les entrées en direct, et vos portiers scannent avec leur téléphone.",
    orgConnexion: 'Connectez-vous pour vendre vos billets.',
    orgSeConnecter: 'Se connecter',
    orgProfil: 'Votre profil',
    orgNom: "Nom du collectif ou de l'organisateur",
    orgCourriel: 'Courriel',
    orgTps: 'Numéro de TPS (facultatif)',
    orgTvq: 'Numéro de TVQ (facultatif)',
    orgEnregistrer: 'Enregistrer',
    orgEnregistre: 'Enregistré.',
    orgStripeTitre: 'Encaisser',
    orgStripeExplication: (exemple) => `Les billets se paient par Stripe, directement sur votre compte. Sur chaque billet payant, SONAA garde 2,5 % + 0,35 $ (3 $ au plus), rien sur les billets gratuits. Exemple : ${exemple}. Le prix que vous fixez est le prix payé, sans frais ajoutés.`,
    orgStripeBrancher: 'Ouvrir un compte Stripe',
    orgStripeReprendre: "Terminer l'inscription chez Stripe",
    orgStripePret: 'Compte Stripe prêt : vous pouvez vendre.',
    orgStripeAttente: 'Stripe vérifie votre compte. Revenez ici une fois les étapes terminées.',
    orgStripeIndispo: "Le paiement en ligne n'est pas encore ouvert sur SONAA. Les billets gratuits fonctionnent déjà.",
    orgStripeExistant: "J'ai déjà un compte Stripe",
    orgStripeRefuse: "Branchement annulé chez Stripe : rien n'a changé.",
    orgStripeDeja: 'Un compte Stripe prêt est déjà branché sur ce profil.',
    orgStripeErreur: "Le compte Stripe n'a pas pu être branché. Réessayez, ou écrivez à bonjour@sonaa.ca.",
    orgEvenements: 'Vos soirées',
    orgNouvelle: 'Nouvelle soirée',
    orgAucune: 'Aucune soirée pour le moment.',
    orgModifier: 'Modifier',
    orgTitreSoiree: 'Titre',
    orgVille: 'Ville',
    orgLieu: 'Lieu',
    orgAdresse: 'Adresse',
    orgDebut: 'Début',
    orgDescription: 'Description',
    orgSoireeId: 'Identifiant de la soirée dans le calendrier (facultatif)',
    orgStatut: 'État',
    statuts: { brouillon: 'Brouillon', en_vente: 'En vente', termine: 'Terminée', annule: 'Annulée' },
    orgTypes: 'Billets',
    orgTypeNom: 'Nom du billet',
    orgTypePrix: 'Prix tout inclus ($)',
    orgTypeQuantite: 'Quantité',
    orgTypeFin: 'Fin des ventes (facultatif)',
    orgTypeAjouter: 'Ajouter un billet',
    orgTypeRetirer: 'Retirer',
    orgCommissionDe: (prix) => `SONAA garde ${prix} par billet`,
    orgSauver: 'Enregistrer la soirée',
    orgFermer: 'Fermer',
    orgErreur: (champ) => `Vérifiez le champ : ${champ}.`,
    orgVendus: 'Vendus',
    orgEntres: 'Entrés',
    orgBrut: 'Ventes',
    orgCommission: 'Commission SONAA',
    orgNet: 'Net estimé, après Stripe',
    orgLienVente: 'Lien de vente',
    orgLienPorte: 'Lien de la porte',
    orgLienPorteNote: "À donner à vos portiers. Il ouvre le scan de cette soirée, et rien d'autre.",
    orgNouvelleCle: 'Changer le lien de la porte',
    orgExport: 'Exporter la liste (CSV)',
    orgCopier: 'Copier',
    orgCopie: 'Copié',
    porteTitre: 'Porte',
    portePortier: 'Votre nom',
    porteCamera: 'Scanner',
    porteArreter: 'Arrêter',
    porteSaisie: 'Code du billet',
    porteValider: 'Valider',
    porteHorsReseau: 'Hors réseau : les entrées sont gardées dans le téléphone et partiront au retour du réseau.',
    porteAttente: (n) => `${n} entrée${n > 1 ? 's' : ''} en attente d'envoi`,
    porteCompteur: (entres, total) => `${entres} entré${entres > 1 ? 's' : ''} sur ${total}`,
    porteResultats: { entre: 'Entrée', deja: 'Déjà entré', annule: 'Billet annulé', inconnu: 'Billet inconnu' },
    porteDeja: (heure, par) => (par ? `À ${heure}, par ${par}` : `À ${heure}`),
    porteCleRefusee: "Lien de porte refusé. Demandez le nouveau lien à l'organisateur.",
    porteSansCamera: "Ce téléphone ne lit pas les codes dans la page. Scannez avec l'appareil photo : le billet s'ouvre avec un bouton « Valider l'entrée ».",
    porteCharger: 'Mettre la liste à jour',
    porteListeDu: (heure) => `Liste à jour à ${heure}`,
    porteOnglets: { scan: 'Scanner', liste: 'Liste', vente: 'Vendre' },
    porteMauvaisePorte: 'Pas à cette porte',
    porteGroupeEntre: (n) => `${n} entrées`,
    porteFaireEntrerAutres: (n) => `Faire entrer ${n === 1 ? "l'autre billet" : `les ${n} autres billets`} de la commande`,
    porteFaireEntrer: 'Faire entrer',
    porteAnnulerEntree: "Annuler l'entrée",
    porteCameraRefusee: "La caméra est refusée. Autorisez-la dans les réglages du navigateur, ou tapez le code ci-dessous.",
    porteLecteurExterne: 'Un lecteur de codes branché au téléphone ou à l’ordinateur écrit dans ce champ.',
    porteReglages: 'Réglages de cette porte',
    porteTypesDeLaPorte: 'Billets acceptés à cette porte',
    porteSon: 'Son à chaque scan',
    porteChercher: 'Chercher un nom ou la fin du code',
    porteAucun: 'Personne.',
    porteInvite: 'invité',
    porteEntreA: (heure) => `entré à ${heure}`,
    porteImprimer: 'Imprimer la liste',
    porteType: 'Billet',
    porteCode: 'Code',
    porteVenteFermee: "La vente à la porte n'est pas ouverte pour cette soirée. L'organisateur l'ouvre dans son espace.",
    porteVenteType: 'Billet',
    porteVenteQuantite: 'Quantité',
    porteVenteNom: 'Nom (facultatif)',
    porteVenteAEncaisser: (montant) => `À encaisser : ${montant}`,
    porteVenteValider: 'Encaissé, faire entrer',
    porteVenteReseau: 'La vente à la porte demande du réseau.',
    porteVenteFaite: (billets, montant) => `${billets} ${billets > 1 ? 'billets ajoutés, déjà entrés' : 'billet ajouté, déjà entré'}. Encaissé : ${montant}.`,
    porteVenteNote: 'Vous encaissez vous-même, comptant ou avec votre terminal. SONAA ne prend rien sur la vente à la porte.',
    porteVenteEnLigne: 'Payer sur son téléphone',
    porteVenteEnLigneNote: 'La personne scanne ce code, paie en ligne, puis vous montre son billet.',
    prixLibreDes: (prix) => `Prix libre, dès ${prix}`,
    prixLibreMontant: 'Votre prix par billet ($)',
    prixLibreTropBas: 'Le prix libre ne descend pas sous le minimum.',
    enVenteLe: (date) => `En vente le ${date}`,
    places: (n) => `Fait entrer ${n} personnes`,
    minimum: (n) => `${n} au minimum`,
    codePromo: 'Code promo ou code d’accès',
    codeAppliquer: 'Appliquer',
    codeValide: (code) => `Code ${code} appliqué.`,
    attenteTitre: "Liste d'attente",
    attenteExplication: "C'est complet. Laissez votre courriel : si des billets se libèrent, vous serez prévenu dans l'ordre d'inscription.",
    attenteValider: "M'inscrire",
    attenteFaite: "C'est noté. Vous recevrez un courriel si des billets se libèrent.",
    retrouverLien: 'Retrouver mes billets',
    retrouverTitre: 'Retrouver mes billets',
    retrouverLede: "Entrez le courriel utilisé à l'achat : vos billets des soirées à venir y repartent.",
    retrouverValider: 'Renvoyer mes billets',
    retrouverFait: "Si des billets existent pour cette adresse, ils viennent de partir. Regardez aussi dans les indésirables.",
    billetTransfere: "Ce billet a été donné. Ce code ne fait plus entrer personne.",
    billetAgenda: 'Ajouter à mon agenda',
    billetGoogle: 'Google Agenda',
    billetImprimer: 'Imprimer',
    donnerTitre: 'Donner ce billet à quelqu’un',
    donnerExplication: "Un nouveau code part par courriel à la personne. Celui-ci ne fera plus entrer personne. C'est gratuit.",
    donnerValider: 'Donner le billet',
    donnerFait: (courriel) => `Billet donné. Le nouveau code est parti à ${courriel}.`,
    donnerRefuse: "Ce billet ne peut plus être donné : il est déjà entré, annulé, ou a changé de main trois fois.",
    orgNotifier: 'Me prévenir par courriel à chaque vente',
    orgChamps: {
      titre: 'titre',
      ville: 'ville',
      lieu: 'lieu',
      debut: 'début',
      capacite: 'capacité',
      types: 'billets (nom, prix, quantité)',
      quantites: 'minimum et maximum par commande',
      dates: 'dates de vente',
      palier: 'palier',
      codes: 'codes promo',
      illisible: 'formulaire',
      questions: 'questions (un libellé, et deux choix au moins pour une liste)',
      liens: 'liens de suivi (un nom, et un code de 2 à 30 lettres, chiffres ou tirets)',
      retenues: 'places retenues (moins que la capacité)',
      publication: 'date de mise en vente',
    },
    orgCapacite: 'Capacité de la salle (facultatif)',
    orgListeAttente: "Liste d'attente quand c'est complet",
    orgVentePorte: 'Vente à la porte',
    orgRappel: 'Rappel par courriel la veille',
    orgTypePrixMin: 'Prix minimum ($)',
    orgTypeOptions: 'Options',
    orgTypeDescription: 'Description courte',
    orgTypeDebut: 'Début des ventes (facultatif)',
    orgTypePlaces: 'Personnes par billet',
    orgTypeMin: 'Minimum par commande',
    orgTypeMax: 'Maximum par commande',
    orgTypeApres: "S'ouvre quand ce billet est épuisé",
    orgTypeApresAucun: 'Tout de suite',
    orgTypePrixLibre: "Prix libre : l'acheteur paie ce qu'il veut, au moins le minimum",
    orgTypeCache: "Caché : seul un code d'accès l'affiche",
    orgCodes: 'Codes promo',
    orgCodesNote: "Un rabais en pourcentage ou en dollars, ou un code d'accès qui affiche les billets cachés. Le lien de vente suivi de ?code=VOTRECODE le remplit d'avance.",
    orgCode: 'Code',
    orgCodeUtilise: (n) => `${n} utilisé${n > 1 ? 's' : ''}`,
    orgCodeGenre: 'Genre',
    orgCodeGenres: { pc: 'Rabais en %', fixe: 'Rabais en $', acces: "Code d'accès" },
    orgCodePc: 'Rabais (%)',
    orgCodeFixe: 'Rabais par billet ($)',
    orgCodeMax: 'Billets au plus (facultatif)',
    orgCodeFin: 'Valable jusqu’au (facultatif)',
    orgCodeTypes: 'Billets visés (aucun coché : tous)',
    orgCodeDebloque: 'Affiche aussi les billets cachés visés',
    orgCodeAjouter: 'Ajouter un code',
    orgChercherCommande: 'Chercher un nom, un courriel ou un code',
    orgSources: { en_ligne: 'En ligne', invite: 'Invité', porte: 'À la porte', manuel: 'Ajoutée à la main' },
    orgRemboursee: 'remboursée',
    orgRembourseEnPartie: (montant) => `${montant} remboursé`,
    orgValide: 'valide',
    orgStatutsBillet: { annule: 'annulé', transfere: 'donné' },
    orgRembourserBillet: (montant) => `Rembourser ce billet (${montant})`,
    orgRembourser: 'Rembourser la commande',
    orgRembourserConfirmer: (montant) => `Confirmer le remboursement de ${montant}`,
    orgRembourseFait: "Remboursé. L'acheteur est prévenu par Stripe et ses billets sont annulés.",
    orgRenvoyer: 'Renvoyer les billets',
    orgRenvoye: 'Billets renvoyés.',
    orgInvitesTitre: 'Invités',
    orgInvitesNote: 'Une personne par ligne : « Nom », « Nom, courriel » ou « Nom, courriel, 2 ». Les invités ont un billet gratuit et passent par la même porte.',
    orgInvitesListe: 'Liste',
    orgInvitesExemple: 'Alex Tremblay, alex@exemple.ca, 2',
    orgInvitesEnvoyer: 'Envoyer leur billet à ceux qui ont un courriel',
    orgInvitesAjouter: (n) => `Ajouter ${n} invité${n > 1 ? 's' : ''}`,
    orgInvitesFait: (personnes, billets) => `${personnes} invité${personnes > 1 ? 's' : ''} ajouté${personnes > 1 ? 's' : ''}, ${billets} billet${billets > 1 ? 's' : ''}.`,
    orgAttenteTitre: (n) => `Liste d'attente (${n})`,
    orgAttenteNote: "Quand des billets se libèrent (remboursement, places ajoutées), les premiers inscrits sont prévenus par courriel avec le lien de vente.",
    orgAttentePrevenu: (date) => `prévenu ${date}`,
    orgAttentePrevenir: 'Prévenir pour les places libres',
    orgAttentePrevenus: (n) => `${n} personne${n > 1 ? 's' : ''} prévenue${n > 1 ? 's' : ''}.`,
    orgMessageTitre: 'Écrire aux participants',
    orgMessageNote: "Un courriel à chaque acheteur et à chaque personne à qui un billet a été donné : un changement d'heure, de salle, une consigne. Trois messages par jour au plus.",
    orgMessageSujet: 'Sujet',
    orgMessagePour: 'Pour',
    orgMessageTous: 'Tout le monde',
    orgMessageTexte: 'Message',
    orgMessageEnvoyer: 'Envoyer',
    orgMessageFait: (n) => `Envoyé à ${n} adresse${n > 1 ? 's' : ''}.`,
    orgRapport: 'Rapport',
    orgRapportTypes: 'Par billet',
    orgRapportSources: 'Par provenance',
    orgRapportRembourse: 'Remboursé',
    orgRapportJours: 'Ventes par jour',
    orgRapportEntrees: 'Entrées par quart d’heure',
    orgAnnulerTitre: 'Annuler la soirée',
    orgAnnulerNote: "La vente s'arrête, chaque commande payée est remboursée en entier, commission de SONAA comprise, et chaque acheteur reçoit un courriel. Cela ne se défait pas.",
    orgAnnuler: 'Annuler la soirée',
    orgAnnulerConfirmer: 'Oui, annuler et rembourser tout le monde',
    orgAnnulerEnCours: (n) => `${n} commande${n > 1 ? 's' : ''} remboursée${n > 1 ? 's' : ''}.`,
    orgAnnulerFait: (n) => `Soirée annulée. ${n} commande${n > 1 ? 's' : ''} remboursée${n > 1 ? 's' : ''}.`,
    orgInvites: 'Invités',
    orgPorte: 'Vendus à la porte',
    orgAttente: "En liste d'attente",
    orgAffiche: 'Télécharger le code QR (affiche)',
    orgIntegrer: 'À coller dans votre site',
    orgDupliquer: 'Dupliquer',
    orgCommandes: 'Commandes',
    extras: 'Extras',
    extraNote: 'Remis à la porte sur présentation de son code.',
    donTitre: 'Faire un don',
    donMontant: 'Montant du don ($)',
    donDes: (prix) => `Au moins ${prix}`,
    fraisInclus: (frais) => `dont ${frais} de frais de service`,
    questionsTitre: "Les questions de l'organisateur",
    obligatoire: 'obligatoire',
    choisir: 'Choisir…',
    nomsTitre: 'Un nom sur chaque billet',
    conditionsOrganisateur: "Les conditions de l'organisateur",
    accepterConditions: "J'accepte les conditions de l'organisateur",
    infolettreCase: (organisateur) => `Recevoir les nouvelles de ${organisateur} par courriel`,
    reporteeDe: (avant) => `Soirée reportée : elle devait avoir lieu le ${avant}.`,
    autresDates: 'Autres dates',
    ouvertureTitre: "Être prévenu à l'ouverture",
    ouvertureExplication: "La vente n'est pas encore ouverte. Laissez votre courriel : le lien vous arrive dès l'ouverture.",
    ouvertureValider: 'Me prévenir',
    ouvertureFaite: "C'est noté. Vous recevrez un courriel à l'ouverture de la vente.",
    payerTitre: 'Paiement',
    payerVers: 'Ouverture du paiement sécurisé…',
    payerFait: "C'est payé. Vos billets sont déjà entrés, et partent aussi par courriel.",
    extraPresenter: (type) => `Présentez ce code à la porte pour recevoir : ${type}.`,
    extraRemis: (heure) => `Remis à ${heure}`,
    billetReporte: (avant) => `Soirée reportée : elle devait avoir lieu le ${avant}. Ce billet reste valide pour la nouvelle date.`,
    porteExtraRemis: 'Extra à remettre',
    porteExtraDeja: 'Extra déjà remis',
    porteExtra: 'extra',
    porteVenteCarte: 'Carte : payer sur son téléphone',
    porteCarteMontrer: (montant) => `Faites scanner ce code : ${montant} à payer par carte, Apple Pay ou Google Pay.`,
    porteCarteAttente: 'En attente du paiement…',
    porteCartePayee: (billets) => `Payé. ${billets} ${billets > 1 ? 'billets ajoutés, déjà entrés' : 'billet ajouté, déjà entré'}.`,
    porteCarteExpiree: 'Paiement expiré. Recommencez la vente.',
    porteCarteAbandonner: 'Abandonner',
    porteCarteNote: "Sans terminal : la personne paie sur son téléphone, directement au compte Stripe de l'organisateur.",
    porteModeComptant: 'Comptant ou terminal',
    porteNouvelleVente: 'Nouvelle vente',
    orgTypeGenre: 'Genre',
    orgGenres: { billet: "Billet d'entrée", extra: 'Extra remis à la porte', don: 'Don' },
    orgDonNote: "Montant libre choisi par l'acheteur, au moins le minimum. SONAA ne prend rien sur un don.",
    orgFrais: 'Les frais de SONAA',
    orgFraisAbsorbes: 'Inclus dans mon prix : je reçois mon prix moins les frais',
    orgFraisAcheteur: "Ajoutés pour l'acheteur : le prix affiché les comprend, je reçois mon prix entier",
    orgPrixAffiche: (prix) => `Prix affiché à l'acheteur : ${prix}`,
    orgAchat: "À l'achat",
    orgQuestions: "Questions à l'acheteur",
    orgQuestionLibelle: 'Question',
    orgQuestionGenre: 'Réponse',
    orgQuestionGenres: { texte: 'Texte libre', choix: 'Un choix dans une liste', case: 'Case à cocher' },
    orgQuestionChoix: 'Choix, séparés par des virgules',
    orgQuestionObligatoire: 'Obligatoire',
    orgQuestionAjouter: 'Ajouter une question',
    orgNomsParBillet: 'Demander un nom pour chaque billet',
    orgConditions: "Vos conditions (facultatif) : l'acheteur doit les accepter",
    orgInfolettre: "Proposer votre infolettre à l'acheteur (case décochée par défaut)",
    orgMessageAchat: 'Un mot dans le courriel des billets (facultatif)',
    orgRetenues: 'Places retenues : hors vente, prises en premier par les invités',
    orgPublierLe: 'Mettre en vente automatiquement le (facultatif)',
    orgLiens: 'Liens de suivi',
    orgLiensNote: 'Un lien par promoteur ou par canal : ses visites et ses ventes sont dans le rapport.',
    orgLienNom: 'Nom (promoteur, canal)',
    orgLienCode: 'Code du lien',
    orgLienAjouter: 'Ajouter un lien',
    orgLienVues: (n) => `${n} visite${n > 1 ? 's' : ''}`,
    orgManuel: 'Ajoutés à la main',
    orgExtras: 'Extras',
    orgDons: 'Dons',
    orgCarte: 'par carte',
    orgReponses: 'Réponses',
    orgInfolettreOui: 'accepte votre infolettre',
    orgViaLien: (code) => `par le lien ${code}`,
    orgNote: 'Note interne',
    orgAnnulerCommande: 'Annuler la commande',
    orgAnnulerCommandeConfirmer: 'Confirmer : ses billets ne feront plus entrer personne',
    orgAnnuleFait: 'Commande annulée.',
    orgManuelleTitre: 'Ajouter une commande',
    orgManuelleNote: "Des billets vendus ailleurs : virement, comptant d'avance, partenaire. Aucun paiement ne passe par SONAA, aucune commission.",
    orgManuelleMontant: 'Montant reçu ($, facultatif)',
    orgManuelleEnvoyer: 'Envoyer les billets par courriel',
    orgManuelleAjouter: 'Ajouter la commande',
    orgManuelleFaite: (n) => `${n} billet${n > 1 ? 's' : ''} ajouté${n > 1 ? 's' : ''}.`,
    orgPaniersTitre: (n) => `Paniers abandonnés (${n})`,
    orgPaniersNote: "Ces personnes ont commencé une commande sans la payer, et n'ont rien acheté depuis. Vous pouvez relancer chacune une fois, avec le lien de vente.",
    orgRelancer: 'Relancer',
    orgRelance: (date) => `relancé ${date}`,
    orgRelanceFaite: 'Relance envoyée.',
    orgReporterTitre: 'Reporter la soirée',
    orgReporterNote: "Une nouvelle date : les billets restent valides, chaque détenteur reçoit un courriel et peut vous répondre s'il ne peut plus venir. Le rappel de la veille repartira.",
    orgReporterNouvelle: 'Nouvelle date',
    orgReporter: 'Reporter et prévenir les détenteurs',
    orgReporterFait: (n) => `Soirée reportée. ${n} personne${n > 1 ? 's' : ''} prévenue${n > 1 ? 's' : ''}.`,
    orgReporteeDe: (date) => `reportée, au lieu du ${date}`,
    orgSerieTitre: 'Autres dates',
    orgSerieNote: "La même soirée à d'autres dates, mêmes billets et mêmes codes, en brouillon. Les dates de vente suivent. La page d'achat montre les autres dates.",
    orgSerieCombien: 'Combien de dates de plus',
    orgSerieFrequence: 'Rythme',
    orgSerieFrequences: { '1': 'Chaque jour', '7': 'Chaque semaine', '14': 'Toutes les deux semaines', '28': 'Toutes les quatre semaines' },
    orgSerieCreer: (n) => `Créer ${n} date${n > 1 ? 's' : ''}`,
    orgSerieFaite: (n) => `${n} date${n > 1 ? 's' : ''} créée${n > 1 ? 's' : ''}, en brouillon.`,
    orgProgramme: (date) => `mise en vente le ${date}`,
    orgAttenteOuverture: "attend l'ouverture",
    orgRapportLiens: 'Par lien de suivi',
    orgRapportVues: 'Visites',
  },
  annoncerTitre: 'Annoncez sur SONAA',
  annoncerLede: 'Un encart au mois, posé là où la page parle déjà de ce que vous vendez : les synthés dans les cours de production, une marque sur sa page, votre ville dans le calendrier.',
  annoncerPublicTitre: 'Qui lit SONAA',
  annoncerPublicCorps: 'Des productrices et des producteurs, des DJ et des gens qui sortent. Ils viennent apprendre à produire un style (257 styles, avec les machines qui les ont faits), suivre les nouveautés de leurs marques, trouver une soirée ou un label (2 460 labels, dont 128 au Québec).',
  annoncerChiffresTitre: 'Les 30 derniers jours',
  annoncerVisiteurs: 'visiteurs',
  annoncerVues: 'pages vues',
  annoncerCanada: 'au Canada',
  annoncerMobile: 'sur téléphone',
  annoncerChiffresNote: 'Mesuré par SONAA lui-même, sans cookie. Un visiteur compte une fois par jour.',
  annoncerEmplacementsTitre: 'Les emplacements',
  annoncerEmplacementNom: {
    accueil: 'L’accueil',
    cours: 'Les cours de production',
    marque: 'Les pages de marques',
    calendrier: 'Le calendrier d’une ville',
  },
  annoncerEmplacementCorps: {
    accueil: 'Pleine largeur, sous les soirées à venir. Tout le monde passe par là.',
    cours: 'À côté des machines de chaque cours « Produire ce style ». Vous pouvez choisir les styles : dark disco, acid, techno de Detroit…',
    marque: 'Sur la page d’une marque ou d’une machine des news (Moog, Elektron, Roland, Korg…), ou de toutes.',
    calendrier: 'Sous les soirées d’une ville, Montréal par exemple. Pour un magasin, une salle ou un promoteur du coin.',
  },
  annoncerFormatTitre: 'Le format',
  annoncerFormatCorps: 'Une image de 1200 × 400 px (JPG, PNG ou WebP, moins de 300 Ko), un lien, et une phrase en français et en anglais. Pas d’animation, pas de son, pas de fenêtre qui s’ouvre.',
  annoncerPisteTitre: 'Sans pistage',
  annoncerPisteCorps: 'Le ciblage vient de la page, jamais du visiteur. Aucun cookie, aucun profil, aucun script de régie : l’annonce reste conforme à la Loi 25 sans bandeau de consentement.',
  annoncerRapportTitre: 'Le rapport',
  annoncerRapportCorps: 'Chaque mois, le nombre d’affichages et de clics de votre encart, par emplacement. Vos liens portent utm_source=sonaa pour que vous voyiez les visites dans vos propres statistiques.',
  annoncerTarifTitre: 'Le tarif',
  annoncerTarifCorps: 'Un forfait au mois, par emplacement, sans engagement au-delà du mois payé. Écrivez-nous pour le tarif et les disponibilités.',
  annoncerFormTitre: 'Nous écrire',
  annoncerNom: 'Votre nom',
  annoncerEntreprise: 'Entreprise',
  annoncerCourriel: 'Courriel',
  annoncerMessage: 'Votre message : emplacements, période, ce que vous voulez annoncer',
  annoncerEnvoyer: 'Envoyer',
  annoncerEnvoi: 'Envoi…',
  annoncerEnvoye: 'Merci, votre message est bien arrivé. On vous répond par courriel.',
  annoncerErreur: 'L’envoi n’a pas marché. Réessayez dans un instant.',
  adminAnnonces: 'Annonces',
  adminEncartsTitre: 'Encarts, 30 derniers jours',
  adminEncartsVide: 'Aucun affichage mesuré pour l’instant.',
  adminEncartsColonnes: ['Encart', 'Emplacement', 'Affichages', 'Clics', 'Taux de clic'],
  adminDemandesTitre: (n) => `Demandes d’annonceurs (${n})`,
  adminDemandesVide: 'Aucune demande pour l’instant.',
  menuRechercher: 'Rechercher'
};

const EN: Dictionnaire = {
  demos: DEMOS_EN,
  studioPage: STUDIO_PAGE_EN,
  studioSeo: STUDIO_SEO_EN,
  parcourir: 'Browse',
  revenir: 'Back',
  chercherUnGenre: 'Search a genre',
  fermerRecherche: 'Close search',
  nomDunGenre: 'Genre name',
  aucunGenreDeCeNom: 'No genre by that name.',
  retourAtlas: 'SONAA, back to home',
  decennie: (d) => `${d}s`,
  stylesChapeau: (m) => `Their history, their tracks, their labels, and a lesson on producing each one. ${m} tracks to play.`,
  genresAppuyez: (n) => `${n} genres. Tap to open.`,
  nGenres: (n) => `${n} genres`,
  nDerives: (n) => `${n} offshoot${n > 1 ? 's' : ''}`,
  nMorceaux: (n) => `${n} track${n > 1 ? 's' : ''}`,
  etiquetteGenres: 'Genres',
  etiquetteMorceaux: 'Tracks',
  bpm: (b, h) => `${b} to ${h} BPM`,
  ecouter: 'Play',
  pause: 'Pause',
  lecture: 'Play',
  morceauPrecedent: 'Previous track',
  morceauSuivant: 'Next track',
  aucunMorceau: 'No track has been recorded for this genre yet.',
  lectureEnCours: 'Now playing',
  origine: 'origin',
  chargement: 'Loading…',
  appuyezEncoreCourt: 'Tap again for sound',
  appuyezEncore: 'Tap again to start the sound.',
  pisteIllisible: 'Track unavailable',
  aPropos: 'About',
  index: 'Index',
  navigationDuSite: 'Site navigation',
  choixDeLangue: 'Interface language',
  villeLibelle: "City",
  /* EN ANGLAIS, ZERO PREND LE PLURIEL : « 0 offshoots », la ou le francais
     ecrit « 0 dérivé ». La regle n'est donc pas la meme des deux cotes, et
     copier `n > 1` du francais donnait « 0 direct offshoot », vu a l'ecran. */
  nGenresSurTotal: (n, total) => `${n} genre${n === 1 ? '' : 's'} of ${total}`,
  genresPrincipauxSur: (n, total) => `Main genres (${n} of ${total})`,
  encoreNCaracteres: (n) => `${n} more character${n === 1 ? '' : 's'}`,
  nDerivesDirects: (n) => `${n} direct offshoot${n === 1 ? '' : 's'}`,
  derivesEtDescendance: (nom, d, total) => `${nom} · ${d} direct offshoot${d === 1 ? '' : 's'}, ${total} genre${total === 1 ? '' : 's'} in all`,
  releveDu: (quand) => ` · surveyed on ${quand}`,
  fondateurDeLaFamille: (famille) => `founder of the ${famille} family`,
  villeDattacheEnregistree: (ville) => `Home city saved: ${ville}.`,
  noteDeModeration: (note) => `Moderation note: ${note}`,
  nSoireesAVenir: (n) => `${n} upcoming night${n === 1 ? '' : 's'}`,
  rienPourLaRechercheRa: (quoi, ville) => `Nothing matching “${quoi}” among the nights Resident Advisor lists in ${ville} over the next three months.`,
  rienDAnnonce: (quand, ville, style) => `Nothing announced ${quand} in ${ville}${style ? ` in ${style}` : ''}. Look at the days ahead, or change style.`,
  raNeDistinguePas: "Resident Advisor does not distinguish",
  rechercheElargieA: (valeur) => `: the search was widened to “${valeur}”.`,
  aucunEquivalentDe: "No equivalent of",
  chezRaVoiciTout: " on Resident Advisor: here is everything on in town.",
  raNeCouvrePas: (ville) => `Resident Advisor does not cover ${ville}. The city stays in SONAA, its nights will come from elsewhere.`,
  raNeRepondPas: "Resident Advisor is not responding, so the list is empty even though the city has nights.",
  propositionEnregistree: "Proposal saved. It appears right away in",
  ouElleSoutenue: ", where it can be supported or challenged before being decided.",
  propositionAccepteePasAuto: "An accepted proposal does not enter the atlas automatically: it is carried into the corpus by hand, with its sources.",
  toutVoir: "see all",
  indexIntro: (familles, genres) => `Hierarchical navigation of the ${familles} families and their ${genres} genres. Same content and same links as the space, without the visuals.`,
  genresDeLaFamille: (nom) => `Genres of the ${nom} family`,
  pageDemandeConnexion: "This page requires signing in. It shows nothing more than",
  pasModerateur: "Your account is not a moderator. The queue below is public anyway: it is visible on",
  propositionsEnAttenteTete: "Pending proposals, the most supported first.",
  corpusParCommit: ": the corpus changes by commit, with its sources. Mark “carried into the corpus” once the work is really done.",
  leGenre: "The genre",
  vuesParMorceau: "views per track on YouTube",
  connecte: "Signed in",
  enTantQue: (nom) => ` as ${nom}`,
  sousLePseudonyme: (pseudo) => ` under the pseudonym ${pseudo}`,
  virguleModerateur: ", moderator",
  genresLeRevendiquent: (combien) => `${combien} genres claim it, the scene does not decide`,
  aucuneVilleDeCeNom: (combien) => `No city by that name. SONAA knows ${combien} so far.`,
  peutLeurEchapper: "a night that plays techno without calling itself a techno night can slip past them.",
  roleOrigine: "origin",
  roleCanon: "canon",
  legendeOrigine: "the track that founds the genre",
  installerIosAvant: "To keep SONAA on your home screen: tap",
  partager: "Share",
  installerIosApres: "at the bottom of the screen, then",
  compris: "Got it",
  fermerLaFiche: "Close",
  stylesDeCetArtiste: "This artist’s styles",
  lesArtistesDuStyle: "Artists in this style",
  artistesDouVientLaListe: (quand) =>
    `Ranked by listener count on Last.fm, and kept when their records confirm the style on Discogs. Surveyed on ${quand}.`,
  moisPrecedent: "Previous month",
  moisSuivant: "Next month",
  choixSurCetteMachine:
    "The choice stays on this machine; to keep it from one device to the next, put it in",
  effacer: "Clear",
  sonaaConnaitNVilles: (n) => `SONAA knows ${n} cities.`,
  voirLaFiche: "See the full listing",
  replierLaFiche: "Collapse",
  plateau: "Line-up",
  ouLibelle: "Where",
  quandLibelle: "When",
  combien: "How much",
  organisePar: "Organised by",
  lAnnonce: "The announcement",
  pasDeDetailIci: "Resident Advisor does not give SONAA the detail of this night. What is above is everything it announces.",
  ouvrirChezLaSource: "Open at the source",
  jusqua: "until",
  echap: "Esc",
  moderationMenu: "Moderation",
  deconnexion: "Sign out",
  reessayer: "Try again",
  pastilleParentAutreFamille: "A dot marks a parent from another family",
  parFamille: "By family",
  parEpoque: "By era",
  aucunCommentaireSignale: "No reported comment. The queue only shows messages that were reported or hidden.",
  seConnecterDiscussion: "Sign in to join the discussion",
  proposerUneTrack: "Suggest a track",
  signalerUneCorrection: "Report a correction",
  lienConnexionPartiVers: "A sign-in link has just been sent to",
  allerListeFamilles: "Go to the list of families",
  chaineChronologiqueCourt: "Chronological chain",
  nonDisponibleSurCetteVersion: "Not available on this build of the site.",
  elleAjouteLesDecisions: ", it adds the decisions.",
  lecteurPasCharge: "The YouTube player could not load. The sleeve stays on screen.",
  seConnecterPourVoter: "Sign in to vote and suggest tracks",
  referenceEtablie: "an established reference",
  medianeDe: "median of",
  sourceIndiquee: "source given",
  reporteeDansLeCorpus: "Carried into the corpus",
  filtreSur: "Filtered on",
  seDeconnecter: "Sign out",
  mettreAJour: "Update",
  plusTard: "Later",
  ecouterCourt: "Listen",
  voirSurLaCarte: "See on the map",
  tuSaisDansQuelGenre: "Do you know which genre it belongs to? Suggest it, we will review it.",
  choisirGenreEtProposer: "Pick the genre and suggest",
  chercheLeGenreCiDessus: "Find the genre above, open it, then use “Suggest a track”.",
  artistesSepares: "Artists, separated by commas",
  stylesSepares: "Styles, separated by commas",
  aujourdhuiOnglet: "Today",
  finDeSemaineOnglet: "This weekend",
  joursSuivantsOnglet: "The days ahead",
  quandAujourdhui: "today",
  quandWeekend: "this weekend",
  quandSuite: "in the days ahead",
  ledeCalendrier: "What is on in your city, in the styles you follow. Nights come from Resident Advisor, Ticketmaster, Shotgun, Eventbrite, Lepointdevente and from entries made by hand; every title links back to its source, and the badge says which one.",
  changerDeVille: "Change city",
  fermerCourt: "Close",
  tousLesStyles: "Every style",
  lectureAgenda: "Loading the listings…",
  lieuNonAnnonce: "Venue not announced",
  ajouteeALaMain: "added by hand",
  choisirTiret: "Pick…",
  compteurSoirees: (n, quand, ville, reste) =>
    `${n} night${n === 1 ? '' : 's'} ${quand} in ${ville}${reste}.`,
  compteurRecherche: (n, quoi, ville) =>
    `${n} night${n === 1 ? '' : 's'} for “${quoi}” in ${ville}, over the next three months.`,
  lesNpremieres: (n) => `, the first ${n}`,
  styleAvecNombre: (n) => `Styles (${n})`,

  revenirAccueil: "Back to the home page",
  sonaaRevenirAccueil: "SONAA, back to the home page",
  chercherUnGenreCourt: "Search a genre",
  chercherGenreArbre: "Search a genre in the tree",
  sonaaRevenirAtlas: "SONAA, back to the Atlas view",
  revenirAtlasCourt: "Back to the Atlas",
  remonterNiveau: "Up one level",
  deployerChemin: "Show the full path",
  replierChemin: "Collapse the path",
  controlesNavigation: "Navigation controls",
  chercherGenreArtisteLabel: "Search a genre, an artist, a label",
  zoomArriere: "Zoom out",
  zoomArriereTouche: "Zoom out (-)",
  ouvrirIndex: "Open the index, full navigation of families and genres",
  aideChercher: "search a genre, an artist, a label",
  aideOuvrirGenre: "open a genre, its tracks and its offshoots",
  aideSeDeplacer: "move around",
  aideRemonter: "up one level",
  aideVueEnsemble: "back to the overview",
  aideOuvrirDerives: "open a genre and its offshoots",
  chercherSalleArtisteSoiree: "Search a venue, an artist, a night",
  chercherDansAffichees: "Search within the nights shown",
  unInstant: "One moment…",
  choisissezVille: "Pick a city.",
  unJour: "A day",
  ceSoir: "Tonight",
  aLireAussi: "Also worth reading",
  ceSoirA: (ville) => `Tonight in ${ville}`,
  voirToutLeCalendrier: "The whole calendar",
  demain: "Tomorrow",
  toutesLesDates: "All",
  autreDate: "Another date",
  ajouterPlus: "+ Add",
  surTroisMois: "over the next three months",
  votreProfil: "your profile",
  ilsNeCouvrentPasTout: "They do not cover everything",
  parentAutreFamille: "Parent from another family",
  chaineChronologique: "Chronological chain",
  ouvrirTracksEtFiche: "Open the tracks and the genre page",
  filiationDebattue: "Disputed lineage",
  identifiantDuGenre: "genre identifier, for example dubtechno",
  commentairesSignales: "Reported comments",
  fermerRouvrirCommentaires: "Close or reopen comments on a genre",
  lectureDeLaFile: "Loading the queue…",
  masqueCourt: "hidden",
  placeholderCommentaire: "What you know about this genre, what you listen to.",
  ecrireUnMessage: "Write a message",
  desapprouver: "Downvote",
  commentairesFermes: "Comments are closed on this genre.",
  personneNaEcrit: "Nobody has written about this genre yet.",
  messageRetire: "Message removed by moderation.",
  aSoutenirOuContester: "to support or dispute",
  nomSurLaSortie: "Name as it appears on the release",
  surQuoiVousAppuyez: "What are you basing this on? A sleeve, an interview, a release date, a listen.",
  lesPropositionsEnAttente: "the pending proposals",
  ceQuiDoitChanger: "What should change",
  ceQuiDevraitEtreEcrit: "What it should say",
  leGenreDontIlDescend: "The genre it comes from, in your view",
  choisirUnGenre: "Pick a genre…",
  votreAdresse: "Your email",
  neeDe: "Born from",
  aDonne: "Led to",
  revenirNavigation: "Back to navigation",
  genresDansLeTemps: "genres over time, by family",
  moderation: "Moderation",
  revenirAccueilTexte: "Back to the home page",
  lesPropositions: "the proposals",
  laPageDesPropositions: "the proposals page",
  accepterNePublieRien: "Accepting publishes nothing",
  laFileEstVide: "The queue is empty.",
  rouvrirLecteur: "Reopen the player",
  reglerLargeurColonne: "Adjust the column width, left and right arrows",
  fermerLecteur: "Close the player",
  profilCourt: "Profile",
  ouvrirLaRecherche: "Search a genre, an artist, a track",
  artisteResultat: "Artist",
  selonSource: (source) => `styles according to ${source}`,
  sesStyles: "The styles they play, most present first:",
  toucherUnStyle: "Tap a style to open its page.",
  leNews: "News",
  ledeNews: "What is being said right now in electronic music: the gear and software coming out, production techniques, the DJ world, the scene. Twenty magazines read morning and evening; every headline leads to its site.",
  newsRayons: "Sections",
  newsTout: "All",
  newsProduction: "Production",
  newsDjing: "DJing",
  newsScene: "Scene",
  toutesLesSources: "All sources",
  newsIndisponibles: "News are not available right now. Try again in a moment.",
  aucunArticle: "No article in this section for now.",
  newsMisesAJour: (quand) => `Feeds last read: ${quand}.`,
  newsALaUne: 'Top stories',
  newsEnBref: 'In brief',
  lireSur: (site) => `Read the original article on ${site}`,
  lireLaSuiteSur: (source) => `Read the rest on ${source}`,
  extraitSeulement: 'This magazine only publishes an excerpt in its feed. The rest is on their site.',
  articleHorsFlux: 'This article is no longer in the magazine feed. It can be read on their site.',
  retourAuxNews: 'Back to the news',
  articleEnLecture: 'Loading the article…',
  articleIllisible: 'This article cannot be read here.',
  newsEtAussi: 'Also',
  newsALireEnsuite: 'Read next',
  newsToutLu: 'You have read everything. The next edition is a few hours away.',
  lesSources: "The sources",
  sourcesIntro: "The sites SONAA reads. Those that no longer offer a feed are still listed: go there directly.",
  voirSesArticles: "Its articles",
  pasDeFlux: "no feed",
  ilYaMinutes: (n) => (n < 2 ? "just now" : `${n} min ago`),
  ilYaHeures: (n) => `${n} h ago`,
  ilYaJours: (n) => `${n} days ago`,
  hier: "yesterday",
  nomDunGenreOuArtiste: "A genre, an artist…",
  ongletCompte: "Account",
  ongletMixtapes: 'Tracks',
  ongletEvenements: "Events",
  mesPropositions: "My proposals",
  ajouterUneSoiree: "Add an event",
  ajouterCourt: "Add an event",
  ajouterSoireeIntro: "It appears in the calendar right away, marked “member”. You can then get the Instagram image from its card or from your profile.",
  connexionPourAjouter: "To add a night, sign in: it will be tied to your account, and only you can remove it.",
  titreLibelle: "Title",
  dateLibelle: "Date",
  heureLibelle: "Start time",
  salleLibelle: "Venue",
  afficheLibelle: "Poster",
  choisirUneAffiche: "Choose a poster",
  changerLAffiche: "Change the poster",
  retirerLAffiche: "Remove the poster",
  afficheAide: "JPEG, PNG or WebP. Square or 4:5 makes the best story.",
  lienBillets: "Ticket link",
  annonceLibelle: "Announcement",
  enregistrementEnCours: "Saving…",
  enregistrementImpossible: "Could not save.",
  ajouterLaSoiree: "Add the night",
  ilFautTitreEtDate: "A title and a date are required.",
  imagePourInstagram: "Instagram image (9:16)",
  imageEnCours: "Drawing the image…",
  imagePrete: "Image ready: it is in your downloads, and below. On a phone, press and hold it to save.",
  imageImpossible: "The image could not be drawn.",
  copierLeTexteDuPost: "Copy the post text",
  texteCopie: "Text copied. Paste it into the caption of your post or story.",
  copieImpossible: "Copying is not possible in this browser.",
  retirerLaSoiree: "Remove the night",
  confirmerRetraitSoiree: "Remove this night from the calendar? It cannot be recovered.",
  retraitImpossible: "Could not remove.",
  mesSoirees: "My nights",
  mesSoireesIntro: "Add a night to the calendar, then get its Instagram image and post text.",
  aucuneSoireeDeposee: "No upcoming night yet. Paste a link above to add one.",
  collerLeLien: "Paste the event link",
  remplir: "Fill in",
  lienAide: "Facebook, Resident Advisor, Eventbrite, Lepointdevente or the venue’s page: SONAA reads the page and fills in the form. You fix what is missing.",
  remplirALaMain: "No link? Fill in by hand",
  lectureDeLaPage: "Reading the page…",
  ficheRemplie: (source) => `Filled in from ${source}. Check it before adding.`,
  heureAVerifier: "The page does not give the time: please add it.",
  dejaAuCalendrier: "This night is already in the calendar. You can still add it under your name.",
  pageIllisible: "This page cannot be read. Please fill in the form by hand.",
  lectureImpossibleLien: "Reading the link failed. Try again, or fill in the form by hand.",
  adresseLibelle: "Address",
  prixLibelle: "Price",
  organisateurLibelle: "Organizer",
  prixEtOrganisateur: "Price and organizer",
  aCompleter: "to fill in",
  laPage: "the page",
  soireeAjoutee: "Night added. It is in the calendar.",
  soireesAVenirTitre: "Coming up",
  moderationSoireesAilleurs: "Every night added by hand, from every account, is managed in the administration.",
  ouvrirLAdministration: "Open the administration",
  soireeDepubliee: "Removed from the calendar by a moderator",
  lectureImpossible: "Could not read.",
  sourceMembre: "member",
  ouvrirLecteur: "Open the player",
  precedente: "Previous",
  positionDansLaTrack: "Position in the track",
  ouvrirSurYoutube: "Open on YouTube",
  reduireLecteur: "Shrink the player",
  rouvrirColonneGenre: "Reopen the genre column",
  arreter: "Stop",
  filiationDebattueMinuscule: "disputed lineage",
  ficheARelire: "page to review",
  auditeursLastfm: "listeners on Last.fm",
  peuDocumenteLastfm: "thinly documented on Last.fm",
  ficheEnBrouillon: "draft page, to review",
  sansLabelFondateur: "no founding label identified",
  aucunNeProduitPlus: "none, the genre is no longer active",
  artistesCles: "Key artists",
  conventionArbre: "a tree convention, not a lineage",
  rienUneFeuille: "nothing, it is a leaf",
  charnieres: "Turning points",
  aussiRevendiquee: "also claimed by",
  aussiAppele: "Also called",
  votreVille: "Your city",
  aucuneVilleEnregistree: "No city saved.",
  soutenirProposition: "Support this proposal",
  contesterProposition: "Dispute this proposal",
  noteModerationFacultative: "Moderation note, optional",
  noteModeration: "Moderation note",
  votreProposition: "your proposal",
  proposeLe: "Proposed:",
  propositionAccepteeNentrePas: "An accepted proposal does not enter the atlas by itself",
  voirTousLesGenres: "See every genre",
  fileDeModeration: "Moderation queue",
  lectureDesPropositions: "Loading proposals…",
  nouvelleVersionPrete: "A new version of the atlas is ready.",
  installerSonaa: "Install SONAA to open it offline, without a browser bar.",
  surEcranAccueil: "On the home screen",
  revenirRecherche: "Back to the search",
  chercherGenreArtisteTrackLabel: "Search a genre, an artist, a track or a label",
  morceauPasDansAtlas: "This track is not in the atlas yet.",
  rienNeCorrespond: "Nothing matches.",
  soireesAjouteesMain: "Nights outside Resident Advisor",
  toutesLesVilles: "All cities",
  provenanceLibelle: "Origin",
  provenanceToutes: (n) => `All (${n})`,
  provenanceMembres: (n) => `By members (${n})`,
  provenancePasses: (n) => `Passes and scripts (${n})`,
  ajouteeParMembre: (qui) => (qui ? `Added by ${qui}` : "Added by a member"),
  ajouteeParPasse: (source) => `${source} pass`,
  chercherUneSoiree: "Search a title or a venue",
  aucuneSoireeDansLaVille: "No upcoming night here.",
  retirerCourt: "Remove",
  sourceMain: "By hand",
  soireesAdminIntro: "Resident Advisor is read live; what is added here covers the rest: Facebook, venues outside its network, promoters. Everything shows in the calendar at once.",
  lesQuatorzeFamilles: "The fourteen families",
  choisirLaVue: "Pick the view",
  cliquezUneVue: "Click a view to enter the map:",
  enFrancais: 'Show the interface in French',
  enAnglais: 'Show the interface in English',
  chemin: 'Path',
  texteEnFrancais:
    'The texts of this atlas are written in French and are not machine translated. The interface is in English.',
  machines: 'Machines',
  sonorites: 'Sound',
  labels: 'Labels',
  artistes: 'Artists',
  aPropSujet: 'The genre',
  cettePiste: 'This track',
  lHistoire: 'The story',
  produireCeStyle: 'Produce this style',
  coursTempo: 'Tempo and groove',
  coursRythme: 'The drums',
  coursBasse: 'The bass',
  coursSons: 'The sounds',
  coursArrangement: 'Arrangement',
  coursMix: 'The mix',
  coursEtapes: 'Getting started',
  coursReperes: 'Listen while you work',
  coursSources: 'Sources',
  coursOutils: 'Plugins and machines',
  memeGenreQue: (nom) => `Same style as ${nom}`,
  coursEnPreparation: 'The lesson for this style is in preparation.',
  coursAvis: 'A lesson written for SONAA from the sources listed below. Use it as a starting point.',
  auteurNonIndique: 'author not stated',
  lesLabels: 'Labels',
  navLabels: 'Labels',
  menuToutesLesDates: 'All dates',
  menuParMarque: 'By brand',
  menuAnnuaire: 'All labels',
  menuClubs: 'Clubs',
  menuFestivals: 'Festivals',
  menuSalles: 'Concert venues',
  menuEspaces: 'Spaces for rent',
  menuEcouter: 'Listen to everything',
  labelsChercher: 'Search a label',
  labelsTriConnus: 'Best known',
  labelsTriAlpha: 'A to Z',
  labelsTousPays: 'All countries',
  labelsAucun: 'No label matches.',
  labelsALaUne: 'Featured labels',
  labelsSceneQuebec: (n) => `Quebec labels (${n})`,
  labelsFiltreQuebec: (n) => `Quebec (${n})`,
  labelQuebecCanada: 'Quebec, Canada',
  labelsCarteTitre: 'World map of label headquarters',
  labelsCarteSousTitre: (nLabels, nVilles, nPays) =>
    `${nLabels.toLocaleString('en-CA')} labels in ${nVilles} cities across ${nPays} countries, where each one is based even when its artists come from elsewhere. Zoom into a city, or tap it, to see the list of its labels.`,
  labelsCarteVilles: 'Cities',
  labelsCarteToutesVilles: (n) => `Show all ${n} cities`,
  labelsCarteRetour: 'Back to the map',
  labelsCarteSansVille: 'City not recorded',
  labelsCarteNombre: (n) => `${n.toLocaleString('en-CA')} label${n === 1 ? '' : 's'}`,
  labelsZoneMonde: 'World',
  labelsZoneMontreal: 'Montreal & Quebec',
  labelsZoneAmeriques: 'Americas',
  labelsZoneEurope: 'Europe',
  labelsZoneAsieAfrique: 'Asia, Africa & Oceania',
  labelMaisonMere: (lieu) => `Headquarters: ${lieu}`,
  labelVoirSurCarte: 'Show headquarters on map',
  labelsTous: (n) => `All labels (${n})`,
  labelLogoCredit: (credit) => `Logo: ${credit}`,
  labelDansLeStyle: (style, n) => `${style}: ${n} track${n > 1 ? 's' : ''} in the atlas`,
  labelTousSesMorceaux: (n) => `All its tracks (${n})`,
  labelVoirLeStyle: (style) => `The ${style} page`,
  labelRienDansCeStyle: (style) => `The atlas has no ${style} track from this label yet: here are all the others.`,
  labelsDuStyleAide: (label, style) => `${label}: its ${style} tracks`,
  tableVoie: (n) => `Channel ${n}`,
  labelsChapeau: (n) => `${n} electronic music labels: their story, their best-known records and their tracks in the atlas.`,
  labelFonde: (annee) => `Founded in ${annee}`,
  labelPar: (noms) => `by ${noms.length > 1 ? `${noms.slice(0, -1).join(', ')} and ${noms[noms.length - 1]}` : noms[0] ?? ''}`,
  labelSite: 'Label website',
  labelVoirDiscogs: 'Discogs',
  labelLireWikipedia: 'Read more on Wikipedia (text under CC BY-SA licence)',
  labelSourceDiscogs: 'Description from Discogs.',
  labelDansLAtlas: (n) => `In the atlas: ${n} track${n === 1 ? '' : 's'}`,
  labelAucunMorceau: 'The atlas has no track from this label yet.',
  labelSortiesConnues: 'Best-known releases',
  labelSortiesAide: 'Ranked by how many collectors own them on Discogs.',
  labelDernieresSorties: 'Latest releases',
  labelDernieresSortiesAide: 'The most recent on Discogs, refreshed every week, and checked by hand on Bandcamp when Discogs lags behind.',
  labelDansLesNews: 'In the news',
  labelCollectionneurs: (n) => `${n.toLocaleString('en-CA')} collectors`,
  labelStyles: 'Its styles in the atlas',
  labelIntrouvable: 'This label has no page yet.',
  labelTousLesLabels: 'All labels',
  rechercheLeLabel: 'Labels',
  labelResultat: (n) => `${n} track${n === 1 ? '' : 's'} in the atlas`,
  coursRegleTitre: 'Tempo',
  coursSansTempo: 'No tempo: time is free.',
  coursPlageBpm: (a, b) => `${a} to ${b}`,
  coursGrilleTitre: 'The drums, step by step',
  coursGrilleAide: 'One bar of sixteenth notes, read from the lesson. Each filled cell is a hit; the brightest are accents, the palest are ghost notes.',
  coursEcouterMotif: (bpm) => `Play at ${bpm} BPM`,
  coursArreterMotif: 'Stop',
  coursMesure: (n) => `Bar ${n}`,
  coursMachinesTitre: 'The machines',
  coursAutresOutils: 'Software and other tools',
  coursEcouterRepere: 'Listen',
  tutoSonsTitre: 'The sounds, step by step',
  tutoSonsMode: 'Pick a sound, start the loop, then move from one step to the next: it changes without stopping. Use headphones, a phone does not play the low end.',
  tutoEnsemble: 'All together',
  tutoEnsembleAide: 'Click the name of a sound to mute it.',
  tutoAvecLeReste: 'With the rest',
  tutoSeul: 'Solo',
  tutoEcouterEtape: (n) => `Play step ${n}`,
  tutoSuivant: (nom) => `Next sound: ${nom}`,
  tutoToutEnsemble: 'Hear the sounds together',
  tutoErreur: 'The sound did not load. Check your connection and try again.',
  tutoALOreille: 'By ear',
  tutoSpectre: 'From low to high',
  tutoSpectreAide: 'Measured on the loop of the selected step.',
  tutoLeReste: 'The rest',
  tutoCourbeAvant: 'Previous step',
  tutoVerifier: 'Before you move on',
  tutoAllerPlusLoin: 'Going further',
  tutoProvenance: 'Sounds made for SONAA with the settings written here, with royalty-free drum machine hits.',
  instrKick: 'Kick',
  instrCaisse: 'Snare',
  instrClap: 'Clap',
  instrRim: 'Rimshot',
  instrCharley: 'Closed hat',
  instrCharleyOuvert: 'Open hat',
  instrRide: 'Ride',
  instrPerc: 'Percussion',
  outilMachine: 'Hardware',
  outilPlugin: 'Plugin',
  outilDaw: 'DAW',
  outilSamples: 'Samples',
  outilMateriel: 'Gear',
  laFabrication: 'How it is made',
  ficheTechnique: 'Fact sheet',
  tempo: 'Tempo',
  apparition: 'Emerged',
  descendance: 'Offshoots',
  nGenresDerives: (n) => `${n} genre${n === 1 ? '' : 's'}`,
  vers: 'circa',
  motDeLAuteur: 'A word from Mika',
  positionDansLeMorceau: 'Position in track',
  reculer: 'Back 10 seconds',
  avancer: 'Forward 10 seconds',
  seConnecter: 'Sign in',
  connexion: 'Sign in',
  fermer: 'Close',
  usageConnexion: 'Sign in to suggest tracks, vote and comment.',
  continuerGoogle: 'Continue with Google',
  continuerFacebook: 'Continue with Facebook',
  continuerApple: 'Continue with Apple',
  exempleCourriel: 'you@example.com',
  fournisseurIndisponible: (nom) => `${nom} sign-in is not available. Use your email below.`,
  ou: 'or',
  lienParti:
    'A sign-in link is on its way. Open it from this browser and you will come back right here.',
  tonAdresse: 'Your email',
  envoiEnCours: 'Sending…',
  recevoirLien: 'Send me a link',
  serviceIndisponible: 'Sign-in is not available here.',
  adresseInvalide: 'This does not look like an email address.',
  identifiantsFaux: 'Wrong email or password.',
  courrielNonConfirme: 'This address has not been confirmed yet: check your inbox, and the spam folder.',
  motDePasseTropCourt: (n) => `The password must be at least ${n} characters long.`,
  compteExiste: 'An account already exists with this address. Sign in, or request a new password.',
  confirmationPartie: 'A confirmation email is on its way: open it, then come back to sign in.',
  quotaCourriel:
    'Too many emails were sent from SONAA in the last hour. Try again in an hour, or sign in with Google.',
  motDePasse: 'Password',
  creerUnCompte: 'Create an account',
  creerMonCompte: 'Create my account',
  creerCompteUsage: 'An email address and a password of at least 8 characters, that is all. No email to confirm.',
  usageInscription: 'An account to play the sets, keep your listens, suggest tracks and vote.',
  ouAvecTonCourriel: 'or with your email',
  compteCree: 'Account created, you are signed in.',
  pasEncoreDeCompte: 'No account yet?',
  motDePasseOublie: 'Forgot your password?',
  lienALaPlace: 'Get a sign-in link by email instead',
  motDePasseALaPlace: 'Sign in with a password',
  nouveauMotDePasse: 'New password',
  enregistrerMotDePasse: 'Save the password',
  motDePasseChange: 'Password saved. You are signed in.',
  lienReinitParti: 'An email is on its way: open it to choose a new password.',
  usageEcoute: 'Sign in to listen to member tracks and the atlas. It is free, and it takes ten seconds.',
  adminMenu: 'Admin',
  adminTitre: 'Administration',
  adminReserve: 'This page is reserved to the site administration.',
  adminMembres: 'Members',
  adminMixtapes: 'Tracks',
  adminSoirees: 'Events',
  adminCommentaires: 'Comments',
  adminArtistes: 'Requested artists',
  adminComptes: (n) => `${n} account${n === 1 ? '' : 's'}`,
  adminInscritLe: 'Joined',
  adminDerniereConnexion: 'Last sign-in',
  adminMoyen: 'Sign-in',
  adminArtiste: 'Artist',
  adminNMixtapes: (n, publies) => `${n} track${n === 1 ? '' : 's'}, ${publies} public`,
  adminNSoirees: (n) => `${n} event${n === 1 ? '' : 's'}`,
  adminJamais: 'never',
  adminToutesLesMixtapes: 'Every track, public or private, with who uploaded it.',
  adminAucuneMixtape: 'No track uploaded yet.',
  adminDeposePar: 'uploaded by',
  adminConfirmerRetrait: (titre) => `Remove “${titre}” for good? The audio file will be deleted.`,
  adminDemandesIntro:
    'Artist names searched on the site that no source knew. The nightly harvest asks for them again.',
  adminAucuneDemande: 'No pending request.',
  adminLectureImpossible: 'Could not load.',
  promesseDonnees:
    'Your address is shown nowhere, not even to you: ' +
    'your public nickname is derived in a non reversible way.',
  erreurRetiree: 'was removed from YouTube',
  erreurNonAutorisee: 'cannot be played outside YouTube',
  erreurIdentifiant: 'has an invalid identifier',
  erreurIllisible: 'is unavailable',
  passageSuivant: 'Skipping to the next one.',
  aucuneLisible: 'No track in this list can be played.',
  sansVideo: 'This track has no video attached.',
  lecteurBloque: 'The YouTube player is blocked by a browser extension.',
  lecteurIndisponible: 'The YouTube player could not load.',
  googleNonConfiguree:
    'Google sign-in is not configured on this site yet. Use your email below.',
  lienPerime:
    'This sign-in link has expired or has already been used. That is common: a link is good once, ' +
    'and some mail services open it before you do in order to check it. Ask for another one below.',
  connexionRefusee:
    'Sign-in was refused before it completed. Nothing was saved. You can try again below.',
  connexionEchouee:
    'Sign-in did not complete. Nothing was saved. You can try again below.',

  laBoutique: 'Shop',
  tracksTout: 'All',
  tracksMorceaux: 'Originals',
  tracksMixtapes: 'Mixtapes',
  natureMorceau: 'Original',
  natureMixtape: 'Mixtape',
  tracksAucunMorceau: 'No originals yet. The first one could be yours.',
  voirPlusDeTracks: 'See more',
  faitAvecStudio: 'Made with Sonaa Studio',
  sonPrive: 'This track is private: only you can open this page.',
  sonPriveGerer: 'Make it public',
  choisirNature: 'What is it?',
  natureMorceauAide: 'Something you produced.',
  natureMixtapeAide: 'A set mixed from several tracks.',
  quiPeutEcouter: 'Who can listen?',
  visibilitePublic: 'Everyone',
  visibilitePublicAide: 'It goes into Tracks right away.',
  visibilitePrive: 'Only me',
  visibilitePriveAide: 'It stays in your profile. Publish it whenever you want.',
  droitsSurLeSon: 'I have the right to publish this: it is mine, or its authors agreed.',
  sonDeposePrive: 'It is uploaded, and private. Publish it from here whenever you want.',
  pochetteDessiner: 'Design a cover',
  pochetteAssistant: {
    titre: 'Design a cover',
    question: 'What does your track look like?',
    exemple: 'a sunset, at night',
    ecrire: 'Click the one you like.',
    dessins: 'The drawing',
    couleurs: 'The background',
    auHasard: 'Any',
    dautres: 'More ideas',
    avecTitre: 'Write the title on it',
    proposition: (n, dessin) => `Idea ${n}: ${dessin}`,
    figures: { soleil: 'Sun', ruban: 'Ribbon', arches: 'Arches', vagues: 'Waves', disque: 'Record', rayons: 'Rays', collines: 'Hills', fleur: 'Flower', colonnes: 'Columns', tunnel: 'Tunnel', globe: 'Globe', virages: 'Bends' },
    fonds: { brun: 'Brown', nuit: 'Night', sapin: 'Pine', creme: 'Cream', orange: 'Orange' },
  },
  studioConnexion: {
    titre: 'Connect Sonaa Studio',
    question: (nom) => `Connect Sonaa Studio to ${nom}’s account?`,
    explication: 'Sonaa Studio will open with your account and will be able to publish tracks under your name, when you ask it to. Only say yes if you just asked for it in Sonaa Studio.',
    oui: 'Yes, connect',
    non: 'No',
    connexion: 'Sign in to SONAA to connect Sonaa Studio to your account.',
    enCours: 'Connecting...',
    refuse: 'Nothing was connected. You can close this page.',
    rate: 'It did not work. Try again from Sonaa Studio.',
    lienAbime: 'This link is incomplete. Try again from Sonaa Studio.',
  },
  monProfil: 'My profile',
  voirMaPagePublique: 'See my public page',
  villeAide:
    'It opens the calendar on the right nights, on all your devices. It is shown to no one. ' +
    'You can change or remove it whenever you like.',
  villeEtiquette: 'Home city',
  villeActuellement: (v) => `Currently: ${v}`,
  retirerMaVille: 'Remove my city',
  villeRetiree: 'City removed from your profile.',
  effacementImpossible: 'Could not remove it.',
  regleElectronique:
    'SONAA is for electronic music only. Pick at least one style from the atlas: ' +
    'a set or track outside the atlas styles will be removed.',
  styleRequis: 'Pick at least one style from the atlas to upload.',
  mesMixtapesMenu: 'My tracks',
  membreSonaa: 'SONAA member',
  moderateurBadge: 'Moderator',
  compteRequisMixtape: 'Create an account to like and comment on tracks. It is free and takes ten seconds.',
  statsInconnu: 'Unknown',
  statsMobile: 'Phone',
  statsTablette: 'Tablet',
  statsOrdinateur: 'Computer',
  statsPeriode: 'Period',
  statsUnAn: '1 year',
  statsNJours: (n) => `${n} days`,
  statsVsAvant: 'vs the previous period',
  statsRienEncore: 'Nothing yet for this period.',
  pagesDuSite: {
    accueil: 'Home',
    mixtape: 'Mixtape',
    artiste: 'Artist page',
    mixtapes: 'Tracks',
    marques: 'News by brand',
    suivis: 'My gear',
    lecture: 'Article reader',
    news: 'News',
    calendrier: 'Calendar',
    atlas: 'Atlas',
    labels: 'Labels',
    profil: 'Profile',
    admin: 'Admin',
    trackid: 'Track ID',
  },
  statsDirect: 'Direct',
  pageEtDetail: (page, detail) => `${page} · ${detail}`,
  statsEnCeMoment: (n) => `${n} ${n > 1 ? 'people' : 'person'} on the site right now`,
  statsNoteSite: 'Measured since October 27, 2026, with no cookie and no IP address kept. A visitor is a person on a given day: the same person three days in a row counts as three. Bots are not counted.',
  statsVisiteurs: 'Visitors',
  statsPagesVues: 'Page views',
  statsSessions: 'Visits',
  statsPagesParSession: 'Pages per visit',
  statsVisiteursParJour: 'Visitors per day',
  statsVisiteursMot: 'visitors',
  statsDetailJour: (v, p) => `${v} visitor${v > 1 ? 's' : ''}, ${p} page view${p > 1 ? 's' : ''}`,
  statsPages: 'Most viewed pages',
  statsSources: 'Where visits come from',
  statsPays: 'Countries',
  statsVilles: 'Cities',
  statsAppareils: 'Devices',
  statsLangues: 'Browser languages',
  statsMixtapesEcoutees: 'Most played tracks (listeners)',
  statsMinutesCourt: (m) => `· ${m} min`,
  statsHeures: 'Page views by hour (Montreal)',
  statsPagesVuesMot: 'page views',
  statsDetailHeure: (v) => `${v} page view${v > 1 ? 's' : ''}`,
  statsMesEcoutes: 'Plays of my tracks',
  statsNoteArtiste: 'Measured since October 27, 2026, with no cookie and no IP address kept. A listener is a person on a given day; only seconds actually heard count, not jumps within the track. Nobody but you sees these numbers.',
  statsEcoutesTotal: 'Plays (since upload)',
  statsAuditeurs: 'Listeners',
  statsMinutesEcoutees: 'Minutes listened',
  statsDureeMoyenne: 'Average listening time',
  statsEcoutesCompletes: 'Played to the end',
  statsVuesDeMesPages: 'Views of my pages',
  statsCommentaires: 'Comments',
  statsAuditeursParJour: 'Listeners per day',
  statsAuditeursMot: 'listeners',
  statsDetailEcoute: (a, m) => `${a} listener${a > 1 ? 's' : ''}, ${m} min listened`,
  statsSourcesEcoute: 'Where listeners come from',
  statsParMixtape: 'By track',
  statsMixtape: 'Title',
  adminStats: 'Statistics',
  ongletStats: 'Statistics',
  formatSansPerte: (f) => `Lossless (${f})`,
  ficheDuree: 'Length',
  ficheMiseEnLigne: 'Uploaded',
  ficheEcoutes: 'Plays',
  ficheAuditeurs: 'Listeners',
  ficheMinutes: 'Minutes listened',
  fichePays: 'Countries',
  ficheFichier: 'Uploaded file',
  ficheEcoute: 'Streaming',
  ficheAac: 'AAC 192 kbps',
  ficheMixtape: 'Details',
  tracklistTitre: 'Tracklist',
  tracklistFacultative: 'Tracklist (optional)',
  tracklistExemple: '0:00 Artist - Title\n4:32 Artist - Title',
  tracklistAide: 'One line per track. A time at the start of a line becomes a link to that moment.',
  newsVueFil: 'The feed',
  newsVueMarques: 'Brands',
  newsVueSuivis: 'My gear',
  newsVues: 'News views',
  marquesTitre: 'Brands',
  marquesLede: 'Articles, videos and discussions from hardware makers, software developers and plugin companies, product by product. Follow yours: their news land in “My gear”.',
  chercherMarque: 'Search a brand or a product',
  groupeSynthes: 'Synths, drum machines and samplers',
  groupeDj: 'DJ gear',
  groupeLogiciels: 'Software makers',
  groupePlugins: 'Plugins',
  nProduits: (n) => `${n} product${n > 1 ? 's' : ''}`,
  nCeMois: (n) => `${n} this month`,
  nActus: (n) => `${n} articles, videos and discussions`,
  toutesLesMarques: 'All brands',
  siteOfficiel: 'Official site',
  voirChez: (boutique) => `See at ${boutique}`,
  affiliationAvis:
    'The "See at" links are affiliate links: a purchase made through them earns SONAA a small commission, at no cost to you.',
  amazonAvis: 'As an Amazon Associate, SONAA earns from qualifying purchases.',
  rythmeMesure: 'BAR',
  rythmeSections: ['DROP', 'BUILD', 'SILENCE', 'DROP'],
  suiviMarque: 'Following',
  suivreQuoi: (nom) => `Follow ${nom}`,
  nePlusSuivre: (nom) => `Unfollow ${nom}`,
  compteRequisSuivi: 'Create an account to follow your brands and your gear: their news land in “My gear”.',
  genreTout: 'All',
  genreArticles: 'Articles',
  genreVideos: 'Videos',
  genreDiscussions: 'Discussions',
  toutesLesMachines: 'All',
  voirTout: 'See all',
  afficherPlus: 'Show more',
  aucuneActuMarque: 'Nothing yet. We check twice a day.',
  mesMachinesTitre: 'My gear',
  mesMachinesLede: 'News from the brands and the products you follow, in one place.',
  aucunSuivi: 'You are not following anything yet. Open a brand and press “Follow”, for the whole brand or for a single product.',
  parcourirLesMarques: 'Browse brands',
  voirSurYoutube: 'Watch on YouTube',
  marqueIntrouvable: 'This brand is not in the list yet.',
  lesMachines: 'Products',
  machinesTrouvees: 'Products',
  aucuneMarqueTrouvee: 'No brand or product by that name.',
  jAime: 'Like',
  nJaime: (n) => (n === 0 ? 'Like' : `${n} like${n > 1 ? 's' : ''}`),
  copierLeLien: 'Copy link',
  lienCopie: 'Link copied',
  partagerAilleurs: 'Share elsewhere…',
  creerUnReel: 'Make a reel (Instagram, TikTok)',
  commentairesMixtape: (n) => (n === 0 ? 'Comments' : `${n} comment${n > 1 ? 's' : ''}`),
  ecrireUnCommentaire: 'Write a comment…',
  aCetInstant: (x) => `At ${x} in the mix`,
  commentaireAstuceInstant: 'Play the track to comment on a precise moment.',
  publierCommentaire: 'Post',
  aucunCommentaireMixtape: 'No comments yet. Be the first.',
  ecoutesMot: 'Plays',
  jAimeMot: 'Likes',
  voirLeProfil: 'See profile',
  dAutresMixtapes: 'Listen next',
  reelTitre: 'Make a reel',
  reelAide:
    'A one minute vertical video with the cover, the title, the description and an excerpt of the track. ' +
    'It is made in real time: allow one minute, and keep this tab open.',
  reelDebut: (x) => `The excerpt starts at ${x}`,
  reelFond: 'Background',
  reelFondFlou: 'Blurred cover',
  reelFondSombre: 'Dark cover',
  reelFondNoir: 'Black',
  reelLancer: 'Make the video',
  reelEnCours: (s) => `Making… ${s} s of 60`,
  reelPret: 'Your reel is ready.',
  reelTelecharger: 'Download the video',
  reelPartager: 'Share the video',
  reelRecommencer: 'Start again',
  reelImpossible: 'This browser cannot make videos. Try an up to date Chrome or Safari.',
  reelGarderOuvert: 'Keep this tab in front while the video is being made.',
  ecouterSurSonaa: 'Listen on sonaa.ca',
  lieuPublic: 'Location',
  lieuPublicAide: 'Shown on your public page, for example “Montréal, Canada”. Separate from your home city, which stays private.',
  banniere: 'Banner',
  banniereAide: 'The wide image at the top of your public page. A horizontal image, at least 1200 pixels wide.',
  mesReseaux: 'My social links',
  mesReseauxAide: 'A full address, or just your handle: “maudite-machine” is enough for SoundCloud.',
  reseauxEnregistres: 'Links saved.',
  lienInvalide: (reseau) => `${reseau}: this is not a web address.`,
  lieuExemple: 'Montreal, Canada',
  identifiantExemple: '@handle',
  siteExemple: 'mysite.com',
  raExemple: 'name-on-ra',
  baseIndisponible: 'Track uploads are not enabled on this build of the site.',
  connexionRequiseProfil: 'Sign in to create your profile and upload a track.',
  identitePublique: 'My public identity',
  changerLaPhoto: 'Change photo',
  photoLimite: 'JPEG, PNG or WebP, 30 MB max. It is made lighter on upload.',
  nomDArtiste: 'Artist name',
  nomDArtistePlaceholder: 'The name shown under your tracks',
  presentation: 'About you',
  enregistrer: 'Save',
  creerMonProfil: 'Create my profile',
  nomRequis: 'A track needs a name to sign it.',
  profilEnregistre: 'Profile saved.',
  photoEnregistree: 'Photo saved.',
  artisteSansNom: 'Unnamed',
  formatImageRefuse: 'Format refused. JPEG, PNG or WebP only.',
  imageTropLourde: (taille) => `Image is ${taille}: the limit is 2 MB.`,
  deposerUneMixtape: 'Upload a track',
  limitesDepot: (max) =>
    `FLAC, WAV, MP3, M4A or OGG, ${max} max per file, about twelve hours of lossless FLAC or six hours of WAV. ` +
    `Your file is kept as it is; online playback uses a 192 kbit/s AAC copy that loads faster. ` +
    `Public or private, you choose below, and you can change it at any time.`,
  fichierAudio: 'Audio file',
  titreDeLaMixtape: 'Title',
  genresDeLaMixtape: (n) => `Styles, to file it in the atlas (${n} max)`,
  choisirLesStyles: 'Choose styles',
  changerLesStyles: 'Change styles',
  fermerLesStyles: 'Close',
  chercherUnStyle: 'Search a style…',
  aucunStyleTrouve: 'No style matches.',
  pochette: 'Artwork',
  deposerUnePochette: 'Drag an image, or click',
  pochetteAide: 'Any size: it is recompressed here before upload.',
  retirerLaPochette: 'Remove artwork',
  pochetteCompressee: (avant, apres) => `Artwork ready: ${avant} → ${apres}`,
  fermerLImage: 'Close image',
  voirLAfficheEnGrand: 'View the poster full size',
  carteBouton: 'Map',
  carteVoirLaCarte: 'See the events on a map',
  passeesBouton: 'Past',
  joursPassesGroupe: 'Past days',
  hierMenu: 'Yesterday',
  passeesVoir: 'See the events of the last two months',
  quandPassees: 'over the last two months',
  carteDesSoireesA: (ville) => `Map of events in ${ville}`,
  carteSalleEtNombre: (salle, n) => `${salle}, ${n} event${n > 1 ? 's' : ''}`,
  carteSansLieu: (n) => (n > 1 ? `${n} events without a known address are not on the map.` : 'One event without a known address is not on the map.'),
  carteCeSoirBat: 'A pulsing venue has something on tonight.',
  carteItineraire: 'Directions',
  carteZoomPlus: 'Zoom in',
  carteZoomMoins: 'Zoom out',
  carteAideMolette: 'Ctrl and scroll to zoom the map',
  carteAideMac: 'Pinch the trackpad, or ⌘ and scroll, to zoom the map',
  carteAideDoigts: 'Use two fingers to move the map',
  itineraireModes: 'How to get there',
  itineraireMode: (mode) => ({ pied: 'Walk', velo: 'Bike', auto: 'Car' })[mode],
  itineraireVous: 'You are here',
  itineraireConfidentialite: 'Your location is only used to draw the route. SONAA does not keep it.',
  itineraireDemandePosition: 'Allow your location to see the way from where you are.',
  itinerairePositionRefusee: 'Without your location, the map only shows the venue. Allow it in your browser to see the way.',
  itineraireCalcul: 'Finding the way…',
  itineraireEchec: 'The route could not be found. Try again in a moment.',
  itineraireSalleIntrouvable: 'This venue is not on the map yet. Try again in a few seconds.',
  itineraireEtapes: 'Step by step',
  itineraireRetour: 'Back to the nights',
  itineraireFermer: 'Close directions',
  miseBadge: 'Promoted',
  miseALAffiche: 'Featured',
  miseALAfficheNote: 'Nights promoted by their organizers.',
  miseOffre: 'Organizing this night? Promote it',
  miseTitre: 'Promote this night',
  miseExplication: (ville, jusqua) =>
    `At the top of the ${ville} calendar, in the home banner and on the map, marked "Promoted", until ${jusqua}.`,
  misePrix: (prix, jours) => `${prix} for ${jours} day${jours > 1 ? 's' : ''}`,
  miseNom: 'Your name or your crew’s',
  miseCourriel: 'Your email',
  miseMessage: 'A note for us (optional)',
  misePayer: (prix) => `Pay ${prix}`,
  miseEnvoyer: 'Send the request',
  miseConditionsPaiement:
    'One-time payment through Stripe, no subscription. The promotion ends after the night. SONAA may decline a night, and refunds it if so.',
  miseConditionsDemande:
    'We will email you within 24 hours about payment. The promotion starts once it is received and ends after the night.',
  miseRecue: (courriel) => `Request received. We will email you within 24 hours at ${courriel}.`,
  miseEnvoi: 'Sending…',
  miseVersPaiement: 'Opening payment…',
  miseEchec: 'The request could not be sent. Try again in a moment.',
  miseTropTard: 'This night is over: it can no longer be promoted.',
  misePayee: 'Payment received. Your night is now at the top of the calendar. Thank you.',
  miseAttente: 'Stripe has not confirmed the payment yet. If you paid, the night will move to the top shortly.',
  adminMises: 'Promotions',
  adminRefresh: 'Refresh',
  refreshTitre: 'Fetch what is new',
  refreshExplication:
    'The button starts a GitHub job: Discogs and Bandcamp releases and labels, artists, ticketing parties, upcoming festival dates, and suggestions for missing festivals, venues and styles. Everything lands in a PR to review. Nothing goes live until you merge it and publish.',
  refreshQuoi: 'What to refresh',
  refreshPartie: (p) =>
    ({ labels: 'Labels and releases', artistes: 'Artists', calendrier: 'Party calendar', festivals: 'Festivals (dates and new ones)', lieux: 'Clubs and spaces', styles: 'Styles' })[p],
  refreshBouton: 'REFRESH',
  refreshEnCours: 'Refresh running',
  refreshCout: (jetons, dollars) =>
    jetons === 0
      ? 'This refresh does not use Claude: no tokens, free.'
      : `This refresh will use about ${jetons.toLocaleString('en-CA')} Claude tokens, roughly ${dollars.toFixed(2)} USD. Capped at 0.50 USD. The automatic run costs nothing. The exact count will be written in the PR.`,
  refreshAccepter: 'Accept',
  refreshAnnuler: 'Cancel',
  refreshLance: 'Started. The run shows up here in a few seconds and takes 10 to 40 minutes.',
  refreshErreur: (raison) => `Could not reach the refresh: ${raison}.`,
  refreshAValider: 'To review',
  refreshPublier: 'Merge the PR, then run npm run publier from the Mac.',
  refreshPasses: 'Latest runs',
  refreshStatut: (etat, issue) =>
    etat === 'queued' ? 'Queued' : etat !== 'completed' ? 'Running' : issue === 'success' ? 'Done' : issue === 'cancelled' ? 'Cancelled' : 'Failed',
  refreshJournal: 'Log',
  adminNouveautes: 'New finds',
  nouveautesTitre: 'What the refresh suggests',
  nouveautesExplication:
    'Festivals, clubs and spaces, styles found by the search and missing from the atlas. Keep or drop each one: your choices are written into the refresh PR, and what you keep gets a full entry in the next session.',
  nouveautesAucunePr: 'No refresh PR open. Start a refresh from the Refresh tab.',
  nouveautesQuellePr: 'PR',
  nouveautesRien: 'This PR has no suggestion.',
  nouveautesCategorie: (c, n) => `${{ festival: 'Festivals', lieu: 'Clubs and spaces', style: 'Styles' }[c]} (${n})`,
  nouveautesSource: 'Source',
  nouveautesGarder: 'Keep',
  nouveautesEcarter: 'Drop',
  nouveautesEnregistrer: 'Save my choices',
  nouveautesEnregistre: (n) => `Saved to the PR: ${n} suggestion${n === 1 ? '' : 's'} kept.`,
  adminReel: 'Thursday reel',
  reelDuJeudi: (jeudi) => `The reel for Thursday ${jeudi}`,
  reelChapeau: (ville, dates) =>
    `This weekend’s nights in ${ville} (${dates}), the week’s news, the most played tracks and the label of the week. Untick what should not be in it, then make the video.`,
  reelDates: (du, au) => `${du} to ${au}`,
  reelOuverture: 'Lineup',
  reelSoirees: 'Nights',
  reelNews: 'News',
  reelMixtapes: 'Tracks',
  reelLabel: 'Label',
  reelStyle: 'Style:',
  reelFin: 'Full calendar',
  reelFinSous: 'Nights, tracks and 257 styles',
  reelChargement: 'Preparing the reel…',
  reelRien: 'Nothing this week.',
  reelChoixStyle: 'The style that plays',
  reelPourquoi: (vues, mentions) =>
    vues === 0 && mentions === 0
      ? 'its turn this week'
      : [vues ? `${vues} view${vues > 1 ? 's' : ''} on SONAA` : '', mentions ? `in ${mentions} news stor${mentions > 1 ? 'ies' : 'y'}` : ''].filter(Boolean).join(', '),
  reelApercu: 'Silent preview',
  reelArreter: 'Stop',
  reelFabriquer: (secondes) => `Make the reel (${secondes} s)`,
  reelFabrication: (secondes) => `Making it, ${secondes} s left`,
  reelSilence: 'Making it is silent: the music goes into the file, not the speakers.',
  reelEchec: 'The video could not be made in this browser. Try Chrome.',
  adminMisesExplication:
    'Grant turns a promotion on without online payment (Interac, trade, gift). Remove takes it off the calendar; refunds are made in Stripe.',
  adminMisesAucune: 'No request yet.',
  adminMiseStatut: (statut) =>
    ({ demandee: 'Awaiting payment', payee: 'Paid', offerte: 'Granted', retiree: 'Removed' })[statut] ?? statut,
  adminMiseOffrir: 'Grant',
  adminMiseRetirer: 'Remove',
  adminMiseVerifier: 'Check payment',
  adminMiseSoiree: 'Night',
  adminMiseOrganisateur: 'Organizer',
  adminMiseMontant: 'Price',
  adminMiseJusqua: 'Until',
  adminMiseDemandee: 'Requested',
  adminMiseEtat: 'Status',
  adminMiseConfirmerRetrait: (titre) => `Remove the promotion of "${titre}"?`,
  etape: (type, sens, rue, sortie) => {
    const sur = rue ? ` onto ${rue}` : '';
    if (type === 'depart') return `Head out${rue ? ` on ${rue}` : ''}`;
    if (type === 'arrive') return 'You have arrived';
    if (type === 'roundabout' || type === 'rotary') return `At the roundabout, take exit ${sortie ?? 1}${sur}`;
    if (sens === 'uturn') return `Make a U-turn${sur}`;
    const cote: Record<string, string> = {
      right: 'right',
      left: 'left',
      'slight right': 'slightly right',
      'slight left': 'slightly left',
      'sharp right': 'sharp right',
      'sharp left': 'sharp left',
    };
    if (type === 'fork' && sens && cote[sens]) return `At the fork, keep ${cote[sens]}${sur}`;
    if (sens && cote[sens] && type !== 'new name' && type !== 'continue') return `Turn ${cote[sens]}${sur}`;
    return `Continue${rue ? ` on ${rue}` : ' straight'}`;
  },
  carteChargement: 'Loading the map…',
  calALaUne: 'Don’t miss',
  calLesAutres: 'All the other nights',
  modifier: 'Edit',
  annuler: 'Cancel',
  titreRequis: 'A title is required.',
  changementsNonEnregistres: 'Unsaved changes',
  retirerLeStyle: (nom) => `Remove ${nom}`,
  lesArtistes: 'Artists',
  ledeMixtapes:
    'Originals and mixtapes by members, to be heard from start to finish. ' +
    'Every track says who made it and which styles it sits in.',
  lesTracks: 'Tracks',
  heroTitre: 'Never miss a night',
  heroPhrase:
    'Every electronic night in your city, gathered daily from Resident Advisor, Ticketmaster, ' +
    'Shotgun, Eventbrite and Lepointdevente, plus the ones promoters add by hand.',
  heroCeSoir: (n) => (n === 0 ? 'Nothing tonight' : n === 1 ? '1 night tonight' : `${n} nights tonight`),
  heroWeekend: (n) => (n === 0 ? 'Nothing this weekend' : n === 1 ? '1 this weekend' : `${n} this weekend`),
  heroVilleAutre: 'Change city',
  heroChoisirVille: 'Choose your city',
  accueilOnglet: 'Electronic music nights, styles, labels and news',
  accueilCeSoirA: (v) => `Tonight in ${v}`,
  accueilExplorer: (n) => `Explore the ${n} styles`,
  accueilStylesMot: 'styles',
  accueilLabelsMot: 'labels',
  accueilVillesMot: 'cities',
  accueilSoireesTitre: 'Where to tonight?',
  accueilSoireesSous: (v) => `The next nights in ${v}.`,
  accueilSoireesSansVille: 'Choose your city to see what is on tonight.',
  accueilToutLeCalendrier: 'The whole calendar',
  accueilStylesTitre: (n, f) => `${n} styles, ${f} families`,
  accueilStylesSous: 'Their history, their tracks, their labels, and a lesson on producing each one.',
  accueilOuvrirAtlas: 'All styles',
  accueilLabelsTitre: 'Fresh releases',
  accueilLabelsSous: 'The latest releases from the atlas labels, gathered from Discogs.',
  accueilNewsSous: 'Machines, software, studios and the scene, gathered twice a day.',
  accueilToutesLesNews: 'All the news',
  accueilMixtapesSous: 'Mixtapes and originals uploaded by artists, to play here in high quality.',
  accueilToutesLesMixtapes: 'All tracks',
  accueilPorteVilles: (n) => `Nights in ${n} cities`,
  accueilPorteStyles: (n) => `${n} styles and their history`,
  accueilPorteLabels: (n) => `${n} labels and their releases`,
  accueilPorteMixtapes: 'Mixtapes and originals',
  accueilPorteNewsNom: 'News',
  accueilPorteNews: 'Studio and scene news',
  accueilPorteAtlasNom: 'Atlas',
  accueilPorteAtlas: (n) => `Clubs in ${n} cities`,
  accueilMixtapesTitre: 'Tracks',
  accueilNStyles: (n) => `${n} style${n > 1 ? 's' : ''}`,
  studioPorte: '46 instruments and effects',
  studioPrevenir: 'Tell me when it’s out',
  studioPrevenirSujet: 'Sonaa Studio, tell me when it’s out',
  studioTelecharger: { mac: 'Download for Mac', windows: 'Download for Windows' },
  studioCompte: 'A free SONAA account is all you need to download Sonaa Studio. The same account opens it the first time.',
  studioVersion: (v) => `Version ${v}, free. The first time it opens, Sonaa Studio connects to your account.`,
  studioApres: 'Open the downloaded file, then start Sonaa Studio: it connects to your account.',
  studioWindows: 'Windows may say the publisher is unknown: click “More info”, then “Run anyway”.',
  studioSavoir: 'Learn more',
  studioEcrans: {
    live: {
      nom: 'Live',
      detail: 'Clips you launch, scene by scene',
      image: 'Sonaa Studio, the Live view: one track per column, one clip per slot, the mixer below',
    },
    track: {
      nom: 'Track',
      detail: 'The whole tune laid out left to right, automation included',
      image: 'Sonaa Studio, the Track view: a tune arranged from intro to outro, with its curves',
    },
    clips: {
      nom: 'Clips',
      detail: 'All 257 styles of the atlas as clips ready to drag in',
      image: 'Sonaa Studio, the clip library open on dark disco, with the notes of a bass line',
    },
  },
  heroAffiches: 'The nights coming up',
  tracksChapeau: 'Tracks by SONAA artists, bought straight from the people who made them.',
  tracksBientot: 'Coming soon',
  marchandFermeTexte:
    'There is nothing to buy on SONAA yet. This address will stay the same the day sales open.',
  marchandFermeQuoi: 'What is coming',
  marchandFermeRetour: 'See the nights',
  tracksBientotTexte:
    'Sales open soon. Artists will upload their tracks, set their own price, ' +
    'and get paid with no middleman beyond the bank.',
  lePanier: 'Cart',
  panierVide: 'Your cart is empty.',
  panierVideAide: 'Nothing is for sale on SONAA yet. Sales open soon.',
  panierOuvrir: 'Open the cart',
  panierFermer: 'Close the cart',
  panierSousTotal: 'Subtotal',
  panierNArticles: (n) => (n <= 1 ? `${n} item` : `${n} items`),
  plusDeLiens: 'More',
  fermerLeMenu: 'Close the menu',
  conditionsTitre: 'Terms of use',
  conditionsObjet: 'What the service is',
  conditionsCompte: 'Your account',
  conditionsContenus: 'What you upload',
  conditionsVente: 'Sales',
  conditionsResponsabilite: 'Liability',
  conditionsDroit: 'Governing law',
  confidentialiteTitre: 'Privacy policy',
  confidentialiteCollecte: 'What is collected',
  confidentialiteCollecteCorps:
    'If you choose a city in your profile or in the calendar list, SONAA’s moderators see it in the list of accounts, with your email address. It is never published, and you can remove it at any time from your profile. Without a chosen city, your account is not linked to any city. If you leave your email address to hear about Sonaa Studio, SONAA keeps it with the site language, the date and the sentence you agreed to. It is used for the release announcement and Sonaa Studio news, only the moderators see it, and every email carries an unsubscribe link. Downloading Sonaa Studio and opening it the first time requires an account; the app keeps what it needs to recognise it on your computer, and sends none of your music except what you publish. If you report a bug from Sonaa Studio, SONAA keeps your message with the app version, your system and your account, to fix it and answer you. To have your address erased, write to bonjour@sonaa.ca.',
  confidentialiteUsage: 'What it is used for',
  confidentialiteConservation: 'How long it is kept',
  confidentialiteDroits: 'Your rights',
  confidentialiteContact: 'Contact us',
  mentionsTitre: 'Legal notice',
  mentionsEditeur: 'Publisher',
  mentionsHebergement: 'Hosting',
  mentionsContact: 'Contact',
  mentionsPropriete: 'Intellectual property',
  mentionsAffiliation: 'Affiliate links',
  mentionsAffiliationCorps:
    'The "See at" links in the courses and brand pages lead to partner stores: Plugin Boutique, Reverb (through the Awin network) and Amazon.ca. A purchase made through them earns SONAA a small commission, at no cost to the buyer. As an Amazon Associate, SONAA earns from qualifying purchases.',
  mentionsCartographie: 'Cartography',
  mentionsCartographieCorps:
    'Interactive maps on SONAA are rendered with MapLibre GL using vector tiles from OpenFreeMap (© OpenMapTiles). Geographic data is provided by OpenStreetMap (© OpenStreetMap contributors, under the ODbL license).',
  juridiqueEnRedaction: 'Legal text being drafted, to come from the lawyer.',
  piedIndex: 'Index of all 257 genres',
  piedPropositions: 'Public proposals',
  piedCode: 'GitHub',
  piedEnLigne: (n) => `${n} online`,
  conditionsCourt: 'Terms',
  confidentialiteCourt: 'Privacy',
  mentionsCourt: 'Legal',
  piedAjouterEvenement: 'Add an event',
  piedDeposerMixtape: 'Upload a track',
  stockageUtilise: (u, max) => `${u} used of ${max}.`,
  stockageSansLimite: (u) => `${u} uploaded, no limit on this account.`,
  voirTousLesArtistes: (n) => `See all ${n} artists`,
  nMixtapes: (n) => (n <= 1 ? `${n} track` : `${n} tracks`),
  aucunArtiste: 'Nobody has published a track yet.',
  mixtapesDeLaCommunaute: 'Tracks uploaded in this style',
  voirLArtiste: 'See all their tracks',
  artisteIntrouvable: 'This artist has no public track.',
  retourAuxArtistes: 'Back to artists',
  lesStyles: 'Styles',
  leCalendrier: 'Calendar',
  leJeu: 'Game',
  descriptionFacultative: 'Description, if you like',
  deposer: 'Upload',
  etapeOnde: 'Reading the waveform…',
  etapeEnvoi: 'Uploading…',
  etapeEnvoiPourcent: (n) => `Uploading… ${n}%`,
  etapeLigne: 'Saving…',
  formatAudioRefuse: 'Format refused. MP3, M4A, AAC, OGG or WAV only.',
  audioTropLourd: (taille, max) =>
    `File is ${taille}: the limit is ${max}. Re-encode at 128 kbps, or split the set in two.`,
  mixtapeDeposee: 'It is live in Tracks.',
  mesMixtapes: (n) => (n === 0 ? 'My tracks' : n === 1 ? '1 track uploaded' : `${n} tracks uploaded`),
  aucuneMixtapeDeposee: 'Nothing uploaded yet.',
  aucuneMixtapePubliee: 'No published mixtapes yet.',
  dureeInconnue: 'Unknown length',
  publie: 'Public',
  brouillon: 'Private',
  nEcoutes: (n) => (n <= 1 ? `${n} play` : `${n} plays`),
  publier: 'Make public',
  depublier: 'Make private',
  supprimer: 'Delete',
  confirmerSuppression: (titre) => `Delete “${titre}” and its file, permanently?`,
  mixtapeIntrouvable: 'This track does not exist, or is no longer public.',
  retourAuxMixtapes: 'Back to Tracks',
  mixtapeIllisible: 'The file could not be played.',
  avancerDansLaMixtape: 'Seek in the track',
  uniteMo: 'MB',
  uniteGo: 'GB',
  deposerOuCliquer: 'Drop or click',
  deposerLeFichier: 'Drag your track here, or click',
  formatsAcceptes: 'FLAC or WAV lossless, or MP3, M4A, OGG',
  sansPerte: 'lossless',
  aiffRefuse:
    'AIFF and ALAC play in neither Chrome nor Firefox: the track would be silent for ' +
    'almost everyone. Export to FLAC, which is lossless too, smaller, and plays everywhere.',
  sansPerteTropLourd: (taille, max, minutesWav, minutesFlac) =>
    `File is ${taille}, and the limit is ${max}. That covers about ` +
    `${minutesWav} minutes of WAV or ${minutesFlac} minutes of FLAC. Beyond that ` +
    `it is the free storage total that fills up: export to FLAC, lossless and half the size.`,
  lesClubsEtFestivals: 'Atlas · Clubs, Venues & Festivals',
  clubsMenu: 'Atlas',
  clubsEtFestivalsTitre: 'Atlas of clubs, venues and festivals',
  clubsEtFestivalsChapeau: (nClubs, nVilles, nFestivals, nPays) =>
    `${nClubs} essential electronic music clubs and concert venues across ${nVilles} cities and ${nFestivals} major electronic festivals (1,000+ capacity) across ${nPays} countries, mapped on an interactive world view.`,
  clubsTout: 'All',
  clubsSeulement: (n) => `Clubs & music bars (${n})`,
  festivalsSeulement: (n) => `Festivals (${n})`,
  sallesSeulement: (n) => `Concert halls (${n})`,
  clubsCarteMondiale: 'Interactive world map · Clubs, music bars & festivals',
  clubsCarteVueMonde: 'World',
  clubsZoneAtlantique: 'N. America & Europe',
  clubsZoneAmerique: 'North America',
  clubsZoneEurope: 'Europe',
  clubsTousLesPays: 'All countries',
  clubsToutesLesVilles: 'All cities',
  clubsChercherLieu: 'Search a club, music bar, festival, venue, city…',
  clubsSectionTitre: 'Best clubs and music bars by city',
  clubsSectionSousTitre: (nVilles) => `Curated electronic music clubs, afterhours and music bars across ${nVilles} cities, with their upcoming nights.`,
  festivalsSectionTitre: 'Best festivals by country (1,000+ capacity)',
  festivalsSectionSousTitre: (nPays) => `Major electronic music festivals with a capacity of 1,000+ attendees across ${nPays} countries.`,
  sallesSectionTitre: 'Concert halls by city',
  sallesSectionSousTitre: 'Concert and performance halls that also host electronic nights, with their upcoming dates.',
  lieuTypeClub: 'Club · Music bar',
  lieuTypeSalle: 'Concert hall',
  lieuTypeFestival: 'Festival',
  lieuCapacite: (n) => (n > 0 ? `${n.toLocaleString('en-CA')} capacity` : ''),
  lieuDepuis: (annee) => `Since ${annee}`,
  lieuProchaineEdition: (debut, fin) => `Next edition: ${plageDeJours(debut, fin, 'en-CA')}`,
  lieuSiteOfficiel: 'Official website',
  lieuDecouvertDesc: (adresse) =>
    `Nightclub or venue spotted on the maps${adresse ? `, ${adresse}` : ''}. Listing in progress: styles, capacity and events to come.`,
  lieuDecouvertBadge: 'Spotted on the maps',
  lieuVoirGoogleMaps: 'View on Google Maps',
  lieuVoirOpenStreetMap: 'View on OpenStreetMap',
  lieuInstagram: 'Instagram',
  lieuVoirCalendrierVille: (ville) => `Nights in ${ville}`,
  lieuCentrerCarte: 'Show on map',
  lieuAgrandirCarte: 'Full screen',
  lieuReduireCarte: 'Close map',
  lieuAucunResultat: 'No club, music bar, venue or festival matches these filters.',
  lieuReinitialiserFiltres: 'Reset filters',
  lieuNClubs: (n) => `${n} club${n === 1 ? '' : 's'} & music bar${n === 1 ? '' : 's'}`,
  lieuNClubsSeuls: (n) => `${n} club${n === 1 ? '' : 's'} & bar${n === 1 ? '' : 's'}`,
  lieuNSallesSeules: (n) => `${n} concert hall${n === 1 ? '' : 's'}`,
  lieuSallesSecondairesTitre: (n) => `Rental venues & concert halls (${n})`,
  lieuSalleTaillePetite: 'Under 500 capacity',
  lieuSalleTailleMoyenne: '500 to 1,999 capacity',
  lieuSalleTailleGrande: '2,000+ capacity',
  lieuSallesSecondairesBadge: 'Halls',
  espacesSeulement: (n) => `Venues for hire (${n})`,
  espacesSectionTitre: 'Venues for hire for parties, by city',
  espacesSectionSousTitre: 'Lofts, warehouses, galleries and art centres rented for a night, where collectives throw their techno, house and after-hours parties. Address and rental checked; capacity only when published.',
  espacesBadge: 'For hire',
  lieuTypeEspace: 'Venue for hire',
  lieuNEspaces: (n) => `${n} venue${n === 1 ? '' : 's'} for hire`,
  lieuCapaciteNonPubliee: 'Capacity not published',
  lieuSourceVerifiee: 'Verified source',
  lieuGenresEspace: {
    loft: 'Loft',
    entrepot: 'Warehouse',
    galerie: 'Gallery',
    'centre-art': 'Art centre',
    'espace-evenementiel': 'Event space',
    usine: 'Former factory',
    eglise: 'Former church',
    theatre: 'Theatre',
    autre: 'Unusual venue',
  },
  lieuProchainesSoirees: 'Upcoming nights',
  lieuNSoireesAVenir: (n) => `${n} upcoming night${n === 1 ? '' : 's'}`,
  lieuChargementSoirees: 'Loading upcoming nights…',
  lieuAucuneSoireeAnnoncee: 'No upcoming night listed at this venue right now.',
  lieuVoirToutesSoireesLieu: (n) => `See all ${n} nights in calendar`,
  lieuNFestivals: (n) => `${n} festival${n === 1 ? '' : 's'}`,
  lieuChercherDansZone: 'Search this area',
  lieuZoneVisibleActive: 'Visible area · Show all',
  lieuClassementFrequentation: 'Ranked by attendance',
  lieuVoirToutClassement: (nAutres, debut, fin) =>
    `Show ${nAutres} more ranked venues (#${String(debut).padStart(2, '0')} to #${String(fin).padStart(2, '0')})`,
  lieuReduireTop5: 'Collapse to top 5',
  menuHamburgerOuvrir: 'Open menu',
  menuHamburgerFermer: 'Close menu',
  menuSectionEspace: 'Account & tools',
  menuSectionLegal: 'Legal information',
  encartMention: (annonceur) => `Ad · ${annonceur}`,
  encartLibreMention: 'Ad space available',
  encartLibreTexte: 'Your shop, label or party here, in front of the people who produce, mix and go out.',
  encartLibreLien: 'Advertise on SONAA',
  bil: {
    titre: 'Tickets',
    ficheAcheter: 'Tickets on SONAA',
    ficheVendre: 'Organising this night? Sell your tickets on SONAA',
    vendusPar: (o) => `Sold by ${o}`,
    toutInclus: 'All-in price',
    taxesIncluses: 'taxes included',
    complet: 'Sold out',
    restant: (n) => (n === 1 ? 'Last ticket' : `${n} left`),
    gratuit: 'Free',
    moins: 'One less',
    plus: 'One more',
    total: 'Total',
    nom: 'Name',
    courriel: 'Email',
    payer: (prix) => `Pay ${prix}`,
    reserver: 'Book',
    envoi: 'Sending…',
    versPaiement: 'Going to payment…',
    erreurs: {
      complet: 'Not enough tickets left. Lower the quantity.',
      'evenement ferme': 'Sales are closed for this night.',
      'trop de demandes': 'Too many orders in a row. Try again in a minute.',
      'billet indisponible': 'This ticket is no longer on sale.',
      'quantite refusee': 'Ten tickets at most per order.',
      'paiement non configure': 'Online payment is not open yet.',
      'code invalide': 'This code does not work for this night.',
      'code epuise': 'This code has been used as many times as allowed.',
      'vente refusee': 'Door sales are not open, or the door link has changed.',
      'trop de messages': 'Three messages a day at most. Try again tomorrow.',
      'rien a rembourser': 'Nothing to refund on this order.',
      'Stripe refuse le remboursement': 'Stripe refused the refund. Check your Stripe balance.',
      'aucun billet': 'No ticket to send.',
      'commande inconnue': 'Order not found.',
      'evenement inconnu': 'Night not found.',
      'profil d organisateur d abord': 'Save your profile first.',
      'reponses manquantes': 'Answer the required questions.',
      'noms manquants': 'Give a name for each ticket.',
      'conditions refusees': "Accept the organizer's terms to continue.",
      'commande fermee': 'This payment is no longer open. Ask the door to start again.',
      gratuit: 'A free ticket has nothing to pay by card: let them in with "Paid".',
      'date refusee': 'Pick a future date, different from the current one.',
      'deja relance': 'This person was already reminded.',
    },
    erreurAutre: 'The order could not go through. Try again.',
    conditions: 'Your name and email are used to send your tickets, and are shared with the organiser of the night. Payment goes through Stripe, straight to the organiser.',
    introuvable: 'These tickets are not on sale on SONAA.',
    chargementEchoue: 'The page is not answering. Try again in a moment.',
    merciTitre: 'Thank you',
    merciPaye: 'Payment received. Your tickets are on their way by email.',
    merciAttente: 'The payment is being confirmed. Your tickets will be emailed as soon as it is.',
    merciGratuit: 'You are booked. Your tickets are also on their way by email.',
    voirBillet: (n, type) => `Ticket ${n}, ${type}`,
    billetPresenter: 'Show this code at the door. It lets one person in, once.',
    billetEntre: (heure) => `Checked in at ${heure}`,
    billetAnnule: 'Ticket cancelled',
    billetInconnu: 'Ticket not found.',
    billetTaxes: (tps, tvq) => `Includes GST ${tps} and QST ${tvq}`,
    billetValider: 'Check in',
    billetQr: 'Ticket QR code',
    orgTitre: 'Sell your tickets on SONAA',
    orgLede: 'The money goes straight to your Stripe account. You follow sales and check-ins live, and your door staff scan with their phones.',
    orgConnexion: 'Sign in to sell your tickets.',
    orgSeConnecter: 'Sign in',
    orgProfil: 'Your profile',
    orgNom: 'Name of the collective or organiser',
    orgCourriel: 'Email',
    orgTps: 'GST number (optional)',
    orgTvq: 'QST number (optional)',
    orgEnregistrer: 'Save',
    orgEnregistre: 'Saved.',
    orgStripeTitre: 'Getting paid',
    orgStripeExplication: (exemple) => `Tickets are paid through Stripe, straight to your account. On each paid ticket, SONAA keeps 2.5% + $0.35 ($3 at most), nothing on free tickets. Example: ${exemple}. The price you set is the price paid, with no added fees.`,
    orgStripeBrancher: 'Open a Stripe account',
    orgStripeReprendre: 'Finish signing up with Stripe',
    orgStripePret: 'Stripe account ready: you can sell.',
    orgStripeAttente: 'Stripe is checking your account. Come back here once the steps are done.',
    orgStripeIndispo: 'Online payment is not open on SONAA yet. Free tickets already work.',
    orgStripeExistant: 'I already have a Stripe account',
    orgStripeRefuse: 'Connection cancelled at Stripe: nothing changed.',
    orgStripeDeja: 'A ready Stripe account is already connected to this profile.',
    orgStripeErreur: 'The Stripe account could not be connected. Try again, or write to bonjour@sonaa.ca.',
    orgEvenements: 'Your nights',
    orgNouvelle: 'New night',
    orgAucune: 'No nights yet.',
    orgModifier: 'Edit',
    orgTitreSoiree: 'Title',
    orgVille: 'City',
    orgLieu: 'Venue',
    orgAdresse: 'Address',
    orgDebut: 'Start',
    orgDescription: 'Description',
    orgSoireeId: 'ID of the night in the calendar (optional)',
    orgStatut: 'Status',
    statuts: { brouillon: 'Draft', en_vente: 'On sale', termine: 'Over', annule: 'Cancelled' },
    orgTypes: 'Tickets',
    orgTypeNom: 'Ticket name',
    orgTypePrix: 'All-in price ($)',
    orgTypeQuantite: 'Quantity',
    orgTypeFin: 'Sales end (optional)',
    orgTypeAjouter: 'Add a ticket',
    orgTypeRetirer: 'Remove',
    orgCommissionDe: (prix) => `SONAA keeps ${prix} per ticket`,
    orgSauver: 'Save the night',
    orgFermer: 'Close',
    orgErreur: (champ) => `Check the field: ${champ}.`,
    orgVendus: 'Sold',
    orgEntres: 'Checked in',
    orgBrut: 'Sales',
    orgCommission: 'SONAA commission',
    orgNet: 'Estimated net, after Stripe',
    orgLienVente: 'Sales link',
    orgLienPorte: 'Door link',
    orgLienPorteNote: 'Give it to your door staff. It opens the scanner for this night, and nothing else.',
    orgNouvelleCle: 'Change the door link',
    orgExport: 'Export the list (CSV)',
    orgCopier: 'Copy',
    orgCopie: 'Copied',
    porteTitre: 'Door',
    portePortier: 'Your name',
    porteCamera: 'Scan',
    porteArreter: 'Stop',
    porteSaisie: 'Ticket code',
    porteValider: 'Check',
    porteHorsReseau: 'Offline: check-ins are kept on this phone and will be sent when the network is back.',
    porteAttente: (n) => `${n} check-in${n > 1 ? 's' : ''} waiting to be sent`,
    porteCompteur: (entres, total) => `${entres} in out of ${total}`,
    porteResultats: { entre: 'Welcome in', deja: 'Already in', annule: 'Cancelled ticket', inconnu: 'Unknown ticket' },
    porteDeja: (heure, par) => (par ? `At ${heure}, by ${par}` : `At ${heure}`),
    porteCleRefusee: 'Door link refused. Ask the organiser for the new link.',
    porteSansCamera: 'This phone cannot read codes inside the page. Scan with the camera app: the ticket opens with a "Check in" button.',
    porteCharger: 'Refresh the list',
    porteListeDu: (heure) => `List updated at ${heure}`,
    porteOnglets: { scan: 'Scan', liste: 'List', vente: 'Sell' },
    porteMauvaisePorte: 'Not at this door',
    porteGroupeEntre: (n) => `${n} in`,
    porteFaireEntrerAutres: (n) => `Let in ${n === 1 ? 'the other ticket' : `the ${n} other tickets`} of the order`,
    porteFaireEntrer: 'Let in',
    porteAnnulerEntree: 'Undo entry',
    porteCameraRefusee: 'The camera is blocked. Allow it in the browser settings, or type the code below.',
    porteLecteurExterne: 'A barcode scanner plugged into the phone or computer types into this field.',
    porteReglages: 'Settings for this door',
    porteTypesDeLaPorte: 'Tickets accepted at this door',
    porteSon: 'Sound on each scan',
    porteChercher: 'Search a name or the end of the code',
    porteAucun: 'Nobody.',
    porteInvite: 'guest',
    porteEntreA: (heure) => `in at ${heure}`,
    porteImprimer: 'Print the list',
    porteType: 'Ticket',
    porteCode: 'Code',
    porteVenteFermee: 'Door sales are not open for this night. The organiser opens them in their space.',
    porteVenteType: 'Ticket',
    porteVenteQuantite: 'Quantity',
    porteVenteNom: 'Name (optional)',
    porteVenteAEncaisser: (montant) => `To collect: ${montant}`,
    porteVenteValider: 'Paid, let in',
    porteVenteReseau: 'Door sales need a connection.',
    porteVenteFaite: (billets, montant) => `${billets} ${billets > 1 ? 'tickets added, already in' : 'ticket added, already in'}. Collected: ${montant}.`,
    porteVenteNote: 'You collect the money yourself, cash or with your own terminal. SONAA takes nothing on door sales.',
    porteVenteEnLigne: 'Pay on their phone',
    porteVenteEnLigneNote: 'The person scans this code, pays online, then shows you their ticket.',
    prixLibreDes: (prix) => `Pay what you want, from ${prix}`,
    prixLibreMontant: 'Your price per ticket ($)',
    prixLibreTropBas: 'The price cannot go below the minimum.',
    enVenteLe: (date) => `On sale ${date}`,
    places: (n) => `Admits ${n} people`,
    minimum: (n) => `${n} minimum`,
    codePromo: 'Promo or access code',
    codeAppliquer: 'Apply',
    codeValide: (code) => `Code ${code} applied.`,
    attenteTitre: 'Waiting list',
    attenteExplication: 'Sold out. Leave your email: if tickets free up, you will be told in sign-up order.',
    attenteValider: 'Join',
    attenteFaite: 'Noted. You will get an email if tickets free up.',
    retrouverLien: 'Find my tickets',
    retrouverTitre: 'Find my tickets',
    retrouverLede: 'Enter the email used to buy: your tickets for upcoming nights are sent there again.',
    retrouverValider: 'Send my tickets again',
    retrouverFait: 'If tickets exist for this address, they have just been sent. Check your spam folder too.',
    billetTransfere: 'This ticket was given away. This code no longer lets anyone in.',
    billetAgenda: 'Add to my calendar',
    billetGoogle: 'Google Calendar',
    billetImprimer: 'Print',
    donnerTitre: 'Give this ticket to someone',
    donnerExplication: 'A new code is emailed to the person. This one will no longer let anyone in. It is free.',
    donnerValider: 'Give the ticket',
    donnerFait: (courriel) => `Ticket given. The new code was sent to ${courriel}.`,
    donnerRefuse: 'This ticket can no longer be given: it is already in, cancelled, or has changed hands three times.',
    orgNotifier: 'Email me at each sale',
    orgChamps: {
      titre: 'title',
      ville: 'city',
      lieu: 'venue',
      debut: 'start',
      capacite: 'capacity',
      types: 'tickets (name, price, quantity)',
      quantites: 'minimum and maximum per order',
      dates: 'sale dates',
      palier: 'tier',
      codes: 'promo codes',
      illisible: 'form',
      questions: 'questions (a label, and at least two choices for a list)',
      liens: 'tracking links (a name, and a code of 2 to 30 letters, digits or dashes)',
      retenues: 'held seats (fewer than the capacity)',
      publication: 'on-sale date',
    },
    orgCapacite: 'Venue capacity (optional)',
    orgListeAttente: 'Waiting list when sold out',
    orgVentePorte: 'Door sales',
    orgRappel: 'Reminder email the day before',
    orgTypePrixMin: 'Minimum price ($)',
    orgTypeOptions: 'Options',
    orgTypeDescription: 'Short description',
    orgTypeDebut: 'Sales start (optional)',
    orgTypePlaces: 'People per ticket',
    orgTypeMin: 'Minimum per order',
    orgTypeMax: 'Maximum per order',
    orgTypeApres: 'Opens when this ticket sells out',
    orgTypeApresAucun: 'Right away',
    orgTypePrixLibre: 'Pay what you want: buyers pay any amount, at least the minimum',
    orgTypeCache: 'Hidden: only an access code shows it',
    orgCodes: 'Promo codes',
    orgCodesNote: 'A discount in percent or dollars, or an access code that shows hidden tickets. The sale link followed by ?code=YOURCODE fills it in.',
    orgCode: 'Code',
    orgCodeUtilise: (n) => `${n} used`,
    orgCodeGenre: 'Kind',
    orgCodeGenres: { pc: 'Discount in %', fixe: 'Discount in $', acces: 'Access code' },
    orgCodePc: 'Discount (%)',
    orgCodeFixe: 'Discount per ticket ($)',
    orgCodeMax: 'Tickets at most (optional)',
    orgCodeFin: 'Valid until (optional)',
    orgCodeTypes: 'Tickets covered (none ticked: all)',
    orgCodeDebloque: 'Also shows the hidden tickets covered',
    orgCodeAjouter: 'Add a code',
    orgChercherCommande: 'Search a name, an email or a code',
    orgSources: { en_ligne: 'Online', invite: 'Guest', porte: 'At the door', manuel: 'Added by hand' },
    orgRemboursee: 'refunded',
    orgRembourseEnPartie: (montant) => `${montant} refunded`,
    orgValide: 'valid',
    orgStatutsBillet: { annule: 'cancelled', transfere: 'given away' },
    orgRembourserBillet: (montant) => `Refund this ticket (${montant})`,
    orgRembourser: 'Refund the order',
    orgRembourserConfirmer: (montant) => `Confirm refund of ${montant}`,
    orgRembourseFait: 'Refunded. Stripe tells the buyer, and their tickets are cancelled.',
    orgRenvoyer: 'Send the tickets again',
    orgRenvoye: 'Tickets sent again.',
    orgInvitesTitre: 'Guests',
    orgInvitesNote: 'One person per line: "Name", "Name, email" or "Name, email, 2". Guests get a free ticket and go through the same door.',
    orgInvitesListe: 'List',
    orgInvitesExemple: 'Alex Tremblay, alex@example.com, 2',
    orgInvitesEnvoyer: 'Email the ticket to those who have an email',
    orgInvitesAjouter: (n) => `Add ${n} guest${n > 1 ? 's' : ''}`,
    orgInvitesFait: (personnes, billets) => `${personnes} guest${personnes > 1 ? 's' : ''} added, ${billets} ticket${billets > 1 ? 's' : ''}.`,
    orgAttenteTitre: (n) => `Waiting list (${n})`,
    orgAttenteNote: 'When tickets free up (refund, more places), the first in line get an email with the sale link.',
    orgAttentePrevenu: (date) => `told ${date}`,
    orgAttentePrevenir: 'Tell them about free places',
    orgAttentePrevenus: (n) => `${n} ${n > 1 ? 'people' : 'person'} told.`,
    orgMessageTitre: 'Write to attendees',
    orgMessageNote: 'An email to every buyer and every person a ticket was given to: a new time, a new room, an instruction. Three messages a day at most.',
    orgMessageSujet: 'Subject',
    orgMessagePour: 'To',
    orgMessageTous: 'Everyone',
    orgMessageTexte: 'Message',
    orgMessageEnvoyer: 'Send',
    orgMessageFait: (n) => `Sent to ${n} address${n > 1 ? 'es' : ''}.`,
    orgRapport: 'Report',
    orgRapportTypes: 'By ticket',
    orgRapportSources: 'By source',
    orgRapportRembourse: 'Refunded',
    orgRapportJours: 'Sales per day',
    orgRapportEntrees: 'Entries per quarter hour',
    orgAnnulerTitre: 'Cancel the night',
    orgAnnulerNote: 'Sales stop, every paid order is refunded in full, SONAA fee included, and every buyer gets an email. This cannot be undone.',
    orgAnnuler: 'Cancel the night',
    orgAnnulerConfirmer: 'Yes, cancel and refund everyone',
    orgAnnulerEnCours: (n) => `${n} order${n > 1 ? 's' : ''} refunded.`,
    orgAnnulerFait: (n) => `Night cancelled. ${n} order${n > 1 ? 's' : ''} refunded.`,
    orgInvites: 'Guests',
    orgPorte: 'Sold at the door',
    orgAttente: 'On the waiting list',
    orgAffiche: 'Download the QR code (poster)',
    orgIntegrer: 'Paste into your site',
    orgDupliquer: 'Duplicate',
    orgCommandes: 'Orders',
    extras: 'Extras',
    extraNote: 'Handed over at the door when you show its code.',
    donTitre: 'Make a donation',
    donMontant: 'Donation amount ($)',
    donDes: (prix) => `At least ${prix}`,
    fraisInclus: (frais) => `includes ${frais} service fee`,
    questionsTitre: "The organizer's questions",
    obligatoire: 'required',
    choisir: 'Choose…',
    nomsTitre: 'A name on each ticket',
    conditionsOrganisateur: "The organizer's terms",
    accepterConditions: "I accept the organizer's terms",
    infolettreCase: (organisateur) => `Get news from ${organisateur} by email`,
    reporteeDe: (avant) => `Postponed: it was planned for ${avant}.`,
    autresDates: 'Other dates',
    ouvertureTitre: 'Get notified when sales open',
    ouvertureExplication: 'Sales are not open yet. Leave your email: the link reaches you as soon as they open.',
    ouvertureValider: 'Notify me',
    ouvertureFaite: 'Done. You will get an email when sales open.',
    payerTitre: 'Payment',
    payerVers: 'Opening secure payment…',
    payerFait: 'Paid. Your tickets are already checked in, and are on their way by email too.',
    extraPresenter: (type) => `Show this code at the door to receive: ${type}.`,
    extraRemis: (heure) => `Handed over at ${heure}`,
    billetReporte: (avant) => `Postponed: it was planned for ${avant}. This ticket stays valid for the new date.`,
    porteExtraRemis: 'Extra to hand over',
    porteExtraDeja: 'Extra already handed over',
    porteExtra: 'extra',
    porteVenteCarte: 'Card: pay on their phone',
    porteCarteMontrer: (montant) => `Have them scan this code: ${montant} to pay by card, Apple Pay or Google Pay.`,
    porteCarteAttente: 'Waiting for payment…',
    porteCartePayee: (billets) => `Paid. ${billets} ${billets > 1 ? 'tickets added, already checked in' : 'ticket added, already checked in'}.`,
    porteCarteExpiree: 'Payment expired. Start the sale again.',
    porteCarteAbandonner: 'Give up',
    porteCarteNote: "No terminal needed: the person pays on their phone, straight to the organizer's Stripe account.",
    porteModeComptant: 'Cash or terminal',
    porteNouvelleVente: 'New sale',
    orgTypeGenre: 'Kind',
    orgGenres: { billet: 'Entry ticket', extra: 'Extra handed over at the door', don: 'Donation' },
    orgDonNote: 'An amount the buyer chooses, at least the minimum. SONAA takes nothing on a donation.',
    orgFrais: "SONAA's fees",
    orgFraisAbsorbes: 'Included in my price: I get my price minus the fees',
    orgFraisAcheteur: 'Added for the buyer: the displayed price includes them, I get my full price',
    orgPrixAffiche: (prix) => `Price shown to buyers: ${prix}`,
    orgAchat: 'At checkout',
    orgQuestions: 'Questions for buyers',
    orgQuestionLibelle: 'Question',
    orgQuestionGenre: 'Answer',
    orgQuestionGenres: { texte: 'Free text', choix: 'One choice from a list', case: 'Checkbox' },
    orgQuestionChoix: 'Choices, separated by commas',
    orgQuestionObligatoire: 'Required',
    orgQuestionAjouter: 'Add a question',
    orgNomsParBillet: 'Ask for a name on each ticket',
    orgConditions: 'Your terms (optional): buyers must accept them',
    orgInfolettre: 'Offer your newsletter to buyers (box unchecked by default)',
    orgMessageAchat: 'A note in the tickets email (optional)',
    orgRetenues: 'Held seats: not for sale, taken first by guests',
    orgPublierLe: 'Put on sale automatically on (optional)',
    orgLiens: 'Tracking links',
    orgLiensNote: 'One link per promoter or channel: its visits and sales are in the report.',
    orgLienNom: 'Name (promoter, channel)',
    orgLienCode: 'Link code',
    orgLienAjouter: 'Add a link',
    orgLienVues: (n) => `${n} visit${n > 1 ? 's' : ''}`,
    orgManuel: 'Added by hand',
    orgExtras: 'Extras',
    orgDons: 'Donations',
    orgCarte: 'by card',
    orgReponses: 'Answers',
    orgInfolettreOui: 'accepts your newsletter',
    orgViaLien: (code) => `through link ${code}`,
    orgNote: 'Internal note',
    orgAnnulerCommande: 'Cancel the order',
    orgAnnulerCommandeConfirmer: 'Confirm: its tickets will no longer let anyone in',
    orgAnnuleFait: 'Order cancelled.',
    orgManuelleTitre: 'Add an order',
    orgManuelleNote: 'Tickets sold elsewhere: bank transfer, cash in advance, a partner. No payment goes through SONAA, no fee.',
    orgManuelleMontant: 'Amount received ($, optional)',
    orgManuelleEnvoyer: 'Email the tickets',
    orgManuelleAjouter: 'Add the order',
    orgManuelleFaite: (n) => `${n} ticket${n > 1 ? 's' : ''} added.`,
    orgPaniersTitre: (n) => `Abandoned carts (${n})`,
    orgPaniersNote: 'These people started an order without paying, and have bought nothing since. You can remind each of them once, with the sales link.',
    orgRelancer: 'Remind',
    orgRelance: (date) => `reminded ${date}`,
    orgRelanceFaite: 'Reminder sent.',
    orgReporterTitre: 'Postpone the night',
    orgReporterNote: 'A new date: tickets stay valid, each holder gets an email and can reply to you if they cannot come anymore. The day-before reminder will go out again.',
    orgReporterNouvelle: 'New date',
    orgReporter: 'Postpone and tell ticket holders',
    orgReporterFait: (n) => `Night postponed. ${n} ${n > 1 ? 'people' : 'person'} notified.`,
    orgReporteeDe: (date) => `postponed, was ${date}`,
    orgSerieTitre: 'Other dates',
    orgSerieNote: 'The same night on other dates, same tickets and same codes, as drafts. Sales dates follow. The ticket page shows the other dates.',
    orgSerieCombien: 'How many more dates',
    orgSerieFrequence: 'Rhythm',
    orgSerieFrequences: { '1': 'Every day', '7': 'Every week', '14': 'Every two weeks', '28': 'Every four weeks' },
    orgSerieCreer: (n) => `Create ${n} date${n > 1 ? 's' : ''}`,
    orgSerieFaite: (n) => `${n} date${n > 1 ? 's' : ''} created, as drafts.`,
    orgProgramme: (date) => `on sale ${date}`,
    orgAttenteOuverture: 'waiting for sales to open',
    orgRapportLiens: 'By tracking link',
    orgRapportVues: 'Visits',
  },
  annoncerTitre: 'Advertise on SONAA',
  annoncerLede: 'A monthly ad placed where the page already talks about what you sell: synths in the production lessons, a brand on its own page, your city in the calendar.',
  annoncerPublicTitre: 'Who reads SONAA',
  annoncerPublicCorps: 'Producers, DJs and people who go out. They come to learn how to produce a style (257 styles, with the machines that made them), follow news from their brands, and find a party or a label (2,460 labels, 128 of them in Quebec).',
  annoncerChiffresTitre: 'The last 30 days',
  annoncerVisiteurs: 'visitors',
  annoncerVues: 'page views',
  annoncerCanada: 'in Canada',
  annoncerMobile: 'on phones',
  annoncerChiffresNote: 'Measured by SONAA itself, without cookies. A visitor counts once per day.',
  annoncerEmplacementsTitre: 'Placements',
  annoncerEmplacementNom: {
    accueil: 'Home page',
    cours: 'Production lessons',
    marque: 'Brand pages',
    calendrier: 'A city’s calendar',
  },
  annoncerEmplacementCorps: {
    accueil: 'Full width, under the upcoming parties. Everyone passes through.',
    cours: 'Next to the machines of each “Produce this style” lesson. You can pick the styles: dark disco, acid, Detroit techno…',
    marque: 'On the page of a brand or a machine in the news (Moog, Elektron, Roland, Korg…), or on all of them.',
    calendrier: 'Under a city’s parties, Montreal for instance. For a local shop, venue or promoter.',
  },
  annoncerFormatTitre: 'Format',
  annoncerFormatCorps: 'One 1200 × 400 px image (JPG, PNG or WebP, under 300 KB), a link, and one sentence in French and in English. No animation, no sound, no pop-up.',
  annoncerPisteTitre: 'No tracking',
  annoncerPisteCorps: 'Targeting comes from the page, never from the visitor. No cookies, no profiles, no ad network script: the ad complies with Quebec’s Law 25 without a consent banner.',
  annoncerRapportTitre: 'Reporting',
  annoncerRapportCorps: 'Every month, your ad’s impressions and clicks, per placement. Your links carry utm_source=sonaa so you see the visits in your own analytics.',
  annoncerTarifTitre: 'Pricing',
  annoncerTarifCorps: 'A flat monthly rate per placement, with no commitment beyond the month paid. Write to us for rates and availability.',
  annoncerFormTitre: 'Write to us',
  annoncerNom: 'Your name',
  annoncerEntreprise: 'Company',
  annoncerCourriel: 'Email',
  annoncerMessage: 'Your message: placements, period, what you want to promote',
  annoncerEnvoyer: 'Send',
  annoncerEnvoi: 'Sending…',
  annoncerEnvoye: 'Thank you, your message arrived. We will reply by email.',
  annoncerErreur: 'Sending failed. Try again in a moment.',
  adminAnnonces: 'Ads',
  adminEncartsTitre: 'Ads, last 30 days',
  adminEncartsVide: 'No impressions measured yet.',
  adminEncartsColonnes: ['Ad', 'Placement', 'Impressions', 'Clicks', 'Click rate'],
  adminDemandesTitre: (n) => `Advertiser requests (${n})`,
  adminDemandesVide: 'No requests yet.',
  menuRechercher: 'Search'
};

export const t: Dictionnaire = langue === 'en' ? EN : FR;

/* L'attribut de langue du document suit, sinon les lecteurs d'ecran
   prononcent l'anglais avec la phonetique francaise. */
if (typeof document !== 'undefined') {
  document.documentElement.lang = langue;
}
