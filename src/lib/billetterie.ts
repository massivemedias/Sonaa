/* LA BILLETTERIE, la partie qui ne depend de rien. Voir
 * docs/adr/ADR-129-billetterie.md et la migration 20261207120000.
 *
 * Des fonctions pures, partagees par la passerelle (worker/src/billetterie.ts)
 * et par les pages, et testees ici : lire ce qu'envoie un acheteur ou un
 * organisateur, ecrire la session de paiement chez Stripe, verifier la
 * signature d'un webhook, et decider a la porte sans reseau.
 *
 * LA REGLE D'ARGENT. Le prix affiche est TOUT INCLUS, et l'acheteur paie ce
 * prix, rien de plus (Loi sur la protection du consommateur, art. 224).
 * Par defaut, la commission de SONAA est prise sur le prix de
 * l'organisateur. S'il choisit de la faire payer a l'acheteur, elle
 * s'ajoute a son prix AVANT l'affichage : le prix montre la comprend deja,
 * avec la mention de la part de frais. Le paiement est une charge directe
 * sur le compte Stripe de l'organisateur, et SONAA y preleve sa commission
 * par `application_fee_amount`. */

//ms comment : How the fee of the site is counted
export interface Tarif {
  /** En points de base : 250 = 2,5 %. */
  //ms comment : Share of the price, in hundredths of a percent
  readonly pourcentage_pb: number;
  /** En cents. */
  //ms comment : Fixed part, in cents
  readonly fixe: number;
  /** En cents, par billet. */
  //ms comment : Highest amount allowed
  readonly plafond: number;
}

/** Le tarif de depart, le meme que la ligne de `tarif_billetterie`. Il ne
    sert qu'a l'affichage : la base calcule la commission qui compte. */
//ms comment : The fee at the start
export const TARIF_DEPART: Tarif = { pourcentage_pb: 250, fixe: 35, plafond: 300 };

/** La commission de SONAA sur UN billet, en cents. Rien sur un billet
    gratuit, jamais plus que le plafond ni que la moitie du prix. */
//ms comment : Fee of the site on one ticket, in cents
export function commission(prix: number, tarif: Tarif = TARIF_DEPART): number {
  if (!Number.isFinite(prix) || prix <= 0) return 0;
  return Math.min(tarif.plafond, Math.floor(prix / 2), Math.round((prix * tarif.pourcentage_pb) / 10000) + tarif.fixe);
}

/** Ce que Stripe prend au Canada sur une carte canadienne : 2,9 % + 0,30 $
    par paiement. Une estimation pour le tableau de bord, pas une facture. */
//ms comment : Guess of what Stripe takes on a payment, in cents
export function fraisStripeEstimes(montant: number): number {
  return montant > 0 ? Math.round(montant * 0.029) + 30 : 0;
}

/** Les taxes contenues dans un prix tout inclus, quand l'organisateur est
    inscrit : TPS 5 %, TVQ 9,975 %. */
//ms comment : Taxes contained in a price
export function taxesIncluses(prix: number): { tps: number; tvq: number } {
  const avant = prix / 1.14975;
  return { tps: Math.round(avant * 0.05), tvq: Math.round(avant * 0.09975) };
}

//ms comment : Writes an amount in dollars
export const dollars = (cents: number, locale = 'fr-CA'): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'CAD' }).format(cents / 100);

/* ═══ CE QU'ON LIT ═══ */

//ms comment : Shape of an identifier
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
//ms comment : Shape of an email
const COURRIEL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
//ms comment : Shape of the identifier of a city
const VILLE = /^[a-z0-9-]{2,60}$/;
//ms comment : Shape of the code of a ticket
const CODE = /^[0-9a-f]{24}$/;

//ms comment : Whether a text is an identifier
export const uuidValide = (x: unknown): x is string => typeof x === 'string' && UUID.test(x);

/** Un identifiant sans ses tirets, pour les codes QR : le lien de vente
    tient alors dans un code de version 4 (62 octets au plus). */
//ms comment : Identifier without its dashes, for a lighter QR code
const uuidCourt = (id: string): string => id.replace(/-/g, '');
/** L'inverse : 32 chiffres hexadecimaux redeviennent un identifiant. */
//ms comment : Reads an identifier, with or without its dashes
export function uuidDeLAdresse(x: string | undefined): string | null {
  if (!x) return null;
  if (UUID.test(x)) return x;
  const m = /^([0-9a-f]{8})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{12})$/.exec(x);
  return m ? m.slice(1).join('-') : null;
}
//ms comment : Link to buy tickets
export const lienDeVente = (id: string, site = 'https://sonaa.ca'): string => `${site}/#/billets/${uuidCourt(id)}`;
/** Le lien de vente d'un promoteur ou d'un canal : ses visites et ses
    ventes se comptent a part. */
//ms comment : The same link, for a promoter
export const lienDeSuivi = (id: string, code: string, site = 'https://sonaa.ca'): string => `${lienDeVente(id, site)}?ref=${code}`;
/** Le lien que la porte montre en code QR pour faire payer par carte sur
    le telephone de l'acheteur : 61 signes, il tient dans un code de
    version 4. */
//ms comment : Link to pay by card a sale started at the door
export const lienDePaiement = (commande: string, site = 'https://sonaa.ca'): string => `${site}/#/billets/p/${uuidCourt(commande)}`;

/** Le code d'un lien de suivi : minuscules, chiffres et tirets, 2 a 30. */
//ms comment : Cleans the code of a tracking link, or null
export function lireCodeLien(x: unknown): string | null {
  if (typeof x !== 'string') return null;
  const c = x.trim().toLowerCase();
  return /^[a-z0-9-]{2,30}$/.test(c) ? c : null;
}
//ms comment : Whether a text is the code of a ticket
export const codeValide = (x: unknown): x is string => typeof x === 'string' && CODE.test(x);
//ms comment : Whether a text is a Stripe account
export const compteValide = (x: unknown): x is string => typeof x === 'string' && /^acct_[A-Za-z0-9]{6,60}$/.test(x);

//ms comment : Cleans a text and cuts it, or null
function texte(x: unknown, max: number): string | null {
  if (typeof x !== 'string') return null;
  const t = x.trim().replace(/\s+/g, ' ');
  return t.length > 0 && t.length <= max ? t : null;
}

//ms comment : One line of an order
export interface LigneCommande {
  //ms comment : Kind of item
  readonly type: string;
  //ms comment : Quantity
  readonly quantite: number;
  /** Seulement pour un prix libre ou un don : ce que l'acheteur choisit de
      payer par unite, en cents. La base le ramene au minimum s'il est plus
      bas. */
  //ms comment : Price
  readonly prix?: number;
  /** Un nom par unite, quand l'organisateur demande un nom sur chaque
      billet. */
  //ms comment : Names
  readonly noms?: readonly string[];
}

//ms comment : An order
export interface Commande {
  //ms comment : Event it belongs to
  readonly evenement: string;
  //ms comment : What is bought
  readonly lignes: readonly LigneCommande[];
  //ms comment : Name
  readonly nom: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Language of the text
  readonly langue: 'fr' | 'en';
  //ms comment : Code
  readonly code: string | null;
  /** Le code du lien de suivi qui a amene l'acheteur. */
  //ms comment : Web link
  readonly lien: string | null;
  /** Une reponse par question de l'organisateur, dans l'ordre. */
  //ms comment : Answers of the buyer
  readonly reponses: readonly string[];
  /** L'acheteur accepte l'infolettre de l'organisateur. */
  //ms comment : True when the person accepts the newsletter
  readonly infolettre: boolean;
  /** L'acheteur a coche les conditions de l'organisateur. */
  //ms comment : True when the buyer accepted the conditions
  readonly accepte: boolean;
}

//ms comment : Most tickets in one order
export const MAX_PAR_COMMANDE = 10;
//ms comment : Whether a text is an email
export const courrielValide = (x: unknown): x is string => typeof x === 'string' && x.length <= 200 && COURRIEL.test(x);

/** Un code promo tel que la base le range : majuscules, chiffres, tiret,
    souligne, 3 a 30 signes. */
//ms comment : Cleans a promo code, or null
export function lireCodePromo(x: unknown): string | null {
  if (typeof x !== 'string') return null;
  const c = x.trim().toUpperCase();
  return /^[A-Z0-9_-]{3,30}$/.test(c) ? c : null;
}

/** La commande d'un acheteur, ou null. Dix billets au plus (et quelques
    dons), une soiree. La base refait chaque controle : ceci ne fait que
    borner ce qui lui est envoye. */
//ms comment : Reads and checks an order, or null
export function lireCommande(brut: unknown): Commande | null {
  if (!brut || typeof brut !== 'object') return null;
  const o = brut as Record<string, unknown>;
  const nom = texte(o['nom'], 120);
  const courriel = texte(o['courriel'], 200)?.toLowerCase() ?? null;
  if (!uuidValide(o['evenement']) || !nom || !courriel || !COURRIEL.test(courriel) || !Array.isArray(o['lignes'])) return null;
  const lignes: LigneCommande[] = [];
  for (const l of o['lignes'].slice(0, 14)) {
    const x = l as Record<string, unknown> | null;
    const q = typeof x?.['quantite'] === 'number' ? Math.floor(x['quantite']) : 0;
    if (!x || !uuidValide(x['type']) || q < 1) continue;
    /* Aucun type ne se vend par plus de dix : la base refuserait. */
    if (q > MAX_PAR_COMMANDE) return null;
    const prix = typeof x['prix'] === 'number' && Number.isFinite(x['prix']) ? Math.max(0, Math.min(500000, Math.round(x['prix']))) : undefined;
    const noms = Array.isArray(x['noms']) ? x['noms'].slice(0, MAX_PAR_COMMANDE).map((n) => (typeof n === 'string' ? n.trim().replace(/\s+/g, ' ').slice(0, 120) : '')) : undefined;
    lignes.push({ type: x['type'], quantite: q, ...(prix === undefined ? {} : { prix }), ...(noms ? { noms } : {}) });
  }
  const total = lignes.reduce((s, l) => s + l.quantite, 0);
  if (total < 1 || total > MAX_PAR_COMMANDE + 4) return null;
  const reponses = Array.isArray(o['reponses']) ? o['reponses'].slice(0, 8).map((r) => (typeof r === 'string' ? r.trim().slice(0, 500) : '')) : [];
  return {
    evenement: o['evenement'],
    lignes,
    nom,
    courriel,
    langue: o['langue'] === 'en' ? 'en' : 'fr',
    code: lireCodePromo(o['code']),
    lien: lireCodeLien(o['lien']),
    reponses,
    infolettre: o['infolettre'] === true,
    accepte: o['accepte'] === true,
  };
}

/** billet : fait entrer. extra : remis a la porte (vestiaire, t-shirt),
    hors capacite. don : un montant libre, sans billet ni commission. */
//ms comment : A ticket, an extra or a gift of money
export type GenreType = 'billet' | 'extra' | 'don';
//ms comment : Those kinds, to check them
const GENRES: readonly GenreType[] = ['billet', 'extra', 'don'];

//ms comment : A kind of ticket typed by the organizer
export interface TypeSaisi {
  //ms comment : Unique identifier
  readonly id: string | null;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreType;
  /** En cents, tout inclus. Pour un prix libre, le minimum. */
  //ms comment : Price
  readonly prix: number;
  //ms comment : True when the buyer chooses the price
  readonly prix_libre: boolean;
  //ms comment : Quantity
  readonly quantite: number;
  /** Combien de personnes une unite fait entrer : 2 pour un billet duo. */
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
  /** Cache tant qu'un code d'acces ne l'ouvre pas. */
  //ms comment : True to hide it without a code
  readonly cache: boolean;
  /** Le rang d'un autre type de la liste : ce palier n'ouvre que quand
      l'autre est epuise. */
  //ms comment : Rank of the kind that must be sold out first
  readonly apres: number | null;
}

//ms comment : A promo code typed by the organizer
export interface CodeSaisi {
  //ms comment : Code
  readonly code: string;
  //ms comment : Discount in percent
  readonly rabais_pc: number;
  /** En cents. */
  //ms comment : Discount as a fixed amount
  readonly rabais_fixe: number;
  /** En billets. Nul : sans limite. */
  //ms comment : Largest value
  readonly max: number | null;
  //ms comment : End
  readonly fin: string | null;
  /** Les rangs des types vises. Nul : tous. */
  //ms comment : Ticket types
  readonly types: readonly number[] | null;
  /** Ouvre aussi les billets caches qu'il vise. */
  //ms comment : True when the code unlocks a hidden ticket
  readonly debloque: boolean;
}

//ms comment : State of an event
export type StatutEvenement = 'brouillon' | 'en_vente' | 'termine' | 'annule';
//ms comment : Those states, to check them
const STATUTS: readonly StatutEvenement[] = ['brouillon', 'en_vente', 'termine', 'annule'];

/** Une question posee a l'achat. */
//ms comment : A question asked to the buyer
export interface QuestionSaisie {
  //ms comment : Label shown on screen
  readonly libelle: string;
  /** texte : une reponse libre ; choix : un des choix ; case : oui ou non. */
  //ms comment : Style (identifier or full entry)
  readonly genre: 'texte' | 'choix' | 'case';
  //ms comment : Choices offered
  readonly choix: readonly string[];
  //ms comment : True when an answer is needed
  readonly obligatoire: boolean;
}

/** Un lien de suivi : un promoteur, un canal. */
//ms comment : A tracking link
export interface LienSaisi {
  //ms comment : Code
  readonly code: string;
  //ms comment : Name
  readonly nom: string;
}

//ms comment : An event typed by the organizer
export interface EvenementSaisi {
  //ms comment : Unique identifier
  readonly id: string | null;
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
  /** La capacite de la salle, tous billets confondus. Nul : pas de limite. */
  //ms comment : Number of people the place can hold
  readonly capacite: number | null;
  //ms comment : True when a waiting list opens once sold out
  readonly liste_attente: boolean;
  //ms comment : True when tickets are sold at the door
  readonly vente_porte: boolean;
  //ms comment : True when a reminder is sent before the event
  readonly rappel: boolean;
  //ms comment : Questions asked to the buyer
  readonly questions: readonly QuestionSaisie[];
  /** Un nom sur chaque billet, demande a l'achat. */
  //ms comment : True when each ticket carries a name
  readonly noms_par_billet: boolean;
  /** Les conditions de l'organisateur, a accepter avant de payer. */
  //ms comment : Conditions of the event
  readonly conditions: string | null;
  /** Proposer l'infolettre de l'organisateur a l'acheteur. */
  //ms comment : True when the person accepts the newsletter
  readonly infolettre: boolean;
  /** Un mot ajoute au courriel des billets. */
  //ms comment : Message added to the purchase email
  readonly message_achat: string | null;
  /** Les frais de SONAA s'ajoutent au prix de l'organisateur. */
  //ms comment : True when the buyer pays the fees
  readonly frais_acheteur: boolean;
  /** Places de la capacite mises de cote. */
  //ms comment : Tickets kept aside
  readonly retenues: number;
  /** Un brouillon passe en vente tout seul a cette heure. */
  //ms comment : When the event becomes public
  readonly publier_le: string | null;
  /** La premiere soiree de la serie. */
  //ms comment : Series the event belongs to
  readonly serie: string | null;
  //ms comment : Ticket types
  readonly types: readonly TypeSaisi[];
  //ms comment : Promo codes
  readonly codes: readonly CodeSaisi[];
  //ms comment : Links
  readonly liens: readonly LienSaisi[];
}

//ms comment : Reads a whole number between two limits, or null
const entier = (x: unknown, bas: number, haut: number, defaut: number): number | null => {
  if (x === undefined || x === null || x === '') return defaut;
  const n = typeof x === 'number' ? x : Number(x);
  return Number.isInteger(n) && n >= bas && n <= haut ? n : null;
};
//ms comment : Reads a date; false when it is wrong
const date = (x: unknown): string | null | false => {
  const t = texte(x, 40);
  if (!t) return null;
  return Number.isFinite(Date.parse(t)) ? t : false;
};

/** Ce que l'organisateur enregistre, ou le nom du champ a corriger. */
//ms comment : Reads and checks an event, or gives the wrong field
export function lireEvenement(brut: unknown): EvenementSaisi | string {
  if (!brut || typeof brut !== 'object') return 'illisible';
  const o = brut as Record<string, unknown>;
  const titre = texte(o['titre'], 200);
  const ville = texte(o['ville'], 60);
  const lieu = texte(o['lieu'], 200);
  const debut = texte(o['debut'], 40);
  if (!titre) return 'titre';
  if (!ville || !VILLE.test(ville)) return 'ville';
  if (!lieu) return 'lieu';
  if (!debut || !Number.isFinite(Date.parse(debut))) return 'debut';
  const capacite = o['capacite'] === null || o['capacite'] === undefined || o['capacite'] === '' ? null : entier(o['capacite'], 1, 100000, 0);
  if (capacite === 0) return 'capacite';
  if (!Array.isArray(o['types']) || o['types'].length < 1 || o['types'].length > 12) return 'types';
  const n = o['types'].length;
  const types: TypeSaisi[] = [];
  for (const [i, t] of o['types'].entries()) {
    const x = (t ?? {}) as Record<string, unknown>;
    const nom = texte(x['nom'], 80);
    const prix = typeof x['prix'] === 'number' ? Math.round(x['prix']) : NaN;
    const quantite = typeof x['quantite'] === 'number' ? Math.floor(x['quantite']) : NaN;
    const places = entier(x['places'], 1, 10, 1);
    const min = entier(x['min'], 1, 10, 1);
    const max = entier(x['max'], 1, 10, MAX_PAR_COMMANDE);
    const debutVente = date(x['debut_vente']);
    const finVente = date(x['fin_vente']);
    const apres = x['apres'] === null || x['apres'] === undefined || x['apres'] === '' ? null : entier(x['apres'], 0, n - 1, 0);
    if (!nom || !(prix >= 0 && prix <= 500000) || !(quantite >= 0 && quantite <= 100000)) return 'types';
    if (places === null || min === null || max === null || min > max) return 'quantites';
    if (debutVente === false || finVente === false || (debutVente && finVente && Date.parse(debutVente) >= Date.parse(finVente))) return 'dates';
    if (apres === i) return 'palier';
    const description = typeof x['description'] === 'string' && x['description'].trim() ? x['description'].trim().replace(/\s+/g, ' ').slice(0, 300) : null;
    const genre = GENRES.includes(x['genre'] as GenreType) ? (x['genre'] as GenreType) : 'billet';
    /* Un don : prix libre, une unite a la fois, une place. */
    const don = genre === 'don';
    types.push({
      id: uuidValide(x['id']) ? x['id'] : null,
      nom,
      description,
      genre,
      prix,
      prix_libre: don || x['prix_libre'] === true,
      quantite,
      places: don ? 1 : places,
      debut_vente: debutVente,
      fin_vente: finVente,
      min: don ? 1 : min,
      max: don ? 1 : max,
      cache: x['cache'] === true,
      apres,
    });
  }
  if (!types.some((t) => t.genre !== 'don')) return 'types';
  const questions: QuestionSaisie[] = [];
  for (const q of Array.isArray(o['questions']) ? o['questions'].slice(0, 9) : []) {
    const x = (q ?? {}) as Record<string, unknown>;
    const libelle = texte(x['libelle'], 200);
    const genreQ = x['genre'] === 'choix' || x['genre'] === 'case' ? x['genre'] : 'texte';
    const choix = Array.isArray(x['choix'])
      ? [...new Set(x['choix'].map((c) => texte(c, 80)).filter((c): c is string => Boolean(c)))].slice(0, 10)
      : [];
    if (!libelle || (genreQ === 'choix' && choix.length < 2)) return 'questions';
    questions.push({ libelle, genre: genreQ, choix: genreQ === 'choix' ? choix : [], obligatoire: x['obligatoire'] === true });
  }
  if (questions.length > 8) return 'questions';
  const liens: LienSaisi[] = [];
  const codesLiens = new Set<string>();
  for (const l of Array.isArray(o['liens']) ? o['liens'].slice(0, 51) : []) {
    const x = (l ?? {}) as Record<string, unknown>;
    const code = lireCodeLien(x['code']);
    const nomLien = texte(x['nom'], 80);
    if (!code || !nomLien || codesLiens.has(code)) return 'liens';
    codesLiens.add(code);
    liens.push({ code, nom: nomLien });
  }
  if (liens.length > 50) return 'liens';
  const retenues = entier(o['retenues'], 0, 100000, 0);
  if (retenues === null || (capacite !== null && retenues >= capacite)) return 'retenues';
  const publier = date(o['publier_le']);
  if (publier === false) return 'publication';
  const codes: CodeSaisi[] = [];
  const vus = new Set<string>();
  for (const k of Array.isArray(o['codes']) ? o['codes'].slice(0, 51) : []) {
    const x = (k ?? {}) as Record<string, unknown>;
    const code = lireCodePromo(x['code']);
    const pc = entier(x['rabais_pc'], 0, 100, 0);
    const fixe = entier(x['rabais_fixe'], 0, 500000, 0);
    const maxVide = x['max'] === null || x['max'] === undefined || x['max'] === '';
    const max = maxVide ? null : entier(x['max'], 1, 100000, 1);
    const fin = date(x['fin']);
    const debloque = x['debloque'] === true;
    if (!code || vus.has(code) || pc === null || fixe === null || (!maxVide && max === null) || fin === false) return 'codes';
    if (pc > 0 && fixe > 0) return 'codes';
    if (pc === 0 && fixe === 0 && !debloque) return 'codes';
    const cibles = Array.isArray(x['types']) ? x['types'].filter((r): r is number => Number.isInteger(r) && (r as number) >= 0 && (r as number) < n) : [];
    vus.add(code);
    codes.push({ code, rabais_pc: pc, rabais_fixe: fixe, max, fin, types: cibles.length > 0 ? cibles : null, debloque });
  }
  if (codes.length > 50) return 'codes';
  const statut = STATUTS.includes(o['statut'] as StatutEvenement) ? (o['statut'] as StatutEvenement) : 'brouillon';
  const description = typeof o['description'] === 'string' && o['description'].trim() ? o['description'].trim().slice(0, 4000) : null;
  return {
    id: uuidValide(o['id']) ? o['id'] : null,
    soiree_id: texte(o['soiree_id'], 120),
    titre,
    ville,
    lieu,
    adresse: texte(o['adresse'], 300),
    debut,
    description,
    statut,
    capacite,
    liste_attente: o['liste_attente'] !== false,
    vente_porte: o['vente_porte'] === true,
    rappel: o['rappel'] !== false,
    questions,
    noms_par_billet: o['noms_par_billet'] === true,
    conditions: typeof o['conditions'] === 'string' && o['conditions'].trim() ? o['conditions'].trim().slice(0, 4000) : null,
    infolettre: o['infolettre'] === true,
    message_achat: typeof o['message_achat'] === 'string' && o['message_achat'].trim() ? o['message_achat'].trim().slice(0, 1000) : null,
    frais_acheteur: o['frais_acheteur'] === true,
    retenues,
    publier_le: statut === 'brouillon' ? publier : null,
    serie: uuidValide(o['serie']) ? o['serie'] : null,
    types,
    codes,
    liens,
  };
}

/** Les dates d'une serie : `n` autres dates apres `debut`, tous les
    `jours` jours (7 : chaque semaine), a la meme heure de Montreal, meme
    quand l'heure d'ete change entre deux dates. */
//ms comment : Dates of a series, at the same hour in Montreal
export function datesDeSerie(debut: string, n: number, jours: number): string[] {
  const d = new Date(debut);
  if (!Number.isFinite(d.getTime()) || n < 1 || jours < 1) return [];
  //ms comment : Time difference of Montreal on a date
  const decalage = (x: Date): number => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(x);
    //ms comment : Reads one part of the date
    const v = (k: string): number => Number(p.find((y) => y.type === k)?.value ?? 0);
    return Date.UTC(v('year'), v('month') - 1, v('day'), v('hour'), v('minute')) - Math.floor(x.getTime() / 60000) * 60000;
  };
  const sortie: string[] = [];
  for (let i = 1; i <= Math.min(n, 52); i++) {
    const brut = new Date(d.getTime() + i * jours * 86400000);
    /* Le meme decalage horaire que la premiere date : 22 h reste 22 h. */
    sortie.push(new Date(brut.getTime() + decalage(d) - decalage(brut)).toISOString());
  }
  return sortie;
}

/** Le rabais d'un code sur un prix, comme la base le calcule. */
//ms comment : Discount of a code on a price
export function rabaisSur(prix: number, code: { rabais_pc: number; rabais_fixe: number }): number {
  if (prix <= 0) return 0;
  return code.rabais_pc > 0 ? Math.min(prix, Math.round((prix * code.rabais_pc) / 100)) : Math.min(prix, code.rabais_fixe);
}

/* ═══ LES INVITES ═══ */

//ms comment : A guest
export interface Invite {
  //ms comment : Name
  readonly nom: string;
  //ms comment : Email address
  readonly courriel: string | null;
  //ms comment : Number of places
  readonly places: number;
}

/** La liste d'invites collee par l'organisateur : une personne par ligne,
    « Nom », « Nom, courriel », « Nom, courriel, 2 » ou « Nom, 2 ». Un
    courriel faux est ignore, pas la personne. Trois cents lignes au plus. */
//ms comment : Reads a pasted list of guests, one on each line
export function lireInvites(brut: string): Invite[] {
  const sortie: Invite[] = [];
  for (const ligne of brut.split(/\r?\n/).slice(0, 300)) {
    const morceaux = ligne.split(/[,;\t]/).map((x) => x.trim()).filter(Boolean);
    const nom = morceaux.shift()?.replace(/\s+/g, ' ').slice(0, 120);
    if (!nom) continue;
    let courriel: string | null = null;
    let places = 1;
    for (const m of morceaux) {
      if (/^\+?\d{1,2}$/.test(m)) places = Math.max(1, Math.min(10, Number(m.replace('+', ''))));
      else if (COURRIEL.test(m) && m.length <= 200) courriel = m.toLowerCase();
    }
    sortie.push({ nom, courriel, places });
  }
  return sortie;
}

/* ═══ STRIPE ═══ */

//ms comment : One line to pay
export interface LigneAPayer {
  //ms comment : Name
  readonly nom: string;
  //ms comment : Price
  readonly prix: number;
  //ms comment : Quantity
  readonly quantite: number;
}

//ms comment : An order to pay
export interface CommandeAPayer {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Event it belongs to
  readonly evenement: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : What is paid
  readonly lignes: readonly LigneAPayer[];
  //ms comment : Commission kept by the site
  readonly commission: number;
  /** Nul pour une vente a la porte : Stripe demande alors le courriel. */
  //ms comment : Email address
  readonly courriel: string | null;
  //ms comment : Language of the text
  readonly langue: 'fr' | 'en';
  //ms comment : Account
  readonly compte: string;
  /** La page ou revenir si l'acheteur abandonne ; la page de vente sinon. */
  //ms comment : Page to come back to when the buyer gives up
  readonly retour?: string;
}

/** Le corps de POST /v1/checkout/sessions, envoye AVEC l'en-tete
    `Stripe-Account` de l'organisateur : la charge est la sienne, et
    `application_fee_amount` est la part de SONAA. La session expire a trente
    minutes ; la base retient les places trente-cinq. */
//ms comment : Data that Stripe needs to open a payment
export function corpsSessionBillets(c: CommandeAPayer, maintenant = Date.now(), site = 'https://sonaa.ca'): URLSearchParams {
  const p = new URLSearchParams();
  p.set('mode', 'payment');
  c.lignes.forEach((l, i) => {
    p.set(`line_items[${i}][quantity]`, String(l.quantite));
    p.set(`line_items[${i}][price_data][currency]`, 'cad');
    p.set(`line_items[${i}][price_data][unit_amount]`, String(l.prix));
    p.set(`line_items[${i}][price_data][product_data][name]`, `${c.titre} - ${l.nom}`.slice(0, 250));
  });
  p.set('payment_intent_data[application_fee_amount]', String(c.commission));
  p.set('payment_intent_data[metadata][commande_id]', c.id);
  p.set('metadata[commande_id]', c.id);
  p.set('client_reference_id', c.id);
  if (c.courriel) p.set('customer_email', c.courriel);
  p.set('locale', c.langue);
  p.set('expires_at', String(Math.floor(maintenant / 1000) + 30 * 60));
  /* Stripe remplace {CHECKOUT_SESSION_ID}. Le compte revient dans l'adresse :
     la passerelle en a besoin pour relire la session chez l'organisateur. */
  p.set('success_url', `${site}/#/billets/merci?session={CHECKOUT_SESSION_ID}&compte=${c.compte}`);
  p.set('cancel_url', c.retour ?? `${site}/#/billets/${c.evenement}`);
  return p;
}

//ms comment : Writes bytes as letters and digits
const enHex = (b: ArrayBuffer): string => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Verifie l'en-tete `Stripe-Signature` d'un webhook : HMAC SHA-256 de
    « t.corps » avec le secret du point de terminaison, et pas plus de cinq
    minutes d'ecart. */
//ms comment : Checks that a message really comes from Stripe
export async function signatureStripeValide(corps: string, entete: string | null, secret: string, maintenant = Date.now()): Promise<boolean> {
  if (!entete || !secret) return false;
  const parts = entete.split(',').map((x) => x.trim().split('=') as [string, string]);
  const t = parts.find(([k]) => k === 't')?.[1];
  const v1 = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || v1.length === 0 || !/^\d+$/.test(t)) return false;
  if (Math.abs(maintenant / 1000 - Number(t)) > 300) return false;
  const attendu = await hmac(secret, `${t}.${corps}`);
  return v1.some((v) => egal(v, attendu));
}

//ms comment : Signs a text with a secret
async function hmac(secret: string, texte: string): Promise<string> {
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return enHex(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(texte)));
}

/** Comparaison sans court-circuit. */
//ms comment : Compares two texts in a constant time
function egal(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/* ═══ UN COMPTE STRIPE QUI EXISTE DEJA ═══

   COMME TICKET TAILOR : l'organisateur qui a deja son compte Stripe (celui
   d'un label, d'un collectif, d'une soiree precedente) le branche tel quel,
   par l'autorisation OAuth de Stripe Connect (compte Standard). Il garde son
   tableau de bord, ses virements et son historique ; SONAA ne fait que
   prelever sa commission sur les billets vendus ici. */

/** L'adresse ou Stripe renvoie l'organisateur apres l'autorisation. Elle
    doit etre inscrite telle quelle dans les reglages Connect, onglet OAuth. */
//ms comment : Address where Stripe sends the organizer back
export const RETOUR_STRIPE_EXISTANT = 'https://sonaa-sets.massivemedias.workers.dev/api/billetterie/stripe/retour';

/** L'adresse d'autorisation de Stripe Connect. Le courriel ne sert qu'a
    preremplir la page de connexion de Stripe. */
//ms comment : Address where an organizer allows the link with Stripe
export function lienStripeExistant(clientId: string, etat: string, courriel: string | null): string {
  const p = new URLSearchParams();
  p.set('response_type', 'code');
  p.set('client_id', clientId);
  p.set('scope', 'read_write');
  p.set('state', etat);
  p.set('redirect_uri', RETOUR_STRIPE_EXISTANT);
  if (courriel) p.set('stripe_user[email]', courriel);
  return `https://connect.stripe.com/oauth/authorize?${p.toString()}`;
}

/** L'etat qui fait l'aller-retour chez Stripe : le membre et une heure
    limite (quinze minutes), signes avec le secret de la passerelle. Au
    retour, la passerelle sait pour qui brancher le compte sans croire
    l'adresse sur parole. */
//ms comment : Signs who asked for the link, valid for a quarter of an hour
export async function etatSigne(membre: string, secret: string, maintenant = Date.now()): Promise<string> {
  const corps = `${membre}.${Math.floor(maintenant / 1000) + 15 * 60}`;
  return `${corps}.${await hmac(secret, `stripe-existant.${corps}`)}`;
}

/** Le membre d'un etat signe, ou null s'il est faux, abime ou perime. */
//ms comment : Reads who asked, or null when it is wrong or too old
export async function lireEtatSigne(etat: string | null, secret: string, maintenant = Date.now()): Promise<string | null> {
  if (!etat || !secret) return null;
  const m = /^([0-9a-f-]{36})\.(\d{10})\.([0-9a-f]{64})$/.exec(etat);
  if (!m || !m[1] || !m[2] || !m[3] || !uuidValide(m[1])) return null;
  if (Number(m[2]) * 1000 < maintenant) return null;
  return egal(m[3], await hmac(secret, `stripe-existant.${m[1]}.${m[2]}`)) ? m[1] : null;
}

/** Un code d'autorisation de Stripe Connect. */
//ms comment : Whether a text is a code given by Stripe
export const codeAutorisationValide = (x: unknown): x is string => typeof x === 'string' && /^ac_[A-Za-z0-9]{10,100}$/.test(x);

/* ═══ LA PORTE ═══ */

/** Le code d'un billet dans ce que la camera a lu : le lien du billet
    (https://sonaa.ca/#/billet/<code>) ou le code seul. */
//ms comment : Finds the code of a ticket in what the camera read
export function codeLu(lu: string): string | null {
  const m = /([0-9a-f]{24})\s*$/i.exec(lu.trim());
  return m?.[1] ? m[1].toLowerCase() : null;
}

//ms comment : Link to a ticket
export const lienDuBillet = (code: string, site = 'https://sonaa.ca'): string => `${site}/#/billet/${code}`;

//ms comment : A ticket in the list of the door
export interface BilletDeLaListe {
  //ms comment : Code
  readonly code: string;
  //ms comment : Kind of item
  readonly type: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Current status
  readonly statut: 'valide' | 'annule';
  //ms comment : When the ticket was scanned, null if never
  readonly scanne: string | null;
  //ms comment : Person who let it in
  readonly par?: string | null;
  /** La commande : les billets d'une meme commande entrent ensemble. */
  //ms comment : Order it belongs to
  readonly commande?: string;
  //ms comment : Where this comes from
  readonly source?: 'en_ligne' | 'invite' | 'porte' | 'manuel';
  /** Un extra se remet a la porte, il ne fait entrer personne. */
  //ms comment : Style (identifier or full entry)
  readonly genre?: GenreType;
}

//ms comment : What a scan can give
export type Resultat = 'entre' | 'deja' | 'annule' | 'inconnu';

/** La decision de la porte, sur la liste gardee dans le telephone. Elle
    marque le billet entre dans la liste rendue, sans toucher l'ancienne. */
//ms comment : Decides at the door without a connection
export function scannerHorsReseau(
  liste: readonly BilletDeLaListe[],
  code: string,
  portier: string,
  quand: string
): { resultat: Resultat; billet: BilletDeLaListe | null; liste: readonly BilletDeLaListe[] } {
  const b = liste.find((x) => x.code === code) ?? null;
  if (!b) return { resultat: 'inconnu', billet: null, liste };
  if (b.statut !== 'valide') return { resultat: 'annule', billet: b, liste };
  if (b.scanne) return { resultat: 'deja', billet: b, liste };
  const entre = { ...b, scanne: quand, par: portier || null };
  return { resultat: 'entre', billet: entre, liste: liste.map((x) => (x.code === code ? entre : x)) };
}

/** Annuler une entree dans la liste gardee. */
//ms comment : Takes back an entry in the list kept in the phone
export function annulerHorsReseau(liste: readonly BilletDeLaListe[], code: string): readonly BilletDeLaListe[] {
  return liste.map((x) => (x.code === code ? { ...x, scanne: null, par: null } : x));
}

//ms comment : Something done at the door, to send later
export interface ActionPorte {
  //ms comment : Code
  readonly code: string;
  //ms comment : When it happens
  readonly quand: string;
  /** Absent : une entree (les files gardees avant l'annulation n'en ont pas). */
  //ms comment : What the button does
  readonly action?: 'entre' | 'annule';
  /** Pour une annulation : l'heure de l'entree annulee. */
  //ms comment : Time of the entry that is taken back
  readonly entree?: string | null;
}

/** Ce que la base a change depuis la derniere liste, verse dans la liste
    gardee. Une action pas encore envoyee garde le dessus : c'est ce que le
    portier a vu, la base le saura au prochain envoi. */
//ms comment : Adds the changes of the server to the list of the phone
export function fusionnerListe(
  liste: readonly BilletDeLaListe[],
  changes: readonly BilletDeLaListe[],
  enAttente: readonly ActionPorte[]
): readonly BilletDeLaListe[] {
  const parCode = new Map(liste.map((b) => [b.code, b]));
  for (const c of changes) parCode.set(c.code, c);
  for (const a of enAttente) {
    const b = parCode.get(a.code);
    if (!b) continue;
    parCode.set(a.code, a.action === 'annule' ? { ...b, scanne: null, par: null } : { ...b, scanne: b.scanne ?? a.quand });
  }
  return [...parCode.values()];
}

/** Un texte sans accent ni majuscule, pour chercher un nom a la porte. */
//ms comment : Text without accents nor capital letters
export const normaliser = (x: string): string =>
  x
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Chercher dans la liste de la porte : par nom (chaque mot tape doit
    s'y trouver) ou par la fin du code, a partir de quatre signes. Les
    billets valides d'abord, puis par nom. */
//ms comment : Searches the list by name or by the end of the code
export function chercherDansListe(liste: readonly BilletDeLaListe[], q: string, max = 30): BilletDeLaListe[] {
  const mots = normaliser(q).split(' ').filter(Boolean);
  if (mots.length === 0) return [];
  const code = /^[0-9a-f]{4,24}$/i.test(q.trim()) ? q.trim().toLowerCase() : null;
  return liste
    .filter((b) => {
      if (code && b.code.endsWith(code)) return true;
      const nom = normaliser(b.nom);
      return mots.every((m) => nom.includes(m));
    })
    .sort((a, b) => (a.statut === b.statut ? a.nom.localeCompare(b.nom, 'fr') : a.statut === 'valide' ? -1 : 1))
    .slice(0, max);
}

/** Les autres billets d'entree de la meme commande, valides et pas encore
    entres. Les extras se remettent un par un, en main propre. */
//ms comment : Other tickets of the same order, not yet in
export function billetsDeLaCommande(liste: readonly BilletDeLaListe[], code: string): BilletDeLaListe[] {
  const b = liste.find((x) => x.code === code);
  if (!b?.commande) return [];
  return liste.filter((x) => x.commande === b.commande && x.code !== code && x.statut === 'valide' && !x.scanne && x.genre !== 'extra');
}

/** Les entrees par type, pour le compteur de la porte. */
//ms comment : Number of entries for each kind of ticket
export function compteParType(liste: readonly BilletDeLaListe[]): { type: string; entres: number; total: number }[] {
  const m = new Map<string, { type: string; entres: number; total: number }>();
  for (const b of liste) {
    if (b.statut !== 'valide') continue;
    const x = m.get(b.type) ?? { type: b.type, entres: 0, total: 0 };
    x.total += 1;
    if (b.scanne) x.entres += 1;
    m.set(b.type, x);
  }
  return [...m.values()];
}

/* ═══ L'AGENDA ═══ */

//ms comment : Writes a date for a calendar file
const icsDate = (d: Date): string => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
//ms comment : Protects a text for a calendar file
const icsTexte = (x: string): string => x.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');

/** Un fichier .ics pour une soiree : six heures a partir du debut, faute
    d'heure de fin connue. */
//ms comment : Calendar file of an event
export function icsDeLaSoiree(s: { titre: string; lieu: string; adresse: string | null; debut: string; lien: string; uid: string }, maintenant = Date.now()): string {
  const debut = new Date(s.debut);
  const fin = new Date(debut.getTime() + 6 * 3600 * 1000);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SONAA//Billets//FR',
    'BEGIN:VEVENT',
    `UID:${s.uid}@sonaa.ca`,
    `DTSTAMP:${icsDate(new Date(maintenant))}`,
    `DTSTART:${icsDate(debut)}`,
    `DTEND:${icsDate(fin)}`,
    `SUMMARY:${icsTexte(s.titre)}`,
    `LOCATION:${icsTexte(s.adresse ? `${s.lieu}, ${s.adresse}` : s.lieu)}`,
    `URL:${s.lien}`,
    `DESCRIPTION:${icsTexte(s.lien)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

/** Le lien « ajouter a Google Agenda ». */
//ms comment : Link to add an event to Google Calendar
export function lienGoogleAgenda(s: { titre: string; lieu: string; adresse: string | null; debut: string; lien: string }): string {
  const debut = new Date(s.debut);
  const fin = new Date(debut.getTime() + 6 * 3600 * 1000);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: s.titre,
    dates: `${icsDate(debut)}/${icsDate(fin)}`,
    location: s.adresse ? `${s.lieu}, ${s.adresse}` : s.lieu,
    details: s.lien,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/* ═══ L'EXPORT ═══ */

//ms comment : One line of the downloaded table
export interface LigneExport {
  //ms comment : Code
  readonly code: string;
  //ms comment : Kind of item
  readonly type: string;
  //ms comment : Style (identifier or full entry)
  readonly genre?: string | null;
  //ms comment : Price
  readonly prix: number;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Name on the ticket
  readonly detenteur?: string | null;
  //ms comment : Email address
  readonly courriel: string | null;
  //ms comment : Where this comes from
  readonly source?: string | null;
  //ms comment : Promo code used
  readonly code_promo?: string | null;
  //ms comment : Web link
  readonly lien?: string | null;
  //ms comment : Date of the purchase
  readonly achete: string | null;
  //ms comment : Current status
  readonly statut: string;
  //ms comment : When the ticket was scanned, null if never
  readonly scanne: string | null;
  //ms comment : Person who let it in
  readonly scanne_par: string | null;
  //ms comment : True when the person accepts the newsletter
  readonly infolettre?: boolean | null;
  //ms comment : Answers of the buyer
  readonly reponses?: string | null;
  //ms comment : Note
  readonly note?: string | null;
}

//ms comment : Writes one cell of the table, safely
const cellule = (x: unknown): string => {
  const s = x === null || x === undefined ? '' : String(x);
  /* Une cellule qui commence par = + - @ serait lue comme une formule par
     un tableur : on la neutralise. */
  const sur = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur;
};

//ms comment : Writes the whole table
export function csvExport(lignes: readonly LigneExport[]): string {
  const tete = ['code', 'type', 'genre', 'prix', 'acheteur', 'detenteur', 'courriel', 'source', 'code_promo', 'lien', 'achete', 'statut', 'scanne', 'scanne_par', 'infolettre', 'reponses', 'note'];
  const corps = lignes.map((l) =>
    [
      l.code,
      l.type,
      l.genre ?? 'billet',
      (l.prix / 100).toFixed(2),
      l.nom,
      l.detenteur ?? l.nom,
      l.courriel,
      l.source ?? 'en_ligne',
      l.code_promo,
      l.lien,
      l.achete,
      l.statut,
      l.scanne,
      l.scanne_par,
      l.infolettre ? 'oui' : 'non',
      l.reponses,
      l.note,
    ]
      .map(cellule)
      .join(',')
  );
  return [tete.join(','), ...corps].join('\n') + '\n';
}
