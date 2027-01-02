import { expect, it } from 'vitest';
import { estMobile, systemeDe } from './studio.ts';
import { cibleMesureStudio, type SortePageStudio } from './mesure.ts';

//ms comment : Checks which file is offered to the visitor
it('propose d’abord le paquet du visiteur, et les deux quand on ne sait pas', () => {
  expect(systemeDe('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605')).toBe('mac');
  expect(systemeDe('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143')).toBe('windows');
  expect(systemeDe('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', 5)).toBeNull();
  expect(systemeDe('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Mobile/15E148')).toBeNull();
  expect(systemeDe('Mozilla/5.0 (X11; Linux x86_64) Chrome/143')).toBeNull();
});

//ms comment : Checks phone and tablet detection for the mobile Sonaa Studio strip action
it('reconnait les telephones et tablettes ou l app ne s installe pas', () => {
  expect(estMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Mobile/15E148')).toBe(true);
  expect(estMobile('Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile Safari/537.36')).toBe(true);
  expect(estMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', 5)).toBe(true);
  expect(estMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605', 0)).toBe(false);
  expect(estMobile('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143')).toBe(false);
  expect(estMobile('Mozilla/5.0 (X11; Linux x86_64) Chrome/143')).toBe(false);
});

//ms comment : Checks every Sonaa Studio strip kind maps to valid worker and DB mesure_encarts values
it('associe chaque sorte de page a un identifiant et un emplacement valides', () => {
  const sortes: readonly SortePageStudio[] = [
    'calendrier',
    'ville',
    'club',
    'festival',
    'style',
    'label',
    'machine',
    'news',
  ];
  const emplacements = new Set(['accueil', 'cours', 'marque', 'calendrier']);
  for (const sorte of sortes) {
    const cible = cibleMesureStudio(sorte);
    expect(cible.encart).toMatch(/^[a-z0-9-]{1,40}$/);
    expect(cible.encart).toBe(`studio-${sorte}`);
    expect(emplacements.has(cible.emplacement)).toBe(true);
  }
});
