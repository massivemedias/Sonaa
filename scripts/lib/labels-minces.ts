/*ms comment : One rule for near-empty label pages, shared by the pre-render and the audit (ADR-161, lot 2) */
import type { FicheLabel } from '../../src/lib/labels.ts';

//ms comment : Shortest hand-written text, in characters, that earns a page its place in search engines
const TEXTE_MIN_LABEL = 120;
//ms comment : Number of recent releases that makes a page useful even without a text
const SORTIES_MIN_LABEL = 3;

//ms comment : Detects template-generated French sentences that say nothing specific about a label
const estGabaritLabel = (s: string | null | undefined): boolean =>
  /^Label de musique électronique (?:basé(?:e|s)?\s|indépendant\b)/.test((s ?? '').trim());

//ms comment : True when a label page has no real text, no known release and no track in the atlas
export function estLabelMince(
  f: Pick<FicheLabel, 'resume' | 'profil' | 'sorties' | 'recentes'>,
  nbMorceaux: number
): boolean {
  if (f.sorties.length > 0 || nbMorceaux > 0) return false;
  if ((f.recentes?.length ?? 0) >= SORTIES_MIN_LABEL) return false;
  return [f.resume.fr, f.resume.en, f.profil].every(
    (t) => estGabaritLabel(t) || (t ?? '').trim().length < TEXTE_MIN_LABEL
  );
}
