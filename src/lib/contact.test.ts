import { describe, expect, it } from 'vitest';
import { CONTACT_EN, CONTACT_FR } from '../langue/contact.ts';
import { SUJETS_SITE, SUJETS_STUDIO, courrielDeSecours, lireRefus, sujetDepart } from './contact.ts';

describe('ecrire a SONAA', () => {
  it('propose un sujet selon la page', () => {
    expect(sujetDepart('#/studio/aide')).toBe('studio-question');
    expect(sujetDepart('#/news')).toBe('commentaire');
    expect(sujetDepart('')).toBe('commentaire');
  });
  it('dit ce que la base a refuse', () => {
    expect(lireRefus('PT429', 'trop de messages')).toBe('trop');
    expect(lireRefus('23514', 'violates check constraint "messages_site_courriel_check"')).toBe('adresse');
    expect(lireRefus('23514', 'violates check constraint "messages_site_texte_check"')).toBe('court');
    expect(lireRefus('08006', '')).toBe('echec');
  });
  it('garde le message entier quand il part de la boite de la personne', () => {
    expect(courrielDeSecours('Allo ?\n50 % & plus')).toBe('mailto:bonjour@sonaa.ca?subject=SONAA&body=Allo%20%3F%0A50%20%25%20%26%20plus');
  });
  it('nomme chaque sujet dans les deux langues, et les deux pages disent la meme chose', () => {
    for (const s of [...SUJETS_SITE, ...SUJETS_STUDIO]) {
      expect(CONTACT_FR.sujets[s]).toBeTruthy();
      expect(CONTACT_EN.sujets[s]).toBeTruthy();
    }
    expect(CONTACT_EN.aide.pannes.length).toBe(CONTACT_FR.aide.pannes.length);
    expect(CONTACT_EN.aide.etapes.map((e) => e.suite.length)).toEqual(CONTACT_FR.aide.etapes.map((e) => e.suite.length));
    expect(CONTACT_EN.commande.questions.length).toBe(CONTACT_FR.commande.questions.length);
    expect(CONTACT_EN.commande.lignes.length).toBe(CONTACT_FR.commande.lignes.length);
  });
});
