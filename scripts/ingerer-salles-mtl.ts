/* L'ADAPTATEUR DES SALLES DE MONTREAL : les calendriers directs en JSON.
 *
 * Usage : npm run ingerer:salles-mtl -- --lire   (montre, n'ecrit rien)
 *         SUPABASE_SERVICE_ROLE_KEY=... npm run ingerer:salles-mtl
 *
 * ═══ POURQUOI CET ADAPTATEUR ═══
 *
 * Audit du 23 novembre 2026 sur 33 clubs et salles electro de Montreal :
 * plusieurs lieux majeurs ne passent ni par Resident Advisor ni par
 * Ticketmaster ni par Eventbrite, ou publient sur des billetteries (Universe,
 * Dice, Tixr) que SONAA ne lit pas. En revanche, leurs propres sites exposent
 * un flux JSON public, propre et sans defi anti-robot :
 *   - Newspeak           (Squarespace ?format=json, 100 % electro)
 *   - New City Gas       (WordPress REST /wp-json/wp/v2/ncgevent, 100 % electro)
 *   - Ausgang Plaza      (Squarespace ?format=json, filtre estElectronique)
 *   - Bar Le Ritz PDB    (Squarespace ?format=json, filtre estElectronique)
 *   - Theatre Fairmount  (Squarespace ?format=json, filtre estElectronique)
 *   - Le Ministere       (pages HTML + JSON-LD, tout sauf podcasts)
 *
 * ═══ IDEMPOTENT ═══
 *
 * Chaque soiree est versee en upsert sur (source, source_ref) avec
 * source = 'salles-mtl' et source_ref = '<salle>:<id>'. Relancer le script
 * ne cree jamais de doublon et met a jour une horaire ou une affiche modifiee.
 */

import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { estElectronique } from './ingerer-eventbrite.ts';

//ms comment : Short name of the city on our site
const VILLE_SONAA = 'montreal-ca';
//ms comment : Name we give to the sites we read
const AGENT = 'SonaaAtlas/1.0 (https://sonaa.ca; massivemedias@gmail.com)';
//ms comment : How far ahead we look, in days
const HORIZON_JOURS = 120;

//ms comment : A venue whose site is made with Squarespace
export interface SalleSquarespace {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Address
  readonly adresse: string;
  //ms comment : Address of the site
  readonly baseUrl: string;
  //ms comment : Address of the feed
  readonly fluxUrl: string;
  //ms comment : True when the venue only plays electronic music
  readonly toutElectronique: boolean;
}

//ms comment : The venues read
export const SALLES_SQUARESPACE: readonly SalleSquarespace[] = [
  {
    id: 'newspeak',
    nom: 'Newspeak',
    adresse: '1403 rue Sainte-Elisabeth, Montreal, QC',
    baseUrl: 'https://www.newspeakmtl.com',
    fluxUrl: 'https://www.newspeakmtl.com/evenements?format=json',
    toutElectronique: true,
  },
  {
    id: 'ausgang',
    nom: 'Ausgang Plaza',
    adresse: '6524 rue Saint-Hubert, Montreal, QC',
    baseUrl: 'https://ausgangplaza.com',
    fluxUrl: 'https://ausgangplaza.com/evenements?format=json',
    toutElectronique: false,
  },
  {
    id: 'ritz',
    nom: 'Bar Le Ritz PDB',
    adresse: '179 rue Jean-Talon Ouest, Montreal, QC',
    baseUrl: 'https://barleritzpdb.com',
    fluxUrl: 'https://barleritzpdb.com/?format=json',
    toutElectronique: false,
  },
  {
    id: 'fairmount',
    nom: 'Théâtre Fairmount',
    adresse: '5240 avenue du Parc, Montreal, QC',
    baseUrl: 'https://theatrefairmount.com',
    fluxUrl: 'https://theatrefairmount.com/?format=json',
    toutElectronique: false,
  },
];

//ms comment : What is known about a party of a venue
export interface FicheSalle {
  //ms comment : Identifier of the party
  readonly ref: string;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Start
  readonly debut: string;
  //ms comment : End
  readonly fin: string | null;
  //ms comment : Venue
  readonly lieu: string;
  //ms comment : Address
  readonly adresse: string;
  //ms comment : Artists
  readonly artistes: readonly string[];
  //ms comment : Poster picture
  readonly affiche: string | null;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Organizer
  readonly organisateur: string | null;
  //ms comment : Price
  readonly prix: string | null;
}

//ms comment : Replaces the long dashes
const sansTiretsLongs = (s: string): string => s.replace(/[\u2013\u2014]/g, '-');

/** Retire les balises style/script, decode les entites courantes et nettoie les espaces. */
//ms comment : Text of a page without its tags
export function nettoyerHtml(html: string): string {
  return sansTiretsLongs(
    html
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|h1|h2|h3|h4|li)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&quot;/gi, '"')
      .replace(/&#0?39;|&#8217;|&rsquo;/gi, "'")
      .replace(/&#8211;|&#8212;/gi, '-')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s*\n+/g, '\n')
      .trim()
  );
}

//ms comment : Finds a title that is only a date
const EST_UNE_DATE_SEULE =
  /^\d{1,2}\s+(?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[ûu]t|septembre|octobre|novembre|d[ée]cembre|january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{4}$/i;

//ms comment : One event of a Squarespace site
export interface ItemSquarespace {
  //ms comment : Unique identifier
  readonly id?: string;
  //ms comment : Title
  readonly title?: string;
  //ms comment : Start, in milliseconds
  readonly startDate?: number;
  //ms comment : End, in milliseconds
  readonly endDate?: number;
  //ms comment : Path of the page
  readonly fullUrl?: string;
  //ms comment : Address of the picture
  readonly assetUrl?: string;
  //ms comment : Short text
  readonly excerpt?: string;
  //ms comment : Body of the page
  readonly body?: string;
}

/** Sur Bar Le Ritz PDB et Theatre Fairmount, le champ `title` porte parfois la
    date (« 26 NOVEMBRE 2026 ») et le vrai nom du spectacle est la premiere
    ligne lisible du corps HTML. */
//ms comment : Real title, even when the title field holds the date
export function extraireTitreSquarespace(item: ItemSquarespace): string {
  const brut = nettoyerHtml(item.title ?? '');
  if (brut && !EST_UNE_DATE_SEULE.test(brut)) return brut;
  const corps = nettoyerHtml(item.excerpt || item.body || '');
  const premiere = corps
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length >= 2 && !/^pr[ée]sent[ée] par|^portes|^doors|^spectacle|^18\+/i.test(l));
  if (premiere) return premiere.slice(0, 140);
  return brut;
}

/** Formate un timestamp Unix (ms) en ISO local de Montreal (-05:00 ou -04:00 selon l'heure d'ete). */
//ms comment : Writes a time in Montreal time, with its offset
export function isoMontrealDepuisMs(ms: number): string {
  const d = new Date(ms);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'shortOffset',
  }).formatToParts(d);
  //ms comment : One part of the date
  const g = (t: string): string => parts.find((p) => p.type === t)?.value ?? '00';
  const tz = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT-5';
  const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?/.exec(tz);
  const offset = m ? `${m[1]}${m[2]!.padStart(2, '0')}:${m[3] ?? '00'}` : '-05:00';
  const hh = g('hour') === '24' ? '00' : g('hour');
  return `${g('year')}-${g('month')}-${g('day')}T${hh}:${g('minute')}:${g('second')}${offset}`;
}

//ms comment : Reads the events of a Squarespace site
export function parserSquarespace(
  payload: { upcoming?: ItemSquarespace[]; items?: ItemSquarespace[] },
  salle: SalleSquarespace,
  maintenantMs: number = Date.now()
): FicheSalle[] {
  const items = payload.upcoming ?? payload.items ?? [];
  const borneMin = maintenantMs - 6 * 3600 * 1000;
  const borneMax = maintenantMs + HORIZON_JOURS * 86400 * 1000;
  const out: FicheSalle[] = [];

  for (const it of items) {
    if (!it.id || typeof it.startDate !== 'number') continue;
    if (it.startDate < borneMin || it.startDate > borneMax) continue;
    const titre = extraireTitreSquarespace(it);
    if (!titre) continue;
    const description = nettoyerHtml(it.excerpt || it.body || '').slice(0, 600) || null;
    if (!salle.toutElectronique && !estElectronique(titre, description, salle.nom)) continue;

    const lien = it.fullUrl ? new URL(it.fullUrl, salle.baseUrl).href : salle.baseUrl;
    out.push({
      ref: `${salle.id}:${it.id}`,
      lien,
      titre,
      debut: isoMontrealDepuisMs(it.startDate),
      fin: typeof it.endDate === 'number' && it.endDate > it.startDate ? isoMontrealDepuisMs(it.endDate) : null,
      lieu: salle.nom,
      adresse: salle.adresse,
      artistes: [],
      affiche: it.assetUrl && /^https?:\/\//.test(it.assetUrl) ? it.assetUrl : null,
      description,
      organisateur: salle.nom,
      prix: null,
    });
  }
  return out;
}

//ms comment : One event of New City Gas
export interface ItemNewCityGas {
  //ms comment : Unique identifier
  readonly id?: number;
  //ms comment : Web link
  readonly link?: string;
  //ms comment : Title
  readonly title?: { readonly rendered?: string };
  //ms comment : Fields of the event
  readonly acf?: {
    readonly ncgev_id?: string;
    readonly ncgev_status?: string;
    readonly ncgev_title?: string;
    readonly ncgev_subtitle?: string;
    readonly ncgev_support?: string;
    readonly ncgev_description?: string;
    readonly ncgev_description_fr?: string;
    readonly ncgev_datestart?: string;
    readonly ncgev_dateend?: string;
    readonly ncgev_ticketprice?: number | string;
  };
  //ms comment : Linked data, such as the picture
  readonly _embedded?: {
    readonly 'wp:featuredmedia'?: readonly { readonly source_url?: string }[];
  };
}

/** Convertit « 2026-12-19 21:00:00 » (heure locale Montreal) en ISO avec decalage reel. */
//ms comment : Reads a Montreal date and adds its offset
function isoMontrealDepuisChaine(s: string | undefined): string | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})(?::(\d{2}))?/.exec(s.trim());
  if (!m) return null;
  const mois = Number(m[2]);
  const offset = mois >= 4 && mois <= 10 ? '-04:00' : '-05:00';
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? '00'}${offset}`;
}

//ms comment : Reads the events of New City Gas
export function parserNewCityGas(
  items: readonly ItemNewCityGas[],
  maintenantMs: number = Date.now()
): FicheSalle[] {
  const borneMin = maintenantMs - 6 * 3600 * 1000;
  const borneMax = maintenantMs + HORIZON_JOURS * 86400 * 1000;
  const out: FicheSalle[] = [];
  const vus = new Set<string>();

  for (const it of items) {
    const acf = it.acf;
    if (!it.id || !acf) continue;
    if (acf.ncgev_status && acf.ncgev_status !== 'public') continue;
    const ref = `ncg:${acf.ncgev_id || it.id}`;
    if (vus.has(ref)) continue;
    const debut = isoMontrealDepuisChaine(acf.ncgev_datestart);
    if (!debut) continue;
    const debutMs = Date.parse(debut);
    if (!Number.isFinite(debutMs) || debutMs < borneMin || debutMs > borneMax) continue;

    const titreBrut = acf.ncgev_title || nettoyerHtml(it.title?.rendered ?? '');
    const titre = nettoyerHtml(titreBrut);
    if (!titre) continue;

    vus.add(ref);
    const fin = isoMontrealDepuisChaine(acf.ncgev_dateend);
    const descBrute = acf.ncgev_description_fr || acf.ncgev_description || '';
    const description = nettoyerHtml(descBrute).slice(0, 600) || null;
    const support = (acf.ncgev_support ?? '')
      .split(/[,&+]/)
      .map((x) => nettoyerHtml(x))
      .filter((x) => x.length >= 2);
    const artistes = [...new Set([titre, ...support])];
    const prixNum = typeof acf.ncgev_ticketprice === 'number' ? acf.ncgev_ticketprice : Number(acf.ncgev_ticketprice);
    const prix = Number.isFinite(prixNum) && prixNum > 0 ? `${prixNum} $` : null;
    const affiche = it._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null;

    out.push({
      ref,
      lien: it.link ?? 'https://newcitygas.com/evenements/',
      titre,
      debut,
      fin,
      lieu: 'New City Gas',
      adresse: '950 rue Ottawa, Montreal, QC',
      artistes,
      affiche: affiche && /^https?:\/\//.test(affiche) ? affiche : null,
      description,
      organisateur: 'Produkt / New City Gas',
      prix,
    });
  }
  return out;
}


/* ── Le Ministere (15 decembre 2026) ─────────────────────────────────────
   Mika : « ya pas le ministere ». Ni Squarespace ni WordPress : une page
   liste /evenements, puis une page par spectacle avec ses dates
   (ul.event-dates), l'heure de debut et un JSON-LD Event pour l'affiche et
   le prix. Le startDate du JSON-LD est faux (23 h 55), on lit la page.
   Salle generaliste, mais Mika veut voir sa programmation : tout est garde
   sauf les podcasts. */

//ms comment : Number of each French month
const MOIS_FR: Readonly<Record<string, number>> = {
  janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6,
  juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12,
};
//ms comment : Lower case, no accents
const sansAccents = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Les liens des fiches de spectacle de la page /evenements. */
//ms comment : Links to the shows of the Ministere
export function liensMinistere(html: string): string[] {
  const vus = new Set<string>();
  for (const m of html.matchAll(/href="(https:\/\/leministere\.ca\/evenements\/[a-z0-9-]+)"/g)) vus.add(m[1]!);
  return [...vus];
}

/** Une fiche de spectacle du Ministere, une soiree par date de representation. */
//ms comment : Reads a show of the Ministere, one party per date
export function parserMinistere(html: string, lien: string, maintenantMs: number = Date.now()): FicheSalle[] {
  const borneMin = maintenantMs - 6 * 3600 * 1000;
  const borneMax = maintenantMs + HORIZON_JOURS * 86400 * 1000;
  let ld: { name?: string; image?: string; description?: string; offers?: { price?: string; url?: string }[] } = {};
  const bloc = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (bloc) {
    try {
      ld = JSON.parse(bloc.replace(/[\u0000-\u001f]+/g, ' ')) as typeof ld;
    } catch {
      /* JSON-LD illisible : on garde la page */
    }
  }
  const titre = nettoyerHtml(ld.name ?? /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? '').replace(/\s+/g, ' ').trim();
  if (!titre || /podcast/i.test(titre)) return [];
  const genre = nettoyerHtml(/<dt>Genre<\/dt>\s*<dd>([\s\S]*?)<\/dd>/.exec(html)?.[1] ?? '');
  if (/podcast/i.test(genre)) return [];
  const heure = /<dt>D[^<]*but de l[^<]*<\/dt>\s*<dd>\s*(\d{1,2})\s*[hH:]\s*(\d{2})?/.exec(html);
  const hh = (heure?.[1] ?? '20').padStart(2, '0');
  const mm = heure?.[2] ?? '00';
  const prixNum = Number(ld.offers?.[0]?.price);
  const prix = Number.isFinite(prixNum) && prixNum > 0 ? `${prixNum} $` : null;
  const description = nettoyerHtml(ld.description ?? '').slice(0, 600) || null;
  const slug = lien.split('/').pop() ?? '';
  const out: FicheSalle[] = [];
  const zone = /<ul class="event-dates">([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? '';
  for (const li of zone.matchAll(/<span class="day">(\d{1,2})<\/span>\s*<span class="month">([^<]+)<\/span>\s*<span class="year">(\d{4})<\/span>/g)) {
    const mois = MOIS_FR[sansAccents(li[2]!.trim())];
    if (!mois) continue;
    const jour = `${li[3]}-${String(mois).padStart(2, '0')}-${li[1]!.padStart(2, '0')}`;
    const debut = isoMontrealDepuisChaine(`${jour} ${hh}:${mm}`);
    if (!debut) continue;
    const ms = Date.parse(debut);
    if (ms < borneMin || ms > borneMax) continue;
    out.push({
      ref: `ministere:${slug}:${jour}`,
      lien,
      titre,
      debut,
      fin: null,
      lieu: 'Le Ministère',
      adresse: '4521 boul. Saint-Laurent, Montreal, QC',
      artistes: titre.split(/\s*[|+]\s*/).filter((x) => x.length >= 2 && !/hommage|tour \d{4}|pr[ée]sente/i.test(x)).slice(0, 6),
      affiche: ld.image && /^https?:\/\//.test(ld.image) ? ld.image : null,
      description,
      organisateur: 'Le Ministère',
      prix,
    });
  }
  return out;
}

/* ── La moisson reseau ────────────────────────────────────────────────── */

//ms comment : Reads every venue
async function collecter(): Promise<FicheSalle[]> {
  const toutes: FicheSalle[] = [];
  const vus = new Set<string>();

  for (const salle of SALLES_SQUARESPACE) {
    try {
      const r = await fetch(salle.fluxUrl, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(15_000) });
      if (!r.ok) {
        console.log(`  ${salle.nom} : HTTP ${r.status}`);
        continue;
      }
      const j = (await r.json()) as { upcoming?: ItemSquarespace[]; items?: ItemSquarespace[] };
      const fiches = parserSquarespace(j, salle);
      for (const f of fiches) {
        if (!vus.has(f.ref)) {
          vus.add(f.ref);
          toutes.push(f);
        }
      }
      console.log(`  ${salle.nom.padEnd(20)} : ${fiches.length} soiree(s) retenue(s)`);
    } catch (e) {
      console.log(`  ${salle.nom} : ${(e as Error).message}`);
    }
  }

  try {
    const r = await fetch('https://newcitygas.com/wp-json/wp/v2/ncgevent?per_page=40&_embed=1', {
      headers: { 'User-Agent': AGENT },
      signal: AbortSignal.timeout(15_000),
    });
    if (r.ok) {
      const j = (await r.json()) as ItemNewCityGas[];
      const fiches = parserNewCityGas(Array.isArray(j) ? j : []);
      for (const f of fiches) {
        if (!vus.has(f.ref)) {
          vus.add(f.ref);
          toutes.push(f);
        }
      }
      console.log(`  ${'New City Gas'.padEnd(20)} : ${fiches.length} soiree(s) retenue(s)`);
    } else {
      console.log(`  New City Gas : HTTP ${r.status}`);
    }
  } catch (e) {
    console.log(`  New City Gas : ${(e as Error).message}`);
  }

  try {
    const r = await fetch('https://leministere.ca/evenements', { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(15_000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    let n = 0;
    for (const lien of liensMinistere(await r.text())) {
      try {
        const p = await fetch(lien, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(15_000) });
        if (!p.ok) continue;
        for (const f of parserMinistere(await p.text(), lien)) {
          if (vus.has(f.ref)) continue;
          vus.add(f.ref);
          toutes.push(f);
          n += 1;
        }
      } catch {
        /* une fiche en panne n'arrete pas les autres */
      }
    }
    console.log(`  ${'Le Ministere'.padEnd(20)} : ${n} soiree(s) retenue(s)`);
  } catch (e) {
    console.log(`  Le Ministere : ${(e as Error).message}`);
  }

  return toutes;
}

/* ── L'ecriture dans Supabase ─────────────────────────────────────────── */

//ms comment : Address of the database
const URL_BASE = process.env['VITE_SUPABASE_URL'] ?? 'https://pqgapyfqkjzvwkulxnhv.supabase.co';
//ms comment : Private key of the database, read from the environment
const CLE_SERVICE = process.env['SUPABASE_SERVICE_ROLE_KEY'] ?? '';

//ms comment : Writes the parties in the database; gives how many
async function verser(fiches: readonly FicheSalle[]): Promise<number> {
  if (fiches.length === 0) return 0;
  const cle = process.env['VITE_SUPABASE_ANON_KEY'] ?? CLE_SERVICE;
  const r0 = await fetch(`${URL_BASE}/rest/v1/villes?slug=eq.${VILLE_SONAA}&select=id`, {
    headers: { apikey: cle, Authorization: `Bearer ${cle}` },
  });
  const villeId = ((await r0.json()) as { id: string }[])[0]?.id;
  if (!villeId) throw new Error(`${VILLE_SONAA} absente de la table villes.`);

  const lignes = fiches.map((f) => ({
    ville_id: villeId,
    titre: f.titre,
    debut: f.debut,
    fin: f.fin,
    lieu: f.lieu,
    adresse: f.adresse,
    artistes: f.artistes,
    genres: [],
    lien: f.lien,
    affiche: f.affiche,
    description: f.description,
    organisateur: f.organisateur,
    prix: f.prix,
    source: 'salles-mtl',
    source_ref: f.ref,
    publiee: true,
  }));

  const r = await fetch(`${URL_BASE}/rest/v1/soirees_manuelles?on_conflict=source,source_ref`, {
    method: 'POST',
    headers: {
      apikey: CLE_SERVICE,
      Authorization: `Bearer ${CLE_SERVICE}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(lignes),
  });
  if (!r.ok) throw new Error(`ecriture refusee : ${r.status} ${await r.text()}`);
  return lignes.length;
}

//ms comment : Does the whole job of this script
async function main(): Promise<void> {
  const lire = process.argv.includes('--lire');
  console.log('MONTRÉAL, calendriers directs des salles (Squarespace + WordPress)');
  const fiches = await collecter();
  console.log(`\n  Total : ${fiches.length} soiree(s) retenue(s).`);

  if (lire || !CLE_SERVICE) {
    const chemin = 'scripts/donnees/salles-mtl-releve.json';
    writeFileSync(chemin, JSON.stringify({ fait: new Date().toISOString(), [VILLE_SONAA]: fiches }, null, 2), 'utf8');
    console.log(`\n${fiches.length} soirees ecrites dans ${chemin}.`);
    return;
  }
  console.log(`\n${await verser(fiches)} soirees versees dans Supabase.`);
}

//ms comment : Tells whether this file was started directly
const pointDentree = process.argv[1] ? pathToFileURL(process.argv[1]).href : '';
if (pointDentree === import.meta.url) {
  main().catch((e: unknown) => {
    console.error((e as Error).message);
    process.exit(1);
  });
}
