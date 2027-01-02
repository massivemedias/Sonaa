/*ms comment : Manages the dark (default) and cream light retro theme mode */
import { useEffect, useState } from 'react';

//ms comment : Theme polarity stored on html[data-mode]
export type ModeTheme = 'sombre' | 'clair';

//ms comment : Window event fired whenever the theme mode changes
export const EVENEMENT_MODE = 'sonaa:mode';

//ms comment : Local storage key persisting the chosen mode
const CLE_MODE = 'sonaa-mode';

//ms comment : Reads the active mode from the DOM or saved preference, defaulting to dark
export function lireModeTheme(): ModeTheme {
  if (typeof document !== 'undefined' && document.documentElement.dataset.mode === 'clair') {
    return 'clair';
  }
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(CLE_MODE) === 'clair' ? 'clair' : 'sombre';
  } catch {
    return 'sombre';
  }
}

//ms comment : True when the cream light theme is currently active
export const modeEstClair = (): boolean => lireModeTheme() === 'clair';

//ms comment : Updates html[data-mode] and browser chrome metadata for the selected mode
export function appliquerModeTheme(mode: ModeTheme): void {
  if (typeof document === 'undefined') return;
  if (mode === 'clair') document.documentElement.dataset.mode = 'clair';
  else delete document.documentElement.dataset.mode;

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute('content', mode === 'clair' ? '#c9a970' : '#150e09');

  const colorScheme = document.querySelector('meta[name="color-scheme"]');
  if (colorScheme) colorScheme.setAttribute('content', mode === 'clair' ? 'light' : 'dark');
}

//ms comment : Saves, applies and broadcasts a theme mode change
export function choisirModeTheme(mode: ModeTheme): void {
  try {
    localStorage.setItem(CLE_MODE, mode);
  } catch {
    /* ignore storage errors in private mode */
  }
  appliquerModeTheme(mode);
  window.dispatchEvent(new CustomEvent<ModeTheme>(EVENEMENT_MODE, { detail: mode }));
}

//ms comment : React hook returning the active theme mode and following live changes
export function useModeTheme(): ModeTheme {
  const [mode, setMode] = useState<ModeTheme>(lireModeTheme);
  useEffect(() => {
    const surChangement = (e: Event): void => {
      const detail = (e as CustomEvent<ModeTheme>).detail;
      setMode(detail === 'clair' ? 'clair' : 'sombre');
    };
    const surStockage = (e: StorageEvent): void => {
      if (e.key === CLE_MODE) {
        const suivant: ModeTheme = e.newValue === 'clair' ? 'clair' : 'sombre';
        appliquerModeTheme(suivant);
        setMode(suivant);
      }
    };
    window.addEventListener(EVENEMENT_MODE, surChangement);
    window.addEventListener('storage', surStockage);
    return () => {
      window.removeEventListener(EVENEMENT_MODE, surChangement);
      window.removeEventListener('storage', surStockage);
    };
  }, []);
  return mode;
}
