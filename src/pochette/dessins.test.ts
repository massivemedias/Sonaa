import { describe, expect, it } from 'vitest';
import { FIGURES, NOMS_DES_FONDS, hasard, lirePhrase, proposer } from './dessins.ts';

//ms comment : Checks the helper that draws covers
describe('lirePhrase', () => {
  it('lit une phrase en francais, avec ses accents', () => {
    const lu = lirePhrase('Un coucher de soleil, la nuit, sur la mer');
    expect(lu.figures).toEqual(['soleil', 'vagues']);
    expect(lu.fonds).toContain('nuit');
    expect(lirePhrase('été').figures).toContain('soleil');
  });
  it('lit une phrase en anglais, et rend vide ce qui ne dit rien', () => {
    expect(lirePhrase('a deep tunnel in the forest').figures).toEqual(['collines', 'tunnel']);
    expect(lirePhrase('xyz')).toEqual({ figures: [], fonds: [] });
  });
});

describe('proposer', () => {
  it('refait les memes propositions avec la meme graine, et d autres avec une autre', () => {
    const p = proposer(7, 6, '', null, null);
    expect(proposer(7, 6, '', null, null)).toEqual(p);
    expect(proposer(8, 6, '', null, null)).not.toEqual(p);
    expect(new Set(p.map((x) => x.figure)).size).toBe(6);
  });
  it('obeit au choix de la personne avant sa phrase', () => {
    for (const p of proposer(3, 6, 'mer', 'disque', 'creme')) {
      expect(p.figure).toBe('disque');
      expect(p.fond).toBe('creme');
    }
  });
  it('ne tire que des figures et des fonds connus', () => {
    for (let g = 1; g < 60; g++)
      for (const p of proposer(g, 6, '', null, null)) {
        expect(FIGURES).toContain(p.figure);
        expect(NOMS_DES_FONDS).toContain(p.fond);
      }
  });
});

it('hasard rend toujours entre 0 et 1', () => {
  const h = hasard(0);
  for (let i = 0; i < 1000; i++) {
    const v = h();
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThan(1);
  }
});
