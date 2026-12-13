import { describe, expect, it } from 'vitest';
import { cleDeNom, dejaConnu, estUnLieu, nouveauxLieux, type LieuCarte } from './lib/decouvrir-lieux.ts';

const lieu = (nom: string, latitude: number, longitude: number, avis = 0, origine: 'google' | 'osm' = 'google'): LieuCarte => ({
  nom, latitude, longitude, adresse: null, site: null, avis, source: 'https://exemple.ca', origine,
});

describe('decouverte des lieux', () => {
  it('retire les mots vides du nom', () => {
    expect(cleDeNom('Club Electric Avenue')).toBe(cleDeNom('Electric Avenue'));
  });
  it('reconnait un lieu de l atlas sous un autre nom', () => {
    expect(dejaConnu(lieu('Stereo Nightclub', 45.5162, -73.5621), [{ nom: 'Stereo', latitude: 45.5162, longitude: -73.5621 }])).toBe(true);
  });
  it('garde distincts deux voisins aux noms differents', () => {
    expect(dejaConnu(lieu('Electric Avenue', 45.4983, -73.5776), [{ nom: 'Stereo', latitude: 45.5162, longitude: -73.5621 }])).toBe(false);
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
