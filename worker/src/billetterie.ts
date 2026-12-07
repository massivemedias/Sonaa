/* LA BILLETTERIE, cote passerelle. Voir docs/adr/ADR-129-billetterie.md,
 * src/lib/billetterie.ts et la migration 20261207120000.
 *
 * Routes, toutes sous api/billetterie/ :
 *
 *   Publiques (origine sonaa.ca)
 *     GET  evenement?id=|soiree=   un evenement en vente et ses billets
 *     POST commander               ouvre la commande, rend l'adresse Stripe
 *                                  (ou paie tout de suite si c'est gratuit)
 *     POST confirmer               le retour du paiement, verifie chez Stripe
 *     GET  billet?code=            un billet, pour l'afficher
 *     GET  scan/liste?evenement=&cle=   la liste de la porte
 *     POST scan                    un scan, avec la cle de la porte
 *   Stripe seul
 *     POST webhook                 checkout.session.completed des comptes
 *                                  connectes, signe
 *   Membres connectes (l'organisateur)
 *     GET  organisateur            son compte, ses evenements, ses chiffres
 *     POST organisateur            nom, courriel, numeros de taxes
 *     POST organisateur/connecter  ouvre l'embarquement Stripe Connect
 *     POST evenement               cree ou modifie un evenement
 *     POST evenement/cle           change la cle de la porte
 *     GET  export?evenement=       le CSV des billets
 *
 * LE PAIEMENT EST UNE CHARGE DIRECTE sur le compte de l'organisateur
 * (en-tete `Stripe-Account`), avec `application_fee_amount` pour SONAA.
 * L'argent ne passe jamais par le compte de Mika, sauf la commission.
 *
 * SANS CLE STRIPE, RIEN NE CASSE : les routes de paiement repondent 503 et
 * les billets gratuits se prennent quand meme. Le webhook a son propre
 * secret, STRIPE_WEBHOOK_BILLETS ; sans lui, le retour du navigateur suffit,
 * et le webhook ne fait que rattraper l'acheteur qui a ferme l'onglet. */

import {
  codeValide,
  compteValide,
  corpsSessionBillets,
  csvExport,
  dollars,
  lienDuBillet,
  lireCommande,
  lireEvenement,
  signatureStripeValide,
  uuidValide,
  type LigneExport,
} from '../../src/lib/billetterie.ts';
import { lireSession, sessionValide } from '../../src/lib/stripe-session.ts';

export interface EnvBilletterie {
  readonly SUPABASE_URL: string;
  readonly SUPABASE_ANON_KEY?: string;
  readonly STATS_SECRET?: string;
  readonly STRIPE_SECRET_KEY?: string;
  /** Le secret du point de terminaison Connect, pose par `wrangler secret
      put STRIPE_WEBHOOK_BILLETS`. */
  readonly STRIPE_WEBHOOK_BILLETS?: string;
  readonly EMAIL?: {
    send: (m: { to: string; from: { email: string; name: string }; replyTo?: string; subject: string; text: string }) => Promise<unknown>;
  };
}

export interface Reponse {
  readonly statut: number;
  readonly corps: unknown;
  readonly type?: string;
}

const MIKA = 'massivemedias@gmail.com';
const DE = { email: 'bonjour@sonaa.ca', name: 'SONAA' };
const STRIPE = 'https://api.stripe.com/v1';
const SITE = 'https://sonaa.ca';

const json = (statut: number, corps: unknown): Reponse => ({ statut, corps });

async function rpc<T>(env: EnvBilletterie, fonction: string, args: Record<string, unknown>): Promise<{ ok: true; data: T } | { ok: false; message: string }> {
  if (!env.SUPABASE_ANON_KEY) return { ok: false, message: 'base non configuree' };
  try {
    const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fonction}`, {
      method: 'POST',
      headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify(args),
    });
    const corps = (await r.json().catch(() => null)) as unknown;
    if (!r.ok) return { ok: false, message: String((corps as { message?: unknown } | null)?.message ?? r.status) };
    return { ok: true, data: corps as T };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

async function stripe(env: EnvBilletterie, chemin: string, corps?: URLSearchParams, compte?: string, idem?: string): Promise<Record<string, unknown> | null> {
  if (!env.STRIPE_SECRET_KEY) return null;
  try {
    const h: Record<string, string> = { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` };
    if (corps) h['content-type'] = 'application/x-www-form-urlencoded';
    if (compte) h['Stripe-Account'] = compte;
    if (idem) h['Idempotency-Key'] = idem;
    const r = await fetch(`${STRIPE}${chemin}`, { method: corps ? 'POST' : 'GET', headers: h, ...(corps ? { body: corps.toString() } : {}) });
    const j = (await r.json().catch(() => null)) as Record<string, unknown> | null;
    if (!r.ok) {
      console.error('stripe refuse', chemin, JSON.stringify((j as { error?: unknown } | null)?.error ?? r.status));
      return null;
    }
    return j;
  } catch (e) {
    console.error('stripe injoignable', e instanceof Error ? e.message : String(e));
    return null;
  }
}

async function ecrire(env: EnvBilletterie, to: string, subject: string, text: string, replyTo?: string): Promise<void> {
  if (!env.EMAIL) return;
  try {
    await env.EMAIL.send({ to, from: DE, subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 200), text: text.slice(0, 8000), ...(replyTo ? { replyTo } : {}) });
  } catch (e) {
    console.error('courriel de billetterie refuse', e instanceof Error ? e.message : String(e));
  }
}

const quand = (iso: string, langue: 'fr' | 'en'): string =>
  new Intl.DateTimeFormat(langue === 'en' ? 'en-CA' : 'fr-CA', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Toronto' }).format(new Date(iso));

/* ═══ L'ACHETEUR ═══ */

export async function evenement(env: EnvBilletterie, id: string | null, soiree: string | null): Promise<Reponse> {
  if (!uuidValide(id) && !(soiree && soiree.length <= 120)) return json(400, { erreur: 'evenement illisible' });
  const r = await rpc<unknown>(env, 'bil_evenement_public', uuidValide(id) ? { evenement: id } : { soiree });
  if (!r.ok) return json(502, { erreur: r.message });
  return json(200, { evenement: r.data ?? null, paiement: Boolean(env.STRIPE_SECRET_KEY) });
}

interface Payee {
  readonly id: string;
  readonly evenement: string;
  readonly titre: string;
  readonly lieu: string;
  readonly debut: string;
  readonly nom: string;
  readonly courriel: string;
  readonly langue: 'fr' | 'en';
  readonly montant: number;
  readonly billets: readonly { code: string; type: string }[];
}

/** Le courriel des billets. Un lien par billet : chaque lien ouvre la page
    du billet et son code QR. */
function courrielDesBillets(p: Payee): { sujet: string; texte: string } {
  const en = p.langue === 'en';
  const liens = p.billets.map((b, i) => `${i + 1}. ${b.type} : ${lienDuBillet(b.code, SITE)}`).join('\n');
  return en
    ? {
        sujet: `Your tickets: ${p.titre}`,
        texte: `Hello ${p.nom},\n\nYour tickets for "${p.titre}", ${p.lieu}, ${quand(p.debut, 'en')}.\n\n${liens}\n\nShow the QR code of each ticket at the door, on your phone or printed. Each code lets one person in, once.\n\nTotal paid: ${dollars(p.montant, 'en-CA')}, all included.\n\nSONAA`,
      }
    : {
        sujet: `Vos billets : ${p.titre}`,
        texte: `Bonjour ${p.nom},\n\nVos billets pour « ${p.titre} », ${p.lieu}, ${quand(p.debut, 'fr')}.\n\n${liens}\n\nPrésentez le code QR de chaque billet à la porte, sur votre téléphone ou imprimé. Chaque code fait entrer une personne, une fois.\n\nTotal payé : ${dollars(p.montant)}, tout inclus.\n\nSONAA`,
      };
}

async function apresPaiement(env: EnvBilletterie, ctx: ExecutionContext, p: Payee | undefined): Promise<void> {
  if (!p) return;
  const c = courrielDesBillets(p);
  ctx.waitUntil(ecrire(env, p.courriel, c.sujet, c.texte, MIKA));
}

export async function commander(env: EnvBilletterie, ctx: ExecutionContext, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const c = lireCommande(brut);
  if (!c) return json(400, { erreur: 'commande illisible' });
  const r = await rpc<{ id: string; montant: number; commission: number; stripe_compte: string | null; titre: string; lignes: { nom: string; prix: number; quantite: number }[] }[]>(
    env,
    'bil_ouvrir_commande',
    { secret: env.STATS_SECRET, evenement: c.evenement, panier: c.lignes, nom: c.nom, courriel: c.courriel, langue: c.langue }
  );
  if (!r.ok) {
    for (const motif of ['complet', 'trop de demandes', 'evenement ferme', 'billet indisponible', 'quantite refusee']) {
      if (r.message.includes(motif)) return json(motif === 'trop de demandes' ? 429 : 409, { erreur: motif });
    }
    return json(502, { erreur: r.message });
  }
  const o = r.data[0];
  if (!o) return json(502, { erreur: 'commande non ecrite' });

  /* GRATUIT : pas de Stripe, la commande est payee sur-le-champ. */
  if (o.montant === 0) {
    const p = await rpc<Payee[]>(env, 'bil_payer_commande', { secret: env.STATS_SECRET, session: null, paye: 0, commande: o.id });
    if (!p.ok) return json(502, { erreur: p.message });
    await apresPaiement(env, ctx, p.data[0]);
    return json(200, { gratuit: true, billets: p.data[0]?.billets ?? [] });
  }

  if (!env.STRIPE_SECRET_KEY || !compteValide(o.stripe_compte)) return json(503, { erreur: 'paiement non configure' });
  const corps = corpsSessionBillets({ id: o.id, evenement: c.evenement, titre: o.titre, lignes: o.lignes, commission: o.commission, courriel: c.courriel, langue: c.langue, compte: o.stripe_compte }, Date.now(), SITE);
  const s = await stripe(env, '/checkout/sessions', corps, o.stripe_compte, `billets-${o.id}`);
  if (!s || !sessionValide(s['id']) || typeof s['url'] !== 'string') return json(502, { erreur: 'Stripe refuse la session' });
  await rpc(env, 'bil_noter_session', { secret: env.STATS_SECRET, commande: o.id, session: s['id'] });
  return json(200, { url: s['url'] });
}

/** Relit la session chez l'organisateur et la paie si Stripe dit payee.
    Partage par le retour du navigateur et par le webhook. */
async function constater(env: EnvBilletterie, ctx: ExecutionContext, session: string, compte: string): Promise<'payee' | 'attente' | 'erreur'> {
  if (!env.STATS_SECRET) return 'erreur';
  const s = await stripe(env, `/checkout/sessions/${session}`, undefined, compte);
  const lue = s ? lireSession(s) : null;
  if (!lue) return 'erreur';
  if (!lue.payee) return 'attente';
  const p = await rpc<Payee[]>(env, 'bil_payer_commande', { secret: env.STATS_SECRET, session: lue.session, paye: lue.montant, commande: null });
  if (!p.ok) return 'erreur';
  await apresPaiement(env, ctx, p.data[0]);
  return 'payee';
}

export async function confirmer(env: EnvBilletterie, ctx: ExecutionContext, brut: unknown): Promise<Reponse> {
  if (!env.STRIPE_SECRET_KEY) return json(503, { erreur: 'paiement non configure' });
  const o = (brut ?? {}) as { session?: unknown; compte?: unknown };
  if (!sessionValide(o.session) || !compteValide(o.compte)) return json(400, { erreur: 'session illisible' });
  const r = await constater(env, ctx, o.session, o.compte);
  if (r === 'erreur') return json(502, { erreur: 'Stripe ne repond pas' });
  return json(200, { payee: r === 'payee' });
}

export async function webhook(env: EnvBilletterie, ctx: ExecutionContext, req: Request): Promise<Reponse> {
  if (!env.STRIPE_WEBHOOK_BILLETS) return json(503, { erreur: 'webhook non configure' });
  const corps = await req.text();
  if (!(await signatureStripeValide(corps, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_BILLETS))) return json(400, { erreur: 'signature refusee' });
  let e: { type?: unknown; account?: unknown; data?: { object?: { id?: unknown } } } = {};
  try {
    e = JSON.parse(corps) as typeof e;
  } catch {
    return json(400, { erreur: 'corps illisible' });
  }
  if (e.type !== 'checkout.session.completed' && e.type !== 'checkout.session.async_payment_succeeded') return json(200, { ignore: true });
  const session = e.data?.object?.id;
  if (!sessionValide(session) || !compteValide(e.account)) return json(200, { ignore: true });
  /* On relit la session plutot que de croire le corps : une seule source de
     verite, la meme que pour le retour du navigateur. Une erreur rend 500 :
     Stripe reessaiera. */
  const r = await constater(env, ctx, session, e.account);
  return r === 'erreur' ? json(500, { erreur: 'a reessayer' }) : json(200, { ok: true });
}

export async function billet(env: EnvBilletterie, code: string | null): Promise<Reponse> {
  if (!codeValide(code)) return json(400, { erreur: 'code illisible' });
  const r = await rpc<unknown>(env, 'bil_billet', { code });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, { billet: r.data }) : json(404, { erreur: 'billet inconnu' });
}

/* ═══ LA PORTE ═══ */

const cleValide = (x: unknown): x is string => typeof x === 'string' && /^[0-9a-f]{24}$/.test(x);

export async function listeScan(env: EnvBilletterie, evenement: string | null, cle: string | null): Promise<Reponse> {
  if (!uuidValide(evenement) || !cleValide(cle)) return json(400, { erreur: 'porte illisible' });
  const r = await rpc<unknown>(env, 'bil_liste_scan', { evenement, cle });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, r.data) : json(403, { erreur: 'cle refusee' });
}

export async function scanner(env: EnvBilletterie, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as { evenement?: unknown; cle?: unknown; code?: unknown; portier?: unknown; quand?: unknown };
  if (!uuidValide(o.evenement) || !cleValide(o.cle) || !codeValide(o.code)) return json(400, { erreur: 'scan illisible' });
  const q = typeof o.quand === 'string' && Number.isFinite(Date.parse(o.quand)) ? o.quand : null;
  const r = await rpc<{ resultat: string; type: string | null; nom: string | null; scanne: string | null; par: string | null }[]>(env, 'bil_scanner', {
    evenement: o.evenement,
    cle: o.cle,
    code: o.code,
    portier: typeof o.portier === 'string' ? o.portier.slice(0, 60) : null,
    quand: q,
  });
  if (!r.ok) return /cle refusee/.test(r.message) ? json(403, { erreur: 'cle refusee' }) : json(502, { erreur: r.message });
  return json(200, r.data[0] ?? { resultat: 'inconnu' });
}

/* ═══ L'ORGANISATEUR ═══ */

interface Organisateur {
  readonly membre: string;
  readonly nom: string;
  readonly courriel: string;
  readonly stripe_compte: string | null;
  readonly pret: boolean;
  readonly tps: string | null;
  readonly tvq: string | null;
}

async function lireOrganisateur(env: EnvBilletterie, membre: string): Promise<Organisateur | null | 'erreur'> {
  const r = await rpc<Organisateur[]>(env, 'bil_organisateur', { secret: env.STATS_SECRET, membre });
  if (!r.ok) return 'erreur';
  return r.data[0] ?? null;
}

async function noterOrganisateur(env: EnvBilletterie, o: Organisateur): Promise<boolean> {
  const r = await rpc(env, 'bil_noter_organisateur', { secret: env.STATS_SECRET, ...o });
  return r.ok;
}

export async function organisateur(env: EnvBilletterie, membre: string): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  let o = await lireOrganisateur(env, membre);
  if (o === 'erreur') return json(502, { erreur: 'base injoignable' });
  /* Au retour de l'embarquement, Stripe dit si le compte peut encaisser. */
  if (o?.stripe_compte && !o.pret) {
    const a = await stripe(env, `/accounts/${o.stripe_compte}`);
    if (a && a['charges_enabled'] === true) {
      o = { ...o, pret: true };
      await noterOrganisateur(env, o);
    }
  }
  const ev = o ? await rpc<unknown>(env, 'bil_mes_evenements', { secret: env.STATS_SECRET, membre }) : null;
  return json(200, {
    organisateur: o ? { nom: o.nom, courriel: o.courriel, branche: Boolean(o.stripe_compte), pret: o.pret, tps: o.tps, tvq: o.tvq } : null,
    evenements: ev && ev.ok ? ev.data : [],
    paiement: Boolean(env.STRIPE_SECRET_KEY),
  });
}

export async function enregistrerOrganisateur(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const b = (brut ?? {}) as Record<string, unknown>;
  const nom = typeof b['nom'] === 'string' ? b['nom'].trim().slice(0, 120) : '';
  const courriel = typeof b['courriel'] === 'string' ? b['courriel'].trim().toLowerCase().slice(0, 200) : '';
  if (!nom || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(courriel)) return json(400, { erreur: 'nom ou courriel' });
  const avant = await lireOrganisateur(env, membre);
  if (avant === 'erreur') return json(502, { erreur: 'base injoignable' });
  const tps = typeof b['tps'] === 'string' ? b['tps'].trim().slice(0, 40) || null : null;
  const tvq = typeof b['tvq'] === 'string' ? b['tvq'].trim().slice(0, 40) || null : null;
  const ok = await noterOrganisateur(env, { membre, nom, courriel, stripe_compte: avant?.stripe_compte ?? null, pret: avant?.pret ?? false, tps, tvq });
  if (!ok) return json(502, { erreur: 'non enregistre' });
  if (!avant) ctx.waitUntil(ecrire(env, MIKA, `Nouvel organisateur : ${nom}`, `${nom} <${courriel}> vient d'ouvrir un compte organisateur sur la billetterie.`, courriel));
  return json(200, { ok: true });
}

export async function connecter(env: EnvBilletterie, membre: string): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  if (!env.STRIPE_SECRET_KEY) return json(503, { erreur: 'paiement non configure' });
  const o = await lireOrganisateur(env, membre);
  if (o === 'erreur') return json(502, { erreur: 'base injoignable' });
  if (!o) return json(409, { erreur: 'profil d organisateur d abord' });
  let compte = o.stripe_compte;
  if (!compte) {
    /* Un compte ou Stripe facture lui-meme l'organisateur et porte les
       pertes : SONAA ne paie ni frais mensuel ni litige, et l'organisateur a
       son propre tableau de bord Express. */
    const p = new URLSearchParams();
    p.set('country', 'CA');
    p.set('email', o.courriel);
    p.set('controller[fees][payer]', 'account');
    p.set('controller[losses][payments]', 'stripe');
    p.set('controller[requirement_collection]', 'stripe');
    p.set('controller[stripe_dashboard][type]', 'express');
    p.set('capabilities[card_payments][requested]', 'true');
    p.set('capabilities[transfers][requested]', 'true');
    p.set('business_profile[mcc]', '7922');
    p.set('business_profile[product_description]', 'Billets de soirées vendus sur sonaa.ca');
    p.set('metadata[membre]', membre);
    const a = await stripe(env, '/accounts', p, undefined, `compte-${membre}`);
    if (!a || !compteValide(a['id'])) return json(502, { erreur: 'Stripe refuse le compte' });
    compte = a['id'];
    await noterOrganisateur(env, { ...o, stripe_compte: compte, pret: false });
  }
  const l = new URLSearchParams();
  l.set('account', compte);
  l.set('type', 'account_onboarding');
  l.set('refresh_url', `${SITE}/#/organisateur?stripe=relancer`);
  l.set('return_url', `${SITE}/#/organisateur?stripe=retour`);
  const lien = await stripe(env, '/account_links', l);
  if (!lien || typeof lien['url'] !== 'string') return json(502, { erreur: 'Stripe refuse le lien' });
  return json(200, { url: lien['url'] });
}

export async function enregistrerEvenement(env: EnvBilletterie, membre: string, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const e = lireEvenement(brut);
  if (typeof e === 'string') return json(400, { erreur: e });
  const r = await rpc<string>(env, 'bil_enregistrer_evenement', { secret: env.STATS_SECRET, membre, e });
  if (!r.ok) return json(/inconnu/.test(r.message) ? 404 : 502, { erreur: r.message });
  return json(200, { id: r.data });
}

export async function nouvelleCle(env: EnvBilletterie, membre: string, brut: unknown): Promise<Reponse> {
  const id = (brut as { evenement?: unknown } | null)?.evenement;
  if (!env.STATS_SECRET || !uuidValide(id)) return json(400, { erreur: 'evenement illisible' });
  const r = await rpc<string | null>(env, 'bil_nouvelle_cle', { secret: env.STATS_SECRET, membre, evenement: id });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, { cle: r.data }) : json(404, { erreur: 'evenement inconnu' });
}

export async function exporter(env: EnvBilletterie, membre: string, evenementId: string | null): Promise<Reponse> {
  if (!env.STATS_SECRET || !uuidValide(evenementId)) return json(400, { erreur: 'evenement illisible' });
  const r = await rpc<LigneExport[]>(env, 'bil_export', { secret: env.STATS_SECRET, membre, evenement: evenementId });
  if (!r.ok) return json(502, { erreur: r.message });
  return { statut: 200, corps: csvExport(r.data), type: 'text/csv; charset=utf-8' };
}
