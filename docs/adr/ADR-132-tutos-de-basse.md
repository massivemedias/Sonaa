# ADR-132 : les tutos de basse dans les pages de style

Date : 25 décembre 2026. Statut : proposé, un premier exemple (dark disco) attend l'avis de Mika.

## Pourquoi

Mika, le 25 décembre 2026 : « infrabasse, basses qui roulent, sub bass, de
style musical en particulier ... on pourrait avoir des tutos sur le site de
Sonaa dans la partie style ».

Le cours de chaque style a déjà un paragraphe sur la basse. Il dit à quoi elle
ressemble, il ne la fait pas entendre, et personne n'apprend un filtre en le
lisant.

## Ce qui est décidé

- Un bouton « Tuto basse » sur la page du style, à côté de « Produire ce
  style », et un lien sous le paragraphe « La basse » du cours. Rien n'est
  ajouté à la page tant qu'on n'a pas ouvert le tuto (ADR-126).
- Un tuto est une boucle de deux mesures montée en six étapes : le riff, le
  roulement, le filtre, le sub, le grain, la place du kick. Chaque étape
  s'écoute, avec ou sans batterie, et on passe de l'une à l'autre sans que la
  boucle s'arrête.
- Ce qu'on lit est ce qu'on entend. Les notes et les réglages sont dans
  `src/data/tutos-basse.json` ; `scripts/sons/basses.py` les lit, fabrique les
  boucles et mesure leur spectre. Changer une valeur change la page, le son et
  la courbe.
- Les réglages valent pour n'importe quel synthé : des hertz, des
  millisecondes, des décibels, des numéros de note MIDI. Aucun logiciel n'est
  nommé.
- Les sons sont des fichiers (ADR-122), jamais une synthèse du navigateur.

## Ajouter un style

1. Une entrée dans `src/data/tutos-basse.json`, en français et en anglais.
2. Sa batterie dans `scripts/sons/basses.py`, puis
   `python scripts/sons/basses.py` (numpy et ffmpeg).
3. Son identifiant dans `STYLES_AVEC_TUTO` (`src/lib/tuto-basse.ts`). Le test
   `tuto-basse.test.ts` refuse un oubli.

Le script ne connaît que la recette en six étapes du dark disco. Un style qui
se construit autrement (une basse 303, un rumble) demandera ses propres
étapes.

## Écarté

- Une vidéo : elle ne se compare pas d'un clic, et elle se refait en entier
  pour une valeur changée.
- Un synthé dans la page : ce serait la synthèse du navigateur, retirée par
  ADR-122.
