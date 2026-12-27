# ADR-143 : l'atelier de design

Date : 26 décembre 2026. Statut : retiré le 27 décembre 2026.

Mika, le 27 décembre 2026, capture du bouton « Design » à l'appui : « tu peux retirer ça sur le site ». Le code
(`src/atelier/`, `src/langue/atelier.ts`) est effacé, il reste dans l'historique git, au commit 6f43864. Les réglages
déjà appliqués vivent dans les feuilles du site et ne bougent pas.

## Pourquoi

Mika, le 26 décembre 2026, devant les titres de l'accueil qu'il trouve trop foncés :
« pourrais-tu faire un panneau couleur ou sélection de font, juste pour moi, pour que je
puisse faire mes settings et exporter un prompt pour corriger [...] un petit truc qui se
lance en bas à gauche, rétractable, avec un bouton sélection de bloc ».

## Ce que c'est

Un bouton « Design » en bas à gauche (`src/atelier/`). Il ne se télécharge et ne
s'affiche que si `is_moderator` répond oui. On choisit un bloc, lui seul ou tous ses
pareils, et la page change à l'instant : police, taille, graisse, espacements, couleurs,
marge, coins. La cible reste allumée d'un bloc à l'autre ; une bande du ruban se prend tout le long
de son virage (`bandeSous`). « Tout le site » règle les sept couleurs du ruban, les fonds, les encres et
les deux polices. « Copier le prompt » donne la liste des changements, avant et après.

## Comment

- Une seule feuille de style, posée en dernier dans la page. Rien n'est envoyé : les
  réglages restent dans le navigateur de Mika (`sonaa-atelier`).
- Les polices de Google ne se chargent que quand il en essaie une. Une police adoptée
  entre dans `public/fonts/`, avec sa licence, comme les autres.
- La couleur d'une bande du ruban est `--cellule`, portée par son `li` (`porteur`).
- Les sept couleurs du ruban sont écrites une fois, `--ruban-1` à `--ruban-7` dans
  `retro.css` ; l'accueil, les affiches, `/studio/` et le pied les lisent.

## Appliquer un export

Les valeurs vont dans les feuilles du site, jamais dans l'atelier. Une taille en px vaut
pour la largeur de fenêtre écrite en tête du prompt : la rendre fluide (`clamp`). Prévenir
Mika de cliquer « Tout remettre » une fois publié, sinon ses réglages masquent la suite.

## Exports appliqués

- 26 décembre 2026, 14 h 58 : les noms des familles sur le ruban de `/studio/`, une police
  et une encre par bande. `--police-titre` n'a pas bougé :
  l'export la disait changée, mais c'était la même Caprasimo, sans ses lettres accentuées.
- 26 décembre 2026, 15 h 48 : encres plus foncées, et celles des noms de plugins de Platines et de
  Dynamique. Le terre cuite de Dynamique (#bb8368) avait un contraste de 1,04 sur sa bande :
  Mika l'a vu (« grave erreur de couleur »), il est devenu #232729, l'encre de son titre.
- 26 décembre 2026, 17 h 31 : Mika revient sur ces deux exports, « remets comme ça », capture de
  l'accueil à l'appui. Le ruban de `/studio/` a de nouveau Caprasimo et l'encre du site ; les six
  polices sont retirées. Au téléphone, sept bandes de 46 px au lieu de mille pixels de noms : un
  appui ouvre une famille sur ses plugins (`Programme.tsx`), et un nom amène sa face dans la rangée.
- 26 décembre 2026, 17 h 57 : troisième export. Titan One pour tous les noms de familles, clairs sur
  les deux oranges, brun foncé ensuite (`retro.css`). « Outils » n'y était pas : même police. Écartés :
  #bb8368 sur Dynamique, le même 1,04 qu'à 15 h 48, et `--police-titre`, toujours Caprasimo sans ses lettres accentuées.
- 26 décembre 2026, 22 h 07 : Mika revoit ce terre cuite sur la bande. Il n'était plus que dans son navigateur :
  l'atelier l'écarte maintenant en lisant ses réglages (`sansRestes`).
