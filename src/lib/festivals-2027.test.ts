/*ms comment : Unit tests for 2027 festival groupings and FR/EN slug round-trips (ADR-162) */
import { describe, expect, it } from 'vitest';
import { SEUIL_FESTIVALS_2027, moisFestivals2027, paysFestivals2027 } from './festivals-2027.ts';
import { cheminFestival2027, filtre2027DuSegment } from './festivals-2027-chemins.ts';

describe('festivals-2027', () => {
  it('only emits countries with at least 5 verified 2027 festivals', () => {
    const pays = paysFestivals2027();
    expect(pays.length).toBeGreaterThanOrEqual(9);
    for (const g of pays) {
      expect(g.datesVerifiees.length).toBeGreaterThanOrEqual(SEUIL_FESTIVALS_2027);
      const fr = cheminFestival2027({ genre: 'pays', code: g.def.code }, 'fr');
      const en = cheminFestival2027({ genre: 'pays', code: g.def.code }, 'en');
      expect(filtre2027DuSegment(fr.split('/').filter(Boolean).pop() ?? '')).toEqual({ genre: 'pays', code: g.def.code });
      expect(filtre2027DuSegment(en.split('/').filter(Boolean).pop() ?? '')).toEqual({ genre: 'pays', code: g.def.code });
    }
    expect(pays.some((g) => g.def.code === 'IT')).toBe(false);
  });

  it('only emits months with at least 5 verified 2027 festivals', () => {
    const mois = moisFestivals2027();
    expect(mois.length).toBeGreaterThanOrEqual(8);
    for (const g of mois) {
      expect(g.datesVerifiees.length).toBeGreaterThanOrEqual(SEUIL_FESTIVALS_2027);
      const fr = cheminFestival2027({ genre: 'mois', mois: g.def.mois }, 'fr');
      const en = cheminFestival2027({ genre: 'mois', mois: g.def.mois }, 'en');
      expect(filtre2027DuSegment(fr.split('/').filter(Boolean).pop() ?? '')).toEqual({ genre: 'mois', mois: g.def.mois });
      expect(filtre2027DuSegment(en.split('/').filter(Boolean).pop() ?? '')).toEqual({ genre: 'mois', mois: g.def.mois });
    }
    expect(mois.some((g) => g.def.mois === '2027-01')).toBe(false);
    expect(mois.some((g) => g.def.mois === '2027-12')).toBe(false);
  });
});
