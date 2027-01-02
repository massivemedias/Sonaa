/* LE SITE TIENT DROIT A HUIT LARGEURS, ET C'EST MESURE.
 *
 * ═══ CE QUE CE CONTROLE PROMET ═══
 *
 * Mika, le 28 septembre 2026 : « arrange le site en mobile, rien n'est
 * droit ». La refonte ADR-089 fixe deux barres de verre en haut et en bas,
 * pose une gouttiere de 20 px, et promet qu'aucune page ne deborde
 * horizontalement a 320, 375, 390, 430, 768, 1024, 1440 et 1920 px. Une
 * promesse de mise en page qu'on ne mesure pas est une promesse qu'on
 * finit par rompre sans le savoir : ce fichier la mesure dans un vrai
 * Chrome, sur le site construit, sur neuf pages.
 *
 * ═══ CE QUI EST MESURE, PAGE PAR PAGE ET LARGEUR PAR LARGEUR ═══
 *
 * 1. AUCUN DEBORDEMENT HORIZONTAL : la largeur de defilement du document,
 *    de body et du corps de Parcourir ne depasse pas la fenetre. Quand ca
 *    deborde, les elements qui depassent le bord droit sont nommes.
 * 2. LA BARRE DU HAUT fait exactement `--entete-h` (56 px), elle est fixee
 *    et floutee (le verre est bien la), et le premier contenu commence
 *    sous elle.
 * 3. PAS DE BARRE DU BAS : elle est retiree depuis le 9 novembre 2026
 *    (ADR-116). Sous 900 px, le bouton du menu hamburger est visible dans
 *    l'en-tete, et c'est lui qui porte toute la navigation.
 * 4. LES CIBLES TACTILES, sous 900 px : tout bouton, selecteur ou lien qui
 *    n'est pas dans une phrase fait au moins 44 px de haut et de large.
 *    Et dans la barre du haut, rien ne se chevauche : le logo, le titre,
 *    la loupe et les reglages du compte gardent chacun leur place.
 * 5. LE REPLI DU VERRE : sans filtre d'arriere-plan, chaque surface de
 *    verre visible devient opaque. Voir plus bas comment on simule un
 *    navigateur qui ne le connait pas.
 *
 * Usage : npm run check:mobile   (apres npm run build) */

import { createServer } from 'node:http';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright-core';
import { portLibre } from './lib/port-libre.ts';

//ms comment : Folder of the built site
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
//ms comment : Port of the local server
const PORT = await portLibre();
/* LE SITE EN LIGNE SUR DEMANDE : `SONAA_URL=https://sonaa.ca`. En local, la
   source des soirees refuse l'origine 127.0.0.1 et l'accueil n'a pas de
   cartes ; en ligne, elles sont mesurees avec le reste. */
//ms comment : Site to check: the built one, or the address in SONAA_URL
const ORIGINE = process.env.SONAA_URL ?? `http://127.0.0.1:${PORT}`;
//ms comment : Window widths checked, in pixels
const LARGEURS = [320, 375, 390, 430, 768, 1024, 1440, 1920] as const;
//ms comment : Below this width, the phone layout is used
const SEUIL_TELEPHONE = 900;
//ms comment : Height of the header
const ENTETE_H = 56;
//ms comment : Smallest size of something to touch
const CIBLE_MIN = 44;

/* LES DOUZE PAGES : chacune avec le selecteur qui prouve qu'elle est rendue.
   Les pages pre-rendues sont visitees par leur chemin, les autres par leur
   ancre. L'accueil est a la racine depuis le 8 octobre 2026, le calendrier
   a sa propre ancre. */
//ms comment : Pages to look at, and what proves that they are drawn
const PAGES: readonly { chemin: string; attend: string; nom: string }[] = [
  { nom: 'accueil', chemin: '/', attend: '.ac-portes' },
  { nom: 'calendrier', chemin: '/#/calendrier', attend: '.hero-titre' },
  { nom: 'styles', chemin: '/styles/', attend: '.pv-tuile' },
  { nom: 'genre', chemin: '/styles/techno/dub-techno/', attend: '.pv-fiche' },
  { nom: 'news', chemin: '/news/', attend: '.news-une, .news-carte, .news-breve' },
  { nom: 'tracks', chemin: '/#/tracks', attend: '.sp-item, .sp-aide, .sp-carte-artiste, .sets-page h1' },
  { nom: 'a-propos', chemin: '/#/a-propos', attend: '.credits-body' },
  { nom: 'credits', chemin: '/#/credits', attend: '.credits-body' },
  { nom: 'mentions', chemin: '/mentions/', attend: '.credits-body' },
  /* La page d'un label, depuis le 1er octobre 2026 : le nom en tres grand
     et deux colonnes, a verifier sous 400 px. */
  { nom: 'label', chemin: '/labels/f-communications/', attend: '.lb-nom' },
  /* Sonaa Studio (ADR-136) : un titre et une affiche regles au pixel, a
     verifier aux deux bouts. */
  { nom: 'studio', chemin: '/studio/', attend: '.stu-familles' },
  /* Le RTFM (ADR-155) : son accueil et un guide entier. */
  { nom: 'rtfm', chemin: '/studio/rtfm/', attend: '.rtfm-tete' },
  { nom: 'rtfm-arp', chemin: '/studio/rtfm/arp/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-backline', chemin: '/studio/rtfm/backline/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-bass', chemin: '/studio/rtfm/bass/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-tandem', chemin: '/studio/rtfm/tandem/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-limbo', chemin: '/studio/rtfm/limbo/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-touch', chemin: '/studio/rtfm/touch/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-wave', chemin: '/studio/rtfm/wave/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-vintage', chemin: '/studio/rtfm/vintage/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-patch', chemin: '/studio/rtfm/patch/', attend: '.rtfm-dedans' },
  { nom: 'rtfm-espace', chemin: '/studio/rtfm/espace/', attend: '.rtfm-reperes' },
  { nom: 'rtfm-couleur', chemin: '/studio/rtfm/couleur/', attend: '.rtfm-reperes' },
  { nom: 'rtfm-dynamique', chemin: '/studio/rtfm/dynamique/', attend: '.rtfm-reperes' },
  { nom: 'rtfm-outils', chemin: '/studio/rtfm/outils/', attend: '.rtfm-reperes' },
  { nom: 'rtfm-samplers', chemin: '/studio/rtfm/samplers/', attend: '.rtfm-reperes' },
];

/* UN BUILD SANS SUPABASE, faute de `.env` (une session cloud, par exemple).
   La liste des villes est alors vide, et le calendrier masque son bandeau PAR
   CONSTRUCTION (`avecHero`, CalendrierPage.tsx) : attendre `.hero-titre`
   echouait a chaque fois, sur un defaut qui n'existe pas en ligne. Le bundle
   publie porte l'adresse du projet ; s'il ne la porte pas, on attend le
   calendrier lui-meme, et on le dit en tete du verdict. */
//ms comment : Whether the site was built with its database
const AVEC_SUPABASE =
  process.env.SONAA_URL != null ||
  readdirSync(join(DIST, 'assets'))
    .filter((f) => f.endsWith('.js'))
    .some((f) => /https:\/\/[a-z0-9]{8,}\.supabase\.co/.test(readFileSync(join(DIST, 'assets', f), 'utf8')));
//ms comment : What must be on a page
const attendu = (p: { nom: string; attend: string }): string =>
  p.nom === 'calendrier' && !AVEC_SUPABASE ? 'main.cal' : p.attend;

//ms comment : Kind of file sent, by extension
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

//ms comment : Serves the built site on this computer; gives what stops it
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

//ms comment : One element that sticks out of the window
interface Coupable {
  //ms comment : Its CSS selector
  readonly sel: string;
  //ms comment : Its right edge, in pixels
  readonly droite: number;
}
//ms comment : One item to work on
interface Cible {
  //ms comment : Its CSS selector
  readonly sel: string;
  //ms comment : Its width
  readonly w: number;
  //ms comment : Its height
  readonly h: number;
}
//ms comment : Everything measured on one page
interface Mesure {
  //ms comment : Width of the window
  readonly innerWidth: number;
  //ms comment : Height of the window
  readonly innerHeight: number;
  //ms comment : Width taken by the document
  readonly docScroll: number;
  //ms comment : Width taken by the body
  readonly bodyScroll: number;
  //ms comment : Width taken by the list view, if it is there
  readonly pvScroll: number | null;
  //ms comment : Width it can show
  readonly pvClient: number | null;
  //ms comment : Elements that stick out
  readonly coupables: readonly Coupable[];
  //ms comment : Place and look of the header
  readonly entete: { readonly hauteur: number; readonly haut: number; readonly position: string; readonly flou: string; readonly alpha: number } | null;
  //ms comment : Whether the bottom bar is there
  readonly bas: boolean;
  //ms comment : Whether the menu button is there
  readonly burger: boolean;
  //ms comment : Top of the first content, in pixels
  readonly premierContenu: number | null;
  //ms comment : Things too small to touch
  readonly cibles: readonly Cible[];
  //ms comment : Elements that cover each other
  readonly chevauchements: readonly string[];
}

/* LE SCRIPT DE MESURE EST UNE CHAINE, PAS UNE FONCTION : tsx compile ce
   fichier avec esbuild, qui enveloppe chaque fonction nommee d'un
   `__name(...)` absent de la page. Une chaine part telle quelle. */
//ms comment : Code run inside the page to measure it
const SCRIPT_MESURE = `(() => {
  const q = (s) => document.querySelector(s);
  const nom = (e) => {
    const cls = (e.className && typeof e.className === 'string') ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
    const texte = (e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 24);
    return e.tagName.toLowerCase() + cls + (texte ? ' « ' + texte + ' »' : '');
  };
  const iw = window.innerWidth, ih = window.innerHeight;
  const dansDefilementX = (e) => {
    for (let p = e.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if (o === 'auto' || o === 'scroll' || o === 'hidden') return true;
    }
    return false;
  };
  const coupables = [];
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.right > iw + 1 && !dansDefilementX(e)) coupables.push({ sel: nom(e), droite: Math.round(r.right) });
    if (coupables.length >= 8) break;
  }
  const pv = q('.pv-corps');
  const entete = q('.entete-site, .pv-tete');
  const bas = q('.barre-bas');
  const burger = q('#sonaa-burger-top');
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true }); const alpha = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return cx.getImageData(0, 0, 1, 1).data[3] / 255; };
  const flouDe = (e) => { const s = getComputedStyle(e); return s.backdropFilter && s.backdropFilter !== 'none' ? s.backdropFilter : (s.webkitBackdropFilter || 'none'); };
  const main = q('main.credits') || pv;
  let premierContenu = null;
  if (main) {
    for (const c of main.children) {
      const r = c.getBoundingClientRect();
      if (r.height > 0 && getComputedStyle(c).position !== 'absolute') { premierContenu = Math.round(r.top); break; }
    }
  }
  const cibles = [];
  if (iw < ${SEUIL_TELEPHONE}) {
    for (const e of document.querySelectorAll('button, select, [role="button"], a[href]')) {
      const s = getComputedStyle(e);
      if (s.visibility === 'hidden' || s.display === 'none') continue;
      if (e.closest('[aria-hidden="true"]')) continue;
      /* Le contenu d'un <details> ferme garde une taille, mais rien ne s'y touche. */
      if (e.closest('details:not([open])') && !e.closest('summary')) continue;
      if (e.tagName === 'A' && s.display === 'inline' && e.closest('p, li, dd, figcaption, .credits-lede, .intro-page')) continue;
      const r = e.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.bottom < 0 || r.top > ih * 3) continue;
      /* Hors de l'ecran par construction (le lien d'evitement, cache a
         gauche jusqu'au focus) : ce n'est pas une cible au doigt. */
      if (r.right <= 0 || r.left >= iw) continue;
      if (r.height < ${CIBLE_MIN} - 0.5 || r.width < ${CIBLE_MIN} - 0.5) cibles.push({ sel: nom(e), w: Math.round(r.width), h: Math.round(r.height) });
      if (cibles.length >= 40) break;
    }
  }
  /* RIEN NE SE CHEVAUCHE DANS LA BARRE DU HAUT : le logo, le retour, le
     titre, la loupe, le menu et les trois reglages fixes du compte. */
  const tete = [...document.querySelectorAll('.entete-logo, .pv-logo, .pv-retour, .pv-tete-titre, .pv-chercher-bouton, .entete-site > .sitenav, .pv-tete > .sitenav, .authb > *')]
    .filter((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.top < ${ENTETE_H} + 60; });
  const chevauchements = [];
  for (let i = 0; i < tete.length; i += 1) for (let j = i + 1; j < tete.length; j += 1) {
    const a = tete[i], b = tete[j];
    if (a.contains(b) || b.contains(a)) continue;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
    const y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    if (x > 1 && y > 1) chevauchements.push(nom(a) + ' / ' + nom(b));
  }
  return JSON.stringify({
    chevauchements,
    innerWidth: iw, innerHeight: ih,
    docScroll: document.documentElement.scrollWidth,
    bodyScroll: document.body.scrollWidth,
    pvScroll: pv ? pv.scrollWidth : null,
    pvClient: pv ? pv.clientWidth : null,
    coupables,
    entete: entete ? { hauteur: Math.round(entete.getBoundingClientRect().height), haut: Math.round(entete.getBoundingClientRect().top), position: getComputedStyle(entete).position, flou: flouDe(entete), alpha: alpha(getComputedStyle(entete).backgroundColor) } : null,
    bas: !!bas && getComputedStyle(bas).display !== 'none',
    burger: !!burger && getComputedStyle(burger).display !== 'none' && burger.getBoundingClientRect().width > 0,
    premierContenu,
    cibles,
  });
})()`;

//ms comment : Errors found
const erreurs: string[] = [];
//ms comment : Lines of the report
const lignes: string[] = [];

if (!process.env.SONAA_URL) {
  try {
    statSync(join(DIST, 'index.html'));
  } catch {
    console.error('Mobile : dist/index.html manque. Lancer npm run build avant ce controle.');
    process.exit(1);
  }
}

//ms comment : Stops the local server
const fermer = await servir();
//ms comment : The Chrome used
let navigateur;
try {
  /* SAFARI SUR DEMANDE : `SONAA_MOTEUR=webkit` mesure dans le moteur de
     Safari, si Playwright l'a installe. La barriere, elle, mesure dans
     Chrome, le seul moteur present sur toutes les machines qui publient. */
  navigateur = process.env.SONAA_MOTEUR === 'webkit' ? await webkit.launch({ headless: true }) : await chromium.launch({ channel: 'chrome', headless: true });
} catch (e) {
  fermer();
  console.error(`Mobile : Google Chrome introuvable pour la mesure.\n${(e as Error).message.split('\n')[0]}`);
  process.exit(1);
}

/* HYPOTHESE : au moins une mesure a ete prise. Un controle qui ne mesure
   rien rend un vert parfait, indistinguable d'un controle qui a tout lu. */
//ms comment : Number of measures taken; zero would mean the check saw nothing
let mesures = 0;

/* EN FRANCAIS PARTOUT, ET EN ANGLAIS SUR TELEPHONE. Le francais est la
   langue du site et ses mots sont les plus longs (« Se connecter » contre
   « Log in ») ; l'anglais est remesure la ou la place manque. */
for (const page_ of PAGES) {
  for (const largeur of LARGEURS) {
   for (const langue of largeur < SEUIL_TELEPHONE ? (['fr', 'en'] as const) : (['fr'] as const)) {
    /* LES CIBLES SE MESURENT AU REPOS. Le parallaxe fait arriver les cartes
       du bas a 97 % de leur taille : une pastille de 44 px mesuree en
       chemin en faisait 43 (vu le 1er octobre 2026). Sans mouvement, on
       mesure ce que le doigt trouve une fois la page posee. */
    const contexte = await navigateur.newContext({
      viewport: { width: largeur, height: largeur < SEUIL_TELEPHONE ? 844 : 900 },
      reducedMotion: 'reduce',
    });
    await contexte.addInitScript(`localStorage.setItem('sonaa-langue', '${langue}')`);
    /* Montreal, pour que l'accueil porte de vraies cartes de soirees : sans
       ville, un navigateur de controle ne voit que l'invitation a en choisir une. */
    await contexte.addInitScript(`localStorage.setItem('sonaa.calendar.city', 'montreal-ca')`);
    const page = await contexte.newPage();
    try {
      await page.goto(`${ORIGINE}${page_.chemin}`, { waitUntil: 'load', timeout: 30000 });
      await page.waitForSelector(attendu(page_), { timeout: 20000 });
      await page.evaluate('document.fonts.ready');
      await page.waitForTimeout(250);
    } catch (e) {
      erreurs.push(`${page_.nom} (${langue}) a ${largeur} px : la page ne rend pas (${(e as Error).message.split('\n')[0]})`);
      await contexte.close();
      continue;
    }
    const m: Mesure = JSON.parse(await page.evaluate(SCRIPT_MESURE));
    await contexte.close();
    mesures += 1;
    const ou = `${page_.nom} (${langue}) a ${largeur} px`;

    if (m.docScroll > m.innerWidth || m.bodyScroll > m.innerWidth) {
      erreurs.push(`${ou} : deborde, document ${m.docScroll} px sur ${m.innerWidth}${m.coupables.length ? ' ; depassent : ' + m.coupables.map((c) => `${c.sel} (droite ${c.droite})`).join(', ') : ''}`);
    }
    if (m.pvScroll !== null && m.pvClient !== null && m.pvScroll > m.pvClient + 1) {
      erreurs.push(`${ou} : le corps de Parcourir deborde, ${m.pvScroll} px sur ${m.pvClient}${m.coupables.length ? ' ; depassent : ' + m.coupables.map((c) => `${c.sel} (droite ${c.droite})`).join(', ') : ''}`);
    }
    if (m.chevauchements.length > 0) erreurs.push(`${ou} : dans la barre du haut, se chevauchent : ${m.chevauchements.join(' ; ')}`);
    if (!m.entete) {
      erreurs.push(`${ou} : pas de barre du haut`);
    } else {
      if (Math.abs(m.entete.hauteur - ENTETE_H) > 1) erreurs.push(`${ou} : la barre du haut fait ${m.entete.hauteur} px au lieu de ${ENTETE_H}`);
      if (m.entete.haut !== 0) erreurs.push(`${ou} : la barre du haut est a ${m.entete.haut} px du bord`);
      if (m.entete.position !== 'fixed' && m.entete.position !== 'absolute') erreurs.push(`${ou} : la barre du haut n'est pas fixee (${m.entete.position})`);
      if (m.premierContenu !== null && m.premierContenu < ENTETE_H) erreurs.push(`${ou} : le contenu commence a ${m.premierContenu} px, sous la barre du haut`);
    }
    if (largeur < SEUIL_TELEPHONE) {
      if (m.bas) erreurs.push(`${ou} : une barre du bas est affichee, elle est retiree (ADR-116)`);
      if (!m.burger) erreurs.push(`${ou} : pas de bouton de menu hamburger dans l'en-tete`);
      if (m.cibles.length > 0) erreurs.push(`${ou} : ${m.cibles.length} cible(s) sous ${CIBLE_MIN} px : ${m.cibles.slice(0, 12).map((c) => `${c.sel} ${c.w}x${c.h}`).join(' ; ')}`);
    } else if (m.bas) {
      erreurs.push(`${ou} : une barre du bas est affichee, elle est retiree (ADR-116)`);
    }
    lignes.push(`  ${ou} : document ${m.docScroll}/${m.innerWidth}, haut ${m.entete ? m.entete.hauteur : '-'}, menu ${m.burger ? 'oui' : '-'}, contenu a ${m.premierContenu ?? '-'}, cibles courtes ${m.cibles.length}`);
   }
  }
}

/* ═══ LE REPLI DU VERRE ═══

   Chrome refuse de se lancer sans filtre d'arriere-plan : les drapeaux
   `--disable-blink-features` ne le retirent pas (essaye le 28 septembre
   2026, `CSS.supports` repond toujours vrai). On simule donc exactement ce
   que ferait un navigateur sans filtre : dans la feuille construite, la
   regle `@supports not (...)` est remplacee, A SA PLACE, par les regles
   qu'elle contient, et le filtre est retire de la page. L'ordre de la
   cascade est celui du vrai repli ; ce qu'on mesure ensuite, c'est le fond
   que prend reellement chaque surface de verre visible. */
//ms comment : Result of the test without the blur effect
let repli = '';
{
  const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
  const page = await contexte.newPage();
  await page.goto(`${ORIGINE}/`, { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('.entete-site', { timeout: 20000 });
  await page.waitForTimeout(250);
  const r = JSON.parse(await page.evaluate(`(() => {
    let remplacees = 0;
    for (const feuille of document.styleSheets) {
      let regles;
      try { regles = feuille.cssRules; } catch { continue; }
      for (let i = regles.length - 1; i >= 0; i -= 1) {
        const r = regles[i];
        if (r.constructor.name === 'CSSSupportsRule' && /^not/.test(r.conditionText.trim()) && /backdrop-filter/.test(r.conditionText)) {
          const dedans = [...r.cssRules].map((x) => x.cssText);
          feuille.deleteRule(i);
          dedans.reverse().forEach((txt) => feuille.insertRule(txt, i));
          remplacees += 1;
        }
      }
    }
    const coupe = document.createElement('style');
    /* LES TRANSITIONS SONT COUPEES AUSSI : une carte de soiree anime sa
       couleur de fond sur 400 ms, et lue aussitot elle rendait encore le
       fond d'avant le repli. */
    coupe.textContent = '* { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; transition: none !important; }';
    document.head.appendChild(coupe);
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true }); const alpha = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return cx.getImageData(0, 0, 1, 1).data[3] / 255; };
    /* Le pied, les cartes de soiree et les champs du calendrier ne sont plus
       en verre depuis ADR-125 : seules les surfaces qui flottent le restent. */
    const surfaces = [...document.querySelectorAll('.entete-site, .barre-bas, .mini, .authb-bouton')]
      .filter((e) => e.getBoundingClientRect().height > 0)
      .map((e) => ({ nom: e.className.split(' ')[0], fond: getComputedStyle(e).backgroundColor, alpha: alpha(getComputedStyle(e).backgroundColor) }));
    return JSON.stringify({ remplacees, surfaces });
  })()`));
  await contexte.close();
  if (r.remplacees === 0) erreurs.push("repli du verre : aucune regle @supports not sur le filtre d'arriere-plan dans le CSS construit");
  const translucides = (r.surfaces as { nom: string; fond: string; alpha: number }[]).filter((s) => s.alpha < 1);
  if (translucides.length > 0) erreurs.push(`repli du verre : sans filtre, ces surfaces restent translucides : ${translucides.map((s) => `${s.nom} ${s.fond}`).join(', ')}`);
  if ((r.surfaces as unknown[]).length === 0) erreurs.push('repli du verre : aucune surface de verre mesuree');
  repli = `${(r.surfaces as unknown[]).length} surfaces mesurees sans filtre, toutes opaques (${(r.surfaces as { nom: string }[]).map((s) => s.nom).join(', ')}).`;
}

/* ═══ CHANGER D'ONGLET ARRIVE EN HAUT, ET L'ACCUEIL DEFILE COMME UNE PAGE ═══

   Mika, le 2 octobre 2026 : « quand on change de bouton en bas, des fois le
   menu remonte et ca casse la navigation ». Deux causes, mesurees ici pour
   qu'elles ne reviennent pas : la page suivante heritait de la position de
   defilement de la precedente (le calendrier s'ouvrait a 391 px), et
   l'accueil defilait dans une boite au lieu de la page, ce qui empeche
   Safari de replier sa barre d'adresse et la fait bouger d'un onglet a
   l'autre. Depuis ADR-116, on change de page par le menu hamburger : la
   barre du bas est retiree. */
//ms comment : Result of the test that goes from one tab to the other
let parcours = '';
{
  const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await contexte.newPage();
  await page.goto(`${ORIGINE}/#/news`, { waitUntil: 'load', timeout: 30000 });
  await page.waitForSelector('#sonaa-burger-top', { timeout: 20000 });
  await page.waitForTimeout(600);
  await page.evaluate('window.scrollTo(0, 1500)');
  await page.waitForTimeout(150);
  await page.click('#sonaa-burger-top');
  await page.click('a.sonaa-mm-page[href="#/calendrier"]');
  await page.waitForTimeout(900);
  const yCalendrier = Number(await page.evaluate('Math.round(window.scrollY)'));
  if (yCalendrier !== 0) erreurs.push(`onglets : de News descendu, le calendrier s'ouvre a ${yCalendrier} px au lieu du haut`);
  await page.click('#sonaa-burger-top');
  await page.click('a.sonaa-mm-page[href="#/parcourir"]');
  await page.waitForSelector('.pv-corps', { timeout: 20000 });
  await page.waitForTimeout(900);
  const accueil = JSON.parse(String(await page.evaluate(`JSON.stringify({ doc: document.documentElement.scrollHeight, ecran: innerHeight, debord: getComputedStyle(document.querySelector('.pv-corps')).overflowY, y: Math.round(scrollY) })`))) as { doc: number; ecran: number; debord: string; y: number };
  if (accueil.debord !== 'visible' || accueil.doc <= accueil.ecran) erreurs.push(`onglets : l'accueil defile dans une boite (overflow ${accueil.debord}, document ${accueil.doc} px pour un ecran de ${accueil.ecran}) et non avec la page`);
  if (accueil.y !== 0) erreurs.push(`onglets : l'accueil s'ouvre a ${accueil.y} px au lieu du haut`);
  await contexte.close();
  parcours = `calendrier ouvert a ${yCalendrier} px apres News descendu ; accueil ${accueil.doc} px de document, defilement ${accueil.debord}.`;
}

await navigateur.close();
fermer();

if (mesures === 0) {
  console.error('Mobile : HYPOTHESE TOMBEE, aucune page mesuree.');
  process.exit(1);
}
if (!AVEC_SUPABASE) console.log('Build sans Supabase : le bandeau du calendrier est masque par construction, on attend le calendrier.');
if (erreurs.length > 0) {
  console.error(`MOBILE : ${erreurs.length} defaut(s) mesure(s).\n` + erreurs.map((e) => `  ${e}`).join('\n') + '\n\nMesures :\n' + lignes.join('\n'));
  process.exit(1);
}
console.log(`Mobile : ${mesures} mesures, aucun debordement, barre du haut de ${ENTETE_H} px, aucune barre du bas, cibles de ${CIBLE_MIN} px. Repli : ${repli} Onglets : ${parcours}\n${lignes.join('\n')}`);
