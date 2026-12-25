import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tutosJson from '../data/tutos-basse.json';
import spectresJson from '../data/spectres-basse.json';
import { STYLES_AVEC_TUTO, hertz, nomDeNote, type Spectres, type TutoDeBasse } from './tuto-basse.ts';

const tutos = tutosJson as unknown as Record<string, TutoDeBasse>;
const spectres = spectresJson as unknown as Record<string, Spectres>;

describe('les tutos de basse', () => {
  it('le bouton existe pour chaque style ecrit, et pour aucun autre', () => {
    expect([...STYLES_AVEC_TUTO].sort()).toEqual(Object.keys(tutos).sort());
    expect(Object.keys(spectres).sort()).toEqual(Object.keys(tutos).sort());
  });

  it.each(Object.entries(tutos))('%s : chaque etape a son motif, son fichier et sa courbe', (id, tuto) => {
    expect(spectres[id]?.etapes).toHaveLength(tuto.etapes.length);
    for (const courbe of [spectres[id]?.kick, ...(spectres[id]?.etapes ?? [])]) expect(courbe).toHaveLength(spectres[id]?.hz.length ?? 0);
    expect(existsSync(`public/sons/tuto-basse-${id}-batterie.wav`)).toBe(true);
    tuto.etapes.forEach((e, i) => {
      expect(tuto.motifs[e.motif]).toBeDefined();
      expect(existsSync(`public/sons/tuto-basse-${id}-etape${i + 1}.wav`)).toBe(true);
    });
  });

  it.each(Object.entries(tutos))('%s : les notes tiennent dans la boucle, une seule a la fois', (_, tuto) => {
    expect(tuto.kick.length % 16).toBe(0);
    for (const notes of Object.values(tuto.motifs)) {
      notes.forEach(([debut, duree], i) => {
        expect(debut + duree).toBeLessThanOrEqual(notes[i + 1]?.[0] ?? tuto.kick.length);
      });
    }
  });

  it.each(Object.entries(tutos))('%s : les notes ecrites dans le texte sont celles de la partition', (_, tuto) => {
    const ecrites = (tuto.etapes[0]?.reglages ?? []).flatMap((r) => (typeof r.valeur === 'number' ? [] : [[r.nom, r.valeur.fr] as const])).filter(([, v]) => v.startsWith('MIDI'));
    const jouees = [...new Set(Object.values(tuto.motifs).flat().map((n) => n[2]))];
    expect(ecrites).toHaveLength(jouees.length);
    for (const [nom, valeur] of ecrites) {
      const midi = Number(/MIDI (\d+)/.exec(valeur)?.[1]);
      expect(jouees).toContain(midi);
      expect(valeur).toBe(`MIDI ${midi}, ${hertz(midi)} Hz`);
      expect(nom.fr.toLowerCase()).toBe(nomDeNote(midi, 'fr'));
      expect(nom.en).toBe(nomDeNote(midi, 'en'));
    }
  });
});
