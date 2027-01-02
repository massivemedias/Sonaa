/* RELIER SONAA STUDIO A UN COMPTE DE SONAA. Voir ADR-144.
 *
 * Le logiciel n'a jamais de mot de passe. Il ouvre sonaa.ca dans le
 * navigateur, la personne y est deja connectee, elle dit oui, et le site
 * renvoie un code au logiciel par 127.0.0.1 (RFC 8252). Le logiciel echange
 * ce code ici contre une session a lui.
 *
 * DEUX GESTES :
 *   autoriser : la page, avec la session de la personne, demande un code.
 *   echanger  : le logiciel donne le code et le secret dont la page n'a vu
 *               que l'empreinte (PKCE). Un code vole ne sert donc a rien.
 *
 * Un code vit deux minutes et ne sert qu'une fois : il est efface AVANT
 * d'etre verifie. La base n'en garde que l'empreinte.
 *
 * Deployee sans verify_jwt : `echanger` vient d'un logiciel qui n'a pas
 * encore de session, et `autoriser` verifie la sienne ici. */

import { createClient } from 'jsr:@supabase/supabase-js@2';

//ms comment : Allowed browser origins for the Studio auth function
const ORIGINES = new Set(['https://sonaa.ca', 'https://www.sonaa.ca']);
//ms comment : Builds CORS headers restricted to sonaa.ca while letting native app calls through
const cors = (req: Request): Record<string, string> => {
  const origine = req.headers.get('origin') ?? '';
  return {
    ...(ORIGINES.has(origine) ? { 'Access-Control-Allow-Origin': origine, Vary: 'Origin' } : {}),
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
};
//ms comment : Makes an answer
const json = (req: Request, body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'content-type': 'application/json', 'cache-control': 'no-store' } });

//ms comment : Writes bytes as a text that fits in an address
const base64url = (o: Uint8Array): string =>
  btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
//ms comment : Fingerprint of a text
const empreinte = async (s: string): Promise<string> =>
  base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));

//ms comment : Address of the database
const URL_BASE = Deno.env.get('SUPABASE_URL') ?? '';
//ms comment : A connection that keeps nothing
const SANS_ETAT = { auth: { persistSession: false, autoRefreshToken: false } };
//ms comment : The database, with every right
const service = createClient(URL_BASE, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', SANS_ETAT);

//ms comment : Gives the app a code that is valid once
async function autoriser(req: Request, defi: unknown): Promise<Response> {
  const jeton = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (typeof defi !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(defi)) return json(req, { erreur: 'defi' }, 400);
  const { data, error } = await service.auth.getUser(jeton);
  if (error || !data.user) return json(req, { erreur: 'connexion' }, 401);
  await service.from('studio_codes').delete().lt('expire', new Date().toISOString());
  //ms comment : Limit pending one-time codes per user to curb flooding
  const { count } = await service.from('studio_codes').select('*', { count: 'exact', head: true }).eq('user_id', data.user.id);
  if ((count ?? 0) >= 10) return json(req, { erreur: 'trop' }, 429);
  const code = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const pose = await service.from('studio_codes').insert({ code_hash: await empreinte(code), user_id: data.user.id, defi });
  return pose.error ? json(req, { erreur: 'base' }, 500) : json(req, { code });
}

//ms comment : Changes that code into an access
async function echanger(req: Request, code: unknown, secret: unknown): Promise<Response> {
  if (typeof code !== 'string' || typeof secret !== 'string' || code.length > 100 || secret.length > 200) return json(req, { erreur: 'code' }, 400);
  const { data: ligne } = await service.from('studio_codes').delete().eq('code_hash', await empreinte(code)).select('user_id, defi, expire').maybeSingle();
  if (!ligne || new Date(ligne.expire).getTime() < Date.now() || ligne.defi !== (await empreinte(secret))) return json(req, { erreur: 'code' }, 400);
  const { data: compte } = await service.auth.admin.getUserById(ligne.user_id);
  const courriel = compte.user?.email;
  if (!courriel) return json(req, { erreur: 'compte' }, 400);
  /* Une session neuve, a part de celle du navigateur : se deconnecter du site
     ne deconnecte pas le logiciel. generateLink n'envoie aucun courriel. */
  const lien = await service.auth.admin.generateLink({ type: 'magiclink', email: courriel });
  const jeton = lien.data.properties?.hashed_token;
  if (lien.error || !jeton) return json(req, { erreur: 'session' }, 500);
  const public_ = createClient(URL_BASE, Deno.env.get('SUPABASE_ANON_KEY') ?? '', SANS_ETAT);
  const { data, error } = await public_.auth.verifyOtp({ token_hash: jeton, type: 'magiclink' });
  if (error || !data.session || data.session.user.id !== ligne.user_id) return json(req, { erreur: 'session' }, 500);
  return json(req, { access_token: data.session.access_token, refresh_token: data.session.refresh_token, expires_in: data.session.expires_in, user_id: ligne.user_id });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { erreur: 'methode' }, 405);
  try {
    const corps = (await req.json()) as Record<string, unknown>;
    if (corps.action === 'autoriser') return await autoriser(req, corps.defi);
    if (corps.action === 'echanger') return await echanger(req, corps.code, corps.secret);
    return json(req, { erreur: 'action' }, 400);
  } catch {
    return json(req, { erreur: 'demande' }, 400);
  }
});
