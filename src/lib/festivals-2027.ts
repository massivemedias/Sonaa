/*ms comment : Verified 2027 festival groupings by country and month with minimum threshold of 5 (ADR-162) */
import { LIEUX_ET_FESTIVALS, PAYS_LIEUX, type LieuOuFestival } from '../data/lieux-et-festivals.ts';
import { moisDefParCode, paysDefParCode, type Mois2027Def, type Pays2027Def } from './festivals-2027-chemins.ts';

//ms comment : Minimum number of verified 2027 festivals required to emit a country or month page
export const SEUIL_FESTIVALS_2027 = 5;

//ms comment : Country bucket with verified 2027 dates and remaining festivals awaiting dates
export interface GroupePays2027 {
  //ms comment : Country slug and display metadata
  readonly def: Pays2027Def;
  //ms comment : Active festivals with a verified 2027 start date, sorted chronologically
  readonly datesVerifiees: readonly LieuOuFestival[];
  //ms comment : Other active festivals in the same country without a confirmed 2027 date
  readonly datesAVenir: readonly LieuOuFestival[];
}

//ms comment : Month bucket containing active festivals starting in that 2027 month
export interface GroupeMois2027 {
  //ms comment : Month slug and display metadata
  readonly def: Mois2027Def;
  //ms comment : Active festivals with a verified start date in this month, sorted chronologically
  readonly datesVerifiees: readonly LieuOuFestival[];
}

//ms comment : Returns whether a festival is active and has a verified 2027 edition
const estFestival2027 = (f: LieuOuFestival): boolean =>
  f.type === 'festival' && !f.inactif && Boolean(f.prochaineEdition?.debut?.startsWith('2027-'));

//ms comment : Sorts two dated festivals chronologically then by capacity descending
const parDatePuisCapacite = (a: LieuOuFestival, b: LieuOuFestival): number =>
  (a.prochaineEdition?.debut ?? '').localeCompare(b.prochaineEdition?.debut ?? '') || b.capacite - a.capacite;

//ms comment : Returns countries reaching at least 5 verified 2027 electronic festivals
export function paysFestivals2027(): GroupePays2027[] {
  const actifs = LIEUX_ET_FESTIVALS.filter((l) => l.type === 'festival' && !l.inactif);
  const resultats: GroupePays2027[] = [];
  for (const p of PAYS_LIEUX) {
    const def = paysDefParCode(p.code);
    if (!def) continue;
    const duPays = actifs.filter((f) => f.paysCode === p.code);
    const datesVerifiees = duPays.filter(estFestival2027).sort(parDatePuisCapacite);
    if (datesVerifiees.length < SEUIL_FESTIVALS_2027) continue;
    const idsVerifies = new Set(datesVerifiees.map((f) => f.id));
    const datesAVenir = duPays.filter((f) => !idsVerifies.has(f.id)).sort((a, b) => b.capacite - a.capacite);
    resultats.push({ def, datesVerifiees, datesAVenir });
  }
  return resultats.sort((a, b) => b.datesVerifiees.length - a.datesVerifiees.length);
}

//ms comment : Returns 2027 months reaching at least 5 verified electronic festivals
export function moisFestivals2027(): GroupeMois2027[] {
  const dates2027 = LIEUX_ET_FESTIVALS.filter(estFestival2027);
  const parMois = new Map<string, LieuOuFestival[]>();
  for (const f of dates2027) {
    const m = f.prochaineEdition?.debut?.slice(0, 7);
    if (!m) continue;
    parMois.set(m, [...(parMois.get(m) ?? []), f]);
  }
  const resultats: GroupeMois2027[] = [];
  for (const [mois, liste] of [...parMois.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (liste.length < SEUIL_FESTIVALS_2027) continue;
    const def = moisDefParCode(mois);
    if (!def) continue;
    resultats.push({ def, datesVerifiees: [...liste].sort(parDatePuisCapacite) });
  }
  return resultats;
}
