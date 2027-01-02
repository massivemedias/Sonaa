import { describe, expect, it } from 'vitest';
import { lireDatesFestival, lireDatesJsonLd, lireDatesTexteFestival } from './dates-festival.ts';

//ms comment : Makes a page for the tests
const page = (json: unknown): string => `<html><head><script type="application/ld+json">${JSON.stringify(json)}</script></head></html>`;

describe('lireDatesJsonLd', () => {
  it('lit un Festival simple', () => {
    const html = page({ '@type': 'Festival', startDate: '2027-07-10T18:00:00-04:00', endDate: '2027-07-12' });
    expect(lireDatesJsonLd(html, '2026-12-09')).toEqual({ debut: '2027-07-10', fin: '2027-07-12' });
  });

  it('ignore une edition passee et garde la suivante', () => {
    const html = page({ '@graph': [{ '@type': 'Event', startDate: '2026-07-10', endDate: '2026-07-12' }, { '@type': 'Event', startDate: '2027-07-09', endDate: '2027-07-11' }] });
    expect(lireDatesJsonLd(html, '2026-12-09')).toEqual({ debut: '2027-07-09', fin: '2027-07-11' });
  });

  it('regroupe les soirees d une meme edition, pas celles de l annee suivante', () => {
    const html = page([
      { '@type': 'MusicEvent', startDate: '2027-06-03' },
      { '@type': 'MusicEvent', startDate: '2027-06-05' },
      { '@type': 'MusicEvent', startDate: '2028-06-01' },
    ]);
    expect(lireDatesJsonLd(html, '2026-12-09')).toEqual({ debut: '2027-06-03', fin: '2027-06-05' });
  });

  it('rend null sans bloc lisible', () => {
    expect(lireDatesJsonLd('<script type="application/ld+json">{oups</script>', '2026-12-09')).toBeNull();
    expect(lireDatesJsonLd('<p>rien</p>', '2026-12-09')).toBeNull();
  });
});

describe('lireDatesTexteFestival', () => {
  it('lit des plages meme mois en FR, EN, DE et ES dans title, meta et h1', () => {
    expect(lireDatesTexteFestival('<title>Festival 16 - 18 juillet 2027</title>', '2027-01-01')).toEqual({ debut: '2027-07-16', fin: '2027-07-18' });
    expect(lireDatesTexteFestival('<meta name="description" content="Join us July 16-18, 2027 in London" />', '2027-01-01')).toEqual({ debut: '2027-07-16', fin: '2027-07-18' });
    expect(lireDatesTexteFestival('<h1>Sommer 16. - 18. Juli 2027</h1>', '2027-01-01')).toEqual({ debut: '2027-07-16', fin: '2027-07-18' });
    expect(lireDatesTexteFestival('<meta property="og:description" content="Edicion 16-18 julio 2027" />', '2027-01-01')).toEqual({ debut: '2027-07-16', fin: '2027-07-18' });
  });

  it('lit des plages a cheval sur deux mois', () => {
    expect(lireDatesTexteFestival('<title>30 July - 2 August 2027</title>', '2027-01-01')).toEqual({ debut: '2027-07-30', fin: '2027-08-02' });
    expect(lireDatesTexteFestival('<h1>July 30 - August 2, 2027</h1>', '2027-01-01')).toEqual({ debut: '2027-07-30', fin: '2027-08-02' });
    expect(lireDatesTexteFestival('<h2>30 juillet - 2 août 2027</h2>', '2027-01-01')).toEqual({ debut: '2027-07-30', fin: '2027-08-02' });
  });

  it('refuse les plages passees, trop longues ou sans jour', () => {
    expect(lireDatesTexteFestival('<title>10-12 July 2026</title>', '2027-01-01')).toBeNull();
    expect(lireDatesTexteFestival('<title>1-30 July 2027</title>', '2027-01-01')).toBeNull();
    expect(lireDatesTexteFestival('<title>Coming back in 2027</title>', '2027-01-01')).toBeNull();
  });

  it('privilegie JSON-LD dans lireDatesFestival', () => {
    const html = `${page({ '@type': 'Festival', startDate: '2027-09-01', endDate: '2027-09-03' })}<title>16-18 July 2027</title>`;
    expect(lireDatesFestival(html, '2027-01-01')).toEqual({ debut: '2027-09-01', fin: '2027-09-03' });
  });
});
