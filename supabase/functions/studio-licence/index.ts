/* LA LICENCE DE SONAA STUDIO. Voir docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * Le logiciel vendu demande ici, a son lancement, ce que son compte a le droit
 * de faire sur cet ordinateur. La base decide (licence_studio) ; cette
 * fonction verifie le compte et signe la reponse, pour que personne ne puisse
 * en ecrire une fausse.
 *
 * LA CLE QUI SIGNE N'EST PASSEE PAR AUCUNE MAIN : la fonction la fait
 * elle-meme la premiere fois et la range dans studio_cles, ou elle seule la
 * lit. Son autre moitie, publique, est copiee dans le logiciel (`cle`). La
 * perdre ou la changer couperait toutes les licences : ne jamais vider cette
 * table.
 *
 * Deployee sans verify_jwt : `cle` est publique, `demander` verifie ici. */

import { createClient } from 'jsr:@supabase/supabase-js@2';
import { finDe, nouvelleCle, signer, type Cle } from './signature.ts';

//ms comment : Makes an answer
const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
//ms comment : The database, with every right
const service = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false, autoRefreshToken: false } });

//ms comment : Reads the key; the first time, makes it. Two first times at once keep the same one
async function laCle(): Promise<Cle> {
  //ms comment : Reads the kept key, or null
  const lire = async (): Promise<Cle | null> => {
    const { data, error } = await service.from('studio_cles').select('cle').eq('id', 1).maybeSingle();
    if (error) throw new Error(error.message);
    return (data?.cle as Cle | undefined) ?? null;
  };
  const la = await lire();
  if (la) return la;
  await service.from('studio_cles').insert({ id: 1, cle: await nouvelleCle() });
  const faite = await lire();
  if (!faite) throw new Error('cle');
  return faite;
}

//ms comment : Says what this account may do on this computer, signed when it may work
async function demander(req: Request, corps: Record<string, unknown>): Promise<Response> {
  const poste = corps.poste;
  if (typeof poste !== 'string' || !/^[A-Za-z0-9_-]{20,64}$/.test(poste)) return json({ erreur: 'poste' }, 400);
  const { data, error } = await service.auth.getUser((req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''));
  if (error || !data.user) return json({ erreur: 'connexion' }, 401);
  const r = await service.rpc('licence_studio', { la_personne: data.user.id, le_poste: poste, le_nom: typeof corps.nom === 'string' ? corps.nom : '' });
  if (r.error) return json({ erreur: 'base' }, 500);
  const { etat, terme } = r.data as { etat: string; terme?: number };
  const maintenant = Date.now();
  if (etat !== 'achat' && etat !== 'cadeau' && etat !== 'essai') return json({ etat });
  return json({ etat, licence: await signer(await laCle(), { c: data.user.id, p: poste, g: etat, e: maintenant, f: finDe(etat, maintenant, terme) }) });
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return json({ erreur: 'methode' }, 405);
  try {
    const corps = (await req.json()) as Record<string, unknown>;
    if (corps.action === 'cle') return json({ publique: (await laCle()).publique });
    if (corps.action === 'demander') return await demander(req, corps);
    return json({ erreur: 'action' }, 400);
  } catch {
    return json({ erreur: 'demande' }, 400);
  }
});
