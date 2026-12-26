# ADR-138 : le menu du haut en simples mots, et ses sous-menus

Date : 26 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Mika, le 26 décembre 2026, devant l'accueil en Rétro : « le menu je préférais
sans bouton.. le lien direct avec des menus déroulants auto ». Le thème Rétro
avait mis chaque entrée dans un bouton plein, comme dans Sonaa Studio.

## Ce qui est décidé

- Dans les deux thèmes, une entrée du menu est un mot, sans fond ni bord. Un
  clic mène à la page, comme avant.
- Un sous-menu s'ouvre tout seul quand la souris arrive sur le mot (90 ms) et
  se ferme quand elle s'en va (180 ms). D'un mot à l'autre, le suivant s'ouvre
  aussitôt. Au clavier, Tab l'ouvre et Échap le ferme. Au doigt, le mot mène
  droit à sa page.
- Le contenu tient dans `src/atlas/sous-menus.ts`, seul endroit à changer. Un
  sous-menu ne répète jamais son titre et ne montre que ce qui existe déjà.
- Un lien de sous-menu porte un réglage de la page dans son adresse :
  `?quand=` (calendrier), `?rayon=` (news), `?type=` (atlas). La page le lit par
  `useParametreDuLien` (`src/lib/parametre.ts`), qui ignore une valeur inconnue.
- Sous 900 px, rien ne change : le menu plein écran.

## Ajouter une ligne à un sous-menu

1. Une ligne dans `SOUS_MENUS`, son libellé dans `src/langue/langue.ts`.
2. Si elle règle la page, la valeur dans la liste que la page accepte.
   `src/atlas/sous-menus.test.ts` refuse un lien vide ou répété, et des
   familles qui ne suivent plus celles du corpus.

## Écarté

- Un grand panneau pleine largeur : trop de choses pour neuf mots.
- Une flèche à côté de chaque mot : du bruit, le survol suffit.
