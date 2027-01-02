import { describe, expect, it } from 'vitest';
import {
  domaineDe,
  extraireLienDatesFestival,
  extrairePropositionsFestivals,
  extrairePropositionsLieux,
  extrairePropositionsStyles,
  nettoyerTexte,
  normaliserNom,
} from './refresh-gratuit.ts';

describe('refresh-gratuit', () => {
  it('nettoie les tirets longs et normalise les noms', () => {
    expect(nettoyerTexte('Berlin \u2014 Techno \u2013 Club  ')).toBe('Berlin - Techno - Club');
    expect(normaliserNom('Le Salon Daomé!')).toBe('le salon daome');
    expect(domaineDe('https://www.Mutek.org/fr/')).toBe('mutek.org');
    expect(domaineDe('ftp://invalid.test')).toBeNull();
  });

  it('trouve un lien interne probable de dates de festival', () => {
    const html = `
      <a href="https://other.example.com/tickets">Tickets</a>
      <a href="/poster.pdf">2027</a>
      <a href="/fr/programmation-2027">Lineup</a>
    `;
    expect(extraireLienDatesFestival(html, 'https://example.com/')).toBe('https://example.com/fr/programmation-2027');
    expect(extraireLienDatesFestival('<a href="/about">About</a>', 'https://example.com/')).toBeNull();
  });

  it('filtre les festivals deja connus, les sous-domaines, les QID et le rock', () => {
    const existants = [
      { nom: 'MUTEK Montréal', type: 'festival', site: 'https://montreal.mutek.org', latitude: 45.5, longitude: -73.5 },
      { nom: 'Sonar', type: 'festival', site: 'https://sonar.es', latitude: 41.3, longitude: 2.1 },
    ];
    const rows = [
      { itemLabel: { value: 'Q12345' }, site: { value: 'https://q.example.com' } },
      { itemLabel: { value: 'MUTEK' }, site: { value: 'https://mutek.org/' } },
      { itemLabel: { value: 'Monsters of Rock' }, site: { value: 'https://monsters.example.com' } },
      { itemLabel: { value: 'Sonar Barcelona' }, site: { value: 'https://www.sonar.es/en' } },
      {
        itemLabel: { value: 'Verknipt Festival' },
        site: { value: 'http://www.verknipt.org/' },
        villeLabel: { value: 'Utrecht' },
        paysLabel: { value: 'Pays-Bas' },
        debut: { value: '2012-01-01T00:00:00Z' },
      },
      { itemLabel: { value: 'Verknipt Duplicate' }, site: { value: 'https://verknipt.org/tickets' } },
    ];
    const props = extrairePropositionsFestivals(rows, existants);
    expect(props).toHaveLength(1);
    expect(props[0]).toMatchObject({
      categorie: 'festival',
      nom: 'Verknipt Festival',
      ville: 'Utrecht',
      pays: 'Pays-Bas',
      source: 'https://www.verknipt.org/',
      garde: null,
    });
    expect(props[0]?.pourquoi).toContain('2012');
  });

  it('filtre les variantes de styles existants et le bruit pop ou bien-etre', () => {
    const genres = [
      { id: '2step', label: '2-Step' },
      { id: 'balearic', label: 'Balearic' },
      { id: 'chillout', label: 'Chill-Out' },
      { id: 'dubtechno', label: 'Dub Techno' },
    ];
    const rows = [
      { itemLabel: { value: 'List of electronic genres' }, article: { value: 'https://en.wikipedia.org/wiki/List_of_electronic_genres' } },
      { itemLabel: { value: '2-step garage' }, article: { value: 'https://en.wikipedia.org/wiki/2-step_garage' } },
      { itemLabel: { value: 'Balearic beat' }, article: { value: 'https://en.wikipedia.org/wiki/Balearic_beat' } },
      { itemLabel: { value: 'chill-out music' }, article: { value: 'https://en.wikipedia.org/wiki/Chill-out_music' } },
      { itemLabel: { value: 'binaural beats' }, article: { value: 'https://en.wikipedia.org/wiki/Binaural_beats' } },
      { itemLabel: { value: 'electronic body music' }, article: { value: 'https://en.wikipedia.org/wiki/Electronic_body_music' } },
      { itemLabel: { value: 'intelligent dance music' }, article: { value: 'https://en.wikipedia.org/wiki/Intelligent_dance_music' } },
      { itemLabel: { value: 'Electropop' }, article: { value: 'https://en.wikipedia.org/wiki/Electropop' } },
      {
        itemLabel: { value: 'Dubtronica' },
        descFr: { value: 'Sous-genre electronique inspire du dub' },
        sitelinks: { value: '12' },
        article: { value: 'https://en.wikipedia.org/wiki/Dubtronica' },
      },
      {
        itemLabel: { value: 'Algorave' },
        descEn: { value: 'Events where people dance to algorithmic music' },
        sitelinks: { value: '6' },
        article: { value: 'https://en.wikipedia.org/wiki/Algorave' },
      },
    ];
    const props = extrairePropositionsStyles(rows, genres);
    expect(props.map((p) => p.nom)).toEqual(['Dubtronica', 'Algorave']);
    expect(props[0]?.source).toBe('https://en.wikipedia.org/wiki/Dubtronica');
  });

  it('rejette les arenes et universites et priorise les clubs et OSM a Montreal', () => {
    const existants = [
      { nom: 'Stereo', type: 'club', villeSlug: 'montreal-ca', site: 'https://stereo-nightclub.com', latitude: 45.515, longitude: -73.556 },
    ];
    const espaces = [
      { nom: 'Le Livart', villeSlug: 'montreal-ca', latitude: 45.524, longitude: -73.575 },
    ];
    const wd = [
      { itemLabel: { value: 'Club Soda' }, site: { value: 'http://clubsoda.ca' }, villeLabel: { value: 'Montreal' }, descFr: { value: 'Salle de concert' } },
      { itemLabel: { value: 'Centre Bell' }, site: { value: 'https://centrebell.ca' }, villeLabel: { value: 'Montreal' } },
      { itemLabel: { value: 'Salle Henri-Gagnon' }, site: { value: 'https://www.mus.ulaval.ca/salle' }, villeLabel: { value: 'Quebec' } },
      { itemLabel: { value: 'Stereo' }, site: { value: 'https://stereo-nightclub.com' }, villeLabel: { value: 'Montreal' } },
    ];
    const decouverts = [
      { nom: '1583 St Laurent', villeSlug: 'montreal-ca', latitude: 45.51, longitude: -73.56, adresse: '1583 Boul. Saint-Laurent', source: 'https://maps.google.com/?cid=10', origine: 'google' as const },
      { nom: 'Yoga Studio', villeSlug: 'montreal-ca', latitude: 45.5, longitude: -73.5, adresse: '1 Rue A', source: 'https://maps.google.com/?cid=1', origine: 'google' as const },
      { nom: 'Studio Tango Montréal', villeSlug: 'montreal-ca', latitude: 45.52, longitude: -73.58, adresse: '2 Rue B', source: 'https://www.openstreetmap.org/node/99', origine: 'osm' as const },
      { nom: 'Le Livart', villeSlug: 'montreal-ca', latitude: 45.5241, longitude: -73.5751, adresse: '3980 Rue Saint-Denis', source: 'https://maps.google.com/?cid=2', origine: 'google' as const },
      { nom: 'Paris Club', villeSlug: 'paris-fr', latitude: 48.85, longitude: 2.35, adresse: '10 Rue B', source: 'https://maps.google.com/?cid=3', origine: 'google' as const },
      { nom: 'La Voûte Club', villeSlug: 'montreal-ca', latitude: 45.501, longitude: -73.555, adresse: '360 Rue Saint-Jacques', source: 'https://www.openstreetmap.org/node/4', origine: 'osm' as const },
    ];
    const props = extrairePropositionsLieux(decouverts, wd, existants, espaces, 10);
    expect(props.map((p) => p.nom)).toEqual(['Club Soda', 'La Voûte Club', '1583 St Laurent']);
    expect(props[0]?.source).toBe('https://clubsoda.ca');
    expect(props[1]?.ville).toBe('Montreal');
  });
});
