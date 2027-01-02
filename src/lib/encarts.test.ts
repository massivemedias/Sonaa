import { describe, expect, it } from 'vitest';
import {
  ENCARTS,
  choisirEncart,
  choisirEncartAffilie,
  encartsEligibles,
  lienMarque,
  type Encart,
} from './encarts.ts';

//ms comment : Partner identifiers for the fallback ad tests
const IDS = { pluginboutique: 'pb123', awinEditeur: '9999', awinReverb: '67144', amazon: 'sonaa-20' };
//ms comment : Empty partner identifiers
const IDS_VIDES = { pluginboutique: '', awinEditeur: '', awinReverb: '', amazon: '' };
//ms comment : Database pattern for mesure_encarts identifiers
const ID_VALIDE = /^[a-z0-9-]{1,40}$/;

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

  it('propose des encarts affilies cibles sur chaque emplacement quand aucun annonceur direct n est actif', () => {
    const accueil = choisirEncartAffilie('accueil', {}, 'fr', IDS);
    expect(accueil?.sorte).toBe('accueil-promos');
    expect(accueil?.image).toBe('encarts/aff-plugins.webp');
    expect(accueil?.principal.boutique).toBe('pluginboutique');
    expect(accueil?.principal.url).toContain('pluginboutique.com/deals?a_aid=pb123');
    expect(accueil?.secondaire?.boutique).toBe('reverb');
    expect(accueil?.avecAmazon).toBe(false);

    const coursPlugin = choisirEncartAffilie('cours', { outil: { nom: 'Xfer Serum', type: 'plugin' } }, 'fr', IDS);
    expect(coursPlugin?.sorte).toBe('cours-outil');
    expect(coursPlugin?.image).toBe('encarts/aff-plugins.webp');
    expect(coursPlugin?.sujet).toBe('Xfer Serum');
    expect(coursPlugin?.principal.boutique).toBe('pluginboutique');
    expect(coursPlugin?.secondaire).toBeUndefined();
    expect(coursPlugin?.avecAmazon).toBe(false);

    const coursMachine = choisirEncartAffilie('cours', { outil: { nom: 'Roland TR-909', type: 'machine' } }, 'fr', IDS);
    expect(coursMachine?.sorte).toBe('cours-outil');
    expect(coursMachine?.image).toBe('encarts/aff-machines.webp');
    expect(coursMachine?.principal.boutique).toBe('reverb');
    expect(coursMachine?.secondaire?.boutique).toBe('amazon');
    expect(coursMachine?.avecAmazon).toBe(true);

    const coursSansOutil = choisirEncartAffilie('cours', { style: 'techno' }, 'fr', IDS);
    expect(coursSansOutil?.sorte).toBe('cours-promos');
    expect(coursSansOutil?.image).toBe('encarts/aff-plugins.webp');
    expect(coursSansOutil?.principal.boutique).toBe('pluginboutique');
    expect(coursSansOutil?.secondaire?.boutique).toBe('reverb');
    expect(coursSansOutil?.avecAmazon).toBe(false);

    const marquePlugin = choisirEncartAffilie(
      'marque',
      { marque: 'fabfilter', marqueNom: 'FabFilter', groupe: 'plugins' },
      'fr',
      IDS,
    );
    expect(marquePlugin?.sorte).toBe('marque-plugin');
    expect(marquePlugin?.image).toBe('encarts/aff-plugins.webp');
    expect(marquePlugin?.principal.boutique).toBe('pluginboutique');
    expect(marquePlugin?.avecAmazon).toBe(false);

    const marqueMachine = choisirEncartAffilie(
      'marque',
      { marque: 'moog', marqueNom: 'Moog', groupe: 'synthes' },
      'fr',
      IDS,
    );
    expect(marqueMachine?.sorte).toBe('marque-machine');
    expect(marqueMachine?.image).toBe('encarts/aff-machines.webp');
    expect(marqueMachine?.principal.boutique).toBe('reverb');
    expect(marqueMachine?.secondaire?.boutique).toBe('amazon');
    expect(marqueMachine?.avecAmazon).toBe(true);

    const calFr = choisirEncartAffilie('calendrier', { ville: 'montreal' }, 'fr', IDS);
    expect(calFr?.sorte).toBe('calendrier-sorties');
    expect(calFr?.image).toBe('encarts/aff-sorties.webp');
    expect(calFr?.principal.boutique).toBe('amazon');
    expect(calFr?.principal.url).toContain('bouchons');
    expect(calFr?.secondaire?.boutique).toBe('reverb');
    expect(calFr?.avecAmazon).toBe(true);

    const calEn = choisirEncartAffilie('calendrier', { ville: 'montreal' }, 'en', IDS);
    expect(calEn?.image).toBe('encarts/aff-sorties.webp');
    expect(calEn?.principal.url).toContain('earplugs');
    expect(calEn?.avecAmazon).toBe(true);

    const club = choisirEncartAffilie('calendrier', { page: 'club' }, 'fr', IDS);
    expect(club?.id).toBe('aff-amazon-club');
    expect(club?.secondaire?.id).toBe('aff-reverb-club');
    expect(club?.image).toBe('encarts/aff-sorties.webp');

    const festival = choisirEncartAffilie('calendrier', { page: 'festival' }, 'fr', IDS);
    expect(festival?.id).toBe('aff-amazon-festival');
    expect(festival?.secondaire?.id).toBe('aff-reverb-festival');
    expect(festival?.image).toBe('encarts/aff-sorties.webp');

    const label = choisirEncartAffilie('accueil', { page: 'label' }, 'fr', IDS);
    expect(label?.id).toBe('aff-pb-label');
    expect(label?.secondaire?.id).toBe('aff-reverb-label');
    expect(label?.image).toBe('encarts/aff-plugins.webp');

    for (const e of [accueil, coursPlugin, coursMachine, coursSansOutil, marquePlugin, marqueMachine, calFr, calEn, club, festival, label]) {
      expect(e).not.toBeNull();
      expect(e?.id).toMatch(ID_VALIDE);
      expect(e?.id.startsWith('studio-')).toBe(false);
      expect(e?.principal.id).toMatch(ID_VALIDE);
      if (e?.secondaire) expect(e.secondaire.id).toMatch(ID_VALIDE);
    }
  });

  it('retourne null sans identifiants d affiliation pour laisser l encart maison', () => {
    expect(choisirEncartAffilie('accueil', {}, 'fr', IDS_VIDES)).toBeNull();
    expect(choisirEncartAffilie('cours', { outil: { nom: 'Xfer Serum', type: 'plugin' } }, 'fr', IDS_VIDES)).toBeNull();
    expect(choisirEncartAffilie('marque', { marque: 'moog', groupe: 'synthes' }, 'fr', IDS_VIDES)).toBeNull();
    expect(choisirEncartAffilie('calendrier', { ville: 'montreal' }, 'fr', IDS_VIDES)).toBeNull();
  });
});
