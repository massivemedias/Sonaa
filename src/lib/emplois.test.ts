import { METIERS, LISTE_METIERS, categoriesDesMetiers, metiersValides } from './emplois.ts';
import { emploisDansLaVille } from './emplois-ville.ts';
import { EMPLOIS_EN, EMPLOIS_FR } from '../langue/emplois.ts';
import { describe, expect, it } from 'vitest';
import {
  FILTRE_VIDE,
  dateDExpiration,
  filtrerOffres,
  filtrerProfils,
  lienDeContact,
  liensDuProfil,
  plier,
  type Offre,
  type ProfilEmploi,
} from './emplois.ts';

const offre = (o: Partial<Offre>): Offre => ({
  id: '1',
  cree: '2026-12-07T00:00:00Z',
  auteur: 'a',
  organisation: 'Stereo',
  type_org: 'club',
  poste: 'Barman de fin de semaine',
  categorie: 'bar',
  remuneration: 'paye',
  ville: 'Montréal',
  description: 'Vendredi et samedi, 22 h à 3 h.',
  contact: 'job@stereo.ca',
  expire: '2027-01-07',
  masquee: false,
  ...o,
});

const profil = (p: Partial<ProfilEmploi>): ProfilEmploi => ({
  compte: 'c',
  modifie: '2026-12-07T00:00:00Z',
  nom: 'Léa',
  accroche: 'DJ house et barmaid',
  categories: ['dj', 'bar'],
  ville: 'Québec',
  benevole: false,
  disponibilites: 'Les fins de semaine',
  experience: null,
  liens: null,
  contact: '@lea',
  visible: true,
  masque: false,
  ...p,
});

describe('emplois', () => {
  it('plie les accents et la casse', () => {
    expect(plier('  Montréal ')).toBe('montreal');
  });

  it('filtre les offres par categorie, ville, mots et benevolat', () => {
    const liste = [
      offre({ id: '1' }),
      offre({ id: '2', categorie: 'dj', poste: 'DJ résident', ville: 'Québec' }),
      offre({ id: '3', remuneration: 'benevole', poste: 'Bénévole accueil', categorie: 'service' }),
    ];
    expect(filtrerOffres(liste, FILTRE_VIDE).map((o) => o.id)).toEqual(['1', '2', '3']);
    expect(filtrerOffres(liste, { ...FILTRE_VIDE, categorie: 'dj' }).map((o) => o.id)).toEqual(['2']);
    expect(filtrerOffres(liste, { ...FILTRE_VIDE, ville: 'montreal' }).map((o) => o.id)).toEqual(['1', '3']);
    expect(filtrerOffres(liste, { ...FILTRE_VIDE, texte: 'resident dj' }).map((o) => o.id)).toEqual(['2']);
    expect(filtrerOffres(liste, { ...FILTRE_VIDE, benevole: true }).map((o) => o.id)).toEqual(['3']);
  });

  it('filtre les profils sur leurs categories', () => {
    const liste = [profil({ compte: 'a' }), profil({ compte: 'b', categories: ['securite'], benevole: true, accroche: 'Agent de sécurité' })];
    expect(filtrerProfils(liste, { ...FILTRE_VIDE, categorie: 'bar' }).map((p) => p.compte)).toEqual(['a']);
    expect(filtrerProfils(liste, { ...FILTRE_VIDE, benevole: true }).map((p) => p.compte)).toEqual(['b']);
    expect(filtrerProfils(liste, { ...FILTRE_VIDE, texte: 'house' }).map((p) => p.compte)).toEqual(['a']);
  });

  it('rend un contact cliquable quand il le peut', () => {
    expect(lienDeContact('job@stereo.ca')).toBe('mailto:job@stereo.ca');
    expect(lienDeContact('https://stereo.ca/emplois')).toBe('https://stereo.ca/emplois');
    expect(lienDeContact('@sonaa.ca')).toBe('https://instagram.com/sonaa.ca');
    expect(lienDeContact('514 555-0199')).toBe('tel:5145550199');
    expect(lienDeContact('demander Marc au bar')).toBeNull();
  });

  it('ne garde que les liens https d’un profil', () => {
    expect(liensDuProfil('https://soundcloud.com/x javascript:alert(1)\nhttp://a.b https://drive.google.com/cv')).toEqual([
      'https://soundcloud.com/x',
      'https://drive.google.com/cv',
    ]);
  });

  it('calcule la date d’expiration', () => {
    expect(dateDExpiration(30, new Date(2026, 11, 7))).toBe('2027-01-06');
  });
});

describe('les metiers de l evenementiel et la ville du menu', () => {
  it('chaque metier a une categorie et un libelle dans les deux langues', () => {
    for (const m of LISTE_METIERS) {
      expect(EMPLOIS_FR.metier[m]).toBeTruthy();
      expect(EMPLOIS_EN.metier[m]).toBeTruthy();
      expect(METIERS[m]).toBeTruthy();
    }
  });

  it('deduit les categories des metiers, dans l ordre', () => {
    expect(categoriesDesMetiers(['portier', 'son', 'barman', 'lumiere'])).toEqual(['bar', 'technique', 'securite']);
    expect(categoriesDesMetiers([])).toEqual([]);
    expect(metiersValides(['son', 'inconnu', 'son'])).toEqual(['son']);
  });

  it('le menu Emplois ne s ouvre qu a Montreal, ou quand on ne sait pas', () => {
    expect(emploisDansLaVille({ slug: 'montreal-ca' })).toBe(true);
    expect(emploisDansLaVille(null)).toBe(true);
    expect(emploisDansLaVille({ slug: 'toronto-ca' })).toBe(false);
    expect(emploisDansLaVille({ slug: 'berlin-de' })).toBe(false);
  });
});
