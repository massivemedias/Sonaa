/*ms comment : Lightweight slug and route helpers for 2027 festival pages by country and month (ADR-162) */

//ms comment : Country or month filter represented by a 2027 festivals URL segment
export type FiltreFestivals2027 =
  | { readonly genre: 'pays'; readonly code: string }
  | { readonly genre: 'mois'; readonly mois: string };

//ms comment : Slug and display names for a month in French and English
export interface Mois2027Def {
  //ms comment : ISO month prefix (YYYY-MM)
  readonly mois: string;
  //ms comment : French URL slug
  readonly slugFr: string;
  //ms comment : English URL slug
  readonly slugEn: string;
  //ms comment : French month name
  readonly nomFr: string;
  //ms comment : English month name
  readonly nomEn: string;
}

//ms comment : Slug and display names for a country with 2027 festivals
export interface Pays2027Def {
  //ms comment : ISO 3166-1 alpha-2 country code
  readonly code: string;
  //ms comment : French URL slug
  readonly slugFr: string;
  //ms comment : English URL slug
  readonly slugEn: string;
  //ms comment : French country name
  readonly nomFr: string;
  //ms comment : English country name
  readonly nomEn: string;
}

//ms comment : All twelve months of 2027 for slug resolution
export const MOIS_2027: readonly Mois2027Def[] = [
  { mois: '2027-01', slugFr: 'janvier', slugEn: 'january', nomFr: 'Janvier 2027', nomEn: 'January 2027' },
  { mois: '2027-02', slugFr: 'fevrier', slugEn: 'february', nomFr: 'Février 2027', nomEn: 'February 2027' },
  { mois: '2027-03', slugFr: 'mars', slugEn: 'march', nomFr: 'Mars 2027', nomEn: 'March 2027' },
  { mois: '2027-04', slugFr: 'avril', slugEn: 'april', nomFr: 'Avril 2027', nomEn: 'April 2027' },
  { mois: '2027-05', slugFr: 'mai', slugEn: 'may', nomFr: 'Mai 2027', nomEn: 'May 2027' },
  { mois: '2027-06', slugFr: 'juin', slugEn: 'june', nomFr: 'Juin 2027', nomEn: 'June 2027' },
  { mois: '2027-07', slugFr: 'juillet', slugEn: 'july', nomFr: 'Juillet 2027', nomEn: 'July 2027' },
  { mois: '2027-08', slugFr: 'aout', slugEn: 'august', nomFr: 'Août 2027', nomEn: 'August 2027' },
  { mois: '2027-09', slugFr: 'septembre', slugEn: 'september', nomFr: 'Septembre 2027', nomEn: 'September 2027' },
  { mois: '2027-10', slugFr: 'octobre', slugEn: 'october', nomFr: 'Octobre 2027', nomEn: 'October 2027' },
  { mois: '2027-11', slugFr: 'novembre', slugEn: 'november', nomFr: 'Novembre 2027', nomEn: 'November 2027' },
  { mois: '2027-12', slugFr: 'decembre', slugEn: 'december', nomFr: 'Décembre 2027', nomEn: 'December 2027' },
];

//ms comment : Country slugs for countries with at least 5 verified 2027 electronic festivals
export const PAYS_2027_SLUGS: readonly Pays2027Def[] = [
  { code: 'NL', slugFr: 'pays-bas', slugEn: 'netherlands', nomFr: 'Pays-Bas', nomEn: 'Netherlands' },
  { code: 'DE', slugFr: 'allemagne', slugEn: 'germany', nomFr: 'Allemagne', nomEn: 'Germany' },
  { code: 'GB', slugFr: 'royaume-uni', slugEn: 'united-kingdom', nomFr: 'Royaume-Uni', nomEn: 'United Kingdom' },
  { code: 'CA', slugFr: 'canada', slugEn: 'canada', nomFr: 'Canada', nomEn: 'Canada' },
  { code: 'ES', slugFr: 'espagne', slugEn: 'spain', nomFr: 'Espagne', nomEn: 'Spain' },
  { code: 'US', slugFr: 'etats-unis', slugEn: 'united-states', nomFr: 'États-Unis', nomEn: 'United States' },
  { code: 'FR', slugFr: 'france', slugEn: 'france', nomFr: 'France', nomEn: 'France' },
  { code: 'BE', slugFr: 'belgique', slugEn: 'belgium', nomFr: 'Belgique', nomEn: 'Belgium' },
  { code: 'HR', slugFr: 'croatie', slugEn: 'croatia', nomFr: 'Croatie', nomEn: 'Croatia' },
];

//ms comment : Looks up a month definition by YYYY-MM code
export function moisDefParCode(mois: string): Mois2027Def | undefined {
  return MOIS_2027.find((m) => m.mois === mois);
}

//ms comment : Looks up a country definition by ISO code
export function paysDefParCode(code: string): Pays2027Def | undefined {
  return PAYS_2027_SLUGS.find((p) => p.code === code.toUpperCase());
}

//ms comment : Parses a URL segment under /festivals/2027/<segment>/ into a country or month filter
export function filtre2027DuSegment(segment: string): FiltreFestivals2027 | null {
  const s = segment.toLowerCase();
  const pays = PAYS_2027_SLUGS.find((p) => p.slugFr === s || p.slugEn === s);
  if (pays) return { genre: 'pays', code: pays.code };
  const mois = MOIS_2027.find((m) => m.slugFr === s || m.slugEn === s);
  if (mois) return { genre: 'mois', mois: mois.mois };
  return null;
}

//ms comment : Builds the canonical relative path for a 2027 festival filter in French or English
export function cheminFestival2027(filtre: FiltreFestivals2027, langue: 'fr' | 'en'): string {
  const prefixe = langue === 'en' ? '/en' : '';
  if (filtre.genre === 'pays') {
    const p = paysDefParCode(filtre.code);
    if (!p) return `${prefixe}/festivals/`;
    return `${prefixe}/festivals/2027/${langue === 'en' ? p.slugEn : p.slugFr}/`;
  }
  const m = moisDefParCode(filtre.mois);
  if (!m) return `${prefixe}/festivals/`;
  return `${prefixe}/festivals/2027/${langue === 'en' ? m.slugEn : m.slugFr}/`;
}
