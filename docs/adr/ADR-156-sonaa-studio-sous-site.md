# ADR-156 : Sonaa Studio, un sous-site avec son propre menu

Date : 31 décembre 2026. Statut : accepté.

## Pourquoi

Mika, devant « RTFM » posé dans le menu de sonaa.ca : « je voulais sonaa studio et qu'il soit comme un sous site avec
son propre menu ». Puis, devant l'accueil du RTFM, une liste de textes sous de grosses bandes : « c'est grossier, ca va
pas, c'est pas clair ».

## Ce que ça change

- Le menu de sonaa.ca reste en haut et ne porte que « Sonaa Studio », sans sous-menu. RTFM n'y est plus, ni dans celui
  du téléphone.
- Sous lui, sur chaque page de Sonaa Studio (`/studio/`, familles, plugins, guides, aide, bêta, RTFM), la barre du
  Studio : son nom, Synthés, Batteries, Platines, Effets, RTFM, Aide, et « Obtenir la bêta » au bout
  (`src/studio/BarreStudio.tsx`, `EnTeteStudio`). Un mot est un lien, son menu s'ouvre au survol. Sous 1000 px, une
  seule liste, « Menu ».
- Le RTFM n'a plus de barre à lui. Dans un guide, sous 1100 px, la barre du Studio porte la liste des chapitres.
- L'accueil du RTFM est fait d'images : le guide prêt en grand, avec sa phrase et un son à écouter, puis la vraie face
  de chaque plugin et son nom, par famille. Plus de recherche, plus de description, plus de « bientôt » répété.

## À savoir

- Une page neuve du Studio met `<EnTeteStudio />` à la place de `<EnTeteSite />` : la barre compte déjà la hauteur de
  celle du site, et `barre-studio.css` règle ce qui est dessous (`.bst + .stu`).
- Les faces du RTFM sont dans `public/studio/rtfm/faces/<plugin>-<fr|en>.webp`, 560 x 216, coupées dans les captures
  du site ; les six petites batteries sont entières, 236 x 330. Un plugin de plus : son image dans les deux langues.
