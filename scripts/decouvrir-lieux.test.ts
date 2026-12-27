import { describe, expect, it } from 'vitest';
import { cleDeNom, dejaConnu, dejaEspace, estUnLieu, nouveauxLieux, type LieuCarte } from './lib/decouvrir-lieux.ts';

//ms comment : Makes a venue for the tests
const lieu = (nom: string, latitude: number, longitude: number, avis = 0, origine: 'google' | 'osm' = 'google'): LieuCarte => ({
  nom, latitude, longitude, adresse: null, site: null, avis, source: 'https://exemple.ca', origine,
});

describe('decouverte des lieux', () => {
  it('retire les mots vides du nom', () => {
    expect(cleDeNom('Club Electric Avenue')).toBe(cleDeNom('Electric Avenue'));
  });
  it('garde un mot vide qui finit un nom accentue', () => {
    expect(cleDeNom('ĒLA Nightclub')).toBe(cleDeNom('Ela Nightclub'));
  });
  it('reconnait un lieu de l atlas sous un autre nom', () => {
    expect(dejaConnu(lieu('Stereo Nightclub', 45.5162, -73.5621), [{ nom: 'Stereo', latitude: 45.5162, longitude: -73.5621 }])).toBe(true);
  });
  it('garde distincts deux voisins aux noms differents', () => {
    expect(dejaConnu(lieu('Electric Avenue', 45.4983, -73.5776), [{ nom: 'Stereo', latitude: 45.5162, longitude: -73.5621 }])).toBe(false);
  });
  it('reconnait un espace a louer, sans avaler ses voisins', () => {
    const espaces = [{ nom: 'La Nesra', latitude: 45.4855, longitude: -73.5694 }, { nom: 'Arena Berlin', latitude: 52.4965, longitude: 13.4537 }];
    expect(dejaEspace(lieu('La Nesra - Studio Événementiel', 45.4855, -73.5694), espaces)).toBe(true);
    expect(dejaEspace(lieu('Arena Club', 52.4966, 13.4532), espaces)).toBe(false);
  });
  it('fusionne Google et OSM et trie par avis', () => {
    const r = nouveauxLieux(
      [lieu('Electric Avenue', 45.4983, -73.5776, 0, 'osm'), lieu('Club Electric Avenue', 45.4984, -73.5777, 402), lieu('Autre', 45.5, -73.6, 900)],
      [],
    );
    expect(r.map((l) => l.nom)).toEqual(['Autre', 'Club Electric Avenue']);
  });
  it('ecarte les noms generiques et les karaokes', () => {
    expect(estUnLieu('Boîte de nuit')).toBe(false);
    expect(estUnLieu('Le Mic Karaoke Lounge')).toBe(false);
    expect(estUnLieu('Turbo Haüs')).toBe(true);
  });
});
