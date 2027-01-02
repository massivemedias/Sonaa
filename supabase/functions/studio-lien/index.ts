/* LE LIEN PAR COURRIEL, UNE FOIS LA BETA OUVERTE. Voir
 * docs/adr/ADR-160-le-lien-apres-l-ouverture.md.
 *
 * Qui s'inscrit apres l'envoi de Mika recoit la meme lettre, tout de suite.
 * La base decide (prendre_lien_studio) : ouverte ou non, une seule fois par
 * adresse, 80 par jour. Deployee sans verify_jwt : on peut s'inscrire sans
 * session, le compte attend parfois sa confirmation. */

import { createClient } from 'jsr:@supabase/supabase-js@2';

//ms comment : Allowed browser origins for the Studio link function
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
//ms comment : The database, with every right
const service = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
  auth: { persistSession: false, autoRefreshToken: false },
});
//ms comment : Key of the email service, typed by Mika in Supabase
const CLE = (Deno.env.get('RESEND_API_KEY') ?? '').trim();
//ms comment : The release email, the one the button of the admin sends
const LETTRE = 'https://sonaa.ca/infolettre/sortie/lettre.html';
//ms comment : Its subject
const SUJET = 'C’est ouvert : Sonaa Studio / It’s open';

//ms comment : What the database answers
interface Suite {
  //ms comment : ferme, plein, rien or envoyer
  readonly suite: string;
  //ms comment : Address of the Mac file
  readonly mac: string;
  //ms comment : Address of the Windows file
  readonly windows: string;
  //ms comment : Secret of the link to leave the list
  readonly jeton: string;
}

//ms comment : Sends the email to one person, or stops with a reason
async function envoyer(adresse: string, s: Suite): Promise<void> {
  if (!CLE) throw new Error('cle');
  const page = await fetch(LETTRE, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  const brut = page.ok ? await page.text() : '';
  if (!brut.includes('{{MAC}}') || !brut.includes('{{WINDOWS}}') || !brut.includes('{{{RESEND_UNSUBSCRIBE_URL}}}')) throw new Error('courriel introuvable');
  const html = brut
    .replaceAll('{{MAC}}', s.mac)
    .replaceAll('{{WINDOWS}}', s.windows)
    .replaceAll('{{{RESEND_UNSUBSCRIBE_URL}}}', `https://sonaa.ca/#/studio/stop/${s.jeton}`);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${CLE}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: 'Sonaa <bonjour@sonaa.ca>', to: [adresse], reply_to: 'bonjour@sonaa.ca', subject: SUJET, html }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!r.ok) throw new Error(`resend ${r.status}`);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { erreur: 'methode' }, 405);
  try {
    const { adresse } = (await req.json()) as { adresse?: unknown };
    if (typeof adresse !== 'string' || adresse.length > 254) return json(req, { erreur: 'adresse' }, 400);
    const { data, error } = await service.rpc('prendre_lien_studio', { adresse });
    if (error) throw new Error(error.message);
    const s = (data as Suite[])[0];
    if (!s || s.suite === 'ferme') return json(req, { lien: 'ferme' });
    if (s.suite === 'plein') return json(req, { lien: 'rate' });
    if (s.suite === 'envoyer') {
      try {
        await envoyer(adresse.trim(), s);
      } catch (x) {
        console.error(x);
        await service.rpc('rendre_lien_studio', { le_jeton: s.jeton });
        return json(req, { lien: 'rate' });
      }
    }
    return json(req, { lien: 'parti' });
  } catch (x) {
    console.error(x);
    return json(req, { lien: 'rate' });
  }
});
