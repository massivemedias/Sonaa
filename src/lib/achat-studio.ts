/* ACHETER SONAA STUDIO, CHEZ STRIPE. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * Des fonctions pures, partagees par la passerelle (worker/src/studio.ts) et
 * testees ici. Meme chemin que les mises en avant (stripe-session.ts) : au
 * retour, la passerelle demande a Stripe si la session est payee ; personne
 * n'obtient une licence en inventant un identifiant. */

import { sessionValide } from './stripe-session.ts';

/* LA MONNAIE DE CELUI QUI ACHETE (Mika, 31 decembre 2026 : « faut que ce soit
 * dans la devise de la ou on est »). Trois prix ronds, ecrits dans l'admin,
 * jamais une conversion. Le pays propose, chacun peut en choisir une autre. */
//ms comment : Currencies in which the app is sold
export const DEVISES = ['cad', 'usd', 'eur'] as const;
//ms comment : One of these currencies
export type Devise = (typeof DEVISES)[number];
//ms comment : Whether a text is one of these currencies
export const deviseValide = (x: unknown): x is Devise => DEVISES.some((d) => d === x);
//ms comment : Countries of Europe, which pay in euros
const EUROPE = new Set('AD AL AT AX BA BE BG CH CY CZ DE DK EE ES FI FO FR GB GF GG GI GP GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MQ MT NL NO PL PM PT RE RO RS SE SI SK SM UA VA XK YT'.split(' '));
//ms comment : Currency proposed in a country, given by its two letters
export const deviseDuPays = (pays: unknown): Devise => (pays === 'CA' ? 'cad' : typeof pays === 'string' && EUROPE.has(pays) ? 'eur' : 'usd');

//ms comment : A purchase to pay
export interface AchatStudio {
  //ms comment : Unique number
  readonly id: string;
  //ms comment : Price in cents
  readonly prix_cents: number;
  //ms comment : Currency
  readonly devise: string;
}
//ms comment : Data that Stripe needs to open a payment
export function corpsDAchat(a: AchatStudio, courriel: string | null, langue: 'fr' | 'en', site = 'https://sonaa.ca'): URLSearchParams {
  const page = `${site}${langue === 'en' ? '/en' : ''}/studio/`;
  const p = new URLSearchParams({
    mode: 'payment',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': a.devise,
    'line_items[0][price_data][unit_amount]': String(a.prix_cents),
    'line_items[0][price_data][product_data][name]': 'Sonaa Studio',
    client_reference_id: a.id,
    'metadata[achat_studio]': a.id,
    'payment_intent_data[metadata][achat_studio]': a.id,
    locale: langue,
    success_url: `${page}?session={CHECKOUT_SESSION_ID}#/studio/licence`,
    cancel_url: `${page}#/studio/licence`,
  });
  if (courriel) p.set('customer_email', courriel);
  return p;
}
//ms comment : What Stripe says of a payment
export interface AchatLu {
  //ms comment : Stripe payment page
  readonly session: string;
  //ms comment : True once it is paid
  readonly payee: boolean;
  //ms comment : Amount paid, in cents
  readonly montant: number;
  //ms comment : Currency
  readonly devise: string;
  //ms comment : Email of the buyer, or null
  readonly courriel: string | null;
  //ms comment : Payment at Stripe, the one to pay back, or null
  readonly paiement: string | null;
}
//ms comment : Whether a text is the number of a payment at Stripe
export const paiementValide = (x: unknown): x is string => typeof x === 'string' && /^pi_[A-Za-z0-9]{8,200}$/.test(x);
//ms comment : Purchase written in the notes of a Stripe payment, or null when it is not a purchase of the app
export function achatDuPaiement(brut: unknown): string | null {
  const id = (brut as { metadata?: { achat_studio?: unknown } | null } | null)?.metadata?.achat_studio;
  return typeof id === 'string' && /^[0-9a-f-]{36}$/.test(id) ? id : null;
}
//ms comment : Reads the answer of Stripe, or null when it is not a purchase of the app
export function lireAchat(brut: unknown): AchatLu | null {
  const o = brut as { id?: unknown; payment_status?: unknown; currency?: unknown; amount_total?: unknown; metadata?: { achat_studio?: unknown } | null; customer_details?: { email?: unknown } | null; payment_intent?: unknown } | null;
  if (!o || !sessionValide(o.id) || typeof o.metadata?.achat_studio !== 'string' || typeof o.currency !== 'string') return null;
  const montant = typeof o.amount_total === 'number' && Number.isFinite(o.amount_total) ? o.amount_total : 0;
  const courriel = o.customer_details?.email;
  return { session: o.id, payee: o.payment_status === 'paid' && montant > 0, montant, devise: o.currency, courriel: typeof courriel === 'string' ? courriel : null, paiement: paiementValide(o.payment_intent) ? o.payment_intent : null };
}
