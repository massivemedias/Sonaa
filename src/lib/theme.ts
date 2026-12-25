/* LE THEME DU SITE : le sombre d'origine, ou Retro. Voir
 * docs/adr/ADR-133-theme-retro.md.
 *
 * Mika, le 25 decembre 2026 : « je voudrais que tu prennes les memes couleurs
 * et que tu adaptes un theme pour sonaa.ca, garde celui deja present aussi ».
 * Les couleurs, la police et les boutons de Retro viennent du theme du meme
 * nom de Sonaa Studio ; ils vivent dans src/design/retro.css.
 *
 * LE SOMBRE EST L'ABSENCE D'ATTRIBUT. Rien n'est pose sur <html> tant que
 * personne n'a choisi Retro : le theme de depart reste exactement ce qu'il
 * etait. Le choix est relu AVANT la premiere peinture par le petit script de
 * index.html, qui lit la meme cle. */

import { useSyncExternalStore } from 'react';

export type Theme = 'sombre' | 'retro';

/* La meme cle est ecrite en clair dans index.html. */
const CLE_THEME = 'sonaa-theme';
const EVENEMENT_THEME = 'sonaa-theme-change';
/* La barre du navigateur sur telephone : le noir du site, ou le noyer de la
   barre du haut de Retro. */
const BARRE: Record<Theme, string> = { sombre: '#000000', retro: '#2b1a0f' };

export function themeEnCours(): Theme {
  return typeof document !== 'undefined' && document.documentElement.dataset['theme'] === 'retro' ? 'retro' : 'sombre';
}

function poser(theme: Theme): void {
  if (theme === themeEnCours()) return;
  if (theme === 'retro') document.documentElement.dataset['theme'] = 'retro';
  else delete document.documentElement.dataset['theme'];
  document.head.querySelector('meta[name="theme-color"]')?.setAttribute('content', BARRE[theme]);
  window.dispatchEvent(new Event(EVENEMENT_THEME));
}

export function choisirTheme(theme: Theme): void {
  try {
    localStorage.setItem(CLE_THEME, theme);
  } catch {
    /* Sans stockage, le choix tient jusqu'au prochain chargement. */
  }
  poser(theme);
}

/** Previent a chaque changement de theme, y compris fait dans un autre
    onglet. Rend de quoi ne plus ecouter. */
export function ecouterLeTheme(suite: () => void): () => void {
  const autreOnglet = (e: StorageEvent): void => {
    if (e.key === CLE_THEME) poser(e.newValue === 'retro' ? 'retro' : 'sombre');
  };
  window.addEventListener(EVENEMENT_THEME, suite);
  window.addEventListener('storage', autreOnglet);
  return () => {
    window.removeEventListener(EVENEMENT_THEME, suite);
    window.removeEventListener('storage', autreOnglet);
  };
}

export const useTheme = (): Theme => useSyncExternalStore(ecouterLeTheme, themeEnCours, () => 'sombre');
