/* LE BOUTON « ACTIVER LA BETA ». Voir docs/adr/ADR-152-activer-la-beta.md.
 *
 * QUATRE GESTES, pour la moderation seulement :
 *   etat     : ce qui est pret, ce qui manque.
 *   essai    : le courriel de sortie, a l'adresse de qui clique.
 *   activer  : ouvre les liens, puis envoie le courriel a tout le monde. Un
 *              deuxieme clic reprend ce qui a rate et ne renvoie rien.
 *   refermer : retire les liens du site. Un courriel parti ne revient pas.
 *
 * Deployee sans verify_jwt : la session est verifiee ici, par is_moderator. */

import { createClient } from 'jsr:@supabase/supabase-js@2';
import { type Appel, envoyer, numeroDe, PAQUETS, PLUS_VIEILLE } from './envoi.ts';

//ms comment : Allowed browser origins for the Studio release admin function
const ORIGINES = new Set(['https://sonaa.ca', 'https://www.sonaa.ca']);
//ms comment : Builds CORS headers restricted to sonaa.ca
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

//ms comment : Address of the database
const URL_BASE = Deno.env.get('SUPABASE_URL') ?? '';
//ms comment : A connection that keeps nothing
const SANS_ETAT = { auth: { persistSession: false, autoRefreshToken: false } };
//ms comment : The database, with every right
const service = createClient(URL_BASE, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', SANS_ETAT);
//ms comment : Key of the email service, typed by Mika in Supabase
const CLE = (Deno.env.get('RESEND_API_KEY') ?? '').trim();
//ms comment : The release email, kept with the pictures of the site
const LETTRE = 'https://sonaa.ca/infolettre/sortie/lettre.html';
//ms comment : Its subject
const SUJET = 'C’est ouvert : Sonaa Studio / It’s open';
//ms comment : Addresses of the two files
const LIENS = { mac: `${PAQUETS}Sonaa-Studio.pkg`, windows: `${PAQUETS}Sonaa-Studio-Setup.exe` };

//ms comment : Calls the email service
const appel: Appel = async (methode, chemin, corps) => {
  const r = await fetch(`https://api.resend.com${chemin}`, {
    method: methode,
    headers: { authorization: `Bearer ${CLE}`, 'content-type': 'application/json' },
    ...(corps === undefined ? {} : { body: JSON.stringify(corps) }),
    signal: AbortSignal.timeout(20_000),
  });
  return { statut: r.status, corps: (await r.json().catch(() => ({}))) as Record<string, unknown> };
};
//ms comment : Version online for one system, empty when its file cannot be downloaded
async function enLigne(fiche: string, fichier: string): Promise<string> {
  try {
    const [v, f] = await Promise.all([
      fetch(`${PAQUETS}${fiche}`, { cache: 'no-store', signal: AbortSignal.timeout(15_000) }),
      fetch(fichier, { method: 'HEAD', signal: AbortSignal.timeout(15_000) }),
    ]);
    if (!v.ok || !f.ok) return '';
    const n = ((await v.json()) as { number?: unknown }).number;
    return typeof n === 'string' ? n : '';
  } catch {
    return '';
  }
}
//ms comment : Everybody the email goes to
async function lesGens(): Promise<string[]> {
  const { data, error } = await service.rpc('gens_sortie_studio');
  if (error) throw new Error(error.message);
  return (data as { courriel: string }[]).map((x) => x.courriel);
}
//ms comment : The row that says where the release stands
async function laSortie() {
  const { data, error } = await service.from('studio_sortie').select('*').eq('id', 1).single();
  if (error) throw new Error(error.message);
  return data;
}
//ms comment : Changes that row
async function poser(quoi: Record<string, unknown>): Promise<void> {
  const { error } = await service.from('studio_sortie').update(quoi).eq('id', 1);
  if (error) throw new Error(error.message);
}
//ms comment : The email, with its download links; unsubscribe is filled by Resend, or by the address given for a trial
async function laLettre(retrait?: string): Promise<string> {
  const r = await fetch(LETTRE, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  const brut = r.ok ? await r.text() : '';
  if (!brut.includes('{{MAC}}') || !brut.includes('{{WINDOWS}}') || !brut.includes('{{{RESEND_UNSUBSCRIBE_URL}}}')) throw new Error('courriel introuvable');
  const html = brut.replaceAll('{{MAC}}', LIENS.mac).replaceAll('{{WINDOWS}}', LIENS.windows);
  return retrait ? html.replaceAll('{{{RESEND_UNSUBSCRIBE_URL}}}', retrait) : html;
}
//ms comment : Everything the admin shows
async function etat() {
  const [s, gens, mac, windows] = await Promise.all([laSortie(), lesGens(), enLigne('version.json', LIENS.mac), enLigne('version-windows.json', LIENS.windows)]);
  return {
    ouverte_le: s.ouverte_le, version: s.version, lettre: s.lettre, lettre_le: s.lettre_le, lettre_gens: s.lettre_gens,
    gens: gens.length, cle: CLE !== '', mac, windows, minimum: `1.2.${PLUS_VIEILLE}`,
    paquets: numeroDe(mac) >= PLUS_VIEILLE && numeroDe(windows) >= PLUS_VIEILLE,
  };
}
//ms comment : Opens the downloads, then sends the email
async function activer(req: Request): Promise<Response> {
  const e = await etat();
  if (!e.paquets) return json(req, { erreur: 'paquets', etat: e }, 409);
  if (!e.cle) return json(req, { erreur: 'cle', etat: e }, 409);
  const html = await laLettre();
  await poser({ ouverte_le: e.ouverte_le ?? new Date().toISOString(), version: e.mac, ...LIENS });
  if (e.lettre === 'partie') return json(req, { etat: await etat() });
  /* un seul envoi a la fois ; coupe en route, il se reprend cinq minutes apres */
  const vieux = new Date(Date.now() - 5 * 60_000).toISOString();
  const { data: pris } = await service
    .from('studio_sortie')
    .update({ lettre: 'en_cours', lettre_le: new Date().toISOString() })
    .eq('id', 1)
    .or(`lettre.in.(prete,ratee),and(lettre.eq.en_cours,lettre_le.lt.${vieux})`)
    .select('segment_id, envoi_id');
  const traces = pris?.[0];
  if (!traces) return json(req, { erreur: 'en_cours', etat: await etat() }, 409);
  try {
    const n = await envoyer(appel, await lesGens(), { sujet: SUJET, html }, traces, poser, (ms) => new Promise((r) => setTimeout(r, ms)));
    await poser({ lettre: 'partie', lettre_le: new Date().toISOString(), lettre_gens: n });
    return json(req, { etat: await etat() });
  } catch (x) {
    await poser({ lettre: 'ratee', lettre_le: new Date().toISOString() });
    return json(req, { erreur: 'lettre', detail: x instanceof Error ? x.message.slice(0, 200) : '', etat: await etat() }, 502);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { erreur: 'methode' }, 405);
  try {
    const jeton = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    const lui = createClient(URL_BASE, Deno.env.get('SUPABASE_ANON_KEY') ?? '', { ...SANS_ETAT, global: { headers: { Authorization: `Bearer ${jeton}` } } });
    const [{ data: compte }, { data: modere }] = await Promise.all([service.auth.getUser(jeton), lui.rpc('is_moderator')]);
    if (!compte.user?.email || modere !== true) return json(req, { erreur: 'moderation' }, 403);
    const { action } = (await req.json()) as { action?: unknown };
    if (action === 'etat') return json(req, { etat: await etat() });
    if (action === 'activer') return await activer(req);
    if (action === 'refermer') {
      await poser({ ouverte_le: null });
      return json(req, { etat: await etat() });
    }
    if (action === 'essai') {
      if (!CLE) return json(req, { erreur: 'cle' }, 409);
      const r = await appel('POST', '/emails', { from: 'Sonaa <bonjour@sonaa.ca>', to: [compte.user.email], subject: `Essai. ${SUJET}`, html: await laLettre('https://sonaa.ca/studio/') });
      return r.statut < 300 ? json(req, { ok: true }) : json(req, { erreur: 'lettre', detail: String(r.corps.message ?? r.statut).slice(0, 200) }, 502);
    }
    return json(req, { erreur: 'action' }, 400);
  } catch (x) {
    console.error(x);
    return json(req, { erreur: 'panne', detail: x instanceof Error ? x.message.slice(0, 200) : '' }, 500);
  }
});
