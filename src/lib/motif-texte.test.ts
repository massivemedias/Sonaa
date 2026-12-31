/*ms comment : Unit tests for readable drum pattern formatting and top-30 style SEO helpers (ADR-162) */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  FAMILLE_MOTIF_ID,
  TOP_30_STYLES,
  extraireOrigineCourte,
  formaterMotifTexte,
  legendeMotifTexte,
  titreStyleSeo,
} from './motif-texte.ts';
import type { Motif } from './rythmes.ts';

//ms comment : Loads the real drum patterns table from the repository
const RYTHMES = JSON.parse(
  readFileSync(fileURLToPath(new URL('../data/rythmes.json', import.meta.url)), 'utf8')
) as Record<string, Motif>;

describe('motif-texte', () => {
  it('references existing rhythms for every top style and family root', () => {
    expect(TOP_30_STYLES.size).toBeGreaterThanOrEqual(30);
    for (const id of TOP_30_STYLES) {
      expect(RYTHMES[id], `missing top style rhythm: ${id}`).toBeDefined();
    }
    expect(Object.keys(FAMILLE_MOTIF_ID)).toHaveLength(14);
    for (const [fam, id] of Object.entries(FAMILLE_MOTIF_ID)) {
      expect(RYTHMES[id], `missing family root rhythm: ${fam} -> ${id}`).toBeDefined();
    }
  });

  it('formats drum patterns with a readable beat ruler and aligned voices', () => {
    const dnb = RYTHMES['drumandbass']!;
    const texteEn = formaterMotifTexte(dnb, 'en');
    const lignes = texteEn.split('\n');
    expect(lignes[0]).toContain('1... 2... 3... 4...');
    expect(lignes.slice(1).some((l) => l.includes('X') || l.includes('x'))).toBe(true);
    expect(legendeMotifTexte('fr')).toContain('accentuée');
    expect(legendeMotifTexte('en')).toContain('accent');
  });

  it('extracts a concise origin snippet without trailing punctuation', () => {
    expect(extraireOrigineCourte('Detroit, mid-1980s: Atkins, May and Saunderson.')).toBe('Detroit, mid-1980s');
    expect(extraireOrigineCourte(undefined)).toBe('');
  });

  it('builds answer-first titles ending with SONAA', () => {
    expect(titreStyleSeo('Drum and Bass', [165, 180], 'en', true)).toBe(
      'Drum and Bass (165-180 BPM): drum pattern, history & tracks · SONAA'
    );
    expect(titreStyleSeo('Acid House', [118, 130], 'fr', true)).toBe(
      'Acid House (118-130 BPM) : motif de batterie, histoire et morceaux · SONAA'
    );
    expect(titreStyleSeo('Ambient', null, 'en', false)).toBe('Ambient: history, tracks & production · SONAA');
  });
});
