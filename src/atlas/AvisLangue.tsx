/* AVIS DISCRET DE LANGUE (ADR-153).
 *
 * Quand une adresse francaise est ouverte par un navigateur anglais (ou
 * l'inverse) sans choix manuel, la page garde la langue de son adresse et
 * propose un lien direct vers la page jumelle. Aucune redirection. */

import { useEffect, useState } from 'react';
import { ORIGINE, cheminDansLangue } from '../lib/chemins.ts';
import { langue, langueEstChoisie, langueNavigateur, t } from '../langue/langue.ts';
import './avis-langue.css';

//ms comment : Session key remembering when the visitor dismissed the notice
const CLE_FERME = 'sonaa-avis-langue-ferme';

//ms comment : Reads whether the notice was dismissed in this session
function dejaFerme(): boolean {
  try {
    return sessionStorage.getItem(CLE_FERME) === '1';
  } catch {
    return false;
  }
}

//ms comment : Computes the twin relative URL for the visitor browser language, or null
function trouverJumelle(): string | null {
  if (typeof document === 'undefined' || typeof location === 'undefined') return null;
  const alt = document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${langueNavigateur}"]`);
  const brut = alt?.getAttribute('href') ?? '';
  if (brut) {
    const relatif = brut.startsWith(ORIGINE) ? brut.slice(ORIGINE.length) || '/' : brut;
    if (relatif !== location.pathname) return relatif;
  }
  if (location.pathname === '/' || location.pathname === '/en/') return null;
  const calcule = cheminDansLangue(location.pathname, langueNavigateur);
  return calcule !== location.pathname ? calcule : null;
}

//ms comment : Non-blocking notice linking to the twin page when URL and browser language differ
export function AvisLangue() {
  //ms comment : True once dismissed during the current session
  const [ferme, setFerme] = useState<boolean>(dejaFerme);
  //ms comment : Twin URL matching the browser language, or null
  const [jumelle, setJumelle] = useState<string | null>(() => trouverJumelle());

  //ms comment : Refreshes twin URL when navigating inside the app
  useEffect(() => {
    //ms comment : Recomputes twin URL after a route change
    const suivre = (): void => {
      setJumelle(trouverJumelle());
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  if (ferme || langueEstChoisie || langue === langueNavigateur || !jumelle) return null;

  //ms comment : Closes the notice for the current session
  const fermer = (): void => {
    setFerme(true);
    try {
      sessionStorage.setItem(CLE_FERME, '1');
    } catch {
      /* Storage refused: state alone keeps it closed for this view. */
    }
  };

  return (
    <nav className="avis-langue" aria-label={t.avisLangueRegion} lang={langueNavigateur}>
      <span className="avis-langue-texte">{t.avisLangueTexte}</span>
      <a className="avis-langue-lien" href={jumelle} hrefLang={langueNavigateur}>
        {t.avisLangueLien}
      </a>
      <button type="button" className="avis-langue-fermer" aria-label={t.avisLangueFermer} onClick={fermer}>
        ×
      </button>
    </nav>
  );
}
