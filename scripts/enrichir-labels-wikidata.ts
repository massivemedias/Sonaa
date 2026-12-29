/* ENRICHISSEMENT DES VILLES DE LABELS VIA WIKIDATA SPARQL (29 decembre 2026).
 *
 * Interroge https://query.wikidata.org/sparql par lots VALUES sur :
 *   1. les identifiants Wikidata deja presents sur les fiches sans ville ;
 *   2. les identifiants Discogs (wdt:P1955) des fiches sans ville.
 *
 * Recupere le siege (P159) ou le lieu de fondation (P740), les coordonnees
 * P625, les noms FR/EN de la ville et le pays FR (P17). Regenere ensuite
 * src/data/labels-index.json via entreesDeLIndex().
 *
 * Usage : npx tsx scripts/enrichir-labels-wikidata.ts */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { FicheLabel } from '../src/lib/labels.ts';
import { entreesDeLIndex } from './lib/labels-moisson.ts';

//ms comment : Path to labels.json
const CHEMIN_LABELS = fileURLToPath(new URL('../src/data/labels.json', import.meta.url));
//ms comment : Path to labels-index.json
const CHEMIN_INDEX = fileURLToPath(new URL('../src/data/labels-index.json', import.meta.url));
//ms comment : Path to sorties-a-la-une.json
const CHEMIN_SORTIES = fileURLToPath(new URL('../src/data/sorties-a-la-une.json', import.meta.url));
//ms comment : Wikidata SPARQL endpoint
const ENDPOINT = 'https://query.wikidata.org/sparql';
//ms comment : Polite User-Agent required by Wikidata
const AGENT = 'SonaaAtlas/1.0 (https://sonaa.ca; contact@sonaa.ca)';

//ms comment : Wikidata binding value shape
interface ValeurWd {
  value: string;
}

//ms comment : Result row for a label location lookup
interface ResultatLieu {
  villeFr: string;
  villeEn: string;
  paysFr: string | null;
  lat: number;
  lng: number;
}

//ms comment : Delay helper in milliseconds
const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

//ms comment : Extracts numeric Discogs label id from a Discogs URL
const extraireIdDiscogs = (url?: string | null): string | null => {
  if (!url) return null;
  const m = String(url).match(/discogs\.com\/label\/(\d+)/);
  return m?.[1] ?? null;
};

//ms comment : Parses WKT Point(lng lat) returned by Wikidata P625
const parserPoint = (wkt: string): { lat: number; lng: number } | null => {
  const m = wkt.match(/^Point\(([-0-9.]+)\s+([-0-9.]+)\)$/);
  if (!m) return null;
  const lng = Number(Number(m[1]).toFixed(4));
  const lat = Number(Number(m[2]).toFixed(4));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Number.isInteger(lat * 2) && Number.isInteger(lng * 2)) return null;
  return { lat, lng };
};

//ms comment : Executes a SPARQL SELECT query with retry on transient 429/503
async function executerSparql(query: string): Promise<Record<string, ValeurWd>[]> {
  for (let essai = 0; essai < 3; essai += 1) {
    const r = await fetch(`${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`, {
      headers: {
        'User-Agent': AGENT,
        Accept: 'application/sparql-results+json',
      },
    }).catch(() => null);
    if (r?.ok) {
      const json = (await r.json()) as { results?: { bindings?: Record<string, ValeurWd>[] } };
      return json.results?.bindings ?? [];
    }
    if (r && (r.status === 429 || r.status === 500 || r.status === 503 || r.status === 504)) {
      console.log(`  Wikidata HTTP ${r.status}, nouvelle tentative (${essai + 1}/3)...`);
      await pause(2500 * (essai + 1));
      continue;
    }
    throw new Error(`Wikidata HTTP ${r?.status ?? 'reseau'}`);
  }
  throw new Error('Wikidata indisponible apres 3 tentatives');
}

//ms comment : Converts a SPARQL binding row to ResultatLieu when valid
function lireLigneLieu(row: Record<string, ValeurWd>): ResultatLieu | null {
  const wkt = row.coord?.value;
  if (!wkt) return null;
  const pt = parserPoint(wkt);
  if (!pt) return null;
  const villeFr = row.villeFr?.value?.trim() || row.villeEn?.value?.trim() || '';
  const villeEn = row.villeEn?.value?.trim() || row.villeFr?.value?.trim() || '';
  if (!villeFr || !villeEn) return null;
  // Skip bare country names accidentally returned as headquarters
  const paysFr = row.paysFr?.value?.trim() || null;
  if (paysFr && villeFr.toLowerCase() === paysFr.toLowerCase()) return null;
  // Reject values containing em or en dashes
  if (/[\u2013\u2014]/.test(`${villeFr}${villeEn}${paysFr ?? ''}`)) return null;
  return { villeFr, villeEn, paysFr, lat: pt.lat, lng: pt.lng };
}

//ms comment : Splits an array into chunks of given size
function decouper<T>(liste: readonly T[], taille: number): T[][] {
  const lots: T[][] = [];
  for (let i = 0; i < liste.length; i += taille) {
    lots.push(liste.slice(i, i + taille));
  }
  return lots;
}

//ms comment : Normalizes country strings for consistency checks
const normPays = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const fiches = JSON.parse(readFileSync(CHEMIN_LABELS, 'utf8')) as FicheLabel[];
const sansVille = fiches.filter((f) => !f.ville && !(f as { inactif?: boolean }).inactif);

const qids = [...new Set(sansVille.map((f) => f.wikidata).filter((q): q is string => Boolean(q && /^Q\d+$/.test(q))))];
const parQid = new Map<string, ResultatLieu>();

console.log(`Labels sans ville : ${sansVille.length} (${qids.length} avec Wikidata QID).`);

for (const lot of decouper(qids, 50)) {
  const values = lot.map((q) => `wd:${q}`).join(' ');
  const query = `
SELECT ?item ?coord ?villeFr ?villeEn ?paysFr WHERE {
  VALUES ?item { ${values} }
  { ?item wdt:P159 ?place. } UNION { ?item wdt:P740 ?place. }
  ?place wdt:P625 ?coord.
  FILTER NOT EXISTS { ?place wdt:P31 wd:Q6256. }
  OPTIONAL { ?place rdfs:label ?villeFr. FILTER(LANG(?villeFr) = "fr") }
  OPTIONAL { ?place rdfs:label ?villeEn. FILTER(LANG(?villeEn) = "en") }
  OPTIONAL { ?place wdt:P17 ?pays. ?pays rdfs:label ?paysFr. FILTER(LANG(?paysFr) = "fr") }
}
`;
  const lignes = await executerSparql(query).catch((err) => {
    console.log(`  Lot QID ignore (${String(err)}).`);
    return [] as Record<string, ValeurWd>[];
  });
  for (const row of lignes) {
    const uri = row.item?.value ?? '';
    const qid = uri.split('/').pop() ?? '';
    if (!qid || parQid.has(qid)) continue;
    const res = lireLigneLieu(row);
    if (res) parQid.set(qid, res);
  }
  await pause(800);
}
console.log(`  Par QID : ${parQid.size} lieux recuperes.`);

const idsDiscogs = [
  ...new Set(
    sansVille
      .filter((f) => !(f.wikidata && parQid.has(f.wikidata)))
      .map((f) => extraireIdDiscogs(f.discogs))
      .filter((id): id is string => Boolean(id))
  ),
];
const parDiscogs = new Map<string, ResultatLieu>();

console.log(`  Recherche Discogs P1955 sur ${idsDiscogs.length} labels...`);
for (const lot of decouper(idsDiscogs, 60)) {
  const values = lot.map((id) => `"${id}"`).join(' ');
  const query = `
SELECT ?discogsId ?coord ?villeFr ?villeEn ?paysFr WHERE {
  VALUES ?discogsId { ${values} }
  ?item wdt:P1955 ?discogsId.
  { ?item wdt:P159 ?place. } UNION { ?item wdt:P740 ?place. }
  ?place wdt:P625 ?coord.
  FILTER NOT EXISTS { ?place wdt:P31 wd:Q6256. }
  OPTIONAL { ?place rdfs:label ?villeFr. FILTER(LANG(?villeFr) = "fr") }
  OPTIONAL { ?place rdfs:label ?villeEn. FILTER(LANG(?villeEn) = "en") }
  OPTIONAL { ?place wdt:P17 ?pays. ?pays rdfs:label ?paysFr. FILTER(LANG(?paysFr) = "fr") }
}
`;
  const lignes = await executerSparql(query).catch((err) => {
    console.log(`  Lot Discogs ignore (${String(err)}).`);
    return [] as Record<string, ValeurWd>[];
  });
  for (const row of lignes) {
    const id = row.discogsId?.value ?? '';
    if (!id || parDiscogs.has(id)) continue;
    const res = lireLigneLieu(row);
    if (res) parDiscogs.set(id, res);
  }
  await pause(800);
}
console.log(`  Par Discogs P1955 : ${parDiscogs.size} lieux recuperes.`);

let ajoutesQid = 0;
let ajoutesDiscogs = 0;
let ignoresConflit = 0;

for (const f of fiches) {
  if (f.ville || (f as { inactif?: boolean }).inactif) continue;
  const did = extraireIdDiscogs(f.discogs);
  const res = (f.wikidata ? parQid.get(f.wikidata) : undefined) ?? (did ? parDiscogs.get(did) : undefined);
  if (!res) continue;

  // Guard against wrong homonym countries when a country is already known
  if (f.pays && res.paysFr && normPays(f.pays) !== normPays(res.paysFr)) {
    const p1 = normPays(f.pays);
    const p2 = normPays(res.paysFr);
    const synonyme =
      (p1.includes('etats-unis') && p2.includes('etats-unis')) ||
      (p1.includes('royaume-uni') && p2.includes('royaume-uni')) ||
      (p1.includes('pays-bas') && p2.includes('pays-bas'));
    if (!synonyme) {
      ignoresConflit += 1;
      continue;
    }
  }

  const modifiable = f as unknown as Record<string, unknown>;
  modifiable['ville'] = { fr: res.villeFr, en: res.villeEn };
  modifiable['latitude'] = res.lat;
  modifiable['longitude'] = res.lng;
  if (!f.pays && res.paysFr) modifiable['pays'] = res.paysFr;
  modifiable['villeSource'] = 'wikidata';

  if (f.wikidata && parQid.has(f.wikidata)) ajoutesQid += 1;
  else ajoutesDiscogs += 1;
}

const totalAjoutes = ajoutesQid + ajoutesDiscogs;
console.log(
  `Resultat Wikidata : +${totalAjoutes} labels enrichis (${ajoutesQid} QID, ${ajoutesDiscogs} Discogs), ${ignoresConflit} conflits de pays ignores.`
);

if (totalAjoutes > 0) {
  writeFileSync(CHEMIN_LABELS, `${JSON.stringify(fiches, null, 2)}\n`, 'utf8');
  const index = entreesDeLIndex(fiches);
  writeFileSync(CHEMIN_INDEX, `${JSON.stringify(index)}\n`, 'utf8');

  const sorties = JSON.parse(readFileSync(CHEMIN_SORTIES, 'utf8')) as Record<string, unknown>;
  if (typeof sorties.labels === 'number') {
    sorties.labels = index.length;
    writeFileSync(CHEMIN_SORTIES, `${JSON.stringify(sorties, null, 2)}\n`, 'utf8');
  }
  console.log(
    `Total labels-index : ${index.length} | pays: ${index.filter((x) => x.p).length} | ville: ${index.filter((x) => x.v).length} | carte: ${index.filter((x) => x.g).length}.`
  );
}
