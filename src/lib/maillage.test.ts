/*ms comment : Unit tests verifying Studio 5-style mappings and deterministic cross-link helpers (ADR-163) */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { GUIDES_STUDIO, STYLES_PAR_FAMILLE_STUDIO, STYLES_STUDIO_ACCUEIL } from '../studio/seo-guides.ts';
import { labelsVoisins, machinesPourStyle, stylesPourMachine } from './maillage.ts';

//ms comment : Loads the pre-generated style route map to validate every hard-coded style link
const CHEMINS = JSON.parse(
  readFileSync(fileURLToPath(new URL('../data/chemins-styles.json', import.meta.url)), 'utf8')
) as Record<string, string>;

describe('maillage Studio', () => {
  it('links exactly 5 valid styles on every guide, family and overview', () => {
    expect(STYLES_STUDIO_ACCUEIL).toHaveLength(5);
    for (const [chemin] of STYLES_STUDIO_ACCUEIL) {
      expect(CHEMINS[chemin], `missing overview style: ${chemin}`).toBeDefined();
    }
    for (const g of GUIDES_STUDIO) {
      expect(g.styles, `guide ${g.id} should link 5 styles`).toHaveLength(5);
      for (const [chemin] of g.styles) {
        expect(CHEMINS[chemin], `missing guide style: ${g.id} -> ${chemin}`).toBeDefined();
      }
    }
    for (const [famille, liste] of Object.entries(STYLES_PAR_FAMILLE_STUDIO)) {
      expect(liste, `family ${famille} should link 5 styles`).toHaveLength(5);
      for (const [chemin] of liste) {
        expect(CHEMINS[chemin], `missing family style: ${famille} -> ${chemin}`).toBeDefined();
      }
    }
  });
});

describe('maillage helpers', () => {
  const genres = [
    { id: 'detroittechno', label: 'Detroit Techno', family: 'techno', chemin: '/styles/techno/detroit-techno/', machines: ['Roland TR-909'] },
    { id: 'hardtechno', label: 'Hard Techno', family: 'techno', chemin: '/styles/techno/hard-techno/', machines: ['Roland TR-909'] },
    { id: 'acidhouse', label: 'Acid House', family: 'house', chemin: '/styles/house/acid-house/', machines: ['Roland TB-303'] },
    { id: 'chicagohouse', label: 'Chicago House', family: 'house', chemin: '/styles/house/chicago-house/', machines: ['Roland TR-808'] },
    { id: 'drumandbass', label: 'Drum and Bass', family: 'breaks', chemin: '/styles/breaks/drum-and-bass/', machines: ['Akai S950'] },
    { id: 'jungle', label: 'Jungle', family: 'breaks', chemin: '/styles/breaks/jungle/', machines: ['Akai S1000'] },
    { id: 'electromodern', label: 'Electro', family: 'electro', chemin: '/styles/electro/electro/', machines: ['Roland TR-808'] },
    { id: 'ambientgenre', label: 'Ambient', family: 'ambient', chemin: '/styles/ambient/ambient/', machines: ['Prophet-5'] },
    { id: 'synthwave', label: 'Synthwave', family: 'electro', chemin: '/styles/electro/synthwave/', machines: ['Juno-106'] },
    { id: 'dubtechno', label: 'Dub Techno', family: 'techno', chemin: '/styles/techno/dub-techno/', machines: ['Roland Space Echo'] },
  ];

  it('finds at least 5 styles for a machine with deterministic fallback', () => {
    const res = stylesPourMachine('Roland', 'TR-909', 'rythme', genres, {});
    expect(res[0]?.id).toBe('detroittechno');
    expect(res.length).toBeGreaterThanOrEqual(5);
    expect(new Set(res.map((r) => r.id)).size).toBe(res.length);
  });

  it('matches style gear to existing machine pages without duplicates', () => {
    const cibles = [
      { marqueId: 'roland', marqueNom: 'Roland', produitId: 'tr-909', produitNom: 'TR-909', label: 'Roland TR-909' },
      { marqueId: 'roland', marqueNom: 'Roland', label: 'Roland' },
      { marqueId: 'elektron', marqueNom: 'Elektron', produitId: 'digitakt', produitNom: 'Digitakt', label: 'Elektron Digitakt' },
    ];
    const res = machinesPourStyle(['Roland TR-909'], [], cibles, 6);
    expect(res[0]?.produitId).toBe('tr-909');
    expect(res.some((x) => x.marqueId === 'elektron')).toBe(false);
  });

  it('selects non-empty neighbor labels excluding self', () => {
    const tous = [
      { slug: 'warp', nom: 'Warp', pays: 'UK', styles: ['idm', 'ambient'], poids: 20 },
      { slug: 'rephlex', nom: 'Rephlex', pays: 'UK', styles: ['idm'], poids: 15 },
      { slug: 'tresor', nom: 'Tresor', pays: 'Germany', styles: ['techno'], poids: 18 },
      { slug: '', nom: 'Broken', pays: 'Russia', styles: ['techno'], poids: 50 },
    ];
    const res = labelsVoisins(tous[0]!, tous, 7);
    expect(res.map((x) => x.slug)).toEqual(['rephlex', 'tresor']);
  });
});
