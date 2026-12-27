# ADR-148 : sonaa.ca/studio, sans ancre dans l'adresse

Date : 26 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 26 décembre 2026 : « est ce qu'on peut changer l'adresse de la page studio a
sonaa.ca/studio ? ». La page existait déjà à `/studio/`, mais l'app ajoutait son ancre et la
barre montrait `sonaa.ca/studio/#/studio`.

## Ce que ça change

- `/studio/`, ses guides, ses familles, ses fiches de plugins et leurs jumelles sous `/en/` restent
  sans ancre dans la barre. La règle est `ancreSuperflue` (`src/lib/chemins.ts`) : l'ancre part
  seulement si le chemin la redonne exactement.
- Les anciens liens marchent tous : `#/studio` devient `/studio/`. `#/studio/stop/<jeton>`,
  `#/studio/connexion?...` et les chapitres (`#/studio/synthes`) gardent leur ancre, qui porte
  quelque chose que le chemin ne dit pas.
- Ce qui demande « où est-on ? » sur ces pages lit `ancreCourante()`, jamais `location.hash`.
- `main.tsx` annonce lui-même le passage entre deux pages sans ancre (bouton Précédent), que le
  navigateur ne signale pas.

## Ce que ça ne fait pas

Le reste du site garde ses ancres. La barre oblique finale reste : c'est l'adresse du dossier
servi par l'hébergeur, et `sonaa.ca/studio` y mène.
