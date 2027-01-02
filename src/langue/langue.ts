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

import { ancreCourante, ancreSuperflue, cheminDansLangue, langueDeLAdresse } from '../lib/chemins.ts';
import { DEMOS_EN, DEMOS_FR, type TexteDemos } from './demos.ts';
import { STUDIO_PAGE_EN, STUDIO_PAGE_FR, type TexteStudioPage } from './studio-page.ts';
import { RTFM_EN, RTFM_FR, type TexteRtfm } from './rtfm.ts';
import { STUDIO_SEO_EN, STUDIO_SEO_FR, type StudioSeoDict } from './studio-seo.ts';
import { CONTACT_EN, CONTACT_FR, type TexteContact } from './contact.ts';
import { PREMIER_MORCEAU_EN, PREMIER_MORCEAU_FR, type TextePremierMorceau } from './premier-morceau.ts';

//ms comment : Languages of the site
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

//ms comment : Where the language is kept in the browser
const CLE_LANGUE = 'sonaa-langue';

//ms comment : Language chosen before, or null
function langueRangee(): Langue | null {
  try {
    const brut = localStorage.getItem(CLE_LANGUE);
    return brut === 'fr' || brut === 'en' ? brut : null;
  } catch {
    /* Navigation privee, stockage refuse : on retombe sur la detection. */
    return null;
  }
}

//ms comment : Language of the browser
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

//ms comment : Language declared in the pre-rendered HTML before React runs
export const langueHtmlInitiale: Langue | null =
  typeof document !== 'undefined' && (document.documentElement.lang === 'fr' || document.documentElement.lang === 'en')
    ? document.documentElement.lang
    : null;

//ms comment : Language preferred by the browser settings
export const langueNavigateur: Langue = langueDuNavigateur();

/* CHAQUE ADRESSE DE CONTENU IMPOSE SA LANGUE : /en/... est en anglais, toute
   autre adresse de contenu est en francais. Seule la racine nue suit encore
   le navigateur. Le choix fait a la main garde la priorite. */
//ms comment : Language imposed by the current URL path and hash, or null on bare root
const langueAdresse: Langue | null =
  typeof location !== 'undefined' ? langueDeLAdresse(location.pathname, location.hash) : null;

//ms comment : Language of the site right now
export const langue: Langue = langueRangee() ?? langueAdresse ?? langueNavigateur;

/** Vrai quand la langue vient d'un choix explicite et non de la detection.
    Le selecteur s'en sert pour ne pas allumer un bouton que personne n'a
    presse : tant que rien n'est choisi, aucune des deux langues n'est
    « la sienne », meme si l'une des deux est affichee. */
//ms comment : True when the visitor chose the language
export const langueEstChoisie: boolean = langueRangee() !== null;

/** Range le choix et ouvre la page jumelle dans la langue voulue. */
//ms comment : Keeps the language chosen and navigates to its twin URL
export function choisirLangue(voulue: Langue): void {
  if (voulue === langue && langueEstChoisie) return;
  try {
    localStorage.setItem(CLE_LANGUE, voulue);
  } catch {
    /* Sans stockage, l'adresse de la langue voulue porte quand meme le choix. */
  }
  const cible = cheminDansLangue(window.location.pathname, voulue);
  if (cible !== window.location.pathname) {
    const ancre = ancreCourante();
    const hash = ancreSuperflue(ancre, cible) ? '' : window.location.hash;
    window.location.assign(`${cible}${window.location.search}${hash}`);
    return;
  }
  window.location.reload();
}

/* L'ATTRIBUT `lang` DE LA PAGE SUIT, et ce n'est pas une politesse. Il
   commande la coupure des mots, les guillemets des correcteurs, et surtout ce
   qu'un lecteur d'ecran prononce : un texte francais lu par une voix anglaise
   est litteralement incomprehensible. */
if (typeof document !== 'undefined') document.documentElement.lang = langue;

/* LA BILLETTERIE (7 decembre 2026), voir docs/adr/ADR-129-billetterie.md. */
//ms comment : States of an event with tickets
type StatutBillets = 'brouillon' | 'en_vente' | 'termine' | 'annule';
//ms comment : What a scan at the door can give
type ResultatPorte = 'entre' | 'deja' | 'annule' | 'inconnu';
//ms comment : Every text about the tickets
interface DictBillets {
  //ms comment : Text: "Tickets"
  readonly titre: string;
  //ms comment : Text: "Tickets on SONAA"
  readonly ficheAcheter: string;
  //ms comment : Text: "Organising this night? Sell your tickets on SONAA"
  readonly ficheVendre: string;
  //ms comment : Text that changes with its values, such as "Sold by ..."
  readonly vendusPar: (organisateur: string) => string;
  //ms comment : Text: "All-in price"
  readonly toutInclus: string;
  //ms comment : Text: "taxes included"
  readonly taxesIncluses: string;
  //ms comment : Text: "Sold out"
  readonly complet: string;
  //ms comment : Text that changes with its values, such as "Last ticket"
  readonly restant: (n: number) => string;
  //ms comment : Text: "Free"
  readonly gratuit: string;
  //ms comment : Text: "One less"
  readonly moins: string;
  //ms comment : Text: "One more"
  readonly plus: string;
  //ms comment : Text: "Total"
  readonly total: string;
  //ms comment : Text: "Name"
  readonly nom: string;
  //ms comment : Text: "Email"
  readonly courriel: string;
  //ms comment : Text that changes with its values, such as "Pay ..."
  readonly payer: (prix: string) => string;
  //ms comment : Text: "Book"
  readonly reserver: string;
  //ms comment : Text: "Sending..."
  readonly envoi: string;
  //ms comment : Text: "Going to payment..."
  readonly versPaiement: string;
  //ms comment : Sentence shown for each error
  readonly erreurs: Readonly<Record<string, string>>;
  //ms comment : Text: "The order could not go through. Try again."
  readonly erreurAutre: string;
  //ms comment : Text: "Your name and email are used to send your tickets, and are shared..."
  readonly conditions: string;
  //ms comment : Text: "These tickets are not on sale on SONAA."
  readonly introuvable: string;
  //ms comment : Text: "The page is not answering. Try again in a moment."
  readonly chargementEchoue: string;
  //ms comment : Text: "Thank you"
  readonly merciTitre: string;
  //ms comment : Text: "Payment received. Your tickets are on their way by email."
  readonly merciPaye: string;
  //ms comment : Text: "The payment is being confirmed. Your tickets will be emailed as soon..."
  readonly merciAttente: string;
  //ms comment : Text: "You are booked. Your tickets are also on their way by email."
  readonly merciGratuit: string;
  //ms comment : Text that changes with its values, such as "Ticket ..., ..."
  readonly voirBillet: (n: number, type: string) => string;
  //ms comment : Text: "Show this code at the door. It lets one person in, once."
  readonly billetPresenter: string;
  //ms comment : Text that changes with its values, such as "Checked in at ..."
  readonly billetEntre: (heure: string) => string;
  //ms comment : Text: "Ticket cancelled"
  readonly billetAnnule: string;
  //ms comment : Text: "Ticket not found."
  readonly billetInconnu: string;
  //ms comment : Text that changes with its values, such as "Includes GST ... and QST ..."
  readonly billetTaxes: (tps: string, tvq: string) => string;
  //ms comment : Text: "Check in"
  readonly billetValider: string;
  //ms comment : Text: "Ticket QR code"
  readonly billetQr: string;
  //ms comment : Text: "Sell your tickets on SONAA"
  readonly orgTitre: string;
  //ms comment : Text: "The money goes straight to your Stripe account. You follow sales and..."
  readonly orgLede: string;
  //ms comment : Text: "Sign in to sell your tickets."
  readonly orgConnexion: string;
  //ms comment : Text: "Sign in"
  readonly orgSeConnecter: string;
  //ms comment : Text: "Your profile"
  readonly orgProfil: string;
  //ms comment : Text: "Name of the collective or organiser"
  readonly orgNom: string;
  //ms comment : Text: "Email"
  readonly orgCourriel: string;
  //ms comment : Text: "GST number (optional)"
  readonly orgTps: string;
  //ms comment : Text: "QST number (optional)"
  readonly orgTvq: string;
  //ms comment : Text: "Save"
  readonly orgEnregistrer: string;
  //ms comment : Text: "Saved."
  readonly orgEnregistre: string;
  //ms comment : Text: "Getting paid"
  readonly orgStripeTitre: string;
  //ms comment : Text that changes with its values, such as "Tickets are paid through Stripe, straight to your account. On each..."
  readonly orgStripeExplication: (exemple: string) => string;
  //ms comment : Text: "Open a Stripe account"
  readonly orgStripeBrancher: string;
  //ms comment : Text: "Finish signing up with Stripe"
  readonly orgStripeReprendre: string;
  //ms comment : Text: "Stripe account ready: you can sell."
  readonly orgStripePret: string;
  //ms comment : Text: "Stripe is checking your account. Come back here once the steps are..."
  readonly orgStripeAttente: string;
  //ms comment : Text: "Online payment is not open on SONAA yet. Free tickets already work."
  readonly orgStripeIndispo: string;
  //ms comment : Text: "I already have a Stripe account"
  readonly orgStripeExistant: string;
  //ms comment : Text: "Connection cancelled at Stripe: nothing changed."
  readonly orgStripeRefuse: string;
  //ms comment : Text: "A ready Stripe account is already connected to this profile."
  readonly orgStripeDeja: string;
  //ms comment : Text: "The Stripe account could not be connected. Try again, or write to..."
  readonly orgStripeErreur: string;
  //ms comment : Text: "Your nights"
  readonly orgEvenements: string;
  //ms comment : Text: "New night"
  readonly orgNouvelle: string;
  //ms comment : Text: "No nights yet."
  readonly orgAucune: string;
  //ms comment : Text: "Edit"
  readonly orgModifier: string;
  //ms comment : Text: "Title"
  readonly orgTitreSoiree: string;
  //ms comment : Text: "City"
  readonly orgVille: string;
  //ms comment : Text: "Venue"
  readonly orgLieu: string;
  //ms comment : Text: "Address"
  readonly orgAdresse: string;
  //ms comment : Text: "Start"
  readonly orgDebut: string;
  //ms comment : Text: "Description"
  readonly orgDescription: string;
  //ms comment : Text: "ID of the night in the calendar (optional)"
  readonly orgSoireeId: string;
  //ms comment : Text: "Status"
  readonly orgStatut: string;
  //ms comment : Name of each state of an event
  readonly statuts: Readonly<Record<StatutBillets, string>>;
  //ms comment : Text: "Tickets"
  readonly orgTypes: string;
  //ms comment : Text: "Ticket name"
  readonly orgTypeNom: string;
  //ms comment : Text: "All-in price ($)"
  readonly orgTypePrix: string;
  //ms comment : Text: "Quantity"
  readonly orgTypeQuantite: string;
  //ms comment : Text: "Sales end (optional)"
  readonly orgTypeFin: string;
  //ms comment : Text: "Add a ticket"
  readonly orgTypeAjouter: string;
  //ms comment : Text: "Remove"
  readonly orgTypeRetirer: string;
  //ms comment : Text that changes with its values, such as "SONAA keeps ... per ticket"
  readonly orgCommissionDe: (prix: string) => string;
  //ms comment : Text: "Save the night"
  readonly orgSauver: string;
  //ms comment : Text: "Close"
  readonly orgFermer: string;
  //ms comment : Text that changes with its values, such as "Check the field: ...."
  readonly orgErreur: (champ: string) => string;
  //ms comment : Text: "Sold"
  readonly orgVendus: string;
  //ms comment : Text: "Checked in"
  readonly orgEntres: string;
  //ms comment : Text: "Sales"
  readonly orgBrut: string;
  //ms comment : Text: "SONAA commission"
  readonly orgCommission: string;
  //ms comment : Text: "Estimated net, after Stripe"
  readonly orgNet: string;
  //ms comment : Text: "Sales link"
  readonly orgLienVente: string;
  //ms comment : Text: "Door link"
  readonly orgLienPorte: string;
  //ms comment : Text: "Give it to your door staff. It opens the scanner for this night, and..."
  readonly orgLienPorteNote: string;
  //ms comment : Text: "Change the door link"
  readonly orgNouvelleCle: string;
  //ms comment : Text: "Export the list (CSV)"
  readonly orgExport: string;
  //ms comment : Text: "Copy"
  readonly orgCopier: string;
  //ms comment : Text: "Copied"
  readonly orgCopie: string;
  //ms comment : Text: "Door"
  readonly porteTitre: string;
  //ms comment : Text: "Your name"
  readonly portePortier: string;
  //ms comment : Text: "Scan"
  readonly porteCamera: string;
  //ms comment : Text: "Stop"
  readonly porteArreter: string;
  //ms comment : Text: "Ticket code"
  readonly porteSaisie: string;
  //ms comment : Text: "Check"
  readonly porteValider: string;
  //ms comment : Text: "Offline: check-ins are kept on this phone and will be sent when the..."
  readonly porteHorsReseau: string;
  //ms comment : Text that changes with its values, such as "... check-in... waiting to be sent"
  readonly porteAttente: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... in out of ..."
  readonly porteCompteur: (entres: number, total: number) => string;
  //ms comment : Name of each result of a scan
  readonly porteResultats: Readonly<Record<ResultatPorte, string>>;
  //ms comment : Text that changes with its values, such as "At ..., by ..."
  readonly porteDeja: (heure: string, par: string | null) => string;
  //ms comment : Text: "Door link refused. Ask the organiser for the new link."
  readonly porteCleRefusee: string;
  //ms comment : Text: "This phone cannot read codes inside the page. Scan with the camera..."
  readonly porteSansCamera: string;
  //ms comment : Text: "Refresh the list"
  readonly porteCharger: string;
  //ms comment : Text that changes with its values, such as "List updated at ..."
  readonly porteListeDu: (heure: string) => string;
  /* Ajouts du 7 decembre 2026 : le niveau de Ticket Tailor. */
  //ms comment : Name of each tab of the door
  readonly porteOnglets: Readonly<Record<'scan' | 'liste' | 'vente', string>>;
  //ms comment : Text: "Not at this door"
  readonly porteMauvaisePorte: string;
  //ms comment : Text that changes with its values, such as "... in"
  readonly porteGroupeEntre: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Let in ... other tickets`} of the order"
  readonly porteFaireEntrerAutres: (n: number) => string;
  //ms comment : Text: "Let in"
  readonly porteFaireEntrer: string;
  //ms comment : Text: "Undo entry"
  readonly porteAnnulerEntree: string;
  //ms comment : Text: "The camera is blocked. Allow it in the browser settings, or type the..."
  readonly porteCameraRefusee: string;
  //ms comment : Text: "A barcode scanner plugged into the phone or computer types into this..."
  readonly porteLecteurExterne: string;
  //ms comment : Text: "Settings for this door"
  readonly porteReglages: string;
  //ms comment : Text: "Tickets accepted at this door"
  readonly porteTypesDeLaPorte: string;
  //ms comment : Text: "Sound on each scan"
  readonly porteSon: string;
  //ms comment : Text: "Search a name or the end of the code"
  readonly porteChercher: string;
  //ms comment : Text: "Nobody."
  readonly porteAucun: string;
  //ms comment : Text: "guest"
  readonly porteInvite: string;
  //ms comment : Text that changes with its values, such as "in at ..."
  readonly porteEntreA: (heure: string) => string;
  //ms comment : Text: "Print the list"
  readonly porteImprimer: string;
  //ms comment : Text: "Ticket"
  readonly porteType: string;
  //ms comment : Text: "Code"
  readonly porteCode: string;
  //ms comment : Text: "Door sales are not open for this night. The organiser opens them in..."
  readonly porteVenteFermee: string;
  //ms comment : Text: "Ticket"
  readonly porteVenteType: string;
  //ms comment : Text: "Quantity"
  readonly porteVenteQuantite: string;
  //ms comment : Text: "Name (optional)"
  readonly porteVenteNom: string;
  //ms comment : Text that changes with its values, such as "To collect: ..."
  readonly porteVenteAEncaisser: (montant: string) => string;
  //ms comment : Text: "Paid, let in"
  readonly porteVenteValider: string;
  //ms comment : Text: "Door sales need a connection."
  readonly porteVenteReseau: string;
  //ms comment : Text that changes with its values, such as "... .... Collected: ...."
  readonly porteVenteFaite: (billets: number, montant: string) => string;
  //ms comment : Text: "You collect the money yourself, cash or with your own terminal. SONAA..."
  readonly porteVenteNote: string;
  //ms comment : Text: "Pay on their phone"
  readonly porteVenteEnLigne: string;
  //ms comment : Text: "The person scans this code, pays online, then shows you their ticket."
  readonly porteVenteEnLigneNote: string;
  //ms comment : Text that changes with its values, such as "Pay what you want, from ..."
  readonly prixLibreDes: (prix: string) => string;
  //ms comment : Text: "Your price per ticket ($)"
  readonly prixLibreMontant: string;
  //ms comment : Text: "The price cannot go below the minimum."
  readonly prixLibreTropBas: string;
  //ms comment : Text that changes with its values, such as "On sale ..."
  readonly enVenteLe: (date: string) => string;
  //ms comment : Text that changes with its values, such as "Admits ... people"
  readonly places: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... minimum"
  readonly minimum: (n: number) => string;
  //ms comment : Text: "Promo or access code"
  readonly codePromo: string;
  //ms comment : Text: "Apply"
  readonly codeAppliquer: string;
  //ms comment : Text that changes with its values, such as "Code ... applied."
  readonly codeValide: (code: string) => string;
  //ms comment : Text: "Waiting list"
  readonly attenteTitre: string;
  //ms comment : Text: "Sold out. Leave your email: if tickets free up, you will be told in..."
  readonly attenteExplication: string;
  //ms comment : Text: "Join"
  readonly attenteValider: string;
  //ms comment : Text: "Noted. You will get an email if tickets free up."
  readonly attenteFaite: string;
  //ms comment : Text: "Find my tickets"
  readonly retrouverLien: string;
  //ms comment : Text: "Find my tickets"
  readonly retrouverTitre: string;
  //ms comment : Text: "Enter the email used to buy: your tickets for upcoming nights are..."
  readonly retrouverLede: string;
  //ms comment : Text: "Send my tickets again"
  readonly retrouverValider: string;
  //ms comment : Text: "If tickets exist for this address, they have just been sent. Check..."
  readonly retrouverFait: string;
  //ms comment : Text: "This ticket was given away. This code no longer lets anyone in."
  readonly billetTransfere: string;
  //ms comment : Text: "Add to my calendar"
  readonly billetAgenda: string;
  //ms comment : Text: "Google Calendar"
  readonly billetGoogle: string;
  //ms comment : Text: "Print"
  readonly billetImprimer: string;
  //ms comment : Text: "Give this ticket to someone"
  readonly donnerTitre: string;
  //ms comment : Text: "A new code is emailed to the person. This one will no longer let..."
  readonly donnerExplication: string;
  //ms comment : Text: "Give the ticket"
  readonly donnerValider: string;
  //ms comment : Text that changes with its values, such as "Ticket given. The new code was sent to ...."
  readonly donnerFait: (courriel: string) => string;
  //ms comment : Text: "This ticket can no longer be given: it is already in, cancelled, or..."
  readonly donnerRefuse: string;
  //ms comment : Text: "Email me at each sale"
  readonly orgNotifier: string;
  //ms comment : Name of each field that can be wrong
  readonly orgChamps: Readonly<Record<string, string>>;
  //ms comment : Text: "Venue capacity (optional)"
  readonly orgCapacite: string;
  //ms comment : Text: "Waiting list when sold out"
  readonly orgListeAttente: string;
  //ms comment : Text: "Door sales"
  readonly orgVentePorte: string;
  //ms comment : Text: "Reminder email the day before"
  readonly orgRappel: string;
  //ms comment : Text: "Minimum price ($)"
  readonly orgTypePrixMin: string;
  //ms comment : Text: "Options"
  readonly orgTypeOptions: string;
  //ms comment : Text: "Short description"
  readonly orgTypeDescription: string;
  //ms comment : Text: "Sales start (optional)"
  readonly orgTypeDebut: string;
  //ms comment : Text: "People per ticket"
  readonly orgTypePlaces: string;
  //ms comment : Text: "Minimum per order"
  readonly orgTypeMin: string;
  //ms comment : Text: "Maximum per order"
  readonly orgTypeMax: string;
  //ms comment : Text: "Opens when this ticket sells out"
  readonly orgTypeApres: string;
  //ms comment : Text: "Right away"
  readonly orgTypeApresAucun: string;
  //ms comment : Text: "Pay what you want: buyers pay any amount, at least the minimum"
  readonly orgTypePrixLibre: string;
  //ms comment : Text: "Hidden: only an access code shows it"
  readonly orgTypeCache: string;
  //ms comment : Text: "Promo codes"
  readonly orgCodes: string;
  //ms comment : Text: "A discount in percent or dollars, or an access code that shows hidden..."
  readonly orgCodesNote: string;
  //ms comment : Text: "Code"
  readonly orgCode: string;
  //ms comment : Text that changes with its values, such as "... used"
  readonly orgCodeUtilise: (n: number) => string;
  //ms comment : Text: "Kind"
  readonly orgCodeGenre: string;
  //ms comment : Name of each kind of promo code
  readonly orgCodeGenres: Readonly<Record<'pc' | 'fixe' | 'acces', string>>;
  //ms comment : Text: "Discount (%)"
  readonly orgCodePc: string;
  //ms comment : Text: "Discount per ticket ($)"
  readonly orgCodeFixe: string;
  //ms comment : Text: "Tickets at most (optional)"
  readonly orgCodeMax: string;
  //ms comment : Text: "Valid until (optional)"
  readonly orgCodeFin: string;
  //ms comment : Text: "Tickets covered (none ticked: all)"
  readonly orgCodeTypes: string;
  //ms comment : Text: "Also shows the hidden tickets covered"
  readonly orgCodeDebloque: string;
  //ms comment : Text: "Add a code"
  readonly orgCodeAjouter: string;
  //ms comment : Text: "Search a name, an email or a code"
  readonly orgChercherCommande: string;
  //ms comment : Name of each way a ticket was sold
  readonly orgSources: Readonly<Record<'en_ligne' | 'invite' | 'porte' | 'manuel', string>>;
  //ms comment : Text: "refunded"
  readonly orgRemboursee: string;
  //ms comment : Text that changes with its values, such as "... refunded"
  readonly orgRembourseEnPartie: (montant: string) => string;
  //ms comment : Text: "valid"
  readonly orgValide: string;
  //ms comment : Name of each special state of a ticket
  readonly orgStatutsBillet: Readonly<Record<'annule' | 'transfere', string>>;
  //ms comment : Text that changes with its values, such as "Refund this ticket (...)"
  readonly orgRembourserBillet: (montant: string) => string;
  //ms comment : Text: "Refund the order"
  readonly orgRembourser: string;
  //ms comment : Text that changes with its values, such as "Confirm refund of ..."
  readonly orgRembourserConfirmer: (montant: string) => string;
  //ms comment : Text: "Refunded. Stripe tells the buyer, and their tickets are cancelled."
  readonly orgRembourseFait: string;
  //ms comment : Text: "Send the tickets again"
  readonly orgRenvoyer: string;
  //ms comment : Text: "Tickets sent again."
  readonly orgRenvoye: string;
  //ms comment : Text: "Guests"
  readonly orgInvitesTitre: string;
  //ms comment : Text: "One person per line: "Name", "Name, email" or "Name, email, 2"..."
  readonly orgInvitesNote: string;
  //ms comment : Text: "List"
  readonly orgInvitesListe: string;
  //ms comment : Text: "Alex Tremblay, alex@example.com, 2"
  readonly orgInvitesExemple: string;
  //ms comment : Text: "Email the ticket to those who have an email"
  readonly orgInvitesEnvoyer: string;
  //ms comment : Text that changes with its values, such as "Add ... guest..."
  readonly orgInvitesAjouter: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... guest... added, ... ticket...."
  readonly orgInvitesFait: (personnes: number, billets: number) => string;
  //ms comment : Text that changes with its values, such as "Waiting list (...)"
  readonly orgAttenteTitre: (n: number) => string;
  //ms comment : Text: "When tickets free up (refund, more places), the first in line get an..."
  readonly orgAttenteNote: string;
  //ms comment : Text that changes with its values, such as "told ..."
  readonly orgAttentePrevenu: (date: string) => string;
  //ms comment : Text: "Tell them about free places"
  readonly orgAttentePrevenir: string;
  //ms comment : Text that changes with its values, such as "... ... told."
  readonly orgAttentePrevenus: (n: number) => string;
  //ms comment : Text: "Write to attendees"
  readonly orgMessageTitre: string;
  //ms comment : Text: "An email to every buyer and every person a ticket was given to: a new..."
  readonly orgMessageNote: string;
  //ms comment : Text: "Subject"
  readonly orgMessageSujet: string;
  //ms comment : Text: "To"
  readonly orgMessagePour: string;
  //ms comment : Text: "Everyone"
  readonly orgMessageTous: string;
  //ms comment : Text: "Message"
  readonly orgMessageTexte: string;
  //ms comment : Text: "Send"
  readonly orgMessageEnvoyer: string;
  //ms comment : Text that changes with its values, such as "Sent to ... address...."
  readonly orgMessageFait: (n: number) => string;
  //ms comment : Text: "Report"
  readonly orgRapport: string;
  //ms comment : Text: "By ticket"
  readonly orgRapportTypes: string;
  //ms comment : Text: "By source"
  readonly orgRapportSources: string;
  //ms comment : Text: "Refunded"
  readonly orgRapportRembourse: string;
  //ms comment : Text: "Sales per day"
  readonly orgRapportJours: string;
  //ms comment : Text: "Entries per quarter hour"
  readonly orgRapportEntrees: string;
  //ms comment : Text: "Cancel the night"
  readonly orgAnnulerTitre: string;
  //ms comment : Text: "Sales stop, every paid order is refunded in full, SONAA fee included..."
  readonly orgAnnulerNote: string;
  //ms comment : Text: "Cancel the night"
  readonly orgAnnuler: string;
  //ms comment : Text: "Yes, cancel and refund everyone"
  readonly orgAnnulerConfirmer: string;
  //ms comment : Text that changes with its values, such as "... order... refunded."
  readonly orgAnnulerEnCours: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Night cancelled. ... order... refunded."
  readonly orgAnnulerFait: (n: number) => string;
  //ms comment : Text: "Guests"
  readonly orgInvites: string;
  //ms comment : Text: "Sold at the door"
  readonly orgPorte: string;
  //ms comment : Text: "On the waiting list"
  readonly orgAttente: string;
  //ms comment : Text: "Download the QR code (poster)"
  readonly orgAffiche: string;
  //ms comment : Text: "Paste into your site"
  readonly orgIntegrer: string;
  //ms comment : Text: "Duplicate"
  readonly orgDupliquer: string;
  //ms comment : Text: "Orders"
  readonly orgCommandes: string;
  /* Ajouts du 8 decembre 2026 : la suite de Ticket Tailor. */
  //ms comment : Text: "Extras"
  readonly extras: string;
  //ms comment : Text: "Handed over at the door when you show its code."
  readonly extraNote: string;
  //ms comment : Text: "Make a donation"
  readonly donTitre: string;
  //ms comment : Text: "Donation amount ($)"
  readonly donMontant: string;
  //ms comment : Text that changes with its values, such as "At least ..."
  readonly donDes: (prix: string) => string;
  //ms comment : Text that changes with its values, such as "includes ... service fee"
  readonly fraisInclus: (frais: string) => string;
  //ms comment : Text: "The organizer's questions"
  readonly questionsTitre: string;
  //ms comment : Text: "required"
  readonly obligatoire: string;
  //ms comment : Text: "Choose..."
  readonly choisir: string;
  //ms comment : Text: "A name on each ticket"
  readonly nomsTitre: string;
  //ms comment : Text: "The organizer's terms"
  readonly conditionsOrganisateur: string;
  //ms comment : Text: "I accept the organizer's terms"
  readonly accepterConditions: string;
  //ms comment : Text that changes with its values, such as "Get news from ... by email"
  readonly infolettreCase: (organisateur: string) => string;
  //ms comment : Text that changes with its values, such as "Postponed: it was planned for ...."
  readonly reporteeDe: (avant: string) => string;
  //ms comment : Text: "Other dates"
  readonly autresDates: string;
  //ms comment : Text: "Get notified when sales open"
  readonly ouvertureTitre: string;
  //ms comment : Text: "Sales are not open yet. Leave your email: the link reaches you as..."
  readonly ouvertureExplication: string;
  //ms comment : Text: "Notify me"
  readonly ouvertureValider: string;
  //ms comment : Text: "Done. You will get an email when sales open."
  readonly ouvertureFaite: string;
  //ms comment : Text: "Payment"
  readonly payerTitre: string;
  //ms comment : Text: "Opening secure payment..."
  readonly payerVers: string;
  //ms comment : Text: "Paid. Your tickets are already checked in, and are on their way by..."
  readonly payerFait: string;
  //ms comment : Text that changes with its values, such as "Show this code at the door to receive: ...."
  readonly extraPresenter: (type: string) => string;
  //ms comment : Text that changes with its values, such as "Handed over at ..."
  readonly extraRemis: (heure: string) => string;
  //ms comment : Text that changes with its values, such as "Postponed: it was planned for .... This ticket stays valid for the..."
  readonly billetReporte: (avant: string) => string;
  //ms comment : Text: "Extra to hand over"
  readonly porteExtraRemis: string;
  //ms comment : Text: "Extra already handed over"
  readonly porteExtraDeja: string;
  //ms comment : Text: "extra"
  readonly porteExtra: string;
  //ms comment : Text: "Card: pay on their phone"
  readonly porteVenteCarte: string;
  //ms comment : Text that changes with its values, such as "Have them scan this code: ... to pay by card, Apple Pay or Google Pay."
  readonly porteCarteMontrer: (montant: string) => string;
  //ms comment : Text: "Waiting for payment..."
  readonly porteCarteAttente: string;
  //ms comment : Text that changes with its values, such as "Paid. ... ...."
  readonly porteCartePayee: (billets: number) => string;
  //ms comment : Text: "Payment expired. Start the sale again."
  readonly porteCarteExpiree: string;
  //ms comment : Text: "Give up"
  readonly porteCarteAbandonner: string;
  //ms comment : Text: "No terminal needed: the person pays on their phone, straight to the..."
  readonly porteCarteNote: string;
  //ms comment : Text: "Cash or terminal"
  readonly porteModeComptant: string;
  //ms comment : Text: "New sale"
  readonly porteNouvelleVente: string;
  //ms comment : Text: "Kind"
  readonly orgTypeGenre: string;
  //ms comment : Name of each kind of ticket
  readonly orgGenres: Readonly<Record<'billet' | 'extra' | 'don', string>>;
  //ms comment : Text: "An amount the buyer chooses, at least the minimum. SONAA takes..."
  readonly orgDonNote: string;
  //ms comment : Text: "SONAA's fees"
  readonly orgFrais: string;
  //ms comment : Text: "Included in my price: I get my price minus the fees"
  readonly orgFraisAbsorbes: string;
  //ms comment : Text: "Added for the buyer: the displayed price includes them, I get my full..."
  readonly orgFraisAcheteur: string;
  //ms comment : Text that changes with its values, such as "Price shown to buyers: ..."
  readonly orgPrixAffiche: (prix: string) => string;
  //ms comment : Text: "At checkout"
  readonly orgAchat: string;
  //ms comment : Text: "Questions for buyers"
  readonly orgQuestions: string;
  //ms comment : Text: "Question"
  readonly orgQuestionLibelle: string;
  //ms comment : Text: "Answer"
  readonly orgQuestionGenre: string;
  //ms comment : Name of each kind of question
  readonly orgQuestionGenres: Readonly<Record<'texte' | 'choix' | 'case', string>>;
  //ms comment : Text: "Choices, separated by commas"
  readonly orgQuestionChoix: string;
  //ms comment : Text: "Required"
  readonly orgQuestionObligatoire: string;
  //ms comment : Text: "Add a question"
  readonly orgQuestionAjouter: string;
  //ms comment : Text: "Ask for a name on each ticket"
  readonly orgNomsParBillet: string;
  //ms comment : Text: "Your terms (optional): buyers must accept them"
  readonly orgConditions: string;
  //ms comment : Text: "Offer your newsletter to buyers (box unchecked by default)"
  readonly orgInfolettre: string;
  //ms comment : Text: "A note in the tickets email (optional)"
  readonly orgMessageAchat: string;
  //ms comment : Text: "Held seats: not for sale, taken first by guests"
  readonly orgRetenues: string;
  //ms comment : Text: "Put on sale automatically on (optional)"
  readonly orgPublierLe: string;
  //ms comment : Text: "Tracking links"
  readonly orgLiens: string;
  //ms comment : Text: "One link per promoter or channel: its visits and sales are in the..."
  readonly orgLiensNote: string;
  //ms comment : Text: "Name (promoter, channel)"
  readonly orgLienNom: string;
  //ms comment : Text: "Link code"
  readonly orgLienCode: string;
  //ms comment : Text: "Add a link"
  readonly orgLienAjouter: string;
  //ms comment : Text that changes with its values, such as "... visit..."
  readonly orgLienVues: (n: number) => string;
  //ms comment : Text: "Added by hand"
  readonly orgManuel: string;
  //ms comment : Text: "Extras"
  readonly orgExtras: string;
  //ms comment : Text: "Donations"
  readonly orgDons: string;
  //ms comment : Text: "by card"
  readonly orgCarte: string;
  //ms comment : Text: "Answers"
  readonly orgReponses: string;
  //ms comment : Text: "accepts your newsletter"
  readonly orgInfolettreOui: string;
  //ms comment : Text that changes with its values, such as "through link ..."
  readonly orgViaLien: (code: string) => string;
  //ms comment : Text: "Internal note"
  readonly orgNote: string;
  //ms comment : Text: "Cancel the order"
  readonly orgAnnulerCommande: string;
  //ms comment : Text: "Confirm: its tickets will no longer let anyone in"
  readonly orgAnnulerCommandeConfirmer: string;
  //ms comment : Text: "Order cancelled."
  readonly orgAnnuleFait: string;
  //ms comment : Text: "Add an order"
  readonly orgManuelleTitre: string;
  //ms comment : Text: "Tickets sold elsewhere: bank transfer, cash in advance, a partner. No..."
  readonly orgManuelleNote: string;
  //ms comment : Text: "Amount received ($, optional)"
  readonly orgManuelleMontant: string;
  //ms comment : Text: "Email the tickets"
  readonly orgManuelleEnvoyer: string;
  //ms comment : Text: "Add the order"
  readonly orgManuelleAjouter: string;
  //ms comment : Text that changes with its values, such as "... ticket... added."
  readonly orgManuelleFaite: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Abandoned carts (...)"
  readonly orgPaniersTitre: (n: number) => string;
  //ms comment : Text: "These people started an order without paying, and have bought nothing..."
  readonly orgPaniersNote: string;
  //ms comment : Text: "Remind"
  readonly orgRelancer: string;
  //ms comment : Text that changes with its values, such as "reminded ..."
  readonly orgRelance: (date: string) => string;
  //ms comment : Text: "Reminder sent."
  readonly orgRelanceFaite: string;
  //ms comment : Text: "Postpone the night"
  readonly orgReporterTitre: string;
  //ms comment : Text: "A new date: tickets stay valid, each holder gets an email and can..."
  readonly orgReporterNote: string;
  //ms comment : Text: "New date"
  readonly orgReporterNouvelle: string;
  //ms comment : Text: "Postpone and tell ticket holders"
  readonly orgReporter: string;
  //ms comment : Text that changes with its values, such as "Night postponed. ... ... notified."
  readonly orgReporterFait: (n: number) => string;
  //ms comment : Text that changes with its values, such as "postponed, was ..."
  readonly orgReporteeDe: (date: string) => string;
  //ms comment : Text: "Other dates"
  readonly orgSerieTitre: string;
  //ms comment : Text: "The same night on other dates, same tickets and same codes, as..."
  readonly orgSerieNote: string;
  //ms comment : Text: "How many more dates"
  readonly orgSerieCombien: string;
  //ms comment : Text: "Rhythm"
  readonly orgSerieFrequence: string;
  //ms comment : Name of each time between two dates of a series
  readonly orgSerieFrequences: Readonly<Record<'1' | '7' | '14' | '28', string>>;
  //ms comment : Text that changes with its values, such as "Create ... date..."
  readonly orgSerieCreer: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... date... created, as drafts."
  readonly orgSerieFaite: (n: number) => string;
  //ms comment : Text that changes with its values, such as "on sale ..."
  readonly orgProgramme: (date: string) => string;
  //ms comment : Text: "waiting for sales to open"
  readonly orgAttenteOuverture: string;
  //ms comment : Text: "By tracking link"
  readonly orgRapportLiens: string;
  //ms comment : Text: "Visits"
  readonly orgRapportVues: string;
}

//ms comment : Every text of the site
interface Dictionnaire {
  /** Les demos pour les labels, ecrites dans demos.ts. */
  //ms comment : Texts of the demos for labels
  readonly demos: TexteDemos;
  /** La page de Sonaa Studio, ecrite dans studio-page.ts. */
  //ms comment : Texts of the Sonaa Studio page
  readonly studioPage: TexteStudioPage;
  /** Les guides, familles et FAQ SEO de Sonaa Studio (studio-seo.ts). */
  //ms comment : Texts of the guides about Sonaa Studio
  readonly studioSeo: StudioSeoDict;
  //ms comment : Contact window, help page and order page of Sonaa Studio
  readonly contact: TexteContact;
  //ms comment : Texts of the page that leads to a first track
  readonly premierMorceau: TextePremierMorceau;
  /** Le mode d'emploi de Sonaa Studio (rtfm.ts, ADR-155). */
  //ms comment : Words of the manual of Sonaa Studio
  readonly rtfm: TexteRtfm;
  //ms comment : Text: "Browse"
  readonly parcourir: string;
  //ms comment : Text: "Back"
  readonly revenir: string;
  //ms comment : Text: "Search a genre"
  readonly chercherUnGenre: string;
  //ms comment : Text: "Close search"
  readonly fermerRecherche: string;
  //ms comment : Text: "Genre name"
  readonly nomDunGenre: string;
  //ms comment : Text: "No genre by that name."
  readonly aucunGenreDeCeNom: string;
  //ms comment : Text: "SONAA, back to home"
  readonly retourAtlas: string;
  /** « 219 genres, 14 familles. Appuyez sur une famille. » */
  /* LA DECENNIE DE NAISSANCE D'UNE FAMILLE, sur sa tuile. Prise du plus
     ancien genre qu'elle contient. */
  //ms comment : Text that changes with its values, such as "...s"
  readonly decennie: (d: number) => string;
  /* LE CHAPEAU DE LA PAGE DES STYLES, sous son titre d'affiche (ADR-125) :
     il remplace les trois boites a grand chiffre de la v2. Le nombre de
     morceaux arrive deja formate dans la langue du site. */
  //ms comment : Text that changes with its values, such as "Their history, their tracks, their labels, and a lesson on producing..."
  readonly stylesChapeau: (morceaux: string) => string;
  //ms comment : Text that changes with its values, such as "... genres. Tap to open."
  readonly genresAppuyez: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... genres"
  readonly nGenres: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... offshoot..."
  readonly nDerives: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... track..."
  readonly nMorceaux: (n: number) => string;
  //ms comment : Text: "Genres"
  readonly etiquetteGenres: string;
  //ms comment : Text: "Tracks"
  readonly etiquetteMorceaux: string;
  //ms comment : Text that changes with its values, such as "... to ... BPM"
  readonly bpm: (bas: number, haut: number) => string;
  //ms comment : Text: "Play"
  readonly ecouter: string;
  //ms comment : Text: "Pause"
  readonly pause: string;
  //ms comment : Text: "Play"
  readonly lecture: string;
  //ms comment : Text: "Previous track"
  readonly morceauPrecedent: string;
  //ms comment : Text: "Next track"
  readonly morceauSuivant: string;
  //ms comment : Text: "No track has been recorded for this genre yet."
  readonly aucunMorceau: string;
  //ms comment : Text: "Now playing"
  readonly lectureEnCours: string;
  //ms comment : Text: "origin"
  readonly origine: string;
  //ms comment : Text: "Loading..."
  readonly chargement: string;
  //ms comment : Text: "Tap again for sound"
  readonly appuyezEncoreCourt: string;
  //ms comment : Text: "Tap again to start the sound."
  readonly appuyezEncore: string;
  //ms comment : Text: "Track unavailable"
  readonly pisteIllisible: string;
  //ms comment : Text: "About"
  readonly aPropos: string;
  //ms comment : Text: "Index"
  readonly index: string;
  //ms comment : Text: "Site navigation"
  readonly navigationDuSite: string;
  //ms comment : Text: "Interface language"
  readonly choixDeLangue: string;
  //ms comment : Text: "City"
  readonly villeLibelle: string;
  //ms comment : Text that changes with its values, such as "... genre... of ..."
  readonly nGenresSurTotal: (n: number, total: number) => string;
  //ms comment : Text that changes with its values, such as "Main genres (... of ...)"
  readonly genresPrincipauxSur: (n: number, total: number) => string;
  //ms comment : Text that changes with its values, such as "... more character..."
  readonly encoreNCaracteres: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... direct offshoot..."
  readonly nDerivesDirects: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... - ... direct offshoot..., ... genre... in all"
  readonly derivesEtDescendance: (nom: string, d: number, total: number) => string;
  //ms comment : Text that changes with its values, such as "- surveyed on ..."
  readonly releveDu: (quand: string) => string;
  //ms comment : Text that changes with its values, such as "founder of the ... family"
  readonly fondateurDeLaFamille: (famille: string) => string;
  //ms comment : Text that changes with its values, such as "Home city saved: ...."
  readonly villeDattacheEnregistree: (ville: string) => string;
  //ms comment : Text that changes with its values, such as "Moderation note: ..."
  readonly noteDeModeration: (note: string) => string;
  //ms comment : Text that changes with its values, such as "... upcoming night..."
  readonly nSoireesAVenir: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Nothing matching "..." among the nights Resident Advisor lists in..."
  readonly rienPourLaRechercheRa: (quoi: string, ville: string) => string;
  //ms comment : Text that changes with its values, such as "Nothing announced ... in ......` : ''}. Look at the days ahead, or..."
  readonly rienDAnnonce: (quand: string, ville: string, style: string | null) => string;
  //ms comment : Text: "Resident Advisor does not distinguish"
  readonly raNeDistinguePas: string;
  //ms comment : Text that changes with its values, such as ": the search was widened to "..."."
  readonly rechercheElargieA: (valeur: string) => string;
  //ms comment : Text: "No equivalent of"
  readonly aucunEquivalentDe: string;
  //ms comment : Text: "on Resident Advisor: here is everything on in town."
  readonly chezRaVoiciTout: string;
  //ms comment : Text that changes with its values, such as "Resident Advisor does not cover .... The city stays in SONAA, its..."
  readonly raNeCouvrePas: (ville: string) => string;
  //ms comment : Text: "Resident Advisor is not responding, so the list is empty even though..."
  readonly raNeRepondPas: string;
  //ms comment : Text: "Proposal saved. It appears right away in"
  readonly propositionEnregistree: string;
  //ms comment : Text: ", where it can be supported or challenged before being decided."
  readonly ouElleSoutenue: string;
  //ms comment : Text: "An accepted proposal does not enter the atlas automatically: it is..."
  readonly propositionAccepteePasAuto: string;
  //ms comment : Text: "see all"
  readonly toutVoir: string;
  //ms comment : Text that changes with its values, such as "Hierarchical navigation of the ... families and their ... genres..."
  readonly indexIntro: (familles: number, genres: number) => string;
  //ms comment : Text that changes with its values, such as "Genres of the ... family"
  readonly genresDeLaFamille: (nom: string) => string;
  //ms comment : Text: "This page requires signing in. It shows nothing more than"
  readonly pageDemandeConnexion: string;
  //ms comment : Text: "Your account is not a moderator. The queue below is public anyway: it..."
  readonly pasModerateur: string;
  //ms comment : Text: "Pending proposals, the most supported first."
  readonly propositionsEnAttenteTete: string;
  //ms comment : Text: ": the corpus changes by commit, with its sources. Mark "carried into..."
  readonly corpusParCommit: string;
  //ms comment : Text: "The genre"
  readonly leGenre: string;
  //ms comment : Text: "views per track on YouTube"
  readonly vuesParMorceau: string;
  //ms comment : Text: "Signed in"
  readonly connecte: string;
  //ms comment : Text that changes with its values, such as "as ..."
  readonly enTantQue: (nom: string) => string;
  //ms comment : Text that changes with its values, such as "under the pseudonym ..."
  readonly sousLePseudonyme: (pseudo: string) => string;
  //ms comment : Text: ", moderator"
  readonly virguleModerateur: string;
  //ms comment : Text that changes with its values, such as "... genres claim it, the scene does not decide"
  readonly genresLeRevendiquent: (combien: number) => string;
  //ms comment : Text that changes with its values, such as "No city by that name. SONAA knows ... so far."
  readonly aucuneVilleDeCeNom: (combien: number) => string;
  //ms comment : Text: "a night that plays techno without calling itself a techno night can..."
  readonly peutLeurEchapper: string;
  //ms comment : Text: "origin"
  readonly roleOrigine: string;
  //ms comment : Text: "canon"
  readonly roleCanon: string;
  //ms comment : Text: "the track that founds the genre"
  readonly legendeOrigine: string;
  //ms comment : Text: "To keep SONAA on your home screen: tap"
  readonly installerIosAvant: string;
  //ms comment : Text: "Share"
  readonly partager: string;
  //ms comment : Text: "at the bottom of the screen, then"
  readonly installerIosApres: string;
  //ms comment : Text: "Got it"
  readonly compris: string;
  //ms comment : Text: "Close"
  readonly fermerLaFiche: string;
  //ms comment : Text: "This artist's styles"
  readonly stylesDeCetArtiste: string;
  //ms comment : Text: "Artists in this style"
  readonly lesArtistesDuStyle: string;
  /** La provenance ET la date : un relevé sans date se lit comme une vérité
      intemporelle. */
  //ms comment : Text that changes with its values, such as "Ranked by listener count on Last.fm, and kept when their records..."
  readonly artistesDouVientLaListe: (quand: string) => string;
  //ms comment : Text: "Previous month"
  readonly moisPrecedent: string;
  //ms comment : Text: "Next month"
  readonly moisSuivant: string;
  //ms comment : Text: "The choice stays on this machine; to keep it from one device to the..."
  readonly choixSurCetteMachine: string;
  //ms comment : Text: "Clear"
  readonly effacer: string;
  /** « SONAA connaît 20 villes. » Le nombre change, la phrase aussi. */
  //ms comment : Text that changes with its values, such as "SONAA knows ... cities."
  readonly sonaaConnaitNVilles: (n: number) => string;
  //ms comment : Text: "See the full listing"
  readonly voirLaFiche: string;
  //ms comment : Text: "Collapse"
  readonly replierLaFiche: string;
  //ms comment : Text: "Line-up"
  readonly plateau: string;
  //ms comment : Text: "Where"
  readonly ouLibelle: string;
  //ms comment : Text: "When"
  readonly quandLibelle: string;
  //ms comment : Text: "How much"
  readonly combien: string;
  //ms comment : Text: "Organised by"
  readonly organisePar: string;
  //ms comment : Text: "The announcement"
  readonly lAnnonce: string;
  //ms comment : Text: "Resident Advisor does not give SONAA the detail of this night. What..."
  readonly pasDeDetailIci: string;
  //ms comment : Text: "Open at the source"
  readonly ouvrirChezLaSource: string;
  //ms comment : Text: "until"
  readonly jusqua: string;
  //ms comment : Text: "Esc"
  readonly echap: string;
  //ms comment : Text: "Moderation"
  readonly moderationMenu: string;
  //ms comment : Text: "Sign out"
  readonly deconnexion: string;
  //ms comment : Text: "Try again"
  readonly reessayer: string;
  //ms comment : Text: "A dot marks a parent from another family"
  readonly pastilleParentAutreFamille: string;
  //ms comment : Text: "By family"
  readonly parFamille: string;
  //ms comment : Text: "By era"
  readonly parEpoque: string;
  //ms comment : Text: "No reported comment. The queue only shows messages that were reported..."
  readonly aucunCommentaireSignale: string;
  //ms comment : Text: "Sign in to join the discussion"
  readonly seConnecterDiscussion: string;
  //ms comment : Text: "Suggest a track"
  readonly proposerUneTrack: string;
  //ms comment : Text: "Report a correction"
  readonly signalerUneCorrection: string;
  //ms comment : Text: "A sign-in link has just been sent to"
  readonly lienConnexionPartiVers: string;
  //ms comment : Text: "Go to the list of families"
  readonly allerListeFamilles: string;
  //ms comment : Text: "Chronological chain"
  readonly chaineChronologiqueCourt: string;
  //ms comment : Text: "Not available on this build of the site."
  readonly nonDisponibleSurCetteVersion: string;
  //ms comment : Text: ", it adds the decisions."
  readonly elleAjouteLesDecisions: string;
  //ms comment : Text: "The YouTube player could not load. The sleeve stays on screen."
  readonly lecteurPasCharge: string;
  //ms comment : Text: "Sign in to vote and suggest tracks"
  readonly seConnecterPourVoter: string;
  //ms comment : Text: "an established reference"
  readonly referenceEtablie: string;
  //ms comment : Text: "median of"
  readonly medianeDe: string;
  //ms comment : Text: "source given"
  readonly sourceIndiquee: string;
  //ms comment : Text: "Carried into the corpus"
  readonly reporteeDansLeCorpus: string;
  //ms comment : Text: "Filtered on"
  readonly filtreSur: string;
  //ms comment : Text: "Sign out"
  readonly seDeconnecter: string;
  //ms comment : Text: "Update"
  readonly mettreAJour: string;
  //ms comment : Text: "Later"
  readonly plusTard: string;
  //ms comment : Text: "Listen"
  readonly ecouterCourt: string;
  //ms comment : Text: "See on the map"
  readonly voirSurLaCarte: string;
  //ms comment : Text: "Do you know which genre it belongs to? Suggest it, we will review it."
  readonly tuSaisDansQuelGenre: string;
  //ms comment : Text: "Pick the genre and suggest"
  readonly choisirGenreEtProposer: string;
  //ms comment : Text: "Find the genre above, open it, then use "Suggest a track"."
  readonly chercheLeGenreCiDessus: string;
  //ms comment : Text: "Artists, separated by commas"
  readonly artistesSepares: string;
  //ms comment : Text: "Styles, separated by commas"
  readonly stylesSepares: string;
  //ms comment : Text: "Today"
  readonly aujourdhuiOnglet: string;
  //ms comment : Text: "This weekend"
  readonly finDeSemaineOnglet: string;
  //ms comment : Text: "The days ahead"
  readonly joursSuivantsOnglet: string;
  //ms comment : Text: "today"
  readonly quandAujourdhui: string;
  //ms comment : Text: "this weekend"
  readonly quandWeekend: string;
  //ms comment : Text: "in the days ahead"
  readonly quandSuite: string;
  //ms comment : Text: "What is on in your city, in the styles you follow. Nights come from..."
  readonly ledeCalendrier: string;
  //ms comment : Text: "Change city"
  readonly changerDeVille: string;
  //ms comment : Text: "Close"
  readonly fermerCourt: string;
  //ms comment : Text: "Every style"
  readonly tousLesStyles: string;
  //ms comment : Text: "Loading the listings..."
  readonly lectureAgenda: string;
  //ms comment : Text: "Venue not announced"
  readonly lieuNonAnnonce: string;
  //ms comment : Text: "added by hand"
  readonly ajouteeALaMain: string;
  //ms comment : Text: "Pick..."
  readonly choisirTiret: string;
  /** « 4 soirées aujourd’hui à Montréal. » Le pluriel n'est pas le meme
      dans les deux langues, la phrase est donc construite ici. */
  //ms comment : Text that changes with its values, such as "... night... ... in ......."
  readonly compteurSoirees: (n: number, quand: string, ville: string, reste: string) => string;
  //ms comment : Text that changes with its values, such as "... night... for "..." in ..., over the next three months."
  readonly compteurRecherche: (n: number, quoi: string, ville: string) => string;
  //ms comment : Text that changes with its values, such as ", the first ..."
  readonly lesNpremieres: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Styles (...)"
  readonly styleAvecNombre: (n: number) => string;

  /* ═══ L'INTERFACE, TRADUITE POUR DE VRAI ═══
     Mika a teste en anglais et a vu ce qui restait en francais. Ces cent huit
     libelles etaient ecrits en dur dans vingt-trois composants : le selecteur
     de langue les traversait sans les voir. Ils passent tous par ici
     maintenant, ce qui rend le controle de type utile : il devient impossible
     d'en ajouter un dans une seule langue. */
  //ms comment : Text: "Back to the home page"
  readonly revenirAccueil: string;
  //ms comment : Text: "SONAA, back to the home page"
  readonly sonaaRevenirAccueil: string;
  //ms comment : Text: "Search a genre"
  readonly chercherUnGenreCourt: string;
  //ms comment : Text: "Search a genre in the tree"
  readonly chercherGenreArbre: string;
  //ms comment : Text: "SONAA, back to the Atlas view"
  readonly sonaaRevenirAtlas: string;
  //ms comment : Text: "Back to the Atlas"
  readonly revenirAtlasCourt: string;
  //ms comment : Text: "Up one level"
  readonly remonterNiveau: string;
  //ms comment : Text: "Show the full path"
  readonly deployerChemin: string;
  //ms comment : Text: "Collapse the path"
  readonly replierChemin: string;
  //ms comment : Text: "Navigation controls"
  readonly controlesNavigation: string;
  //ms comment : Text: "Search a genre, an artist, a label"
  readonly chercherGenreArtisteLabel: string;
  //ms comment : Text: "Zoom out"
  readonly zoomArriere: string;
  //ms comment : Text: "Zoom out (-)"
  readonly zoomArriereTouche: string;
  //ms comment : Text: "Open the index, full navigation of families and genres"
  readonly ouvrirIndex: string;
  //ms comment : Text: "search a genre, an artist, a label"
  readonly aideChercher: string;
  //ms comment : Text: "open a genre, its tracks and its offshoots"
  readonly aideOuvrirGenre: string;
  //ms comment : Text: "move around"
  readonly aideSeDeplacer: string;
  //ms comment : Text: "up one level"
  readonly aideRemonter: string;
  //ms comment : Text: "back to the overview"
  readonly aideVueEnsemble: string;
  //ms comment : Text: "open a genre and its offshoots"
  readonly aideOuvrirDerives: string;
  //ms comment : Text: "Search a venue, an artist, a night"
  readonly chercherSalleArtisteSoiree: string;
  //ms comment : Text: "Search within the nights shown"
  readonly chercherDansAffichees: string;
  //ms comment : Text: "One moment..."
  readonly unInstant: string;
  //ms comment : Text: "Pick a city."
  readonly choisissezVille: string;
  //ms comment : Text: "A day"
  readonly unJour: string;
  //ms comment : Text: "Tonight"
  readonly ceSoir: string;
  /* LA COLONNE DE DROITE DE LA VUE DE LECTURE. Voir ColonneLecture.tsx. */
  //ms comment : Text: "Also worth reading"
  readonly aLireAussi: string;
  //ms comment : Text that changes with its values, such as "Tonight in ..."
  readonly ceSoirA: (ville: string) => string;
  //ms comment : Text: "The whole calendar"
  readonly voirToutLeCalendrier: string;
  //ms comment : Text: "Tomorrow"
  readonly demain: string;
  //ms comment : Text: "All"
  readonly toutesLesDates: string;
  //ms comment : Text: "Another date"
  readonly autreDate: string;
  //ms comment : Text: "+ Add"
  readonly ajouterPlus: string;
  //ms comment : Text: "over the next three months"
  readonly surTroisMois: string;
  //ms comment : Text: "your profile"
  readonly votreProfil: string;
  //ms comment : Text: "They do not cover everything"
  readonly ilsNeCouvrentPasTout: string;
  //ms comment : Text: "Parent from another family"
  readonly parentAutreFamille: string;
  //ms comment : Text: "Chronological chain"
  readonly chaineChronologique: string;
  //ms comment : Text: "Open the tracks and the genre page"
  readonly ouvrirTracksEtFiche: string;
  //ms comment : Text: "Disputed lineage"
  readonly filiationDebattue: string;
  //ms comment : Text: "genre identifier, for example dubtechno"
  readonly identifiantDuGenre: string;
  //ms comment : Text: "Reported comments"
  readonly commentairesSignales: string;
  //ms comment : Text: "Close or reopen comments on a genre"
  readonly fermerRouvrirCommentaires: string;
  //ms comment : Text: "Loading the queue..."
  readonly lectureDeLaFile: string;
  //ms comment : Text: "hidden"
  readonly masqueCourt: string;
  //ms comment : Text: "What you know about this genre, what you listen to."
  readonly placeholderCommentaire: string;
  //ms comment : Text: "Write a message"
  readonly ecrireUnMessage: string;
  //ms comment : Text: "Downvote"
  readonly desapprouver: string;
  //ms comment : Text: "Comments are closed on this genre."
  readonly commentairesFermes: string;
  //ms comment : Text: "Nobody has written about this genre yet."
  readonly personneNaEcrit: string;
  //ms comment : Text: "Message removed by moderation."
  readonly messageRetire: string;
  //ms comment : Text: "to support or dispute"
  readonly aSoutenirOuContester: string;
  //ms comment : Text: "Name as it appears on the release"
  readonly nomSurLaSortie: string;
  //ms comment : Text: "What are you basing this on? A sleeve, an interview, a release date..."
  readonly surQuoiVousAppuyez: string;
  //ms comment : Text: "the pending proposals"
  readonly lesPropositionsEnAttente: string;
  //ms comment : Text: "What should change"
  readonly ceQuiDoitChanger: string;
  //ms comment : Text: "What it should say"
  readonly ceQuiDevraitEtreEcrit: string;
  //ms comment : Text: "The genre it comes from, in your view"
  readonly leGenreDontIlDescend: string;
  //ms comment : Text: "Pick a genre..."
  readonly choisirUnGenre: string;
  //ms comment : Text: "Your email"
  readonly votreAdresse: string;
  //ms comment : Text: "Born from"
  readonly neeDe: string;
  //ms comment : Text: "Led to"
  readonly aDonne: string;
  //ms comment : Text: "Back to navigation"
  readonly revenirNavigation: string;
  //ms comment : Text: "genres over time, by family"
  readonly genresDansLeTemps: string;
  //ms comment : Text: "Moderation"
  readonly moderation: string;
  //ms comment : Text: "Back to the home page"
  readonly revenirAccueilTexte: string;
  //ms comment : Text: "the proposals"
  readonly lesPropositions: string;
  //ms comment : Text: "the proposals page"
  readonly laPageDesPropositions: string;
  //ms comment : Text: "Accepting publishes nothing"
  readonly accepterNePublieRien: string;
  //ms comment : Text: "The queue is empty."
  readonly laFileEstVide: string;
  //ms comment : Text: "Reopen the player"
  readonly rouvrirLecteur: string;
  //ms comment : Text: "Adjust the column width, left and right arrows"
  readonly reglerLargeurColonne: string;
  //ms comment : Text: "Close the player"
  readonly fermerLecteur: string;
  //ms comment : Text: "Profile"
  readonly profilCourt: string;
  //ms comment : Text: "Search a genre, an artist, a track"
  readonly ouvrirLaRecherche: string;
  //ms comment : Text: "Artist"
  readonly artisteResultat: string;
  //ms comment : Text that changes with its values, such as "styles according to ..."
  readonly selonSource: (source: string) => string;
  //ms comment : Text: "The styles they play, most present first:"
  readonly sesStyles: string;
  //ms comment : Text: "Tap a style to open its page."
  readonly toucherUnStyle: string;
  //ms comment : Text: "News"
  readonly leNews: string;
  //ms comment : Text: "What is being said right now in electronic music: the gear and..."
  readonly ledeNews: string;
  //ms comment : Text: "Sections"
  readonly newsRayons: string;
  //ms comment : Text: "All"
  readonly newsTout: string;
  //ms comment : Text: "Production"
  readonly newsProduction: string;
  //ms comment : Text: "DJing"
  readonly newsDjing: string;
  //ms comment : Text: "Scene"
  readonly newsScene: string;
  //ms comment : Text: "All sources"
  readonly toutesLesSources: string;
  //ms comment : Text: "News are not available right now. Try again in a moment."
  readonly newsIndisponibles: string;
  //ms comment : Text: "No article in this section for now."
  readonly aucunArticle: string;
  //ms comment : Text that changes with its values, such as "Feeds last read: ...."
  readonly newsMisesAJour: (quand: string) => string;
  //ms comment : Text: "Top stories"
  readonly newsALaUne: string;
  //ms comment : Text: "In brief"
  readonly newsEnBref: string;
  //ms comment : Text that changes with its values, such as "Read the original article on ..."
  readonly lireSur: (site: string) => string;
  //ms comment : Text that changes with its values, such as "Read the rest on ..."
  readonly lireLaSuiteSur: (source: string) => string;
  //ms comment : Text: "This magazine only publishes an excerpt in its feed. The rest is on..."
  readonly extraitSeulement: string;
  //ms comment : Text: "This article is no longer in the magazine feed. It can be read on..."
  readonly articleHorsFlux: string;
  //ms comment : Text: "Back to the news"
  readonly retourAuxNews: string;
  //ms comment : Text: "Loading the article..."
  readonly articleEnLecture: string;
  //ms comment : Text: "This article cannot be read here."
  readonly articleIllisible: string;
  //ms comment : Text: "Also"
  readonly newsEtAussi: string;
  //ms comment : Text: "Read next"
  readonly newsALireEnsuite: string;
  //ms comment : Text: "You have read everything. The next edition is a few hours away."
  readonly newsToutLu: string;
  //ms comment : Text: "The sources"
  readonly lesSources: string;
  //ms comment : Text: "The sites SONAA reads. Those that no longer offer a feed are still..."
  readonly sourcesIntro: string;
  //ms comment : Text: "Its articles"
  readonly voirSesArticles: string;
  //ms comment : Text: "no feed"
  readonly pasDeFlux: string;
  //ms comment : Text that changes with its values, such as "... min ago"
  readonly ilYaMinutes: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... h ago"
  readonly ilYaHeures: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... days ago"
  readonly ilYaJours: (n: number) => string;
  //ms comment : Text: "yesterday"
  readonly hier: string;
  //ms comment : Text: "A genre, an artist..."
  readonly nomDunGenreOuArtiste: string;
  //ms comment : Text: "Account"
  readonly ongletCompte: string;
  //ms comment : Text: "Tracks"
  readonly ongletMixtapes: string;
  //ms comment : Text: "Events"
  readonly ongletEvenements: string;
  //ms comment : Text: "My proposals"
  readonly mesPropositions: string;
  //ms comment : Text: "Add an event"
  readonly ajouterUneSoiree: string;
  //ms comment : Text: "Add an event"
  readonly ajouterCourt: string;
  //ms comment : Text: "It appears in the calendar right away, marked "member". You can then..."
  readonly ajouterSoireeIntro: string;
  //ms comment : Text: "To add a night, sign in: it will be tied to your account, and only..."
  readonly connexionPourAjouter: string;
  //ms comment : Text: "Title"
  readonly titreLibelle: string;
  //ms comment : Text: "Date"
  readonly dateLibelle: string;
  //ms comment : Text: "Start time"
  readonly heureLibelle: string;
  //ms comment : Text: "Venue"
  readonly salleLibelle: string;
  //ms comment : Text: "Poster"
  readonly afficheLibelle: string;
  //ms comment : Text: "Choose a poster"
  readonly choisirUneAffiche: string;
  //ms comment : Text: "Change the poster"
  readonly changerLAffiche: string;
  //ms comment : Text: "Remove the poster"
  readonly retirerLAffiche: string;
  //ms comment : Text: "JPEG, PNG or WebP. Square or 4:5 makes the best story."
  readonly afficheAide: string;
  //ms comment : Text: "Ticket link"
  readonly lienBillets: string;
  //ms comment : Text: "Announcement"
  readonly annonceLibelle: string;
  //ms comment : Text: "Saving..."
  readonly enregistrementEnCours: string;
  //ms comment : Text: "Could not save."
  readonly enregistrementImpossible: string;
  //ms comment : Text: "Add the night"
  readonly ajouterLaSoiree: string;
  //ms comment : Text: "A title and a date are required."
  readonly ilFautTitreEtDate: string;
  //ms comment : Text: "Instagram image (9:16)"
  readonly imagePourInstagram: string;
  //ms comment : Text: "Drawing the image..."
  readonly imageEnCours: string;
  //ms comment : Text: "Image ready: it is in your downloads, and below. On a phone, press..."
  readonly imagePrete: string;
  //ms comment : Text: "The image could not be drawn."
  readonly imageImpossible: string;
  //ms comment : Text: "Copy the post text"
  readonly copierLeTexteDuPost: string;
  //ms comment : Text: "Text copied. Paste it into the caption of your post or story."
  readonly texteCopie: string;
  //ms comment : Text: "Copying is not possible in this browser."
  readonly copieImpossible: string;
  //ms comment : Text: "Remove the night"
  readonly retirerLaSoiree: string;
  //ms comment : Text: "Remove this night from the calendar? It cannot be recovered."
  readonly confirmerRetraitSoiree: string;
  //ms comment : Text: "Could not remove."
  readonly retraitImpossible: string;
  //ms comment : Text: "My nights"
  readonly mesSoirees: string;
  //ms comment : Text: "Add a night to the calendar, then get its Instagram image and post..."
  readonly mesSoireesIntro: string;
  //ms comment : Text: "Paste the event link"
  readonly collerLeLien: string;
  //ms comment : Text: "Fill in"
  readonly remplir: string;
  //ms comment : Text: "Facebook, Resident Advisor, Eventbrite, Lepointdevente or the venue's..."
  readonly lienAide: string;
  //ms comment : Text: "No link? Fill in by hand"
  readonly remplirALaMain: string;
  //ms comment : Text: "Reading the page..."
  readonly lectureDeLaPage: string;
  //ms comment : Text that changes with its values, such as "Filled in from .... Check it before adding."
  readonly ficheRemplie: (source: string) => string;
  //ms comment : Text: "The page does not give the time: please add it."
  readonly heureAVerifier: string;
  //ms comment : Text: "This night is already in the calendar. You can still add it under..."
  readonly dejaAuCalendrier: string;
  //ms comment : Text: "This page cannot be read. Please fill in the form by hand."
  readonly pageIllisible: string;
  //ms comment : Text: "Reading the link failed. Try again, or fill in the form by hand."
  readonly lectureImpossibleLien: string;
  //ms comment : Text: "Address"
  readonly adresseLibelle: string;
  //ms comment : Text: "Price"
  readonly prixLibelle: string;
  //ms comment : Text: "Organizer"
  readonly organisateurLibelle: string;
  //ms comment : Text: "Price and organizer"
  readonly prixEtOrganisateur: string;
  //ms comment : Text: "to fill in"
  readonly aCompleter: string;
  //ms comment : Text: "the page"
  readonly laPage: string;
  //ms comment : Text: "Night added. It is in the calendar."
  readonly soireeAjoutee: string;
  //ms comment : Text: "Coming up"
  readonly soireesAVenirTitre: string;
  //ms comment : Text: "Every night added by hand, from every account, is managed in the..."
  readonly moderationSoireesAilleurs: string;
  //ms comment : Text: "Open the administration"
  readonly ouvrirLAdministration: string;
  //ms comment : Text: "No upcoming night yet. Paste a link above to add one."
  readonly aucuneSoireeDeposee: string;
  //ms comment : Text: "Removed from the calendar by a moderator"
  readonly soireeDepubliee: string;
  //ms comment : Text: "Could not read."
  readonly lectureImpossible: string;
  //ms comment : Text: "member"
  readonly sourceMembre: string;
  readonly sourceSalle: string;
  readonly atlasResultats: (n: number) => string;
  readonly atlasReinitialiser: string;
  //ms comment : Text: "Curated order"
  readonly atlasTriSelection: string;
  //ms comment : Text: "Upcoming nights"
  readonly atlasTriSoirees: string;
  //ms comment : Text: "Capacity"
  readonly atlasTriCapacite: string;
  //ms comment : Text: "Sort order"
  readonly atlasTriLabel: string;
  //ms comment : Text: "All cities" shortcut chip
  readonly atlasToutesVillesCourt: string;
  //ms comment : Text: "Editorial selection"
  readonly atlasSelectionBadge: string;
  //ms comment : Text: "2027 dates"
  readonly atlasDates2027: string;
  //ms comment : Text: "Upcoming nights"
  readonly atlasAvecSoirees: string;
  //ms comment : Text: "All months"
  readonly atlasTousMois: string;
  //ms comment : Text: "All styles"
  readonly atlasTousStyles: string;
  //ms comment : Text: "Clear search"
  readonly atlasEffacerRecherche: string;
  //ms comment : Text: Show unverified map entries toggle
  readonly atlasAutresLieuxAfficher: (n: number) => string;
  //ms comment : Text: Hide unverified map entries toggle
  readonly atlasAutresLieuxMasquer: (n: number) => string;
  //ms comment : Text: "Open the player"
  readonly ouvrirLecteur: string;
  //ms comment : Text: "Previous"
  readonly precedente: string;
  //ms comment : Text: "Position in the track"
  readonly positionDansLaTrack: string;
  //ms comment : Text: "Open on YouTube"
  readonly ouvrirSurYoutube: string;
  //ms comment : Text: "Shrink the player"
  readonly reduireLecteur: string;
  //ms comment : Text: "Reopen the genre column"
  readonly rouvrirColonneGenre: string;
  //ms comment : Text: "Stop"
  readonly arreter: string;
  //ms comment : Text: "disputed lineage"
  readonly filiationDebattueMinuscule: string;
  //ms comment : Text: "page to review"
  readonly ficheARelire: string;
  //ms comment : Text: "listeners on Last.fm"
  readonly auditeursLastfm: string;
  //ms comment : Text: "thinly documented on Last.fm"
  readonly peuDocumenteLastfm: string;
  //ms comment : Text: "draft page, to review"
  readonly ficheEnBrouillon: string;
  //ms comment : Text: "no founding label identified"
  readonly sansLabelFondateur: string;
  //ms comment : Text: "none, the genre is no longer active"
  readonly aucunNeProduitPlus: string;
  //ms comment : Text: "Key artists"
  readonly artistesCles: string;
  //ms comment : Text: "a tree convention, not a lineage"
  readonly conventionArbre: string;
  //ms comment : Text: "nothing, it is a leaf"
  readonly rienUneFeuille: string;
  //ms comment : Text: "Turning points"
  readonly charnieres: string;
  //ms comment : Text: "also claimed by"
  readonly aussiRevendiquee: string;
  //ms comment : Text: "Also called"
  readonly aussiAppele: string;
  //ms comment : Text: "Your city"
  readonly votreVille: string;
  //ms comment : Text: "No city saved."
  readonly aucuneVilleEnregistree: string;
  //ms comment : Text: "Support this proposal"
  readonly soutenirProposition: string;
  //ms comment : Text: "Dispute this proposal"
  readonly contesterProposition: string;
  //ms comment : Text: "Moderation note, optional"
  readonly noteModerationFacultative: string;
  //ms comment : Text: "Moderation note"
  readonly noteModeration: string;
  //ms comment : Text: "your proposal"
  readonly votreProposition: string;
  //ms comment : Text: "Proposed:"
  readonly proposeLe: string;
  //ms comment : Text: "An accepted proposal does not enter the atlas by itself"
  readonly propositionAccepteeNentrePas: string;
  //ms comment : Text: "See every genre"
  readonly voirTousLesGenres: string;
  //ms comment : Text: "Moderation queue"
  readonly fileDeModeration: string;
  //ms comment : Text: "Loading proposals..."
  readonly lectureDesPropositions: string;
  //ms comment : Text: "A new version of the atlas is ready."
  readonly nouvelleVersionPrete: string;
  //ms comment : Text: "Install SONAA to open it offline, without a browser bar."
  readonly installerSonaa: string;
  //ms comment : Text: "On the home screen"
  readonly surEcranAccueil: string;
  //ms comment : Text: "Back to the search"
  readonly revenirRecherche: string;
  //ms comment : Text: "Search a genre, an artist, a track or a label"
  readonly chercherGenreArtisteTrackLabel: string;
  //ms comment : Text: "This track is not in the atlas yet."
  readonly morceauPasDansAtlas: string;
  //ms comment : Text: "Nothing matches."
  readonly rienNeCorrespond: string;
  //ms comment : Text: "Nights outside Resident Advisor"
  readonly soireesAjouteesMain: string;
  //ms comment : Text: "All cities"
  readonly toutesLesVilles: string;
  //ms comment : Text: "Origin"
  readonly provenanceLibelle: string;
  //ms comment : Text that changes with its values, such as "All (...)"
  readonly provenanceToutes: (n: number) => string;
  //ms comment : Text that changes with its values, such as "By members (...)"
  readonly provenanceMembres: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Passes and scripts (...)"
  readonly provenancePasses: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Added by a member"
  readonly ajouteeParMembre: (qui: string | null) => string;
  //ms comment : Text that changes with its values, such as "... pass"
  readonly ajouteeParPasse: (source: string) => string;
  //ms comment : Text: "Search a title or a venue"
  readonly chercherUneSoiree: string;
  //ms comment : Text: "No upcoming night here."
  readonly aucuneSoireeDansLaVille: string;
  //ms comment : Text: "Remove"
  readonly retirerCourt: string;
  //ms comment : Text: "By hand"
  readonly sourceMain: string;
  //ms comment : Text: "Resident Advisor is read live; what is added here covers the rest..."
  readonly soireesAdminIntro: string;
  //ms comment : Text: "The fourteen families"
  readonly lesQuatorzeFamilles: string;
  //ms comment : Text: "Pick the view"
  readonly choisirLaVue: string;
  //ms comment : Text: "Click a view to enter the map:"
  readonly cliquezUneVue: string;
  //ms comment : Text: "Show the interface in French"
  readonly enFrancais: string;
  //ms comment : Text: "Show the interface in English"
  readonly enAnglais: string;
  //ms comment : Text: "Path"
  readonly chemin: string;
  /* Le seul endroit ou l'interface avoue une limite : les textes de genres
     sont en francais et ne seront pas traduits par une machine. */
  //ms comment : Text: "The texts of this atlas are written in French and are not machine..."
  readonly texteEnFrancais: string | null;
  //ms comment : Text: "Machines"
  readonly machines: string;
  //ms comment : Text: "Sound"
  readonly sonorites: string;
  //ms comment : Text: "Labels"
  readonly labels: string;
  //ms comment : Text: "Artists"
  readonly artistes: string;
  //ms comment : Text: "The genre"
  readonly aPropSujet: string;
  //ms comment : Text: "This track"
  readonly cettePiste: string;
  //ms comment : Text: "The story"
  readonly lHistoire: string;
  //ms comment : Text: "Produce this style"
  readonly produireCeStyle: string;
  //ms comment : Text: "Tempo and groove"
  readonly coursTempo: string;
  //ms comment : Text: "The drums"
  readonly coursRythme: string;
  //ms comment : Text: "The bass"
  readonly coursBasse: string;
  //ms comment : Text: "The sounds"
  readonly coursSons: string;
  //ms comment : Text: "Arrangement"
  readonly coursArrangement: string;
  //ms comment : Text: "The mix"
  readonly coursMix: string;
  //ms comment : Text: "Getting started"
  readonly coursEtapes: string;
  //ms comment : Text: "Listen while you work"
  readonly coursReperes: string;
  //ms comment : Text: "Start in Sonaa Studio"
  readonly coursStudioTitre: string;
  //ms comment : Text that says the clips of this style come with the app
  readonly coursStudio: string;
  //ms comment : Text: "Discover Sonaa Studio"
  readonly coursStudioLien: string;
  //ms comment : Text: "Sources"
  readonly coursSources: string;
  //ms comment : Text: "Plugins and machines"
  readonly coursOutils: string;
  //ms comment : Text that changes with its values, such as "Same style as ..."
  readonly memeGenreQue: (nom: string) => string;
  //ms comment : Text: "The lesson for this style is in preparation."
  readonly coursEnPreparation: string;
  //ms comment : Text: "A lesson written for SONAA from the sources listed below. Use it as a..."
  readonly coursAvis: string;
  /** Le credit d'une photo de machine dont l'auteur n'est pas connu. */
  //ms comment : Text: "author not stated"
  readonly auteurNonIndique: string;
  //ms comment : Text: "Labels"
  readonly lesLabels: string;
  //ms comment : Text: "Labels"
  readonly navLabels: string;
  /* Les sous-menus de la barre du haut : voir sous-menus.ts. */
  //ms comment : Text: "All dates"
  readonly menuToutesLesDates: string;
  //ms comment : Text: "By brand"
  readonly menuParMarque: string;
  //ms comment : Text: "All labels"
  readonly menuAnnuaire: string;
  //ms comment : Text: "Clubs"
  readonly menuClubs: string;
  //ms comment : Text: "Festivals"
  readonly menuFestivals: string;
  //ms comment : Text: "Concert venues"
  readonly menuSalles: string;
  //ms comment : Text: "Spaces for rent"
  readonly menuEspaces: string;
  //ms comment : Text: "Listen to everything"
  readonly menuEcouter: string;
  //ms comment : Text: "Appearance"
  readonly choixDuTheme: string;
  //ms comment : Text: "Dark"
  readonly themeSombre: string;
  //ms comment : Text: "Cream"
  readonly themeClair: string;
  //ms comment : Text: "Switch to dark Retro theme"
  readonly themeSombreAide: string;
  //ms comment : Text: "Switch to cream Retro theme"
  readonly themeClairAide: string;
  //ms comment : Text: "Search a label"
  readonly labelsChercher: string;
  //ms comment : Text: "Clear search"
  readonly labelsEffacerRecherche: string;
  //ms comment : Text: "Labels per city"
  readonly labelsCarteLegende: string;
  //ms comment : Text that changes with its values, such as "... label... shown"
  readonly labelsFiltreResultats: (n: number) => string;
  //ms comment : Text: "Show all"
  readonly labelsReinitialiser: string;
  //ms comment : Text: "Best known"
  readonly labelsTriConnus: string;
  //ms comment : Text: "A to Z"
  readonly labelsTriAlpha: string;
  //ms comment : Text: "All countries"
  readonly labelsTousPays: string;
  //ms comment : Text: "No label matches."
  readonly labelsAucun: string;
  //ms comment : Text: "Featured labels"
  readonly labelsALaUne: string;
  //ms comment : Text that changes with its values, such as "Quebec labels (...)"
  readonly labelsSceneQuebec: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Quebec (...)"
  readonly labelsFiltreQuebec: (n: number) => string;
  //ms comment : Text: "Quebec, Canada"
  readonly labelQuebecCanada: string;
  //ms comment : Text: "World map of label headquarters"
  readonly labelsCarteTitre: string;
  //ms comment : Text that changes with its values, such as "... labels in ... cities across ... countries, where each one is..."
  readonly labelsCarteSousTitre: (nLabels: number, nVilles: number, nPays: number) => string;
  //ms comment : Text: "Cities"
  readonly labelsCarteVilles: string;
  //ms comment : Text that changes with its values, such as "Show all ... cities"
  readonly labelsCarteToutesVilles: (n: number) => string;
  //ms comment : Text: "Back to the map"
  readonly labelsCarteRetour: string;
  //ms comment : Text: "City not recorded"
  readonly labelsCarteSansVille: string;
  //ms comment : Text that changes with its values, such as "... label..."
  readonly labelsCarteNombre: (n: number) => string;
  //ms comment : Text: "World"
  readonly labelsZoneMonde: string;
  //ms comment : Text: "Montreal & Quebec"
  readonly labelsZoneMontreal: string;
  //ms comment : Text: "Americas"
  readonly labelsZoneAmeriques: string;
  //ms comment : Text: "Europe"
  readonly labelsZoneEurope: string;
  //ms comment : Text: "Asia, Africa & Oceania"
  readonly labelsZoneAsieAfrique: string;
  //ms comment : Text that changes with its values, such as "Headquarters: ..."
  readonly labelMaisonMere: (lieu: string) => string;
  //ms comment : Text: "Show headquarters on map"
  readonly labelVoirSurCarte: string;
  //ms comment : Text that changes with its values, such as "All labels (...)"
  readonly labelsTous: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Logo: ..."
  readonly labelLogoCredit: (credit: string) => string;
  //ms comment : Text that changes with its values, such as "...: ... track... in the atlas"
  readonly labelDansLeStyle: (style: string, n: number) => string;
  //ms comment : Text that changes with its values, such as "All its tracks (...)"
  readonly labelTousSesMorceaux: (n: number) => string;
  //ms comment : Text that changes with its values, such as "The ... page"
  readonly labelVoirLeStyle: (style: string) => string;
  //ms comment : Text that changes with its values, such as "The atlas has no ... track from this label yet: here are all the..."
  readonly labelRienDansCeStyle: (style: string) => string;
  //ms comment : Text that changes with its values, such as "...: its ... tracks"
  readonly labelsDuStyleAide: (label: string, style: string) => string;
  //ms comment : Text that changes with its values, such as "Channel ..."
  readonly tableVoie: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... electronic music labels: their story, their best-known records..."
  readonly labelsChapeau: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Founded in ..."
  readonly labelFonde: (annee: number) => string;
  //ms comment : Text that changes with its values, such as "by ... and ...` : noms[0] ?? ''}"
  readonly labelPar: (noms: readonly string[]) => string;
  //ms comment : Text: "Label website"
  readonly labelSite: string;
  //ms comment : Text: "Discogs"
  readonly labelVoirDiscogs: string;
  //ms comment : Text: "Read more on Wikipedia (text under CC BY-SA licence)"
  readonly labelLireWikipedia: string;
  //ms comment : Text: "Description from Discogs."
  readonly labelSourceDiscogs: string;
  //ms comment : Text that changes with its values, such as "In the atlas: ... track..."
  readonly labelDansLAtlas: (n: number) => string;
  //ms comment : Text: "The atlas has no track from this label yet."
  readonly labelAucunMorceau: string;
  //ms comment : Text: "Best-known releases"
  readonly labelSortiesConnues: string;
  //ms comment : Text: "Ranked by how many collectors own them on Discogs."
  readonly labelSortiesAide: string;
  //ms comment : Text: "Latest releases"
  readonly labelDernieresSorties: string;
  //ms comment : Text: "The most recent on Discogs, refreshed every week, and checked by hand..."
  readonly labelDernieresSortiesAide: string;
  //ms comment : Text: "In the news"
  readonly labelDansLesNews: string;
  //ms comment : Text that changes with its values, such as "... collectors"
  readonly labelCollectionneurs: (n: number) => string;
  //ms comment : Text: "Its styles in the atlas"
  readonly labelStyles: string;
  //ms comment : Text: "This label has no page yet."
  readonly labelIntrouvable: string;
  //ms comment : Text: "All labels"
  readonly labelTousLesLabels: string;
  //ms comment : Text: "Labels"
  readonly rechercheLeLabel: string;
  //ms comment : Text that changes with its values, such as "... track... in the atlas"
  readonly labelResultat: (n: number) => string;
  //ms comment : Text: "Tempo"
  readonly coursRegleTitre: string;
  //ms comment : Text: "No tempo: time is free."
  readonly coursSansTempo: string;
  //ms comment : Text that changes with its values, such as "... to ..."
  readonly coursPlageBpm: (a: number, b: number) => string;
  //ms comment : Text: "The drums, step by step"
  readonly coursGrilleTitre: string;
  //ms comment : Text: "One bar of sixteenth notes, read from the lesson. Each filled cell is..."
  readonly coursGrilleAide: string;
  //ms comment : Text that changes with its values, such as "Play at ... BPM"
  readonly coursEcouterMotif: (bpm: number) => string;
  //ms comment : Text: "Stop"
  readonly coursArreterMotif: string;
  //ms comment : Text that changes with its values, such as "Bar ..."
  readonly coursMesure: (n: number) => string;
  //ms comment : Text: "The machines"
  readonly coursMachinesTitre: string;
  //ms comment : Text: "Software and other tools"
  readonly coursAutresOutils: string;
  //ms comment : Text: "Listen"
  readonly coursEcouterRepere: string;
  //ms comment : Text: "The sounds, step by step"
  readonly tutoSonsTitre: string;
  //ms comment : Text: "Pick a sound, start the loop, then move from one step to the next: it..."
  readonly tutoSonsMode: string;
  //ms comment : Text: "All together"
  readonly tutoEnsemble: string;
  //ms comment : Text: "Click the name of a sound to mute it."
  readonly tutoEnsembleAide: string;
  //ms comment : Text: "With the rest"
  readonly tutoAvecLeReste: string;
  //ms comment : Text: "Solo"
  readonly tutoSeul: string;
  //ms comment : Text that changes with its values, such as "Play step ..."
  readonly tutoEcouterEtape: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Next sound: ..."
  readonly tutoSuivant: (nom: string) => string;
  //ms comment : Text: "Hear the sounds together"
  readonly tutoToutEnsemble: string;
  //ms comment : Text: "The sound did not load. Check your connection and try again."
  readonly tutoErreur: string;
  //ms comment : Text: "By ear"
  readonly tutoALOreille: string;
  //ms comment : Text: "From low to high"
  readonly tutoSpectre: string;
  //ms comment : Text: "Measured on the loop of the selected step."
  readonly tutoSpectreAide: string;
  //ms comment : Text: "The rest"
  readonly tutoLeReste: string;
  //ms comment : Text: "Previous step"
  readonly tutoCourbeAvant: string;
  //ms comment : Text: "Before you move on"
  readonly tutoVerifier: string;
  //ms comment : Text: "Going further"
  readonly tutoAllerPlusLoin: string;
  //ms comment : Text: "Sounds made for SONAA with the settings written here, with..."
  readonly tutoProvenance: string;
  //ms comment : Text: "Kick"
  readonly instrKick: string;
  //ms comment : Text: "Snare"
  readonly instrCaisse: string;
  //ms comment : Text: "Clap"
  readonly instrClap: string;
  //ms comment : Text: "Rimshot"
  readonly instrRim: string;
  //ms comment : Text: "Closed hat"
  readonly instrCharley: string;
  //ms comment : Text: "Open hat"
  readonly instrCharleyOuvert: string;
  //ms comment : Text: "Ride"
  readonly instrRide: string;
  //ms comment : Text: "Percussion"
  readonly instrPerc: string;
  //ms comment : Text: "Hardware"
  readonly outilMachine: string;
  //ms comment : Text: "Plugin"
  readonly outilPlugin: string;
  //ms comment : Text: "DAW"
  readonly outilDaw: string;
  //ms comment : Text: "Samples"
  readonly outilSamples: string;
  //ms comment : Text: "Gear"
  readonly outilMateriel: string;
  //ms comment : Text: "How it is made"
  readonly laFabrication: string;
  //ms comment : Text: "Fact sheet"
  readonly ficheTechnique: string;
  //ms comment : Text: "Tempo"
  readonly tempo: string;
  //ms comment : Text: "Emerged"
  readonly apparition: string;
  //ms comment : Text: "Offshoots"
  readonly descendance: string;
  //ms comment : Text that changes with its values, such as "... genre..."
  readonly nGenresDerives: (n: number) => string;
  //ms comment : Text: "circa"
  readonly vers: string;
  //ms comment : Text: "A word from Mika"
  readonly motDeLAuteur: string;
  //ms comment : Text: "Position in track"
  readonly positionDansLeMorceau: string;
  //ms comment : Text: "Back 10 seconds"
  readonly reculer: string;
  //ms comment : Text: "Forward 10 seconds"
  readonly avancer: string;
  //ms comment : Text: "Sign in"
  readonly seConnecter: string;
  //ms comment : Text: "Sign in"
  readonly connexion: string;
  //ms comment : Text: "Close"
  readonly fermer: string;
  //ms comment : Text: "Sign in to suggest tracks, vote and comment."
  readonly usageConnexion: string;
  //ms comment : Text: "Continue with Google"
  readonly continuerGoogle: string;
  //ms comment : Text: "Continue with Facebook"
  readonly continuerFacebook: string;
  //ms comment : Text: "Continue with Apple"
  readonly continuerApple: string;
  //ms comment : Text: "you@example.com"
  readonly exempleCourriel: string;
  //ms comment : Text that changes with its values, such as "... sign-in is not available. Use your email below."
  readonly fournisseurIndisponible: (nom: string) => string;
  //ms comment : Text: "or"
  readonly ou: string;
  //ms comment : Text: "A sign-in link is on its way. Open it from this browser and you will..."
  readonly lienParti: string;
  //ms comment : Text: "Your email"
  readonly tonAdresse: string;
  //ms comment : Field label for first name
  readonly prenom: string;
  //ms comment : Field label for last name
  readonly nomFamille: string;
  //ms comment : Error shown when first or last name is missing
  readonly identiteRequise: string;
  //ms comment : Error shown when no city is chosen in the profile prompt
  readonly villeRequise: string;
  //ms comment : Optional artist or DJ name field label
  readonly nomArtisteFacultatif: string;
  //ms comment : Example placeholder for artist or DJ name
  readonly exempleArtiste: string;
  //ms comment : Title of the quick post-login identity prompt
  readonly identiteTitre: string;
  //ms comment : Explanation inside the quick post-login identity prompt
  readonly identiteTexte: string;
  //ms comment : Generic continue button label
  readonly continuer: string;
  //ms comment : Text: "Sending..."
  readonly envoiEnCours: string;
  //ms comment : Text: "Send me a link"
  readonly recevoirLien: string;
  /* Le mot de passe, et le panneau de connexion qui va avec. */
  //ms comment : Text: "Sign-in is not available here."
  readonly serviceIndisponible: string;
  //ms comment : Text: "This does not look like an email address."
  readonly adresseInvalide: string;
  //ms comment : Text: "Wrong email or password."
  readonly identifiantsFaux: string;
  //ms comment : Text: "This address has not been confirmed yet: check your inbox, and the..."
  readonly courrielNonConfirme: string;
  //ms comment : Text that changes with its values, such as "The password must be at least ... characters long."
  readonly motDePasseTropCourt: (n: number) => string;
  //ms comment : Text: "An account already exists with this address. Sign in, or request a..."
  readonly compteExiste: string;
  //ms comment : Text: "A confirmation email is on its way: open it, then come back to sign..."
  readonly confirmationPartie: string;
  //ms comment : Text: "Too many emails were sent from SONAA in the last hour. Try again in..."
  readonly quotaCourriel: string;
  //ms comment : Text: "Password"
  readonly motDePasse: string;
  //ms comment : Text: "Create an account"
  readonly creerUnCompte: string;
  //ms comment : Text: "Create my account"
  readonly creerMonCompte: string;
  //ms comment : Text: "An email address and a password of at least 8 characters, that is..."
  readonly creerCompteUsage: string;
  //ms comment : Text: "An account to play the sets, keep your listens, suggest tracks and..."
  readonly usageInscription: string;
  //ms comment : Text: "or with your email"
  readonly ouAvecTonCourriel: string;
  //ms comment : Text: "Account created, you are signed in."
  readonly compteCree: string;
  //ms comment : Text: "No account yet?"
  readonly pasEncoreDeCompte: string;
  //ms comment : Text: "Forgot your password?"
  readonly motDePasseOublie: string;
  //ms comment : Text: "Get a sign-in link by email instead"
  readonly lienALaPlace: string;
  //ms comment : Text: "Sign in with a password"
  readonly motDePasseALaPlace: string;
  //ms comment : Text: "New password"
  readonly nouveauMotDePasse: string;
  //ms comment : Text: "Save the password"
  readonly enregistrerMotDePasse: string;
  //ms comment : Text: "Password saved. You are signed in."
  readonly motDePasseChange: string;
  //ms comment : Text: "An email is on its way: open it to choose a new password."
  readonly lienReinitParti: string;
  //ms comment : Text: "Sign in to listen to member tracks and the atlas. It is free, and it..."
  readonly usageEcoute: string;
  /* L'administration. */
  //ms comment : Text: "Admin"
  readonly adminMenu: string;
  //ms comment : Text: "Administration"
  readonly adminTitre: string;
  //ms comment : Text: "This page is reserved to the site administration."
  readonly adminReserve: string;
  //ms comment : Text: "Members"
  readonly adminMembres: string;
  //ms comment : Text: "Tracks"
  readonly adminMixtapes: string;
  //ms comment : Text: "Events"
  readonly adminSoirees: string;
  //ms comment : Text: "Comments"
  readonly adminCommentaires: string;
  //ms comment : Text: "Requested artists"
  readonly adminArtistes: string;
  //ms comment : Text that changes with its values, such as "... account..."
  readonly adminComptes: (n: number) => string;
  //ms comment : Text: "Joined"
  readonly adminInscritLe: string;
  //ms comment : Text: "Last sign-in"
  readonly adminDerniereConnexion: string;
  //ms comment : Text: "Sign-in"
  readonly adminMoyen: string;
  //ms comment : Text: "Artist"
  readonly adminArtiste: string;
  //ms comment : Admin column header for resolved full name
  readonly adminNomComplet: string;
  //ms comment : Text that changes with its values, such as "... track..., ... public"
  readonly adminNMixtapes: (n: number, publies: number) => string;
  //ms comment : Text that changes with its values, such as "... event..."
  readonly adminNSoirees: (n: number) => string;
  //ms comment : Text: "never"
  readonly adminJamais: string;
  //ms comment : Text: "Every track, public or private, with who uploaded it."
  readonly adminToutesLesMixtapes: string;
  //ms comment : Text: "No track uploaded yet."
  readonly adminAucuneMixtape: string;
  //ms comment : Text: "uploaded by"
  readonly adminDeposePar: string;
  //ms comment : Text that changes with its values, such as "Remove "..." for good? The audio file will be deleted."
  readonly adminConfirmerRetrait: (titre: string) => string;
  //ms comment : Text: "Artist names searched on the site that no source knew. The nightly..."
  readonly adminDemandesIntro: string;
  //ms comment : Text: "No pending request."
  readonly adminAucuneDemande: string;
  //ms comment : Text: "Could not load."
  readonly adminLectureImpossible: string;
  //ms comment : Text: "Your address is shown nowhere, not even to you: your public nickname..."
  readonly promesseDonnees: string;
  /* Etats du lecteur, cote moteur. */
  //ms comment : Text: "was removed from YouTube"
  readonly erreurRetiree: string;
  //ms comment : Text: "cannot be played outside YouTube"
  readonly erreurNonAutorisee: string;
  //ms comment : Text: "has an invalid identifier"
  readonly erreurIdentifiant: string;
  //ms comment : Text: "is unavailable"
  readonly erreurIllisible: string;
  //ms comment : Text: "Skipping to the next one."
  readonly passageSuivant: string;
  //ms comment : Text: "No track in this list can be played."
  readonly aucuneLisible: string;
  //ms comment : Text: "This track has no video attached."
  readonly sansVideo: string;
  //ms comment : Text: "The YouTube player is blocked by a browser extension."
  readonly lecteurBloque: string;
  //ms comment : Text: "The YouTube player could not load."
  readonly lecteurIndisponible: string;
  //ms comment : Text: "Google sign-in is not configured on this site yet. Use your email..."
  readonly googleNonConfiguree: string;
  //ms comment : Text: "This sign-in link has expired or has already been used. That is..."
  readonly lienPerime: string;
  //ms comment : Text: "Sign-in was refused before it completed. Nothing was saved. You can..."
  readonly connexionRefusee: string;
  //ms comment : Text: "Sign-in did not complete. Nothing was saved. You can try again below."
  readonly connexionEchouee: string;

  /* ── Les sets DJ ── */
  /* TRACKS : les mixtapes et les morceaux (Mika, 26 decembre 2026, ADR-144). */
  //ms comment : Text: "Shop"
  readonly laBoutique: string;
  //ms comment : Text: "All"
  readonly tracksTout: string;
  //ms comment : Text: "Originals"
  readonly tracksMorceaux: string;
  //ms comment : Text: "Mixtapes"
  readonly tracksMixtapes: string;
  //ms comment : Text: "Original"
  readonly natureMorceau: string;
  //ms comment : Text: "Mixtape"
  readonly natureMixtape: string;
  //ms comment : Text: "No originals yet. The first one could be yours."
  readonly tracksAucunMorceau: string;
  //ms comment : Text: "See more"
  readonly voirPlusDeTracks: string;
  //ms comment : Text: "Made with Sonaa Studio"
  readonly faitAvecStudio: string;
  //ms comment : Text: "This track is private: only you can open this page."
  readonly sonPrive: string;
  //ms comment : Text: "Make it public"
  readonly sonPriveGerer: string;
  //ms comment : Text: "What is it?"
  readonly choisirNature: string;
  //ms comment : Text: "Something you produced."
  readonly natureMorceauAide: string;
  //ms comment : Text: "A set mixed from several tracks."
  readonly natureMixtapeAide: string;
  //ms comment : Text: "Who can listen?"
  readonly quiPeutEcouter: string;
  //ms comment : Text: "Everyone"
  readonly visibilitePublic: string;
  //ms comment : Text: "It goes into Tracks right away."
  readonly visibilitePublicAide: string;
  //ms comment : Text: "Only me"
  readonly visibilitePrive: string;
  //ms comment : Text: "It stays in your profile. Publish it whenever you want."
  readonly visibilitePriveAide: string;
  //ms comment : Text: "I have the right to publish this: it is mine, or its authors agreed."
  readonly droitsSurLeSon: string;
  //ms comment : Text: "It is uploaded, and private. Publish it from here whenever you want."
  readonly sonDeposePrive: string;
  //ms comment : Text: "Design a cover"
  readonly pochetteDessiner: string;
  //ms comment : Texts of the helper that draws covers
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
  //ms comment : Texts of the page that links the app to an account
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
  //ms comment : Text: "My profile"
  readonly monProfil: string;
  /* LE PROFIL ET LE MENU DU COMPTE, refaits le 18 octobre 2026. */
  //ms comment : Text: "See my public page"
  readonly voirMaPagePublique: string;
  //ms comment : Text: "It opens the calendar on the right nights, on all your devices. It is..."
  readonly villeAide: string;
  //ms comment : Text: "Home city"
  readonly villeEtiquette: string;
  //ms comment : Text that changes with its values, such as "Currently: ..."
  readonly villeActuellement: (ville: string) => string;
  //ms comment : Text: "Remove my city"
  readonly retirerMaVille: string;
  //ms comment : Text: "City removed from your profile."
  readonly villeRetiree: string;
  //ms comment : Text: "Could not remove it."
  readonly effacementImpossible: string;
  //ms comment : Text: "SONAA is for electronic music only. Pick at least one style from the..."
  readonly regleElectronique: string;
  //ms comment : Text: "Pick at least one style from the atlas to upload."
  readonly styleRequis: string;
  //ms comment : Text: "My tracks"
  readonly mesMixtapesMenu: string;
  //ms comment : Text: "SONAA member"
  readonly membreSonaa: string;
  //ms comment : Text: "Moderator"
  readonly moderateurBadge: string;
  /* LA PAGE D'UNE MIXTAPE, sociale depuis le 18 octobre 2026 :
     MixtapeSociale.tsx et GenerateurReel.tsx. */
  //ms comment : Text: "Create an account to like and comment on tracks. It is free and takes..."
  readonly compteRequisMixtape: string;
  /* ═══ LES STATISTIQUES (27 octobre 2026) ═══ Voir Statistiques.tsx. */
  //ms comment : Text: "Unknown"
  readonly statsInconnu: string;
  //ms comment : Text: "Phone"
  readonly statsMobile: string;
  //ms comment : Text: "Tablet"
  readonly statsTablette: string;
  //ms comment : Text: "Computer"
  readonly statsOrdinateur: string;
  //ms comment : Text: "Period"
  readonly statsPeriode: string;
  //ms comment : Text: "1 year"
  readonly statsUnAn: string;
  //ms comment : Text that changes with its values, such as "... days"
  readonly statsNJours: (n: number) => string;
  //ms comment : Text: "vs the previous period"
  readonly statsVsAvant: string;
  //ms comment : Text: "Nothing yet for this period."
  readonly statsRienEncore: string;
  //ms comment : Name of each page, for the numbers of the site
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
  //ms comment : Text: "Direct"
  readonly statsDirect: string;
  //ms comment : Text that changes with its values, such as "... - ..."
  readonly pageEtDetail: (page: string, detail: string) => string;
  //ms comment : Text that changes with its values, such as "... ... on the site right now"
  readonly statsEnCeMoment: (n: number) => string;
  //ms comment : Text: "Measured since October 27, 2026, with no cookie and no IP address..."
  readonly statsNoteSite: string;
  //ms comment : Text: "Visitors"
  readonly statsVisiteurs: string;
  //ms comment : Text: "Page views"
  readonly statsPagesVues: string;
  //ms comment : Text: "Visits"
  readonly statsSessions: string;
  //ms comment : Text: "Pages per visit"
  readonly statsPagesParSession: string;
  //ms comment : Text: "Visitors per day"
  readonly statsVisiteursParJour: string;
  //ms comment : Text: "visitors"
  readonly statsVisiteursMot: string;
  //ms comment : Text that changes with its values, such as "... visitor..., ... page view..."
  readonly statsDetailJour: (visiteurs: number, vues: number) => string;
  //ms comment : Text: "Most viewed pages"
  readonly statsPages: string;
  //ms comment : Text: "Where visits come from"
  readonly statsSources: string;
  //ms comment : Text: "Countries"
  readonly statsPays: string;
  //ms comment : Text: "Cities"
  readonly statsVilles: string;
  //ms comment : Text: "Devices"
  readonly statsAppareils: string;
  //ms comment : Text: "Browser languages"
  readonly statsLangues: string;
  //ms comment : Text: "Most played tracks (listeners)"
  readonly statsMixtapesEcoutees: string;
  //ms comment : Text that changes with its values, such as "- ... min"
  readonly statsMinutesCourt: (m: number) => string;
  //ms comment : Text: "Page views by hour (Montreal)"
  readonly statsHeures: string;
  //ms comment : Text: "page views"
  readonly statsPagesVuesMot: string;
  //ms comment : Text that changes with its values, such as "... page view..."
  readonly statsDetailHeure: (v: number) => string;
  //ms comment : Text: "Plays of my tracks"
  readonly statsMesEcoutes: string;
  //ms comment : Text: "Measured since October 27, 2026, with no cookie and no IP address..."
  readonly statsNoteArtiste: string;
  //ms comment : Text: "Plays (since upload)"
  readonly statsEcoutesTotal: string;
  //ms comment : Text: "Listeners"
  readonly statsAuditeurs: string;
  //ms comment : Text: "Minutes listened"
  readonly statsMinutesEcoutees: string;
  //ms comment : Text: "Average listening time"
  readonly statsDureeMoyenne: string;
  //ms comment : Text: "Played to the end"
  readonly statsEcoutesCompletes: string;
  //ms comment : Text: "Views of my pages"
  readonly statsVuesDeMesPages: string;
  //ms comment : Text: "Comments"
  readonly statsCommentaires: string;
  //ms comment : Text: "Listeners per day"
  readonly statsAuditeursParJour: string;
  //ms comment : Text: "listeners"
  readonly statsAuditeursMot: string;
  //ms comment : Text that changes with its values, such as "... listener..., ... min listened"
  readonly statsDetailEcoute: (auditeurs: number, minutes: number) => string;
  //ms comment : Text: "Where listeners come from"
  readonly statsSourcesEcoute: string;
  //ms comment : Text: "By track"
  readonly statsParMixtape: string;
  //ms comment : Text: "Title"
  readonly statsMixtape: string;
  //ms comment : Text: "Statistics"
  readonly adminStats: string;
  //ms comment : Admin SEO tab label
  readonly adminSeo: string;
  //ms comment : Texts for the Admin SEO screen
  readonly seoAdmin: {
    readonly titre: string;
    readonly note: string;
    readonly humains: string;
    readonly humainsNote: (total: number) => string;
    readonly robots: string;
    readonly visitesStudio: string;
    readonly vuesDetail: (vues: number) => string;
    readonly clicsBandes: string;
    readonly inscriptions: string;
    readonly inscriptionsTotal: (total: number) => string;
    readonly parSource: string;
    readonly parSortePage: string;
    readonly visiteursDetail: (n: number) => string;
    readonly bandesTitre: string;
    readonly bandesVide: string;
    readonly colPage: string;
    readonly colAff: string;
    readonly colClics: string;
    readonly colTaux: string;
    readonly robotsTitre: string;
    readonly robotsNote: (directes: number) => string;
    readonly robotsVide: string;
    readonly colVille: string;
    readonly colPays: string;
    readonly colVisiteurs: string;
    readonly sortes: Readonly<Record<string, string>>;
  };
  //ms comment : Text: "Statistics"
  readonly ongletStats: string;
  //ms comment : Text that changes with its values, such as "Lossless (...)"
  readonly formatSansPerte: (format: string) => string;
  //ms comment : Text: "Length"
  readonly ficheDuree: string;
  //ms comment : Text: "Uploaded"
  readonly ficheMiseEnLigne: string;
  //ms comment : Text: "Plays"
  readonly ficheEcoutes: string;
  //ms comment : Text: "Listeners"
  readonly ficheAuditeurs: string;
  //ms comment : Text: "Minutes listened"
  readonly ficheMinutes: string;
  //ms comment : Text: "Countries"
  readonly fichePays: string;
  //ms comment : Text: "Uploaded file"
  readonly ficheFichier: string;
  //ms comment : Text: "Streaming"
  readonly ficheEcoute: string;
  //ms comment : Text: "AAC 192 kbps"
  readonly ficheAac: string;
  //ms comment : Text: "Details"
  readonly ficheMixtape: string;
  //ms comment : Text: "Tracklist"
  readonly tracklistTitre: string;
  //ms comment : Text: "Tracklist (optional)"
  readonly tracklistFacultative: string;
  //ms comment : Text: "0:00 Artist - Title 4:32 Artist - Title"
  readonly tracklistExemple: string;
  //ms comment : Text: "One line per track. A time at the start of a line becomes a link to..."
  readonly tracklistAide: string;
  /* ═══ LES NEWS PAR MARQUE ═══ Voir MarquesNews.tsx. */
  //ms comment : Text: "The feed"
  readonly newsVueFil: string;
  //ms comment : Text: "Brands"
  readonly newsVueMarques: string;
  //ms comment : Text: "My gear"
  readonly newsVueSuivis: string;
  //ms comment : Text: "News views"
  readonly newsVues: string;
  //ms comment : Text: "Brands"
  readonly marquesTitre: string;
  //ms comment : Text: "Articles, videos and discussions from hardware makers, software..."
  readonly marquesLede: string;
  //ms comment : Text: "Search a brand or a product"
  readonly chercherMarque: string;
  //ms comment : Text: "Synths, drum machines and samplers"
  readonly groupeSynthes: string;
  //ms comment : Text: "DJ gear"
  readonly groupeDj: string;
  //ms comment : Text: "Software makers"
  readonly groupeLogiciels: string;
  //ms comment : Text: "Plugins"
  readonly groupePlugins: string;
  //ms comment : Text that changes with its values, such as "... product..."
  readonly nProduits: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... this month"
  readonly nCeMois: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... articles, videos and discussions"
  readonly nActus: (n: number) => string;
  //ms comment : Text: "All brands"
  readonly toutesLesMarques: string;
  //ms comment : Text: "Official site"
  readonly siteOfficiel: string;
  //ms comment : Text that changes with its values, such as "See at ..."
  readonly voirChez: (boutique: string) => string;
  //ms comment : Text: "The "See at" links are affiliate links: a purchase made through them..."
  readonly affiliationAvis: string;
  /** La phrase qu'Amazon exige, mot pour mot, a cote de ses liens. */
  //ms comment : Text: "As an Amazon Associate, SONAA earns from qualifying purchases."
  readonly amazonAvis: string;
  /* Les textes du motif rythmique dessine par le Reel du jeudi (atlas/rythme/video.ts). */
  //ms comment : Text: "BAR"
  readonly rythmeMesure: string;
  //ms comment : List of texts, the first one is "DROP"
  readonly rythmeSections: readonly [string, string, string, string];
  //ms comment : Text: "Following"
  readonly suiviMarque: string;
  //ms comment : Text that changes with its values, such as "Follow ..."
  readonly suivreQuoi: (nom: string) => string;
  //ms comment : Text that changes with its values, such as "Unfollow ..."
  readonly nePlusSuivre: (nom: string) => string;
  //ms comment : Text: "Create an account to follow your brands and your gear: their news..."
  readonly compteRequisSuivi: string;
  //ms comment : Text: "All"
  readonly genreTout: string;
  //ms comment : Text: "Articles"
  readonly genreArticles: string;
  //ms comment : Text: "Videos"
  readonly genreVideos: string;
  //ms comment : Text: "Discussions"
  readonly genreDiscussions: string;
  //ms comment : Text: "All"
  readonly toutesLesMachines: string;
  //ms comment : Text: "See all"
  readonly voirTout: string;
  //ms comment : Text: "Show more"
  readonly afficherPlus: string;
  //ms comment : Text: "Nothing yet. We check twice a day."
  readonly aucuneActuMarque: string;
  //ms comment : Text: "My gear"
  readonly mesMachinesTitre: string;
  //ms comment : Text: "News from the brands and the products you follow, in one place."
  readonly mesMachinesLede: string;
  //ms comment : Text: "You are not following anything yet. Open a brand and press "Follow"..."
  readonly aucunSuivi: string;
  //ms comment : Text: "Browse brands"
  readonly parcourirLesMarques: string;
  //ms comment : Text: "Watch on YouTube"
  readonly voirSurYoutube: string;
  //ms comment : Text: "This brand is not in the list yet."
  readonly marqueIntrouvable: string;
  //ms comment : Text: "Products"
  readonly lesMachines: string;
  //ms comment : Text: "Products"
  readonly machinesTrouvees: string;
  //ms comment : Text: "No brand or product by that name."
  readonly aucuneMarqueTrouvee: string;
  //ms comment : Text: "Like"
  readonly jAime: string;
  //ms comment : Text that changes with its values, such as "... like..."
  readonly nJaime: (n: number) => string;
  //ms comment : Text: "Copy link"
  readonly copierLeLien: string;
  //ms comment : Text: "Link copied"
  readonly lienCopie: string;
  //ms comment : Text: "Share elsewhere..."
  readonly partagerAilleurs: string;
  //ms comment : Text: "Make a reel (Instagram, TikTok)"
  readonly creerUnReel: string;
  //ms comment : Text that changes with its values, such as "... comment..."
  readonly commentairesMixtape: (n: number) => string;
  //ms comment : Text: "Write a comment..."
  readonly ecrireUnCommentaire: string;
  //ms comment : Text that changes with its values, such as "At ... in the mix"
  readonly aCetInstant: (t: string) => string;
  //ms comment : Text: "Play the track to comment on a precise moment."
  readonly commentaireAstuceInstant: string;
  //ms comment : Text: "Post"
  readonly publierCommentaire: string;
  //ms comment : Text: "No comments yet. Be the first."
  readonly aucunCommentaireMixtape: string;
  //ms comment : Text: "Plays"
  readonly ecoutesMot: string;
  //ms comment : Text: "Likes"
  readonly jAimeMot: string;
  //ms comment : Text: "See profile"
  readonly voirLeProfil: string;
  //ms comment : Text: "Listen next"
  readonly dAutresMixtapes: string;
  //ms comment : Text: "Make a reel"
  readonly reelTitre: string;
  //ms comment : Text: "A one minute vertical video with the cover, the title, the..."
  readonly reelAide: string;
  //ms comment : Text that changes with its values, such as "The excerpt starts at ..."
  readonly reelDebut: (t: string) => string;
  //ms comment : Text: "Background"
  readonly reelFond: string;
  //ms comment : Text: "Blurred cover"
  readonly reelFondFlou: string;
  //ms comment : Text: "Dark cover"
  readonly reelFondSombre: string;
  //ms comment : Text: "Black"
  readonly reelFondNoir: string;
  //ms comment : Text: "Make the video"
  readonly reelLancer: string;
  //ms comment : Text that changes with its values, such as "Making... ... s of 60"
  readonly reelEnCours: (s: number) => string;
  //ms comment : Text: "Your reel is ready."
  readonly reelPret: string;
  //ms comment : Text: "Download the video"
  readonly reelTelecharger: string;
  //ms comment : Text: "Share the video"
  readonly reelPartager: string;
  //ms comment : Text: "Start again"
  readonly reelRecommencer: string;
  //ms comment : Text: "This browser cannot make videos. Try an up to date Chrome or Safari."
  readonly reelImpossible: string;
  //ms comment : Text: "Keep this tab in front while the video is being made."
  readonly reelGarderOuvert: string;
  //ms comment : Text: "Listen on sonaa.ca"
  readonly ecouterSurSonaa: string;
  //ms comment : Text: "Location"
  readonly lieuPublic: string;
  //ms comment : Text: "Shown on your public page, for example "Montreal, Canada". Separate..."
  readonly lieuPublicAide: string;
  //ms comment : Text: "Banner"
  readonly banniere: string;
  //ms comment : Text: "The wide image at the top of your public page. A horizontal image, at..."
  readonly banniereAide: string;
  //ms comment : Text: "My social links"
  readonly mesReseaux: string;
  //ms comment : Text: "A full address, or just your handle: "maudite-machine" is enough for..."
  readonly mesReseauxAide: string;
  //ms comment : Text: "Links saved."
  readonly reseauxEnregistres: string;
  //ms comment : Text that changes with its values, such as "...: this is not a web address."
  readonly lienInvalide: (reseau: string) => string;
  //ms comment : Text: "Montreal, Canada"
  readonly lieuExemple: string;
  //ms comment : Text: "@handle"
  readonly identifiantExemple: string;
  //ms comment : Text: "mysite.com"
  readonly siteExemple: string;
  //ms comment : Text: "name-on-ra"
  readonly raExemple: string;
  //ms comment : Text: "Track uploads are not enabled on this build of the site."
  readonly baseIndisponible: string;
  //ms comment : Text: "Sign in to create your profile and upload a track."
  readonly connexionRequiseProfil: string;
  //ms comment : Text: "My public identity"
  readonly identitePublique: string;
  //ms comment : Text: "Change photo"
  readonly changerLaPhoto: string;
  //ms comment : Text: "JPEG, PNG or WebP, 30 MB max. It is made lighter on upload."
  readonly photoLimite: string;
  //ms comment : Text: "Artist name"
  readonly nomDArtiste: string;
  //ms comment : Text: "The name shown under your tracks"
  readonly nomDArtistePlaceholder: string;
  //ms comment : Text: "About you"
  readonly presentation: string;
  //ms comment : Text: "Save"
  readonly enregistrer: string;
  //ms comment : Text: "Create my profile"
  readonly creerMonProfil: string;
  //ms comment : Text: "A track needs a name to sign it."
  readonly nomRequis: string;
  //ms comment : Text: "Profile saved."
  readonly profilEnregistre: string;
  //ms comment : Text: "Photo saved."
  readonly photoEnregistree: string;
  //ms comment : Text: "Unnamed"
  readonly artisteSansNom: string;
  //ms comment : Text: "Format refused. JPEG, PNG or WebP only."
  readonly formatImageRefuse: string;
  //ms comment : Text that changes with its values, such as "Image is ...: the limit is 2 MB."
  readonly imageTropLourde: (taille: string) => string;
  //ms comment : Text: "Upload a track"
  readonly deposerUneMixtape: string;
  //ms comment : Text that changes with its values, such as "FLAC, WAV, MP3, M4A or OGG, ... max per file, about twelve hours of..."
  readonly limitesDepot: (max: string) => string;
  //ms comment : Text: "Audio file"
  readonly fichierAudio: string;
  //ms comment : Text: "Title"
  readonly titreDeLaMixtape: string;
  //ms comment : Text that changes with its values, such as "Styles, to file it in the atlas (... max)"
  readonly genresDeLaMixtape: (n: number) => string;
  //ms comment : Text: "Choose styles"
  readonly choisirLesStyles: string;
  //ms comment : Text: "Change styles"
  readonly changerLesStyles: string;
  //ms comment : Text: "Close"
  readonly fermerLesStyles: string;
  //ms comment : Text: "Search a style..."
  readonly chercherUnStyle: string;
  //ms comment : Text: "No style matches."
  readonly aucunStyleTrouve: string;
  //ms comment : Text: "Artwork"
  readonly pochette: string;
  //ms comment : Text: "Drag an image, or click"
  readonly deposerUnePochette: string;
  //ms comment : Text: "Any size: it is recompressed here before upload."
  readonly pochetteAide: string;
  //ms comment : Text: "Remove artwork"
  readonly retirerLaPochette: string;
  //ms comment : Text that changes with its values, such as "Artwork ready: ... to ..."
  readonly pochetteCompressee: (avant: string, apres: string) => string;
  //ms comment : Text: "Close image"
  readonly fermerLImage: string;
  //ms comment : Text: "View the poster full size"
  readonly voirLAfficheEnGrand: string;
  //ms comment : Text: "Map"
  readonly carteBouton: string;
  //ms comment : Text: "See the events on a map"
  readonly carteVoirLaCarte: string;
  //ms comment : Text: "Past"
  readonly passeesBouton: string;
  //ms comment : Text: "Past days"
  readonly joursPassesGroupe: string;
  //ms comment : Text: "Yesterday"
  readonly hierMenu: string;
  //ms comment : Text: "See the events of the last two months"
  readonly passeesVoir: string;
  //ms comment : Text: "over the last two months"
  readonly quandPassees: string;
  //ms comment : Text that changes with its values, such as "Map of events in ..."
  readonly carteDesSoireesA: (ville: string) => string;
  //ms comment : Text that changes with its values, such as "..., ... event..."
  readonly carteSalleEtNombre: (salle: string, n: number) => string;
  //ms comment : Text that changes with its values, such as "... events without a known address are not on the map."
  readonly carteSansLieu: (n: number) => string;
  //ms comment : Text: "A pulsing venue has something on tonight."
  readonly carteCeSoirBat: string;
  //ms comment : Text: "Directions"
  readonly carteItineraire: string;
  //ms comment : Text: "Zoom in"
  readonly carteZoomPlus: string;
  //ms comment : Text: "Zoom out"
  readonly carteZoomMoins: string;
  //ms comment : Text: "Ctrl and scroll to zoom the map"
  readonly carteAideMolette: string;
  //ms comment : Text: "Pinch the trackpad, or and scroll, to zoom the map"
  readonly carteAideMac: string;
  //ms comment : Text: "Use two fingers to move the map"
  readonly carteAideDoigts: string;
  //ms comment : Text: "How to get there"
  readonly itineraireModes: string;
  //ms comment : Text that changes with its values, such as "Walk"
  readonly itineraireMode: (mode: 'pied' | 'velo' | 'auto') => string;
  //ms comment : Text: "You are here"
  readonly itineraireVous: string;
  //ms comment : Text: "Your location is only used to draw the route. SONAA does not keep it."
  readonly itineraireConfidentialite: string;
  //ms comment : Text: "Allow your location to see the way from where you are."
  readonly itineraireDemandePosition: string;
  //ms comment : Text: "Without your location, the map only shows the venue. Allow it in your..."
  readonly itinerairePositionRefusee: string;
  //ms comment : Text: "Finding the way..."
  readonly itineraireCalcul: string;
  //ms comment : Text: "The route could not be found. Try again in a moment."
  readonly itineraireEchec: string;
  //ms comment : Text: "This venue is not on the map yet. Try again in a few seconds."
  readonly itineraireSalleIntrouvable: string;
  //ms comment : Text: "Step by step"
  readonly itineraireEtapes: string;
  //ms comment : Text: "Back to the nights"
  readonly itineraireRetour: string;
  //ms comment : Text: "Close directions"
  readonly itineraireFermer: string;
  //ms comment : Text: "Promoted"
  readonly miseBadge: string;
  //ms comment : Text: "Featured"
  readonly miseALAffiche: string;
  //ms comment : Text: "Nights promoted by their organizers."
  readonly miseALAfficheNote: string;
  //ms comment : Text: "Organizing this night? Promote it"
  readonly miseOffre: string;
  //ms comment : Text: "Promote this night"
  readonly miseTitre: string;
  //ms comment : Text that changes with its values, such as "At the top of the ... calendar, in the home banner and on the map..."
  readonly miseExplication: (ville: string, jusqua: string) => string;
  //ms comment : Text that changes with its values, such as "... for ... day..."
  readonly misePrix: (prix: string, jours: number) => string;
  //ms comment : Text: "Your name or your crew's"
  readonly miseNom: string;
  //ms comment : Text: "Your email"
  readonly miseCourriel: string;
  //ms comment : Text: "A note for us (optional)"
  readonly miseMessage: string;
  //ms comment : Text that changes with its values, such as "Pay ..."
  readonly misePayer: (prix: string) => string;
  //ms comment : Text: "Send the request"
  readonly miseEnvoyer: string;
  //ms comment : Text: "One-time payment through Stripe, no subscription. The promotion ends..."
  readonly miseConditionsPaiement: string;
  //ms comment : Text: "We will email you within 24 hours about payment. The promotion starts..."
  readonly miseConditionsDemande: string;
  //ms comment : Text that changes with its values, such as "Request received. We will email you within 24 hours at ...."
  readonly miseRecue: (courriel: string) => string;
  //ms comment : Text: "Sending..."
  readonly miseEnvoi: string;
  //ms comment : Text: "Opening payment..."
  readonly miseVersPaiement: string;
  //ms comment : Text: "The request could not be sent. Try again in a moment."
  readonly miseEchec: string;
  //ms comment : Text: "This night is over: it can no longer be promoted."
  readonly miseTropTard: string;
  //ms comment : Text: "Payment received. Your night is now at the top of the calendar. Thank..."
  readonly misePayee: string;
  //ms comment : Text: "Stripe has not confirmed the payment yet. If you paid, the night will..."
  readonly miseAttente: string;
  //ms comment : Text: "Promotions"
  readonly adminMises: string;
  //ms comment : Text: "Refresh"
  readonly adminRefresh: string;
  //ms comment : Text: "Fetch what is new"
  readonly refreshTitre: string;
  //ms comment : Text: "The button starts a GitHub job: Discogs and Bandcamp releases and..."
  readonly refreshExplication: string;
  //ms comment : Text: "What to refresh"
  readonly refreshQuoi: string;
  //ms comment : Text that changes with its values, such as "Festivals (dates and new ones)"
  readonly refreshPartie: (p: 'labels' | 'artistes' | 'calendrier' | 'festivals' | 'lieux' | 'styles') => string;
  //ms comment : Text stating that refresh uses free public sources only
  readonly refreshGratuit: string;
  //ms comment : Text: "Select all"
  readonly refreshToutCocher: string;
  //ms comment : Text: "Clear all"
  readonly refreshToutDecocher: string;
  //ms comment : Text: "REFRESH"
  readonly refreshBouton: string;
  //ms comment : Text: "Refresh running"
  readonly refreshEnCours: string;
  //ms comment : Text: "Started. The run shows up here in a few seconds and takes 10 to 40..."
  readonly refreshLance: string;
  //ms comment : Text that changes with its values, such as "Could not reach the refresh: ...."
  readonly refreshErreur: (raison: string) => string;
  //ms comment : Text: "To review"
  readonly refreshAValider: string;
  //ms comment : Text: "Merge the PR, then run npm run publier from the Mac."
  readonly refreshPublier: string;
  //ms comment : Text: "Latest runs"
  readonly refreshPasses: string;
  //ms comment : Text that changes with its values, such as "completed"
  readonly refreshStatut: (etat: string, issue: string | null) => string;
  //ms comment : Text: "Log"
  readonly refreshJournal: string;
  //ms comment : Text: "New finds"
  readonly adminNouveautes: string;
  //ms comment : Text: "What the refresh suggests"
  readonly nouveautesTitre: string;
  //ms comment : Text: "Festivals, clubs and spaces, styles found by the search and missing..."
  readonly nouveautesExplication: string;
  //ms comment : Text: "No refresh PR open. Start a refresh from the Refresh tab."
  readonly nouveautesAucunePr: string;
  //ms comment : Text: "PR"
  readonly nouveautesQuellePr: string;
  //ms comment : Text: "This PR has no suggestion."
  readonly nouveautesRien: string;
  //ms comment : Text that changes with its values, such as "...[c]} (...)"
  readonly nouveautesCategorie: (c: 'festival' | 'lieu' | 'style', n: number) => string;
  //ms comment : Text: "Source"
  readonly nouveautesSource: string;
  //ms comment : Text: "Keep"
  readonly nouveautesGarder: string;
  //ms comment : Text: "Drop"
  readonly nouveautesEcarter: string;
  //ms comment : Text: "Save my choices"
  readonly nouveautesEnregistrer: string;
  //ms comment : Text that changes with its values, such as "Saved to the PR: ... suggestion... kept."
  readonly nouveautesEnregistre: (n: number) => string;
  //ms comment : Text: "Thursday reel"
  readonly adminReel: string;
  //ms comment : Text that changes with its values, such as "The reel for Thursday ..."
  readonly reelDuJeudi: (jeudi: string) => string;
  //ms comment : Text that changes with its values, such as "This weekend's nights in ... (...), the week's news, the most played..."
  readonly reelChapeau: (ville: string, dates: string) => string;
  //ms comment : Text that changes with its values, such as "... to ..."
  readonly reelDates: (du: string, au: string) => string;
  //ms comment : Text: "Lineup"
  readonly reelOuverture: string;
  //ms comment : Text: "Nights"
  readonly reelSoirees: string;
  //ms comment : Text: "News"
  readonly reelNews: string;
  //ms comment : Text: "Tracks"
  readonly reelMixtapes: string;
  //ms comment : Text: "Label"
  readonly reelLabel: string;
  //ms comment : Text: "Style:"
  readonly reelStyle: string;
  //ms comment : Text: "Full calendar"
  readonly reelFin: string;
  //ms comment : Text: "Nights, tracks and 257 styles"
  readonly reelFinSous: string;
  //ms comment : Text: "Preparing the reel..."
  readonly reelChargement: string;
  //ms comment : Text: "Nothing this week."
  readonly reelRien: string;
  //ms comment : Text: "The style that plays"
  readonly reelChoixStyle: string;
  //ms comment : Text that changes with its values, such as "... view... on SONAA"
  readonly reelPourquoi: (vues: number, mentions: number) => string;
  //ms comment : Text: "Silent preview"
  readonly reelApercu: string;
  //ms comment : Text: "Stop"
  readonly reelArreter: string;
  //ms comment : Text that changes with its values, such as "Make the reel (... s)"
  readonly reelFabriquer: (secondes: number) => string;
  //ms comment : Text that changes with its values, such as "Making it, ... s left"
  readonly reelFabrication: (secondes: number) => string;
  //ms comment : Text: "Making it is silent: the music goes into the file, not the speakers."
  readonly reelSilence: string;
  //ms comment : Text: "The video could not be made in this browser. Try Chrome."
  readonly reelEchec: string;
  //ms comment : Text: "Grant turns a promotion on without online payment (Interac, trade..."
  readonly adminMisesExplication: string;
  //ms comment : Text: "No request yet."
  readonly adminMisesAucune: string;
  //ms comment : Text that changes with its values, such as "Awaiting payment"
  readonly adminMiseStatut: (statut: string) => string;
  //ms comment : Text: "Grant"
  readonly adminMiseOffrir: string;
  //ms comment : Text: "Remove"
  readonly adminMiseRetirer: string;
  //ms comment : Text: "Check payment"
  readonly adminMiseVerifier: string;
  //ms comment : Text: "Night"
  readonly adminMiseSoiree: string;
  //ms comment : Text: "Organizer"
  readonly adminMiseOrganisateur: string;
  //ms comment : Text: "Price"
  readonly adminMiseMontant: string;
  //ms comment : Text: "Until"
  readonly adminMiseJusqua: string;
  //ms comment : Text: "Requested"
  readonly adminMiseDemandee: string;
  //ms comment : Text: "Status"
  readonly adminMiseEtat: string;
  //ms comment : Text that changes with its values, such as "Remove the promotion of "..."?"
  readonly adminMiseConfirmerRetrait: (titre: string) => string;
  //ms comment : Text that changes with its values, such as "At the roundabout, take exit ......"
  readonly etape: (type: string, sens: string | null, rue: string | null, sortie: number | null) => string;
  //ms comment : Text: "Loading the map..."
  readonly carteChargement: string;
  //ms comment : Text: "Don't miss"
  readonly calALaUne: string;
  //ms comment : Text: "All the other nights"
  readonly calLesAutres: string;
  //ms comment : Text: "Edit"
  readonly modifier: string;
  //ms comment : Text: "Cancel"
  readonly annuler: string;
  //ms comment : Text: "A title is required."
  readonly titreRequis: string;
  //ms comment : Text: "Unsaved changes"
  readonly changementsNonEnregistres: string;
  //ms comment : Text that changes with its values, such as "Remove ..."
  readonly retirerLeStyle: (nom: string) => string;
  //ms comment : Text: "Artists"
  readonly lesArtistes: string;
  /* LA PAGE DES MIXTAPES N'AVAIT PAS DE CHAPEAU, la seule des cinq sections
     dans ce cas. Elle ouvrait sur un titre puis une grille de portraits, sans
     une phrase pour dire ce qu'on ecoute ici ni qui l'a depose. */
  //ms comment : Text: "Originals and mixtapes by members, to be heard from start to finish..."
  readonly ledeMixtapes: string;
  /* ═══ LA COUCHE MARCHANDE ═══ Ouverte le 17 septembre 2026, phase 0 : les
     mots existent, la vente n'existe pas encore. Voir docs/adr/ADR-084. */
  //ms comment : Text: "Tracks"
  readonly lesTracks: string;
  /* ═══ L'ACCUEIL ═══ La banniere en tete du calendrier. Voir HeroAccueil. */
  //ms comment : Text: "Never miss a night"
  readonly heroTitre: string;
  //ms comment : Text: "Every electronic night in your city, gathered daily from Resident..."
  readonly heroPhrase: string;
  //ms comment : Text that changes with its values, such as "... nights tonight"
  readonly heroCeSoir: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Nothing this weekend"
  readonly heroWeekend: (n: number) => string;
  //ms comment : Text: "Change city"
  readonly heroVilleAutre: string;
  //ms comment : Text: "Choose your city"
  readonly heroChoisirVille: string;
  /* L'ACCUEIL, voir src/accueil/Accueil.tsx. */
  //ms comment : Text: "Electronic music nights, styles, labels and news"
  readonly accueilOnglet: string;
  //ms comment : Text that changes with its values, such as "Tonight in ..."
  readonly accueilCeSoirA: (ville: string) => string;
  //ms comment : Text that changes with its values, such as "Explore the ... styles"
  readonly accueilExplorer: (n: number) => string;
  //ms comment : Text: "styles"
  readonly accueilStylesMot: string;
  //ms comment : Text: "labels"
  readonly accueilLabelsMot: string;
  //ms comment : Text: "cities"
  readonly accueilVillesMot: string;
  //ms comment : Text: "Where to tonight?"
  readonly accueilSoireesTitre: string;
  //ms comment : Text that changes with its values, such as "The next nights in ...."
  readonly accueilSoireesSous: (ville: string) => string;
  //ms comment : Text: "Choose your city to see what is on tonight."
  readonly accueilSoireesSansVille: string;
  //ms comment : Text: "The whole calendar"
  readonly accueilToutLeCalendrier: string;
  //ms comment : Text that changes with its values, such as "... styles, ... families"
  readonly accueilStylesTitre: (n: number, familles: number) => string;
  //ms comment : Text: "Their history, their tracks, their labels, and a lesson on producing..."
  readonly accueilStylesSous: string;
  //ms comment : Text: "All styles"
  readonly accueilOuvrirAtlas: string;
  //ms comment : Text: "Fresh releases"
  readonly accueilLabelsTitre: string;
  //ms comment : Text: "The latest releases from the atlas labels, gathered from Discogs."
  readonly accueilLabelsSous: string;
  //ms comment : Text: "Machines, software, studios and the scene, gathered twice a day."
  readonly accueilNewsSous: string;
  //ms comment : Text: "All the news"
  readonly accueilToutesLesNews: string;
  //ms comment : Text: "Mixtapes and originals uploaded by artists, to play here in high..."
  readonly accueilMixtapesSous: string;
  //ms comment : Text: "All tracks"
  readonly accueilToutesLesMixtapes: string;
  //ms comment : Text that changes with its values, such as "Nights in ... cities"
  readonly accueilPorteVilles: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... styles and their history"
  readonly accueilPorteStyles: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... labels and their releases"
  readonly accueilPorteLabels: (n: string) => string;
  //ms comment : Text: "Mixtapes and originals"
  readonly accueilPorteMixtapes: string;
  /** Les deux portes ajoutees le 14 novembre 2026 : tout le menu a l'accueil. */
  //ms comment : Text: "News"
  readonly accueilPorteNewsNom: string;
  //ms comment : Text: "Studio and scene news"
  readonly accueilPorteNews: string;
  //ms comment : Text: "Atlas"
  readonly accueilPorteAtlasNom: string;
  //ms comment : Text that changes with its values, such as "Clubs in ... cities"
  readonly accueilPorteAtlas: (n: number) => string;
  //ms comment : Text: "Tracks"
  readonly accueilMixtapesTitre: string;
  //ms comment : Text that changes with its values, such as "... style..."
  readonly accueilNStyles: (n: number) => string;
  /* L'ANNONCE DE SONAA STUDIO, voir src/accueil/AnnonceStudio.tsx. */
  //ms comment : Text: "52 instruments and effects"
  readonly studioPorte: string;
  //ms comment : Text: "Tell me when it's out"
  readonly studioPrevenir: string;
  //ms comment : Text: "Sonaa Studio, tell me when it's out"
  readonly studioPrevenirSujet: string;
  //ms comment : Text: "Download for Mac"
  readonly studioTelecharger: { readonly mac: string; readonly windows: string };
  //ms comment : Text: "A free SONAA account is all you need to download Sonaa Studio. The..."
  readonly studioCompte: string;
  //ms comment : Text that changes with its values, such as "Version ..., free. The first time it opens, Sonaa Studio connects to..."
  readonly studioVersion: (version: string) => string;
  //ms comment : Text: "Open the downloaded file, then start Sonaa Studio: it connects to..."
  readonly studioApres: string;
  //ms comment : Text: "Windows may say the publisher is unknown: click "More info", then..."
  readonly studioWindows: string;
  //ms comment : Text: "Learn more"
  readonly studioSavoir: string;
  //ms comment : Name and text of each picture of the app
  readonly studioEcrans: Record<
    'live' | 'track' | 'clips',
    { readonly nom: string; readonly detail: string; readonly image: string }
  >;
  //ms comment : Text: "The nights coming up"
  readonly heroAffiches: string;
  //ms comment : Text: "Tracks by SONAA artists, bought straight from the people who made..."
  readonly tracksChapeau: string;
  //ms comment : Text: "Coming soon"
  readonly tracksBientot: string;
  /* LA PAGE QUE RENDENT #/tracks ET #/panier TANT QUE RIEN NE SE VEND.
     Voir src/config.ts et src/marchand/MarchandFerme.tsx. */
  //ms comment : Text: "There is nothing to buy on SONAA yet. This address will stay the same..."
  readonly marchandFermeTexte: string;
  //ms comment : Text: "What is coming"
  readonly marchandFermeQuoi: string;
  //ms comment : Text: "See the nights"
  readonly marchandFermeRetour: string;
  //ms comment : Text: "Sales open soon. Artists will upload their tracks, set their own..."
  readonly tracksBientotTexte: string;
  //ms comment : Text: "Cart"
  readonly lePanier: string;
  //ms comment : Text: "Your cart is empty."
  readonly panierVide: string;
  //ms comment : Text: "Nothing is for sale on SONAA yet. Sales open soon."
  readonly panierVideAide: string;
  //ms comment : Text: "Open the cart"
  readonly panierOuvrir: string;
  //ms comment : Text: "Close the cart"
  readonly panierFermer: string;
  //ms comment : Text: "Subtotal"
  readonly panierSousTotal: string;
  //ms comment : Text that changes with its values, such as "... items"
  readonly panierNArticles: (n: number) => string;
  //ms comment : Text: "More"
  readonly plusDeLiens: string;
  //ms comment : Text: "Close the menu"
  readonly fermerLeMenu: string;
  /* Les trois pages legales. Leur structure existe, leur texte est chez
     l'avocat : chaque section porte son titre et la mention d'attente. */
  //ms comment : Text: "Terms of use"
  readonly conditionsTitre: string;
  //ms comment : Text: "What the service is"
  readonly conditionsObjet: string;
  //ms comment : Text: "Your account"
  readonly conditionsCompte: string;
  //ms comment : Text: "What you upload"
  readonly conditionsContenus: string;
  //ms comment : Text: "Sales"
  readonly conditionsVente: string;
  //ms comment : Text: "Liability"
  readonly conditionsResponsabilite: string;
  //ms comment : Text: "Governing law"
  readonly conditionsDroit: string;
  //ms comment : Text: "Privacy policy"
  readonly confidentialiteTitre: string;
  //ms comment : Text: "What is collected"
  readonly confidentialiteCollecte: string;
  //ms comment : Text: "If you choose a city in your profile or in the calendar list, SONAA's..."
  readonly confidentialiteCollecteCorps: string;
  //ms comment : Text: "What it is used for"
  readonly confidentialiteUsage: string;
  //ms comment : Text: "How long it is kept"
  readonly confidentialiteConservation: string;
  //ms comment : Text: "Your rights"
  readonly confidentialiteDroits: string;
  //ms comment : Text: "Contact us"
  readonly confidentialiteContact: string;
  //ms comment : Text: "Legal notice"
  readonly mentionsTitre: string;
  //ms comment : Text: "Publisher"
  readonly mentionsEditeur: string;
  //ms comment : Text: "Hosting"
  readonly mentionsHebergement: string;
  //ms comment : Text: "Contact"
  readonly mentionsContact: string;
  //ms comment : Text: "Intellectual property"
  readonly mentionsPropriete: string;
  /** Les liens d'affiliation et la phrase qu'Amazon exige aussi sur le site. */
  //ms comment : Text: "Affiliate links"
  readonly mentionsAffiliation: string;
  //ms comment : Text: "The "See at" links in the courses and brand pages lead to partner..."
  readonly mentionsAffiliationCorps: string;
  //ms comment : Text: "Cartography"
  readonly mentionsCartographie: string;
  //ms comment : Text: "Interactive maps on SONAA are rendered with MapLibre GL using vector..."
  readonly mentionsCartographieCorps: string;
  //ms comment : Text: "Legal text being drafted, to come from the lawyer."
  readonly juridiqueEnRedaction: string;
  //ms comment : Text: "Index of all 257 genres"
  readonly piedIndex: string;
  //ms comment : Text: "Public proposals"
  readonly piedPropositions: string;
  //ms comment : Text: "GitHub"
  readonly piedCode: string;
  /** « 2 en ligne » : le nombre seul, la ville vient a cote. */
  //ms comment : Text that changes with its values, such as "... online"
  readonly piedEnLigne: (n: number) => string;
  /** LES TITRES COURTS DU LEGAL, pour le pied seulement : les pages gardent
      leur titre complet, et le menu « Plus » du telephone aussi. */
  //ms comment : Text: "Terms"
  readonly conditionsCourt: string;
  //ms comment : Text: "Privacy"
  readonly confidentialiteCourt: string;
  //ms comment : Text: "Legal"
  readonly mentionsCourt: string;
  //ms comment : Text: "Add an event"
  readonly piedAjouterEvenement: string;
  //ms comment : Text: "Upload a track"
  readonly piedDeposerMixtape: string;
  //ms comment : Text that changes with its values, such as "... used of ...."
  readonly stockageUtilise: (u: string, max: string) => string;
  //ms comment : Text that changes with its values, such as "... uploaded, no limit on this account."
  readonly stockageSansLimite: (u: string) => string;
  //ms comment : Text that changes with its values, such as "See all ... artists"
  readonly voirTousLesArtistes: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... tracks"
  readonly nMixtapes: (n: number) => string;
  //ms comment : Text: "Nobody has published a track yet."
  readonly aucunArtiste: string;
  //ms comment : Text: "Tracks uploaded in this style"
  readonly mixtapesDeLaCommunaute: string;
  //ms comment : Text: "See all their tracks"
  readonly voirLArtiste: string;
  //ms comment : Text: "This artist has no public track."
  readonly artisteIntrouvable: string;
  //ms comment : Text: "Back to artists"
  readonly retourAuxArtistes: string;
  /* « ATLAS » DEPUIS LE 11 OCTOBRE 2026, et non plus « Styles ». Mika :
     « faudrait renommer Style en Atlas finalement, c'est mieux ». Le nom
     seul change : les adresses /styles/ restent, elles sont indexees. */
  //ms comment : Text: "Styles"
  readonly lesStyles: string;
  //ms comment : Text: "Calendar"
  readonly leCalendrier: string;
  //ms comment : Text: "Game"
  readonly leJeu: string;
  //ms comment : Text: "Description, if you like"
  readonly descriptionFacultative: string;
  //ms comment : Text: "Upload"
  readonly deposer: string;
  //ms comment : Text: "Reading the waveform..."
  readonly etapeOnde: string;
  //ms comment : Text: "Uploading..."
  readonly etapeEnvoi: string;
  //ms comment : Text that changes with its values, such as "Uploading... ...%"
  readonly etapeEnvoiPourcent: (n: number) => string;
  //ms comment : Text: "Saving..."
  readonly etapeLigne: string;
  //ms comment : Text: "Format refused. MP3, M4A, AAC, OGG or WAV only."
  readonly formatAudioRefuse: string;
  //ms comment : Text that changes with its values, such as "File is ...: the limit is .... Re-encode at 128 kbps, or split the..."
  readonly audioTropLourd: (taille: string, max: string) => string;
  //ms comment : Text: "It is live in Tracks."
  readonly mixtapeDeposee: string;
  //ms comment : Text that changes with its values, such as "... tracks uploaded"
  readonly mesMixtapes: (n: number) => string;
  //ms comment : Text: "Nothing uploaded yet."
  readonly aucuneMixtapeDeposee: string;
  //ms comment : Text: "No published mixtapes yet."
  readonly aucuneMixtapePubliee: string;
  //ms comment : Text: "Unknown length"
  readonly dureeInconnue: string;
  //ms comment : Text: "Public"
  readonly publie: string;
  //ms comment : Text: "Private"
  readonly brouillon: string;
  //ms comment : Text that changes with its values, such as "... plays"
  readonly nEcoutes: (n: number) => string;
  //ms comment : Text: "Make public"
  readonly publier: string;
  //ms comment : Text: "Make private"
  readonly depublier: string;
  //ms comment : Text: "Delete"
  readonly supprimer: string;
  //ms comment : Text that changes with its values, such as "Delete "..." and its file, permanently?"
  readonly confirmerSuppression: (titre: string) => string;
  //ms comment : Text: "This track does not exist, or is no longer public."
  readonly mixtapeIntrouvable: string;
  //ms comment : Text: "Back to Tracks"
  readonly retourAuxMixtapes: string;
  //ms comment : Text: "The file could not be played."
  readonly mixtapeIllisible: string;
  //ms comment : Text: "Seek in the track"
  readonly avancerDansLaMixtape: string;
  /** Unite de taille de fichier. « Mo » en francais, « MB » en anglais : le
      chiffre etait bon mais l'unite restait francaise dans l'interface
      anglaise, ce qui se lit comme une faute de frappe. */
  //ms comment : Text: "MB"
  readonly uniteMo: string;
  //ms comment : Text: "GB"
  readonly uniteGo: string;
  //ms comment : Text: "Drop or click"
  readonly deposerOuCliquer: string;
  //ms comment : Text: "Drag your track here, or click"
  readonly deposerLeFichier: string;
  //ms comment : Text: "FLAC or WAV lossless, or MP3, M4A, OGG"
  readonly formatsAcceptes: string;
  //ms comment : Text: "lossless"
  readonly sansPerte: string;
  //ms comment : Text: "AIFF and ALAC play in neither Chrome nor Firefox: the track would be..."
  readonly aiffRefuse: string;
  //ms comment : Text that changes with its values, such as "it is the free storage total that fills up: export to FLAC, lossless..."
  readonly sansPerteTropLourd: (
    taille: string,
    max: string,
    minutesWav: number,
    minutesFlac: number
  ) => string;
  //ms comment : Text: "Atlas - Clubs, Venues & Festivals"
  readonly lesClubsEtFestivals: string;
  //ms comment : Text: "Atlas"
  readonly clubsMenu: string;
  //ms comment : Text: "Atlas of clubs, venues and festivals"
  readonly clubsEtFestivalsTitre: string;
  //ms comment : Text that changes with its values, such as "... essential electronic music clubs and concert venues across..."
  readonly clubsEtFestivalsChapeau: (nClubs: number, nVilles: number, nFestivals: number, nPays: number) => string;
  //ms comment : Text: "All"
  readonly clubsTout: string;
  //ms comment : Text that changes with its values, such as "Clubs & music bars (...)"
  readonly clubsSeulement: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Festivals (...)"
  readonly festivalsSeulement: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Concert halls (...)"
  readonly sallesSeulement: (n: number) => string;
  //ms comment : Text: "Interactive world map - Clubs, music bars & festivals"
  readonly clubsCarteMondiale: string;
  //ms comment : Text: "World"
  readonly clubsCarteVueMonde: string;
  //ms comment : Text: "N. America & Europe"
  readonly clubsZoneAtlantique: string;
  //ms comment : Text: "North America"
  readonly clubsZoneAmerique: string;
  //ms comment : Text: "Europe"
  readonly clubsZoneEurope: string;
  //ms comment : Text: "All countries"
  readonly clubsTousLesPays: string;
  //ms comment : Text: "All cities"
  readonly clubsToutesLesVilles: string;
  //ms comment : Text: "Search a club, music bar, festival, venue, city..."
  readonly clubsChercherLieu: string;
  //ms comment : Text: "Best clubs and music bars by city"
  readonly clubsSectionTitre: string;
  //ms comment : Text that changes with its values, such as "Curated electronic music clubs, afterhours and music bars across..."
  readonly clubsSectionSousTitre: (nVilles: number) => string;
  //ms comment : Text: "Best festivals by country (1,000+ capacity)"
  readonly festivalsSectionTitre: string;
  //ms comment : Text that changes with its values, such as "Major electronic music festivals with a capacity of 1,000+ attendees..."
  readonly festivalsSectionSousTitre: (nPays: number) => string;
  //ms comment : Text: "Concert halls by city"
  readonly sallesSectionTitre: string;
  //ms comment : Text: "Concert and performance halls that also host electronic nights, with..."
  readonly sallesSectionSousTitre: string;
  //ms comment : Text: "Club - Music bar"
  readonly lieuTypeClub: string;
  //ms comment : Text: "Concert hall"
  readonly lieuTypeSalle: string;
  //ms comment : Text: "Festival"
  readonly lieuTypeFestival: string;
  //ms comment : Text that changes with its values, such as "... capacity"
  readonly lieuCapacite: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Since ..."
  readonly lieuDepuis: (annee: number) => string;
  /** Dates de la prochaine edition annoncee, jours ISO AAAA-MM-JJ. */
  //ms comment : Text that changes with its values, such as "Next edition: ..."
  readonly lieuProchaineEdition: (debut: string, fin: string) => string;
  //ms comment : Text: "Official website"
  readonly lieuSiteOfficiel: string;
  /** Salle trouvee sur les cartes (fiche legere) : sa phrase et son lien. */
  //ms comment : Text that changes with its values, such as "Nightclub or venue spotted on the maps...` : ''}. Listing in..."
  readonly lieuDecouvertDesc: (adresse: string | null) => string;
  //ms comment : Text: "Spotted on the maps"
  readonly lieuDecouvertBadge: string;
  //ms comment : Text: "View on Google Maps"
  readonly lieuVoirGoogleMaps: string;
  //ms comment : Text: "View on OpenStreetMap"
  readonly lieuVoirOpenStreetMap: string;
  /** Le compte Instagram du lieu, a cote de son site. */
  //ms comment : Text: "Instagram"
  readonly lieuInstagram: string;
  //ms comment : Text that changes with its values, such as "Nights in ..."
  readonly lieuVoirCalendrierVille: (ville: string) => string;
  //ms comment : Text: "Show on map"
  readonly lieuCentrerCarte: string;
  /** La carte en plein ecran au telephone, et le retour. */
  //ms comment : Text: "Full screen"
  readonly lieuAgrandirCarte: string;
  //ms comment : Text: "Close map"
  readonly lieuReduireCarte: string;
  //ms comment : Text: "No club, music bar, venue or festival matches these filters."
  readonly lieuAucunResultat: string;
  //ms comment : Text: "Reset filters"
  readonly lieuReinitialiserFiltres: string;
  //ms comment : Text that changes with its values, such as "... club... & music bar..."
  readonly lieuNClubs: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... club... & bar..."
  readonly lieuNClubsSeuls: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... concert hall..."
  readonly lieuNSallesSeules: (n: number) => string;
  //ms comment : Text that changes with its values, such as "Rental venues & concert halls (...)"
  readonly lieuSallesSecondairesTitre: (n: number) => string;
  //ms comment : Text: "Halls"
  readonly lieuSallesSecondairesBadge: string;
  //ms comment : Text: "Under 500 capacity"
  readonly lieuSalleTaillePetite: string;
  //ms comment : Text: "500 to 1,999 capacity"
  readonly lieuSalleTailleMoyenne: string;
  //ms comment : Text: "2,000+ capacity"
  readonly lieuSalleTailleGrande: string;
  /* Espaces a louer pour des soirees electroniques (28 novembre 2026). */
  //ms comment : Text that changes with its values, such as "Venues for hire (...)"
  readonly espacesSeulement: (n: number) => string;
  //ms comment : Text: "Venues for hire for parties, by city"
  readonly espacesSectionTitre: string;
  //ms comment : Text: "Lofts, warehouses, galleries and art centres rented for a night..."
  readonly espacesSectionSousTitre: string;
  //ms comment : Text: "For hire"
  readonly espacesBadge: string;
  //ms comment : Text: "Venue for hire"
  readonly lieuTypeEspace: string;
  //ms comment : Text that changes with its values, such as "... venue... for hire"
  readonly lieuNEspaces: (n: number) => string;
  //ms comment : Text: "Capacity not published"
  readonly lieuCapaciteNonPubliee: string;
  //ms comment : Text: "Verified source"
  readonly lieuSourceVerifiee: string;
  //ms comment : Name of each kind of space for rent
  readonly lieuGenresEspace: Readonly<Record<string, string>>;
  //ms comment : Text: "Upcoming nights"
  readonly lieuProchainesSoirees: string;
  //ms comment : Text that changes with its values, such as "... upcoming night..."
  readonly lieuNSoireesAVenir: (n: number) => string;
  //ms comment : Text: "Loading upcoming nights..."
  readonly lieuChargementSoirees: string;
  //ms comment : Text: "No upcoming night listed at this venue right now."
  readonly lieuAucuneSoireeAnnoncee: string;
  //ms comment : Text that changes with its values, such as "See all ... nights in calendar"
  readonly lieuVoirToutesSoireesLieu: (n: number) => string;
  //ms comment : Text that changes with its values, such as "... festival..."
  readonly lieuNFestivals: (n: number) => string;
  //ms comment : Text: "Search this area"
  readonly lieuChercherDansZone: string;
  //ms comment : Text: "Visible area - Show all"
  readonly lieuZoneVisibleActive: string;
  //ms comment : Text: "Ranked by attendance"
  readonly lieuClassementFrequentation: string;
  //ms comment : Text that changes with its values, such as "Show ... more ranked venues (#... to #...)"
  readonly lieuVoirToutClassement: (nAutres: number, debut: number, fin: number) => string;
  //ms comment : Text: "Collapse to top 5"
  readonly lieuReduireTop5: string;
  //ms comment : Text: "Open menu"
  readonly menuHamburgerOuvrir: string;
  //ms comment : Text: "Close menu"
  readonly menuHamburgerFermer: string;
  //ms comment : Accessibility label for the language mismatch notice bar
  readonly avisLangueRegion: string;
  //ms comment : Short sentence telling the visitor the page is in the other language
  readonly avisLangueTexte: string;
  //ms comment : Link text leading to the twin URL in the visitor's browser language
  readonly avisLangueLien: string;
  //ms comment : Label for the dismiss button of the language notice bar
  readonly avisLangueFermer: string;
  //ms comment : Accessibility label for the contextual Sonaa Studio strip
  readonly bandeStudioRegion: string;
  //ms comment : Primary desktop CTA when downloads are not open yet
  readonly bandeStudioDecouvrir: string;
  //ms comment : Primary desktop CTA once beta downloads are open
  readonly bandeStudioEssayer: string;
  //ms comment : Primary phone CTA opening the existing email-link dialog
  readonly bandeStudioMobileBouton: string;
  //ms comment : Secondary label page CTA leading to demo submission
  readonly bandeStudioEnvoyerDemo: string;
  //ms comment : Contextual strip heading on style, family and index pages
  readonly bandeStudioStyleTitre: (nom?: string) => string;
  //ms comment : Supporting sentence on style pages
  readonly bandeStudioStyleTexte: string;
  //ms comment : Contextual strip heading on event, club and festival pages
  readonly bandeStudioSoireesTitre: string;
  //ms comment : Supporting sentence on calendar and city pages
  readonly bandeStudioCalendrierTexte: string;
  //ms comment : Supporting sentence on dedicated club pages
  readonly bandeStudioClubTexte: string;
  //ms comment : Supporting sentence on dedicated festival pages
  readonly bandeStudioFestivalTexte: string;
  //ms comment : Contextual strip heading on brand and gear pages
  readonly bandeStudioMachineTitre: string;
  //ms comment : Supporting sentence on brand and gear pages
  readonly bandeStudioMachineTexte: (nom?: string) => string;
  //ms comment : Contextual strip heading on label pages
  readonly bandeStudioLabelTitre: string;
  //ms comment : Supporting sentence on label pages
  readonly bandeStudioLabelTexte: (nom?: string) => string;
  //ms comment : Contextual strip heading on the News feed
  readonly bandeStudioNewsTitre: string;
  //ms comment : Supporting sentence on the News feed
  readonly bandeStudioNewsTexte: string;
  //ms comment : Heading for styles list on a dedicated venue or festival page
  readonly ficheLieuStylesTitre: string;
  //ms comment : Heading for the next edition block on a festival page
  readonly ficheLieuProchaineEditionTitre: string;
  //ms comment : Link text pointing to the announcement source of a festival edition
  readonly ficheLieuSourceAnnonce: string;
  //ms comment : Heading for neighboring clubs in the same city
  readonly ficheLieuAutresClubs: (ville: string) => string;
  //ms comment : Heading for festivals hosted in the same city
  readonly ficheLieuFestivalsVille: (ville: string) => string;
  //ms comment : Heading for other festivals in the same country
  readonly ficheLieuAutresFestivals: (pays: string) => string;
  //ms comment : Heading for clubs in the festival host city
  readonly ficheLieuClubsVille: (ville: string) => string;
  //ms comment : Link back to all clubs in a city
  readonly ficheLieuTousClubsVille: (ville: string) => string;
  //ms comment : Link back to the festivals index
  readonly ficheLieuTousFestivals: string;
  //ms comment : Link back to the full interactive Atlas
  readonly ficheLieuAtlasComplet: string;
  //ms comment : Link to open a venue or festival dedicated page from the Atlas
  readonly ficheLieuVoirFiche: string;
  //ms comment : Breadcrumb label for the clubs index
  readonly ficheLieuFilClubs: string;
  //ms comment : Breadcrumb label for the festivals index
  readonly ficheLieuFilFestivals: string;
  //ms comment : Heading shown when a festival dated edition has already passed
  readonly ficheLieuEditionTermineeTitre: string;
  //ms comment : Sentence shown when a festival dated edition has ended
  readonly ficheLieuEditionTermineeTexte: (nom: string, annee: string) => string;
  //ms comment : Sentence describing the next dated festival edition
  readonly ficheLieuProchaineEditionTexte: (nom: string, annee: string, debut: string, fin: string, ville: string) => string;
  //ms comment : Phrase indicating the usual month of an annual festival
  readonly ficheLieuChaqueAnnee: (mois: string) => string;
  //ms comment : Heading for upcoming events at a named venue
  readonly ficheLieuProchainesSoireesAu: (nom: string) => string;
  //ms comment : Dynamic H1 for a city clubs page
  readonly clubsVilleTitre: (ville: string) => string;
  //ms comment : Dynamic document title for a city clubs page
  readonly clubsVilleTitreSeo: (ville: string, n: number) => string;
  //ms comment : Dynamic H1 for the festivals index view
  readonly festivalsIndexTitre: string;
  //ms comment : Dynamic H1 for a city events calendar page
  readonly soireesVilleH1: (ville: string) => string;
  //ms comment : Dynamic H1 for a city and style family events page
  readonly soireesFamilleH1: (famille: string, ville: string) => string;
  //ms comment : Dynamic document title for a city events page
  readonly soireesVilleTitreSeo: (ville: string) => string;
  //ms comment : Dynamic document title for a city and style family events page
  readonly soireesFamilleTitreSeo: (famille: string, ville: string) => string;
  //ms comment : One-sentence city calendar summary with event count, furthest date, and harvest date
  readonly resumeVilleSoirees: (ville: string, n: number, jusquAu: string, releveLe: string) => string;
  //ms comment : One-sentence city and style-family calendar summary with event count, furthest date, and harvest date
  readonly resumeFamilleSoirees: (famille: string, ville: string, n: number, jusquAu: string, releveLe: string) => string;
  //ms comment : Formatted festival capacity label
  readonly lieuCapacitePersonnes: (n: number) => string;
  //ms comment : Document title for a club or concert venue dedicated page
  readonly ficheLieuTitreClub: (nom: string, nature: string, ville: string) => string;
  //ms comment : Document title for a festival page without announced upcoming dates
  readonly ficheLieuTitreFestival: (nom: string, ville: string) => string;
  //ms comment : Document title for a festival page with announced upcoming dates
  readonly ficheLieuTitreFestivalDate: (nom: string, annee: string, ville: string) => string;
  //ms comment : Lowercase nature label for a club
  readonly ficheLieuNatureClub: string;
  //ms comment : Lowercase nature label for a concert venue
  readonly ficheLieuNatureSalle: string;
  //ms comment : Link text to the clubs atlas root
  readonly ficheLieuTousLesClubs: string;
  //ms comment : SEO document title for the styles index page
  readonly stylesIndexTitreSeo: string;
  //ms comment : SEO document title for a style family page
  readonly stylesFamilleTitreSeo: (famille: string, nb: number) => string;
  //ms comment : H1 heading for the styles index page
  readonly stylesIndexH1: string;
  //ms comment : Heading for the full 257-genre comparison table
  readonly stylesTableauTitre: string;
  //ms comment : Placeholder for the genre table filter input
  readonly stylesTableauFiltre: string;
  //ms comment : Table column label for genre name
  readonly stylesColGenre: string;
  //ms comment : Table column label for family name
  readonly stylesColFamille: string;
  //ms comment : Table column label for emergence year
  readonly stylesColAnnee: string;
  //ms comment : Table column label for BPM range
  readonly stylesColBpm: string;
  //ms comment : Table column label for short origin
  readonly stylesColOrigine: string;
  //ms comment : Heading for the readable text drum pattern block
  readonly motifBatterieTitre: string;
  //ms comment : Button text to play a style drum pattern
  readonly motifEcouter: string;
  //ms comment : Button text to stop a style drum pattern
  readonly motifArreter: string;
  //ms comment : Heading for festivals featuring the current style
  readonly styleFestivalsTitre: string;
  //ms comment : Link text pointing from a style page to upcoming events
  readonly styleSoireesLien: string;
  //ms comment : Label for festivals whose next edition date is not yet announced
  readonly dateAVenir: string;
  //ms comment : Heading for 2027 festivals grouped by country
  readonly festivals2027ParPays: string;
  //ms comment : Heading for 2027 festivals grouped by month
  readonly festivals2027ParMois: string;
  //ms comment : SEO title for a 2027 country festivals page
  readonly festivals2027TitrePays: (pays: string, n: number) => string;
  //ms comment : SEO title for a 2027 month festivals page
  readonly festivals2027TitreMois: (mois: string, n: number) => string;
  //ms comment : H1 for a 2027 country festivals page
  readonly festivals2027H1Pays: (pays: string) => string;
  //ms comment : H1 for a 2027 month festivals page
  readonly festivals2027H1Mois: (mois: string) => string;
  //ms comment : Section heading for verified 2027 festival dates
  readonly festivals2027DatesVerifiees: string;
  //ms comment : Section heading for festivals awaiting 2027 date announcements
  readonly festivals2027AutresPays: string;
  //ms comment : SEO title for the festivals index page
  readonly festivalsIndexTitreSeo: (n: number) => string;
  //ms comment : Text: "Account & tools"
  readonly menuSectionEspace: string;
  //ms comment : Text: "Legal information"
  readonly menuSectionLegal: string;
  /* Les encarts et la page « Annoncez sur SONAA » (ADR-128). */
  //ms comment : Text that changes with its values, such as "Ad - ..."
  readonly encartMention: (annonceur: string) => string;
  //ms comment : Text: "Ad space available"
  readonly encartLibreMention: string;
  //ms comment : Text: "Your shop, label or party here, in front of the people who produce..."
  readonly encartLibreTexte: string;
  //ms comment : Text: "Advertise on SONAA"
  readonly encartLibreLien: string;
  //ms comment : Partner pick label with shop name
  readonly encartAffilieMention: (boutique: string) => string;
  //ms comment : Short affiliate disclosure sentence for fallback ads
  readonly encartAffilieAvis: string;
  //ms comment : Inline link label to rent the ad slot directly
  readonly encartAnnoncerIci: string;
  //ms comment : Headings for affiliate ads without a dynamic subject
  readonly encartAffilieTitre: Record<'accueil-promos' | 'cours-promos' | 'calendrier-sorties', string>;
  //ms comment : Headings for affiliate ads mentioning a specific tool or brand
  readonly encartAffilieTitreSujet: Record<'cours-outil' | 'marque-plugin' | 'marque-machine', (sujet: string) => string>;
  //ms comment : Short supporting copy for each affiliate ad kind
  readonly encartAffilieTexte: Record<
    'accueil-promos' | 'cours-outil' | 'cours-promos' | 'marque-plugin' | 'marque-machine' | 'calendrier-sorties',
    string
  >;
  //ms comment : Primary CTA button label for an affiliate shop
  readonly encartAffilieBouton: (boutique: string) => string;
  //ms comment : Secondary link labels pointing to each affiliate shop
  readonly encartAffilieSecondaire: Record<'reverb' | 'amazon' | 'pluginboutique', string>;
  //ms comment : Secondary link label for DJ headphones on Reverb
  readonly encartAffilieSecondaireDj: string;
  //ms comment : Texts of the tickets
  readonly bil: DictBillets;
  //ms comment : Text: "Advertise on SONAA"
  readonly annoncerTitre: string;
  //ms comment : Text: "A monthly ad placed where the page already talks about what you sell..."
  readonly annoncerLede: string;
  //ms comment : Text: "Who reads SONAA"
  readonly annoncerPublicTitre: string;
  //ms comment : Text: "Producers, DJs and people who go out. They come to learn how to..."
  readonly annoncerPublicCorps: string;
  //ms comment : Text: "The last 30 days"
  readonly annoncerChiffresTitre: string;
  //ms comment : Text: "visitors"
  readonly annoncerVisiteurs: string;
  //ms comment : Text: "page views"
  readonly annoncerVues: string;
  //ms comment : Text: "in Canada"
  readonly annoncerCanada: string;
  //ms comment : Text: "on phones"
  readonly annoncerMobile: string;
  //ms comment : Text: "Measured by SONAA itself, without cookies. A visitor counts once per..."
  readonly annoncerChiffresNote: string;
  //ms comment : Text: "Placements"
  readonly annoncerEmplacementsTitre: string;
  //ms comment : Name of each place for an advertisement
  readonly annoncerEmplacementNom: Record<'accueil' | 'cours' | 'marque' | 'calendrier', string>;
  //ms comment : Text about each place for an advertisement
  readonly annoncerEmplacementCorps: Record<'accueil' | 'cours' | 'marque' | 'calendrier', string>;
  //ms comment : Text: "Format"
  readonly annoncerFormatTitre: string;
  //ms comment : Text: "One 1200 x 400 px image (JPG, PNG or WebP, under 300 KB), a link, and..."
  readonly annoncerFormatCorps: string;
  //ms comment : Text: "No tracking"
  readonly annoncerPisteTitre: string;
  //ms comment : Text: "Targeting comes from the page, never from the visitor. No cookies, no..."
  readonly annoncerPisteCorps: string;
  //ms comment : Text: "Reporting"
  readonly annoncerRapportTitre: string;
  //ms comment : Text: "Every month, your ad's impressions and clicks, per placement. Your..."
  readonly annoncerRapportCorps: string;
  //ms comment : Text: "Pricing"
  readonly annoncerTarifTitre: string;
  //ms comment : Text: "A flat monthly rate per placement, with no commitment beyond the..."
  readonly annoncerTarifCorps: string;
  //ms comment : Text: "Write to us"
  readonly annoncerFormTitre: string;
  //ms comment : Text: "Your name"
  readonly annoncerNom: string;
  //ms comment : Text: "Company"
  readonly annoncerEntreprise: string;
  //ms comment : Text: "Email"
  readonly annoncerCourriel: string;
  //ms comment : Text: "Your message: placements, period, what you want to promote"
  readonly annoncerMessage: string;
  //ms comment : Text: "Send"
  readonly annoncerEnvoyer: string;
  //ms comment : Text: "Sending..."
  readonly annoncerEnvoi: string;
  //ms comment : Text: "Thank you, your message arrived. We will reply by email."
  readonly annoncerEnvoye: string;
  //ms comment : Text: "Sending failed. Try again in a moment."
  readonly annoncerErreur: string;
  //ms comment : Text: "Ads"
  readonly adminAnnonces: string;
  //ms comment : Text: "Ads, last 30 days"
  readonly adminEncartsTitre: string;
  //ms comment : Text: "No impressions measured yet."
  readonly adminEncartsVide: string;
  //ms comment : List of texts, the first one is "Ad"
  readonly adminEncartsColonnes: readonly [string, string, string, string, string];
  //ms comment : Text that changes with its values, such as "Advertiser requests (...)"
  readonly adminDemandesTitre: (n: number) => string;
  //ms comment : Text: "No requests yet."
  readonly adminDemandesVide: string;
  //ms comment : Text: "Search"
  readonly menuRechercher: string;
}

/* Une plage de jours en toutes lettres : « 5 au 8 mars 2027 », « March 5 to 8, 2027 ».
   Les jours sont des chaines ISO AAAA-MM-JJ, lues a midi UTC pour ne pas
   glisser d'un jour selon le fuseau. */
//ms comment : Writes the days of a festival
function plageDeJours(debut: string, fin: string, locale: 'fr-CA' | 'en-CA'): string {
  //ms comment : Turns a day into a date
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

//ms comment : The French texts
const FR: Dictionnaire = {
  demos: DEMOS_FR,
  studioPage: STUDIO_PAGE_FR,
  studioSeo: STUDIO_SEO_FR,
  contact: CONTACT_FR,
  premierMorceau: PREMIER_MORCEAU_FR,
  rtfm: RTFM_FR,
  parcourir: 'Parcourir',
  revenir: 'Revenir',
  chercherUnGenre: 'Chercher un genre',
  fermerRecherche: 'Fermer la recherche',
  nomDunGenre: "Nom d'un genre",
  aucunGenreDeCeNom: 'Aucun genre de ce nom.',
  retourAtlas: "SONAA, revenir à l'accueil",
  decennie: (d) => `Années ${d}`,
  stylesChapeau: (m) => `Leur histoire, leurs morceaux, leurs labels, et un cours pour produire chacun. ${m} morceaux à écouter.`,
  genresAppuyez: (n) => `${n} genres. Appuie pour ouvrir.`,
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
  appuyezEncoreCourt: 'Appuie encore pour le son',
  appuyezEncore: 'Appuie encore pour lancer le son.',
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
  rienDAnnonce: (quand, ville, style) => `Rien d’annoncé ${quand} à ${ville}${style ? ` en ${style}` : ''}. Regarde les jours suivants, ou change de style.`,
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
  pasModerateur: "Ton compte n’est pas modérateur. La file ci-dessous est de toute façon publique : elle est visible sur",
  propositionsEnAttenteTete: "Les propositions en attente, la plus soutenue en tête.",
  corpusParCommit: " : le corpus se modifie par commit, avec ses sources. Marque « reportée dans le corpus » une fois le travail réellement fait.",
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
  installerIosAvant: "Pour garder SONAA sur ton écran d’accueil : touche",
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
    "Le choix reste sur cette machine ; pour le garder d’un appareil à l’autre, mets-le dans",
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
  ledeCalendrier: "Ce qui se joue dans ta ville, dans les styles que tu suis. Les soirées viennent de Resident Advisor, de Ticketmaster, de Shotgun, d’Eventbrite, de Lepointdevente et de saisies à la main ; chaque titre renvoie à sa source, et la pastille dit laquelle.",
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
  choisissezVille: "Choisis une ville.",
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
  votreProfil: "ton profil",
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
  surQuoiVousAppuyez: "Sur quoi tu t’appuies ? Une pochette, une interview, une date de sortie, une écoute.",
  lesPropositionsEnAttente: "les propositions en attente",
  ceQuiDoitChanger: "Ce qui doit changer",
  ceQuiDevraitEtreEcrit: "Ce qui devrait être écrit",
  leGenreDontIlDescend: "Le genre dont il descend, selon toi",
  choisirUnGenre: "Choisir un genre…",
  votreAdresse: "Ton adresse",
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
  toucherUnStyle: "Touche un style pour ouvrir sa fiche.",
  leNews: "News",
  ledeNews: "Ce qui se dit en ce moment dans la musique électronique : les machines et les logiciels qui sortent, les techniques de production, le monde du DJing, la scène. Vingt magazines relus matin et soir ; chaque titre mène à son site.",
  newsRayons: "Rayons",
  newsTout: "Tout",
  newsProduction: "Production",
  newsDjing: "DJing",
  newsScene: "Scène",
  toutesLesSources: "Toutes les sources",
  newsIndisponibles: "Les news ne sont pas disponibles pour l’instant. Réessaie dans un moment.",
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
  newsToutLu: 'Tu as tout lu. La prochaine édition arrive dans quelques heures.',
  lesSources: "Les sources",
  sourcesIntro: "Les sites que SONAA relit. Ceux qui n’offrent plus de flux restent dans la liste : vas-y directement.",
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
  ajouterSoireeIntro: "Elle apparaît dans le calendrier tout de suite, avec la mention « membre ». Tu pourras ensuite en tirer l’image pour Instagram depuis sa fiche ou depuis ton profil.",
  connexionPourAjouter: "Pour ajouter une soirée, connecte-toi : elle sera rattachée à ton compte, et toi seul pourras la retirer.",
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
  imagePrete: "Image prête : elle est dans tes téléchargements, et ci-dessous. Sur téléphone, appuie longuement dessus pour l’enregistrer.",
  imageImpossible: "L’image n’a pas pu être dessinée.",
  copierLeTexteDuPost: "Copier le texte du post",
  texteCopie: "Texte copié. Colle-le dans la légende de ton post ou de ta story.",
  copieImpossible: "Copie impossible dans ce navigateur.",
  retirerLaSoiree: "Retirer la soirée",
  confirmerRetraitSoiree: "Retirer cette soirée du calendrier ? Elle ne pourra pas être récupérée.",
  retraitImpossible: "Retrait impossible.",
  mesSoirees: "Mes soirées",
  mesSoireesIntro: "Ajoute une soirée au calendrier, puis tires-en l’image pour Instagram et le texte du post.",
  aucuneSoireeDeposee: "Aucune soirée à venir pour l’instant. Colle un lien ci-dessus pour en ajouter une.",
  collerLeLien: "Colle le lien de la soirée",
  remplir: "Remplir",
  lienAide: "Facebook, Resident Advisor, Eventbrite, Lepointdevente ou la page de la salle : SONAA lit la page et remplit la fiche. Tu corriges ce qui manque.",
  remplirALaMain: "Pas de lien ? Remplir à la main",
  lectureDeLaPage: "Lecture de la page…",
  ficheRemplie: (source) => `Fiche remplie depuis ${source}. Vérifie-la avant de l’ajouter.`,
  heureAVerifier: "La page ne donne pas l’heure : indique-la.",
  dejaAuCalendrier: "Cette soirée est déjà au calendrier. Tu peux quand même l’ajouter à ton nom.",
  pageIllisible: "Cette page ne se laisse pas lire. Complète la fiche à la main.",
  lectureImpossibleLien: "La lecture du lien a échoué. Réessaie, ou complète la fiche à la main.",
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
  sourceSalle: "site de la salle",
  atlasResultats: (n) => `${n.toLocaleString("fr-CA")} résultat${n > 1 ? "s" : ""}`,
  atlasReinitialiser: "Réinitialiser",
  atlasTriSelection: "Sélection",
  atlasTriSoirees: "Soirées",
  atlasTriCapacite: "Capacité",
  atlasTriLabel: "Trier les clubs",
  atlasToutesVillesCourt: "Toutes",
  atlasSelectionBadge: "Sélection éditoriale",
  atlasDates2027: "Dates 2027",
  atlasAvecSoirees: "Avec soirées",
  atlasTousMois: "Tous les mois",
  atlasTousStyles: "Tous les styles",
  atlasEffacerRecherche: "Effacer la recherche",
  atlasAutresLieuxAfficher: (n) => `+ Autres lieux sur la carte (${n.toLocaleString("fr-CA")})`,
  atlasAutresLieuxMasquer: (n) => `Masquer les autres lieux (${n.toLocaleString("fr-CA")})`,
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
  votreVille: "Ta ville",
  aucuneVilleEnregistree: "Aucune ville enregistrée.",
  soutenirProposition: "Soutenir cette proposition",
  contesterProposition: "Contester cette proposition",
  noteModerationFacultative: "Note de modération, facultative",
  noteModeration: "Note de modération",
  votreProposition: "ta proposition",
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
  cliquezUneVue: "Clique une vue pour entrer dans la carte :",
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
  coursStudioTitre: 'Commencer dans Sonaa Studio',
  coursStudio: 'L’app de SONAA, pour Mac et Windows, a au moins quatre clips de ce style tout prêts, de la basse à la mélodie, chacun avec son instrument et ses effets, tous dans la même tonalité.',
  coursStudioLien: 'Découvrir Sonaa Studio',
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
  choixDuTheme: 'Apparence',
  themeSombre: 'Sombre',
  themeClair: 'Crème',
  themeSombreAide: 'Passer au thème Rétro sombre',
  themeClairAide: 'Passer au thème Rétro crème',
  labelsChercher: 'Chercher un label',
  labelsEffacerRecherche: 'Effacer la recherche',
  labelsCarteLegende: 'Labels par ville',
  labelsFiltreResultats: (n) => `${n.toLocaleString('fr-CA')} label${n > 1 ? 's' : ''} affiché${n > 1 ? 's' : ''}`,
  labelsReinitialiser: 'Tout afficher',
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
    `${nLabels.toLocaleString('fr-CA')} labels dans ${nVilles} villes de ${nPays} pays, là où chacun est établi même quand ses artistes viennent d’ailleurs. Zoome sur une ville, ou touche-la, pour voir la liste de ses labels.`,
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
  fournisseurIndisponible: (nom) => `La connexion ${nom} n’est pas disponible. Utilise ton courriel ci-dessous.`,
  ou: 'ou',
  lienParti:
    'Un lien de connexion vient de partir. Ouvre-le depuis ce navigateur, tu reviendras exactement ici.',
  tonAdresse: 'Ton adresse',
  prenom: 'Prénom',
  nomFamille: 'Nom',
  identiteRequise: 'Indique ton prénom et ton nom.',
  villeRequise: 'Choisis ta ville dans la liste.',
  nomArtisteFacultatif: 'Nom d’artiste ou DJ (facultatif)',
  exempleArtiste: 'Ex. DJ Nova',
  identiteTitre: 'Complète ton profil',
  identiteTexte: 'Ton prénom, ton nom et ta ville pour personnaliser ton compte et faciliter le support.',
  continuer: 'Continuer',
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
  creerCompteUsage: 'Ton prénom, ton nom, ton courriel et un mot de passe d’au moins 8 caractères, c’est tout. Aucun courriel à confirmer.',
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
  adminNomComplet: 'Prénom et nom',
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
    'La connexion Google n’est pas encore configurée sur ce site. Utilise ton courriel ci-dessous.',
  lienPerime:
    'Ce lien de connexion a expiré ou a déjà servi. C’est fréquent : un lien ne vaut qu’une fois, ' +
    'et certains services de courriel l’ouvrent avant toi pour le vérifier. Demandes-en un autre ci-dessous.',
  connexionRefusee:
    'La connexion a été refusée avant d’aboutir. Rien n’a été enregistré. Tu peux recommencer ci-dessous.',
  connexionEchouee:
    'La connexion n’a pas abouti. Rien n’a été enregistré. Tu peux recommencer ci-dessous.',

  laBoutique: 'Boutique',
  tracksTout: 'Tout',
  tracksMorceaux: 'Morceaux',
  tracksMixtapes: 'Mixtapes',
  natureMorceau: 'Morceau',
  natureMixtape: 'Mixtape',
  tracksAucunMorceau: 'Aucun morceau pour l’instant. Le premier peut être le tien.',
  voirPlusDeTracks: 'En voir plus',
  faitAvecStudio: 'Fait avec Sonaa Studio',
  sonPrive: 'Ce son est privé : personne d’autre ne peut ouvrir cette page.',
  sonPriveGerer: 'Le rendre public',
  choisirNature: 'C’est quoi ?',
  natureMorceauAide: 'Une production à toi.',
  natureMixtapeAide: 'Un set mixé de plusieurs morceaux.',
  quiPeutEcouter: 'Qui peut l’écouter ?',
  visibilitePublic: 'Tout le monde',
  visibilitePublicAide: 'Il est dans Tracks tout de suite.',
  visibilitePrive: 'Moi, et personne d’autre',
  visibilitePriveAide: 'Il reste dans ton profil. Tu le publies quand tu veux.',
  droitsSurLeSon: 'J’ai le droit de publier ce son : il est de moi, ou j’ai l’accord de ses auteurs.',
  sonDeposePrive: 'C’est déposé, et privé. Tu le publies d’ici quand tu veux.',
  pochetteDessiner: 'Dessiner une pochette',
  pochetteAssistant: {
    titre: 'Dessiner une pochette',
    question: 'Ton son, il ressemble à quoi ?',
    exemple: 'un coucher de soleil, la nuit',
    ecrire: 'Clique sur celle que tu aimes.',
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
    explication: 'Sonaa Studio s’ouvrira avec ton compte et pourra publier des tracks à ton nom, quand tu le demandes. Ne dis oui que si tu viens de le demander dans Sonaa Studio.',
    oui: 'Oui, relier',
    non: 'Non',
    connexion: 'Connecte-toi à SONAA pour relier Sonaa Studio à ton compte.',
    enCours: 'Je relie...',
    refuse: 'Rien n’est relié. Tu peux fermer cette page.',
    rate: 'Ça n’a pas marché. Recommence depuis Sonaa Studio.',
    lienAbime: 'Ce lien n’est pas complet. Recommence depuis Sonaa Studio.',
  },
  monProfil: 'Mon profil',
  voirMaPagePublique: 'Voir ma page publique',
  villeAide:
    'Elle sert à ouvrir le calendrier sur les bonnes soirées, sur tous tes appareils. Elle n’est montrée à personne. ' +
    'Tu peux la changer ou la retirer quand tu veux.',
  villeEtiquette: 'Ville d’attache',
  villeActuellement: (v) => `Actuellement : ${v}`,
  retirerMaVille: 'Retirer ma ville',
  villeRetiree: 'Ville retirée de ton profil.',
  effacementImpossible: 'Effacement impossible.',
  regleElectronique:
    'SONAA est réservé à la musique électronique. Choisis au moins un style de l’atlas : ' +
    'un set ou une track hors des styles de l’atlas sera supprimé.',
  styleRequis: 'Choisis au moins un style de l’atlas pour déposer.',
  mesMixtapesMenu: 'Mes tracks',
  membreSonaa: 'Membre de SONAA',
  moderateurBadge: 'Modérateur',
  compteRequisMixtape: 'Crée un compte pour aimer et commenter les tracks. C’est gratuit et ça prend dix secondes.',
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
  adminSeo: 'SEO',
  seoAdmin: {
    titre: 'Suivi SEO et Sonaa Studio',
    note: 'Construit avec les données déjà collectées par le site, sans cookie. Les visites directes depuis Singapour et les villes de centres de données sont isolées ci-dessous.',
    humains: 'Visiteurs estimés humains',
    humainsNote: (total) => `sur ${total} visiteurs au total`,
    robots: 'Robots probables',
    visitesStudio: 'Visiteurs Sonaa Studio',
    vuesDetail: (vues) => `${vues} pages vues`,
    clicsBandes: 'Clics bandes Studio',
    inscriptions: 'Inscriptions bêta',
    inscriptionsTotal: (total) => `${total} au total`,
    parSource: 'Visites par source',
    parSortePage: 'Visites par sorte de page',
    visiteursDetail: (n) => `(${n} visit.)`,
    bandesTitre: 'Bandes Sonaa Studio par sorte de page',
    bandesVide: 'Aucun affichage mesuré sur cette période.',
    colPage: 'Sorte de page',
    colAff: 'Affichages',
    colClics: 'Clics',
    colTaux: 'Taux',
    robotsTitre: 'Robots probables isolés',
    robotsNote: (directes) => `${directes} sessions directes sur la période. Singapour et les villes de centres de données connues sont séparées de l’estimation humaine.`,
    robotsVide: 'Aucune ville de centre de données détectée sur cette période.',
    colVille: 'Ville',
    colPays: 'Pays',
    colVisiteurs: 'Visiteurs',
    sortes: {
      accueil: 'Accueil',
      calendrier: 'Calendrier',
      ville: 'Ville (soirées)',
      lieux: 'Clubs et festivals',
      club: 'Club',
      festival: 'Festival',
      styles: 'Styles',
      style: 'Style',
      labels: 'Labels',
      label: 'Label',
      machines: 'News et machines',
      machine: 'Machine',
      news: 'News',
      studio: 'Sonaa Studio',
      tracks: 'Tracks',
      autres: 'Autres',
    },
  },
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
  marquesLede: 'Constructeurs, éditeurs et fabricants de plugins. Pour chacun, les articles, les vidéos et les discussions, machine par machine. Suis celles que tu aimes : leurs news arrivent dans « Mes machines ».',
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
    'Les liens « Voir chez » sont des liens d’affiliation : un achat fait par eux rapporte une petite commission à SONAA, sans frais pour toi.',
  amazonAvis: 'En tant que Partenaire Amazon, SONAA réalise un bénéfice sur les achats remplissant les conditions requises.',
  rythmeMesure: 'MESURE',
  rythmeSections: ['DROP', 'MONTÉE', 'SILENCE', 'DROP'],
  suiviMarque: 'Suivi',
  suivreQuoi: (nom) => `Suivre ${nom}`,
  nePlusSuivre: (nom) => `Ne plus suivre ${nom}`,
  compteRequisSuivi: 'Crée un compte pour suivre tes marques et tes machines : leurs news arrivent dans « Mes machines ».',
  genreTout: 'Tout',
  genreArticles: 'Articles',
  genreVideos: 'Vidéos',
  genreDiscussions: 'Discussions',
  toutesLesMachines: 'Toutes',
  voirTout: 'Voir tout',
  afficherPlus: 'Afficher plus',
  aucuneActuMarque: 'Rien pour l’instant. La moisson passe deux fois par jour.',
  mesMachinesTitre: 'Mes machines',
  mesMachinesLede: 'Les news des marques et des machines que tu suis, au même endroit.',
  aucunSuivi: 'Tu ne suis encore rien. Ouvre une marque et appuie sur « Suivre », pour elle entière ou pour une seule machine.',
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
  commentaireAstuceInstant: 'Lance le son pour commenter un instant précis.',
  publierCommentaire: 'Publier',
  aucunCommentaireMixtape: 'Aucun commentaire pour l’instant. Sois le premier.',
  ecoutesMot: 'Écoutes',
  jAimeMot: 'J’aime',
  voirLeProfil: 'Voir le profil',
  dAutresMixtapes: 'À écouter ensuite',
  reelTitre: 'Créer un reel',
  reelAide:
    'Une vidéo verticale d’une minute, avec la pochette, le titre, la description et un extrait du son. ' +
    'Elle se fabrique en direct : compte une minute, et garde cet onglet ouvert.',
  reelDebut: (x) => `L’extrait commence à ${x}`,
  reelFond: 'Fond',
  reelFondFlou: 'Pochette floutée',
  reelFondSombre: 'Pochette sombre',
  reelFondNoir: 'Noir',
  reelLancer: 'Fabriquer la vidéo',
  reelEnCours: (s) => `Fabrication… ${s} s sur 60`,
  reelPret: 'Ton reel est prêt.',
  reelTelecharger: 'Télécharger la vidéo',
  reelPartager: 'Partager la vidéo',
  reelRecommencer: 'Recommencer',
  reelImpossible: 'Ce navigateur ne sait pas fabriquer de vidéo. Essaie avec Chrome ou Safari à jour.',
  reelGarderOuvert: 'Garde cet onglet au premier plan pendant la fabrication.',
  ecouterSurSonaa: 'Écoute sur sonaa.ca',
  lieuPublic: 'Lieu',
  lieuPublicAide: 'Affiché sur ta page publique, par exemple « Montréal, Canada ». Différent de ta ville d’attache, qui reste privée.',
  banniere: 'Bannière',
  banniereAide: 'L’image large en tête de ta page publique. Une image horizontale, au moins 1200 pixels de large.',
  mesReseaux: 'Mes réseaux',
  mesReseauxAide: 'Une adresse complète, ou seulement ton identifiant : « maudite-machine » suffit pour SoundCloud.',
  reseauxEnregistres: 'Réseaux enregistrés.',
  lienInvalide: (reseau) => `${reseau} : cette adresse n’est pas une adresse web.`,
  lieuExemple: 'Montréal, Canada',
  identifiantExemple: '@identifiant',
  siteExemple: 'monsite.com',
  raExemple: 'nom-sur-ra',
  baseIndisponible: "Le dépôt de sons n'est pas actif sur cette version du site.",
  connexionRequiseProfil: 'Connecte-toi pour créer ton profil et déposer un son.',
  identitePublique: 'Mon identité publique',
  changerLaPhoto: 'Changer la photo',
  photoLimite: 'JPEG, PNG ou WebP, 30 Mo au plus. Elle est allégée au dépôt.',
  nomDArtiste: 'Nom d’artiste',
  nomDArtistePlaceholder: 'Le nom qui s’affichera sous tes tracks',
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
    `de FLAC sans perte ou six heures de WAV. Ton fichier est gardé tel quel ; l’écoute en ligne passe ` +
    `par une copie AAC à 192 kbit/s, plus légère à charger. ` +
    `Public ou privé, tu choisis plus bas, et tu peux changer à tout moment.`,
  fichierAudio: 'Fichier audio',
  titreDeLaMixtape: 'Titre',
  genresDeLaMixtape: (n) => `Styles, pour le ranger dans l’atlas (${n} au plus)`,
  choisirLesStyles: 'Choisir des styles',
  changerLesStyles: 'Changer les styles',
  fermerLesStyles: 'Fermer',
  chercherUnStyle: 'Chercher un style…',
  aucunStyleTrouve: 'Aucun style ne correspond.',
  pochette: 'Pochette',
  deposerUnePochette: 'Glisse une image, ou clique',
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
  carteAideMac: 'Pince le trackpad, ou ⌘ et la molette, pour zoomer dans la carte',
  carteAideDoigts: 'Deux doigts pour déplacer la carte',
  itineraireModes: 'Comment y aller',
  itineraireMode: (mode) => ({ pied: 'À pied', velo: 'Vélo', auto: 'Voiture' })[mode],
  itineraireVous: 'Tu es ici',
  itineraireConfidentialite: 'Ta position sert seulement à tracer le trajet. SONAA ne la garde pas.',
  itineraireDemandePosition: 'Autorise ta position pour voir le chemin depuis là où tu es.',
  itinerairePositionRefusee: 'Sans ta position, la carte montre seulement la salle. Autorise-la dans ton navigateur pour voir le chemin.',
  itineraireCalcul: 'Calcul du trajet…',
  itineraireEchec: 'Le trajet n’a pas pu être calculé. Réessaie dans un instant.',
  itineraireSalleIntrouvable: 'Cette salle n’est pas encore située sur la carte. Réessaie dans quelques secondes.',
  itineraireEtapes: 'Les étapes',
  itineraireRetour: 'Retour aux soirées',
  itineraireFermer: 'Fermer l’itinéraire',
  miseBadge: 'Mise en avant',
  miseALAffiche: 'À l’affiche',
  miseALAfficheNote: 'Des soirées mises en avant par leurs organisateurs.',
  miseOffre: 'Tu organises cette soirée ? Mets-la en avant',
  miseTitre: 'Mettre cette soirée en avant',
  miseExplication: (ville, jusqua) =>
    `En tête du calendrier de ${ville}, dans la bannière d’accueil et sur la carte, avec la mention « Mise en avant », jusqu’au ${jusqua}.`,
  misePrix: (prix, jours) => `${prix} pour ${jours} jour${jours > 1 ? 's' : ''}`,
  miseNom: 'Ton nom ou celui du collectif',
  miseCourriel: 'Ton courriel',
  miseMessage: 'Un mot pour nous (facultatif)',
  misePayer: (prix) => `Payer ${prix}`,
  miseEnvoyer: 'Envoyer la demande',
  miseConditionsPaiement:
    'Paiement unique par Stripe, sans abonnement. La mise en avant s’arrête après la soirée. SONAA peut refuser une soirée, et la rembourse alors.',
  miseConditionsDemande:
    'Nous t’écrivons sous 24 heures pour le paiement. La mise en avant commence dès qu’il est reçu et s’arrête après la soirée.',
  miseRecue: (courriel) => `Demande reçue. Nous t’écrivons sous 24 heures à ${courriel}.`,
  miseEnvoi: 'Envoi…',
  miseVersPaiement: 'Ouverture du paiement…',
  miseEchec: 'La demande n’a pas pu être envoyée. Réessaie dans un instant.',
  miseTropTard: 'Cette soirée est passée : elle ne peut plus être mise en avant.',
  misePayee: 'Paiement reçu. Ta soirée est maintenant en tête du calendrier. Merci.',
  miseAttente: 'Stripe n’a pas encore confirmé le paiement. Si tu as payé, la soirée passera en tête sous peu.',
  adminMises: 'Mises en avant',
  adminRefresh: 'Refresh',
  refreshTitre: 'Aller chercher les nouveautés',
  refreshExplication:
    'Le bouton lance une tâche 100 % gratuite sur GitHub : sorties et labels Discogs et Bandcamp, artistes, soirées des billetteries et sites officiels, dates des prochains festivals (JSON-LD et pages officielles), et propositions de festivals, lieux et styles depuis Wikidata, Wikipédia et les cartes publiques. Tout arrive dans une PR à relire.',
  refreshQuoi: 'Quoi rafraîchir',
  refreshPartie: (p) =>
    ({ labels: 'Labels et sorties', artistes: 'Artistes', calendrier: 'Calendrier des soirées', festivals: 'Festivals (dates et nouveaux)', lieux: 'Clubs et espaces', styles: 'Styles' })[p],
  refreshBouton: 'REFRESH',
  refreshEnCours: 'Refresh en cours',
  refreshGratuit: '100 % gratuit · 0 jeton IA · sources publiques uniquement',
  refreshToutCocher: 'Tout cocher',
  refreshToutDecocher: 'Tout décocher',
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
    'Festivals, clubs et espaces, styles trouvés gratuitement sur Wikidata, Wikipédia et les cartes publiques, et absents de l’atlas. Garde ou écarte chacun : tes choix sont écrits dans la PR du refresh, et ce que tu gardes sera monté en fiche complète à la session suivante.',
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
    `Les soirées de la fin de semaine à ${ville} (${dates}), les news de la semaine, les tracks les plus écoutées et le label de la semaine. Décoche ce qui ne doit pas y être, puis fabrique la vidéo.`,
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
  reelEchec: 'La vidéo n’a pas pu être fabriquée dans ce navigateur. Essaie avec Chrome.',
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
    if (type === 'depart') return `Pars${sur}`;
    if (type === 'arrive') return 'Tu es arrivé';
    if (type === 'roundabout' || type === 'rotary') return `Au rond-point, prends la ${sortie ?? 1}${sortie === 1 || sortie == null ? 're' : 'e'} sortie${sur}`;
    if (sens === 'uturn') return `Fais demi-tour${sur}`;
    const cote: Record<string, string> = {
      right: 'à droite',
      left: 'à gauche',
      'slight right': 'légèrement à droite',
      'slight left': 'légèrement à gauche',
      'sharp right': 'franchement à droite',
      'sharp left': 'franchement à gauche',
    };
    if (type === 'fork' && sens && cote[sens]) return `À l’embranchement, reste ${cote[sens]}${sur}`;
    if (sens && cote[sens] && type !== 'new name' && type !== 'continue') return `Tourne ${cote[sens]}${sur}`;
    return `Continue${rue ? ` sur ${rue}` : ' tout droit'}`;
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
    'Toutes les soirées électroniques de ta ville, relevées chaque jour chez Resident Advisor, ' +
    'Ticketmaster, Shotgun, Eventbrite et Lepointdevente, et ajoutées à la main par les organisateurs.',
  heroCeSoir: (n) => (n === 0 ? 'Rien ce soir' : n === 1 ? '1 soirée ce soir' : `${n} soirées ce soir`),
  heroWeekend: (n) => (n === 0 ? 'Rien en fin de semaine' : n === 1 ? '1 en fin de semaine' : `${n} en fin de semaine`),
  heroVilleAutre: 'Changer de ville',
  heroChoisirVille: 'Choisir ta ville',
  accueilOnglet: 'Soirées, styles, labels et news de la musique électronique',
  accueilCeSoirA: (v) => `Ce soir à ${v}`,
  accueilExplorer: (n) => `Explorer les ${n} styles`,
  accueilStylesMot: 'styles',
  accueilLabelsMot: 'labels',
  accueilVillesMot: 'villes',
  accueilSoireesTitre: 'Ce soir, on sort où ?',
  accueilSoireesSous: (v) => `Les prochaines soirées à ${v}.`,
  accueilSoireesSansVille: 'Choisis ta ville pour voir ce qui se joue ce soir.',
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
  studioPorte: '52 instruments et effets',
  studioPrevenir: 'S’inscrire à la bêta',
  studioPrevenirSujet: 'Sonaa Studio, inscription à la bêta',
  studioTelecharger: { mac: 'Télécharger pour Mac', windows: 'Télécharger pour Windows' },
  studioCompte: 'Un compte SONAA gratuit suffit pour télécharger Sonaa Studio. Le même compte l’ouvre au premier lancement.',
  studioVersion: (v) => `Version ${v}, gratuite. Au premier lancement, Sonaa Studio se relie à ton compte.`,
  studioApres: 'Ouvre le fichier téléchargé, puis lance Sonaa Studio : il se relie à ton compte.',
  studioWindows: 'Windows peut dire que l’éditeur est inconnu : clique sur « Informations complémentaires », puis sur « Exécuter quand même ».',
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
  panierVide: 'Ton panier est vide.',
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
  conditionsContenus: 'Ce que tu déposes',
  conditionsVente: 'La vente',
  conditionsResponsabilite: 'Responsabilités',
  conditionsDroit: 'Droit applicable',
  confidentialiteTitre: 'Politique de confidentialité',
  confidentialiteCollecte: 'Ce qui est collecté',
  confidentialiteCollecteCorps:
    'Si tu choisis une ville dans ton profil ou dans la liste du calendrier, la modération de SONAA la voit dans la liste des comptes, avec ton adresse courriel. Elle n’est jamais publiée, et tu peux la retirer à tout moment depuis ton profil. Sans ville choisie, ton compte n’est rattaché à aucune ville. Si tu t’inscris à la bêta de Sonaa Studio, SONAA crée ton compte et met ton adresse courriel sur la liste de la bêta, avec la langue du site, la date et la phrase que tu as acceptée. Cette liste sert à l’annonce de la sortie et aux nouvelles de Sonaa Studio, seule la modération la voit, et chaque envoi porte un lien pour te désabonner. Ouvrir Sonaa Studio la première fois demande un compte ; le logiciel garde sur ton ordinateur de quoi le reconnaître, et n’envoie de ta musique que ce que tu publies. Pendant la bêta, Sonaa Studio demande à SONAA si elle est toujours ouverte ; SONAA garde alors ton compte, la version de l’app et la date de sa dernière ouverture. Si tu signales un bogue depuis Sonaa Studio, SONAA garde ton message avec la version du logiciel, ton système et ton compte, pour corriger et te répondre. Si tu écris par le bouton Contact, SONAA garde ton message pendant un an, avec le courriel que tu laisses, la page où tu étais et le nom de ton navigateur. Pour faire effacer ton adresse, écris à bonjour@sonaa.ca.',
  confidentialiteUsage: 'À quoi cela sert',
  confidentialiteConservation: 'Combien de temps',
  confidentialiteDroits: 'Tes droits',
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
  descriptionFacultative: 'Description, si tu veux',
  deposer: 'Déposer',
  etapeOnde: 'Lecture de la forme d’onde…',
  etapeEnvoi: 'Envoi du fichier…',
  etapeEnvoiPourcent: (n) => `Envoi… ${n} %`,
  etapeLigne: 'Enregistrement…',
  formatAudioRefuse: 'Format refusé. MP3, M4A, AAC, OGG ou WAV seulement.',
  audioTropLourd: (taille, max) =>
    `Fichier de ${taille} : la limite est de ${max}. Réencode en 128 kbps, ou coupe-le en deux.`,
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
  deposerLeFichier: 'Glisse ton son ici, ou clique',
  formatsAcceptes: 'FLAC ou WAV sans perte, ou MP3, M4A, OGG',
  sansPerte: 'sans perte',
  aiffRefuse:
    'AIFF et ALAC ne sont lus ni par Chrome ni par Firefox : le son serait muet pour ' +
    'presque tout le monde. Exporte en FLAC, qui est sans perte lui aussi, plus léger, ' +
    'et lu partout.',
  sansPerteTropLourd: (taille, max, minutesWav, minutesFlac) =>
    `Fichier de ${taille}, et la limite est de ${max}. Cela couvre environ ` +
    `${minutesWav} minutes de WAV ou ${minutesFlac} minutes de FLAC. Au-delà, ` +
    `c'est le total de stockage gratuit qui se remplit : exporte en FLAC, ` +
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
  avisLangueRegion: 'Language notice',
  avisLangueTexte: 'This page is in French.',
  avisLangueLien: 'Read this page in English',
  avisLangueFermer: 'Close language notice',
  bandeStudioRegion: 'Sonaa Studio',
  bandeStudioDecouvrir: 'Découvrir Sonaa Studio',
  bandeStudioEssayer: 'Essayer Sonaa Studio',
  bandeStudioMobileBouton: 'Reçois le lien sur ton ordinateur',
  bandeStudioEnvoyerDemo: 'Envoie ta démo',
  bandeStudioStyleTitre: (nom) =>
    nom
      ? `Fais ta propre boucle de ${nom} : les clips sont déjà dans Sonaa Studio`
      : 'Fais ta propre boucle : les clips des 257 styles sont déjà dans Sonaa Studio',
  bandeStudioStyleTexte: 'Des clips prêts à jouer dans ce style, avec leurs instruments et effets sur Mac et Windows.',
  bandeStudioSoireesTitre: 'Tu produis aussi ?',
  bandeStudioCalendrierTexte: 'Compose tes propres morceaux dans Sonaa Studio, notre app pour Mac et Windows.',
  bandeStudioClubTexte: 'Prépare tes prochains morceaux pour le club dans Sonaa Studio, sur Mac et Windows.',
  bandeStudioFestivalTexte: 'Entre deux festivals, compose tes propres morceaux dans Sonaa Studio, sur Mac et Windows.',
  bandeStudioMachineTitre: 'Branche-la dans Sonaa Studio',
  bandeStudioMachineTexte: (nom) =>
    nom
      ? `Pilote ${nom}, tes machines MIDI et tes plugins VST3, CLAP ou Audio Units dans Sonaa Studio.`
      : 'Pilote tes machines MIDI et tes plugins VST3, CLAP ou Audio Units dans Sonaa Studio.',
  bandeStudioLabelTitre: 'Envoie ta démo',
  bandeStudioLabelTexte: (nom) =>
    nom
      ? `Finalise ta track dans Sonaa Studio, puis envoie ta démo à ${nom} et aux labels ouverts sur SONAA.`
      : 'Finalise ta track dans Sonaa Studio, puis envoie ta démo aux labels ouverts sur SONAA.',
  bandeStudioNewsTitre: 'Passe de l’actu à la prod',
  bandeStudioNewsTexte: 'Teste tes idées dans Sonaa Studio, notre app de production pour Mac et Windows.',
  ficheLieuStylesTitre: 'Les styles',
  ficheLieuProchaineEditionTitre: 'Prochaine édition',
  ficheLieuSourceAnnonce: 'Source de l’annonce',
  ficheLieuAutresClubs: (ville) => `Les autres clubs à ${ville}`,
  ficheLieuFestivalsVille: (ville) => `Les festivals à ${ville}`,
  ficheLieuAutresFestivals: (pays) => (pays ? `Les autres festivals (${pays})` : 'Les autres festivals'),
  ficheLieuClubsVille: (ville) => `Les clubs à ${ville}`,
  ficheLieuTousClubsVille: (ville) => `Tous les clubs à ${ville}`,
  ficheLieuTousFestivals: 'Tous les festivals',
  ficheLieuAtlasComplet: 'Ouvrir l’atlas complet et la carte',
  ficheLieuVoirFiche: 'Voir la fiche',
  ficheLieuFilClubs: 'Clubs',
  ficheLieuFilFestivals: 'Festivals',
  ficheLieuEditionTermineeTitre: 'Édition terminée',
  ficheLieuEditionTermineeTexte: (nom, annee) =>
    `L’édition ${annee} de ${nom} est terminée. La prochaine édition sera ajoutée dès son annonce officielle.`,
  ficheLieuProchaineEditionTexte: (nom, annee, debut, fin, ville) =>
    debut === fin
      ? `${nom} ${annee} a lieu le ${debut} à ${ville}.`
      : `${nom} ${annee} a lieu du ${debut} au ${fin} à ${ville}.`,
  ficheLieuChaqueAnnee: (mois) => `chaque année en ${mois.toLowerCase()}`,
  ficheLieuProchainesSoireesAu: (nom) => `Les prochaines soirées au ${nom}`,
  clubsVilleTitre: (ville) => `Les clubs de musique électronique à ${ville}`,
  clubsVilleTitreSeo: (ville, n) => `Clubs techno et électro à ${ville} : ${n} adresses · SONAA`,
  festivalsIndexTitre: 'Festivals techno et électroniques 2027',
  soireesVilleH1: (ville) => `Soirées électroniques à ${ville}`,
  soireesFamilleH1: (famille, ville) => `Soirées ${famille.toLowerCase()} à ${ville}`,
  soireesVilleTitreSeo: (ville) => `Soirées électro à ${ville} : dates à venir · SONAA`,
  soireesFamilleTitreSeo: (famille, ville) => `Soirée ${famille.toLowerCase()} ${ville} : dates à venir · SONAA`,
  resumeVilleSoirees: (ville, n, jusquAu, releveLe) =>
    n === 1
      ? `1 soirée électronique à venir à ${ville} (${jusquAu}), relevé le ${releveLe}.`
      : `${n} soirées électroniques à venir à ${ville} jusqu’au ${jusquAu}, relevé le ${releveLe}.`,
  resumeFamilleSoirees: (famille, ville, n, jusquAu, releveLe) =>
    n === 1
      ? `1 soirée ${famille.toLowerCase()} à venir à ${ville} (${jusquAu}), relevé le ${releveLe}.`
      : `${n} soirées ${famille.toLowerCase()} à venir à ${ville} jusqu’au ${jusquAu}, relevé le ${releveLe}.`,
  lieuCapacitePersonnes: (n) => `${n.toLocaleString('fr-CA')} personnes`,
  ficheLieuTitreClub: (nom, nature, ville) => `${nom}, ${nature} à ${ville} · SONAA`,
  ficheLieuTitreFestival: (nom, ville) => `${nom} : festival électronique à ${ville} · SONAA`,
  ficheLieuTitreFestivalDate: (nom, annee, ville) => `${nom} ${annee} (${ville}) : dates et infos · SONAA`,
  ficheLieuNatureClub: 'club',
  ficheLieuNatureSalle: 'salle de concert',
  ficheLieuTousLesClubs: 'Tous les clubs',
  stylesIndexTitreSeo: 'Genres de musique électronique : 257 styles, années, BPM et origines · SONAA',
  stylesFamilleTitreSeo: (famille, nb) => `${famille} : les ${nb} genres, leur histoire et comment les produire · SONAA`,
  stylesIndexH1: 'Genres de musique électronique',
  stylesTableauTitre: 'Tableau complet des 257 genres',
  stylesTableauFiltre: 'Filtrer un genre, une famille ou une ville...',
  stylesColGenre: 'Genre',
  stylesColFamille: 'Famille',
  stylesColAnnee: 'Année',
  stylesColBpm: 'BPM',
  stylesColOrigine: 'Origine',
  motifBatterieTitre: 'Motif de batterie (drum pattern)',
  motifEcouter: 'Écouter le motif',
  motifArreter: 'Arrêter',
  styleFestivalsTitre: 'Festivals qui jouent ce style',
  styleSoireesLien: 'Voir les soirées à venir',
  dateAVenir: 'date à venir',
  festivals2027ParPays: 'Festivals 2027 par pays',
  festivals2027ParMois: 'Festivals 2027 par mois',
  festivals2027TitrePays: (pays, n) => `Festivals techno et électroniques 2027 (${pays}) : ${n} dates vérifiées · SONAA`,
  festivals2027TitreMois: (mois, n) => `Festivals techno et électroniques en ${mois.toLowerCase()} : ${n} dates vérifiées · SONAA`,
  festivals2027H1Pays: (pays) => `Festivals électroniques 2027 : ${pays}`,
  festivals2027H1Mois: (mois) => `Festivals électroniques en ${mois.toLowerCase()}`,
  festivals2027DatesVerifiees: 'Dates 2027 vérifiées',
  festivals2027AutresPays: 'Autres festivals du pays (date à venir)',
  festivalsIndexTitreSeo: (n) => `Festivals techno et électroniques 2027 : ${n} dates vérifiées · SONAA`,
  menuSectionEspace: 'Espace & outils',
  menuSectionLegal: 'Informations légales',
  encartMention: (annonceur) => `Annonce · ${annonceur}`,
  encartLibreMention: 'Espace à louer',
  encartLibreTexte: 'Ton magasin, ton label ou ta soirée ici, devant celles et ceux qui produisent, mixent et sortent.',
  encartLibreLien: 'Annoncer sur SONAA',
  encartAffilieMention: (boutique) => `Sélection partenaire · ${boutique}`,
  encartAffilieAvis: 'Lien d’affiliation : un achat rapporte une petite commission à SONAA, sans frais pour toi.',
  encartAnnoncerIci: 'Annoncer ici',
  encartAffilieTitre: {
    'accueil-promos': 'Offres plugins et synthés pour produire',
    'cours-promos': 'Plugins et synthés pour passer au son',
    'calendrier-sorties': 'Protège tes oreilles avant la soirée',
  },
  encartAffilieTitreSujet: {
    'cours-outil': (sujet) => `Trouver ${sujet}`,
    'marque-plugin': (sujet) => `Les plugins ${sujet}`,
    'marque-machine': (sujet) => `Trouver du matériel ${sujet}`,
  },
  encartAffilieTexte: {
    'accueil-promos': 'Les promos du moment sur les instruments virtuels, effets et banques de sons.',
    'cours-outil': 'Compare les offres neuves ou d’occasion pour équiper ton setup.',
    'cours-promos': 'Instruments virtuels, effets et banques de sons en promo pour tes prochains morceaux.',
    'marque-plugin': 'Découvre les licences, mises à jour et promotions disponibles chez Plugin Boutique.',
    'marque-machine': 'Parcours les offres neuves et d’occasion pour cette marque et ses modèles.',
    'calendrier-sorties': 'Bouchons d’oreilles haute fidélité pour profiter du sound system sans y laisser ton audition.',
  },
  encartAffilieBouton: (boutique) => `Voir chez ${boutique}`,
  encartAffilieSecondaire: {
    reverb: 'Voir aussi sur Reverb',
    amazon: 'Voir aussi sur Amazon',
    pluginboutique: 'Voir aussi sur Plugin Boutique',
  },
  encartAffilieSecondaireDj: 'Casques DJ sur Reverb',
  bil: {
    titre: 'Billets',
    ficheAcheter: 'Billets sur SONAA',
    ficheVendre: 'Tu organises cette soirée ? Vends tes billets sur SONAA',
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
      complet: "Il n'en reste plus assez. Baisse la quantité.",
      'evenement ferme': "La vente est fermée pour cette soirée.",
      'trop de demandes': 'Trop de commandes à la suite. Réessaie dans une minute.',
      'billet indisponible': "Ce billet n'est plus en vente.",
      'quantite refusee': 'Dix billets au plus par commande.',
      'paiement non configure': "Le paiement en ligne n'est pas encore ouvert.",
      'code invalide': 'Ce code ne marche pas pour cette soirée.',
      'code epuise': 'Ce code a déjà servi le nombre de fois prévu.',
      'vente refusee': "La vente à la porte n'est pas ouverte, ou le lien de porte a changé.",
      'trop de messages': 'Trois messages par jour au plus. Réessaie demain.',
      'rien a rembourser': 'Rien à rembourser sur cette commande.',
      'Stripe refuse le remboursement': 'Stripe refuse le remboursement. Regarde le solde de ton compte Stripe.',
      'aucun billet': 'Aucun billet à envoyer.',
      'commande inconnue': 'Commande introuvable.',
      'evenement inconnu': 'Soirée introuvable.',
      'profil d organisateur d abord': "Enregistre d'abord ton profil.",
      'reponses manquantes': 'Réponds aux questions obligatoires.',
      'noms manquants': 'Indique un nom pour chaque billet.',
      'conditions refusees': "Accepte les conditions de l'organisateur pour continuer.",
      'commande fermee': "Ce paiement n'est plus ouvert. Demande à la porte de recommencer.",
      gratuit: "Un billet gratuit n'a rien à payer par carte : fais-le entrer avec « Encaissé ».",
      'date refusee': 'Choisis une date à venir, différente de la date actuelle.',
      'deja relance': 'Cette personne a déjà été relancée.',
    },
    erreurAutre: "La commande n'a pas pu partir. Réessaie.",
    conditions: "Ton nom et ton courriel servent à t’envoyer tes billets, et sont transmis à l'organisateur de la soirée. Le paiement passe par Stripe, directement au compte de l'organisateur.",
    introuvable: "Ces billets ne sont pas en vente sur SONAA.",
    chargementEchoue: 'La page ne répond pas. Réessaie dans un instant.',
    merciTitre: 'Merci',
    merciPaye: 'Paiement reçu. Tes billets partent par courriel dans la minute.',
    merciAttente: "Le paiement se confirme. Tes billets partiront par courriel dès qu'il sera confirmé.",
    merciGratuit: "C'est réservé. Tes billets partent aussi par courriel.",
    voirBillet: (n, type) => `Billet ${n}, ${type}`,
    billetPresenter: 'Présente ce code à la porte. Il fait entrer une personne, une fois.',
    billetEntre: (heure) => `Entré à ${heure}`,
    billetAnnule: 'Billet annulé',
    billetInconnu: 'Billet introuvable.',
    billetTaxes: (tps, tvq) => `Dont TPS ${tps} et TVQ ${tvq}`,
    billetValider: "Valider l'entrée",
    billetQr: 'Code QR du billet',
    orgTitre: 'Vendre ses billets sur SONAA',
    orgLede: "L'argent va directement sur ton compte Stripe. Tu suis les ventes et les entrées en direct, et tes portiers scannent avec leur téléphone.",
    orgConnexion: 'Connecte-toi pour vendre tes billets.',
    orgSeConnecter: 'Se connecter',
    orgProfil: 'Ton profil',
    orgNom: "Nom du collectif ou de l'organisateur",
    orgCourriel: 'Courriel',
    orgTps: 'Numéro de TPS (facultatif)',
    orgTvq: 'Numéro de TVQ (facultatif)',
    orgEnregistrer: 'Enregistrer',
    orgEnregistre: 'Enregistré.',
    orgStripeTitre: 'Encaisser',
    orgStripeExplication: (exemple) => `Les billets se paient par Stripe, directement sur ton compte. Sur chaque billet payant, SONAA garde 2,5 % + 0,35 $ (3 $ au plus), rien sur les billets gratuits. Exemple : ${exemple}. Le prix que tu fixes est le prix payé, sans frais ajoutés.`,
    orgStripeBrancher: 'Ouvrir un compte Stripe',
    orgStripeReprendre: "Terminer l'inscription chez Stripe",
    orgStripePret: 'Compte Stripe prêt : tu peux vendre.',
    orgStripeAttente: 'Stripe vérifie ton compte. Reviens ici une fois les étapes terminées.',
    orgStripeIndispo: "Le paiement en ligne n'est pas encore ouvert sur SONAA. Les billets gratuits fonctionnent déjà.",
    orgStripeExistant: "J'ai déjà un compte Stripe",
    orgStripeRefuse: "Branchement annulé chez Stripe : rien n'a changé.",
    orgStripeDeja: 'Un compte Stripe prêt est déjà branché sur ce profil.',
    orgStripeErreur: "Le compte Stripe n'a pas pu être branché. Réessaie, ou écris à bonjour@sonaa.ca.",
    orgEvenements: 'Tes soirées',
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
    orgErreur: (champ) => `Vérifie le champ : ${champ}.`,
    orgVendus: 'Vendus',
    orgEntres: 'Entrés',
    orgBrut: 'Ventes',
    orgCommission: 'Commission SONAA',
    orgNet: 'Net estimé, après Stripe',
    orgLienVente: 'Lien de vente',
    orgLienPorte: 'Lien de la porte',
    orgLienPorteNote: "À donner à tes portiers. Il ouvre le scan de cette soirée, et rien d'autre.",
    orgNouvelleCle: 'Changer le lien de la porte',
    orgExport: 'Exporter la liste (CSV)',
    orgCopier: 'Copier',
    orgCopie: 'Copié',
    porteTitre: 'Porte',
    portePortier: 'Ton nom',
    porteCamera: 'Scanner',
    porteArreter: 'Arrêter',
    porteSaisie: 'Code du billet',
    porteValider: 'Valider',
    porteHorsReseau: 'Hors réseau : les entrées sont gardées dans le téléphone et partiront au retour du réseau.',
    porteAttente: (n) => `${n} entrée${n > 1 ? 's' : ''} en attente d'envoi`,
    porteCompteur: (entres, total) => `${entres} entré${entres > 1 ? 's' : ''} sur ${total}`,
    porteResultats: { entre: 'Entrée', deja: 'Déjà entré', annule: 'Billet annulé', inconnu: 'Billet inconnu' },
    porteDeja: (heure, par) => (par ? `À ${heure}, par ${par}` : `À ${heure}`),
    porteCleRefusee: "Lien de porte refusé. Demande le nouveau lien à l'organisateur.",
    porteSansCamera: "Ce téléphone ne lit pas les codes dans la page. Scanne avec l'appareil photo : le billet s'ouvre avec un bouton « Valider l'entrée ».",
    porteCharger: 'Mettre la liste à jour',
    porteListeDu: (heure) => `Liste à jour à ${heure}`,
    porteOnglets: { scan: 'Scanner', liste: 'Liste', vente: 'Vendre' },
    porteMauvaisePorte: 'Pas à cette porte',
    porteGroupeEntre: (n) => `${n} entrées`,
    porteFaireEntrerAutres: (n) => `Faire entrer ${n === 1 ? "l'autre billet" : `les ${n} autres billets`} de la commande`,
    porteFaireEntrer: 'Faire entrer',
    porteAnnulerEntree: "Annuler l'entrée",
    porteCameraRefusee: "La caméra est refusée. Autorise-la dans les réglages du navigateur, ou tape le code ci-dessous.",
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
    porteVenteNote: 'Tu encaisses toi-même, comptant ou avec ton terminal. SONAA ne prend rien sur la vente à la porte.',
    porteVenteEnLigne: 'Payer sur son téléphone',
    porteVenteEnLigneNote: 'La personne scanne ce code, paie en ligne, puis te montre son billet.',
    prixLibreDes: (prix) => `Prix libre, dès ${prix}`,
    prixLibreMontant: 'Ton prix par billet ($)',
    prixLibreTropBas: 'Le prix libre ne descend pas sous le minimum.',
    enVenteLe: (date) => `En vente le ${date}`,
    places: (n) => `Fait entrer ${n} personnes`,
    minimum: (n) => `${n} au minimum`,
    codePromo: 'Code promo ou code d’accès',
    codeAppliquer: 'Appliquer',
    codeValide: (code) => `Code ${code} appliqué.`,
    attenteTitre: "Liste d'attente",
    attenteExplication: "C'est complet. Laisse ton courriel : si des billets se libèrent, tu seras prévenu dans l'ordre d'inscription.",
    attenteValider: "M'inscrire",
    attenteFaite: "C'est noté. Tu recevras un courriel si des billets se libèrent.",
    retrouverLien: 'Retrouver mes billets',
    retrouverTitre: 'Retrouver mes billets',
    retrouverLede: "Entre le courriel utilisé à l'achat : tes billets des soirées à venir y repartent.",
    retrouverValider: 'Renvoyer mes billets',
    retrouverFait: "Si des billets existent pour cette adresse, ils viennent de partir. Regarde aussi dans les indésirables.",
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
    orgIntegrer: 'À coller dans ton site',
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
    ouvertureExplication: "La vente n'est pas encore ouverte. Laisse ton courriel : le lien t’arrive dès l'ouverture.",
    ouvertureValider: 'Me prévenir',
    ouvertureFaite: "C'est noté. Tu recevras un courriel à l'ouverture de la vente.",
    payerTitre: 'Paiement',
    payerVers: 'Ouverture du paiement sécurisé…',
    payerFait: "C'est payé. Tes billets sont déjà entrés, et partent aussi par courriel.",
    extraPresenter: (type) => `Présente ce code à la porte pour recevoir : ${type}.`,
    extraRemis: (heure) => `Remis à ${heure}`,
    billetReporte: (avant) => `Soirée reportée : elle devait avoir lieu le ${avant}. Ce billet reste valide pour la nouvelle date.`,
    porteExtraRemis: 'Extra à remettre',
    porteExtraDeja: 'Extra déjà remis',
    porteExtra: 'extra',
    porteVenteCarte: 'Carte : payer sur son téléphone',
    porteCarteMontrer: (montant) => `Fais scanner ce code : ${montant} à payer par carte, Apple Pay ou Google Pay.`,
    porteCarteAttente: 'En attente du paiement…',
    porteCartePayee: (billets) => `Payé. ${billets} ${billets > 1 ? 'billets ajoutés, déjà entrés' : 'billet ajouté, déjà entré'}.`,
    porteCarteExpiree: 'Paiement expiré. Recommence la vente.',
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
    orgConditions: "Tes conditions (facultatif) : l'acheteur doit les accepter",
    orgInfolettre: "Proposer ton infolettre à l'acheteur (case décochée par défaut)",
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
    orgInfolettreOui: 'accepte ton infolettre',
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
    orgPaniersNote: "Ces personnes ont commencé une commande sans la payer, et n'ont rien acheté depuis. Tu peux relancer chacune une fois, avec le lien de vente.",
    orgRelancer: 'Relancer',
    orgRelance: (date) => `relancé ${date}`,
    orgRelanceFaite: 'Relance envoyée.',
    orgReporterTitre: 'Reporter la soirée',
    orgReporterNote: "Une nouvelle date : les billets restent valides, chaque détenteur reçoit un courriel et peut te répondre s'il ne peut plus venir. Le rappel de la veille repartira.",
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
  annoncerTitre: 'Annoncer sur SONAA',
  annoncerLede: 'Un encart au mois, posé là où la page parle déjà de ce que tu vends : les synthés dans les cours de production, une marque sur sa page, ta ville dans le calendrier.',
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
    cours: 'À côté des machines de chaque cours « Produire ce style ». Tu peux choisir les styles : italo disco, acid, techno de Detroit…',
    marque: 'Sur la page d’une marque ou d’une machine des news (Moog, Elektron, Roland, Korg…), ou de toutes.',
    calendrier: 'Sous les soirées d’une ville, Montréal par exemple. Pour un magasin, une salle ou un promoteur du coin.',
  },
  annoncerFormatTitre: 'Le format',
  annoncerFormatCorps: 'Une image de 1200 × 400 px (JPG, PNG ou WebP, moins de 300 Ko), un lien, et une phrase en français et en anglais. Pas d’animation, pas de son, pas de fenêtre qui s’ouvre.',
  annoncerPisteTitre: 'Sans pistage',
  annoncerPisteCorps: 'Le ciblage vient de la page, jamais du visiteur. Aucun cookie, aucun profil, aucun script de régie : l’annonce reste conforme à la Loi 25 sans bandeau de consentement.',
  annoncerRapportTitre: 'Le rapport',
  annoncerRapportCorps: 'Chaque mois, le nombre d’affichages et de clics de ton encart, par emplacement. Tes liens portent utm_source=sonaa pour que tu voies les visites dans tes propres statistiques.',
  annoncerTarifTitre: 'Le tarif',
  annoncerTarifCorps: 'Un forfait au mois, par emplacement, sans engagement au-delà du mois payé. Écris-nous pour le tarif et les disponibilités.',
  annoncerFormTitre: 'Nous écrire',
  annoncerNom: 'Ton nom',
  annoncerEntreprise: 'Entreprise',
  annoncerCourriel: 'Courriel',
  annoncerMessage: 'Ton message : emplacements, période, ce que tu veux annoncer',
  annoncerEnvoyer: 'Envoyer',
  annoncerEnvoi: 'Envoi…',
  annoncerEnvoye: 'Merci, ton message est bien arrivé. On te répond par courriel.',
  annoncerErreur: 'L’envoi n’a pas marché. Réessaie dans un instant.',
  adminAnnonces: 'Annonces',
  adminEncartsTitre: 'Encarts, 30 derniers jours',
  adminEncartsVide: 'Aucun affichage mesuré pour l’instant.',
  adminEncartsColonnes: ['Encart', 'Emplacement', 'Affichages', 'Clics', 'Taux de clic'],
  adminDemandesTitre: (n) => `Demandes d’annonceurs (${n})`,
  adminDemandesVide: 'Aucune demande pour l’instant.',
  menuRechercher: 'Rechercher'
};

//ms comment : The English texts
const EN: Dictionnaire = {
  demos: DEMOS_EN,
  studioPage: STUDIO_PAGE_EN,
  studioSeo: STUDIO_SEO_EN,
  contact: CONTACT_EN,
  premierMorceau: PREMIER_MORCEAU_EN,
  rtfm: RTFM_EN,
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
  sourceSalle: "venue site",
  atlasResultats: (n) => `${n.toLocaleString("en-CA")} result${n !== 1 ? "s" : ""}`,
  atlasReinitialiser: "Reset",
  atlasTriSelection: "Editorial",
  atlasTriSoirees: "Nights",
  atlasTriCapacite: "Capacity",
  atlasTriLabel: "Sort clubs",
  atlasToutesVillesCourt: "All",
  atlasSelectionBadge: "Editorial selection",
  atlasDates2027: "2027 dates",
  atlasAvecSoirees: "Upcoming nights",
  atlasTousMois: "All months",
  atlasTousStyles: "All styles",
  atlasEffacerRecherche: "Clear search",
  atlasAutresLieuxAfficher: (n) => `+ More places on map (${n.toLocaleString("en-CA")})`,
  atlasAutresLieuxMasquer: (n) => `Hide extra places (${n.toLocaleString("en-CA")})`,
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
  coursStudioTitre: 'Start in Sonaa Studio',
  coursStudio: 'The SONAA app, for Mac and Windows, comes with at least four ready-made clips in this style, from bass to melody, each with its instrument and effects, all in the same key.',
  coursStudioLien: 'Discover Sonaa Studio',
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
  choixDuTheme: 'Appearance',
  themeSombre: 'Dark',
  themeClair: 'Cream',
  themeSombreAide: 'Switch to dark Retro theme',
  themeClairAide: 'Switch to cream Retro theme',
  labelsChercher: 'Search a label',
  labelsEffacerRecherche: 'Clear search',
  labelsCarteLegende: 'Labels per city',
  labelsFiltreResultats: (n) => `${n.toLocaleString('en-CA')} label${n === 1 ? '' : 's'} shown`,
  labelsReinitialiser: 'Show all',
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
  prenom: 'First name',
  nomFamille: 'Last name',
  identiteRequise: 'Please enter your first and last name.',
  villeRequise: 'Please choose your city from the list.',
  nomArtisteFacultatif: 'Artist or DJ name (optional)',
  exempleArtiste: 'e.g. DJ Nova',
  identiteTitre: 'Complete your profile',
  identiteTexte: 'Your first name, last name and city to personalize your account and help with support.',
  continuer: 'Continue',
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
  creerCompteUsage: 'Your name, email address and a password of at least 8 characters, that is all. No email to confirm.',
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
  adminNomComplet: 'Full name',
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
  adminSeo: 'SEO',
  seoAdmin: {
    titre: 'SEO & Sonaa Studio tracking',
    note: 'Built from existing site analytics without cookies. Direct visits from Singapore and known datacenter cities are isolated below.',
    humains: 'Estimated human visitors',
    humainsNote: (total) => `out of ${total} total visitors`,
    robots: 'Probable bots',
    visitesStudio: 'Sonaa Studio visitors',
    vuesDetail: (vues) => `${vues} page views`,
    clicsBandes: 'Studio strip clicks',
    inscriptions: 'Beta signups',
    inscriptionsTotal: (total) => `${total} total`,
    parSource: 'Visits by source',
    parSortePage: 'Visits by page type',
    visiteursDetail: (n) => `(${n} visitors)`,
    bandesTitre: 'Sonaa Studio strips by page type',
    bandesVide: 'No strip impressions recorded in this window.',
    colPage: 'Page type',
    colAff: 'Impressions',
    colClics: 'Clicks',
    colTaux: 'CTR',
    robotsTitre: 'Isolated probable bots',
    robotsNote: (directes) => `${directes} direct sessions in this window. Singapore and known datacenter cities are separated from the human estimate.`,
    robotsVide: 'No datacenter city flagged in this window.',
    colVille: 'City',
    colPays: 'Country',
    colVisiteurs: 'Visitors',
    sortes: {
      accueil: 'Home',
      calendrier: 'Calendar',
      ville: 'City events',
      lieux: 'Clubs & festivals',
      club: 'Club',
      festival: 'Festival',
      styles: 'Styles',
      style: 'Style',
      labels: 'Labels',
      label: 'Label',
      machines: 'News & gear',
      machine: 'Gear',
      news: 'News',
      studio: 'Sonaa Studio',
      tracks: 'Tracks',
      autres: 'Other',
    },
  },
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
    'The button starts a 100% free GitHub job: Discogs and Bandcamp releases and labels, artists, ticketing and official venue parties, upcoming festival dates (JSON-LD and official pages), and suggestions for missing festivals, venues and styles from Wikidata, Wikipedia and public maps. Everything lands in a PR to review.',
  refreshQuoi: 'What to refresh',
  refreshPartie: (p) =>
    ({ labels: 'Labels and releases', artistes: 'Artists', calendrier: 'Party calendar', festivals: 'Festivals (dates and new ones)', lieux: 'Clubs and spaces', styles: 'Styles' })[p],
  refreshBouton: 'REFRESH',
  refreshEnCours: 'Refresh running',
  refreshGratuit: '100% free · 0 AI tokens · public sources only',
  refreshToutCocher: 'Select all',
  refreshToutDecocher: 'Clear all',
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
    'Festivals, clubs and spaces, styles found for free on Wikidata, Wikipedia and public maps, and missing from the atlas. Keep or drop each one: your choices are written into the refresh PR, and what you keep gets a full entry in the next session.',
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
  studioPorte: '52 instruments and effects',
  studioPrevenir: 'Sign up for the beta',
  studioPrevenirSujet: 'Sonaa Studio, beta sign-up',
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
    'If you choose a city in your profile or in the calendar list, SONAA’s moderators see it in the list of accounts, with your email address. It is never published, and you can remove it at any time from your profile. Without a chosen city, your account is not linked to any city. If you sign up for the Sonaa Studio beta, SONAA creates your account and puts your email address on the beta list, with the site language, the date and the sentence you agreed to. That list is used for the release announcement and Sonaa Studio news, only the moderators see it, and every email carries an unsubscribe link. Opening Sonaa Studio the first time requires an account; the app keeps what it needs to recognise it on your computer, and sends none of your music except what you publish. During the beta, Sonaa Studio asks SONAA whether it is still open; SONAA then keeps your account, the version of the app and the date it was last opened. If you report a bug from Sonaa Studio, SONAA keeps your message with the app version, your system and your account, to fix it and answer you. If you write through the Contact button, SONAA keeps your message for a year, with the email you leave, the page you were on and the name of your browser. To have your address erased, write to bonjour@sonaa.ca.',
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
  avisLangueRegion: 'Avis de langue',
  avisLangueTexte: 'Cette page est en anglais.',
  avisLangueLien: 'Lire cette page en français',
  avisLangueFermer: 'Fermer cet avis',
  bandeStudioRegion: 'Sonaa Studio',
  bandeStudioDecouvrir: 'Discover Sonaa Studio',
  bandeStudioEssayer: 'Try Sonaa Studio',
  bandeStudioMobileBouton: 'Get the link on your computer',
  bandeStudioEnvoyerDemo: 'Send your demo',
  bandeStudioStyleTitre: (nom) =>
    nom
      ? `Make your own ${nom} loop: the clips are already in Sonaa Studio`
      : 'Make your own loop: clips for all 257 styles are already in Sonaa Studio',
  bandeStudioStyleTexte: 'Ready-to-play clips in this style, with instruments and effects for Mac and Windows.',
  bandeStudioSoireesTitre: 'Do you produce too?',
  bandeStudioCalendrierTexte: 'Write your own tracks in Sonaa Studio, our app for Mac and Windows.',
  bandeStudioClubTexte: 'Build your next club tracks in Sonaa Studio, for Mac and Windows.',
  bandeStudioFestivalTexte: 'Between festivals, write your own tracks in Sonaa Studio, for Mac and Windows.',
  bandeStudioMachineTitre: 'Plug it into Sonaa Studio',
  bandeStudioMachineTexte: (nom) =>
    nom
      ? `Run ${nom}, your MIDI gear and VST3, CLAP or Audio Units plugins inside Sonaa Studio.`
      : 'Run your MIDI gear and VST3, CLAP or Audio Units plugins inside Sonaa Studio.',
  bandeStudioLabelTitre: 'Send your demo',
  bandeStudioLabelTexte: (nom) =>
    nom
      ? `Finish your track in Sonaa Studio, then send your demo to ${nom} and open labels on SONAA.`
      : 'Finish your track in Sonaa Studio, then send your demo to open labels on SONAA.',
  bandeStudioNewsTitre: 'Go from reading to producing',
  bandeStudioNewsTexte: 'Try your ideas in Sonaa Studio, our production app for Mac and Windows.',
  ficheLieuStylesTitre: 'Styles',
  ficheLieuProchaineEditionTitre: 'Next edition',
  ficheLieuSourceAnnonce: 'Announcement source',
  ficheLieuAutresClubs: (ville) => `Other clubs in ${ville}`,
  ficheLieuFestivalsVille: (ville) => `Festivals in ${ville}`,
  ficheLieuAutresFestivals: (pays) => (pays ? `Other festivals in ${pays}` : 'Other festivals'),
  ficheLieuClubsVille: (ville) => `Clubs in ${ville}`,
  ficheLieuTousClubsVille: (ville) => `All clubs in ${ville}`,
  ficheLieuTousFestivals: 'All festivals',
  ficheLieuAtlasComplet: 'Open the full atlas and map',
  ficheLieuVoirFiche: 'View venue page',
  ficheLieuFilClubs: 'Clubs',
  ficheLieuFilFestivals: 'Festivals',
  ficheLieuEditionTermineeTitre: 'Past edition',
  ficheLieuEditionTermineeTexte: (nom, annee) =>
    `The ${annee} edition of ${nom} has ended. The next edition will be listed as soon as it is officially announced.`,
  ficheLieuProchaineEditionTexte: (nom, annee, debut, fin, ville) =>
    debut === fin
      ? `${nom} ${annee} takes place on ${debut} in ${ville}.`
      : `${nom} ${annee} takes place from ${debut} to ${fin} in ${ville}.`,
  ficheLieuChaqueAnnee: (mois) => `every year in ${mois}`,
  ficheLieuProchainesSoireesAu: (nom) => `Upcoming nights at ${nom}`,
  clubsVilleTitre: (ville) => `Electronic music clubs in ${ville}`,
  clubsVilleTitreSeo: (ville, n) => `${ville} clubs: ${n} techno, house & electronic venues · SONAA`,
  festivalsIndexTitre: 'Techno & electronic music festivals 2027',
  soireesVilleH1: (ville) => `Electronic music events in ${ville}`,
  soireesFamilleH1: (famille, ville) => `${famille} events in ${ville}`,
  soireesVilleTitreSeo: (ville) => `${ville} electronic & EDM events: upcoming nights · SONAA`,
  soireesFamilleTitreSeo: (famille, ville) => `${famille} events in ${ville}: upcoming nights · SONAA`,
  resumeVilleSoirees: (ville, n, jusquAu, releveLe) =>
    n === 1
      ? `1 upcoming electronic music event in ${ville} (${jusquAu}), updated ${releveLe}.`
      : `${n} upcoming electronic music events in ${ville} through ${jusquAu}, updated ${releveLe}.`,
  resumeFamilleSoirees: (famille, ville, n, jusquAu, releveLe) =>
    n === 1
      ? `1 upcoming ${famille.toLowerCase()} event in ${ville} (${jusquAu}), updated ${releveLe}.`
      : `${n} upcoming ${famille.toLowerCase()} events in ${ville} through ${jusquAu}, updated ${releveLe}.`,
  lieuCapacitePersonnes: (n) => `${n.toLocaleString('en-CA')} capacity`,
  ficheLieuTitreClub: (nom, nature, ville) => `${nom}, ${nature} in ${ville} · SONAA`,
  ficheLieuTitreFestival: (nom, ville) => `${nom}: electronic festival in ${ville} · SONAA`,
  ficheLieuTitreFestivalDate: (nom, annee, ville) => `${nom} ${annee} (${ville}): dates and info · SONAA`,
  ficheLieuNatureClub: 'club',
  ficheLieuNatureSalle: 'concert venue',
  ficheLieuTousLesClubs: 'All clubs',
  stylesIndexTitreSeo: 'Electronic music genres: 257 styles, years, BPM & origins · SONAA',
  stylesFamilleTitreSeo: (famille, nb) => `${famille}: ${nb} genres, their history and how to produce them · SONAA`,
  stylesIndexH1: 'Electronic music genres',
  stylesTableauTitre: 'All 257 genres at a glance',
  stylesTableauFiltre: 'Filter by genre, family or city...',
  stylesColGenre: 'Genre',
  stylesColFamille: 'Family',
  stylesColAnnee: 'Year',
  stylesColBpm: 'BPM',
  stylesColOrigine: 'Origin',
  motifBatterieTitre: 'Drum pattern',
  motifEcouter: 'Play pattern',
  motifArreter: 'Stop',
  styleFestivalsTitre: 'Festivals featuring this style',
  styleSoireesLien: 'Browse upcoming events',
  dateAVenir: 'date TBA',
  festivals2027ParPays: '2027 festivals by country',
  festivals2027ParMois: '2027 festivals by month',
  festivals2027TitrePays: (pays, n) => `Techno & electronic festivals 2027 (${pays}): ${n} verified dates · SONAA`,
  festivals2027TitreMois: (mois, n) => `Techno & electronic festivals in ${mois}: ${n} verified dates · SONAA`,
  festivals2027H1Pays: (pays) => `Electronic festivals 2027: ${pays}`,
  festivals2027H1Mois: (mois) => `Electronic festivals in ${mois}`,
  festivals2027DatesVerifiees: 'Verified 2027 dates',
  festivals2027AutresPays: 'More festivals in this country (date TBA)',
  festivalsIndexTitreSeo: (n) => `Techno & electronic music festivals 2027: ${n} verified dates · SONAA`,
  menuSectionEspace: 'Account & tools',
  menuSectionLegal: 'Legal information',
  encartMention: (annonceur) => `Ad · ${annonceur}`,
  encartLibreMention: 'Ad space available',
  encartLibreTexte: 'Your shop, label or party here, in front of the people who produce, mix and go out.',
  encartLibreLien: 'Advertise on SONAA',
  encartAffilieMention: (boutique) => `Partner pick · ${boutique}`,
  encartAffilieAvis: 'Affiliate link: a purchase earns SONAA a small commission, at no extra cost to you.',
  encartAnnoncerIci: 'Advertise here',
  encartAffilieTitre: {
    'accueil-promos': 'Plugin and synth deals for producers',
    'cours-promos': 'Plugins and synths to build the sound',
    'calendrier-sorties': 'Protect your ears before the night out',
  },
  encartAffilieTitreSujet: {
    'cours-outil': (sujet) => `Find ${sujet}`,
    'marque-plugin': (sujet) => `${sujet} plugins`,
    'marque-machine': (sujet) => `Find ${sujet} gear`,
  },
  encartAffilieTexte: {
    'accueil-promos': 'Current deals on virtual instruments, effects and sound packs.',
    'cours-outil': 'Compare new and used listings to round out your setup.',
    'cours-promos': 'Virtual instruments, effects and sound packs currently on offer for your tracks.',
    'marque-plugin': 'Browse licences, upgrades and current deals at Plugin Boutique.',
    'marque-machine': 'Browse new and used listings for this brand and its gear.',
    'calendrier-sorties': 'High-fidelity concert earplugs to enjoy the sound system without ringing ears.',
  },
  encartAffilieBouton: (boutique) => `Shop at ${boutique}`,
  encartAffilieSecondaire: {
    reverb: 'Also on Reverb',
    amazon: 'Also on Amazon',
    pluginboutique: 'Also on Plugin Boutique',
  },
  encartAffilieSecondaireDj: 'DJ headphones on Reverb',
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

//ms comment : The texts in the language of the site
export const t: Dictionnaire = langue === 'en' ? EN : FR;

/* L'attribut de langue du document suit, sinon les lecteurs d'ecran
   prononcent l'anglais avec la phonetique francaise. */
if (typeof document !== 'undefined') {
  document.documentElement.lang = langue;
}
