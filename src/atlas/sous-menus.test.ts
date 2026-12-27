import { describe, expect, it } from 'vitest';
import { FAMILIES } from './structures.ts';
import { FAMILLES_DU_MENU, SOUS_MENUS } from './sous-menus.ts';

//ms comment : Checks the menus of the top bar
describe('les sous-menus de la barre du haut', () => {
  it('porte les familles du corpus, dans leur ordre : le rang est leur adresse', () => {
    expect(FAMILLES_DU_MENU).toEqual(FAMILIES.map((f) => f.label));
  });
  it('ne repete ni une adresse ni un mot dans un meme menu, et n en laisse aucun vide', () => {
    for (const liens of Object.values(SOUS_MENUS)) {
      expect(new Set(liens.map((l) => l.href)).size).toBe(liens.length);
      expect(new Set(liens.map((l) => l.label)).size).toBe(liens.length);
      for (const l of liens) {
        expect(l.href).toMatch(/^#\/[a-z]/);
        expect(l.label.trim()).not.toBe('');
      }
    }
  });
});
