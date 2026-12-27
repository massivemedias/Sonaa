/* LA BILLETTERIE, cote passerelle. Voir docs/adr/ADR-129-billetterie.md,
 * src/lib/billetterie.ts et la migration 20261207120000.
 *
 * Routes, toutes sous api/billetterie/ :
 *
 *   Publiques (origine sonaa.ca, ou le site d'un organisateur pour le widget)
 *     GET  evenement?id=|soiree=&code=&ref=   un evenement en vente et ses
 *                                  billets ; `ref` compte une visite du lien
 *                                  de suivi
 *     POST commander               ouvre la commande, rend l'adresse Stripe
 *                                  (ou paie tout de suite si c'est gratuit)
 *     POST confirmer               le retour du paiement, verifie chez Stripe
 *     GET  payer?commande=         payer sur son telephone une vente composee
 *                                  par la porte (le code QR qu'elle montre)
 *     POST attente                 s'inscrire a la liste d'attente, ou pour
 *                                  etre prevenu a l'ouverture de la vente
 *     GET  billet?code=            un billet, pour l'afficher
 *     POST billet/transferer       donner son billet a un ami, gratuitement
 *     POST retrouver               renvoyer ses billets a son courriel
 *   La porte (avec la cle de scan)
 *     GET  scan/liste?evenement=&cle=&depuis=   la liste, ou ce qui a change
 *     POST scan                    une entree
 *     POST scan/annuler            annuler une entree
 *     POST scan/vente              vendre a la porte (comptant ou terminal)
 *     POST scan/carte              composer une vente payee par carte sur le
 *                                  telephone de l'acheteur
 *     GET  scan/carte?evenement=&cle=&commande=   ou en est ce paiement
 *   Stripe seul
 *     POST webhook                 checkout.session.completed et
 *                                  charge.refunded des comptes connectes
 *   Membres connectes (l'organisateur)
 *     GET  organisateur            son compte, ses evenements, ses chiffres
 *     POST organisateur            nom, courriel, numeros de taxes
 *     POST organisateur/connecter  ouvre l'embarquement Stripe Connect
 *     POST evenement               cree ou modifie un evenement
 *     POST evenement/cle           change la cle de la porte
 *     POST evenement/annuler       annule la soiree et rembourse tout le monde
 *     GET  export?evenement=       le CSV des billets
 *     POST evenement/reporter      reporter la soiree et prevenir les
 *                                  detenteurs
 *     GET  commandes?evenement=    les commandes et leurs billets
 *     POST commande/modifier       corriger un nom, un courriel, la note
 *     POST commande/renvoyer       renvoyer les billets
 *     POST commande/rembourser     rembourser une commande ou un billet
 *     POST commande/manuelle       ajouter une commande vendue ailleurs
 *     GET  paniers?evenement=      les paniers abandonnes
 *     POST commande/relancer       relancer un panier abandonne, une fois
 *     POST invites                 ajouter des invites
 *     GET  attente?evenement=      la liste d'attente
 *     POST attente/prevenir        prevenir la liste d'attente
 *     POST message                 ecrire aux participants
 *     GET  rapport?evenement=      ventes, entrees et liens de suivi
 *   Tache planifiee (toutes les cinq minutes) : le rappel de la veille, et les
 *   personnes qui attendaient l'ouverture d'une vente.
 *
 * LE PAIEMENT EST UNE CHARGE DIRECTE sur le compte de l'organisateur
 * (en-tete `Stripe-Account`), avec `application_fee_amount` pour SONAA.
 * L'argent ne passe jamais par le compte de Mika, sauf la commission.
 *
 * LE REMBOURSEMENT aussi se fait sur le compte de l'organisateur. SONAA
 * garde sa commission quand l'organisateur rembourse par choix, et la rend
 * quand la soiree est annulee (`refund_application_fee`), comme le dit le
 * plan de remuneration.
 *
 * SANS CLE STRIPE, RIEN NE CASSE : les routes de paiement repondent 503 et
 * les billets gratuits se prennent quand meme. Le webhook a son propre
 * secret, STRIPE_WEBHOOK_BILLETS ; sans lui, le retour du navigateur suffit,
 * et le webhook ne fait que rattraper l'acheteur qui a ferme l'onglet. */

import {
  codeAutorisationValide,
  codeValide,
  compteValide,
  corpsSessionBillets,
  courrielValide,
  csvExport,
  dollars,
  etatSigne,
  lienDePaiement,
  lienDuBillet,
  lireCodeLien,
  lireCommande,
  lireEtatSigne,
  lireEvenement,
  lienStripeExistant,
  signatureStripeValide,
  uuidValide,
  type LigneExport,
} from '../../src/lib/billetterie.ts';
import { lireSession, sessionValide } from '../../src/lib/stripe-session.ts';

//ms comment : Settings that the ticket server needs
export interface EnvBilletterie {
  //ms comment : Address of the database
  readonly SUPABASE_URL: string;
  //ms comment : Public key of the database
  readonly SUPABASE_ANON_KEY?: string;
  //ms comment : Secret shared with the database, for the counters
  readonly STATS_SECRET?: string;
  //ms comment : Secret key of Stripe
  readonly STRIPE_SECRET_KEY?: string;
  /** Le secret du point de terminaison Connect, pose par `wrangler secret
      put STRIPE_WEBHOOK_BILLETS`. */
  //ms comment : Secret that proves a message comes from Stripe
  readonly STRIPE_WEBHOOK_BILLETS?: string;
  /** L'identifiant public de la plateforme Connect (ca_...), pour brancher
      un compte Stripe qui existe deja. Il n'est pas secret : il passe en
      clair dans l'adresse d'autorisation. Vide, le bouton ne s'affiche pas. */
  //ms comment : Identifier of our Stripe Connect platform
  readonly STRIPE_CONNECT_CLIENT_ID?: string;
  //ms comment : Service that sends the emails
  readonly EMAIL?: {
    send: (m: { to: string; from: { email: string; name: string }; replyTo?: string; subject: string; text: string }) => Promise<unknown>;
  };
}

//ms comment : Answer of the service
export interface Reponse {
  //ms comment : Current status
  readonly statut: number;
  //ms comment : Body text
  readonly corps: unknown;
  //ms comment : Kind of item
  readonly type?: string;
}

//ms comment : Email of the site owner
const MIKA = 'massivemedias@gmail.com';
//ms comment : Sender of the emails
const DE = { email: 'bonjour@sonaa.ca', name: 'SONAA' };
//ms comment : Address of Stripe
const STRIPE = 'https://api.stripe.com/v1';
//ms comment : Address of the site
const SITE = 'https://sonaa.ca';
/* Un message aux participants part a cinq cents personnes au plus : au-dela,
   la passerelle depasserait ce qu'un appel peut envoyer. */
//ms comment : Most people for one message
const MAX_DESTINATAIRES = 500;

//ms comment : Makes an answer
const json = (statut: number, corps: unknown): Reponse => ({ statut, corps });

//ms comment : Asks something to the database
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

//ms comment : Asks something to Stripe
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

//ms comment : An email to send
interface Courriel {
  //ms comment : Who receives it
  readonly to: string;
  //ms comment : Subject of the email
  readonly sujet: string;
  //ms comment : Text
  readonly texte: string;
  //ms comment : Address for the answers
  readonly repondre?: string;
}

//ms comment : Sends an email
async function ecrire(env: EnvBilletterie, c: Courriel): Promise<void> {
  if (!env.EMAIL) return;
  try {
    await env.EMAIL.send({ to: c.to, from: DE, subject: c.sujet.replace(/[\r\n]+/g, ' ').slice(0, 200), text: c.texte.slice(0, 8000), ...(c.repondre ? { replyTo: c.repondre } : {}) });
  } catch (e) {
    console.error('courriel de billetterie refuse', e instanceof Error ? e.message : String(e));
  }
}

/** Plusieurs courriels, cinq a la fois. */
//ms comment : Sends several emails, five at a time
async function ecrireTous(env: EnvBilletterie, liste: readonly Courriel[]): Promise<void> {
  for (let i = 0; i < liste.length; i += 5) await Promise.all(liste.slice(i, i + 5).map((c) => ecrire(env, c)));
}

//ms comment : Writes a date in Montreal time
const quand = (iso: string, langue: 'fr' | 'en'): string =>
  new Intl.DateTimeFormat(langue === 'en' ? 'en-CA' : 'fr-CA', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Toronto' }).format(new Date(iso));

//ms comment : Language of a request
const lang = (x: unknown): 'fr' | 'en' => (x === 'en' ? 'en' : 'fr');
//ms comment : Cleans a text and cuts it, or null
const chaine = (x: unknown, max: number): string | null => {
  if (typeof x !== 'string') return null;
  const t = x.trim().replace(/\s+/g, ' ');
  return t.length > 0 && t.length <= max ? t : null;
};

/* ═══ LES COURRIELS ═══ Texte seul, en francais ou en anglais selon la
   langue de la commande. Un lien par billet : chaque lien ouvre la page du
   billet et son code QR. */

//ms comment : Tickets to send
interface Billets {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Start
  readonly debut: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Language of the text
  readonly langue: 'fr' | 'en';
  //ms comment : Tickets
  readonly billets: readonly { code: string; type: string }[];
}

//ms comment : Links to the tickets, one on each line
const liens = (b: readonly { code: string; type: string }[]): string => b.map((x, i) => `${i + 1}. ${x.type} : ${lienDuBillet(x.code, SITE)}`).join('\n');

//ms comment : Writes the email that carries the tickets
function courrielDesBillets(p: Billets & { montant: number | null; invite?: string; message?: string | null }): { sujet: string; texte: string } {
  const en = p.langue === 'en';
  const total = p.montant === null || p.montant === 0 ? '' : en ? `\n\nTotal paid: ${dollars(p.montant, 'en-CA')}, all included.` : `\n\nTotal payé : ${dollars(p.montant)}, tout inclus.`;
  const tete = p.invite ? (en ? `${p.invite} put you on the guest list for` : `${p.invite} vous a mis sur la liste d'invités de`) : en ? 'Your tickets for' : 'Vos billets pour';
  /* Le mot de l'organisateur, tel qu'il l'a ecrit. */
  const mot = p.message ? `\n\n${p.message}` : '';
  return en
    ? {
        sujet: `Your tickets: ${p.titre}`,
        texte: `Hello ${p.nom},\n\n${tete} "${p.titre}", ${p.lieu}, ${quand(p.debut, 'en')}.\n\n${liens(p.billets)}\n\nShow the QR code of each ticket at the door, on your phone or printed. Each code lets one person in, once. You can give a ticket to a friend from its page.${mot}${total}\n\nLost this email? ${SITE}/#/billets/retrouver\n\nSONAA`,
      }
    : {
        sujet: `Vos billets : ${p.titre}`,
        texte: `Bonjour ${p.nom},\n\n${tete} « ${p.titre} », ${p.lieu}, ${quand(p.debut, 'fr')}.\n\n${liens(p.billets)}\n\nPrésentez le code QR de chaque billet à la porte, sur votre téléphone ou imprimé. Chaque code fait entrer une personne, une fois. Vous pouvez donner un billet à un ami depuis sa page.${mot}${total}\n\nCourriel perdu ? ${SITE}/#/billets/retrouver\n\nSONAA`,
      };
}

//ms comment : An order that has just been paid
interface Payee {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Event it belongs to
  readonly evenement: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Start
  readonly debut: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Email address
  readonly courriel: string | null;
  //ms comment : Language of the text
  readonly langue: 'fr' | 'en';
  //ms comment : Amount of money
  readonly montant: number;
  //ms comment : Tickets
  readonly billets: readonly { code: string; type: string }[];
  //ms comment : Email of the organizer
  readonly org_courriel?: string | null;
  //ms comment : True when the organizer wants an email for each sale
  readonly org_notifier?: boolean;
  //ms comment : Message shown or sent
  readonly message?: string | null;
}

//ms comment : Sends the emails after a payment
function apresPaiement(env: EnvBilletterie, ctx: ExecutionContext, p: Payee | undefined): void {
  if (!p) return;
  const liste: Courriel[] = [];
  if (p.courriel && p.billets.length > 0) {
    const c = courrielDesBillets({ ...p, montant: p.montant });
    liste.push({ to: p.courriel, sujet: c.sujet, texte: c.texte, repondre: p.org_courriel ?? MIKA });
  }
  /* L'organisateur qui l'a demande recoit un mot a chaque vente. */
  if (p.org_notifier && p.org_courriel) {
    liste.push({
      to: p.org_courriel,
      sujet: `Vente : ${p.billets.length} billet${p.billets.length > 1 ? 's' : ''}, ${p.titre}`,
      texte: `${p.nom} vient de prendre ${p.billets.length} billet${p.billets.length > 1 ? 's' : ''} pour « ${p.titre} » (${dollars(p.montant)}).\n\nVos chiffres : ${SITE}/#/organisateur\n\nSONAA`,
    });
  }
  ctx.waitUntil(ecrireTous(env, liste));
}

/* ═══ L'ACHETEUR ═══ */

//ms comment : Reads an event for the buyers
export async function evenement(env: EnvBilletterie, ctx: ExecutionContext, id: string | null, soiree: string | null, code: string | null, ref: string | null = null): Promise<Reponse> {
  if (!uuidValide(id) && !(soiree && soiree.length <= 120)) return json(400, { erreur: 'evenement illisible' });
  const args: Record<string, unknown> = uuidValide(id) ? { evenement: id } : { soiree };
  if (code && code.length <= 40) args['code'] = code;
  const r = await rpc<{ id: string } | null>(env, 'bil_evenement_public', args);
  if (!r.ok) return json(502, { erreur: r.message });
  /* Une visite par un lien de suivi : comptee a cote, sans faire attendre. */
  const lien = lireCodeLien(ref);
  if (lien && r.data && env.STATS_SECRET) ctx.waitUntil(rpc(env, 'bil_vue_lien', { secret: env.STATS_SECRET, evenement: r.data.id, lien }).then(() => undefined));
  return json(200, { evenement: r.data ?? null, paiement: Boolean(env.STRIPE_SECRET_KEY) });
}

//ms comment : Reasons why an order can be refused
const MOTIFS_COMMANDE = [
  'complet',
  'trop de demandes',
  'evenement ferme',
  'billet indisponible',
  'quantite refusee',
  'code invalide',
  'code epuise',
  'reponses manquantes',
  'noms manquants',
  'conditions refusees',
];

//ms comment : Places an order and opens the payment
export async function commander(env: EnvBilletterie, ctx: ExecutionContext, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const c = lireCommande(brut);
  if (!c) return json(400, { erreur: 'commande illisible' });
  const r = await rpc<{ id: string; montant: number; commission: number; stripe_compte: string | null; titre: string; lignes: { nom: string; prix: number; quantite: number }[] }[]>(
    env,
    'bil_ouvrir_commande',
    {
      secret: env.STATS_SECRET,
      evenement: c.evenement,
      panier: c.lignes,
      nom: c.nom,
      courriel: c.courriel,
      langue: c.langue,
      code: c.code,
      lien: c.lien,
      reponses: c.reponses,
      infolettre: c.infolettre,
      accepte: c.accepte,
    }
  );
  if (!r.ok) {
    for (const motif of MOTIFS_COMMANDE) {
      if (r.message.includes(motif)) return json(motif === 'trop de demandes' ? 429 : 409, { erreur: motif });
    }
    return json(502, { erreur: r.message });
  }
  const o = r.data[0];
  if (!o) return json(502, { erreur: 'commande non ecrite' });

  /* GRATUIT (ou ramene a zero par un code) : pas de Stripe, la commande est
     payee sur-le-champ. */
  if (o.montant === 0) {
    const p = await rpc<Payee[]>(env, 'bil_payer_commande', { secret: env.STATS_SECRET, session: null, paye: 0, commande: o.id });
    if (!p.ok) return json(502, { erreur: p.message });
    apresPaiement(env, ctx, p.data[0]);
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
//ms comment : Asks Stripe whether it was paid, and notes it
async function constater(env: EnvBilletterie, ctx: ExecutionContext, session: string, compte: string): Promise<'payee' | 'attente' | 'erreur'> {
  if (!env.STATS_SECRET) return 'erreur';
  const s = await stripe(env, `/checkout/sessions/${session}`, undefined, compte);
  const lue = s ? lireSession(s) : null;
  if (!lue) return 'erreur';
  if (!lue.payee) return 'attente';
  /* Le courriel que Stripe a demande : la seule adresse d'un acheteur qui a
     paye a la porte sur son telephone. */
  const details = s?.['customer_details'] as { email?: unknown } | undefined;
  const courrielStripe = typeof details?.email === 'string' && courrielValide(details.email) ? details.email.toLowerCase() : null;
  const p = await rpc<Payee[]>(env, 'bil_payer_commande', { secret: env.STATS_SECRET, session: lue.session, paye: lue.montant, commande: null, courriel_stripe: courrielStripe });
  if (!p.ok) return 'erreur';
  apresPaiement(env, ctx, p.data[0]);
  return 'payee';
}

//ms comment : Checks a payment when the buyer comes back
export async function confirmer(env: EnvBilletterie, ctx: ExecutionContext, brut: unknown): Promise<Reponse> {
  if (!env.STRIPE_SECRET_KEY) return json(503, { erreur: 'paiement non configure' });
  const o = (brut ?? {}) as { session?: unknown; compte?: unknown };
  if (!sessionValide(o.session) || !compteValide(o.compte)) return json(400, { erreur: 'session illisible' });
  const r = await constater(env, ctx, o.session, o.compte);
  if (r === 'erreur') return json(502, { erreur: 'Stripe ne repond pas' });
  return json(200, { payee: r === 'payee' });
}

/** Le telephone de l'acheteur ouvre le code QR que la porte lui montre :
    il est envoye sur la session Stripe que la porte a ouverte, sur le
    compte de l'organisateur. Une session deja payee est constatee. */
//ms comment : Opens the payment of a sale started at the door
export async function payer(env: EnvBilletterie, ctx: ExecutionContext, commande: string | null): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  if (!uuidValide(commande)) return json(400, { erreur: 'commande illisible' });
  const r = await rpc<{ statut: string; stripe_compte: string | null; stripe_session: string | null }[]>(env, 'bil_commande_a_payer', { secret: env.STATS_SECRET, commande });
  if (!r.ok) return json(502, { erreur: r.message });
  const c = r.data[0];
  if (!c) return json(404, { erreur: 'commande inconnue' });
  if (c.statut === 'payee') return json(200, { payee: true });
  if (c.statut !== 'ouverte' || !sessionValide(c.stripe_session) || !compteValide(c.stripe_compte)) return json(409, { erreur: 'commande fermee' });
  if (!env.STRIPE_SECRET_KEY) return json(503, { erreur: 'paiement non configure' });
  const s = await stripe(env, `/checkout/sessions/${c.stripe_session}`, undefined, c.stripe_compte);
  if (!s) return json(502, { erreur: 'Stripe ne repond pas' });
  if (s['status'] === 'open' && typeof s['url'] === 'string') return json(200, { url: s['url'] });
  if (s['status'] === 'complete' && (await constater(env, ctx, c.stripe_session, c.stripe_compte)) === 'payee') return json(200, { payee: true });
  return json(409, { erreur: 'commande fermee' });
}

//ms comment : Listens to what Stripe says
export async function webhook(env: EnvBilletterie, ctx: ExecutionContext, req: Request): Promise<Reponse> {
  if (!env.STRIPE_WEBHOOK_BILLETS) return json(503, { erreur: 'webhook non configure' });
  const corps = await req.text();
  if (!(await signatureStripeValide(corps, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_BILLETS))) return json(400, { erreur: 'signature refusee' });
  let e: { type?: unknown; account?: unknown; data?: { object?: Record<string, unknown> } } = {};
  try {
    e = JSON.parse(corps) as typeof e;
  } catch {
    return json(400, { erreur: 'corps illisible' });
  }
  const objet = e.data?.object ?? {};
  if (!compteValide(e.account)) return json(200, { ignore: true });

  /* UN REMBOURSEMENT FAIT CHEZ STRIPE, hors de SONAA : quand la charge est
     remboursee en entier, la commande l'est aussi, et ses billets ne font
     plus entrer personne. Un remboursement fait depuis SONAA arrive ici
     aussi : la commande est deja notee, rien ne se passe. */
  if (e.type === 'charge.refunded') {
    if (objet['refunded'] !== true || typeof objet['payment_intent'] !== 'string' || !env.STATS_SECRET) return json(200, { ignore: true });
    const pi = await stripe(env, `/payment_intents/${objet['payment_intent']}`, undefined, e.account);
    const commande = (pi?.['metadata'] as Record<string, unknown> | undefined)?.['commande_id'];
    if (!pi) return json(500, { erreur: 'a reessayer' });
    if (!uuidValide(commande)) return json(200, { ignore: true });
    const a = await rpc<{ montant: number }[]>(env, 'bil_a_rembourser', { secret: env.STATS_SECRET, membre: null, commande, code: null });
    if (!a.ok) return json(500, { erreur: 'a reessayer' });
    const reste = a.data[0];
    if (reste) {
      const n = await rpc<{ liberees: number; evenement: string }[]>(env, 'bil_noter_remboursement', { secret: env.STATS_SECRET, commande, code: null, montant: reste.montant, commission_rendue: 0 });
      const l = n.ok ? n.data[0] : undefined;
      if (l && l.liberees > 0) ctx.waitUntil(prevenirAttente(env, null, l.evenement, l.liberees));
    }
    return json(200, { ok: true });
  }

  if (e.type !== 'checkout.session.completed' && e.type !== 'checkout.session.async_payment_succeeded') return json(200, { ignore: true });
  const session = objet['id'];
  if (!sessionValide(session)) return json(200, { ignore: true });
  /* On relit la session plutot que de croire le corps : une seule source de
     verite, la meme que pour le retour du navigateur. Une erreur rend 500 :
     Stripe reessaiera. */
  const r = await constater(env, ctx, session, e.account);
  return r === 'erreur' ? json(500, { erreur: 'a reessayer' }) : json(200, { ok: true });
}

//ms comment : Reads a ticket
export async function billet(env: EnvBilletterie, code: string | null): Promise<Reponse> {
  if (!codeValide(code)) return json(400, { erreur: 'code illisible' });
  const r = await rpc<unknown>(env, 'bil_billet', { code });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, { billet: r.data }) : json(404, { erreur: 'billet inconnu' });
}

/** Donner son billet a un ami : un nouveau code part chez l'ami, l'ancien
    ne vaut plus rien. Gratuit, comme le veut le projet de loi quebecois sur
    la revente. Trois fois au plus par billet. */
//ms comment : Gives a ticket to somebody
export async function transferer(env: EnvBilletterie, ctx: ExecutionContext, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const o = (brut ?? {}) as Record<string, unknown>;
  const nom = chaine(o['nom'], 120);
  const courriel = chaine(o['courriel'], 200)?.toLowerCase() ?? null;
  if (!codeValide(o['code']) || !nom || !courrielValide(courriel)) return json(400, { erreur: 'transfert illisible' });
  const r = await rpc<{ nouveau: string; type: string; titre: string; lieu: string; debut: string; ancien_nom: string; ancien_courriel: string | null; langue: 'fr' | 'en' }[]>(
    env,
    'bil_transferer',
    { secret: env.STATS_SECRET, code: o['code'], nom, courriel }
  );
  if (!r.ok) return /transfert refuse/.test(r.message) ? json(409, { erreur: 'transfert refuse' }) : json(502, { erreur: r.message });
  const t = r.data[0];
  if (!t) return json(502, { erreur: 'transfert non ecrit' });
  const langue = lang(o['langue']);
  const c = courrielDesBillets({ titre: t.titre, lieu: t.lieu, debut: t.debut, nom, langue, billets: [{ code: t.nouveau, type: t.type }], montant: null });
  const pour: Courriel[] = [
    {
      to: courriel,
      sujet: c.sujet,
      texte: (langue === 'en' ? `${t.ancien_nom} gave you a ticket.\n\n` : `${t.ancien_nom} vous a donné un billet.\n\n`) + c.texte,
    },
  ];
  if (t.ancien_courriel) {
    pour.push({
      to: t.ancien_courriel,
      sujet: t.langue === 'en' ? `Ticket given: ${t.titre}` : `Billet donné : ${t.titre}`,
      texte:
        t.langue === 'en'
          ? `Your ticket "${t.type}" for "${t.titre}" now belongs to ${nom}. The old QR code no longer lets anyone in.\n\nSONAA`
          : `Votre billet « ${t.type} » pour « ${t.titre} » appartient maintenant à ${nom}. L'ancien code QR ne fait plus entrer personne.\n\nSONAA`,
    });
  }
  ctx.waitUntil(ecrireTous(env, pour));
  return json(200, { code: t.nouveau });
}

/** Renvoyer ses billets : la reponse est toujours la meme, qu'il y ait des
    billets ou non, et ils ne partent qu'a l'adresse donnee. */
//ms comment : Sends the lost tickets again
export async function retrouver(env: EnvBilletterie, ctx: ExecutionContext, brut: unknown, ip: string): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const o = (brut ?? {}) as Record<string, unknown>;
  const courriel = chaine(o['courriel'], 200)?.toLowerCase() ?? null;
  if (!courrielValide(courriel)) return json(400, { erreur: 'courriel illisible' });
  const a = await rpc<boolean>(env, 'bil_limiter', { secret: env.STATS_SECRET, cle: `retrouver:${courriel}`, max: 3, secondes: 3600 });
  const b = await rpc<boolean>(env, 'bil_limiter', { secret: env.STATS_SECRET, cle: `retrouver-ip:${ip}`, max: 10, secondes: 3600 });
  if (!a.ok || !b.ok) return json(502, { erreur: 'base injoignable' });
  if (!a.data || !b.data) return json(429, { erreur: 'trop de demandes' });
  const r = await rpc<{ titre: string; lieu: string; debut: string; billets: { code: string; type: string }[] }[]>(env, 'bil_billets_du_courriel', { secret: env.STATS_SECRET, courriel });
  if (r.ok && r.data.length > 0) {
    const langue = lang(o['langue']);
    const corps = r.data.map((s) => `${s.titre}, ${s.lieu}, ${quand(s.debut, langue)}\n${liens(s.billets)}`).join('\n\n');
    ctx.waitUntil(
      ecrire(env, {
        to: courriel,
        sujet: langue === 'en' ? 'Your SONAA tickets' : 'Vos billets SONAA',
        texte: langue === 'en' ? `Hello,\n\nHere are your tickets for upcoming nights.\n\n${corps}\n\nSONAA` : `Bonjour,\n\nVoici vos billets pour les soirées à venir.\n\n${corps}\n\nSONAA`,
      })
    );
  }
  return json(200, { ok: true });
}

//ms comment : Adds somebody to the waiting list
export async function attendre(env: EnvBilletterie, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const o = (brut ?? {}) as Record<string, unknown>;
  const nom = chaine(o['nom'], 120);
  const courriel = chaine(o['courriel'], 200)?.toLowerCase() ?? null;
  if (!uuidValide(o['evenement']) || !nom || !courrielValide(courriel)) return json(400, { erreur: 'inscription illisible' });
  const r = await rpc<boolean>(env, 'bil_attendre', {
    secret: env.STATS_SECRET,
    evenement: o['evenement'],
    nom,
    courriel,
    langue: lang(o['langue']),
    motif: o['motif'] === 'ouverture' ? 'ouverture' : 'complet',
  });
  if (!r.ok) {
    if (/trop de demandes/.test(r.message)) return json(429, { erreur: 'trop de demandes' });
    if (/evenement ferme/.test(r.message)) return json(409, { erreur: 'evenement ferme' });
    return json(502, { erreur: r.message });
  }
  return json(200, { ok: true });
}

/** Prevenir la liste d'attente, dans l'ordre d'arrivee. `membre` nul : la
    passerelle elle-meme, apres un remboursement fait chez Stripe. */
//ms comment : Tells the waiting list that there is room
async function prevenirAttente(env: EnvBilletterie, membre: string | null, ev: string, combien: number | null): Promise<number> {
  const r = await rpc<{ nom: string; courriel: string; langue: 'fr' | 'en'; titre: string }[]>(env, 'bil_prevenir_attente', { secret: env.STATS_SECRET, membre, evenement: ev, combien });
  if (!r.ok) return 0;
  const lien = `${SITE}/#/billets/${ev}`;
  await ecrireTous(
    env,
    r.data.map((p) => ({
      to: p.courriel,
      sujet: p.langue === 'en' ? `Tickets available: ${p.titre}` : `Des billets se libèrent : ${p.titre}`,
      texte:
        p.langue === 'en'
          ? `Hello ${p.nom},\n\nTickets are available again for "${p.titre}". First come, first served:\n${lien}\n\nSONAA`
          : `Bonjour ${p.nom},\n\nDes billets sont de nouveau disponibles pour « ${p.titre} ». Premiers arrivés, premiers servis :\n${lien}\n\nSONAA`,
    }))
  );
  return r.data.length;
}

/* ═══ LA PORTE ═══ */

//ms comment : Whether a text is the key of a door
const cleValide = (x: unknown): x is string => typeof x === 'string' && /^[0-9a-f]{24}$/.test(x);

//ms comment : Reads the list of the door
export async function listeScan(env: EnvBilletterie, evenementId: string | null, cle: string | null, depuis: string | null): Promise<Reponse> {
  if (!uuidValide(evenementId) || !cleValide(cle)) return json(400, { erreur: 'porte illisible' });
  const args: Record<string, unknown> = { evenement: evenementId, cle };
  if (depuis && Number.isFinite(Date.parse(depuis))) args['depuis'] = depuis;
  const r = await rpc<unknown>(env, 'bil_liste_scan', args);
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, r.data) : json(403, { erreur: 'cle refusee' });
}

//ms comment : Lets a ticket in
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

//ms comment : Takes back an entry
export async function annulerEntree(env: EnvBilletterie, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as { evenement?: unknown; cle?: unknown; code?: unknown; portier?: unknown; quand?: unknown; entree?: unknown };
  if (!uuidValide(o.evenement) || !cleValide(o.cle) || !codeValide(o.code)) return json(400, { erreur: 'scan illisible' });
  //ms comment : Reads a time, or null
  const heure = (x: unknown): string | null => (typeof x === 'string' && x.length <= 40 && Number.isFinite(Date.parse(x)) ? x : null);
  const r = await rpc<boolean>(env, 'bil_annuler_entree', {
    evenement: o.evenement,
    cle: o.cle,
    code: o.code,
    portier: typeof o.portier === 'string' ? o.portier.slice(0, 60) : null,
    quand: heure(o.quand),
    entree: heure(o.entree),
  });
  if (!r.ok) return /cle refusee/.test(r.message) ? json(403, { erreur: 'cle refusee' }) : json(502, { erreur: r.message });
  return json(200, { annule: r.data });
}

//ms comment : Sells tickets at the door for cash
export async function ventePorte(env: EnvBilletterie, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const q = typeof o['quantite'] === 'number' ? Math.floor(o['quantite']) : 0;
  if (!uuidValide(o['evenement']) || !cleValide(o['cle']) || !uuidValide(o['type']) || q < 1 || q > 10) return json(400, { erreur: 'vente illisible' });
  const r = await rpc<{ montant: number; billets: number }[]>(env, 'bil_vente_porte', {
    evenement: o['evenement'],
    cle: o['cle'],
    type: o['type'],
    quantite: q,
    nom: chaine(o['nom'], 120),
    portier: chaine(o['portier'], 60),
  });
  if (!r.ok) {
    if (/vente refusee/.test(r.message)) return json(403, { erreur: 'vente refusee' });
    if (/complet/.test(r.message)) return json(409, { erreur: 'complet' });
    if (/indisponible/.test(r.message)) return json(409, { erreur: 'billet indisponible' });
    return json(502, { erreur: r.message });
  }
  return json(200, r.data[0] ?? { montant: 0, billets: 0 });
}

/** La porte compose une vente payee par carte : elle rend le lien a
    montrer en code QR. L'acheteur paie sur son telephone ; ses billets
    naissent deja entres. */
//ms comment : Starts a sale by card at the door
export async function venteCarte(env: EnvBilletterie, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const q = typeof o['quantite'] === 'number' ? Math.floor(o['quantite']) : 0;
  if (!uuidValide(o['evenement']) || !cleValide(o['cle']) || !uuidValide(o['type']) || q < 1 || q > 10) return json(400, { erreur: 'vente illisible' });
  if (!env.STRIPE_SECRET_KEY || !env.STATS_SECRET) return json(503, { erreur: 'paiement non configure' });
  const r = await rpc<{ id: string; montant: number; commission: number; stripe_compte: string | null; titre: string; lignes: { nom: string; prix: number; quantite: number }[] }[]>(env, 'bil_vente_porte_carte', {
    evenement: o['evenement'],
    cle: o['cle'],
    type: o['type'],
    quantite: q,
    nom: chaine(o['nom'], 120),
    portier: chaine(o['portier'], 60),
  });
  if (!r.ok) {
    if (/vente refusee/.test(r.message)) return json(403, { erreur: 'vente refusee' });
    if (/complet/.test(r.message)) return json(409, { erreur: 'complet' });
    if (/gratuit/.test(r.message)) return json(409, { erreur: 'gratuit' });
    if (/indisponible/.test(r.message)) return json(409, { erreur: 'billet indisponible' });
    return json(502, { erreur: r.message });
  }
  const v = r.data[0];
  if (!v || !compteValide(v.stripe_compte)) return json(502, { erreur: 'vente non ecrite' });
  /* La session s'ouvre tout de suite, comme pour un achat en ligne : elle
     expire a trente minutes, la base tient les places trente-cinq. */
  const lien = lienDePaiement(v.id, SITE);
  const corps = corpsSessionBillets(
    { id: v.id, evenement: o['evenement'] as string, titre: v.titre, lignes: v.lignes, commission: v.commission, courriel: null, langue: 'fr', compte: v.stripe_compte, retour: lien },
    Date.now(),
    SITE
  );
  const s = await stripe(env, '/checkout/sessions', corps, v.stripe_compte, `billets-${v.id}`);
  if (!s || !sessionValide(s['id'])) return json(502, { erreur: 'Stripe refuse la session' });
  await rpc(env, 'bil_noter_session', { secret: env.STATS_SECRET, commande: v.id, session: s['id'] });
  return json(200, { commande: v.id, montant: v.montant, lien });
}

/** Ou en est une vente par carte. Si l'acheteur a paye mais que ni le
    retour de son navigateur ni le webhook ne sont encore arrives, la porte
    le constate elle-meme chez Stripe. */
//ms comment : Asks whether that sale was paid
export async function etatVenteCarte(env: EnvBilletterie, ctx: ExecutionContext, evenementId: string | null, cle: string | null, commande: string | null): Promise<Reponse> {
  if (!uuidValide(evenementId) || !cleValide(cle) || !uuidValide(commande)) return json(400, { erreur: 'porte illisible' });
  //ms comment : Reads the sale
  const lire = () => rpc<{ statut: string; montant: number; stripe_session: string | null; stripe_compte: string | null; billets: number }[]>(env, 'bil_etat_vente_porte', { evenement: evenementId, cle, commande });
  let r = await lire();
  if (!r.ok) return json(502, { erreur: r.message });
  let e = r.data[0];
  if (!e) return json(404, { erreur: 'commande inconnue' });
  if (e.statut === 'ouverte' && sessionValide(e.stripe_session) && compteValide(e.stripe_compte)) {
    if ((await constater(env, ctx, e.stripe_session, e.stripe_compte)) === 'payee') {
      r = await lire();
      e = (r.ok ? r.data[0] : undefined) ?? e;
    }
  }
  return json(200, { statut: e.statut, montant: e.montant, billets: e.billets });
}

/* ═══ L'ORGANISATEUR ═══ */

//ms comment : An organizer
interface Organisateur {
  //ms comment : Identifier of the member
  readonly membre: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Stripe account of the organizer
  readonly stripe_compte: string | null;
  //ms comment : True when it can receive money
  readonly pret: boolean;
  //ms comment : GST number, the federal tax
  readonly tps: string | null;
  //ms comment : QST number, the Quebec tax
  readonly tvq: string | null;
  //ms comment : True to receive an email for each sale
  readonly notifier: boolean;
}

//ms comment : Reads an organizer
async function lireOrganisateur(env: EnvBilletterie, membre: string): Promise<Organisateur | null | 'erreur'> {
  const r = await rpc<Organisateur[]>(env, 'bil_organisateur', { secret: env.STATS_SECRET, membre });
  if (!r.ok) return 'erreur';
  return r.data[0] ?? null;
}

//ms comment : Saves an organizer
async function noterOrganisateur(env: EnvBilletterie, o: Organisateur): Promise<boolean> {
  const r = await rpc(env, 'bil_noter_organisateur', {
    secret: env.STATS_SECRET,
    membre: o.membre,
    nom: o.nom,
    courriel: o.courriel,
    stripe_compte: o.stripe_compte,
    pret: o.pret,
    tps: o.tps,
    tvq: o.tvq,
    notifier: o.notifier,
  });
  return r.ok;
}

//ms comment : Everything the organizer page needs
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
    organisateur: o ? { nom: o.nom, courriel: o.courriel, branche: Boolean(o.stripe_compte), pret: o.pret, tps: o.tps, tvq: o.tvq, notifier: o.notifier } : null,
    evenements: ev && ev.ok ? ev.data : [],
    paiement: Boolean(env.STRIPE_SECRET_KEY),
    existant: Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_CONNECT_CLIENT_ID),
  });
}

//ms comment : Saves the identity of an organizer
export async function enregistrerOrganisateur(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const b = (brut ?? {}) as Record<string, unknown>;
  const nom = typeof b['nom'] === 'string' ? b['nom'].trim().slice(0, 120) : '';
  const courriel = typeof b['courriel'] === 'string' ? b['courriel'].trim().toLowerCase().slice(0, 200) : '';
  if (!nom || !courrielValide(courriel)) return json(400, { erreur: 'nom ou courriel' });
  const avant = await lireOrganisateur(env, membre);
  if (avant === 'erreur') return json(502, { erreur: 'base injoignable' });
  const tps = typeof b['tps'] === 'string' ? b['tps'].trim().slice(0, 40) || null : null;
  const tvq = typeof b['tvq'] === 'string' ? b['tvq'].trim().slice(0, 40) || null : null;
  const ok = await noterOrganisateur(env, { membre, nom, courriel, stripe_compte: avant?.stripe_compte ?? null, pret: avant?.pret ?? false, tps, tvq, notifier: b['notifier'] === true });
  if (!ok) return json(502, { erreur: 'non enregistre' });
  if (!avant) ctx.waitUntil(ecrire(env, { to: MIKA, sujet: `Nouvel organisateur : ${nom}`, texte: `${nom} <${courriel}> vient d'ouvrir un compte organisateur sur la billetterie.`, repondre: courriel }));
  return json(200, { ok: true });
}

//ms comment : Creates a Stripe account and opens it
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

/* UN COMPTE STRIPE QUI EXISTE DEJA (8 decembre 2026) : celui d'un label ou
   d'un collectif, branche par l'autorisation OAuth de Stripe Connect au lieu
   d'un compte Express cree ici. L'organisateur s'y connecte chez Stripe, et
   Stripe le renvoie a la passerelle avec un code qu'elle echange contre
   l'identifiant du compte. Un compte Express commence et pas fini est
   remplace ; un compte deja pret ne l'est jamais, ses ventes passees y
   vivent. */
//ms comment : Links a Stripe account that already exists
export async function brancherExistant(env: EnvBilletterie, membre: string): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_CONNECT_CLIENT_ID) return json(503, { erreur: 'paiement non configure' });
  const o = await lireOrganisateur(env, membre);
  if (o === 'erreur') return json(502, { erreur: 'base injoignable' });
  if (!o) return json(409, { erreur: 'profil d organisateur d abord' });
  if (o.stripe_compte && o.pret) return json(409, { erreur: 'stripe deja branche' });
  return json(200, { url: lienStripeExistant(env.STRIPE_CONNECT_CLIENT_ID, await etatSigne(membre, env.STATS_SECRET), o.courriel) });
}

/** Le retour de Stripe : rend l'adresse de la page organisateur ou envoyer
    le navigateur, avec l'issue (retour, refuse, deja ou erreur). */
//ms comment : Receives the answer of Stripe about that link
export async function retourStripe(env: EnvBilletterie, code: string | null, etat: string | null, refus: string | null): Promise<string> {
  //ms comment : Sends the browser back to the organizer page
  const aller = (issue: string): string => `${SITE}/#/organisateur?stripe=${issue}`;
  if (!env.STATS_SECRET || !env.STRIPE_SECRET_KEY) return aller('erreur');
  const membre = await lireEtatSigne(etat, env.STATS_SECRET);
  if (!membre) return aller('erreur');
  if (refus) return aller('refuse');
  if (!codeAutorisationValide(code)) return aller('erreur');
  const o = await lireOrganisateur(env, membre);
  if (!o || o === 'erreur') return aller('erreur');
  if (o.stripe_compte && o.pret) return aller('deja');
  let compte: unknown = null;
  try {
    const corps = new URLSearchParams({ grant_type: 'authorization_code', code });
    const r = await fetch('https://connect.stripe.com/oauth/token', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded' },
      body: corps.toString(),
    });
    const j = (await r.json().catch(() => null)) as Record<string, unknown> | null;
    if (!r.ok) console.error('stripe oauth refuse', JSON.stringify(j?.['error'] ?? r.status));
    compte = j?.['stripe_user_id'];
  } catch (e) {
    console.error('stripe oauth injoignable', e instanceof Error ? e.message : String(e));
  }
  if (!compteValide(compte)) return aller('erreur');
  const a = await stripe(env, `/accounts/${compte}`);
  const ok = await noterOrganisateur(env, { ...o, stripe_compte: compte, pret: a?.['charges_enabled'] === true });
  return aller(ok ? 'retour' : 'erreur');
}

//ms comment : Saves an event
export async function enregistrerEvenement(env: EnvBilletterie, membre: string, brut: unknown): Promise<Reponse> {
  if (!env.STATS_SECRET) return json(503, { erreur: 'passerelle non configuree' });
  const e = lireEvenement(brut);
  if (typeof e === 'string') return json(400, { erreur: e });
  const r = await rpc<string>(env, 'bil_enregistrer_evenement', { secret: env.STATS_SECRET, membre, e });
  if (!r.ok) return json(/inconnu/.test(r.message) ? 404 : 502, { erreur: r.message });
  return json(200, { id: r.data });
}

//ms comment : Event named in a request, or null
const evenementDe = (brut: unknown): string | null => {
  const id = (brut as { evenement?: unknown } | null)?.evenement;
  return uuidValide(id) ? id : null;
};

//ms comment : Makes a new key for the door
export async function nouvelleCle(env: EnvBilletterie, membre: string, brut: unknown): Promise<Reponse> {
  const id = evenementDe(brut);
  if (!env.STATS_SECRET || !id) return json(400, { erreur: 'evenement illisible' });
  const r = await rpc<string | null>(env, 'bil_nouvelle_cle', { secret: env.STATS_SECRET, membre, evenement: id });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, { cle: r.data }) : json(404, { erreur: 'evenement inconnu' });
}

//ms comment : Gives the table of the tickets
export async function exporter(env: EnvBilletterie, membre: string, evenementId: string | null): Promise<Reponse> {
  if (!env.STATS_SECRET || !uuidValide(evenementId)) return json(400, { erreur: 'evenement illisible' });
  const r = await rpc<LigneExport[]>(env, 'bil_export', { secret: env.STATS_SECRET, membre, evenement: evenementId });
  if (!r.ok) return json(502, { erreur: r.message });
  return { statut: 200, corps: csvExport(r.data), type: 'text/csv; charset=utf-8' };
}

/** Lire pour l'organisateur : commandes, liste d'attente, rapport. */
//ms comment : Reads the orders, the waiting list or the numbers
export async function lirePourOrganisateur(env: EnvBilletterie, membre: string, fonction: 'bil_commandes' | 'bil_attente' | 'bil_rapport' | 'bil_paniers', evenementId: string | null): Promise<Reponse> {
  if (!env.STATS_SECRET || !uuidValide(evenementId)) return json(400, { erreur: 'evenement illisible' });
  const r = await rpc<unknown>(env, fonction, { secret: env.STATS_SECRET, membre, evenement: evenementId });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data === null ? json(404, { erreur: 'evenement inconnu' }) : json(200, { donnees: r.data });
}

//ms comment : Changes an order
export async function modifierCommande(env: EnvBilletterie, membre: string, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const nom = chaine(o['nom'], 120);
  const courriel = chaine(o['courriel'], 200)?.toLowerCase() ?? null;
  const note = typeof o['note'] === 'string' ? o['note'].trim().slice(0, 1000) : null;
  if (!env.STATS_SECRET || !uuidValide(o['commande']) || !nom || (courriel !== null && !courrielValide(courriel))) return json(400, { erreur: 'commande illisible' });
  const r = await rpc<boolean>(env, 'bil_modifier_commande', { secret: env.STATS_SECRET, membre, commande: o['commande'], nom, courriel, note });
  if (!r.ok) return json(502, { erreur: r.message });
  return r.data ? json(200, { ok: true }) : json(404, { erreur: 'commande inconnue' });
}

//ms comment : Sends the tickets of an order again
export async function renvoyer(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const id = (brut as { commande?: unknown } | null)?.commande;
  if (!env.STATS_SECRET || !uuidValide(id)) return json(400, { erreur: 'commande illisible' });
  const r = await rpc<Payee[]>(env, 'bil_commande_billets', { secret: env.STATS_SECRET, membre, commande: id });
  if (!r.ok) return json(502, { erreur: r.message });
  const p = r.data[0];
  if (!p) return json(404, { erreur: 'commande inconnue' });
  if (!p.courriel) return json(409, { erreur: 'sans courriel' });
  if (!p.billets || p.billets.length === 0) return json(409, { erreur: 'aucun billet' });
  const c = courrielDesBillets({ ...p, montant: null });
  ctx.waitUntil(ecrire(env, { to: p.courriel, sujet: c.sujet, texte: c.texte }));
  return json(200, { ok: true });
}

/** Rembourser une commande ou un seul billet. Chez Stripe d'abord, puis en
    base. Une commande sans paiement Stripe (invite, porte, gratuite) est
    seulement annulee. `annulation` : la soiree est annulee, SONAA rend sa
    commission. */
//ms comment : Pays back an order, or one ticket of it
async function rembourserUne(env: EnvBilletterie, membre: string | null, commande: string, code: string | null, annulation: boolean): Promise<{ ok: true; liberees: number } | { ok: false; erreur: string }> {
  const a = await rpc<{ stripe_compte: string | null; stripe_session: string | null; source: string; montant: number | null; commission: number | null }[]>(env, 'bil_a_rembourser', {
    secret: env.STATS_SECRET,
    membre,
    commande,
    code,
  });
  if (!a.ok) return { ok: false, erreur: a.message };
  const x = a.data[0];
  if (!x || x.montant === null) return { ok: false, erreur: 'rien a rembourser' };
  let rendue = 0;
  /* Paye par Stripe (en ligne, ou par carte a la porte) : rembourse sur la
     carte. Sinon (invite, comptant, commande ajoutee a la main) : annule. */
  const carte = sessionValide(x.stripe_session);
  if (carte && x.montant > 0) {
    if (!env.STRIPE_SECRET_KEY || !compteValide(x.stripe_compte) || !sessionValide(x.stripe_session)) return { ok: false, erreur: 'paiement non configure' };
    const s = await stripe(env, `/checkout/sessions/${x.stripe_session}`, undefined, x.stripe_compte);
    const pi = s?.['payment_intent'];
    if (typeof pi !== 'string') return { ok: false, erreur: 'Stripe ne repond pas' };
    const p = new URLSearchParams();
    p.set('payment_intent', pi);
    p.set('amount', String(x.montant));
    p.set('refund_application_fee', annulation ? 'true' : 'false');
    p.set('metadata[commande_id]', commande);
    if (code) p.set('metadata[billet]', code);
    const remb = await stripe(env, '/refunds', p, x.stripe_compte, `rembourse-${commande}-${code ?? 'tout'}`);
    if (!remb) return { ok: false, erreur: 'Stripe refuse le remboursement' };
    rendue = annulation ? (x.commission ?? 0) : 0;
  }
  const n = await rpc<{ liberees: number }[]>(env, 'bil_noter_remboursement', { secret: env.STATS_SECRET, commande, code, montant: carte ? x.montant : 0, commission_rendue: rendue });
  if (!n.ok) return { ok: false, erreur: n.message };
  return { ok: true, liberees: n.data[0]?.liberees ?? 0 };
}

//ms comment : Pays back when the organizer asks
export async function rembourser(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const code = o['code'] === null || o['code'] === undefined ? null : codeValide(o['code']) ? o['code'] : 'faux';
  if (!env.STATS_SECRET || !uuidValide(o['commande']) || code === 'faux' || !uuidValide(o['evenement'])) return json(400, { erreur: 'remboursement illisible' });
  const r = await rembourserUne(env, membre, o['commande'], code, false);
  if (!r.ok) return json(r.erreur === 'rien a rembourser' ? 404 : 502, { erreur: r.erreur });
  if (r.liberees > 0) ctx.waitUntil(prevenirAttente(env, membre, o['evenement'], r.liberees));
  return json(200, { ok: true });
}

/** Annuler la soiree : elle sort de la vente, et chaque commande payee est
    remboursee, commission de SONAA comprise. Cinquante commandes par appel ;
    la page relance tant qu'il en reste. */
//ms comment : Cancels an event and pays everyone back
export async function annulerSoiree(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const id = evenementDe(brut);
  if (!env.STATS_SECRET || !id) return json(400, { erreur: 'evenement illisible' });
  const ev = await rpc<{ id: string; titre: string }[]>(env, 'bil_mes_evenements', { secret: env.STATS_SECRET, membre });
  if (!ev.ok) return json(502, { erreur: ev.message });
  const e = ev.data.find((x) => x.id === id);
  if (!e) return json(404, { erreur: 'evenement inconnu' });
  const s = await rpc<boolean>(env, 'bil_changer_statut', { secret: env.STATS_SECRET, membre, evenement: id, statut: 'annule' });
  if (!s.ok) return json(502, { erreur: s.message });
  const c = await rpc<{ id: string; statut: string; source: string; carte: boolean; courriel: string | null; nom: string }[]>(env, 'bil_commandes', { secret: env.STATS_SECRET, membre, evenement: id });
  if (!c.ok) return json(502, { erreur: c.message });
  const aFaire = c.data.filter((x) => x.statut === 'payee');
  let faites = 0;
  const echecs: string[] = [];
  const prevenir: Courriel[] = [];
  for (const x of aFaire.slice(0, 50)) {
    const r = await rembourserUne(env, membre, x.id, null, true);
    if (r.ok) {
      faites += 1;
      if (x.courriel)
        prevenir.push({
          to: x.courriel,
          sujet: `Soirée annulée : ${e.titre}`,
          texte: `Bonjour ${x.nom},\n\n« ${e.titre} » est annulée. ${x.carte ? 'Votre commande est remboursée en entier sur votre carte, sous 5 à 10 jours.' : 'Vos billets sont annulés.'}\n\nThe night "${e.titre}" is cancelled. ${x.carte ? 'Your order is fully refunded to your card within 5 to 10 days.' : 'Your tickets are cancelled.'}\n\nSONAA`,
        });
    } else echecs.push(x.id);
  }
  ctx.waitUntil(ecrireTous(env, prevenir));
  return json(200, { rembourses: faites, restants: aFaire.length - faites, echecs });
}

//ms comment : Adds guests
export async function inviter(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const id = evenementDe(brut);
  if (!env.STATS_SECRET || !id || !Array.isArray(o['invites']) || o['invites'].length < 1 || o['invites'].length > 300) return json(400, { erreur: 'invites illisibles' });
  const invites = o['invites'].map((g) => {
    const x = (g ?? {}) as Record<string, unknown>;
    const courriel = chaine(x['courriel'], 200)?.toLowerCase() ?? null;
    return { nom: chaine(x['nom'], 120), courriel: courrielValide(courriel) ? courriel : null, places: typeof x['places'] === 'number' ? Math.max(1, Math.min(10, Math.floor(x['places']))) : 1 };
  });
  const langue = lang(o['langue']);
  const r = await rpc<{ titre: string; lieu: string; debut: string; invites: { nom: string; courriel: string | null; langue: 'fr' | 'en'; billets: { code: string; type: string }[] }[] }>(env, 'bil_inviter', {
    secret: env.STATS_SECRET,
    membre,
    evenement: id,
    invites: invites.filter((g) => g.nom),
    langue,
  });
  if (!r.ok) return json(/inconnu/.test(r.message) ? 404 : 502, { erreur: r.message });
  const org = await lireOrganisateur(env, membre);
  const auteur = org && org !== 'erreur' ? org.nom : 'SONAA';
  if (o['envoyer'] !== false) {
    ctx.waitUntil(
      ecrireTous(
        env,
        r.data.invites
          .filter((g) => g.courriel)
          .map((g) => {
            const c = courrielDesBillets({ titre: r.data.titre, lieu: r.data.lieu, debut: r.data.debut, nom: g.nom, langue: g.langue, billets: g.billets, montant: null, invite: auteur });
            return { to: g.courriel as string, sujet: c.sujet, texte: c.texte, ...(org && org !== 'erreur' ? { repondre: org.courriel } : {}) };
          })
      )
    );
  }
  return json(200, { ajoutes: r.data.invites.length, billets: r.data.invites.reduce((s, g) => s + g.billets.length, 0) });
}

/** Une commande vendue ailleurs (virement, comptant d'avance, partenaire),
    ajoutee par l'organisateur. Ses billets partent par courriel s'il le
    demande. */
//ms comment : Adds a sale made elsewhere
export async function commandeManuelle(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const id = evenementDe(brut);
  const q = typeof o['quantite'] === 'number' ? Math.floor(o['quantite']) : 0;
  const nom = chaine(o['nom'], 120);
  const courriel = chaine(o['courriel'], 200)?.toLowerCase() ?? null;
  const montant = typeof o['montant'] === 'number' && Number.isFinite(o['montant']) ? Math.max(0, Math.min(5000000, Math.round(o['montant']))) : 0;
  if (!env.STATS_SECRET || !id || !uuidValide(o['type']) || q < 1 || q > 10 || !nom || (courriel !== null && !courrielValide(courriel))) return json(400, { erreur: 'commande illisible' });
  const langue = lang(o['langue']);
  const r = await rpc<Payee>(env, 'bil_commande_manuelle', { secret: env.STATS_SECRET, membre, evenement: id, type: o['type'], quantite: q, nom, courriel, montant, langue });
  if (!r.ok) {
    if (/complet/.test(r.message)) return json(409, { erreur: 'complet' });
    if (/indisponible/.test(r.message)) return json(409, { erreur: 'billet indisponible' });
    return json(/inconnu/.test(r.message) ? 404 : 502, { erreur: r.message });
  }
  if (o['envoyer'] !== false && r.data.courriel) {
    const org = await lireOrganisateur(env, membre);
    const c = courrielDesBillets({ ...r.data, montant: null });
    ctx.waitUntil(ecrire(env, { to: r.data.courriel, sujet: c.sujet, texte: c.texte, ...(org && org !== 'erreur' ? { repondre: org.courriel } : {}) }));
  }
  return json(200, { billets: r.data.billets.length });
}

/** Reporter la soiree : nouvelle date, billets toujours valides, et un
    courriel a chaque detenteur, qui peut repondre a l'organisateur s'il ne
    peut plus venir. */
//ms comment : Moves an event and warns everyone
export async function reporter(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const id = evenementDe(brut);
  const debut = (brut as { debut?: unknown } | null)?.debut;
  if (!env.STATS_SECRET || !id || typeof debut !== 'string' || debut.length > 40 || !Number.isFinite(Date.parse(debut))) return json(400, { erreur: 'date refusee' });
  const r = await rpc<{ titre: string; lieu: string; adresse: string | null; avant: string; apres: string; organisateur: string; repondre: string; destinataires: { courriel: string; langue: 'fr' | 'en'; nom: string }[] }>(
    env,
    'bil_reporter',
    { secret: env.STATS_SECRET, membre, evenement: id, debut }
  );
  if (!r.ok) {
    if (/date refusee/.test(r.message)) return json(409, { erreur: 'date refusee' });
    if (/trop de messages/.test(r.message)) return json(429, { erreur: 'trop de messages' });
    return json(/inconnu/.test(r.message) ? 404 : 502, { erreur: r.message });
  }
  const x = r.data;
  const ou = x.adresse ? `${x.lieu}, ${x.adresse}` : x.lieu;
  ctx.waitUntil(
    ecrireTous(
      env,
      x.destinataires.slice(0, MAX_DESTINATAIRES).map((d) =>
        d.langue === 'en'
          ? {
              to: d.courriel,
              sujet: `New date: ${x.titre}`,
              texte: `Hello ${d.nom},\n\n"${x.titre}" is postponed. New date: ${quand(x.apres, 'en')}, ${ou} (it was ${quand(x.avant, 'en')}).\n\nYour tickets stay valid, nothing to do. If you cannot come on the new date, reply to this email to write to ${x.organisateur}.\n\nSONAA`,
              repondre: x.repondre,
            }
          : {
              to: d.courriel,
              sujet: `Nouvelle date : ${x.titre}`,
              texte: `Bonjour ${d.nom},\n\n« ${x.titre} » est reportée. Nouvelle date : ${quand(x.apres, 'fr')}, ${ou} (au lieu du ${quand(x.avant, 'fr')}).\n\nVos billets restent valides, rien à faire. Si vous ne pouvez pas venir à la nouvelle date, répondez à ce courriel pour écrire à ${x.organisateur}.\n\nSONAA`,
              repondre: x.repondre,
            }
      )
    )
  );
  return json(200, { prevenus: Math.min(MAX_DESTINATAIRES, x.destinataires.length) });
}

/** Relancer un panier abandonne : un seul courriel, avec le lien de vente. */
//ms comment : Sends a reminder for a purchase not finished
export async function relancer(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const id = (brut as { commande?: unknown } | null)?.commande;
  if (!env.STATS_SECRET || !uuidValide(id)) return json(400, { erreur: 'commande illisible' });
  const r = await rpc<{ courriel: string; nom: string; langue: 'fr' | 'en'; titre: string; evenement: string; organisateur: string; repondre: string }[]>(env, 'bil_relancer', {
    secret: env.STATS_SECRET,
    membre,
    commande: id,
  });
  if (!r.ok) return json(502, { erreur: r.message });
  const x = r.data[0];
  if (!x) return json(409, { erreur: 'deja relance' });
  const lien = `${SITE}/#/billets/${x.evenement}`;
  ctx.waitUntil(
    ecrire(
      env,
      x.langue === 'en'
        ? { to: x.courriel, sujet: `Your order: ${x.titre}`, texte: `Hello ${x.nom},\n\nYour order for "${x.titre}" was not completed. Tickets are still on sale here:\n${lien}\n\n${x.organisateur}, through SONAA`, repondre: x.repondre }
        : { to: x.courriel, sujet: `Votre commande : ${x.titre}`, texte: `Bonjour ${x.nom},\n\nVotre commande pour « ${x.titre} » ne s'est pas terminée. Les billets sont toujours en vente ici :\n${lien}\n\n${x.organisateur}, par SONAA`, repondre: x.repondre }
    )
  );
  return json(200, { ok: true });
}

//ms comment : Tells the waiting list when the organizer asks
export async function prevenir(env: EnvBilletterie, membre: string, brut: unknown): Promise<Reponse> {
  const id = evenementDe(brut);
  if (!env.STATS_SECRET || !id) return json(400, { erreur: 'evenement illisible' });
  return json(200, { prevenus: await prevenirAttente(env, membre, id, null) });
}

/** Ecrire aux participants : un courriel par personne, reponse a
    l'organisateur. Trois messages par soiree et par jour. */
//ms comment : Writes to the buyers
export async function message(env: EnvBilletterie, ctx: ExecutionContext, membre: string, brut: unknown): Promise<Reponse> {
  const o = (brut ?? {}) as Record<string, unknown>;
  const id = evenementDe(brut);
  const sujet = chaine(o['sujet'], 150);
  const texte = typeof o['texte'] === 'string' ? o['texte'].trim().slice(0, 5000) : '';
  const type = uuidValide(o['type']) ? o['type'] : null;
  if (!env.STATS_SECRET || !id || !sujet || texte.length < 2) return json(400, { erreur: 'message illisible' });
  const r = await rpc<{ titre: string; organisateur: string; repondre: string; destinataires: { courriel: string; langue: 'fr' | 'en' }[] }>(env, 'bil_destinataires', {
    secret: env.STATS_SECRET,
    membre,
    evenement: id,
    type,
  });
  if (!r.ok) {
    if (/trop de messages/.test(r.message)) return json(429, { erreur: 'trop de messages' });
    return json(/inconnu/.test(r.message) ? 404 : 502, { erreur: r.message });
  }
  const d = r.data.destinataires.slice(0, MAX_DESTINATAIRES);
  ctx.waitUntil(
    ecrireTous(
      env,
      d.map((x) => ({
        to: x.courriel,
        sujet: `${r.data.titre} : ${sujet}`,
        texte: `${texte}\n\n${x.langue === 'en' ? `${r.data.organisateur}, about "${r.data.titre}". Reply to this email to write to them.` : `${r.data.organisateur}, à propos de « ${r.data.titre} ». Répondez à ce courriel pour lui écrire.`}\n\nSONAA`,
        repondre: r.data.repondre,
      }))
    )
  );
  return json(200, { envoyes: d.length, coupes: r.data.destinataires.length - d.length });
}

/* ═══ LA TACHE PLANIFIEE ═══ Toutes les heures : le rappel aux personnes
   qui ont un billet pour une soiree du lendemain, et le courriel a celles
   qui attendaient l'ouverture d'une vente. La base marque ce qu'elle rend :
   rien ne part deux fois. */
//ms comment : Work done every hour
export async function tache(env: EnvBilletterie): Promise<void> {
  if (!env.STATS_SECRET) return;
  const r = await rpc<{ titre: string; lieu: string; adresse: string | null; debut: string; personnes: { courriel: string; nom: string; langue: 'fr' | 'en'; billets: { code: string; type: string }[] }[] }[]>(env, 'bil_rappels', {
    secret: env.STATS_SECRET,
  });
  if (!r.ok) {
    console.error('rappels de billetterie', r.message);
    return;
  }
  const liste: Courriel[] = [];
  /* La vente vient d'ouvrir : les personnes qui l'attendaient. */
  const o = await rpc<{ nom: string; courriel: string; langue: 'fr' | 'en'; titre: string; evenement: string }[]>(env, 'bil_ouvertures', { secret: env.STATS_SECRET });
  if (o.ok) {
    for (const p of o.data) {
      const lien = `${SITE}/#/billets/${p.evenement}`;
      liste.push(
        p.langue === 'en'
          ? { to: p.courriel, sujet: `On sale now: ${p.titre}`, texte: `Hello ${p.nom},\n\nTickets for "${p.titre}" are on sale:\n${lien}\n\nSONAA` }
          : { to: p.courriel, sujet: `En vente : ${p.titre}`, texte: `Bonjour ${p.nom},\n\nLes billets pour « ${p.titre} » sont en vente :\n${lien}\n\nSONAA` }
      );
    }
  } else console.error('ouvertures de billetterie', o.message);
  for (const s of r.data) {
    const ou = s.adresse ? `${s.lieu}, ${s.adresse}` : s.lieu;
    for (const p of s.personnes.slice(0, MAX_DESTINATAIRES)) {
      liste.push(
        p.langue === 'en'
          ? { to: p.courriel, sujet: `Tomorrow: ${s.titre}`, texte: `Hello ${p.nom},\n\nSee you tomorrow at "${s.titre}", ${ou}, ${quand(s.debut, 'en')}.\n\nYour tickets:\n${liens(p.billets)}\n\nSONAA` }
          : { to: p.courriel, sujet: `Demain : ${s.titre}`, texte: `Bonjour ${p.nom},\n\nOn se voit demain à « ${s.titre} », ${ou}, ${quand(s.debut, 'fr')}.\n\nVos billets :\n${liens(p.billets)}\n\nSONAA` }
      );
    }
  }
  await ecrireTous(env, liste);
}
