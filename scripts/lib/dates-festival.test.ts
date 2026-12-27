import { describe, expect, it } from 'vitest';
import { lireDatesJsonLd } from './dates-festival.ts';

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
