import { describe, expect, it } from 'vitest';
import { editionValable, poserProchaineEdition } from './prochaine-edition.ts';

//ms comment : A small file of festivals for the tests
const FICHIER = ['  {', '    "id": "mutek-montreal",', '    "nom": "MUTEK",', '  },', '  {', '    "id": "igloofest",', '    "prochaineEdition": {"debut": "2026-01-15", "fin": "2026-02-07", "source": "https://a.ca"},', '    "nom": "Igloofest",', '  },'].join('\n');

describe('poserProchaineEdition', () => {
  it('insere la ligne sous l\'id', () => {
    const r = poserProchaineEdition(FICHIER, { id: 'mutek-montreal', debut: '2027-08-24', fin: '2027-08-29', source: 'https://mutek.org' });
    expect(r.pose).toBe(true);
    expect(r.texte.split('\n')[2]).toBe('    "prochaineEdition": {"debut": "2027-08-24", "fin": "2027-08-29", "source": "https://mutek.org"},');
    expect(r.texte.split('\n')).toHaveLength(10);
  });
  it('remplace une edition existante sans ajouter de ligne', () => {
    const r = poserProchaineEdition(FICHIER, { id: 'igloofest', debut: '2027-01-14', fin: '2027-02-06', source: 'https://igloofest.ca' });
    expect(r.texte.split('\n')).toHaveLength(9);
    expect(r.texte).toContain('"debut": "2027-01-14"');
    expect(r.texte).not.toContain('2026-01-15');
  });
  it('ne touche rien pour un id inconnu', () => {
    const r = poserProchaineEdition(FICHIER, { id: 'inconnu', debut: '2027-01-01', fin: '2027-01-02', source: 'https://x.ca' });
    expect(r.pose).toBe(false);
    expect(r.texte).toBe(FICHIER);
  });
});

describe('editionValable', () => {
  const base = { id: 'x', debut: '2027-06-01', fin: '2027-06-03', source: 'https://x.ca/2027' };
  it('accepte une edition a venir', () => expect(editionValable(base, '2026-11-28')).toBe(true));
  it('refuse une edition finie', () => expect(editionValable({ ...base, fin: '2026-11-01', debut: '2026-10-30' }, '2026-11-28')).toBe(false));
  it('refuse des dates inversees', () => expect(editionValable({ ...base, fin: '2027-05-01' }, '2026-11-28')).toBe(false));
  it('refuse une source non https', () => expect(editionValable({ ...base, source: 'http://x.ca' }, '2026-11-28')).toBe(false));
  it('refuse une date a plus de deux ans', () => expect(editionValable({ ...base, debut: '2029-06-01', fin: '2029-06-02' }, '2026-11-28')).toBe(false));
});
