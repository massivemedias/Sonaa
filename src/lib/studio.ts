/* SONAA STUDIO SUR LE SITE. Voir docs/adr/ADR-135-annonce-sonaa-studio.md.
 *
 * L'ANNONCE A DEUX ETATS, et un seul endroit les separe : cette constante.
 * Nulle, le site annonce la beta gratuite du 1er janvier 2027 et propose
 * d'ecrire pour etre prevenu. Remplie, le meme bouton telecharge le paquet, et
 * la date s'en va. Rien d'autre n'est a toucher.
 *
 * MAC D'ABORD, WINDOWS PLUS TARD : choix de Mika, le 26 decembre 2026. Windows
 * sort apres un essai sur un vrai PC ; d'ici la, le site dit « Windows bientot ».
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
  return langue === 'fr' ? 'bêta gratuite le 1er janvier 2027 sur Mac, Windows bientôt' : 'free beta on January 1, 2027 for Mac, Windows soon';
};

/** Un nom propre : le meme dans les deux langues. */
export const NOM_STUDIO = 'Sonaa Studio';

/* UN COURRIEL, PAS UN FORMULAIRE NI L'INSTAGRAM. Une liste d'adresses
   demanderait une table et une ligne de plus dans la confidentialite ; le
   compte @sonaa.ca a ete suspendu a sa creation, le 6 decembre 2026, et rien
   ne dit qu'il est rouvert. L'adresse, elle, arrive deja a bon port. */
export const lienPrevenir = (sujet: string): string =>
  `mailto:bonjour@sonaa.ca?subject=${encodeURIComponent(sujet)}`;

/* LA MENTION DE STEINBERG, mot pour mot et en anglais dans les deux langues :
   c'est la phrase que sa licence demande a qui cite le format VST. */
export const MENTION_VST = 'VST is a registered trademark of Steinberg Media Technologies GmbH.';
