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

//ms comment : Configuration for generic JSON-LD and WordPress Tribe venue parsers
export interface ConfigSalle {
  readonly villeSlug: string;
  readonly idSalle: string;
  readonly lieu: string;
  readonly adresse: string;
  readonly urlBase: string;
  readonly fuseauOffset: string;
  readonly genresDefaut: readonly string[];
  readonly filtrerElectro: boolean;
}

//ms comment : Turns a title or identifier into a clean slug key for deduplication
const cleSlug = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

//ms comment : Normalizes JSON-LD or Tribe date strings into ISO timestamps with an explicit offset
function normaliserDateSalle(brut: string | null | undefined, fuseauOffset: string): string | null {
  if (!brut) return null;
  const s = brut.trim().replace(' ', 'T');
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
  if (/(?:Z|[+-]\d{2}:\d{2})$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${s}T23:00:00${fuseauOffset}`;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return `${s}:00${fuseauOffset}`;
  return `${s.slice(0, 19)}${fuseauOffset}`;
}

//ms comment : Resolves relative URLs against the venue base URL
function resoudreUrl(brut: unknown, urlBase: string): string | null {
  if (typeof brut !== 'string' || !brut.trim()) return null;
  try {
    return new URL(brut.trim(), urlBase).href;
  } catch {
    return null;
  }
}

//ms comment : Recursively gathers Schema.org Event nodes from any JSON-LD structure
function collecterEventsLd(noeud: unknown, sortie: Record<string, unknown>[]): void {
  if (Array.isArray(noeud)) {
    for (const x of noeud) collecterEventsLd(x, sortie);
    return;
  }
  if (!noeud || typeof noeud !== 'object') return;
  const o = noeud as Record<string, unknown>;
  const t = o['@type'];
  const estEv =
    (typeof t === 'string' && /Event/i.test(t)) ||
    (Array.isArray(t) && t.some((x) => typeof x === 'string' && /Event/i.test(x)));
  if (estEv && typeof o['startDate'] === 'string') sortie.push(o);
  for (const v of Object.values(o)) if (v && typeof v === 'object') collecterEventsLd(v, sortie);
}

//ms comment : Parses Schema.org Event/MusicEvent JSON-LD blocks from an official club website
export function parserJsonLdSalle(html: string, cfg: ConfigSalle, maintenant = Date.now()): FicheSalleMonde[] {
  const events: Record<string, unknown>[] = [];
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collecterEventsLd(JSON.parse(m[1] ?? ''), events);
    } catch {
      /* invalid JSON-LD block skipped */
    }
  }
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  for (const ev of events) {
    const titre = nettoyerHtml(typeof ev['name'] === 'string' ? ev['name'] : '');
    const debut = normaliserDateSalle(typeof ev['startDate'] === 'string' ? ev['startDate'] : null, cfg.fuseauOffset);
    if (!titre || !debut || !dansFenetre(debut, maintenant)) continue;
    const desc = typeof ev['description'] === 'string' ? nettoyerHtml(ev['description']).slice(0, 500) : '';
    const performersRaw = ev['performer'];
    const artistes: string[] = [];
    const listePerf = Array.isArray(performersRaw) ? performersRaw : performersRaw ? [performersRaw] : [];
    for (const p of listePerf) {
      if (typeof p === 'string' && p.trim()) artistes.push(nettoyerHtml(p));
      else if (p && typeof p === 'object' && typeof (p as Record<string, unknown>)['name'] === 'string') {
        artistes.push(nettoyerHtml(String((p as Record<string, unknown>)['name'])));
      }
    }
    if (cfg.filtrerElectro && !estElectronique(titre, desc, artistes.join(' '))) continue;
    const jour = debut.slice(0, 10);
    const ref = `${cfg.villeSlug}:${cfg.idSalle}:${jour}-${cleSlug(titre)}`;
    if (vus.has(ref)) continue;
    vus.add(ref);
    const fin = normaliserDateSalle(typeof ev['endDate'] === 'string' ? ev['endDate'] : null, cfg.fuseauOffset);
    const imgRaw = Array.isArray(ev['image']) ? ev['image'][0] : ev['image'];
    const imgObj = imgRaw && typeof imgRaw === 'object' ? (imgRaw as Record<string, unknown>)['url'] : imgRaw;
    const offersRaw = Array.isArray(ev['offers']) ? ev['offers'][0] : ev['offers'];
    const prixRaw =
      offersRaw && typeof offersRaw === 'object' ? (offersRaw as Record<string, unknown>)['price'] : null;
    const prix = prixRaw !== null && prixRaw !== undefined && String(prixRaw).trim() ? String(prixRaw).trim() : null;
    out.push({
      villeSlug: cfg.villeSlug,
      ref,
      lien: resoudreUrl(ev['url'], cfg.urlBase) ?? cfg.urlBase,
      titre,
      debut,
      fin: fin && Date.parse(fin) >= Date.parse(debut) ? fin : null,
      lieu: cfg.lieu,
      adresse: cfg.adresse,
      artistes: artistes.slice(0, 12),
      genres: [...cfg.genresDefaut],
      affiche: resoudreUrl(imgObj, cfg.urlBase),
      description: desc || null,
      organisateur: cfg.lieu,
      prix,
    });
  }
  return out;
}

//ms comment : Parses WordPress The Events Calendar REST JSON (/wp-json/tribe/events/v1/events)
export function parserTribeSalle(jsonText: string, cfg: ConfigSalle, maintenant = Date.now()): FicheSalleMonde[] {
  let payload: { events?: Record<string, unknown>[] };
  try {
    payload = JSON.parse(jsonText) as { events?: Record<string, unknown>[] };
  } catch {
    return [];
  }
  const out: FicheSalleMonde[] = [];
  const vus = new Set<string>();
  for (const ev of payload.events ?? []) {
    const titre = nettoyerHtml(typeof ev['title'] === 'string' ? ev['title'] : '');
    const debut = normaliserDateSalle(typeof ev['start_date'] === 'string' ? ev['start_date'] : null, cfg.fuseauOffset);
    if (!titre || !debut || !dansFenetre(debut, maintenant)) continue;
    const desc = typeof ev['description'] === 'string' ? nettoyerHtml(ev['description']).slice(0, 500) : '';
    const cats = Array.isArray(ev['categories'])
      ? ev['categories']
          .map((c) => (c && typeof c === 'object' ? nettoyerHtml(String((c as Record<string, unknown>)['name'] ?? '')) : ''))
          .filter(Boolean)
      : [];
    if (cfg.filtrerElectro && !estElectronique(titre, cats.join(' '), desc)) continue;
    const cleId = ev['id'] ? String(ev['id']) : `${debut.slice(0, 10)}-${cleSlug(titre)}`;
    const ref = `${cfg.villeSlug}:${cfg.idSalle}:${cleId}`;
    if (vus.has(ref)) continue;
    vus.add(ref);
    const fin = normaliserDateSalle(typeof ev['end_date'] === 'string' ? ev['end_date'] : null, cfg.fuseauOffset);
    const imgRaw = ev['image'];
    const imgUrl =
      imgRaw && typeof imgRaw === 'object' ? (imgRaw as Record<string, unknown>)['url'] : typeof imgRaw === 'string' ? imgRaw : null;
    const cost = typeof ev['cost'] === 'string' && ev['cost'].trim() ? nettoyerHtml(ev['cost']) : null;
    out.push({
      villeSlug: cfg.villeSlug,
      ref,
      lien: resoudreUrl(ev['url'], cfg.urlBase) ?? cfg.urlBase,
      titre,
      debut,
      fin: fin && Date.parse(fin) >= Date.parse(debut) ? fin : null,
      lieu: cfg.lieu,
      adresse: cfg.adresse,
      artistes: [],
      genres: cats.length > 0 ? cats.slice(0, 5) : [...cfg.genresDefaut],
      affiche: resoudreUrl(imgUrl, cfg.urlBase),
      description: desc || null,
      organisateur: cfg.lieu,
      prix: cost,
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
  // Verified HTTP 200 JSON-LD and WordPress Tribe feeds added in ADR-166
  { id: 'vent-tokyo', nom: 'VENT (Tokyo)', villeSlug: 'tokyo-jp', url: 'http://vent-tokyo.net/wp-json/tribe/events/v1/events?per_page=30', parser: (txt) => parserTribeSalle(txt, { villeSlug: 'tokyo-jp', idSalle: 'vent-tokyo', lieu: 'VENT', adresse: 'Minami-Aoyama 3-18-19, Minato-ku, Tokyo, Japan', urlBase: 'https://vent-tokyo.net', fuseauOffset: '+09:00', genresDefaut: ['Techno', 'House'], filtrerElectro: false }) },
  { id: 'sel-octagon-tokyo', nom: 'SEL OCTAGON TOKYO (Tokyo)', villeSlug: 'tokyo-jp', url: 'https://sel-octagon-tokyo.jp/wp-json/tribe/events/v1/events?per_page=30', parser: (txt) => parserTribeSalle(txt, { villeSlug: 'tokyo-jp', idSalle: 'sel-octagon', lieu: 'SEL OCTAGON TOKYO', adresse: '7-8-6 Roppongi, Minato-ku, Tokyo, Japan', urlBase: 'https://sel-octagon-tokyo.jp', fuseauOffset: '+09:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'solfa-tokyo', nom: 'Solfa (Tokyo)', villeSlug: 'tokyo-jp', url: 'https://nakameguro-solfa.com/events', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'tokyo-jp', idSalle: 'solfa', lieu: 'Solfa', adresse: '1-20-5 Aobadai, Meguro-ku, Tokyo, Japan', urlBase: 'https://nakameguro-solfa.com/events', fuseauOffset: '+09:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'tempo-madrid', nom: 'Tempo Audiophile Club (Madrid)', villeSlug: 'madrid-es', url: 'https://www.tempoclub.es/wp-json/tribe/events/v1/events?per_page=30', parser: (txt) => parserTribeSalle(txt, { villeSlug: 'madrid-es', idSalle: 'tempo', lieu: 'Tempo Audiophile Club', adresse: 'Calle Duque de Osuna 8, 28015 Madrid, Spain', urlBase: 'https://www.tempoclub.es', fuseauOffset: '+01:00', genresDefaut: ['House', 'Disco'], filtrerElectro: true }) },
  { id: 'specka-madrid', nom: 'Specka (Madrid)', villeSlug: 'madrid-es', url: 'https://www.specka.es', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'madrid-es', idSalle: 'specka', lieu: 'Specka', adresse: 'Calle Orense 26, 28020 Madrid, Spain', urlBase: 'https://www.specka.es', fuseauOffset: '+01:00', genresDefaut: ['Techno', 'Electro'], filtrerElectro: false }) },
  { id: 'bassement-madrid', nom: 'The Bassement (Madrid)', villeSlug: 'madrid-es', url: 'https://bassmntclub.com', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'madrid-es', idSalle: 'bassement', lieu: 'The Bassement', adresse: 'Calle Galileo 26, 28015 Madrid, Spain', urlBase: 'https://bassmntclub.com', fuseauOffset: '+01:00', genresDefaut: ['Techno', 'House'], filtrerElectro: false }) },
  { id: 'la-riviera-madrid', nom: 'La Riviera (Madrid)', villeSlug: 'madrid-es', url: 'https://salariviera.com', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'madrid-es', idSalle: 'la-riviera', lieu: 'La Riviera', adresse: 'Paseo Bajo de la Virgen del Puerto s/n, 28005 Madrid, Spain', urlBase: 'https://salariviera.com', fuseauOffset: '+01:00', genresDefaut: ['Electronic'], filtrerElectro: true }) },
  { id: 'moog-barcelone', nom: 'Moog (Barcelone)', villeSlug: 'barcelone-es', url: 'https://www.masimas.com/moog', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'barcelone-es', idSalle: 'moog', lieu: 'Moog', adresse: 'Carrer de l’Arc del Teatre 3, 08001 Barcelona, Spain', urlBase: 'https://www.masimas.com/moog', fuseauOffset: '+01:00', genresDefaut: ['Techno', 'Electro'], filtrerElectro: false }) },
  { id: 'liv-miami', nom: 'LIV (Miami)', villeSlug: 'miami-us', url: 'https://www.livnightclub.com/miami', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'miami-us', idSalle: 'liv', lieu: 'LIV', adresse: '4441 Collins Ave, Miami Beach, FL, USA', urlBase: 'https://www.livnightclub.com/miami', fuseauOffset: '-05:00', genresDefaut: ['House', 'EDM'], filtrerElectro: false }) },
  { id: 'the-ground-miami', nom: 'The Ground (Miami)', villeSlug: 'miami-us', url: 'https://www.thegroundmiami.com', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'miami-us', idSalle: 'the-ground', lieu: 'The Ground', adresse: '34 NE 11th St, Miami, FL, USA', urlBase: 'https://www.thegroundmiami.com', fuseauOffset: '-05:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'embobineuse-marseille', nom: 'L’Embobineuse (Marseille)', villeSlug: 'marseille-fr', url: 'https://www.lembobineuse.biz', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'marseille-fr', idSalle: 'embobineuse', lieu: 'L’Embobineuse', adresse: '11 boulevard Bouès, 13003 Marseille, France', urlBase: 'https://www.lembobineuse.biz', fuseauOffset: '+01:00', genresDefaut: ['Electronic'], filtrerElectro: true }) },
  { id: 'lofi-amsterdam', nom: 'Lofi (Amsterdam)', villeSlug: 'amsterdam-nl', url: 'https://lofi.amsterdam', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'amsterdam-nl', idSalle: 'lofi', lieu: 'Lofi', adresse: 'Basisweg 63, 1043 AN Amsterdam, Netherlands', urlBase: 'https://lofi.amsterdam', fuseauOffset: '+01:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'ramova-chicago', nom: 'Ramova Theatre (Chicago)', villeSlug: 'chicago-us', url: 'https://www.ramovachicago.com', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'chicago-us', idSalle: 'ramova', lieu: 'Ramova Theatre', adresse: '3520 S Halsted St, Chicago, IL, USA', urlBase: 'https://www.ramovachicago.com', fuseauOffset: '-06:00', genresDefaut: ['Electronic'], filtrerElectro: true }) },
  { id: 'masada-chicago', nom: 'Masada (Chicago)', villeSlug: 'chicago-us', url: 'https://masadachicago.com/events', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'chicago-us', idSalle: 'masada', lieu: 'Masada', adresse: '2206 N California Ave, Chicago, IL, USA', urlBase: 'https://masadachicago.com/events', fuseauOffset: '-06:00', genresDefaut: ['Electronic'], filtrerElectro: true }) },
  { id: 'future-toronto', nom: 'Future Nightlife (Toronto)', villeSlug: 'toronto-ca', url: 'https://futurenightlife.com', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'toronto-ca', idSalle: 'future-nightlife', lieu: 'Future Nightlife', adresse: '570 Queen St W, Toronto, ON, Canada', urlBase: 'https://futurenightlife.com', fuseauOffset: '-05:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'wiggle-room-toronto', nom: 'Wiggle Room (Toronto)', villeSlug: 'toronto-ca', url: 'https://wiggleroomtoronto.com', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'toronto-ca', idSalle: 'wiggle-room', lieu: 'Wiggle Room', adresse: '772 Dundas St W, Toronto, ON, Canada', urlBase: 'https://wiggleroomtoronto.com', fuseauOffset: '-05:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'halles-cartoucherie-toulouse', nom: 'Les Halles de la Cartoucherie (Toulouse)', villeSlug: 'toulouse-fr', url: 'https://halles-cartoucherie.fr/wp-json/tribe/events/v1/events?per_page=30', parser: (txt) => parserTribeSalle(txt, { villeSlug: 'toulouse-fr', idSalle: 'halles-cartoucherie', lieu: 'Les Halles de la Cartoucherie', adresse: '10 place de la Charte des Libertés Communales, 31300 Toulouse, France', urlBase: 'https://halles-cartoucherie.fr', fuseauOffset: '+01:00', genresDefaut: ['Electronic'], filtrerElectro: true }) },
  { id: 'poney-club-toulouse', nom: 'Poney Club (Toulouse)', villeSlug: 'toulouse-fr', url: 'https://poneyclubtoulouse.fr', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'toulouse-fr', idSalle: 'poney-club', lieu: 'Poney Club Toulouse', adresse: 'Aéroport Toulouse-Blagnac, 31700 Blagnac, France', urlBase: 'https://poneyclubtoulouse.fr', fuseauOffset: '+01:00', genresDefaut: ['House', 'Techno'], filtrerElectro: false }) },
  { id: 'the-spotlight-la', nom: 'The Spotlight (Los Angeles)', villeSlug: 'losangeles-us', url: 'https://thespotlight.la/wp-json/tribe/events/v1/events?per_page=30', parser: (txt) => parserTribeSalle(txt, { villeSlug: 'losangeles-us', idSalle: 'the-spotlight', lieu: 'The Spotlight', adresse: '1601 N Cahuenga Blvd, Los Angeles, CA, USA', urlBase: 'https://thespotlight.la', fuseauOffset: '-08:00', genresDefaut: ['House', 'Techno'], filtrerElectro: true }) },
  { id: 'dalston-superstore-londres', nom: 'Dalston Superstore (Londres)', villeSlug: 'londres-gb', url: 'https://dalstonsuperstore.com/events', parser: (txt) => parserJsonLdSalle(txt, { villeSlug: 'londres-gb', idSalle: 'dalston-superstore', lieu: 'Dalston Superstore', adresse: '117 Kingsland High St, London E8 2PB, UK', urlBase: 'https://dalstonsuperstore.com/events', fuseauOffset: '+00:00', genresDefaut: ['House', 'Disco'], filtrerElectro: false }) },
];

//ms comment : Fetches all configured venue feeds in parallel batches of 6
async function collecter(filtreVille: string | null): Promise<FicheSalleMonde[]> {
  const cibles = SOURCES.filter((src) => !filtreVille || src.villeSlug === filtreVille);
  const toutes: FicheSalleMonde[] = [];
  for (let i = 0; i < cibles.length; i += 6) {
    const lot = cibles.slice(i, i + 6);
    const resultats = await Promise.all(
      lot.map(async (src) => {
        try {
          const r = await fetch(src.url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(15_000) });
          if (!r.ok) {
            console.log(`  ${src.nom.padEnd(40)} : HTTP ${r.status}`);
            return [];
          }
          const fiches = src.parser(await r.text());
          console.log(`  ${src.nom.padEnd(40)} : ${fiches.length} soiree(s) retenue(s)`);
          return fiches;
        } catch (e) {
          console.log(`  ${src.nom.padEnd(40)} : ${(e as Error).message}`);
          return [];
        }
      })
    );
    for (const r of resultats) toutes.push(...r);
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

  const vus = new Set<string>();
  const lignes = fiches.flatMap((f) => {
    const villeId = idParSlug.get(f.villeSlug);
    if (!villeId || vus.has(f.ref)) return [];
    vus.add(f.ref);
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

  // Batch upserts in chunks of 100 rows so large runs stay well under payload limits
  for (let i = 0; i < lignes.length; i += 100) {
    const lot = lignes.slice(i, i + 100);
    const r = await fetch(`${URL_BASE}/rest/v1/soirees_manuelles?on_conflict=source,source_ref`, {
      method: 'POST',
      headers: {
        apikey: CLE_SERVICE,
        Authorization: `Bearer ${CLE_SERVICE}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(lot),
    });
    if (!r.ok) throw new Error(`ecriture refusee : ${r.status} ${await r.text()}`);
  }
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
