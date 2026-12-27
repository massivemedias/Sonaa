/* LIRE LE COMPTE INSTAGRAM D'UN LIEU SUR SON SITE OFFICIEL (5 decembre 2026).
 *
 * Presque tous les clubs, salles et festivals mettent un lien vers leur
 * Instagram dans l'en-tete ou le pied de page. Une page d'evenement peut aussi
 * pointer vers les comptes des artistes invites : on garde donc le compte qui
 * ressemble au nom du lieu, et a defaut celui qui revient le plus souvent. */

import { identifiantValable } from '../../src/lib/instagram-lieux.ts';

//ms comment : Finds the links to Instagram
const LIEN = /(?:instagram\.com|instagr\.am)\\?\/(?:_u\\?\/|#!\\?\/)?([A-Za-z0-9._]{1,30})(?=[\\/?"'#\s<&),]|$)/gi;

/** Les identifiants cites dans une page, du plus frequent au moins frequent. */
//ms comment : Accounts named in a page, the most frequent first
export function identifiantsDeLaPage(html: string): string[] {
  const compte = new Map<string, number>();
  for (const m of html.matchAll(LIEN)) {
    const h = (m[1] ?? '').toLowerCase();
    if (identifiantValable(h)) compte.set(h, (compte.get(h) ?? 0) + 1);
  }
  return [...compte.entries()].sort((a, b) => b[1] - a[1]).map(([h]) => h);
}

//ms comment : Letters and digits only
const lettres = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

/** Vrai quand l'identifiant contient un mot du nom du lieu (4 lettres au
    moins), ou le nom entier colle. */
//ms comment : Whether an account looks like the name of the venue
export function ressembleAuNom(h: string, nom: string): boolean {
  const ident = lettres(h);
  const colle = lettres(nom);
  if (colle.length >= 3 && ident.includes(colle)) return true;
  return nom
    .split(/[\s\-'’/()&.,]+/)
    .map(lettres)
    .filter((mot) => mot.length >= 4)
    .some((mot) => ident.includes(mot));
}

/** Le compte du lieu parmi ceux de la page, ou null. */
//ms comment : Account of the venue in its page, or null
export function choisirIdentifiant(html: string, nom: string): string | null {
  const tous = identifiantsDeLaPage(html);
  return tous.find((h) => ressembleAuNom(h, nom)) ?? tous[0] ?? null;
}
