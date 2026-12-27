/* L'INSTAGRAM DES CLUBS, SALLES ET FESTIVALS (5 decembre 2026).
 *
 * Mika : beaucoup de soirees ne sont annoncees que sur Instagram. Le compte
 * @sonaa.ca suit les lieux des 20 villes de SONAA, et chaque fiche de lieu
 * donne son Instagram. Le compte vient de src/data/instagram-lieux.json
 * (scripts/moissonner-instagram.ts, qui lit le site officiel de chaque lieu),
 * ou du site lui-meme quand c'est deja une page Instagram.
 *
 * Seul l'identifiant est garde, jamais une adresse tapee telle quelle : le
 * lien affiche est toujours reconstruit sur https://www.instagram.com/. */

import COMPTES from '../data/instagram-lieux.json';

/* Les chemins d'Instagram qui ne sont pas des comptes. */
//ms comment : Addresses of Instagram that are not accounts
const RESERVES = new Set([
  'about', 'accounts', 'api', 'ar', 'challenge', 'developer', 'direct', 'directory', 'emails', 'embed',
  'explore', 'graphql', 'help', 'igtv', 'instagram', 'invites', 'legal', 'lite', 'locations', 'oauth', 'p',
  'press', 'privacy', 'reel', 'reels', 'session', 'share', 'sharer', 'static', 'stories', 'tags', 'terms',
  'topics', 'tv', 'web',
]);

//ms comment : Shape of an account name
const FORME = /^[a-z0-9._]{1,30}$/;

/** Un identifiant Instagram plausible : lettres, chiffres, point et souligne,
    30 caracteres au plus, sans point au bout ni deux points de suite, et qui
    n'est pas un chemin reserve d'Instagram. */
//ms comment : Whether a text can be an account name
export function identifiantValable(h: string): boolean {
  return FORME.test(h) && !h.endsWith('.') && !h.startsWith('.') && !h.includes('..') && !RESERVES.has(h);
}

/** L'identifiant d'une adresse Instagram, ou null si ce n'en est pas une. */
//ms comment : Account name in an Instagram address, or null
export function identifiantDepuisAdresse(adresse: string): string | null {
  const m = /^https?:\/\/(?:www\.|m\.)?(?:instagram\.com|instagr\.am)\/(?:_u\/)?([A-Za-z0-9._]+)\/?(?:[?#].*)?$/i.exec(adresse.trim());
  const h = m?.[1]?.toLowerCase();
  return h && identifiantValable(h) ? h : null;
}

//ms comment : Accounts of the venues, read from the data
const comptes: Readonly<Record<string, string>> = COMPTES;

/** L'identifiant Instagram d'un lieu : celui de la moisson, sinon celui de
    son site quand le site est une page Instagram. */
//ms comment : Account of a venue, or null
export function identifiantDuLieu(lieu: { readonly id: string; readonly site: string }): string | null {
  const h = comptes[lieu.id];
  if (h && identifiantValable(h)) return h;
  return identifiantDepuisAdresse(lieu.site);
}

/** Le lien Instagram a afficher a cote du site officiel, ou null quand il
    n'y en a pas, ou quand le site officiel est deja ce compte. */
//ms comment : Account to show next to the website, or null
export function instagramEnPlusDuSite(lieu: { readonly id: string; readonly site: string }): string | null {
  if (identifiantDepuisAdresse(lieu.site)) return null;
  const h = identifiantDuLieu(lieu);
  return h ? `https://www.instagram.com/${h}/` : null;
}

/** Vrai quand le site officiel d'un lieu est sa page Instagram. */
//ms comment : Whether the website of a venue is its Instagram page
export function siteEstInstagram(site: string): boolean {
  return identifiantDepuisAdresse(site) !== null;
}
