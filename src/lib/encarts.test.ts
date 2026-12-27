import { describe, expect, it } from 'vitest';
import { ENCARTS, choisirEncart, encartsEligibles, lienMarque, type Encart } from './encarts.ts';

//ms comment : An advertisement shown everywhere
const partout: Encart = {
  id: 'magasin',
  annonceur: 'Magasin',
  emplacements: ['accueil', 'cours', 'marque', 'calendrier'],
  lien: 'https://exemple.ca/',
  accroche: { fr: 'Bonjour', en: 'Hello' },
  debut: '2026-12-01',
  fin: '2026-12-31',
};

//ms comment : An advertisement for some styles only
const synthes: Encart = {
  ...partout,
  id: 'synthes',
  emplacements: ['cours'],
  cible: { styles: ['darkdisco', 'italodisco'] },
};

//ms comment : An advertisement for one city only
const montreal: Encart = {
  ...partout,
  id: 'mtl',
  emplacements: ['calendrier'],
  cible: { villes: ['montreal'] },
};

//ms comment : The three together
const liste = [partout, synthes, montreal];

describe('encarts', () => {
  it('aucun encart vendu au depart : chaque emplacement se propose', () => {
    expect(ENCARTS).toHaveLength(0);
    expect(choisirEncart('accueil', {})).toBeNull();
  });

  it('respecte les dates, bornes incluses', () => {
    expect(encartsEligibles('accueil', {}, '2026-11-30', liste)).toHaveLength(0);
    expect(encartsEligibles('accueil', {}, '2026-12-01', liste).map((e) => e.id)).toEqual(['magasin']);
    expect(encartsEligibles('accueil', {}, '2026-12-31', liste).map((e) => e.id)).toEqual(['magasin']);
    expect(encartsEligibles('accueil', {}, '2027-01-01', liste)).toHaveLength(0);
  });

  it('un encart cible passe devant un encart present partout', () => {
    expect(encartsEligibles('cours', { style: 'darkdisco' }, '2026-12-10', liste).map((e) => e.id)).toEqual(['synthes']);
    expect(encartsEligibles('cours', { style: 'techno' }, '2026-12-10', liste).map((e) => e.id)).toEqual(['magasin']);
    expect(encartsEligibles('calendrier', { ville: 'montreal' }, '2026-12-10', liste).map((e) => e.id)).toEqual(['mtl']);
    expect(encartsEligibles('calendrier', { ville: 'paris' }, '2026-12-10', liste).map((e) => e.id)).toEqual(['magasin']);
  });

  it('une cible sans valeur de page ne s affiche pas', () => {
    expect(encartsEligibles('cours', {}, '2026-12-10', [synthes])).toHaveLength(0);
  });

  it('le tirage reste dans la liste', () => {
    const deux = [partout, { ...partout, id: 'autre' }];
    expect(choisirEncart('accueil', {}, '2026-12-10', deux, () => 0)?.id).toBe('magasin');
    expect(choisirEncart('accueil', {}, '2026-12-10', deux, () => 0.9999)?.id).toBe('autre');
  });

  it('marque la provenance sans ecraser celle de l annonceur', () => {
    expect(lienMarque(partout, 'cours')).toBe('https://exemple.ca/?utm_source=sonaa&utm_medium=encart&utm_campaign=magasin-cours');
    const deja = { ...partout, lien: 'https://exemple.ca/?utm_source=x' };
    expect(lienMarque(deja, 'cours')).toBe('https://exemple.ca/?utm_source=x');
  });
});
