/* CONTROLE SEO DE LANGUE ET DE PARITE HTML PRE-RENDU / REACT (ADR-153).
 *
 * Ouvre dix paires FR/EN de pages dans un vrai Chrome regle en en-US avec
 * stockage vide (comme Googlebot). Verifie que chaque adresse francaise
 * reste en francais (lang, titre, description, canonique, hreflang, og:*, h1)
 * et propose un lien direct vers la jumelle anglaise, que chaque adresse /en/
 * reste en anglais, et que la navigation interne anglaise garde /en/.
 *
 * Usage : npm run check:langue-seo   (apres npm run build) */

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { portLibre } from './lib/port-libre.ts';

//ms comment : Folder of the built site
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
//ms comment : Port of the local static server
const PORT = await portLibre();
//ms comment : Origin of the built site
const ORIGINE_LOCALE = `http://127.0.0.1:${PORT}`;
//ms comment : Public production origin
const ORIGINE_PROD = 'https://sonaa.ca';

//ms comment : MIME types for the static server
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
};

//ms comment : One FR/EN page pair to audit
interface PaireSeo {
  //ms comment : Human label of the page type
  readonly nom: string;
  //ms comment : French path
  readonly fr: string;
  //ms comment : English twin path
  readonly en: string;
  //ms comment : True when FR and EN h1 must differ
  readonly h1Traduit: boolean;
}

//ms comment : Picks the events page pair present in dist
const PAIRES_SOIREES: { fr: string; en: string } = existsSync(join(DIST, 'soirees', 'montreal-ca', 'index.html'))
  ? { fr: '/soirees/montreal-ca/', en: '/en/soirees/montreal-ca/' }
  : { fr: '/soirees/', en: '/en/soirees/' };

//ms comment : Optional 11th pair covering city + event-family pages when present in dist
const PAIRES_SOIREES_FAMILLE: readonly PaireSeo[] = existsSync(join(DIST, 'soirees', 'montreal-ca', 'techno', 'index.html'))
  ? [{ nom: 'soirees-famille', fr: '/soirees/montreal-ca/techno/', en: '/en/soirees/montreal-ca/techno/', h1Traduit: true }]
  : [];

//ms comment : FR/EN pairs covering every content type on the site
const PAIRES: readonly PaireSeo[] = [
  { nom: 'style', fr: '/styles/techno/dub-techno/', en: '/en/styles/techno/dub-techno/', h1Traduit: false },
  { nom: 'famille', fr: '/styles/techno/', en: '/en/styles/techno/', h1Traduit: false },
  { nom: 'label', fr: '/labels/warp-records/', en: '/en/labels/warp-records/', h1Traduit: false },
  { nom: 'festival', fr: '/festivals/ade-amsterdam-pays-bas/', en: '/en/festivals/ade-amsterdam-pays-bas/', h1Traduit: false },
  { nom: 'club', fr: '/clubs/berlin-de/berghain-berlin/', en: '/en/clubs/berlin-de/berghain-berlin/', h1Traduit: false },
  { nom: 'ville', fr: '/clubs/berlin-de/', en: '/en/clubs/berlin-de/', h1Traduit: true },
  { nom: 'soirees', fr: PAIRES_SOIREES.fr, en: PAIRES_SOIREES.en, h1Traduit: true },
  ...PAIRES_SOIREES_FAMILLE,
  { nom: 'machine', fr: '/news/marques/elektron/analog-rytm/', en: '/en/news/marques/elektron/analog-rytm/', h1Traduit: false },
  { nom: 'plugin', fr: '/studio/plugin/bass/', en: '/en/studio/plugin/bass/', h1Traduit: false },
  { nom: 'guide', fr: '/studio/daw-gratuit-mac-windows/', en: '/en/studio/free-daw-mac-windows/', h1Traduit: true },
  { nom: 'styles-idx', fr: '/styles/', en: '/en/styles/', h1Traduit: true },
  { nom: 'comparatif', fr: '/studio/comparatif-daw-gratuit/', en: '/en/studio/best-free-daw-comparison/', h1Traduit: true },
  { nom: 'fest-2027', fr: '/festivals/2027/juillet/', en: '/en/festivals/2027/july/', h1Traduit: true },
];

//ms comment : Dedicated club pages verified for unique title, h1, body text and absence of full Atlas
const CLUBS_UNIQUES: readonly string[] = [
  '/clubs/toronto-ca/rhythm-toronto/',
  '/clubs/berlin-de/berghain-berlin/',
  '/clubs/berlin-de/tresor-berlin/',
];

//ms comment : Dedicated festival pages verified for unique title, h1, body text and absence of full Atlas
const FESTIVALS_UNIQUES: readonly string[] = [
  '/festivals/sonus-croatie/',
  '/festivals/ade-amsterdam-pays-bas/',
];

//ms comment : Starts a static server for dist and returns its stop function
function servir(): Promise<() => void> {
  const serveur = createServer((req, res) => {
    const brut = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/');
    let chemin = normalize(join(DIST, brut));
    if (!chemin.startsWith(DIST)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if (statSync(chemin).isDirectory()) chemin = join(chemin, 'index.html');
      const corps = readFileSync(chemin);
      res.writeHead(200, { 'content-type': TYPES[extname(chemin)] ?? 'application/octet-stream' });
      res.end(corps);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((ok) => {
    serveur.listen(PORT, '127.0.0.1', () => ok(() => serveur.close()));
  });
}

//ms comment : Metadata extracted from a pre-rendered HTML file
interface MetaAttendue {
  readonly lang: string;
  readonly title: string;
  readonly description: string;
  readonly canonical: string;
  readonly ogTitle: string;
  readonly ogUrl: string;
  readonly ogLocale: string;
  readonly altFr: string;
  readonly altEn: string;
  //ms comment : Pre-rendered H1 text stripped of HTML tags
  readonly h1: string;
}

//ms comment : Decodes basic HTML entities used by prerender.ts
const decoderEntites = (s: string): string =>
  s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&#39;/g, "'");

//ms comment : Reads expected head metadata and pre-rendered H1 from index.html
function lireMetaAttendue(chemin: string): MetaAttendue {
  const html = readFileSync(join(DIST, chemin, 'index.html'), 'utf8');
  const attr = (motif: RegExp): string => decoderEntites((html.match(motif)?.[1] ?? '').trim());
  const h1Brut = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
  return {
    lang: attr(/<html[^>]*lang="([^"]+)"/),
    title: attr(/<title>([^<]+)<\/title>/),
    description: attr(/<meta\s+name="description"\s+content="([^"]*)"/),
    canonical: attr(/<link\s+rel="canonical"\s+href="([^"]*)"/),
    ogTitle: attr(/<meta\s+property="og:title"\s+content="([^"]*)"/),
    ogUrl: attr(/<meta\s+property="og:url"\s+content="([^"]*)"/),
    ogLocale: attr(/<meta\s+property="og:locale"\s+content="([^"]*)"/),
    altFr: attr(/<link\s+rel="alternate"\s+hreflang="fr"\s+href="([^"]*)"/),
    altEn: attr(/<link\s+rel="alternate"\s+hreflang="en"\s+href="([^"]*)"/),
    h1: decoderEntites(h1Brut.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim(),
  };
}

//ms comment : Measured DOM snapshot after React has mounted
interface MesurePage {
  readonly lang: string;
  readonly pathname: string;
  readonly title: string;
  readonly description: string;
  readonly canonical: string;
  readonly ogTitle: string;
  readonly ogUrl: string;
  readonly ogLocale: string;
  readonly altFr: string;
  readonly altEn: string;
  readonly h1: string;
  readonly avisHref: string | null;
  //ms comment : Normalized text content inside the main element
  readonly mainText: string;
  //ms comment : True when the full Atlas map/grid container is mounted
  readonly aAtlasPlan: boolean;
  //ms comment : Number of inline Sonaa Studio strips rendered on the page
  readonly nbBandesStudio: number;
}

//ms comment : Launches Chrome with Playwright, falling back to bundled Chromium
async function ouvrirNavigateur() {
  try {
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

//ms comment : Audits a single page after React hydration
async function mesurerPage(
  navigateur: Awaited<ReturnType<typeof ouvrirNavigateur>>,
  chemin: string,
  locale: string,
  attendBande = false
): Promise<MesurePage> {
  const contexte = await navigateur.newContext({ locale, viewport: { width: 1280, height: 800 } });
  const page = await contexte.newPage();
  try {
    await page.goto(`${ORIGINE_LOCALE}${chemin}`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(
      'document.querySelector("main.prerendu") === null && document.querySelector("h1") !== null && document.querySelector("h1").textContent.trim().length > 0',
      { timeout: 25000 }
    );
    // The calendar moves its strip once its nights are loaded: wait until it has stood still for 1.5 s, the count is still judged below
    if (attendBande) {
      await page
        .waitForFunction(
          `(() => {
            const pret = document.querySelectorAll('.bande-studio').length === 1 && document.querySelector('.cal-attente') === null;
            if (!pret) { window.__bandeDepuis = undefined; return false; }
            window.__bandeDepuis ??= performance.now();
            return performance.now() - window.__bandeDepuis > 1500;
          })()`,
          undefined,
          { timeout: 20000, polling: 100 }
        )
        .catch(() => null);
    }
    await page.waitForTimeout(300);
    return (await page.evaluate(`(() => {
      const m = (sel, attr = 'content') => document.head.querySelector(sel)?.getAttribute(attr) ?? '';
      const avis = document.querySelector('.avis-langue a[href]');
      const visible = avis && getComputedStyle(avis).display !== 'none' && avis.getBoundingClientRect().height > 0;
      return {
        lang: document.documentElement.lang,
        pathname: location.pathname,
        title: document.title,
        description: m('meta[name="description"]'),
        canonical: m('link[rel="canonical"]', 'href'),
        ogTitle: m('meta[property="og:title"]'),
        ogUrl: m('meta[property="og:url"]'),
        ogLocale: m('meta[property="og:locale"]'),
        altFr: m('link[rel="alternate"][hreflang="fr"]', 'href'),
        altEn: m('link[rel="alternate"][hreflang="en"]', 'href'),
        h1: (document.querySelector('h1')?.textContent ?? '').replace(/\\s+/g, ' ').trim(),
        avisHref: visible ? avis.getAttribute('href') : null,
        mainText: (document.querySelector('main')?.textContent ?? '').replace(/\\s+/g, ' ').trim(),
        aAtlasPlan: document.querySelector('.lx-plan') !== null,
        nbBandesStudio: document.querySelectorAll('.bande-studio').length,
      };
    })()`)) as MesurePage;
  } finally {
    await contexte.close();
  }
}

const arreter = await servir();
const navigateur = await ouvrirNavigateur();
const erreurs: string[] = [];

try {
  // 1. Audit all 10 FR/EN pairs with an English browser and empty storage
  for (const paire of PAIRES) {
    const attendueFr = lireMetaAttendue(paire.fr);
    const attendueEn = lireMetaAttendue(paire.en);
    //ms comment : Whether this kind of page carries the Sonaa Studio strip
    const avecBande = paire.nom !== 'plugin' && paire.nom !== 'guide' && paire.nom !== 'comparatif';
    const fr = await mesurerPage(navigateur, paire.fr, 'en-US', avecBande);
    const en = await mesurerPage(navigateur, paire.en, 'en-US', avecBande);

    for (const [label, attendu, vu, jumelle] of [
      [`${paire.nom} (fr)`, attendueFr, fr, paire.en],
      [`${paire.nom} (en)`, attendueEn, en, null],
    ] as const) {
      if (vu.lang !== attendu.lang) erreurs.push(`${label} : lang=${vu.lang}, attendu=${attendu.lang}`);
      if (vu.pathname !== attendu.canonical.replace(ORIGINE_PROD, '')) erreurs.push(`${label} : redirect vers ${vu.pathname}`);
      if (vu.title !== attendu.title) erreurs.push(`${label} : title="${vu.title}", attendu="${attendu.title}"`);
      if (vu.description !== attendu.description) erreurs.push(`${label} : description differente du pre-rendu`);
      if (vu.canonical !== attendu.canonical) erreurs.push(`${label} : canonical=${vu.canonical}, attendu=${attendu.canonical}`);
      if (vu.ogTitle !== attendu.ogTitle) erreurs.push(`${label} : og:title different du pre-rendu`);
      if (vu.ogUrl !== attendu.ogUrl) erreurs.push(`${label} : og:url=${vu.ogUrl}, attendu=${attendu.ogUrl}`);
      if (vu.ogLocale !== attendu.ogLocale) erreurs.push(`${label} : og:locale=${vu.ogLocale}, attendu=${attendu.ogLocale}`);
      if (vu.altFr !== attendu.altFr) erreurs.push(`${label} : hreflang fr=${vu.altFr}, attendu=${attendu.altFr}`);
      if (vu.altEn !== attendu.altEn) erreurs.push(`${label} : hreflang en=${vu.altEn}, attendu=${attendu.altEn}`);
      if (!vu.h1) erreurs.push(`${label} : h1 vide apres rendu`);
      else if (attendu.h1 && vu.h1.toLowerCase() !== attendu.h1.toLowerCase()) {
        erreurs.push(`${label} : h1="${vu.h1}", attendu="${attendu.h1}"`);
      }
      if (jumelle && vu.avisHref !== jumelle) erreurs.push(`${label} : avis langue=${vu.avisHref}, attendu=${jumelle}`);
      if (avecBande && vu.nbBandesStudio !== 1) {
        erreurs.push(`${label} : ${vu.nbBandesStudio} bande(s) .bande-studio, attendu=1`);
      }
    }
    if (paire.h1Traduit && fr.h1 === en.h1) {
      erreurs.push(`${paire.nom} : h1 identique en FR et EN ("${fr.h1}")`);
    }
    console.log(`  ${paire.nom.padEnd(10)} fr=${fr.lang} ("${fr.h1.slice(0, 32)}") | en=${en.lang} ("${en.h1.slice(0, 32)}")`);
  }

  // 2. French browser on an English URL keeps English and links back to French
  const enDepuisFr = await mesurerPage(navigateur, '/studio/plugin/bass/'.replace(/^/, '/en'), 'fr-FR');
  if (enDepuisFr.lang !== 'en') erreurs.push(`plugin en (fr-FR) : lang=${enDepuisFr.lang}, attendu=en`);
  if (enDepuisFr.avisHref !== '/studio/plugin/bass/') erreurs.push(`plugin en (fr-FR) : avis langue=${enDepuisFr.avisHref}, attendu=/studio/plugin/bass/`);

  // 3. Bare root follows browser language when storage is empty
  for (const [loc, attendu] of [
    ['en-US', 'en'],
    ['fr-FR', 'fr'],
  ] as const) {
    const ctx = await navigateur.newContext({ locale: loc });
    const page = await ctx.newPage();
    await page.goto(`${ORIGINE_LOCALE}/`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('document.querySelector("main.prerendu") === null', { timeout: 25000 });
    const lang = (await page.evaluate('document.documentElement.lang')) as string;
    if (lang !== attendu) erreurs.push(`racine / (${loc}) : lang=${lang}, attendu=${attendu}`);
    await ctx.close();
  }

  // 4. English in-app navigation stays on /en/ URLs across reload
  {
    const ctx = await navigateur.newContext({ locale: 'en-US' });
    const page = await ctx.newPage();
    await page.goto(`${ORIGINE_LOCALE}/en/studio/`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('document.querySelector("main.prerendu") === null', { timeout: 25000 });
    await page.evaluate('location.hash = "#/studio/plugin/bass"');
    await page.waitForFunction('location.pathname === "/en/studio/plugin/bass/"', { timeout: 10000 });
    await page.evaluate('location.hash = "#/studio/guide/daw-gratuit"');
    await page.waitForFunction('location.pathname === "/en/studio/free-daw-mac-windows/"', { timeout: 10000 });
    await page.reload({ waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('document.querySelector("main.prerendu") === null', { timeout: 25000 });
    const apres = (await page.evaluate('({ lang: document.documentElement.lang, path: location.pathname })')) as { lang: string; path: string };
    if (apres.lang !== 'en' || apres.path !== '/en/studio/free-daw-mac-windows/') {
      erreurs.push(`navigation en : apres rechargement lang=${apres.lang} path=${apres.path}`);
    }
    await ctx.close();
  }

  // 5. Verify dedicated venue and festival pages are distinct and never mount the full Atlas
  for (const [groupe, chemins] of [
    ['clubs', CLUBS_UNIQUES],
    ['festivals', FESTIVALS_UNIQUES],
  ] as const) {
    const mesures: { chemin: string; vu: MesurePage; attendu: MetaAttendue }[] = [];
    for (const c of chemins) {
      if (!existsSync(join(DIST, c, 'index.html'))) {
        erreurs.push(`${groupe} : ${c} absent de dist/`);
        continue;
      }
      const attendu = lireMetaAttendue(c);
      const vu = await mesurerPage(navigateur, c, 'en-US');
      mesures.push({ chemin: c, vu, attendu });
      if (vu.aAtlasPlan) erreurs.push(`${groupe} ${c} : .lx-plan present (l'atlas complet ne doit pas etre rendu)`);
      if (vu.h1.toLowerCase() !== attendu.h1.toLowerCase()) {
        erreurs.push(`${groupe} ${c} : h1="${vu.h1}", attendu="${attendu.h1}"`);
      }
      if (!vu.mainText.toLowerCase().includes(attendu.h1.toLowerCase())) {
        erreurs.push(`${groupe} ${c} : le texte principal ne contient pas le nom "${attendu.h1}"`);
      }
      // Check that the rendered body carries content beyond the heading (snippet from description)
      const descPropre = attendu.description.replace(/^.*?\.\s*/, '').trim();
      const extrait = (descPropre.length >= 24 ? descPropre : attendu.description).slice(0, 28).toLowerCase();
      if (extrait.length >= 12 && !vu.mainText.toLowerCase().includes(extrait)) {
        erreurs.push(`${groupe} ${c} : le texte principal ne contient pas "${extrait}"`);
      }
    }
    const titresUniques = new Set(mesures.map((m) => m.vu.title));
    const h1Uniques = new Set(mesures.map((m) => m.vu.h1));
    const textesUniques = new Set(mesures.map((m) => m.vu.mainText));
    if (titresUniques.size !== mesures.length) erreurs.push(`${groupe} : titres en double (${titresUniques.size}/${mesures.length})`);
    if (h1Uniques.size !== mesures.length) erreurs.push(`${groupe} : h1 en double (${h1Uniques.size}/${mesures.length})`);
    if (textesUniques.size !== mesures.length) erreurs.push(`${groupe} : textes principaux identiques (${textesUniques.size}/${mesures.length})`);
    console.log(`  ${groupe.padEnd(10)} ${mesures.length} fiches distinctes sans .lx-plan`);
  }

  // 6. Mobile iPhone check: calendar shows one strip with the email-link button that opens the existing dialog
  {
    const ctx = await navigateur.newContext({
      locale: 'fr-CA',
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1',
    });
    const page = await ctx.newPage();
    await page.goto(`${ORIGINE_LOCALE}${PAIRES_SOIREES.fr}`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction('document.querySelector("main.prerendu") === null && document.querySelector(".bande-studio") !== null', { timeout: 25000 });
    const btn = page.locator('.bande-studio button.bs-action');
    const texteBtn = ((await btn.textContent()) ?? '').trim();
    if (texteBtn !== 'Reçois le lien sur ton ordinateur') {
      erreurs.push(`mobile bande-studio : bouton="${texteBtn}", attendu="Reçois le lien sur ton ordinateur"`);
    }
    await btn.click();
    await page.waitForSelector('dialog.prv[open]', { timeout: 10000 });
    console.log('  mobile     bande-studio -> bouton iPhone ouvre FenetrePrevenir');
    await ctx.close();
  }

  // 7. Mission 5 structural checks: 257-genre table on /styles/ and readable <pre> drum pattern on Drum and Bass
  for (const chemin of ['/styles/', '/en/styles/']) {
    const html = readFileSync(join(DIST, chemin, 'index.html'), 'utf8');
    if (!html.includes('<table>') || !html.includes('<tr><td>')) {
      erreurs.push(`${chemin} : tableau HTML des genres absent du pre-rendu`);
    }
  }
  for (const chemin of ['/en/styles/breaks/drum-and-bass/', '/en/styles/techno/', '/en/styles/house/']) {
    const html = readFileSync(join(DIST, chemin, 'index.html'), 'utf8');
    if (!html.includes('<pre>')) {
      erreurs.push(`${chemin} : motif rythmique texte (<pre>) absent du pre-rendu`);
    }
  }
  console.log('  mission 5  tableau /styles/ et motifs texte (<pre>) presents');

  // 8. Mission 7: one-sentence city event summary in pre-rendered HTML and rendered React DOM
  if (existsSync(join(DIST, 'soirees', 'montreal-ca', 'index.html'))) {
    for (const [chemin, mot] of [
      ['/soirees/montreal-ca/', 'relevé le'],
      ['/en/soirees/montreal-ca/', 'updated'],
    ] as const) {
      const html = readFileSync(join(DIST, chemin, 'index.html'), 'utf8');
      const m = html.match(/data-resume-ville="1">([^<]+)</);
      if (!m || !/\d/.test(m[1] ?? '') || !(m[1] ?? '').includes(mot)) {
        erreurs.push(`${chemin} : resume ville absent ou incomplet dans le pre-rendu`);
      }
      const ctx = await navigateur.newContext({ locale: 'en-US', viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage();
      await page.goto(`${ORIGINE_LOCALE}${chemin}`, { waitUntil: 'load', timeout: 30000 });
      await page
        .waitForFunction(
          'document.querySelector("main.prerendu") === null && document.querySelector("[data-resume-ville=\\"1\\"]") !== null',
          { timeout: 25000 }
        )
        .catch(() => null);
      const texteResume = ((await page.evaluate('document.querySelector("[data-resume-ville=\\"1\\"]")?.textContent ?? ""')) as string).trim();
      if (!texteResume || !/\d/.test(texteResume) || !texteResume.includes(mot)) {
        erreurs.push(`${chemin} : resume ville absent ou incomplet apres React ("${texteResume}")`);
      }
      await ctx.close();
    }
    console.log('  mission 7  resume ville en une phrase verifie (FR et EN)');
  }

  // 9. Mission 7: ChatGPT hash URLs always open the right page cleanly
  const casAncres: readonly { url: string; sel: string; langAttendue?: string; h1Contient?: string; cheminAttendu?: string }[] = [
    { url: '/#/calendrier', sel: 'main.cal' },
    { url: '/?utm_source=chatgpt.com#/calendrier?city=montreal-ca', sel: 'main.cal', h1Contient: 'Montréal' },
    { url: '/#/clubs', sel: 'main.lx-main', cheminAttendu: '/clubs/' },
    { url: '/?utm_source=chatgpt.com#/clubs?city=berlin-de', sel: 'main.lx-main', cheminAttendu: '/clubs/berlin-de/', h1Contient: 'Berlin' },
    { url: '/en/#/calendrier', sel: 'main.cal', langAttendue: 'en' },
    { url: '/en/#/clubs', sel: 'main.lx-main', langAttendue: 'en', cheminAttendu: '/en/clubs/' },
  ];
  for (const cas of casAncres) {
    const ctx = await navigateur.newContext({ locale: 'en-US', viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(`${ORIGINE_LOCALE}${cas.url}`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForFunction(
      `document.querySelector("main.prerendu") === null && document.querySelector(${JSON.stringify(cas.sel)}) !== null && document.querySelector("h1") !== null && document.querySelector("h1").textContent.trim().length > 0`,
      { timeout: 25000 }
    );
    const vu = (await page.evaluate(
      '({ lang: document.documentElement.lang, path: location.pathname, h1: (document.querySelector("h1")?.textContent ?? "").trim() })'
    )) as { lang: string; path: string; h1: string };
    if (cas.langAttendue && vu.lang !== cas.langAttendue) {
      erreurs.push(`ancre ${cas.url} : lang=${vu.lang}, attendu=${cas.langAttendue}`);
    }
    if (cas.cheminAttendu && vu.path !== cas.cheminAttendu) {
      erreurs.push(`ancre ${cas.url} : path=${vu.path}, attendu=${cas.cheminAttendu}`);
    }
    if (cas.h1Contient && !vu.h1.toLowerCase().includes(cas.h1Contient.toLowerCase())) {
      erreurs.push(`ancre ${cas.url} : h1="${vu.h1}" ne contient pas "${cas.h1Contient}"`);
    }
    await ctx.close();
  }
  console.log('  mission 7  ancres ChatGPT (#/calendrier, #/clubs, ?utm_source=) verifiees');
} finally {
  await navigateur.close();
  arreter();
}

if (erreurs.length > 0) {
  console.error(`\nECHEC check:langue-seo (${erreurs.length} erreur(s)) :`);
  for (const e of erreurs) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`\nLangue SEO : ${PAIRES.length} paires FR/EN, fiches clubs/festivals dediees, bandes Studio, avis de langue, racine et navigation /en/ conformes.`);
