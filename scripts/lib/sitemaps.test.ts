/*ms comment : Unit tests for split sitemaps, content-hash lastmod dates and incremental IndexNow */
import { describe, expect, it } from 'vitest';
import {
  calculerLastmodEtDiff,
  categorieSitemap,
  construireIndexNow,
  construireSitemaps,
  empreinteContenu,
} from './sitemaps.ts';

describe('categorieSitemap', () => {
  it('range les adresses FR et EN dans la bonne categorie', () => {
    expect(categorieSitemap('/studio/')).toBe('studio');
    expect(categorieSitemap('/en/studio/plugin/bass/')).toBe('studio');
    expect(categorieSitemap('/styles/techno/dub-techno/')).toBe('styles');
    expect(categorieSitemap('/en/styles/techno/')).toBe('styles');
    expect(categorieSitemap('/festivals/sonus-croatie/')).toBe('festivals');
    expect(categorieSitemap('/en/festivals/')).toBe('festivals');
    expect(categorieSitemap('/clubs/toronto-ca/rhythm-toronto/')).toBe('clubs');
    expect(categorieSitemap('/en/clubs/berlin-de/')).toBe('clubs');
    expect(categorieSitemap('/soirees/montreal-ca/techno/')).toBe('soirees');
    expect(categorieSitemap('/en/soirees/montreal-ca/')).toBe('soirees');
    expect(categorieSitemap('/labels/warp-records/')).toBe('labels');
    expect(categorieSitemap('/en/labels/warp-records/')).toBe('labels');
    expect(categorieSitemap('/news/marques/elektron/analog-rytm/')).toBe('machines');
    expect(categorieSitemap('/en/news/marques/elektron/')).toBe('machines');
    expect(categorieSitemap('/')).toBe('autres');
    expect(categorieSitemap('/en/')).toBe('autres');
    expect(categorieSitemap('/news/')).toBe('autres');
    expect(categorieSitemap('/tracks/')).toBe('autres');
  });
});

describe('calculerLastmodEtDiff', () => {
  it('conserve la date des pages inchangees et ne signale que les nouvelles ou modifiees', () => {
    const hA = empreinteContenu('Titre A', 'Desc A', '<p>A</p>');
    const hB = empreinteContenu('Titre B', 'Desc B', '<p>B</p>');
    const hB2 = empreinteContenu('Titre B2', 'Desc B', '<p>B</p>');
    const hC = empreinteContenu('Titre C', 'Desc C', '<p>C</p>');

    const res = calculerLastmodEtDiff(
      [
        { chemin: '/styles/techno/', hashContenu: hA },
        { chemin: '/clubs/berlin-de/', hashContenu: hB2 },
        { chemin: '/labels/warp-records/', hashContenu: hC },
      ],
      {
        '/styles/techno/': [hA, '2026-12-20'],
        '/clubs/berlin-de/': [hB, '2026-12-18'],
      },
      '2026-12-31'
    );

    expect(res.bootstrap).toBe(false);
    expect(res.entreesAvecDate.map((e) => [e.chemin, e.lastmod])).toEqual([
      ['/styles/techno/', '2026-12-20'],
      ['/clubs/berlin-de/', '2026-12-31'],
      ['/labels/warp-records/', '2026-12-31'],
    ]);
    expect(res.urlsChangees).toEqual(['/clubs/berlin-de/', '/labels/warp-records/']);
  });

  it('ne declenche pas un envoi massif de 10 000 adresses lors du premier amorcage', () => {
    const res = calculerLastmodEtDiff(
      [{ chemin: '/styles/techno/', hashContenu: empreinteContenu('T', 'D', 'C') }],
      {},
      '2026-12-31'
    );
    expect(res.bootstrap).toBe(true);
    expect(res.urlsChangees).toEqual([]);
    expect(res.entreesAvecDate[0]?.lastmod).toBe('2026-12-31');
  });
});

describe('construireSitemaps et construireIndexNow', () => {
  it('produit un index valide et des sitemaps enfants avec lastmod et hreflang', () => {
    const { indexXml, enfants } = construireSitemaps(
      [
        { chemin: '/', hashContenu: '111', lastmod: '2026-12-30' },
        {
          chemin: '/studio/plugin/bass/',
          hashContenu: '222',
          lastmod: '2026-12-29',
          alterne: '/en/studio/plugin/bass/',
        },
        {
          chemin: '/en/studio/plugin/bass/',
          hashContenu: '333',
          lastmod: '2026-12-31',
          langue: 'en',
          alterne: '/studio/plugin/bass/',
        },
      ],
      'https://sonaa.ca'
    );

    expect(indexXml).toContain('<sitemapindex');
    expect(indexXml).toContain('https://sonaa.ca/sitemap-studio.xml');
    expect(indexXml).toContain('https://sonaa.ca/sitemap-autres.xml');
    expect(indexXml).not.toContain('sitemap-labels.xml');

    const studio = enfants.find((e) => e.categorie === 'studio');
    expect(studio?.compte).toBe(2);
    expect(studio?.lastmod).toBe('2026-12-31');
    expect(studio?.xml).toContain('<lastmod>2026-12-29</lastmod>');
    expect(studio?.xml).toContain('hreflang="en" href="https://sonaa.ca/en/studio/plugin/bass/"');

    const payload = construireIndexNow(['/en/studio/plugin/bass/'], 'https://sonaa.ca', 'abc123');
    expect(payload.urlList).toEqual(['https://sonaa.ca/en/studio/plugin/bass/']);
    expect(payload.keyLocation).toBe('https://sonaa.ca/abc123.txt');
  });
});
