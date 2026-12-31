/* LES AVIS A MIKA : un nouveau membre, un set, un message du site, un bogue du
 * logiciel. Voir docs/adr/ADR-154-ecrire-a-sonaa.md.
 *
 * L'envoi de Cloudflare n'a jamais ete ouvert pour sonaa.ca : tout revenait en
 * 502. Resend y est inscrit, sa cle est deja un secret de Supabase.
 *
 * Seule la base appelle ici (`notifier_mika`), avec un secret de son coffre :
 * la fonction est deployee sans verify_jwt et demande a la base si c'est le bon. */

import { createClient } from 'jsr:@supabase/supabase-js@2';

//ms comment : The database, with every right
const service = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
  auth: { persistSession: false, autoRefreshToken: false },
});
//ms comment : Key of the email service, typed by Mika in Supabase
const CLE = (Deno.env.get('RESEND_API_KEY') ?? '').trim();
//ms comment : Address that receives the notices, the one Mika asked for
const MIKA = 'massivemedias@gmail.com';

//ms comment : Makes an answer
const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
//ms comment : A text, or nothing when it is something else
const texteDe = (x: unknown): string => (typeof x === 'string' ? x.trim() : '');

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ erreur: 'methode' }, 405);
  try {
    const { data: bon } = await service.rpc('secret_des_avis', { le_secret: req.headers.get('x-sonaa-secret') ?? '' });
    if (bon !== true) return json({ erreur: 'secret' }, 403);
    if (!CLE) return json({ erreur: 'cle' }, 503);
    const corps = (await req.json()) as Record<string, unknown>;
    const sujet = texteDe(corps.sujet).replace(/\s+/g, ' ').slice(0, 200);
    const texte = texteDe(corps.texte).slice(0, 6000);
    const reponse = texteDe(corps.reponse);
    if (!sujet || !texte) return json({ erreur: 'sujet et texte' }, 400);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${CLE}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: 'Sonaa <bonjour@sonaa.ca>',
        to: [MIKA],
        subject: sujet,
        text: texte,
        /* repondre au courriel repond a la personne */
        ...(/^[^@\s<>]+@[^@\s<>]+\.[^@\s.<>]{2,}$/.test(reponse) ? { reply_to: reponse } : {}),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const dit = (await r.json().catch(() => ({}))) as { message?: unknown };
    return r.ok ? json({ envoye: true }) : json({ erreur: 'resend', statut: r.status, detail: texteDe(dit.message).slice(0, 200) }, 502);
  } catch (x) {
    console.error(x);
    return json({ erreur: 'panne' }, 500);
  }
});
