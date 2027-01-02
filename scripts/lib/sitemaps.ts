/*ms comment : Content-hashed lastmod dates, split sitemaps, sitemap index and incremental IndexNow (ADR-161) */
import { createHash } from 'node:crypto';

//ms comment : Sitemap shard categories mirroring the main sections of the site
export type CategorieSitemap =
  | 'studio'
  | 'styles'
  | 'festivals'
  | 'clubs'
  | 'soirees'
  | 'labels'
  | 'machines'
  | 'autres';

//ms comment : Fixed ordering of child sitemap files emitted beside sitemap.xml
export const CATEGORIES_SITEMAP: readonly CategorieSitemap[] = [
  'studio',
  'styles',
  'festivals',
  'clubs',
  'soirees',
  'labels',
  'machines',
  'autres',
];

//ms comment : Escapes characters reserved in XML attributes and text nodes
function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

//ms comment : Maps a French or English site path to its dedicated sitemap category
export function categorieSitemap(chemin: string): CategorieSitemap {
  const nu = chemin === '/en' || chemin === '/en/' ? '/' : chemin.replace(/^\/en(?=\/)/, '');
  if (nu.startsWith('/studio/')) return 'studio';
  if (nu.startsWith('/styles/')) return 'styles';
  if (nu.startsWith('/festivals/')) return 'festivals';
  if (nu.startsWith('/clubs/')) return 'clubs';
  if (nu.startsWith('/soirees/')) return 'soirees';
  if (nu.startsWith('/labels/')) return 'labels';
  if (nu.startsWith('/news/marques/')) return 'machines';
  return 'autres';
}

//ms comment : Computes a stable short SHA-1 fingerprint of a page title, description and body HTML
export function empreinteContenu(titre: string, description: string, corps: string): string {
  return createHash('sha1')
    .update(titre)
    .update('\0')
    .update(description)
    .update('\0')
    .update(corps)
    .digest('hex')
    .slice(0, 12);
}

//ms comment : Persisted map of URL path to [contentHash, lastModifiedDate]
export type TableEmpreintes = Readonly<Record<string, readonly [hash: string, date: string]>>;

//ms comment : Raw indexable page entry before computing its real lastmod date
export interface EntreeBruteSitemap {
  //ms comment : Canonical relative path (starts and ends with slash)
  readonly chemin: string;
  //ms comment : Stable content fingerprint
  readonly hashContenu: string;
  //ms comment : Language tag when the page is an English twin
  readonly langue?: 'en' | undefined;
  //ms comment : Twin path in the other language for hreflang
  readonly alterne?: string | undefined;
}

//ms comment : Indexable sitemap entry annotated with its resolved lastmod date
export interface EntreeSitemap extends EntreeBruteSitemap {
  //ms comment : ISO day (YYYY-MM-DD) when the content fingerprint last changed
  readonly lastmod: string;
}

//ms comment : Output of comparing current content fingerprints against the previously published map
export interface ResultatDiffSitemap {
  //ms comment : Entries carrying their real lastmod date
  readonly entreesAvecDate: EntreeSitemap[];
  //ms comment : Updated fingerprint table to persist for the next build
  readonly empreintes: Record<string, [string, string]>;
  //ms comment : Only newly added or content-changed URLs (empty on bootstrap)
  readonly urlsChangees: string[];
  //ms comment : True when no prior fingerprint table was available
  readonly bootstrap: boolean;
}

//ms comment : Computes real per-URL lastmod dates and incremental changed URL list
export function calculerLastmodEtDiff(
  entrees: readonly EntreeBruteSitemap[],
  precedents: TableEmpreintes,
  aujourdhui: string
): ResultatDiffSitemap {
  const bootstrap = Object.keys(precedents).length === 0;
  const entreesAvecDate: EntreeSitemap[] = [];
  const empreintes: Record<string, [string, string]> = {};
  const urlsChangees: string[] = [];

  for (const e of entrees) {
    const avant = precedents[e.chemin];
    const inchange = Boolean(avant && avant[0] === e.hashContenu && /^\d{4}-\d{2}-\d{2}$/.test(avant[1]));
    const lastmod = inchange && avant ? avant[1] : aujourdhui;
    entreesAvecDate.push({ ...e, lastmod });
    empreintes[e.chemin] = [e.hashContenu, lastmod];
    if (!bootstrap && !inchange) urlsChangees.push(e.chemin);
  }

  return { entreesAvecDate, empreintes, urlsChangees, bootstrap };
}

//ms comment : Serializes hreflang alternate link tags for a sitemap URL entry
function liensHreflang(e: EntreeSitemap, origine: string): string {
  if (e.chemin === '/') {
    return (
      `<xhtml:link rel="alternate" hreflang="en" href="${xmlEscape(origine + '/en/')}"/>` +
      `<xhtml:link rel="alternate" hreflang="fr" href="${xmlEscape(origine + '/')}"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(origine + '/')}"/>`
    );
  }
  if (!e.alterne) return '';
  const autreLangue = e.langue === 'en' ? 'fr' : 'en';
  const selfLangue = e.langue === 'en' ? 'en' : 'fr';
  const xDefault = e.langue === 'en' ? e.alterne : e.chemin;
  return (
    `<xhtml:link rel="alternate" hreflang="${autreLangue}" href="${xmlEscape(origine + e.alterne)}"/>` +
    `<xhtml:link rel="alternate" hreflang="${selfLangue}" href="${xmlEscape(origine + e.chemin)}"/>` +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(origine + xDefault)}"/>`
  );
}

//ms comment : Builds per-category XML sitemaps and the root sitemapindex XML
export function construireSitemaps(
  entrees: readonly EntreeSitemap[],
  origine: string
): {
  //ms comment : Root sitemap.xml index document
  readonly indexXml: string;
  //ms comment : Child sitemap XML files keyed by filename
  readonly enfants: { readonly fichier: string; readonly categorie: CategorieSitemap; readonly xml: string; readonly compte: number; readonly lastmod: string }[];
} {
  const groupes = new Map<CategorieSitemap, EntreeSitemap[]>();
  for (const cat of CATEGORIES_SITEMAP) groupes.set(cat, []);
  for (const e of entrees) groupes.get(categorieSitemap(e.chemin))?.push(e);

  const enfants: { fichier: string; categorie: CategorieSitemap; xml: string; compte: number; lastmod: string }[] = [];
  for (const cat of CATEGORIES_SITEMAP) {
    const liste = groupes.get(cat) ?? [];
    if (liste.length === 0) continue;
    const fichier = `sitemap-${cat}.xml`;
    let maxDate = '';
    const lignes = liste.map((e) => {
      if (e.lastmod > maxDate) maxDate = e.lastmod;
      return `  <url><loc>${xmlEscape(origine + e.chemin)}</loc><lastmod>${e.lastmod}</lastmod>${liensHreflang(e, origine)}</url>`;
    });
    const xml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
      `${lignes.join('\n')}\n</urlset>\n`;
    enfants.push({ fichier, categorie: cat, xml, compte: liste.length, lastmod: maxDate });
  }

  const indexXml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${enfants
      .map((enf) => `  <sitemap><loc>${xmlEscape(`${origine}/${enf.fichier}`)}</loc><lastmod>${enf.lastmod}</lastmod></sitemap>`)
      .join('\n')}\n</sitemapindex>\n`;

  return { indexXml, enfants };
}

//ms comment : Builds the incremental IndexNow JSON payload containing only changed or new URLs
export function construireIndexNow(
  urlsChangees: readonly string[],
  origine: string,
  cle: string
): {
  //ms comment : Domain host required by IndexNow
  readonly host: string;
  //ms comment : Site verification key
  readonly key: string;
  //ms comment : Public URL of the verification key file
  readonly keyLocation: string;
  //ms comment : Changed or new absolute URLs capped at 10,000
  readonly urlList: string[];
} {
  const hote = new URL(origine).hostname;
  return {
    host: hote,
    key: cle,
    keyLocation: `${origine}/${cle}.txt`,
    urlList: urlsChangees.slice(0, 10000).map((u) => origine + u),
  };
}
