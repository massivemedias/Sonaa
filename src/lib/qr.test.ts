import { describe, expect, it } from 'vitest';
import { QR_MAX_OCTETS, matriceQR } from './qr.ts';

/* La grille a ete comparee, masque pour masque, a celle de la bibliotheque
   segno (Python) le 7 decembre 2026 : identique, a un octet de bourrage
   pres que segno ajoute en trop. Ces tests gardent la forme. */
//ms comment : Checks the QR codes
describe('matriceQR', () => {
  const m = matriceQR('https://sonaa.ca/#/billet/0123456789abcdef01234567');
  it('version 4 : 33 modules de cote', () => {
    expect(m).toHaveLength(33);
    m.forEach((l) => expect(l).toHaveLength(33));
  });
  it('les trois reperes sont a leur place', () => {
    for (const [x, y] of [[0, 0], [26, 0], [0, 26]] as const) {
      expect(m[y]?.[x]).toBe(true);
      expect(m[y + 1]?.[x + 1]).toBe(false);
      expect(m[y + 3]?.[x + 3]).toBe(true);
    }
  });
  it('la ligne de synchronisation alterne', () => {
    for (let i = 8; i < 25; i++) expect(m[6]?.[i]).toBe(i % 2 === 0);
  });
  it('le module noir fixe', () => {
    expect(m[25]?.[8]).toBe(true);
  });
  it('refuse un texte trop long', () => {
    expect(() => matriceQR('x'.repeat(QR_MAX_OCTETS + 1))).toThrow();
  });
});
