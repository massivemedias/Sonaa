/* ACHETER SONAA STUDIO, CHEZ STRIPE. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * Des fonctions pures, partagees par la passerelle (worker/src/studio.ts) et
 * testees ici. Meme chemin que les mises en avant (stripe-session.ts) : au
 * retour, la passerelle demande a Stripe si la session est payee ; personne
 * n'obtient une licence en inventant un identifiant. */

import { sessionValide } from './stripe-session.ts';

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
}
//ms comment : Reads the answer of Stripe, or null when it is not a purchase of the app
export function lireAchat(brut: unknown): AchatLu | null {
  const o = brut as { id?: unknown; payment_status?: unknown; currency?: unknown; amount_total?: unknown; metadata?: { achat_studio?: unknown } | null; customer_details?: { email?: unknown } | null } | null;
  if (!o || !sessionValide(o.id) || typeof o.metadata?.achat_studio !== 'string' || typeof o.currency !== 'string') return null;
  const montant = typeof o.amount_total === 'number' && Number.isFinite(o.amount_total) ? o.amount_total : 0;
  const courriel = o.customer_details?.email;
  return { session: o.id, payee: o.payment_status === 'paid' && montant > 0, montant, devise: o.currency, courriel: typeof courriel === 'string' ? courriel : null };
}
