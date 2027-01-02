import { describe, expect, it } from 'vitest';
import { estLabelMince } from './labels-minces.ts';

//ms comment : Builds the few fields the rule reads, near-empty by default
const fiche = (x: object = {}): Parameters<typeof estLabelMince>[0] => ({ resume: {}, profil: null, sorties: [], ...x });
//ms comment : One release, enough to fill a list
const sortie = { titre: 'A', artiste: 'B', annee: 2026, image: null, url: 'https://x.test', format: null };

describe('estLabelMince', () => {
  it('cache une fiche vide ou au texte de gabarit', () => {
    expect(estLabelMince(fiche(), 0)).toBe(true);
    expect(estLabelMince(fiche({ resume: { fr: 'Label de musique électronique indépendant.', en: 'Independent electronic music record label.' } }), 0)).toBe(true);
    expect(estLabelMince(fiche({ resume: { fr: `Label de musique électronique basé en Italie, ${'x'.repeat(200)}` } }), 0)).toBe(true);
  });
  it('garde un vrai texte, un morceau de l’atlas ou des sorties', () => {
    expect(estLabelMince(fiche({ resume: { fr: 'Fondé à Lyon. '.repeat(12) } }), 0)).toBe(false);
    expect(estLabelMince(fiche(), 1)).toBe(false);
    expect(estLabelMince(fiche({ sorties: [sortie] }), 0)).toBe(false);
    expect(estLabelMince(fiche({ recentes: [sortie, sortie, sortie] }), 0)).toBe(false);
    expect(estLabelMince(fiche({ recentes: [sortie] }), 0)).toBe(true);
  });
});
