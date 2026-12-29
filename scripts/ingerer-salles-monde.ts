/* L'ADAPTATEUR DES SALLES DES 20 VILLES : calendriers directs en HTTP 200.
 *
 * Usage : npm run ingerer:salles-monde -- --lire        (montre, n'ecrit rien)
 *         npm run ingerer:salles-monde -- --ville=toulouse-fr --lire
 *         SUPABASE_SERVICE_ROLE_KEY=... npm run ingerer:salles-monde
 *
 * ═══ POURQUOI CET ADAPTATEUR ═══
 *
 * Eventbrite et Shotgun refusent les IP de GitHub Actions, et Resident
 * Advisor s'effondre hors des grandes capitales (0 soiree a Montpellier,
 * 4 a Toulouse, 21 a Marseille, 46 a Lyon sur 30 jours le 29 decembre 2026).
 * En revanche, plusieurs salles majeures exposent un HTML/JSON public en
 * HTTP 200 sans CAPTCHA, comme les salles de Montreal (ingerer-salles-mtl.ts) :
 *   - Le Bikini                    (Toulouse, JSON Sanity embarque)
 *   - Halle Tropisme               (Montpellier, cartes .box-agenda)
 *   - Le Sucre                     (Lyon, cartes club + styles + artistes)
 *   - La Rayonne                   (Lyon, cartes .evenement-card)
 *   - La Machine du Moulin Rouge   (Paris, cartes <time datetime=...>)
 *   - Petit Bain                   (Paris, cartes club de /agenda/)
 *
 * ═══ IDEMPOTENT ═══
 *
 * Upsert Supabase sur (source, source_ref) avec source = 'salles-monde' et
 * source_ref = '<ville>:<salle>:<id>'. Relancer ne cree aucun doublon. */

import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { estElectronique } from './ingerer-eventbrite.ts';
import { nettoyerHtml } from './ingerer-salles-mtl.ts';

//ms comment : User-Agent sent to official venue sites
const AGENT = 'SonaaAtlas/1.0 (https://sonaa.ca; massivemedias@gmail.com)';
//ms comment : How far ahead events are kept, in days
const HORIZON_JOURS = 120;

//ms comment : One event extracted from a venue website
export interface FicheSalleMonde {
  readonly villeSlug: string;
  readonly ref: string;
  readonly lien: string;
  readonly titre: string;
  readonly debut: string;
  readonly fin: string | null;
  readonly lieu: string;
  readonly adresse: string;
  readonly artistes: readonly string[];
  readonly genres: readonly string[];
  readonly affiche: string | null;
  readonly description: string | null;
  readonly organisateur: string | null;
  readonly prix: string | null;
}

//ms comment : French month names mapped to 1..12
const MOIS_FR: Readonly<Record<string, number>> = {
  janv: 1, janvier: 1,
  fevr: 2, fev: 2, fevrier: 2,
  mars: 3, mar: 3,
  avr: 4, avril: 4,
  mai: 5,
  juin: 6,
  juil: 7, juill: 7, juillet: 7,
  aout: 8,
  sept: 9, sep: 9, septembre: 9,
  oct: 10, octobre: 10,
  nov: 11, novembre: 11,
  dec: 12, decembre: 12,
};

//ms comment : Removes accents and punctuation for month lookup
const cleMois = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

//ms comment : Turns a French day label ("jeu. 31 déc.") into an ISO timestamp in Paris time
export function dateFrVersIso(libelle: string, heure = 23, minute = 0, ref = new Date()): string | null {
  const propre = libelle.replace(/\s+/g, ' ').trim();
  const m = /(\d{1,2})\s+([a-zA-ZéèêëàâîïôùûçÉÈÊËÀÂÎÏÔÙÛÇ.]+)/.exec(propre);
  if (!m) return null;
  const jour = Number(m[1]);
  const mois = MOIS_FR[cleMois(m[2] ?? '')];
  if (!mois || jour < 1 || jour > 31) return null;
  let annee = ref.getUTCFullYear();
  const refMois = ref.getUTCMonth() + 1;
  // Si on est en decembre et la date est en janvier/fevrier, c'est l'annee suivante.
  if (mois < refMois - 2) annee += 1;
  const mm = String(mois).padStart(2, '0');
  const dd = String(jour).padStart(2, '0');
  const hh = String(heure).padStart(2, '0');
  const mn = String(minute).padStart(2, '0');
  const offset = mois >= 4 && mois <= 10 ? '+02:00' : '+01:00';
  return `${annee}-${mm}-${dd}T${hh}:${mn}:00${offset}`;
}

//ms comment : Extracts a short slug ref from a URL
const refDeLien = (lien: string): string =>
  lien
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')
    .split('/')
    .pop() ?? lien;

//ms comment : Tells whether a timestamp falls between yesterday and horizon
function dansFenetre(iso: string, maintenant = Date.now()): boolean {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return false;
  return t >= maintenant - 86_400_000 && t <= maintenant + HORIZON_JOURS * 86_400_000;
}

//ms comment : Parses the embedded Sanity JSON events of Le Bikini (Toulouse) across all months
export function parserBikini(html: string, maintenant = Date.now()): FicheSalleMonde[] {
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  // Le HTML Next.js echappe les guillemets : on le des-echappe pour lire tous les tableaux events de chaque mois.
  const propre = html.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  const morceau = propre.includes('"events":[{') ? propre.slice(propre.indexOf('"events":[{')) : propre;
  const headers = [
    ...morceau.matchAll(/\{"_id":"([a-f0-9-]{20,})","slug":\{"current":"([^"]+)"\},"title":"((?:[^"\\]|\\.)*)","date":"([^"]+)"/g),
  ];
  for (let i = 0; i < headers.length; i += 1) {
    const m = headers[i]!;
    const debutBloc = m.index ?? 0;
    const finBloc = i + 1 < headers.length ? (headers[i + 1]!.index ?? morceau.length) : Math.min(morceau.length, debutBloc + 2000);
    const bloc = morceau.slice(debutBloc, finBloc);
    const id = m[1] ?? "";
    const slug = m[2] ?? "";
    if (!id || !slug || vus.has(id)) continue;
    const titre = nettoyerHtml((m[3] ?? "").replace(/\\'/g, "'"));
    const date = m[4] ?? "";
    if (!dansFenetre(date, maintenant)) continue;
    // Ignorer les navettes bus et les evenements hors metropole de Toulouse.
    if (/\bnavette\b|pass\s+\d+\s+jours|ax-les-thermes/i.test(titre)) continue;
    const style = /"style":"([^"]*)"/.exec(bloc)?.[1] ?? "";
    // Exclure le metalcore/electronicore, le punk et l'humour.
    if (/metalcore|electronicore|punk|humour|stand-up/i.test(style)) continue;
    const estClub = /"slug":\{"current":"club"\}/i.test(bloc);
    if (!estClub && !estElectronique(titre, style, "")) continue;
    const endRaw = /"end":"([^"]+)"/.exec(bloc)?.[1] ?? null;
    const img = /"url":"(https:\/\/cdn\.sanity\.io\/images\/[^"]+)"/.exec(bloc)?.[1] ?? null;
    const prix = /"prices":\["([^"]+)"/.exec(bloc)?.[1] ?? null;
    const ticket = /"ticketUrl":"(https?:\/\/[^"]+)"/.exec(bloc)?.[1] ?? null;
    const genres = style
      .split(/[\/,]/)
      .map((s) => s.trim())
      .filter((s) => s && !/navette|autre/i.test(s));
    vus.add(id);
    out.push({
      villeSlug: 'toulouse-fr',
      ref: `toulouse:bikini:${id}`,
      lien: ticket ?? `https://lebikini.com/programmation/${slug}`,
      titre,
      debut: date,
      fin: endRaw && Number.isFinite(Date.parse(endRaw)) ? endRaw : null,
      lieu: 'Le Bikini',
      adresse: 'Rue Théodore Monod, 31520 Ramonville-Saint-Agne, France',
      artistes: [],
      genres,
      affiche: img,
      description: style ? nettoyerHtml(style) : null,
      organisateur: 'Le Bikini',
      prix: prix ? nettoyerHtml(prix) : null,
    });
  }
  return out;
}

//ms comment : Parses the event cards of Le Sucre (Lyon)
export function parserLeSucre(html: string, maintenant = Date.now()): FicheSalleMonde[] {
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  const refDate = new Date(maintenant);
  for (const m of html.matchAll(/<a[^>]*class="event"[^>]*type="([^"]*)"[^>]*href="(https:\/\/le-sucre\.eu\/events\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const type = (m[1] ?? '').toLowerCase();
    const lien = m[2] ?? '';
    const bloc = m[3] ?? '';
    const slug = refDeLien(lien);
    if (!slug || vus.has(slug)) continue;
    const dateTxt = /<div class="date">([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '';
    const iso = dateFrVersIso(nettoyerHtml(dateTxt), 23, 0, refDate);
    if (!iso || !dansFenetre(iso, maintenant)) continue;
    const titre = nettoyerHtml(/<h2>([\s\S]*?)<\/h2>/i.exec(bloc)?.[1] ?? '');
    if (!titre) continue;
    const styles = [...bloc.matchAll(/<div class="style">([\s\S]*?)<\/div>/gi)]
      .map((x) => nettoyerHtml(x[1] ?? ''))
      .filter(Boolean);
    const artistes = [...bloc.matchAll(/<h3>([\s\S]*?)<\/h3>/gi)]
      .map((x) => nettoyerHtml(x[1] ?? ''))
      .filter((a) => a && !/\(performance\)/i.test(a));
    if (type !== 'club' && !estElectronique(titre, styles.join(' '), artistes.join(' '))) continue;
    const img = /<img[^>]+src="([^"]+)"/i.exec(bloc)?.[1] ?? null;
    vus.add(slug);
    out.push({
      villeSlug: 'lyon-fr',
      ref: `lyon:le-sucre:${slug}`,
      lien,
      titre,
      debut: iso,
      fin: null,
      lieu: 'Le Sucre',
      adresse: '50 quai Rambaud, 69002 Lyon, France',
      artistes,
      genres: styles,
      affiche: img,
      description: styles.length > 0 ? styles.join(', ') : null,
      organisateur: 'Le Sucre',
      prix: null,
    });
  }
  return out;
}

//ms comment : Parses the event cards of La Rayonne (Lyon / Villeurbanne)
export function parserLaRayonne(html: string, maintenant = Date.now()): FicheSalleMonde[] {
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  const refDate = new Date(maintenant);
  const cartes = html.split(/<div class="cco-card evenement-card"/i).slice(1);
  for (const carte of cartes) {
    const finCarte = carte.indexOf('evenement-card-infos');
    const bloc = finCarte >= 0 ? carte.slice(0, finCarte + 300) : carte.slice(0, 1800);
    const lienM = /<a[^>]+href="(https:\/\/larayonne\.org\/evenement\/[^"]+)"[^>]*class="[^"]*evenement-card-title[^"]*"[^>]*>([\s\S]*?)<\/a>/i.exec(bloc);
    if (!lienM) continue;
    const lien = lienM[1] ?? '';
    const titre = nettoyerHtml(lienM[2] ?? '');
    const slug = refDeLien(lien);
    if (!slug || !titre || vus.has(slug)) continue;
    const dateTxt = nettoyerHtml(/evenement-card-date">([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    const horaireTxt = nettoyerHtml(/evenement-card-horaire">([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    const hMatch = /(\d{1,2})h(\d{2})?/i.exec(horaireTxt);
    const iso = dateFrVersIso(dateTxt, hMatch ? Number(hMatch[1]) : 22, hMatch?.[2] ? Number(hMatch[2]) : 0, refDate);
    if (!iso || !dansFenetre(iso, maintenant)) continue;
    if (!/night club|club/i.test(titre) && !estElectronique(titre, horaireTxt, '')) continue;
    const img = /background-image:url\(([^)]+)\)/i.exec(bloc)?.[1]?.replace(/['"]/g, '') ?? null;
    vus.add(slug);
    out.push({
      villeSlug: 'lyon-fr',
      ref: `lyon:la-rayonne:${slug}`,
      lien,
      titre,
      debut: iso,
      fin: null,
      lieu: 'La Rayonne (CCO)',
      adresse: '7 rue Henri Legay, 69100 Villeurbanne, France',
      artistes: [],
      genres: [],
      affiche: img,
      description: null,
      organisateur: 'La Rayonne',
      prix: null,
    });
  }
  return out;
}

//ms comment : Parses the event articles of La Machine du Moulin Rouge (Paris)
export function parserLaMachine(html: string, maintenant = Date.now()): FicheSalleMonde[] {
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  for (const m of html.matchAll(/<article class="evenement-item([^"]*)"[\s\S]*?<\/article>/gi)) {
    const classes = m[1] ?? '';
    const bloc = m[0];
    const lien = /href="(https:\/\/www\.lamachinedumoulinrouge\.com\/evenement\/[^"]+)"/i.exec(bloc)?.[1] ?? '';
    const slug = refDeLien(lien);
    const iso = /<time[^>]+datetime="([^"]+)"/i.exec(bloc)?.[1] ?? '';
    const titre = nettoyerHtml(/<h2[^>]*class="titevtagenda"[^>]*>([\s\S]*?)<\/h2>/i.exec(bloc)?.[1] ?? '');
    if (!slug || !iso || !titre || vus.has(slug)) continue;
    if (!dansFenetre(iso, maintenant)) continue;
    const estClub = classes.includes('typevt-club');
    if (!estClub && !estElectronique(titre, '', '')) continue;
    const img = /<img[^>]+src="(https?:\/\/[^"]+)"/i.exec(bloc)?.[1] ?? null;
    vus.add(slug);
    out.push({
      villeSlug: 'paris-fr',
      ref: `paris:la-machine:${slug}`,
      lien,
      titre,
      debut: iso,
      fin: null,
      lieu: 'La Machine du Moulin Rouge',
      adresse: '90 boulevard de Clichy, 75018 Paris, France',
      artistes: [],
      genres: [],
      affiche: img,
      description: null,
      organisateur: 'La Machine du Moulin Rouge',
      prix: null,
    });
  }
  return out;
}

//ms comment : Parses club event cards of Petit Bain (Paris)
export function parserPetitBain(html: string, maintenant = Date.now()): FicheSalleMonde[] {
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  const refDate = new Date(maintenant);
  for (const m of html.matchAll(/<a[^>]+href="(https:\/\/petitbain\.org\/evenement\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const lien = m[1] ?? '';
    const bloc = m[2] ?? '';
    const slug = refDeLien(lien);
    if (!slug || vus.has(slug)) continue;
    const dateTxt = nettoyerHtml(/id="ladatevtmin(?:coeur)?"[^>]*>([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    const titre = nettoyerHtml(/id="nomsoiree"[^>]*>([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    if (!titre || !dateTxt) continue;
    const iso =
      /(\d{2})\.(\d{2})\.(\d{4})/.exec(dateTxt)
        ? (() => {
            const d = /(\d{2})\.(\d{2})\.(\d{4})/.exec(dateTxt)!;
            const offset = Number(d[2]) >= 4 && Number(d[2]) <= 10 ? '+02:00' : '+01:00';
            return `${d[3]}-${d[2]}-${d[1]}T22:00:00${offset}`;
          })()
        : dateFrVersIso(dateTxt, 23, 0, refDate);
    if (!iso || !dansFenetre(iso, maintenant)) continue;
    const estClub = /picclub\.png|club/i.test(bloc);
    if (!estClub && !estElectronique(titre, '', '')) continue;
    const img = /<img[^>]+src="(https:\/\/petitbain\.org\/wp-content\/uploads\/[^"]+)"/i.exec(bloc)?.[1] ?? null;
    vus.add(slug);
    out.push({
      villeSlug: 'paris-fr',
      ref: `paris:petit-bain:${slug}`,
      lien,
      titre,
      debut: iso,
      fin: null,
      lieu: 'Petit Bain',
      adresse: '7 port de la Gare, 75013 Paris, France',
      artistes: [],
      genres: [],
      affiche: img,
      description: null,
      organisateur: 'Petit Bain',
      prix: null,
    });
  }
  return out;
}

//ms comment : Parses event cards of Halle Tropisme (Montpellier)
export function parserTropisme(html: string, maintenant = Date.now()): FicheSalleMonde[] {
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  const refDate = new Date(maintenant);
  const blocs = html.split(/<div class="box-agenda\b/i).slice(1);
  for (const raw of blocs) {
    const fin = raw.indexOf('<div class="box-agenda');
    const bloc = fin >= 0 ? raw.slice(0, fin) : raw.slice(0, 2600);
    const titre = nettoyerHtml(/<div class="sub-titre">([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    const href = /href="(\/agenda\/[^"]+)"/i.exec(bloc)?.[1] ?? '';
    if (!titre || !href) continue;
    const lien = `https://www.tropisme.coop${href}`;
    const slug = refDeLien(lien);
    if (vus.has(slug)) continue;
    const abstract = nettoyerHtml(/<div class="sub-abstract">([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    const tags = [...bloc.matchAll(/<span class="sub-tag"[^>]*>([\s\S]*?)<\/span>/gi)]
      .map((x) => nettoyerHtml(x[1] ?? '').replace(/^#/, ''))
      .filter(Boolean);
    if (!estElectronique(titre, abstract, tags.join(' ')) && !tags.some((t) => /club|dj|electro|musique|soiree|soirée/i.test(t))) {
      continue;
    }
    const dateTxt = nettoyerHtml(/<div class="sub-date">([\s\S]*?)<\/div>/i.exec(bloc)?.[1] ?? '');
    const hMatch = /(\d{1,2})h(\d{2})?/i.exec(dateTxt);
    const isoFromTxt = dateFrVersIso(dateTxt, hMatch ? Number(hMatch[1]) : 20, hMatch?.[2] ? Number(hMatch[2]) : 0, refDate);
    let iso = isoFromTxt;
    if (!iso) {
      const ts = [...bloc.matchAll(/date_(\d{10})/g)]
        .map((x) => Number(x[1]) * 1000)
        .filter((t) => t >= maintenant - 86_400_000)
        .sort((a, b) => a - b)[0];
      if (ts) iso = new Date(ts).toISOString();
    }
    if (!iso || !dansFenetre(iso, maintenant)) continue;
    const imgRaw = /<img[^>]+src="([^"]+)"/i.exec(bloc)?.[1] ?? null;
    const img = imgRaw && !/croix\.svg/i.test(imgRaw)
      ? imgRaw.startsWith('http') ? imgRaw : `https://www.tropisme.coop${imgRaw}`
      : null;
    vus.add(slug);
    out.push({
      villeSlug: 'montpellier-fr',
      ref: `montpellier:tropisme:${slug}`,
      lien,
      titre,
      debut: iso,
      fin: null,
      lieu: 'Halle Tropisme (Club Tropisme)',
      adresse: '121 rue Fontcouverte, 34000 Montpellier, France',
      artistes: [],
      genres: [],
      affiche: img,
      description: abstract || null,
      organisateur: 'Halle Tropisme',
      prix: null,
    });
  }
  return out;
}

//ms comment : Configured direct venue sources across cities
const SOURCES: readonly {
  readonly id: string;
  readonly nom: string;
  readonly villeSlug: string;
  readonly url: string;
  readonly parser: (html: string) => FicheSalleMonde[];
}[] = [
  { id: 'bikini', nom: 'Le Bikini (Toulouse)', villeSlug: 'toulouse-fr', url: 'https://lebikini.com/programmation', parser: parserBikini },
  { id: 'tropisme', nom: 'Halle Tropisme (Montpellier)', villeSlug: 'montpellier-fr', url: 'https://www.tropisme.coop/agenda/', parser: parserTropisme },
  { id: 'le-sucre', nom: 'Le Sucre (Lyon)', villeSlug: 'lyon-fr', url: 'https://le-sucre.eu/agenda/', parser: parserLeSucre },
  { id: 'la-rayonne', nom: 'La Rayonne (Lyon)', villeSlug: 'lyon-fr', url: 'https://larayonne.org/agenda/', parser: parserLaRayonne },
  { id: 'la-machine', nom: 'La Machine du Moulin Rouge (Paris)', villeSlug: 'paris-fr', url: 'https://www.lamachinedumoulinrouge.com/agenda/', parser: parserLaMachine },
  { id: 'petit-bain', nom: 'Petit Bain (Paris)', villeSlug: 'paris-fr', url: 'https://petitbain.org/agenda/', parser: parserPetitBain },
];

//ms comment : Fetches all configured venue feeds
async function collecter(filtreVille: string | null): Promise<FicheSalleMonde[]> {
  const toutes: FicheSalleMonde[] = [];
  for (const src of SOURCES) {
    if (filtreVille && src.villeSlug !== filtreVille) continue;
    try {
      const r = await fetch(src.url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(15_000) });
      if (!r.ok) {
        console.log(`  ${src.nom.padEnd(36)} : HTTP ${r.status}`);
        continue;
      }
      const fiches = src.parser(await r.text());
      toutes.push(...fiches);
      console.log(`  ${src.nom.padEnd(36)} : ${fiches.length} soiree(s) retenue(s)`);
    } catch (e) {
      console.log(`  ${src.nom.padEnd(36)} : ${(e as Error).message}`);
    }
  }
  return toutes;
}

//ms comment : Address of Supabase
const URL_BASE = process.env['VITE_SUPABASE_URL'] ?? 'https://pqgapyfqkjzvwkulxnhv.supabase.co';
//ms comment : Service role key read from environment
const CLE_SERVICE = process.env['SUPABASE_SERVICE_ROLE_KEY'] ?? '';

//ms comment : Writes collected events to Supabase soirees_manuelles idempotently
async function verser(fiches: readonly FicheSalleMonde[]): Promise<number> {
  if (fiches.length === 0) return 0;
  const cle = process.env['VITE_SUPABASE_ANON_KEY'] ?? CLE_SERVICE;
  const r0 = await fetch(`${URL_BASE}/rest/v1/villes?select=id,slug`, {
    headers: { apikey: cle, Authorization: `Bearer ${cle}` },
  });
  if (!r0.ok) throw new Error(`lecture villes refusee : ${r0.status}`);
  const idParSlug = new Map<string, string>();
  for (const v of (await r0.json()) as { id: string; slug: string }[]) idParSlug.set(v.slug, v.id);

  const lignes = fiches.flatMap((f) => {
    const villeId = idParSlug.get(f.villeSlug);
    if (!villeId) return [];
    return [{
      ville_id: villeId,
      titre: f.titre,
      debut: f.debut,
      fin: f.fin,
      lieu: f.lieu,
      adresse: f.adresse,
      artistes: f.artistes,
      genres: f.genres,
      lien: f.lien,
      affiche: f.affiche,
      description: f.description,
      organisateur: f.organisateur,
      prix: f.prix,
      source: 'salles-monde',
      source_ref: f.ref,
      publiee: true,
    }];
  });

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

//ms comment : CLI entry point
async function main(): Promise<void> {
  const lire = process.argv.includes('--lire');
  const filtreVille = process.argv.find((a) => a.startsWith('--ville='))?.slice('--ville='.length) ?? null;
  console.log('SALLES DES 20 VILLES, calendriers directs HTTP 200 (sans CAPTCHA)');
  const fiches = await collecter(filtreVille);
  console.log(`\n  Total : ${fiches.length} soiree(s) retenue(s).`);

  if (lire || !CLE_SERVICE) {
    const chemin = 'scripts/donnees/salles-monde-releve.json';
    writeFileSync(chemin, JSON.stringify({ fait: new Date().toISOString(), total: fiches.length, soirees: fiches }, null, 2), 'utf8');
    console.log(`\n${fiches.length} soirees ecrites dans ${chemin}.`);
    return;
  }
  console.log(`\n${await verser(fiches)} soirees versees dans Supabase.`);
}

const pointDentree = process.argv[1] ? pathToFileURL(process.argv[1]).href : '';
if (pointDentree === import.meta.url) {
  main().catch((e: unknown) => {
    console.error((e as Error).message);
    process.exit(1);
  });
}
