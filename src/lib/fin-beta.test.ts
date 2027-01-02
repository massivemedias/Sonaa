import { describe, expect, it } from 'vitest';
import { FIN_PREVUE, joursDeBeta, lireFin } from './fin-beta.ts';

describe('le decompte de la beta', () => {
  it('compte 32 jours du 2 janvier au 2 fevrier, heure de Montreal', () => {
    expect(joursDeBeta(FIN_PREVUE, Date.parse('2027-01-01T12:00:00-05:00'))).toBe(32);
    expect(joursDeBeta(FIN_PREVUE, Date.parse('2027-01-02T14:00:00-05:00'))).toBe(32);
    expect(joursDeBeta(FIN_PREVUE, Date.parse('2027-01-03T00:00:01-05:00'))).toBe(31);
    expect(joursDeBeta(FIN_PREVUE, Date.parse('2027-02-02T23:59:00-05:00'))).toBe(1);
    expect(joursDeBeta(FIN_PREVUE, Date.parse('2027-02-03T00:00:00-05:00'))).toBe(0);
  });
  it('lit la base, et eteinte veut dire finie', () => {
    expect(lireFin({ fermee: false, fin: 9 }, 5)).toBe(9);
    expect(lireFin({ fermee: true, fin: 9 }, 5)).toBe(5);
    expect(lireFin(null, 5)).toBeNull();
    expect(lireFin({ fin: 'demain' }, 5)).toBeNull();
  });
});
