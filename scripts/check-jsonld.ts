/* CONTROLE AUTOMATIQUE DES DONNEES STRUCTUREES (JSON-LD) ET DE llms.txt (ADR-164).
 *
 * Verifie sur dist/ que :
 *   - chaque bloc <script type="application/ld+json"> est un JSON valide ;
 *   - aucun avis, aucune note ni evaluation inventee n'apparait ;
 *   - les types cles (MusicEvent/Festival, MusicGroup, Organization,
 *     SoftwareApplication, BreadcrumbList) sont presents et coherents ;
 *   - llms.txt est court, exact, sans tiret interdit ni prix invente, et
 *     toutes ses adresses pointent vers des pages existantes dans dist/.
 *
 * Usage : npm run check:jsonld   (apres npm run build) */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

//ms comment : Built site directory
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
//ms comment : Production site origin
const ORIGINE = 'https://sonaa.ca';
//ms comment : Forbidden review or rating keys that must never be invented
const CLES_INTERDITES = new Set(['aggregateRating', 'review', 'ratingValue', 'reviewCount']);

//ms comment : Walks a directory tree and returns every .html file path
function listerHtml(dossier: string): string[] {
  const out: string[] = [];
  for (const nom of readdirSync(dossier)) {
    const plein = join(dossier, nom);
    const st = statSync(plein);
    if (st.isDirectory()) out.push(...listerHtml(plein));
    else if (nom.endsWith('.html')) out.push(plein);
  }
  return out;
}

//ms comment : Type guards for JSON-LD inspection
type Noeud = Record<string, unknown>;
const estObjet = (x: unknown): x is Noeud => typeof x === 'object' && x !== null && !Array.isArray(x);
const typesDe = (n: Noeud): string[] => {
  const t = n['@type'];
  if (typeof t === 'string') return [t];
  if (Array.isArray(t)) return t.filter((x): x is string => typeof x === 'string');
  return [];
};

//ms comment : Collects every object node and @id definition inside a JSON-LD value
function collecterNoeuds(val: unknown, out: Noeud[]): void {
  if (Array.isArray(val)) {
    for (const v of val) collecterNoeuds(v, out);
    return;
  }
  if (!estObjet(val)) return;
  out.push(val);
  for (const v of Object.values(val)) collecterNoeuds(v, out);
}

//ms comment : Checks whether a parsed string value starts with a valid date before another
function dateFinValide(debut: unknown, fin: unknown): boolean {
  if (typeof debut !== 'string' || typeof fin !== 'string') return false;
  const td = Date.parse(debut);
  const tf = Date.parse(fin);
  if (Number.isNaN(td) || Number.isNaN(tf)) return fin >= debut;
  return tf >= td;
}

const erreurs: string[] = [];
const compteurs = {
  evenement: 0,
  musicGroup: 0,
  organization: 0,
  softwareApp: 0,
  breadcrumb: 0,
  blocs: 0,
  fichiers: 0,
};

if (!existsSync(DIST)) {
  console.error('dist/ introuvable. Lance npm run build avant check:jsonld.');
  process.exit(1);
}

const fichiersHtml = listerHtml(DIST);
const motifLd = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const MAX_ERREURS_AFFICHEES = 40;
const noter = (msg: string): void => {
  if (erreurs.length < MAX_ERREURS_AFFICHEES) erreurs.push(msg);
  else if (erreurs.length === MAX_ERREURS_AFFICHEES) erreurs.push('... (erreurs supplementaires masquees)');
};

for (const fichier of fichiersHtml) {
  const rel = '/' + relative(DIST, fichier).replace(/\\/g, '/');
  const html = readFileSync(fichier, 'utf8');
  compteurs.fichiers += 1;

  const idsPage = new Set<string>();
  const noeudsPage: Noeud[] = [];
  let m: RegExpExecArray | null;
  motifLd.lastIndex = 0;

  while ((m = motifLd.exec(html)) !== null) {
    compteurs.blocs += 1;
    const brut = m[1] ?? '';
    let data: unknown;
    try {
      data = JSON.parse(brut);
    } catch (e) {
      noter(`${rel} : JSON-LD invalide (${e instanceof Error ? e.message : String(e)})`);
      continue;
    }
    if (!estObjet(data) || data['@context'] !== 'https://schema.org') {
      noter(`${rel} : @context manquant ou different de https://schema.org`);
    }
    collecterNoeuds(data, noeudsPage);
  }

  for (const n of noeudsPage) {
    if (typeof n['@id'] === 'string' && n['@type']) idsPage.add(n['@id']);
  }

  for (const n of noeudsPage) {
    for (const cle of Object.keys(n)) {
      if (CLES_INTERDITES.has(cle)) {
        noter(`${rel} : cle interdite "${cle}" dans le JSON-LD`);
      }
    }
    const types = typesDe(n);
    if (types.length === 0) continue;

    if (types.includes('Event') || types.includes('MusicEvent') || types.includes('Festival')) {
      compteurs.evenement += 1;
      if (typeof n['name'] !== 'string' || !n['name'].trim()) noter(`${rel} : Event sans name`);
      if (typeof n['startDate'] !== 'string' || !n['startDate'].trim()) noter(`${rel} : Event sans startDate`);
      if (n['endDate'] !== undefined && !dateFinValide(n['startDate'], n['endDate'])) {
        noter(`${rel} : Event endDate (${String(n['endDate'])}) < startDate (${String(n['startDate'])})`);
      }
      const loc = n['location'];
      if (!estObjet(loc) || typeof loc['name'] !== 'string' || !loc['name'].trim()) {
        noter(`${rel} : Event sans location.name`);
      }
      const org = n['organizer'];
      if (!estObjet(org) || typeof org['name'] !== 'string' || !org['name'].trim()) {
        noter(`${rel} : Event sans organizer.name`);
      }
    }

    if (types.includes('MusicGroup')) {
      compteurs.musicGroup += 1;
      if (typeof n['name'] !== 'string' || !n['name'].trim()) noter(`${rel} : MusicGroup sans name`);
    }

    if (types.includes('Organization')) {
      compteurs.organization += 1;
      if (typeof n['name'] !== 'string' || !n['name'].trim()) noter(`${rel} : Organization sans name`);
      if (Array.isArray(n['sameAs']) && n['sameAs'].length === 0) noter(`${rel} : Organization sameAs vide`);
    }

    if (types.includes('SoftwareApplication')) {
      compteurs.softwareApp += 1;
      if (typeof n['name'] !== 'string' || !n['name'].trim()) noter(`${rel} : SoftwareApplication sans name`);
      if (typeof n['operatingSystem'] !== 'string' || !n['operatingSystem'].trim()) {
        noter(`${rel} : SoftwareApplication sans operatingSystem`);
      }
      if (typeof n['applicationCategory'] !== 'string' || !n['applicationCategory'].trim()) {
        noter(`${rel} : SoftwareApplication sans applicationCategory`);
      }
      const pub = n['publisher'];
      const pubOk =
        estObjet(pub) &&
        ((typeof pub['name'] === 'string' && pub['name'].trim().length > 0) ||
          (typeof pub['@id'] === 'string' && idsPage.has(pub['@id'])));
      if (!pubOk) noter(`${rel} : SoftwareApplication sans publisher resolu`);
      const offers = n['offers'];
      if (!estObjet(offers) || offers['availabilityEnds'] !== '2027-01-29') {
        noter(`${rel} : SoftwareApplication offers.availabilityEnds attendu "2027-01-29"`);
      }
    }

    if (types.includes('BreadcrumbList')) {
      compteurs.breadcrumb += 1;
      const items = n['itemListElement'];
      if (!Array.isArray(items) || items.length === 0) {
        noter(`${rel} : BreadcrumbList vide`);
      } else {
        items.forEach((it, idx) => {
          if (!estObjet(it)) {
            noter(`${rel} : BreadcrumbList element ${idx + 1} non objet`);
            return;
          }
          if (it['position'] !== idx + 1) noter(`${rel} : BreadcrumbList position=${String(it['position'])}, attendu=${idx + 1}`);
          if (typeof it['name'] !== 'string' || !it['name'].trim()) noter(`${rel} : BreadcrumbList element ${idx + 1} sans name`);
          if (typeof it['item'] !== 'string' || !it['item'].startsWith('https://')) {
            noter(`${rel} : BreadcrumbList element ${idx + 1} sans item URL`);
          }
        });
      }
    }

    if (Array.isArray(n['image']) && n['image'].length === 0) {
      noter(`${rel} : champ image vide`);
    }
  }
}

if (compteurs.evenement === 0) noter('Aucun MusicEvent ou Festival trouve dans dist/');
if (compteurs.musicGroup === 0) noter('Aucun MusicGroup trouve dans dist/');
if (compteurs.organization === 0) noter('Aucune Organization trouvee dans dist/');
if (compteurs.softwareApp === 0) noter('Aucune SoftwareApplication trouvee dans dist/');
if (compteurs.breadcrumb === 0) noter('Aucun BreadcrumbList trouve dans dist/');

//ms comment : Validates llms.txt conciseness, factual accuracy, forbidden terms, and live internal URLs
const cheminLlms = join(DIST, 'llms.txt');
let lignesLlms = 0;
let liensLlms = 0;
if (!existsSync(cheminLlms)) {
  noter('dist/llms.txt introuvable');
} else {
  const llms = readFileSync(cheminLlms, 'utf8');
  lignesLlms = llms.split('\n').length;
  if (lignesLlms > 220) noter(`llms.txt trop long (${lignesLlms} lignes, max 220)`);
  if (!llms.includes('52')) noter('llms.txt doit mentionner 52 plugins');
  if (!llms.includes('January 2')) noter('llms.txt doit mentionner January 2');
  if (!llms.includes('January 29, 2027')) noter('llms.txt doit mentionner January 29, 2027');
  if (llms.includes('$0')) noter('llms.txt ne doit pas contenir "$0"');
  if (/46\s+(?:plugins|built-in)/i.test(llms)) noter('llms.txt mentionne encore 46 plugins');
  if (/dark disco/i.test(llms)) noter('llms.txt contient "dark disco"');
  const tiretLong = String.fromCharCode(0x2014);
  const tiretDemi = String.fromCharCode(0x2013);
  if (llms.includes(tiretLong) || llms.includes(tiretDemi)) {
    noter('llms.txt contient un tiret cadratin ou demi-cadratin');
  }
  const urls = [...new Set(llms.match(/https:\/\/sonaa\.ca\/[^\s)\]>]*/g) ?? [])];
  liensLlms = urls.length;
  for (const url of urls) {
    const chemin = url.slice(ORIGINE.length).split('#')[0]?.split('?')[0] ?? '/';
    const cible = chemin === '/' ? join(DIST, 'index.html') : join(DIST, chemin, 'index.html');
    const cibleDirecte = chemin === '/' ? cible : join(DIST, chemin.replace(/\/$/, ''));
    if (!existsSync(cible) && !existsSync(cibleDirecte)) {
      noter(`llms.txt : lien mort ${url}`);
    }
  }
}

if (erreurs.length > 0) {
  console.error(`\nECHEC check:jsonld (${erreurs.length} erreur(s)) :`);
  for (const e of erreurs) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `JSON-LD & llms.txt : ${compteurs.blocs} blocs sur ${compteurs.fichiers} pages ` +
    `(events=${compteurs.evenement}, musicGroups=${compteurs.musicGroup}, orgs=${compteurs.organization}, ` +
    `apps=${compteurs.softwareApp}, breadcrumbs=${compteurs.breadcrumb}) | ` +
    `llms.txt=${lignesLlms} lignes, ${liensLlms} liens valides.`
);
