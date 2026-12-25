/* SONAA STUDIO SUR LE SITE. Voir docs/adr/ADR-135-annonce-sonaa-studio.md.
 *
 * L'ANNONCE A DEUX ETATS, et un seul endroit les separe : cette constante.
 * Nulle, l'accueil dit « bientôt » et propose d'ecrire pour etre prevenu de la
 * sortie. Remplie, le meme bouton telecharge le paquet, et la porte de
 * l'accueil ne dit plus bientot. Rien d'autre n'est a toucher.
 *
 * NE LA REMPLIR QU'APRES LE « PUBLIE » DE MIKA, avec l'adresse d'un paquet
 * signe et essaye : un lien mort sur l'accueil serait pire que pas de lien.
 * Exemple : { url: 'https://sonaa.ca/studio/Sonaa-Studio.pkg', version: '1.0' } */

export interface Telechargement {
  readonly url: string;
  readonly version: string;
}

export const TELECHARGEMENT_STUDIO: Telechargement | null = null;

/** L'ancre de l'annonce : sonaa.ca/#sonaa-studio se partage telle quelle. */
export const ANCRE_STUDIO = 'sonaa-studio';

/* UN COURRIEL, PAS UN FORMULAIRE NI L'INSTAGRAM. Une liste d'adresses
   demanderait une table et une ligne de plus dans la confidentialite ; le
   compte @sonaa.ca a ete suspendu a sa creation, le 6 decembre 2026, et rien
   ne dit qu'il est rouvert. L'adresse, elle, arrive deja a bon port. */
export const lienPrevenir = (sujet: string): string =>
  `mailto:bonjour@sonaa.ca?subject=${encodeURIComponent(sujet)}`;

/* LA MENTION DE STEINBERG, mot pour mot et en anglais dans les deux langues :
   c'est la phrase que sa licence demande a qui cite le format VST. */
export const MENTION_VST = 'VST is a registered trademark of Steinberg Media Technologies GmbH.';
