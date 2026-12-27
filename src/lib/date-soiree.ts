/* LE JOUR D'UNE SOIREE, ECRIT EN TOUTES LETTRES.
 *
 * Mika, le 30 septembre 2026, devant la fiche d'une soiree qui l'interessait :
 * « faut que je cherche quand c'est, c'est dommage parce que c'est un
 * calendrier ». La fiche ne disait que « 15 h 00 », et la carte rien du tout :
 * le jour n'etait ecrit qu'en tete de la section, des ecrans plus haut. Il a
 * donne la forme voulue : « mardi 5 janvier 2026 - 15h00 ».
 *
 * DEUX SORTES DE DATES ARRIVENT, ET ELLES NE SE LISENT PAS PAREIL.
 * Resident Advisor ecrit « 2026-10-03T15:00:00.000 », sans fuseau : c'est
 * l'heure au mur de la salle, et le jour se lit tel quel, sans conversion
 * (voir villes.ts, heureLocale). Une soiree ajoutee chez nous porte un vrai
 * instant, « 2026-10-04T02:00:00+00:00 » : son jour est celui du fuseau de
 * la ville, soit le samedi 3 a 22 h a Montreal et non le dimanche 4. */

import { estSansFuseau } from './fenetre-agenda.ts';

/** « samedi 3 octobre 2026 », ou « Saturday, October 3, 2026 ». Sans
    l'annee si on le demande, pour une etiquette courte. */
//ms comment : Full date of an event
export function dateLongue(iso: string, fuseau: string, locale: string, avecAnnee = true): string {
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(avecAnnee ? { year: 'numeric' } : {}),
  };
  if (estSansFuseau(iso) || /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [a, m, j] = iso.slice(0, 10).split('-').map(Number);
    return new Intl.DateTimeFormat(locale, options).format(new Date(a ?? 1970, (m ?? 1) - 1, j ?? 1));
  }
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: fuseau }).format(d);
  } catch {
    return new Intl.DateTimeFormat(locale, options).format(d);
  }
}

/** Le jour et l'heure d'une soiree : « samedi 3 octobre 2026 - 15 h 00 ».
    Le jour est lu dans le debut quand il existe, sinon dans la date. */
//ms comment : Day and time of an event, in words
export function quandEnLettres(
  soiree: { readonly date: string; readonly debut: string | null },
  heure: string | null,
  fuseau: string,
  locale: string,
  avecAnnee = true
): string {
  const jour = dateLongue(soiree.debut ?? soiree.date, fuseau, locale, avecAnnee);
  return heure ? `${jour} - ${heureInsecable(heure)}` : jour;
}

/** « 16 h 30 » sans point de coupure : l'heure ne se casse plus en « 16 » au
    bout d'une ligne et « h 30 » au debut de la suivante (Mika, le
    15 novembre 2026 : « difficile a lire, la date et l'heure »). */
//ms comment : Keeps a time on a single line
export const heureInsecable = (heure: string): string => heure.replace(/ /g, '\u00a0');

/** « dim. 15 nov. », pour une etiquette etroite : le jour court, sans
    l'annee, insecable lui aussi. */
//ms comment : Short date of an event
export function dateCourte(iso: string, fuseau: string, locale: string): string {
  const options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' };
  let texte: string;
  if (estSansFuseau(iso) || /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [a, m, j] = iso.slice(0, 10).split('-').map(Number);
    texte = new Intl.DateTimeFormat(locale, options).format(new Date(a ?? 1970, (m ?? 1) - 1, j ?? 1));
  } else {
    try {
      texte = new Intl.DateTimeFormat(locale, { ...options, timeZone: fuseau }).format(new Date(iso));
    } catch {
      texte = new Intl.DateTimeFormat(locale, options).format(new Date(iso));
    }
  }
  return texte.replace(/ /g, '\u00a0');
}

/** Le jour de la soiree, « AAAA-MM-JJ », dans le fuseau de sa ville. Couper
    la chaine aux dix premiers caracteres donne le jour UTC pour une soiree
    de la base : 22 h 30 a Montreal le 12 y devient le 13. */
//ms comment : Day of an event in the time zone of its city
export function jourDeSoiree(s: { readonly date: string; readonly debut: string | null }, fuseau: string): string {
  /* une date au mur (Resident Advisor) garde son jour tel qu'il est ecrit */
  if (estSansFuseau(s.date) || /^\d{4}-\d{2}-\d{2}$/.test(s.date)) return s.date.slice(0, 10);
  const iso = s.debut ?? s.date;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  try {
    /* en-CA ecrit les dates en AAAA-MM-JJ */
    return new Intl.DateTimeFormat('en-CA', { timeZone: fuseau, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  } catch {
    return iso.slice(0, 10);
  }
}
