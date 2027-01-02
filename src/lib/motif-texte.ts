/*ms comment : Readable plain-text drum patterns, top-30 style IDs and answer-first SEO helpers (ADR-162) */
import type { Motif } from './rythmes.ts';

//ms comment : Top 30 highest-search electronic music genre IDs present in corpus.json and rythmes.json
export const TOP_30_STYLES: ReadonlySet<string> = new Set([
  'detroittechno',
  'hardtechno',
  'melodictechno',
  'minimaltechno',
  'dubtechno',
  'industrialtechno',
  'chicagohouse',
  'usdeephouse',
  'techhouse',
  'acidhouse',
  'afrohouse',
  'progressivehouse',
  'frenchhouse',
  'drumandbass',
  'jungle',
  'breakbeat',
  'dubstep',
  'ukgarage',
  'trance',
  'psychedelictrance',
  'progressivetrance',
  'upliftingtrance',
  'ambientgenre',
  'idm',
  'downtempogenre',
  'triphop',
  'electromodern',
  'synthwave',
  'disco',
  'nudisco',
  'italodisco',
  'gabber',
  'hardstyle',
]);

//ms comment : Canonical representative genre ID for each of the 14 style families
export const FAMILLE_MOTIF_ID: Readonly<Record<string, string>> = {
  techno: 'detroittechno',
  house: 'chicagohouse',
  minimal: 'minimaltechno',
  trance: 'trance',
  psy: 'psychedelictrance',
  breaks: 'drumandbass',
  bass: 'dubstep',
  disco: 'disco',
  electro: 'electromodern',
  hardcore: 'gabber',
  ambient: 'ambientgenre',
  downtempo: 'downtempogenre',
  industrial: 'industrial',
  roots: 'funk',
};

//ms comment : Formats a beat ruler header matching the step grouping of a bar
function enteteTemps(pas: number, parTemps: number): string {
  const groupes: string[] = [];
  const totalTemps = Math.ceil(pas / parTemps);
  for (let t = 0; t < totalTemps; t++) {
    const label = String((t % 4) + 1);
    groupes.push(label.padEnd(parTemps, '.'));
  }
  return groupes.join(' ');
}

//ms comment : Formats a drum pattern as an aligned plain-text grid readable by humans and search engines
export function formaterMotifTexte(motif: Motif, langue: 'fr' | 'en'): string {
  const parTemps = motif.pas === 12 ? 3 : 4;
  const largeur = Math.max(4, ...motif.pistes.map((p) => p[langue].length));
  const entete = `${''.padEnd(largeur)}  ${enteteTemps(motif.pas, parTemps)}`;
  const lignes = motif.pistes.map((p) => {
    const cases = p.pas.map((v) => (v === 2 ? 'X' : v === 1 ? 'x' : '.'));
    const groupes: string[] = [];
    for (let i = 0; i < cases.length; i += parTemps) groupes.push(cases.slice(i, i + parTemps).join(''));
    return `${p[langue].padEnd(largeur)}  ${groupes.join(' ')}`;
  });
  return [entete, ...lignes].join('\n');
}

//ms comment : Returns the plain-text legend explaining step symbols
export function legendeMotifTexte(langue: 'fr' | 'en'): string {
  return langue === 'fr'
    ? 'X = frappe accentuée, x = frappe douce, . = silence'
    : 'X = accent, x = soft hit, . = rest';
}

//ms comment : Extracts a short origin snippet from rythmes.json racine without inventing facts
export function extraireOrigineCourte(racine: string | undefined): string {
  if (!racine) return '';
  const propre = racine.trim().replace(/\s+/g, ' ');
  const idx = propre.indexOf(':');
  const tete = (idx > 0 ? propre.slice(0, idx) : propre).trim().replace(/[.,;:]+$/, '');
  if (tete.length <= 65) return tete;
  const coupe = tete.slice(0, 62);
  const espace = coupe.lastIndexOf(' ');
  return `${(espace > 30 ? coupe.slice(0, espace) : coupe).trim()}...`;
}

//ms comment : Builds an answer-first SEO document title for a style page with BPM and SONAA at the end
export function titreStyleSeo(
  label: string,
  bpm: readonly [number, number] | null | undefined,
  langue: 'fr' | 'en',
  estTop30: boolean
): string {
  const tempo = bpm && bpm.length === 2 ? ` (${bpm[0]}-${bpm[1]} BPM)` : '';
  if (langue === 'en') {
    return estTop30
      ? `${label}${tempo}: drum pattern, history & tracks · SONAA`
      : `${label}${tempo}: history, tracks & production · SONAA`;
  }
  return estTop30
    ? `${label}${tempo} : motif de batterie, histoire et morceaux · SONAA`
    : `${label}${tempo} : histoire, morceaux et production · SONAA`;
}
