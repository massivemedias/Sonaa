/*ms comment : Pre-publish internal link graph audit checking broken links, orphans, click depth and key cross-links (ADR-163) */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

//ms comment : Built site directory scanned by this check
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
//ms comment : Maximum allowed click depth from the home page for every indexable page
const PROFONDEUR_MAX = 4;
//ms comment : File extensions excluded from internal HTML page link checks
const EXT_STATIQUE = /\.(png|jpg|jpeg|webp|gif|svg|mp4|mp3|wav|ogg|css|js|mjs|json|xml|txt|ico|woff|woff2|pdf|webmanifest)$/i;

//ms comment : Collects every index.html file inside dist/
function listerHtml(dir: string, acc: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) listerHtml(p, acc);
    else if (e.name === 'index.html') acc.push(p);
  }
  return acc;
}

if (!existsSync(DIST)) {
  console.error('ECHEC check:maillage : dist/ introuvable (lancer npm run build d’abord).');
  process.exit(1);
}

//ms comment : Normalizes a dist directory path to its public route with trailing slash
const routeDe = (fichier: string): string => {
  const rel = relative(DIST, dirname(fichier)).replace(/\\/g, '/');
  return rel === '' || rel === '.' ? '/' : `/${rel}/`;
};

const fichiers = listerHtml(DIST);
const toutes = new Set<string>();
const indexables = new Set<string>();
const liens = new Map<string, Set<string>>();

for (const f of fichiers) {
  const route = routeDe(f);
  toutes.add(route);
  const html = readFileSync(f, 'utf8');
  const estNoindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  const canon = html.match(/<link\s+rel="canonical"\s+href="https:\/\/sonaa\.ca([^"]*)"/i)?.[1];
  const estAlias = Boolean(canon && canon !== route);
  if (!estNoindex && !estAlias) indexables.add(route);

  const mainM = html.match(/<main[^>]*class="prerendu"[^>]*>([\s\S]*?)<\/main>/i);
  const bloc = mainM?.[1] ?? '';
  const sorties = new Set<string>();
  for (const m of bloc.matchAll(/href="(\/[^"#?]*)/g)) {
    let cible = m[1] ?? '';
    if (!cible || EXT_STATIQUE.test(cible)) continue;
    if (!cible.endsWith('/')) cible += '/';
    if (cible !== route) sorties.add(cible);
  }
  liens.set(route, sorties);
}

const erreurs: string[] = [];

// 1. Broken internal links inside pre-rendered content
const casses = new Map<string, string[]>();
for (const [src, outs] of liens) {
  for (const cible of outs) {
    if (!toutes.has(cible)) {
      const liste = casses.get(cible) ?? [];
      if (liste.length < 3) liste.push(src);
      casses.set(cible, liste);
    }
  }
}
for (const [cible, srcs] of casses) {
  erreurs.push(`Lien interne casse vers ${cible} (depuis ${srcs.join(', ')})`);
}

// 2. BFS click depth from '/'
const profondeur = new Map<string, number>([['/', 0]]);
const file: [string, number][] = [['/', 0]];
let tete = 0;
while (tete < file.length) {
  const [u, d] = file[tete++]!;
  const outs = liens.get(u);
  if (!outs) continue;
  for (const v of outs) {
    if (!profondeur.has(v) && toutes.has(v)) {
      profondeur.set(v, d + 1);
      file.push([v, d + 1]);
    }
  }
}

const orphelines: string[] = [];
const profondes: [string, number][] = [];
for (const route of indexables) {
  const d = profondeur.get(route);
  if (d === undefined) orphelines.push(route);
  else if (d > PROFONDEUR_MAX) profondes.push([route, d]);
}

if (orphelines.length > 0) {
  erreurs.push(`${orphelines.length} page(s) indexable(s) orpheline(s) : ${orphelines.slice(0, 15).join(', ')}`);
}
if (profondes.length > 0) {
  erreurs.push(
    `${profondes.length} page(s) indexable(s) a plus de ${PROFONDEUR_MAX} clics : ${profondes
      .slice(0, 15)
      .map(([r, d]) => `${r} (${d})`)
      .join(', ')}`
  );
}

// 3. Key Mission 6 cross-link checks on representative built pages
const compterPrefixe = (route: string, prefixe: string): number => {
  const outs = liens.get(route);
  if (!outs) return 0;
  let n = 0;
  for (const c of outs) if (c.startsWith(prefixe)) n++;
  return n;
};

for (const sPage of ['/studio/', '/en/studio/', '/studio/plugin/bass/', '/en/studio/plugin/bass/', '/studio/famille/synthes/']) {
  if (!toutes.has(sPage)) continue;
  const pref = sPage.startsWith('/en/') ? '/en/styles/' : '/styles/';
  const n = compterPrefixe(sPage, pref);
  if (n < 5) erreurs.push(`Studio ${sPage} : seulement ${n} lien(s) vers ${pref} (attendu >= 5)`);
}

for (const mPage of ['/news/marques/elektron/analog-rytm/', '/en/news/marques/elektron/analog-rytm/']) {
  if (!toutes.has(mPage)) continue;
  const pref = mPage.startsWith('/en/') ? '/en/styles/' : '/styles/';
  const guide = mPage.startsWith('/en/') ? '/en/studio/vst3-clap-au-daw/' : '/studio/daw-vst3-clap-audio-units/';
  if (compterPrefixe(mPage, pref) < 5) erreurs.push(`Machine ${mPage} : moins de 5 liens vers ${pref}`);
  if (!liens.get(mPage)?.has(guide)) erreurs.push(`Machine ${mPage} : lien manquant vers ${guide}`);
}

for (const stPage of ['/styles/techno/dub-techno/', '/en/styles/breaks/drum-and-bass/']) {
  if (!toutes.has(stPage)) continue;
  const en = stPage.startsWith('/en/');
  if (compterPrefixe(stPage, en ? '/en/clubs/' : '/clubs/') < 1) erreurs.push(`Style ${stPage} : aucun lien vers clubs`);
  if (compterPrefixe(stPage, en ? '/en/festivals/' : '/festivals/') < 1) erreurs.push(`Style ${stPage} : aucun lien vers festivals`);
  if (compterPrefixe(stPage, en ? '/en/studio/' : '/studio/') < 1) erreurs.push(`Style ${stPage} : aucun lien vers Studio`);
}

for (const lblPage of ['/labels/warp-records/', '/en/labels/warp-records/']) {
  if (!toutes.has(lblPage)) continue;
  const en = lblPage.startsWith('/en/');
  const nbStyles = compterPrefixe(lblPage, en ? '/en/styles/' : '/styles/');
  if (nbStyles < 1) erreurs.push(`Label ${lblPage} : aucun lien vers les styles`);
  const outs = liens.get(lblPage) ?? new Set<string>();
  const nbVoisins = [...outs].filter((c) => c.includes('/labels/') && c !== '/labels/' && c !== '/en/labels/' && c !== lblPage).length;
  if (nbVoisins < 3) erreurs.push(`Label ${lblPage} : seulement ${nbVoisins} label(s) voisin(s)`);
}

if (erreurs.length > 0) {
  console.error(`\nECHEC check:maillage (${erreurs.length} erreur(s)) :`);
  for (const e of erreurs) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Maillage : ${toutes.size} pages HTML, ${indexables.size} indexables, 0 orpheline, 0 lien casse, profondeur max ${Math.max(...[...indexables].map((r) => profondeur.get(r) ?? 0))} clics.`);
