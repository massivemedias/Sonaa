/*ms comment : Audits pre-rendered page length, boilerplate thin labels and internal links in dist/ (ADR-161) */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

//ms comment : Path to the built static site
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
//ms comment : Audits indexable pre-rendered HTML body lengths for one section folder
function auditerSection(dossier: string, nom: string): void {
  if (!existsSync(dossier)) {
    console.log(`  ${nom.padEnd(10)} absent`);
    return;
  }
  let indexables = 0;
  let noindex = 0;
  let sous200 = 0;
  let minLen = Infinity;
  let minPath = '';

  const marcher = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        marcher(p);
      } else if (e.name === 'index.html') {
        const html = readFileSync(p, 'utf8');
        if (html.includes('name="robots" content="noindex')) {
          noindex++;
          continue;
        }
        const m = html.match(/<main class="prerendu">([\s\S]*?)<\/main>/);
        const txt = (m?.[1] ?? '')
          .replace(/<nav[\s\S]*?<\/nav>/g, '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        indexables++;
        if (txt.length < 200) sous200++;
        if (txt.length < minLen) {
          minLen = txt.length;
          minPath = p.slice(DIST.length);
        }
      }
    }
  };
  marcher(dossier);
  const minTxt = minLen === Infinity ? '-' : `${minLen}c (${minPath})`;
  console.log(
    `  ${nom.padEnd(10)} indexables=${String(indexables).padStart(4)}  noindex=${String(noindex).padStart(3)}  <200c=${String(sous200).padStart(3)}  min=${minTxt}`
  );
}

//ms comment : Audits all internal links in dist/ HTML files to detect broken paths and retired /emplois/ links
function auditerLiensInternes(): { casses: string[]; emplois: string[] } {
  const casses = new Set<string>();
  const emplois = new Set<string>();
  const existants = new Set<string>();

  const collecter = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) collecter(p);
      else {
        const rel = p.slice(DIST.length);
        if (rel.endsWith('/index.html')) existants.add(rel.slice(0, -'index.html'.length));
        else if (rel === '/index.html') existants.add('/');
        else existants.add(rel);
      }
    }
  };
  collecter(DIST);

  const verifier = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) verifier(p);
      else if (e.name === 'index.html') {
        const html = readFileSync(p, 'utf8');
        const m = html.match(/<main class="prerendu">([\s\S]*?)<\/main>/);
        if (!m) continue;
        const src = p.slice(DIST.length).replace(/index\.html$/, '');
        for (const lien of m[1]!.matchAll(/href="(\/[^"#?]*)"/g)) {
          const cible = lien[1]!;
          if (cible.startsWith('/emplois/')) emplois.add(`${src} -> ${cible}`);
          if (cible === '/panier/' || cible === '/en/panier/') continue;
          const avecSlash = cible.endsWith('/') || /\.[a-z0-9]+$/i.test(cible) ? cible : `${cible}/`;
          if (existants.has(avecSlash)) continue;
          const cibleDisque = join(DIST, cible);
          const existe =
            existsSync(cibleDisque) &&
            (statSync(cibleDisque).isFile() || existsSync(join(cibleDisque, 'index.html')));
          if (!existe) casses.add(`${src} -> ${cible}`);
        }
      }
    }
  };
  verifier(DIST);
  return { casses: [...casses].sort(), emplois: [...emplois].sort() };
}

console.log('=== 1. Texte propre (hors nav) des pages indexables dans dist/ ===');
for (const [dossier, nom] of [
  ['styles', 'styles'],
  ['clubs', 'clubs'],
  ['festivals', 'festivals'],
  ['news/marques', 'machines'],
  ['studio', 'studio'],
  ['soirees', 'soirees'],
  ['labels', 'labels'],
] as const) {
  auditerSection(join(DIST, dossier), nom);
}

console.log('\n=== 2. Labels minces : regle dans scripts/lib/labels-minces.ts, comptes ci-dessus (noindex) ===');
auditerSection(join(DIST, 'en/labels'), 'labels en');

console.log('\n=== 3. Liens internes casses et liens /emplois/ dans dist/ ===');
const { casses, emplois } = auditerLiensInternes();
console.log(`  Liens internes casses              : ${casses.length}`);
for (const l of casses.slice(0, 20)) console.log(`    - ${l}`);
console.log(`  Liens vers /emplois/               : ${emplois.length}`);
for (const l of emplois.slice(0, 20)) console.log(`    - ${l}`);
