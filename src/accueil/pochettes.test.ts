import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import RESUME_STYLES from '../data/resume-styles.json';
import { pochetteDeLaFamille } from './pochettes.ts';

//ms comment : Path to the public folder on disk
const DOSSIER_PUBLIC = fileURLToPath(new URL('../../public/', import.meta.url));

describe('pochetteDeLaFamille', () => {
  it('returns a rooted, distinct, existing cover for every family', () => {
    const vues = new Set<string>();
    RESUME_STYLES.familles.forEach((f, fi) => {
      const url = pochetteDeLaFamille(fi);
      expect(url, `missing cover for ${f.id}`).toBeTruthy();
      expect(url!.startsWith('/'), `relative cover path for ${f.id}: ${url}`).toBe(true);
      expect(existsSync(`${DOSSIER_PUBLIC}${url!.slice(1)}`), `cover file missing for ${f.id}: ${url}`).toBe(true);
      expect(vues.has(url!), `duplicate cover for ${f.id}: ${url}`).toBe(false);
      vues.add(url!);
    });
    expect(vues.size).toBe(14);
  });
});
