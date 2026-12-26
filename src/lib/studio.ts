/* SONAA STUDIO SUR LE SITE. Voir docs/adr/ADR-135-annonce-sonaa-studio.md.
 *
 * L'ANNONCE A DEUX ETATS, et un seul endroit les separe : cette constante.
 * Nulle, le site annonce la beta gratuite du 2 janvier 2027 et propose
 * de laisser son adresse pour etre prevenu. Remplie, le meme bouton telecharge le paquet, et
 * la date s'en va. Rien d'autre n'est a toucher.
 *
 * MAC ET WINDOWS LE MEME JOUR : choix de Mika, le 26 decembre 2026 au matin
 * (« Sur windows Aussi le 2!! » ; avant, Windows venait plus tard). La version
 * Windows n'a pas encore tourne sur un vrai PC. Si elle attend, les phrases a
 * reprendre : ici, TitreStudio.tsx, et deux dans src/langue/studio-page.ts.
 *
 * NE LA REMPLIR QU'APRES LE « PUBLIE » DE MIKA, avec l'adresse d'un paquet
 * signe et essaye : un lien mort sur l'accueil serait pire que pas de lien.
 * Exemple : { url: 'https://sonaa.ca/studio/Sonaa-Studio.pkg', version: '1.0' } */

export interface Telechargement {
  readonly url: string;
  readonly version: string;
}

export const TELECHARGEMENT_STUDIO: Telechargement | null = null;

/** Ou en est la sortie, pour les titres des pages et leurs textes sans script.
    La meme phrase en grand : src/studio/TitreStudio.tsx. */
export const etatDuStudio = (langue: 'fr' | 'en'): string => {
  if (TELECHARGEMENT_STUDIO) return langue === 'fr' ? 'bêta gratuite sur Mac' : 'free beta for Mac';
  return langue === 'fr' ? 'bêta gratuite le 2 janvier 2027 sur Mac et Windows' : 'free beta on January 2, 2027 for Mac and Windows';
};

/** Les jours qui restent avant la sortie, a l'heure de Montreal. Zero et moins
    une fois le jour venu : la fenetre se tait alors sur la date. */
export const joursAvantLaSortie = (maintenant: Date): number => {
  const ici = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant);
  return Math.round((Date.parse('2027-01-02') - Date.parse(ici)) / 86_400_000);
};

/** Un nom propre : le meme dans les deux langues. */
export const NOM_STUDIO = 'Sonaa Studio';

/* LE COURRIEL D'AVANT, quand la base manque : la petite fenetre
   (src/studio/Prevenir.tsx) a pris sa place le 26 decembre 2026 (ADR-141). */
export const lienPrevenir = (sujet: string): string =>
  `mailto:bonjour@sonaa.ca?subject=${encodeURIComponent(sujet)}`;

/* LA MENTION DE STEINBERG, mot pour mot et en anglais dans les deux langues :
   c'est la phrase que sa licence demande a qui cite le format VST. */
export const MENTION_VST = 'VST is a registered trademark of Steinberg Media Technologies GmbH.';
