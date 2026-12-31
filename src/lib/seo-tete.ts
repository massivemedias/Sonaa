/* SYNCHRONISATION DU <head> ENTRE LE HTML PRE-RENDU ET REACT (ADR-153).
 *
 * Garde le titre pre-rendu a l'arrivee sur une page connue pour ne pas
 * l'ecraser par un titre generique du composant, et met a jour canonique,
 * og:url, hreflang et lang lors de la navigation interne. */

import { ORIGINE, cheminDansLangue } from './chemins.ts';
import { langue, langueHtmlInitiale } from '../langue/langue.ts';

//ms comment : Initial pathname loaded from the server
const CHEMIN_INITIAL = typeof location !== 'undefined' ? location.pathname : '';

//ms comment : Updates document.title while preserving the pre-rendered title on initial load
export function poserTitrePage(titre: string): void {
  if (typeof document === 'undefined') return;
  const estPagePreRendue =
    CHEMIN_INITIAL !== '' &&
    CHEMIN_INITIAL !== '/' &&
    CHEMIN_INITIAL !== '/en/' &&
    window.location.pathname === CHEMIN_INITIAL &&
    langue === langueHtmlInitiale &&
    !document.head.querySelector('meta[name="sonaa-introuvable"]');
  if (estPagePreRendue) return;
  document.title = titre;
}

//ms comment : Updates canonical, og:url, hreflang and html lang after route alignment
export function synchroniserMetaRoute(chemin: string, precedent: string): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = langue;
  if (document.head.querySelector('meta[name="sonaa-introuvable"]')) return;
  const officiel = /^\/(sons|mixtapes)\/$/.test(chemin) ? '/tracks/' : chemin.replace(/^\/sons\//, '/mixtapes/');
  const canonique = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonique && (chemin !== precedent || (canonique.getAttribute('href') === `${ORIGINE}/` && chemin !== '/'))) {
    canonique.setAttribute('href', `${ORIGINE}${officiel}`);
  }
  if (chemin !== precedent) {
    const ogUrl = document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', `${ORIGINE}${officiel}`);
    const frPath = cheminDansLangue(officiel, 'fr');
    const enPath = cheminDansLangue(officiel, 'en');
    const altFr = document.head.querySelector<HTMLLinkElement>('link[rel="alternate"][hreflang="fr"]');
    const altEn = document.head.querySelector<HTMLLinkElement>('link[rel="alternate"][hreflang="en"]');
    const altX = document.head.querySelector<HTMLLinkElement>('link[rel="alternate"][hreflang="x-default"]');
    if (altFr) altFr.setAttribute('href', `${ORIGINE}${frPath}`);
    if (altEn) altEn.setAttribute('href', `${ORIGINE}${enPath}`);
    if (altX) altX.setAttribute('href', `${ORIGINE}${frPath}`);
  }
}
