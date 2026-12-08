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

export interface Tarif {
  /** En points de base : 250 = 2,5 %. */
  readonly pourcentage_pb: number;
  /** En cents. */
  readonly fixe: number;
  /** En cents, par billet. */
  readonly plafond: number;
}

/** Le tarif de depart, le meme que la ligne de `tarif_billetterie`. Il ne
    sert qu'a l'affichage : la base calcule la commission qui compte. */
export const TARIF_DEPART: Tarif = { pourcentage_pb: 250, fixe: 35, plafond: 300 };

/** La commission de SONAA sur UN billet, en cents. Rien sur un billet
    gratuit, jamais plus que le plafond ni que la moitie du prix. */
export function commission(prix: number, tarif: Tarif = TARIF_DEPART): number {
  if (!Number.isFinite(prix) || prix <= 0) return 0;
  return Math.min(tarif.plafond, Math.floor(prix / 2), Math.round((prix * tarif.pourcentage_pb) / 10000) + tarif.fixe);
}

/** Ce que Stripe prend au Canada sur une carte canadienne : 2,9 % + 0,30 $
    par paiement. Une estimation pour le tableau de bord, pas une facture. */
export function fraisStripeEstimes(montant: number): number {
  return montant > 0 ? Math.round(montant * 0.029) + 30 : 0;
}

/** Les taxes contenues dans un prix tout inclus, quand l'organisateur est
    inscrit : TPS 5 %, TVQ 9,975 %. */
export function taxesIncluses(prix: number): { tps: number; tvq: number } {
  const avant = prix / 1.14975;
  return { tps: Math.round(avant * 0.05), tvq: Math.round(avant * 0.09975) };
}

export const dollars = (cents: number, locale = 'fr-CA'): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'CAD' }).format(cents / 100);

/* ═══ CE QU'ON LIT ═══ */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const COURRIEL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const VILLE = /^[a-z0-9-]{2,60}$/;
const CODE = /^[0-9a-f]{24}$/;

export const uuidValide = (x: unknown): x is string => typeof x === 'string' && UUID.test(x);

/** Un identifiant sans ses tirets, pour les codes QR : le lien de vente
    tient alors dans un code de version 4 (62 octets au plus). */
const uuidCourt = (id: string): string => id.replace(/-/g, '');
/** L'inverse : 32 chiffres hexadecimaux redeviennent un identifiant. */
export function uuidDeLAdresse(x: string | undefined): string | null {
  if (!x) return null;
  if (UUID.test(x)) return x;
  const m = /^([0-9a-f]{8})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{4})([0-9a-f]{12})$/.exec(x);
  return m ? m.slice(1).join('-') : null;
}
export const lienDeVente = (id: string, site = 'https://sonaa.ca'): string => `${site}/#/billets/${uuidCourt(id)}`;
/** Le lien de vente d'un promoteur ou d'un canal : ses visites et ses
    ventes se comptent a part. */
export const lienDeSuivi = (id: string, code: string, site = 'https://sonaa.ca'): string => `${lienDeVente(id, site)}?ref=${code}`;
/** Le lien que la porte montre en code QR pour faire payer par carte sur
    le telephone de l'acheteur : 61 signes, il tient dans un code de
    version 4. */
export const lienDePaiement = (commande: string, site = 'https://sonaa.ca'): string => `${site}/#/billets/p/${uuidCourt(commande)}`;

/** Le code d'un lien de suivi : minuscules, chiffres et tirets, 2 a 30. */
export function lireCodeLien(x: unknown): string | null {
  if (typeof x !== 'string') return null;
  const c = x.trim().toLowerCase();
  return /^[a-z0-9-]{2,30}$/.test(c) ? c : null;
}
export const codeValide = (x: unknown): x is string => typeof x === 'string' && CODE.test(x);
export const compteValide = (x: unknown): x is string => typeof x === 'string' && /^acct_[A-Za-z0-9]{6,60}$/.test(x);

function texte(x: unknown, max: number): string | null {
  if (typeof x !== 'string') return null;
  const t = x.trim().replace(/\s+/g, ' ');
  return t.length > 0 && t.length <= max ? t : null;
}

export interface LigneCommande {
  readonly type: string;
  readonly quantite: number;
  /** Seulement pour un prix libre ou un don : ce que l'acheteur choisit de
      payer par unite, en cents. La base le ramene au minimum s'il est plus
      bas. */
  readonly prix?: number;
  /** Un nom par unite, quand l'organisateur demande un nom sur chaque
      billet. */
  readonly noms?: readonly string[];
}

export interface Commande {
  readonly evenement: string;
  readonly lignes: readonly LigneCommande[];
  readonly nom: string;
  readonly courriel: string;
  readonly langue: 'fr' | 'en';
  readonly code: string | null;
  /** Le code du lien de suivi qui a amene l'acheteur. */
  readonly lien: string | null;
  /** Une reponse par question de l'organisateur, dans l'ordre. */
  readonly reponses: readonly string[];
  /** L'acheteur accepte l'infolettre de l'organisateur. */
  readonly infolettre: boolean;
  /** L'acheteur a coche les conditions de l'organisateur. */
  readonly accepte: boolean;
}

export const MAX_PAR_COMMANDE = 10;
export const courrielValide = (x: unknown): x is string => typeof x === 'string' && x.length <= 200 && COURRIEL.test(x);

/** Un code promo tel que la base le range : majuscules, chiffres, tiret,
    souligne, 3 a 30 signes. */
export function lireCodePromo(x: unknown): string | null {
  if (typeof x !== 'string') return null;
  const c = x.trim().toUpperCase();
  return /^[A-Z0-9_-]{3,30}$/.test(c) ? c : null;
}

/** La commande d'un acheteur, ou null. Dix billets au plus (et quelques
    dons), une soiree. La base refait chaque controle : ceci ne fait que
    borner ce qui lui est envoye. */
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
export type GenreType = 'billet' | 'extra' | 'don';
const GENRES: readonly GenreType[] = ['billet', 'extra', 'don'];

export interface TypeSaisi {
  readonly id: string | null;
  readonly nom: string;
  readonly description: string | null;
  readonly genre: GenreType;
  /** En cents, tout inclus. Pour un prix libre, le minimum. */
  readonly prix: number;
  readonly prix_libre: boolean;
  readonly quantite: number;
  /** Combien de personnes une unite fait entrer : 2 pour un billet duo. */
  readonly places: number;
  readonly debut_vente: string | null;
  readonly fin_vente: string | null;
  readonly min: number;
  readonly max: number;
  /** Cache tant qu'un code d'acces ne l'ouvre pas. */
  readonly cache: boolean;
  /** Le rang d'un autre type de la liste : ce palier n'ouvre que quand
      l'autre est epuise. */
  readonly apres: number | null;
}

export interface CodeSaisi {
  readonly code: string;
  readonly rabais_pc: number;
  /** En cents. */
  readonly rabais_fixe: number;
  /** En billets. Nul : sans limite. */
  readonly max: number | null;
  readonly fin: string | null;
  /** Les rangs des types vises. Nul : tous. */
  readonly types: readonly number[] | null;
  /** Ouvre aussi les billets caches qu'il vise. */
  readonly debloque: boolean;
}

export type StatutEvenement = 'brouillon' | 'en_vente' | 'termine' | 'annule';
const STATUTS: readonly StatutEvenement[] = ['brouillon', 'en_vente', 'termine', 'annule'];

/** Une question posee a l'achat. */
export interface QuestionSaisie {
  readonly libelle: string;
  /** texte : une reponse libre ; choix : un des choix ; case : oui ou non. */
  readonly genre: 'texte' | 'choix' | 'case';
  readonly choix: readonly string[];
  readonly obligatoire: boolean;
}

/** Un lien de suivi : un promoteur, un canal. */
export interface LienSaisi {
  readonly code: string;
  readonly nom: string;
}

export interface EvenementSaisi {
  readonly id: string | null;
  readonly soiree_id: string | null;
  readonly titre: string;
  readonly ville: string;
  readonly lieu: string;
  readonly adresse: string | null;
  readonly debut: string;
  readonly description: string | null;
  readonly statut: StatutEvenement;
  /** La capacite de la salle, tous billets confondus. Nul : pas de limite. */
  readonly capacite: number | null;
  readonly liste_attente: boolean;
  readonly vente_porte: boolean;
  readonly rappel: boolean;
  readonly questions: readonly QuestionSaisie[];
  /** Un nom sur chaque billet, demande a l'achat. */
  readonly noms_par_billet: boolean;
  /** Les conditions de l'organisateur, a accepter avant de payer. */
  readonly conditions: string | null;
  /** Proposer l'infolettre de l'organisateur a l'acheteur. */
  readonly infolettre: boolean;
  /** Un mot ajoute au courriel des billets. */
  readonly message_achat: string | null;
  /** Les frais de SONAA s'ajoutent au prix de l'organisateur. */
  readonly frais_acheteur: boolean;
  /** Places de la capacite mises de cote. */
  readonly retenues: number;
  /** Un brouillon passe en vente tout seul a cette heure. */
  readonly publier_le: string | null;
  /** La premiere soiree de la serie. */
  readonly serie: string | null;
  readonly types: readonly TypeSaisi[];
  readonly codes: readonly CodeSaisi[];
  readonly liens: readonly LienSaisi[];
}

const entier = (x: unknown, bas: number, haut: number, defaut: number): number | null => {
  if (x === undefined || x === null || x === '') return defaut;
  const n = typeof x === 'number' ? x : Number(x);
  return Number.isInteger(n) && n >= bas && n <= haut ? n : null;
};
const date = (x: unknown): string | null | false => {
  const t = texte(x, 40);
  if (!t) return null;
  return Number.isFinite(Date.parse(t)) ? t : false;
};

/** Ce que l'organisateur enregistre, ou le nom du champ a corriger. */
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
export function datesDeSerie(debut: string, n: number, jours: number): string[] {
  const d = new Date(debut);
  if (!Number.isFinite(d.getTime()) || n < 1 || jours < 1) return [];
  const decalage = (x: Date): number => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(x);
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
export function rabaisSur(prix: number, code: { rabais_pc: number; rabais_fixe: number }): number {
  if (prix <= 0) return 0;
  return code.rabais_pc > 0 ? Math.min(prix, Math.round((prix * code.rabais_pc) / 100)) : Math.min(prix, code.rabais_fixe);
}

/* ═══ LES INVITES ═══ */

export interface Invite {
  readonly nom: string;
  readonly courriel: string | null;
  readonly places: number;
}

/** La liste d'invites collee par l'organisateur : une personne par ligne,
    « Nom », « Nom, courriel », « Nom, courriel, 2 » ou « Nom, 2 ». Un
    courriel faux est ignore, pas la personne. Trois cents lignes au plus. */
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

export interface LigneAPayer {
  readonly nom: string;
  readonly prix: number;
  readonly quantite: number;
}

export interface CommandeAPayer {
  readonly id: string;
  readonly evenement: string;
  readonly titre: string;
  readonly lignes: readonly LigneAPayer[];
  readonly commission: number;
  /** Nul pour une vente a la porte : Stripe demande alors le courriel. */
  readonly courriel: string | null;
  readonly langue: 'fr' | 'en';
  readonly compte: string;
  /** La page ou revenir si l'acheteur abandonne ; la page de vente sinon. */
  readonly retour?: string;
}

/** Le corps de POST /v1/checkout/sessions, envoye AVEC l'en-tete
    `Stripe-Account` de l'organisateur : la charge est la sienne, et
    `application_fee_amount` est la part de SONAA. La session expire a trente
    minutes ; la base retient les places trente-cinq. */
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

const enHex = (b: ArrayBuffer): string => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Verifie l'en-tete `Stripe-Signature` d'un webhook : HMAC SHA-256 de
    « t.corps » avec le secret du point de terminaison, et pas plus de cinq
    minutes d'ecart. */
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

async function hmac(secret: string, texte: string): Promise<string> {
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return enHex(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(texte)));
}

/** Comparaison sans court-circuit. */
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
export const RETOUR_STRIPE_EXISTANT = 'https://sonaa-sets.massivemedias.workers.dev/api/billetterie/stripe/retour';

/** L'adresse d'autorisation de Stripe Connect. Le courriel ne sert qu'a
    preremplir la page de connexion de Stripe. */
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
export async function etatSigne(membre: string, secret: string, maintenant = Date.now()): Promise<string> {
  const corps = `${membre}.${Math.floor(maintenant / 1000) + 15 * 60}`;
  return `${corps}.${await hmac(secret, `stripe-existant.${corps}`)}`;
}

/** Le membre d'un etat signe, ou null s'il est faux, abime ou perime. */
export async function lireEtatSigne(etat: string | null, secret: string, maintenant = Date.now()): Promise<string | null> {
  if (!etat || !secret) return null;
  const m = /^([0-9a-f-]{36})\.(\d{10})\.([0-9a-f]{64})$/.exec(etat);
  if (!m || !m[1] || !m[2] || !m[3] || !uuidValide(m[1])) return null;
  if (Number(m[2]) * 1000 < maintenant) return null;
  return egal(m[3], await hmac(secret, `stripe-existant.${m[1]}.${m[2]}`)) ? m[1] : null;
}

/** Un code d'autorisation de Stripe Connect. */
export const codeAutorisationValide = (x: unknown): x is string => typeof x === 'string' && /^ac_[A-Za-z0-9]{10,100}$/.test(x);

/* ═══ LA PORTE ═══ */

/** Le code d'un billet dans ce que la camera a lu : le lien du billet
    (https://sonaa.ca/#/billet/<code>) ou le code seul. */
export function codeLu(lu: string): string | null {
  const m = /([0-9a-f]{24})\s*$/i.exec(lu.trim());
  return m?.[1] ? m[1].toLowerCase() : null;
}

export const lienDuBillet = (code: string, site = 'https://sonaa.ca'): string => `${site}/#/billet/${code}`;

export interface BilletDeLaListe {
  readonly code: string;
  readonly type: string;
  readonly nom: string;
  readonly statut: 'valide' | 'annule';
  readonly scanne: string | null;
  readonly par?: string | null;
  /** La commande : les billets d'une meme commande entrent ensemble. */
  readonly commande?: string;
  readonly source?: 'en_ligne' | 'invite' | 'porte' | 'manuel';
  /** Un extra se remet a la porte, il ne fait entrer personne. */
  readonly genre?: GenreType;
}

export type Resultat = 'entre' | 'deja' | 'annule' | 'inconnu';

/** La decision de la porte, sur la liste gardee dans le telephone. Elle
    marque le billet entre dans la liste rendue, sans toucher l'ancienne. */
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
export function annulerHorsReseau(liste: readonly BilletDeLaListe[], code: string): readonly BilletDeLaListe[] {
  return liste.map((x) => (x.code === code ? { ...x, scanne: null, par: null } : x));
}

export interface ActionPorte {
  readonly code: string;
  readonly quand: string;
  /** Absent : une entree (les files gardees avant l'annulation n'en ont pas). */
  readonly action?: 'entre' | 'annule';
  /** Pour une annulation : l'heure de l'entree annulee. */
  readonly entree?: string | null;
}

/** Ce que la base a change depuis la derniere liste, verse dans la liste
    gardee. Une action pas encore envoyee garde le dessus : c'est ce que le
    portier a vu, la base le saura au prochain envoi. */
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
export function billetsDeLaCommande(liste: readonly BilletDeLaListe[], code: string): BilletDeLaListe[] {
  const b = liste.find((x) => x.code === code);
  if (!b?.commande) return [];
  return liste.filter((x) => x.commande === b.commande && x.code !== code && x.statut === 'valide' && !x.scanne && x.genre !== 'extra');
}

/** Les entrees par type, pour le compteur de la porte. */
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

const icsDate = (d: Date): string => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsTexte = (x: string): string => x.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');

/** Un fichier .ics pour une soiree : six heures a partir du debut, faute
    d'heure de fin connue. */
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

export interface LigneExport {
  readonly code: string;
  readonly type: string;
  readonly genre?: string | null;
  readonly prix: number;
  readonly nom: string;
  readonly detenteur?: string | null;
  readonly courriel: string | null;
  readonly source?: string | null;
  readonly code_promo?: string | null;
  readonly lien?: string | null;
  readonly achete: string | null;
  readonly statut: string;
  readonly scanne: string | null;
  readonly scanne_par: string | null;
  readonly infolettre?: boolean | null;
  readonly reponses?: string | null;
  readonly note?: string | null;
}

const cellule = (x: unknown): string => {
  const s = x === null || x === undefined ? '' : String(x);
  /* Une cellule qui commence par = + - @ serait lue comme une formule par
     un tableur : on la neutralise. */
  const sur = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur;
};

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
