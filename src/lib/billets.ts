/* CE QUE LES PAGES DE LA BILLETTERIE DEMANDENT A LA PASSERELLE. Voir
 * worker/src/billetterie.ts et docs/adr/ADR-129-billetterie.md. */

import type { ActionPorte, BilletDeLaListe, GenreType, Invite, QuestionSaisie, StatutEvenement } from './billetterie.ts';
import { supabase } from './supabase.ts';

//ms comment : Address of the ticket server
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev/api/billetterie';

//ms comment : A kind of ticket, as the buyer sees it
export interface TypePublic {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreType;
  /** Ce que paie l'acheteur, tout inclus. Pour un prix libre : le minimum. */
  //ms comment : Price
  readonly prix: number;
  /** La part de frais de service comprise dans le prix, quand
      l'organisateur les ajoute a son prix. */
  //ms comment : Part of the fee included in the price
  readonly frais: number;
  //ms comment : True when the buyer chooses the price
  readonly prix_libre: boolean;
  //ms comment : Number of places
  readonly places: number;
  //ms comment : Smallest value
  readonly min: number;
  //ms comment : Largest value
  readonly max: number;
  /** En vente a partir de cette date ; nul s'il l'est deja. */
  //ms comment : Date when the sale opens, null when it is open
  readonly bientot: string | null;
  /** Le rabais du code tape, par unite, en cents. */
  //ms comment : Discount
  readonly rabais: number;
  //ms comment : Tickets left
  readonly restant: number;
}

//ms comment : An event, as the buyer sees it
export interface EvenementPublic {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Identifier of the party
  readonly soiree_id: string | null;
  //ms comment : Title
  readonly titre: string;
  //ms comment : City
  readonly ville: string;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Start
  readonly debut: string;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Organizer
  readonly organisateur: string;
  //ms comment : True when taxes are included
  readonly taxes: boolean;
  //ms comment : True when there is a waiting list
  readonly attente: boolean;
  //ms comment : First date, when the event was moved
  readonly reporte_de: string | null;
  //ms comment : Questions asked to the buyer
  readonly questions: readonly QuestionSaisie[];
  //ms comment : True when each ticket carries a name
  readonly noms_par_billet: boolean;
  //ms comment : Conditions of the event
  readonly conditions: string | null;
  //ms comment : True when the person accepts the newsletter
  readonly infolettre: boolean;
  //ms comment : Code
  readonly code: { code: string; valide: boolean } | null;
  //ms comment : Ticket types
  readonly types: readonly TypePublic[];
  //ms comment : Other dates of the same event
  readonly autres_dates: readonly { id: string; debut: string }[];
}

//ms comment : A ticket, as its owner sees it
export interface BilletPublic {
  //ms comment : Code
  readonly code: string;
  //ms comment : Event it belongs to
  readonly evenement: string;
  //ms comment : Kind of item
  readonly type: string;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreType;
  //ms comment : First date, when the event was moved
  readonly reporte_de: string | null;
  //ms comment : State of the event
  readonly statut_soiree: StatutEvenement;
  //ms comment : Price
  readonly prix: number;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Current status
  readonly statut: 'valide' | 'annule' | 'transfere';
  //ms comment : When the ticket was scanned, null if never
  readonly scanne: string | null;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Start
  readonly debut: string;
  //ms comment : City
  readonly ville: string;
  //ms comment : Organizer
  readonly organisateur: string;
  //ms comment : GST number, the federal tax
  readonly tps: string | null;
  //ms comment : QST number, the Quebec tax
  readonly tvq: string | null;
  //ms comment : True when it can be given to somebody
  readonly transferable: boolean;
}

//ms comment : A kind of ticket, as the organizer sees it
export interface TypeOrganisateur {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreType;
  //ms comment : Price
  readonly prix: number;
  //ms comment : True when the buyer chooses the price
  readonly prix_libre: boolean;
  //ms comment : Quantity
  readonly quantite: number;
  //ms comment : Tickets sold
  readonly vendus: number;
  //ms comment : Number of places
  readonly places: number;
  //ms comment : When the sale starts
  readonly debut_vente: string | null;
  //ms comment : When the sale ends
  readonly fin_vente: string | null;
  //ms comment : Smallest value
  readonly min: number;
  //ms comment : Largest value
  readonly max: number;
  //ms comment : True when it needs a promo code to be seen
  readonly cache: boolean;
  /** L'identifiant du palier precedent. */
  //ms comment : Kind that must be sold out before this one opens
  readonly apres: string | null;
  //ms comment : Which one is active
  readonly actif: boolean;
}

//ms comment : A promo code, as the organizer sees it
export interface CodeOrganisateur {
  //ms comment : Code
  readonly code: string;
  //ms comment : Discount in percent
  readonly rabais_pc: number;
  //ms comment : Discount as a fixed amount
  readonly rabais_fixe: number;
  //ms comment : Largest value
  readonly max: number | null;
  //ms comment : How many times it was used
  readonly utilises: number;
  //ms comment : End
  readonly fin: string | null;
  //ms comment : Ticket types
  readonly types: readonly string[] | null;
  //ms comment : True when the code unlocks a hidden ticket
  readonly debloque: boolean;
}

//ms comment : An event, as the organizer sees it
export interface EvenementOrganisateur {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Identifier of the party
  readonly soiree_id: string | null;
  //ms comment : Title
  readonly titre: string;
  //ms comment : City
  readonly ville: string;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Start
  readonly debut: string;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Current status
  readonly statut: StatutEvenement;
  //ms comment : Number of people the place can hold
  readonly capacite: number | null;
  //ms comment : True when a waiting list opens once sold out
  readonly liste_attente: boolean;
  //ms comment : True when tickets are sold at the door
  readonly vente_porte: boolean;
  //ms comment : True when a reminder is sent before the event
  readonly rappel: boolean;
  //ms comment : Key of the door
  readonly cle_scan: string;
  //ms comment : Questions asked to the buyer
  readonly questions: readonly QuestionSaisie[];
  //ms comment : True when each ticket carries a name
  readonly noms_par_billet: boolean;
  //ms comment : Conditions of the event
  readonly conditions: string | null;
  //ms comment : True when the person accepts the newsletter
  readonly infolettre: boolean;
  //ms comment : Message added to the purchase email
  readonly message_achat: string | null;
  //ms comment : True when the buyer pays the fees
  readonly frais_acheteur: boolean;
  //ms comment : Tickets kept aside
  readonly retenues: number;
  //ms comment : When the event becomes public
  readonly publier_le: string | null;
  //ms comment : First date, when the event was moved
  readonly reporte_de: string | null;
  //ms comment : Series the event belongs to
  readonly serie: string | null;
  //ms comment : Ticket types
  readonly types: readonly TypeOrganisateur[];
  //ms comment : Promo codes
  readonly codes: readonly CodeOrganisateur[];
  //ms comment : Links
  readonly liens: readonly { code: string; nom: string; vues: number }[];
  //ms comment : Tickets sold
  readonly vendus: number;
  //ms comment : Number of guests
  readonly invites: number;
  //ms comment : Number of tickets sold at the door
  readonly porte: number;
  //ms comment : Number of tickets added by hand
  readonly manuel: number;
  //ms comment : Number of extras sold
  readonly extras: number;
  //ms comment : Number of people already in
  readonly entres: number;
  //ms comment : Money taken online, in cents
  readonly brut: number;
  //ms comment : Money taken at the door, in cents
  readonly porte_montant: number;
  //ms comment : Money of the sales added by hand, in cents
  readonly manuel_montant: number;
  //ms comment : Donations
  readonly dons: number;
  //ms comment : Commission kept by the site
  readonly commission: number;
  //ms comment : True when there is a waiting list
  readonly attente: number;
  //ms comment : People waiting who were not told yet
  readonly attente_a_prevenir: number;
  //ms comment : Number of purchases not finished
  readonly paniers: number;
}

//ms comment : Where a ticket comes from
export type Source = 'en_ligne' | 'invite' | 'porte' | 'manuel';

//ms comment : A ticket inside an order
export interface BilletDeCommande {
  //ms comment : Code
  readonly code: string;
  //ms comment : Kind of item
  readonly type: string;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreType;
  //ms comment : Price
  readonly prix: number;
  //ms comment : Current status
  readonly statut: 'valide' | 'annule' | 'transfere';
  //ms comment : When the ticket was scanned, null if never
  readonly scanne: string | null;
  //ms comment : Name on the ticket
  readonly detenteur: string;
}

//ms comment : An order, as the organizer sees it
export interface CommandeOrganisateur {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : When it was created
  readonly cree: string;
  //ms comment : When it was paid, null if not yet
  readonly payee: string | null;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Email address
  readonly courriel: string | null;
  //ms comment : Where this comes from
  readonly source: Source;
  //ms comment : Current status
  readonly statut: 'payee' | 'remboursee';
  //ms comment : Amount of money
  readonly montant: number;
  //ms comment : Discount
  readonly rabais: number;
  //ms comment : Promo code used
  readonly code_promo: string | null;
  //ms comment : Commission kept by the site
  readonly commission: number;
  //ms comment : Money paid back, in cents
  readonly rembourse: number;
  //ms comment : Person who scans at the door
  readonly portier: string | null;
  /** Payee par Stripe : un remboursement passe par la carte. */
  //ms comment : True when it was paid by card
  readonly carte: boolean;
  //ms comment : Web link
  readonly lien: string | null;
  //ms comment : Answers of the buyer
  readonly reponses: readonly { q: string; r: string }[] | null;
  //ms comment : True when the person accepts the newsletter
  readonly infolettre: boolean;
  //ms comment : Note
  readonly note: string | null;
  //ms comment : Donations
  readonly dons: number;
  //ms comment : Tickets
  readonly billets: readonly BilletDeCommande[];
}

//ms comment : A purchase that was not finished
export interface Panier {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : When it was created
  readonly cree: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Amount of money
  readonly montant: number;
  //ms comment : Date of the reminder, null when none was sent
  readonly relance: string | null;
  //ms comment : What was in it
  readonly lignes: readonly { nom: string; quantite: number }[];
}

//ms comment : The numbers of an event
export interface Rapport {
  //ms comment : Ticket types
  readonly types: readonly { nom: string; genre: GenreType; quantite: number; places: number; invites: boolean; billets: number; entres: number; montant: number }[];
  //ms comment : Links
  readonly liens: readonly { code: string; nom: string; vues: number; actif: boolean; commandes: number; billets: number; montant: number }[];
  //ms comment : Number of days, or the days
  readonly jours: readonly { jour: string; billets: number; montant: number }[];
  //ms comment : Entries
  readonly entrees: readonly { quart: string; entrees: number }[];
  //ms comment : Sources used
  readonly sources: readonly { source: Source; billets: number; montant: number }[];
  //ms comment : Promo codes
  readonly codes: readonly { code: string; utilises: number; max: number | null; rabais: number }[];
  //ms comment : Money paid back, in cents
  readonly remboursements: number;
}

//ms comment : Everything the organizer page needs
export interface EtatOrganisateur {
  //ms comment : Organizer
  readonly organisateur: { nom: string; courriel: string; branche: boolean; pret: boolean; tps: string | null; tvq: string | null; notifier: boolean } | null;
  //ms comment : Events
  readonly evenements: readonly EvenementOrganisateur[];
  //ms comment : True when payments are ready
  readonly paiement: boolean;
  /** Vrai quand un compte Stripe existant peut etre branche (OAuth). */
  //ms comment : True when an existing Stripe account can be linked
  readonly existant?: boolean;
}

//ms comment : An error sent by the ticket server
export class ErreurBillets extends Error {
  //ms comment : Keeps the code and the status of the error
  constructor(
    readonly code: string,
    readonly statut: number
  ) {
    super(code);
  }
}

//ms comment : Reads an answer, or raises its error
async function lire<T>(r: Response): Promise<T> {
  const j = (await r.json().catch(() => null)) as (T & { erreur?: string }) | null;
  if (!r.ok || !j) throw new ErreurBillets(j?.erreur ?? String(r.status), r.status);
  return j;
}

//ms comment : Headers that prove who is signed in
async function connecte(): Promise<Record<string, string>> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) throw new ErreurBillets('connexion requise', 401);
  return { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' };
}

//ms comment : Sends data to the ticket server
const poster = (route: string, corps: unknown, h: Record<string, string> = { 'Content-Type': 'application/json' }, signal?: AbortSignal) =>
  fetch(`${PASSERELLE}/${route}`, { method: 'POST', headers: h, body: JSON.stringify(corps), ...(signal ? { signal } : {}) });

//ms comment : Reads an event to buy tickets
export const evenementPublic = async (q: { id: string; code?: string; ref?: string } | { soiree: string }): Promise<{ evenement: EvenementPublic | null; paiement: boolean }> =>
  lire(await fetch(`${PASSERELLE}/evenement?${new URLSearchParams(q).toString()}`));

//ms comment : Adds somebody to the waiting list
export const attendre = async (a: { evenement: string; nom: string; courriel: string; langue: string; motif: 'complet' | 'ouverture' }): Promise<void> => {
  await lire(await poster('attente', a));
};

/** Payer sur son telephone une vente composee par la porte. */
//ms comment : Pays on a phone a sale started at the door
export const payerALaPorte = async (commande: string): Promise<{ url?: string; payee?: boolean }> => lire(await fetch(`${PASSERELLE}/payer?commande=${commande}`));

//ms comment : Gives a ticket to somebody
export const transferer = async (t: { code: string; nom: string; courriel: string; langue: string }): Promise<{ code: string }> => lire(await poster('billet/transferer', t));

//ms comment : Sends the lost tickets again by email
export const retrouver = async (courriel: string, langue: string): Promise<void> => {
  await lire(await poster('retrouver', { courriel, langue }));
};

//ms comment : Sends an order
export const commander = async (c: unknown): Promise<{ url?: string; gratuit?: boolean; billets?: { code: string; type: string }[] }> => lire(await poster('commander', c));

//ms comment : Asks whether an order was paid
export const confirmer = async (session: string, compte: string): Promise<{ payee: boolean }> => lire(await poster('confirmer', { session, compte }));

//ms comment : Reads a ticket
export const billetPublic = async (code: string): Promise<{ billet: BilletPublic }> => lire(await fetch(`${PASSERELLE}/billet?code=${encodeURIComponent(code)}`));

//ms comment : Reads everything the organizer page needs
export const etatOrganisateur = async (): Promise<EtatOrganisateur> => lire(await fetch(`${PASSERELLE}/organisateur`, { headers: await connecte() }));

//ms comment : Saves the identity of the organizer
export const enregistrerOrganisateur = async (o: { nom: string; courriel: string; tps: string; tvq: string; notifier: boolean }): Promise<void> => {
  await lire(await poster('organisateur', o, await connecte()));
};

//ms comment : Starts the creation of a Stripe account
export const brancherStripe = async (): Promise<{ url: string }> => lire(await poster('organisateur/connecter', {}, await connecte()));
//ms comment : Starts the link with an existing Stripe account
export const brancherStripeExistant = async (): Promise<{ url: string }> => lire(await poster('organisateur/existant', {}, await connecte()));

//ms comment : Saves an event
export const enregistrerEvenement = async (e: unknown): Promise<{ id: string }> => lire(await poster('evenement', e, await connecte()));

//ms comment : Makes a new key for the door
export const nouvelleCle = async (evenement: string): Promise<{ cle: string }> => lire(await poster('evenement/cle', { evenement }, await connecte()));

//ms comment : Cancels an event and pays people back
export const annulerSoiree = async (evenement: string): Promise<{ rembourses: number; restants: number }> => lire(await poster('evenement/annuler', { evenement }, await connecte()));

//ms comment : Reads a list of the organizer
const lireOrg = async <T>(route: string, evenement: string): Promise<T> =>
  (await lire<{ donnees: T }>(await fetch(`${PASSERELLE}/${route}?evenement=${evenement}`, { headers: await connecte() }))).donnees;

//ms comment : Reads the orders
export const commandes = (evenement: string): Promise<CommandeOrganisateur[]> => lireOrg('commandes', evenement);
//ms comment : Reads the waiting list
export const listeAttente = (evenement: string): Promise<{ nom: string; courriel: string; cree: string; prevenu: string | null; motif: 'complet' | 'ouverture' }[]> =>
  lireOrg('attente', evenement);
//ms comment : Reads the numbers of an event
export const rapport = (evenement: string): Promise<Rapport> => lireOrg('rapport', evenement);
//ms comment : Reads the purchases not finished
export const paniers = (evenement: string): Promise<Panier[]> => lireOrg('paniers', evenement);

//ms comment : Changes the name, the email or the note of an order
export const modifierCommande = async (commande: string, nom: string, courriel: string | null, note: string): Promise<void> => {
  await lire(await poster('commande/modifier', { commande, nom, courriel, note }, await connecte()));
};
//ms comment : Adds a sale by hand
export const commandeManuelle = async (c: { evenement: string; type: string; quantite: number; nom: string; courriel: string | null; montant: number; langue: string; envoyer: boolean }): Promise<{ billets: number }> =>
  lire(await poster('commande/manuelle', c, await connecte()));
//ms comment : Sends a reminder for a purchase not finished
export const relancer = async (commande: string): Promise<void> => {
  await lire(await poster('commande/relancer', { commande }, await connecte()));
};
//ms comment : Moves an event to another date
export const reporter = async (evenement: string, debut: string): Promise<{ prevenus: number }> => lire(await poster('evenement/reporter', { evenement, debut }, await connecte()));
//ms comment : Sends the tickets of an order again
export const renvoyer = async (commande: string): Promise<void> => {
  await lire(await poster('commande/renvoyer', { commande }, await connecte()));
};
//ms comment : Pays back an order, or one ticket of it
export const rembourser = async (evenement: string, commande: string, code: string | null): Promise<void> => {
  await lire(await poster('commande/rembourser', { evenement, commande, code }, await connecte()));
};
//ms comment : Adds guests
export const inviter = async (evenement: string, invites: readonly Invite[], langue: string, envoyer: boolean): Promise<{ ajoutes: number; billets: number }> =>
  lire(await poster('invites', { evenement, invites, langue, envoyer }, await connecte()));
//ms comment : Tells the people on the waiting list
export const prevenirAttente = async (evenement: string): Promise<{ prevenus: number }> => lire(await poster('attente/prevenir', { evenement }, await connecte()));
//ms comment : Writes to the buyers
export const ecrireParticipants = async (m: { evenement: string; sujet: string; texte: string; type: string | null }): Promise<{ envoyes: number; coupes: number }> =>
  lire(await poster('message', m, await connecte()));

/** Le CSV, telecharge par le navigateur. */
//ms comment : Downloads the list as a table
export async function exporter(evenement: string, nom: string): Promise<void> {
  const r = await fetch(`${PASSERELLE}/export?evenement=${evenement}`, { headers: await connecte() });
  if (!r.ok) throw new ErreurBillets(String(r.status), r.status);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await r.blob());
  a.download = `${nom.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}-billets.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

//ms comment : A kind of ticket, as the door sees it
export interface TypePorte {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Style (identifier or full entry)
  readonly genre?: GenreType;
  /** Le prix encaisse par la porte elle-meme. */
  //ms comment : Price
  readonly prix: number;
  /** Le prix paye par carte sur le telephone de l'acheteur (frais compris
      quand l'organisateur les ajoute). */
  //ms comment : Price by card on the phone of the buyer
  readonly carte?: number;
  //ms comment : Number of places
  readonly places: number;
  //ms comment : Tickets left
  readonly restant: number;
}

//ms comment : What the door receives from the server
export interface ListePorte {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Start
  readonly debut: string;
  /** L'heure de la base : la prochaine liste ne demande que ce qui a change
      depuis. */
  //ms comment : Current time
  readonly maintenant?: string;
  /** Faux : seulement ce qui a change depuis la liste precedente. */
  //ms comment : False when only the changes are given
  readonly complete?: boolean;
  //ms comment : True when tickets are sold at the door
  readonly vente_porte?: boolean;
  /** La porte peut faire payer par carte sur le telephone de l'acheteur. */
  //ms comment : True when the door can take cards
  readonly carte?: boolean;
  //ms comment : Number of people the place can hold
  readonly capacite?: number | null;
  //ms comment : Ticket types
  readonly types?: readonly TypePorte[];
  //ms comment : Tickets
  readonly billets: readonly BilletDeLaListe[];
}

//ms comment : Reads the list of the door
export async function listePorte(evenement: string, cle: string, depuis?: string | null): Promise<ListePorte> {
  const q = new URLSearchParams({ evenement, cle });
  if (depuis) q.set('depuis', depuis);
  return lire(await fetch(`${PASSERELLE}/scan/liste?${q.toString()}`));
}

/** `entree` : l'heure de l'entree qu'on annule. La base n'efface que
    celle-la : une autre porte a pu faire entrer le billet entre-temps. */
//ms comment : Takes back an entry
export const annulerEnLigne = async (s: { evenement: string; cle: string; code: string; portier: string; quand: string; entree?: string | null }): Promise<{ annule: boolean }> =>
  lire(await poster('scan/annuler', s));

//ms comment : Sells tickets at the door for cash
export const vendreALaPorte = async (v: { evenement: string; cle: string; type: string; quantite: number; nom: string; portier: string }): Promise<{ montant: number; billets: number }> =>
  lire(await poster('scan/vente', v));

//ms comment : Starts a sale by card at the door
export const vendreParCarte = async (v: { evenement: string; cle: string; type: string; quantite: number; nom: string; portier: string }): Promise<{ commande: string; montant: number; lien: string }> =>
  lire(await poster('scan/carte', v));

//ms comment : Asks whether that sale was paid
export const etatVenteParCarte = async (evenement: string, cle: string, commande: string): Promise<{ statut: 'ouverte' | 'payee' | 'expiree' | 'remboursee'; montant: number; billets: number }> =>
  lire(await fetch(`${PASSERELLE}/scan/carte?${new URLSearchParams({ evenement, cle, commande }).toString()}`));

//ms comment : Answer to a scan
export interface ReponseScan {
  //ms comment : What the scan gave
  readonly resultat: 'entre' | 'deja' | 'annule' | 'inconnu';
  //ms comment : Kind of item
  readonly type: string | null;
  //ms comment : Name
  readonly nom: string | null;
  //ms comment : When the ticket was scanned, null if never
  readonly scanne: string | null;
  //ms comment : Person who let the ticket in
  readonly par: string | null;
  //ms comment : Style (identifier or full entry)
  readonly genre?: GenreType | null;
}

//ms comment : Sends a scan to the server
export const scannerEnLigne = async (s: { evenement: string; cle: string; code: string; portier: string; quand: string }, signal?: AbortSignal): Promise<ReponseScan> =>
  lire(await poster('scan', s, undefined, signal));

/* LA PORTE GARDEE DANS LE TELEPHONE : la cle, le nom du portier, la liste et
   les entrees pas encore envoyees. Sans stockage (navigation privee), la
   porte marche en ligne seulement. */
//ms comment : What the phone keeps of the door
export interface PorteGardee {
  //ms comment : Event it belongs to
  readonly evenement: string;
  //ms comment : Key used to compare or find it
  readonly cle: string;
  //ms comment : Person who scans at the door
  readonly portier: string;
  //ms comment : The list, null before the first reading
  readonly liste: ListePorte | null;
  //ms comment : Date of the last reading
  readonly majA: string | null;
  //ms comment : True while something is waiting
  readonly enAttente: readonly ActionPorte[];
}

//ms comment : Where it is kept in the phone
const CLE_PORTE = 'sonaa-porte';

//ms comment : Reads what the phone kept
export function porteGardee(): PorteGardee | null {
  try {
    const brut = localStorage.getItem(CLE_PORTE);
    return brut ? (JSON.parse(brut) as PorteGardee) : null;
  } catch {
    return null;
  }
}

//ms comment : Keeps it in the phone
export function garderPorte(p: PorteGardee): void {
  try {
    localStorage.setItem(CLE_PORTE, JSON.stringify(p));
  } catch {
    /* rien a faire : la porte marche en ligne */
  }
}
