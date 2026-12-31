/* ACHETER SONAA STUDIO, cote passerelle. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md et src/lib/achat-studio.ts.
 *
 *   POST api/studio/acheter    il faut un compte : la base fixe le prix, la
 *        passerelle ouvre la page de paiement ;
 *   POST api/studio/confirmer  au retour, ou plus tard si l'onglet a ete ferme
 *        trop tot : Stripe dit si c'est paye, et alors la licence est donnee ;
 *   GET  api/studio/monnaie    la monnaie du pays du visiteur ;
 *   POST api/studio/rembourser la moderation : rend l'argent PUIS retire
 *        l'acces, d'un seul geste ;
 *   POST api/studio/webhook    un remboursement complet fait chez Stripe
 *        retire l'acces aussi.
 *
 * SANS CLE STRIPE, OU VENTE FERMEE, rien ne s'ouvre et rien ne casse. */

import { achatDuPaiement, corpsDAchat, deviseValide, lireAchat, paiementValide, type AchatStudio } from '../../src/lib/achat-studio.ts';
import { sessionValide } from '../../src/lib/stripe-session.ts';
import { signatureStripeValide } from '../../src/lib/billetterie.ts';
import type { EnvMise, Reponse } from './mise-en-avant.ts';

//ms comment : What this file needs from the settings of the worker
interface EnvStudio extends EnvMise {
  //ms comment : Secret that proves a message about the app comes from Stripe
  readonly STRIPE_WEBHOOK_STUDIO?: string;
}

//ms comment : Email of the site owner
const MIKA = 'massivemedias@gmail.com';
//ms comment : Address of Stripe
const API = 'https://api.stripe.com/v1';
//ms comment : Payment pages of Stripe
const STRIPE = `${API}/checkout/sessions`;

//ms comment : Asks something to the database, as the given account or as a visitor
async function rpc(env: EnvMise, fonction: string, args: Record<string, unknown>, jeton?: string): Promise<{ ok: boolean; data: unknown }> {
  const cle = env.SUPABASE_ANON_KEY ?? '';
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fonction}`, {
      method: 'POST',
      headers: { apikey: cle, Authorization: `Bearer ${jeton ?? cle}`, 'content-type': 'application/json' },
      body: JSON.stringify(args),
    });
    return { ok: r.ok, data: await r.json().catch(() => null) };
  } catch {
    return { ok: false, data: null };
  }
}

//ms comment : Opens the payment page for a signed-in member
export async function acheter(env: EnvMise, jeton: string, brut: unknown): Promise<Reponse> {
  if (!env.STRIPE_SECRET_KEY || !env.STATS_SECRET) return { statut: 503, corps: { erreur: 'paiement non configure' } };
  const o = (brut ?? {}) as { courriel?: unknown; langue?: unknown; devise?: unknown };
  if (!deviseValide(o.devise)) return { statut: 400, corps: { erreur: 'monnaie' } };
  const r = await rpc(env, 'preparer_achat_studio', { la_devise: o.devise }, jeton);
  if (!r.ok) return { statut: 409, corps: { erreur: String((r.data as { message?: unknown } | null)?.message ?? 'base') } };
  const achat = (r.data as AchatStudio[])[0];
  if (!achat) return { statut: 502, corps: { erreur: 'base' } };
  const courriel = typeof o.courriel === 'string' && o.courriel.length < 200 ? o.courriel : null;
  try {
    const s = await fetch(STRIPE, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded', 'Idempotency-Key': `studio-${achat.id}` },
      body: corpsDAchat(achat, courriel, o.langue === 'en' ? 'en' : 'fr').toString(),
    });
    const page = (await s.json().catch(() => null)) as { id?: unknown; url?: unknown } | null;
    if (!s.ok || !page || !sessionValide(page.id) || typeof page.url !== 'string') return { statut: 502, corps: { erreur: 'Stripe' } };
    /* sans cette note, le paiement ne donnerait aucune licence : on n'envoie
       donc personne payer si la base ne l'a pas prise */
    const note = await rpc(env, 'noter_session_studio', { secret: env.STATS_SECRET, achat: achat.id, la_session: page.id });
    return note.ok ? { statut: 200, corps: { url: page.url } } : { statut: 502, corps: { erreur: 'base' } };
  } catch {
    return { statut: 502, corps: { erreur: 'Stripe' } };
  }
}

//ms comment : Checks with Stripe that it was paid, then gives the licence
export async function confirmer(env: EnvMise, ctx: ExecutionContext, session: unknown): Promise<Reponse> {
  if (!env.STRIPE_SECRET_KEY || !env.STATS_SECRET) return { statut: 503, corps: { erreur: 'paiement non configure' } };
  if (!sessionValide(session)) return { statut: 400, corps: { erreur: 'session illisible' } };
  let lu = null;
  try {
    const r = await fetch(`${STRIPE}/${session}`, { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } });
    lu = r.ok ? lireAchat(await r.json()) : null;
  } catch {
    lu = null;
  }
  if (!lu) return { statut: 502, corps: { erreur: 'Stripe ne repond pas' } };
  if (!lu.payee) return { statut: 200, corps: { payee: false } };
  const r = await rpc(env, 'payer_achat_studio', { secret: env.STATS_SECRET, la_session: lu.session, paye: lu.montant, la_devise: lu.devise });
  if (!r.ok) return { statut: 502, corps: { erreur: 'base' } };
  if (r.data === true && env.EMAIL) {
    const prix = `${(lu.montant / 100).toFixed(2).replace('.', ',')} ${lu.devise.toUpperCase()}`;
    ctx.waitUntil(
      env.EMAIL.send({ to: MIKA, from: { email: 'bonjour@sonaa.ca', name: 'SONAA' }, subject: `Sonaa Studio vendu (${prix})`, text: `${lu.courriel ?? 'Quelqu’un'} vient d'acheter Sonaa Studio, ${prix}.\n\nhttps://sonaa.ca/#/admin/beta` }).catch(() => undefined),
    );
  }
  return { statut: 200, corps: { payee: true } };
}

/* L'argent d'abord, l'acces ensuite : si la base ne repond pas, la moderation
   recommence et Stripe ne rembourse pas deux fois. */
//ms comment : Pays a purchase back in full, then takes the licence back; jeton = session of a moderator, brut = the purchase
export async function rembourser(env: EnvStudio, jeton: string, brut: unknown): Promise<Reponse> {
  if (!env.STRIPE_SECRET_KEY || !env.STATS_SECRET) return { statut: 503, corps: { erreur: 'paiement non configure' } };
  const achat = (brut as { achat?: unknown } | null)?.achat;
  if (typeof achat !== 'string' || !/^[0-9a-f-]{36}$/.test(achat)) return { statut: 400, corps: { erreur: 'achat illisible' } };
  const a = await rpc(env, 'admin_achat_studio', { achat }, jeton);
  if (!a.ok) return { statut: 502, corps: { erreur: 'base' } };
  if (!sessionValide(a.data)) return { statut: 404, corps: { erreur: 'rien a rembourser' } };
  try {
    const entete = { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` };
    const s = await fetch(`${STRIPE}/${a.data}`, { headers: entete });
    const lu = s.ok ? lireAchat(await s.json()) : null;
    if (!lu?.paiement) return { statut: 502, corps: { erreur: 'Stripe' } };
    const r = await fetch(`${API}/refunds`, {
      method: 'POST',
      headers: { ...entete, 'content-type': 'application/x-www-form-urlencoded', 'Idempotency-Key': `studio-rembourse-${achat}` },
      body: new URLSearchParams({ payment_intent: lu.paiement, reason: 'requested_by_customer' }).toString(),
    });
    const fait = (await r.json().catch(() => null)) as { status?: unknown; error?: { code?: unknown } } | null;
    const deja = fait?.error?.code === 'charge_already_refunded';
    if (!deja && (!r.ok || (fait?.status !== 'succeeded' && fait?.status !== 'pending'))) return { statut: 502, corps: { erreur: 'Stripe' } };
  } catch {
    return { statut: 502, corps: { erreur: 'Stripe' } };
  }
  const n = await rpc(env, 'rembourser_achat_studio', { secret: env.STATS_SECRET, achat });
  return n.ok ? { statut: 200, corps: { retiree: n.data === true } } : { statut: 502, corps: { erreur: 'base' } };
}

/* Le corps signe dit seulement quel paiement regarder : on le relit chez
   Stripe. Un 500, et Stripe recommence plus tard. */
//ms comment : Listens to Stripe: a full refund made there takes the licence back
export async function webhook(env: EnvStudio, req: Request): Promise<Reponse> {
  if (!env.STRIPE_WEBHOOK_STUDIO || !env.STRIPE_SECRET_KEY || !env.STATS_SECRET) return { statut: 503, corps: { erreur: 'webhook non configure' } };
  const texte = await req.text();
  if (!(await signatureStripeValide(texte, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_STUDIO))) return { statut: 400, corps: { erreur: 'signature refusee' } };
  let e: { type?: unknown; data?: { object?: { refunded?: unknown; payment_intent?: unknown } } };
  try {
    e = JSON.parse(texte) as typeof e;
  } catch {
    return { statut: 400, corps: { erreur: 'corps illisible' } };
  }
  const charge = e.data?.object;
  if (e.type !== 'charge.refunded' || charge?.refunded !== true || !paiementValide(charge.payment_intent)) return { statut: 200, corps: { ignore: true } };
  try {
    const r = await fetch(`${API}/payment_intents/${charge.payment_intent}`, { headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } });
    if (!r.ok) return { statut: 500, corps: { erreur: 'a reessayer' } };
    const achat = achatDuPaiement(await r.json());
    if (!achat) return { statut: 200, corps: { ignore: true } };
    const n = await rpc(env, 'rembourser_achat_studio', { secret: env.STATS_SECRET, achat });
    return n.ok ? { statut: 200, corps: { ok: true } } : { statut: 500, corps: { erreur: 'a reessayer' } };
  } catch {
    return { statut: 500, corps: { erreur: 'a reessayer' } };
  }
}
