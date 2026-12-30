/* ACHETER SONAA STUDIO, cote passerelle. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md et src/lib/achat-studio.ts.
 *
 *   POST api/studio/acheter    il faut un compte : la base fixe le prix, la
 *        passerelle ouvre la page de paiement ;
 *   POST api/studio/confirmer  au retour, ou plus tard si l'onglet a ete ferme
 *        trop tot : Stripe dit si c'est paye, et alors la licence est donnee.
 *
 * SANS CLE STRIPE, OU VENTE FERMEE, rien ne s'ouvre et rien ne casse. */

import { corpsDAchat, lireAchat, type AchatStudio } from '../../src/lib/achat-studio.ts';
import { sessionValide } from '../../src/lib/stripe-session.ts';
import type { EnvMise, Reponse } from './mise-en-avant.ts';

//ms comment : Email of the site owner
const MIKA = 'massivemedias@gmail.com';
//ms comment : Address of Stripe
const STRIPE = 'https://api.stripe.com/v1/checkout/sessions';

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
  const o = (brut ?? {}) as { courriel?: unknown; langue?: unknown };
  const r = await rpc(env, 'preparer_achat_studio', {}, jeton);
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
    const prix = `${(lu.montant / 100).toFixed(2).replace('.', ',')} $ ${lu.devise.toUpperCase()}`;
    ctx.waitUntil(
      env.EMAIL.send({ to: MIKA, from: { email: 'bonjour@sonaa.ca', name: 'SONAA' }, subject: `Sonaa Studio vendu (${prix})`, text: `${lu.courriel ?? 'Quelqu’un'} vient d'acheter Sonaa Studio, ${prix}.\n\nhttps://sonaa.ca/#/admin/beta` }).catch(() => undefined),
    );
  }
  return { statut: 200, corps: { payee: true } };
}
