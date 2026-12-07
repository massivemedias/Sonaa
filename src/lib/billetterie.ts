/* LA BILLETTERIE, la partie qui ne depend de rien. Voir
 * docs/adr/ADR-129-billetterie.md et la migration 20261207120000.
 *
 * Des fonctions pures, partagees par la passerelle (worker/src/billetterie.ts)
 * et par les pages, et testees ici : lire ce qu'envoie un acheteur ou un
 * organisateur, ecrire la session de paiement chez Stripe, verifier la
 * signature d'un webhook, et decider a la porte sans reseau.
 *
 * LA REGLE D'ARGENT. L'organisateur fixe un prix TOUT INCLUS. L'acheteur paie
 * ce prix, rien de plus (Loi sur la protection du consommateur, art. 224).
 * Le paiement est une charge directe sur le compte Stripe de l'organisateur,
 * et SONAA y preleve sa commission par `application_fee_amount`. La
 * commission ne s'affiche jamais a l'acheteur ; l'organisateur la voit dans
 * son tableau de bord. */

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
}

export interface Commande {
  readonly evenement: string;
  readonly lignes: readonly LigneCommande[];
  readonly nom: string;
  readonly courriel: string;
  readonly langue: 'fr' | 'en';
}

export const MAX_PAR_COMMANDE = 10;

/** La commande d'un acheteur, ou null. Dix billets au plus, une soiree. */
export function lireCommande(brut: unknown): Commande | null {
  if (!brut || typeof brut !== 'object') return null;
  const o = brut as Record<string, unknown>;
  const nom = texte(o['nom'], 120);
  const courriel = texte(o['courriel'], 200)?.toLowerCase() ?? null;
  if (!uuidValide(o['evenement']) || !nom || !courriel || !COURRIEL.test(courriel) || !Array.isArray(o['lignes'])) return null;
  const lignes: LigneCommande[] = [];
  for (const l of o['lignes'].slice(0, 12)) {
    const x = l as Record<string, unknown> | null;
    const q = typeof x?.['quantite'] === 'number' ? Math.floor(x['quantite']) : 0;
    if (!x || !uuidValide(x['type']) || q < 1) continue;
    lignes.push({ type: x['type'], quantite: q });
  }
  const total = lignes.reduce((s, l) => s + l.quantite, 0);
  if (total < 1 || total > MAX_PAR_COMMANDE) return null;
  return { evenement: o['evenement'], lignes, nom, courriel, langue: o['langue'] === 'en' ? 'en' : 'fr' };
}

export interface TypeSaisi {
  readonly id: string | null;
  readonly nom: string;
  /** En cents, tout inclus. */
  readonly prix: number;
  readonly quantite: number;
  readonly fin_vente: string | null;
}

export type StatutEvenement = 'brouillon' | 'en_vente' | 'termine' | 'annule';
const STATUTS: readonly StatutEvenement[] = ['brouillon', 'en_vente', 'termine', 'annule'];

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
  readonly types: readonly TypeSaisi[];
}

/** Ce que l'organisateur enregistre, ou une raison de refuser. */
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
  if (!Array.isArray(o['types']) || o['types'].length < 1 || o['types'].length > 12) return 'types';
  const types: TypeSaisi[] = [];
  for (const t of o['types']) {
    const x = (t ?? {}) as Record<string, unknown>;
    const nom = texte(x['nom'], 80);
    const prix = typeof x['prix'] === 'number' ? Math.round(x['prix']) : NaN;
    const quantite = typeof x['quantite'] === 'number' ? Math.floor(x['quantite']) : NaN;
    const fin = texte(x['fin_vente'], 40);
    if (!nom || !(prix >= 0 && prix <= 500000) || !(quantite >= 0 && quantite <= 100000)) return 'types';
    if (fin && !Number.isFinite(Date.parse(fin))) return 'types';
    types.push({ id: uuidValide(x['id']) ? x['id'] : null, nom, prix, quantite, fin_vente: fin });
  }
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
    types,
  };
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
  readonly courriel: string;
  readonly langue: 'fr' | 'en';
  readonly compte: string;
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
  p.set('customer_email', c.courriel);
  p.set('locale', c.langue);
  p.set('expires_at', String(Math.floor(maintenant / 1000) + 30 * 60));
  /* Stripe remplace {CHECKOUT_SESSION_ID}. Le compte revient dans l'adresse :
     la passerelle en a besoin pour relire la session chez l'organisateur. */
  p.set('success_url', `${site}/#/billets/merci?session={CHECKOUT_SESSION_ID}&compte=${c.compte}`);
  p.set('cancel_url', `${site}/#/billets/${c.evenement}`);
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
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const attendu = enHex(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(`${t}.${corps}`)));
  /* Comparaison sans court-circuit. */
  return v1.some((v) => {
    if (v.length !== attendu.length) return false;
    let d = 0;
    for (let i = 0; i < v.length; i++) d |= v.charCodeAt(i) ^ attendu.charCodeAt(i);
    return d === 0;
  });
}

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
  if (b.statut === 'annule') return { resultat: 'annule', billet: b, liste };
  if (b.scanne) return { resultat: 'deja', billet: b, liste };
  const entre = { ...b, scanne: quand, par: portier || null };
  return { resultat: 'entre', billet: entre, liste: liste.map((x) => (x.code === code ? entre : x)) };
}

/* ═══ L'EXPORT ═══ */

export interface LigneExport {
  readonly code: string;
  readonly type: string;
  readonly prix: number;
  readonly nom: string;
  readonly courriel: string;
  readonly achete: string | null;
  readonly statut: string;
  readonly scanne: string | null;
  readonly scanne_par: string | null;
}

const cellule = (x: unknown): string => {
  const s = x === null || x === undefined ? '' : String(x);
  /* Une cellule qui commence par = + - @ serait lue comme une formule par
     un tableur : on la neutralise. */
  const sur = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(sur) ? `"${sur.replace(/"/g, '""')}"` : sur;
};

export function csvExport(lignes: readonly LigneExport[]): string {
  const tete = ['code', 'type', 'prix', 'nom', 'courriel', 'achete', 'statut', 'scanne', 'scanne_par'];
  const corps = lignes.map((l) => [l.code, l.type, (l.prix / 100).toFixed(2), l.nom, l.courriel, l.achete, l.statut, l.scanne, l.scanne_par].map(cellule).join(','));
  return [tete.join(','), ...corps].join('\n') + '\n';
}
