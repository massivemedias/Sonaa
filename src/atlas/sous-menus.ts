/* LES SOUS-MENUS DE LA BARRE DU HAUT, sur ordinateur. Mika, le 25 decembre
 * 2026 : « le menu je preferais sans bouton, le lien direct, avec des menus
 * deroulants auto ». Le mot reste un lien vers sa page ; ce qui suit s'ouvre
 * tout seul sous lui. Voir SiteNav.tsx.
 *
 * CHAQUE LIGNE MENE A UN ENDROIT QUI EXISTE, regle d'avance par l'adresse
 * (lib/parametre.ts). Une page de plus : sa ligne ici.
 *
 * LES QUATORZE FAMILLES SONT ECRITES ICI, pas lues dans le corpus : la barre
 * est sur toutes les pages, et le corpus pese trop pour celles qui ne le
 * lisent pas. `sous-menus.test.ts` refuse une liste qui n'est plus la bonne. */

import { t } from '../langue/langue.ts';

export interface SousLien {
  readonly href: string;
  readonly label: string;
}

/** Dans l'ordre du corpus : leur rang est leur adresse. */
export const FAMILLES_DU_MENU: readonly string[] = [
  'Disco', 'House', 'Techno', 'Minimal', 'Trance', 'Psy', 'Industrial',
  'Roots', 'Breaks', 'Bass', 'Electro', 'Hardcore', 'Ambient', 'Downtempo',
];

export const SOUS_MENUS: Readonly<Record<string, readonly SousLien[]>> = {
  calendrier: [
    { href: '#/calendrier?quand=aujourdhui', label: t.ceSoir },
    { href: '#/calendrier?quand=weekend', label: t.finDeSemaineOnglet },
    { href: '#/calendrier?quand=suite', label: t.menuToutesLesDates },
    { href: '#/profil/evenements', label: t.ajouterUneSoiree },
  ],
  news: [
    { href: '#/news?rayon=production', label: t.newsProduction },
    { href: '#/news?rayon=djing', label: t.newsDjing },
    { href: '#/news?rayon=scene', label: t.newsScene },
    { href: '#/news/marques', label: t.menuParMarque },
  ],
  parcourir: FAMILLES_DU_MENU.map((label, i) => ({ href: `#/parcourir/${i}`, label })),
  labels: [
    { href: '#/labels', label: t.menuAnnuaire },
    { href: '#/labels/demos', label: t.demos.ongletDeposer },
    { href: '#/labels/demos/miennes', label: t.demos.ongletMiennes },
    { href: '#/labels/radar', label: t.demos.ongletRadar },
  ],
  clubs: [
    { href: '#/clubs?type=club', label: t.menuClubs },
    { href: '#/clubs?type=festival', label: t.menuFestivals },
    { href: '#/clubs?type=salle', label: t.menuSalles },
    { href: '#/clubs?type=location', label: t.menuEspaces },
  ],
  mixtapes: [
    { href: '#/mixtapes', label: t.menuEcouter },
    { href: '#/profil/sets', label: t.deposerUneMixtape },
  ],
  emplois: [
    { href: '#/emplois', label: t.emplois.ongletOffres },
    { href: '#/emplois/profils', label: t.emplois.ongletProfils },
    { href: '#/emplois/publier', label: t.emplois.ongletPublier },
    { href: '#/emplois/mon-cv', label: t.emplois.ongletMonProfil },
  ],
  profil: [
    { href: '#/profil', label: t.ongletCompte },
    { href: '#/profil/sets', label: t.ongletMixtapes },
    { href: '#/profil/stats', label: t.ongletStats },
    { href: '#/profil/evenements', label: t.ongletEvenements },
  ],
};
