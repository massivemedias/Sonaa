/* DECOUVERTE 100 % GRATUITE DU BOUTON REFRESH (1er janvier 2027).
 *
 * Remplace la recherche web Claude (scripts/refresh-ia.ts) par des sources
 * publiques gratuites : Wikidata SPARQL, Wikipedia et lieux-decouverts.json.
 * Zero jeton IA, zero API payante, compatibilite totale avec le format
 * docs/refresh/AAAA-MM-JJ.json lu par worker/src/index.ts et
 * src/atlas/NouveautesAdmin.tsx. */

//ms comment : Category of a free refresh proposal
export type CategorieProposition = 'festival' | 'lieu' | 'style';

//ms comment : One proposal stored in docs/refresh/AAAA-MM-JJ.json
export interface PropositionGratuite {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Category
  readonly categorie: CategorieProposition;
  //ms comment : Display name
  readonly nom: string;
  //ms comment : City name when known
  readonly ville: string | null;
  //ms comment : Country name when known
  readonly pays: string | null;
  //ms comment : Short French justification
  readonly pourquoi: string;
  //ms comment : Public HTTPS source URL
  readonly source: string;
  //ms comment : True kept, false dropped, null waiting for Mika
  readonly garde: boolean | null;
}

//ms comment : Raw binding cell returned by Wikidata SPARQL
export type CelluleWikidata = { readonly value: string };

//ms comment : Raw binding row returned by Wikidata SPARQL
export type LigneWikidata = Readonly<Record<string, CelluleWikidata | undefined>>;

//ms comment : Minimal shape of an existing atlas venue or festival
export interface ExistantAtlas {
  //ms comment : Display name
  readonly nom: string;
  //ms comment : Type of entry
  readonly type: 'club' | 'festival' | 'salle' | string;
  //ms comment : Official website URL
  readonly site?: string | null;
  //ms comment : City slug when known
  readonly villeSlug?: string | null;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
}

//ms comment : Minimal shape of an existing rental space
export interface EspaceExistant {
  //ms comment : Display name
  readonly nom: string;
  //ms comment : City slug
  readonly villeSlug?: string | null;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
}

//ms comment : Minimal shape of a discovered venue row from lieux-decouverts.json
export interface LieuDecouvertEntree {
  //ms comment : Display name
  readonly nom: string;
  //ms comment : City slug
  readonly villeSlug: string;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
  //ms comment : Street address when known
  readonly adresse: string | null;
  //ms comment : Public map link
  readonly source: string;
  //ms comment : Source map name
  readonly origine: 'google' | 'osm';
}

//ms comment : Minimal shape of a genre in src/data/corpus.json
export interface GenreExistant {
  //ms comment : Genre identifier
  readonly id: string;
  //ms comment : Genre label
  readonly label: string;
}

//ms comment : Wikidata SPARQL endpoint
const ENDPOINT_WIKIDATA = 'https://query.wikidata.org/sparql';
//ms comment : Polite User-Agent required by Wikidata and public websites
const AGENT = 'SonaaAtlas/1.0 (https://sonaa.ca; contact@sonaa.ca)';
//ms comment : Patterns matching non-electronic venues found on public maps or Wikidata
const MOTIF_HORS_SUJET =
  /acad[eé]mie|ballet|biblioth[eè]que|\bspa\b|bowling|bar [aà] jeux|co-?working|seminars?|lyc[eé]e|\bschool\b|university|universit[eé]|ulaval|[eé]cole de danse|studio de danse|dance studio|dance center|conservatoire|chor[eé]graphique|\bgym\b|fitness|pole studio|\byoga\b|\bswing\b|\btango\b|\bsalsa\b|\bbachata\b|\bzumba\b|\bpilates\b|\bdanse\b|karaoke|hookah|chicha|shisha|strip club|cabaret danse|danseuse|wanda|restaurant|centre bell|bell centre|stade|arena|symphon|orchestre|classique|op[eé]ra|opera|palais montcalm/i;
//ms comment : Patterns matching non-electronic festivals that slip through Wikidata genre tags
const MOTIF_FESTIVAL_HORS_SUJET =
  /\b(monsters of rock|metal|heavy metal|hard rock|jazz|blues|folk|country|classical|opera|chanson|symphon|film festival|cinema|comic|theatre)\b/i;
//ms comment : Patterns matching non-genre, pop-rock or wellness titles returned under electronic music
const MOTIF_STYLE_INVALIDE =
  /^list of|^history of|^outline of|^glossary of|^timeline of|festival$|musician$|record label$|radio station$|^electronic music$|^electronic dance music$|binaural|meditation|therapy|healing|bubblegum|k-?pop|j-?pop|cantopop|mandopop|dance-?pop|dark pop|synth-?pop|electropop|electronic rock|electro-?rock|coup[eé][- ]d[eé]cal[eé]|afrobeat|cumbia|reggae|christian|gospel|classical|video game|anime|soundtrack/i;
//ms comment : Keywords boosting Montreal venue nightlife relevance (no generic dance studio)
const MOTIF_LIEU_NUIT =
  /\b(club|nightclub|after|techno|house|disco|cabaret|lounge|bar|loft|warehouse|underground|bunker|vo[uû]te|vault|sound|stereo|stage|live|salle|rooftop|terrasse)\b/i;
//ms comment : Broad family terms or full names of acronyms already represented in the corpus
const STYLES_DEJA_COUVERTS = new Set([
  'techno',
  'house',
  'trance',
  'ambient',
  'disco',
  'electro',
  'hardcore',
  'breaks',
  'bass',
  'electronica',
  'electronicbody',
  'intelligentdance',
  'electronicdance',
  'drumandbass',
  'drumnbass',
  'ukgarage',
  'phonk',
]);
//ms comment : Keywords matching festival subpages that typically publish upcoming dates
const MOTIF_LIEN_DATES = /tickets|billets|info|lineup|programmation|2027|2028|edition|dates/i;
//ms comment : Common hosting domains ignored when matching festivals by root domain
const DOMAINES_PARTAGES = new Set(['facebook.com', 'instagram.com', 'eventbrite.com', 'residentadvisor.net', 'ra.co', 'youtube.com', 'linktr.ee']);
//ms comment : Pattern matching unresolved Wikidata QID labels
const MOTIF_QID = /^Q\d+$/;
//ms comment : Distance in degrees (~60 m) used to spot duplicate venues
const SEUIL_PROXIMITE = 0.0006;

//ms comment : Replaces long dashes and collapses whitespace in external strings
export function nettoyerTexte(s: string): string {
  return s
    .replace(/\s*[\u2013\u2014]\s*/g, ' - ')
    .replace(/\s+-\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

//ms comment : Normalizes a name without accents or punctuation for deduplication
export function normaliserNom(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

//ms comment : Builds a compact stem key for matching genre naming variants
function cleStyle(s: string): string {
  return normaliserNom(s)
    .replace(/\b(music|genre|style|beat|beats|garage)\b/g, ' ')
    .replace(/\s+/g, '');
}

//ms comment : Builds a stable proposal id from its category and name
function identifiantProposition(categorie: CategorieProposition, nom: string): string {
  const slug = normaliserNom(nom).replace(/\s+/g, '-').slice(0, 64).replace(/^-|-$/g, '');
  return `${categorie}-${slug || 'sans-nom'}`;
}

//ms comment : Extracts lowercase hostname without leading www from a URL
export function domaineDe(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    return host || null;
  } catch {
    return null;
  }
}

//ms comment : Extracts the registrable root domain (last two labels) when not a shared platform
function domaineRacine(domaine: string | null): string | null {
  if (!domaine) return null;
  const parts = domaine.split('.');
  const racine = parts.length >= 2 ? parts.slice(-2).join('.') : domaine;
  return DOMAINES_PARTAGES.has(racine) ? null : racine;
}

//ms comment : Converts an HTTP URL to HTTPS when building clean proposal links
function enHttps(url: string): string | null {
  const propre = url.trim();
  if (/^https:\/\//i.test(propre)) return propre;
  if (/^http:\/\//i.test(propre)) return `https://${propre.slice(7)}`;
  return null;
}

//ms comment : Finds a promising same-domain festival subpage likely to contain upcoming dates
export function extraireLienDatesFestival(html: string, baseUrl: string): string | null {
  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    return null;
  }
  const baseDomaine = domaineDe(base.href);
  if (!baseDomaine) return null;

  const liens = html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi);
  for (const m of liens) {
    const brutHref = (m[1] ?? '').trim();
    if (!brutHref || brutHref.startsWith('#') || /^(?:mailto|tel|javascript):/i.test(brutHref)) continue;
    const texte = nettoyerTexte((m[2] ?? '').replace(/<[^>]+>/g, ' '));
    let cible: URL;
    try {
      cible = new URL(brutHref, base);
    } catch {
      continue;
    }
    if (cible.protocol !== 'http:' && cible.protocol !== 'https:') continue;
    if (domaineDe(cible.href) !== baseDomaine) continue;
    if (/\.(?:pdf|jpe?g|png|webp|svg|gif|zip|mp3)$/i.test(cible.pathname)) continue;
    if (cible.pathname === base.pathname && cible.search === base.search) continue;
    if (!MOTIF_LIEN_DATES.test(`${cible.pathname}${cible.search} ${texte}`)) continue;
    return enHttps(cible.href);
  }
  return null;
}

//ms comment : Filters Wikidata electronic festival rows against existing atlas festivals
export function extrairePropositionsFestivals(
  bindings: readonly LigneWikidata[],
  existants: readonly ExistantAtlas[],
  limite = 30
): PropositionGratuite[] {
  const nomsExistants = existants.filter((e) => e.type === 'festival').map((e) => normaliserNom(e.nom)).filter(Boolean);
  const nomsSet = new Set(nomsExistants);
  const domainesExistants = new Set<string>();
  const racinesExistantes = new Set<string>();
  for (const e of existants) {
    if (e.type !== 'festival') continue;
    const d = domaineDe(e.site);
    if (d) {
      domainesExistants.add(d);
      const r = domaineRacine(d);
      if (r) racinesExistantes.add(r);
    }
  }
  const vusIds = new Set<string>();
  const vusDomaines = new Set<string>();
  const resultat: PropositionGratuite[] = [];

  for (const row of bindings) {
    const brutNom = row.itemLabel?.value?.trim() ?? '';
    const brutSite = row.site?.value?.trim() ?? '';
    if (!brutNom || MOTIF_QID.test(brutNom) || MOTIF_FESTIVAL_HORS_SUJET.test(brutNom)) continue;
    const source = enHttps(brutSite);
    if (!source) continue;

    const nom = nettoyerTexte(brutNom);
    const nomNorm = normaliserNom(nom);
    const domaine = domaineDe(source);
    const racine = domaineRacine(domaine);
    if (!nomNorm || nomsSet.has(nomNorm)) continue;
    if (nomsExistants.some((ex) => ex.startsWith(`${nomNorm} `))) continue;
    if (domaine && (domainesExistants.has(domaine) || vusDomaines.has(domaine))) continue;
    if (racine && racinesExistantes.has(racine)) continue;

    const id = identifiantProposition('festival', nom);
    if (vusIds.has(id)) continue;

    const brutVille = row.villeLabel?.value?.trim() ?? '';
    const brutPays = row.paysLabel?.value?.trim() ?? '';
    const ville = brutVille && !MOTIF_QID.test(brutVille) ? nettoyerTexte(brutVille) : null;
    const pays = brutPays && !MOTIF_QID.test(brutPays) ? nettoyerTexte(brutPays) : null;
    const anneeDebut = row.debut?.value?.match(/^(\d{4})/)?.[1] ?? null;
    const pourquoi = nettoyerTexte(
      anneeDebut
        ? `Festival electronique actif repertorie sur Wikidata (cree en ${anneeDebut}).`
        : 'Festival electronique actif repertorie sur Wikidata avec site officiel.'
    );

    vusIds.add(id);
    if (domaine) vusDomaines.add(domaine);
    resultat.push({ id, categorie: 'festival', nom, ville, pays, pourquoi, source, garde: null });
    if (resultat.length >= limite) break;
  }
  return resultat;
}

//ms comment : Filters Wikidata electronic subgenre rows against the existing corpus
export function extrairePropositionsStyles(
  bindings: readonly LigneWikidata[],
  genresExistants: readonly GenreExistant[],
  limite = 10
): PropositionGratuite[] {
  const existantsNorm = new Set<string>();
  const existantsCle = new Set<string>();
  for (const g of genresExistants) {
    existantsNorm.add(normaliserNom(g.label));
    existantsNorm.add(normaliserNom(g.id));
    const cl = cleStyle(g.label);
    const ci = cleStyle(g.id);
    if (cl) existantsCle.add(cl);
    if (ci) existantsCle.add(ci);
  }
  const candidats: { prop: PropositionGratuite; score: number }[] = [];
  const vusIds = new Set<string>();
  const vusCles = new Set<string>();

  for (const row of bindings) {
    const brutNom = row.itemLabel?.value?.trim() ?? '';
    const article = row.article?.value?.trim() ?? '';
    if (!brutNom || MOTIF_QID.test(brutNom) || MOTIF_STYLE_INVALIDE.test(brutNom)) continue;
    if (!/^https:\/\/en\.wikipedia\.org\/wiki\//i.test(article)) continue;

    const nom = nettoyerTexte(brutNom);
    const nomNorm = normaliserNom(nom);
    const cle = cleStyle(nom);
    if (!nomNorm || nomNorm.length < 3 || existantsNorm.has(nomNorm)) continue;
    if (cle && (existantsCle.has(cle) || STYLES_DEJA_COUVERTS.has(cle) || vusCles.has(cle))) continue;

    const id = identifiantProposition('style', nom);
    if (vusIds.has(id)) continue;

    const descFr = row.descFr?.value?.trim() ?? '';
    const descEn = row.descEn?.value?.trim() ?? '';
    const brutDesc = descFr || descEn;
    if (brutDesc && MOTIF_STYLE_INVALIDE.test(brutDesc)) continue;
    const descPropre = brutDesc ? nettoyerTexte(brutDesc) : '';
    const pourquoi = descPropre
      ? nettoyerTexte(`Sous-genre electronique (Wikidata/Wikipedia) : ${descPropre}`)
      : 'Sous-genre electronique documente sur Wikidata et Wikipedia.';
    const sitelinks = Number(row.sitelinks?.value ?? 0) || 0;
    const score = sitelinks * 2 + (descFr ? 8 : descEn ? 5 : 0) + (nomNorm.split(' ').length <= 3 ? 2 : 0);

    vusIds.add(id);
    if (cle) vusCles.add(cle);
    candidats.push({
      prop: { id, categorie: 'style', nom, ville: null, pays: null, pourquoi, source: article, garde: null },
      score,
    });
  }

  candidats.sort((a, b) => b.score - a.score || a.prop.nom.localeCompare(b.prop.nom));
  return candidats.slice(0, limite).map((c) => c.prop);
}

//ms comment : True when a candidate venue duplicates an existing club or rental space
function estLieuDejaConnu(
  nom: string,
  villeSlug: string | null,
  lat: number | null,
  lng: number | null,
  site: string | null,
  existants: readonly ExistantAtlas[],
  espaces: readonly EspaceExistant[]
): boolean {
  const nomNorm = normaliserNom(nom);
  const domaine = domaineDe(site);
  for (const e of existants) {
    if (normaliserNom(e.nom) === nomNorm) return true;
    if (domaine && domaineDe(e.site) === domaine) return true;
    if (
      lat !== null &&
      lng !== null &&
      (!villeSlug || e.villeSlug === villeSlug) &&
      Math.abs(e.latitude - lat) < SEUIL_PROXIMITE &&
      Math.abs(e.longitude - lng) < SEUIL_PROXIMITE
    ) {
      return true;
    }
  }
  for (const sp of espaces) {
    if (normaliserNom(sp.nom) === nomNorm) return true;
    if (
      lat !== null &&
      lng !== null &&
      (!villeSlug || sp.villeSlug === villeSlug) &&
      Math.abs(sp.latitude - lat) < SEUIL_PROXIMITE &&
      Math.abs(sp.longitude - lng) < SEUIL_PROXIMITE
    ) {
      return true;
    }
  }
  return false;
}

//ms comment : Scores a discovered Montreal map venue by nightlife relevance
function scoreLieuDecouvert(d: LieuDecouvertEntree): number {
  let score = 0;
  if (MOTIF_LIEU_NUIT.test(d.nom)) score += 4;
  if (d.origine === 'osm') score += 2;
  if (d.adresse) score += 1;
  return score;
}

//ms comment : Combines Wikidata Quebec clubs and scored Montreal map venues into clean proposals
export function extrairePropositionsLieux(
  decouverts: readonly LieuDecouvertEntree[],
  wdBindings: readonly LigneWikidata[],
  existants: readonly ExistantAtlas[],
  espaces: readonly EspaceExistant[],
  limite = 10
): PropositionGratuite[] {
  const resultat: PropositionGratuite[] = [];
  const vusIds = new Set<string>();
  const vusDomaines = new Set<string>();

  for (const row of wdBindings) {
    const brutNom = row.itemLabel?.value?.trim() ?? '';
    const brutSite = row.site?.value?.trim() ?? '';
    const desc = nettoyerTexte(row.descFr?.value ?? row.descEn?.value ?? '');
    if (!brutNom || MOTIF_QID.test(brutNom)) continue;
    const source = enHttps(brutSite);
    if (!source) continue;
    if (MOTIF_HORS_SUJET.test(`${brutNom} ${desc} ${source}`)) continue;

    const nom = nettoyerTexte(brutNom);
    const domaine = domaineDe(source);
    if (domaine && vusDomaines.has(domaine)) continue;
    if (estLieuDejaConnu(nom, null, null, null, source, existants, espaces)) continue;

    const id = identifiantProposition('lieu', nom);
    if (vusIds.has(id)) continue;

    const brutVille = row.villeLabel?.value?.trim() ?? '';
    const ville = brutVille && !MOTIF_QID.test(brutVille) ? nettoyerTexte(brutVille) : 'Montreal';
    const pourquoi = desc
      ? nettoyerTexte(`Lieu ou club du Quebec (Wikidata) : ${desc}`)
      : 'Club ou salle de spectacle du Quebec actif sur Wikidata.';

    vusIds.add(id);
    if (domaine) vusDomaines.add(domaine);
    resultat.push({ id, categorie: 'lieu', nom, ville, pays: 'Canada', pourquoi, source, garde: null });
    if (resultat.length >= limite) return resultat;
  }

  const tries = [...decouverts]
    .filter((d) => d.villeSlug === 'montreal-ca' && d.nom && !MOTIF_HORS_SUJET.test(`${d.nom} ${d.source}`))
    .filter((d) => /^https:\/\//i.test(d.source))
    .filter((d) => !estLieuDejaConnu(d.nom, d.villeSlug, d.latitude, d.longitude, d.source, existants, espaces))
    .sort((a, b) => scoreLieuDecouvert(b) - scoreLieuDecouvert(a) || a.nom.localeCompare(b.nom));

  for (const d of tries) {
    const nom = nettoyerTexte(d.nom);
    const id = identifiantProposition('lieu', nom);
    if (vusIds.has(id)) continue;
    const origineLabel = d.origine === 'osm' ? 'OpenStreetMap' : 'Google Maps';
    const pourquoi = d.adresse
      ? nettoyerTexte(`Repere sur ${origineLabel} a Montreal (${d.adresse}), absent de l'atlas principal.`)
      : nettoyerTexte(`Repere sur ${origineLabel} a Montreal, absent de l'atlas principal.`);

    vusIds.add(id);
    resultat.push({ id, categorie: 'lieu', nom, ville: 'Montreal', pays: 'Canada', pourquoi, source: d.source, garde: null });
    if (resultat.length >= limite) break;
  }

  return resultat;
}

//ms comment : Builds the verified Wikidata SPARQL query for notable active electronic music festivals
export function requeteFestivalsWikidata(): string {
  return `SELECT DISTINCT ?item ?itemLabel ?site ?villeLabel ?paysLabel ?debut ?sitelinks WHERE {
  {
    ?item wdt:P31 wd:Q131321883 .
  } UNION {
    VALUES ?genre { wd:Q9778 wd:Q170611 wd:Q20502 wd:Q851213 wd:Q170435 wd:Q622871 wd:Q188994 wd:Q20474 wd:Q217597 wd:Q388906 wd:Q193207 wd:Q598593 wd:Q874038 wd:Q1430587 wd:Q663519 wd:Q1165777 }
    ?item wdt:P31 wd:Q868557 .
    ?item wdt:P136 ?genre .
  }
  ?item wdt:P856 ?site .
  FILTER NOT EXISTS { ?item wdt:P576 ?end }
  OPTIONAL { ?item wdt:P276 ?ville }
  OPTIONAL { ?item wdt:P17 ?pays }
  OPTIONAL { ?item wdt:P571 ?debut }
  OPTIONAL { ?item wikibase:sitelinks ?sitelinks }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
} ORDER BY DESC(?sitelinks) LIMIT 200`;
}

//ms comment : Builds the Wikidata SPARQL query for notable electronic music subgenres with Wikipedia pages
export function requeteStylesWikidata(): string {
  return `SELECT DISTINCT ?item ?itemLabel ?descFr ?descEn ?article ?sitelinks WHERE {
  ?item wdt:P279+ wd:Q9778 .
  ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> .
  OPTIONAL { ?item wikibase:sitelinks ?sitelinks }
  OPTIONAL { ?item schema:description ?descFr . FILTER(LANG(?descFr) = "fr") }
  OPTIONAL { ?item schema:description ?descEn . FILTER(LANG(?descEn) = "en") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,fr". }
} ORDER BY DESC(?sitelinks) LIMIT 300`;
}

//ms comment : Builds the fast Wikidata SPARQL query for active Montreal and Quebec nightclubs and music venues
export function requeteClubsQuebecWikidata(): string {
  return `SELECT DISTINCT ?item ?itemLabel ?site ?villeLabel ?descFr ?descEn WHERE {
  VALUES ?type { wd:Q622425 wd:Q8719053 }
  VALUES ?ville { wd:Q340 wd:Q2145 }
  ?item wdt:P31 ?type .
  ?item wdt:P131 ?ville .
  ?item wdt:P856 ?site .
  FILTER NOT EXISTS { ?item wdt:P576 ?end }
  OPTIONAL { ?item schema:description ?descFr . FILTER(LANG(?descFr) = "fr") }
  OPTIONAL { ?item schema:description ?descEn . FILTER(LANG(?descEn) = "en") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "fr,en". }
} LIMIT 60`;
}

//ms comment : Executes a Wikidata SPARQL SELECT query with retries on temporary errors
export async function executerSparql(query: string): Promise<LigneWikidata[]> {
  for (let essai = 0; essai < 3; essai += 1) {
    const r = await fetch(`${ENDPOINT_WIKIDATA}?format=json&query=${encodeURIComponent(query)}`, {
      signal: AbortSignal.timeout(20_000),
      headers: {
        'User-Agent': AGENT,
        Accept: 'application/sparql-results+json',
      },
    }).catch(() => null);
    if (r?.ok) {
      const json = (await r.json()) as { results?: { bindings?: LigneWikidata[] } };
      return json.results?.bindings ?? [];
    }
    if (r && (r.status === 429 || r.status === 500 || r.status === 503 || r.status === 504)) {
      await new Promise((resolve) => setTimeout(resolve, 2000 * (essai + 1)));
      continue;
    }
    throw new Error(`Wikidata HTTP ${r?.status ?? 'reseau'}`);
  }
  throw new Error('Wikidata indisponible apres 3 tentatives');
}

//ms comment : Checks whether a public HTTPS URL responds on the same domain and optionally returns its HTML
export async function verifierSite(url: string, timeoutMs = 10_000): Promise<{ ok: boolean; urlFinale: string; html: string | null }> {
  const cible = enHttps(url);
  if (!cible) return { ok: false, urlFinale: url, html: null };
  const domaineDepart = domaineDe(cible);
  try {
    const r = await fetch(cible, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': AGENT },
    });
    const urlFinale = r.url?.startsWith('https://') ? r.url : cible;
    const domaineFinal = domaineDe(urlFinale);
    if (domaineDepart && domaineFinal && domaineFinal !== domaineDepart) {
      return { ok: false, urlFinale, html: null };
    }
    const ok = r.status < 400 || r.status === 403;
    const html = r.ok ? await r.text() : null;
    return { ok, urlFinale, html };
  } catch {
    return { ok: false, urlFinale: cible, html: null };
  }
}
