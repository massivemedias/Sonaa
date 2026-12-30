import { describe, expect, it } from 'vitest';
import { betaFinie, dernierJour, finApres } from './beta-admin.ts';

describe('la fin de la beta', () => {
  it('le 29 janvier finit a minuit a Montreal, comme dans le logiciel', () => {
    expect(finApres('2027-01-29')).toBe('2027-01-30T05:00:00.000Z');
    expect(new Date('2027-01-30T05:00:00Z').getTime()).toBe(1801285200000);
  });
  it('suit le changement d’heure et revient au meme jour', () => {
    expect(finApres('2027-07-01')).toBe('2027-07-02T04:00:00.000Z');
    for (const j of ['2027-01-29', '2027-03-13', '2027-03-14', '2027-11-06', '2027-11-07', '2027-12-31']) expect(dernierJour(finApres(j) ?? '')).toBe(j);
  });
  it('refuse une date vide', () => expect(finApres('')).toBeNull());
  it('est finie quand on l’eteint ou quand sa date passe', () => {
    const r = { fin: '2027-01-30T05:00:00Z', eteinte: false, version_min: 0, message_fr: '', message_en: '', bouton_fr: '', bouton_en: '', lien: '' };
    expect(betaFinie(r, 1801285199999)).toBe(false);
    expect(betaFinie(r, 1801285200000)).toBe(true);
    expect(betaFinie({ ...r, eteinte: true }, 0)).toBe(true);
  });
});
