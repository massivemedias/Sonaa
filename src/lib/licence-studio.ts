/* SA LICENCE DE SONAA STUDIO, cote page, et la vente cote admin. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md et la migration
 * 20261231120000_vente_studio.sql.
 *
 * Le prix ne s'ecrit nulle part dans le code : il vient de la base, ou Mika le
 * met depuis l'admin. Tant que la vente est fermee, la base ne le rend pas. */

import { DEVISES, deviseValide, type Devise } from './achat-studio.ts';
import { supabase } from './supabase.ts';

//ms comment : Address of our Cloudflare worker
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

//ms comment : One price per currency, in cents
export type Prix = Readonly<Record<Devise, number>>;
//ms comment : One computer of the owner
export interface Poste {
  //ms comment : Fingerprint of the computer
  readonly poste: string;
  //ms comment : Kind of computer
  readonly nom: string;
  //ms comment : Last time the app was open there
  readonly vu_le: string;
}
//ms comment : What the account may do
export interface MaLicence {
  //ms comment : True when people can buy
  readonly ouverte: boolean;
  //ms comment : Normal prices, null while the sale is closed
  readonly prix: Prix | null;
  //ms comment : Prices for this account, null for a visitor
  readonly mon_prix: Prix | null;
  //ms comment : Length of the free trial, in days
  readonly essai_jours: number;
  //ms comment : Number of computers for one licence
  readonly postes_max: number;
  //ms comment : Bought or given, null without a licence
  readonly genre: 'achat' | 'cadeau' | null;
  //ms comment : End of the trial, null when it has not started
  readonly essai_fin: string | null;
  //ms comment : Computers in use
  readonly postes: readonly Poste[];
  //ms comment : Payments started and not confirmed yet
  readonly en_attente: readonly string[];
}
//ms comment : Rules of the sale, for the admin
export interface ReglesVente {
  //ms comment : True when people can buy
  readonly ouverte: boolean;
  //ms comment : Normal price in Canadian cents, null when not decided
  readonly prix_cad: number | null;
  //ms comment : Normal price in American cents, null when not decided
  readonly prix_usd: number | null;
  //ms comment : Normal price in euro cents, null when not decided
  readonly prix_eur: number | null;
  //ms comment : Length of the free trial, in days
  readonly essai_jours: number;
  //ms comment : Number of computers for one licence
  readonly postes_max: number;
}
//ms comment : An owner of the app, for the admin
export interface Proprietaire {
  //ms comment : Account identifier
  readonly user_id: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Bought or given
  readonly genre: 'achat' | 'cadeau';
  //ms comment : Date it was bought or given
  readonly le: string;
  //ms comment : Date it was taken back, null when still valid
  readonly retiree_le: string | null;
  //ms comment : Number of computers in use
  readonly postes: number;
  //ms comment : Last purchase that can be paid back, null for a gift or after a refund
  readonly achat: string | null;
  //ms comment : Amount paid in cents, null for a gift
  readonly paye: number | null;
  //ms comment : Currency of the payment
  readonly devise: string | null;
}

//ms comment : Writes a price, always with its currency
export const prixEcrit = (cents: number, devise: string, langue: 'fr' | 'en'): string => {
  const nombre = new Intl.NumberFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(cents / 100);
  if (devise === 'eur') return langue === 'fr' ? `${nombre}\u00a0€` : `€${nombre}`;
  const pays = devise === 'usd' ? 'US' : 'CA';
  return langue === 'fr' ? `${nombre}\u00a0$\u00a0${pays}` : `${pays}$${nombre}`;
};
//ms comment : Writes the three prices in one line, null while one is missing
export const prixEcrits = (r: ReglesVente, langue: 'fr' | 'en'): string | null => {
  const mots = DEVISES.map((d) => (r[`prix_${d}`] === null ? null : prixEcrit(r[`prix_${d}`] ?? 0, d, langue)));
  return mots.includes(null) ? null : mots.join(', ');
};
//ms comment : Reads a price typed by hand, in cents: undefined when it is not one, null when empty
export function prixTape(texte: string): number | null | undefined {
  const t = texte.trim().replace(',', '.');
  if (t === '') return null;
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(t)) return undefined;
  const cents = Math.round(Number(t) * 100);
  return cents >= 100 ? cents : undefined;
}
//ms comment : Payment number that Stripe put in the address, or null
export function sessionDuRetour(recherche: string): string | null {
  const s = new URLSearchParams(recherche).get('session');
  return s && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(s) ? s : null;
}

//ms comment : Calls the database and turns its refusal into an error
async function appeler<T>(fonction: string, args?: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new Error('base');
  const { data, error } = await supabase.rpc(fonction, args);
  if (error) throw new Error(error.message);
  return data as T;
}
//ms comment : Reads the licence of the account
export const lireMaLicence = (): Promise<MaLicence> => appeler<MaLicence>('ma_licence_studio');
//ms comment : Frees the place of a computer
export const retirerPoste = (poste: string): Promise<void> => appeler('retirer_poste_studio', { le_poste: poste });
//ms comment : Reads the rules of the sale, null when there is no access
export const lireVente = async (): Promise<ReglesVente | null> => (await appeler<ReglesVente[] | null>('admin_vente_studio'))?.[0] ?? null;
//ms comment : Saves the rules of the sale
export const reglerVente = (r: ReglesVente): Promise<void> =>
  appeler('admin_vente_studio_regler', { est_ouverte: r.ouverte, le_prix_cad: r.prix_cad, le_prix_usd: r.prix_usd, le_prix_eur: r.prix_eur, les_essai_jours: r.essai_jours, les_postes_max: r.postes_max });
//ms comment : Reads who owns the app
export const listerProprietaires = async (): Promise<Proprietaire[]> => (await appeler<Proprietaire[] | null>('admin_licences_studio')) ?? [];
//ms comment : Gives the app for life, or takes it back
export const donnerLicence = (personne: string, donnee: boolean): Promise<void> => appeler('admin_licence_studio', { la_personne: personne, donnee });

//ms comment : Pays a purchase back and takes the licence back; true when the access is gone, false when another payment keeps it, error when it failed
export async function rembourserAchat(achat: string): Promise<boolean> {
  const s = (await supabase?.auth.getSession())?.data.session;
  if (!s) throw new Error('connexion');
  const r = await fetch(`${PASSERELLE}/api/studio/rembourser`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Bearer ${s.access_token}` },
    body: JSON.stringify({ achat }),
  });
  const o = (await r.json().catch(() => null)) as { retiree?: unknown; erreur?: unknown } | null;
  if (!r.ok) throw new Error(typeof o?.erreur === 'string' ? o.erreur : 'Stripe');
  return o?.retiree === true;
}
//ms comment : Currency of the country of the visitor, American dollars when nobody answers
export async function lireMonnaie(): Promise<Devise> {
  try {
    const r = await fetch(`${PASSERELLE}/api/studio/monnaie`);
    const d = r.ok ? ((await r.json()) as { devise?: unknown }).devise : null;
    return deviseValide(d) ? d : 'usd';
  } catch {
    return 'usd';
  }
}

//ms comment : Opens the Stripe page, null when it cannot be opened
export async function ouvrirAchat(langue: 'fr' | 'en', devise: Devise): Promise<string | null> {
  const s = (await supabase?.auth.getSession())?.data.session;
  if (!s) return null;
  try {
    const r = await fetch(`${PASSERELLE}/api/studio/acheter`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', Authorization: `Bearer ${s.access_token}` },
      body: JSON.stringify({ courriel: s.user.email, langue, devise }),
    });
    const url = r.ok ? ((await r.json()) as { url?: unknown }).url : null;
    return typeof url === 'string' && url.startsWith('https://') ? url : null;
  } catch {
    return null;
  }
}
//ms comment : Asks whether a payment went through, null when nobody answers
export async function confirmerAchat(session: string): Promise<boolean | null> {
  try {
    const r = await fetch(`${PASSERELLE}/api/studio/confirmer`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ session }) });
    return r.ok ? (await r.json() as { payee?: unknown }).payee === true : null;
  } catch {
    return null;
  }
}
