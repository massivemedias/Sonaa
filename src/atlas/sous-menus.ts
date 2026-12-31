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
import { GUIDES_RTFM } from '../studio/rtfm/guides.ts';
import { nomDuGuide } from '../studio/rtfm/registre.ts';

//ms comment : One link of a submenu
export interface SousLien {
  //ms comment : Link address
  readonly href: string;
  //ms comment : Name shown
  readonly label: string;
}

/** Dans l'ordre du corpus : leur rang est leur adresse. */
//ms comment : The families, in the order of the corpus
export const FAMILLES_DU_MENU: readonly string[] = [
  'Disco', 'House', 'Techno', 'Minimal', 'Trance', 'Psy', 'Industrial',
  'Roots', 'Breaks', 'Bass', 'Electro', 'Hardcore', 'Ambient', 'Downtempo',
];

//ms comment : The links of each submenu
export const SOUS_MENUS: Readonly<Record<string, readonly SousLien[]>> = {
  /* Les chapitres de sa page : l'adresse y descend (StudioPage.tsx). */
  studio: [
    { href: '#/studio', label: t.studioPage.menuTout },
    { href: '#/studio/rtfm', label: t.rtfm.dansStudio },
    { href: '#/studio/vues', label: t.studioPage.vues.titre },
    { href: '#/studio/synthes', label: t.studioPage.synthes.titre },
    { href: '#/studio/batteries', label: t.studioPage.batteries.titre },
    { href: '#/studio/platines', label: t.studioPage.platines.titre },
    { href: '#/studio/effets', label: t.studioPage.effets.titre },
    { href: '#/studio/boite', label: t.studioPage.boiteTitre },
    { href: '#/studio/obtenir', label: t.contact.commande.menu },
    { href: '#/studio/aide', label: t.contact.aide.menu },
  ],
  /* Le mode d'emploi, et chaque guide deja ecrit (ADR-155). */
  rtfm: [
    { href: '#/studio/rtfm', label: t.rtfm.tous },
    ...GUIDES_RTFM.map((slug) => ({ href: `#/studio/rtfm/${slug}`, label: nomDuGuide(slug) })),
  ],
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
  tracks: [
    { href: '#/tracks', label: t.menuEcouter },
    { href: '#/tracks?type=morceaux', label: t.tracksMorceaux },
    { href: '#/tracks?type=mixtapes', label: t.tracksMixtapes },
    { href: '#/profil/sets', label: t.deposerUneMixtape },
  ],
  profil: [
    { href: '#/profil', label: t.ongletCompte },
    { href: '#/profil/sets', label: t.ongletMixtapes },
    { href: '#/profil/stats', label: t.ongletStats },
    { href: '#/profil/evenements', label: t.ongletEvenements },
  ],
};
