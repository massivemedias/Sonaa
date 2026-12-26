# ADR-133 : un second thème, Rétro, celui de Sonaa Studio

Date : 25 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Mika, le 25 décembre 2026 : « tu vois les couleurs de rétro pour Sonaa Studio,
je voudrais que tu prennes les mêmes couleurs et que tu adaptes un thème pour
sonaa.ca, garde celui déjà présent aussi, et dans le nouveau thème change aussi
la font pour avoir un truc style Sonaa Studio, même la forme des boutons ».

## Ce qui est décidé

- Deux thèmes : le sombre, inchangé et toujours celui de départ, et Rétro. Le
  visiteur choisit par deux petites cases à côté de FR et EN ; sur téléphone,
  elles sont en haut du menu, avec leur nom. Le choix est gardé sur l'appareil
  (`sonaa-theme`) et suivi par les autres onglets.
- Le sombre est l'absence d'attribut. Rétro pose `data-theme="retro"` sur
  `<html>`, avant la première peinture (petit script d'`index.html`), donc
  aucun éclair noir au chargement.
- Tout Rétro tient dans `src/design/retro.css` : les jetons, puis la forme des
  choses. Aucune feuille de composant ne connaît ce thème.
- Les couleurs sont celles de la palette Rétro du Studio (`src/ui/Look.cpp`).
  Elles ont bougé deux fois le 25 décembre 2026. Le fond noyer (#442C1C) était
  « un peu trop clair un peu trop brun » ; Mika a envoyé un gris presque noir
  (#191919) et une palette. Le gris une fois en place : « non ça va pas rétro,
  ça doit être brun dark et les couleurs que je t'ai donné ». Le fond est donc
  un brun aussi sombre que ce gris, #211710, dont descendent les autres.
- Les seules couleurs sont celles de sa palette et leurs mélanges : jaune
  #FFC857 (ce qui est allumé), orange #FF7A00, pétrole #2A9D8F, bleu nuit
  #264653 et blanc cassé #F1FAEE (le texte ;
  les textes doux sont des beiges chauds, #B9B2A3). Si le Studio change, on
  recopie.
- Le texte est en Google Sans (400 à 700), la même que dans le Studio, servie par
  le site. Licence OFL dans `public/fonts/google-sans-OFL.txt`.
- Les titres sont en Caprasimo (OFL), de grosses lettres rondes à empattements,
  choisie par Mika le 26 décembre 2026 sur une planche de huit polices (« j'aime
  bien celui-là »). Deux polices avant elle ont été refusées : Google Sans en
  gras (« la police est bof »), puis Mona Sans élargie (« j'aime pas »). Elle n'a
  qu'une graisse, déclarée pour toutes, sinon le navigateur l'épaissit. Elle a
  les accents du français, pas ceux de l'Europe centrale (Ł, š, ő) : ils viennent
  de « Sonaa Titre Ext », un extrait de Fraunces (OFL) réglé pour lui
  ressembler. Licences dans `public/fonts/`. Un nouveau titre s'ajoute à la liste
  « LES TITRES » de `retro.css`.
- La forme vient du Studio : boutons pleins à coins de 6 px avec un trait
  sombre au bord, champs en
  puits, mots en minuscules, tout à plat (ni verre, ni ombre, ni dégradé). Les
  familles et les styles sont des clips de couleur. Le menu du haut, lui, est
  en simples mots (ADR-138).
- Les sept entrées de l'accueil sont les sept bandes d'un ruban, comme sur
  l'affiche années soixante-dix que Mika a envoyée le même jour : elles partent
  du bord gauche, tournent et sortent en haut de l'écran, rangées du chaud au
  froid. Elles remplacent une grille de cases de couleur (« c'est moche, tout en
  vrac, beurk, j'aime bien ce type de couleurs, parfait ça »). Le mur de
  pochettes, lui, reste au thème sombre. Sous 900 px, les bandes vont droit d'un
  bord à l'autre.
- Sonaa Studio continue ce ruban (26 décembre 2026). Sur sa page, les sept bandes
  portent les sept familles de plugins ; sous l'annonce de l'accueil et à la fin
  de la page, un ruban en S passe derrière ce qu'il porte (`Ruban.tsx`). Un aplat
  jaune y a vécu un soir : « je vois pas du tout pourquoi tu continues pas dans
  un trip de l'image 1, et pourquoi tu fais un truc jaune dégueulasse ». Le jaune
  reste la couleur d'un titre, d'un bouton ou d'une bande, jamais celle d'un fond.
- La teinte d'une famille est un angle dans le corpus. Rétro le lit sur une
  roue qui ne contient que cette palette (`--clip`, calculé en CSS à partir de
  `--teinte`), donc une famille de plus trouve sa couleur toute seule. L'encre
  y est presque noire, à 6 pour 1 au moins.
- Les cartes changent de fond de plan sans être rechargées
  (`suivreLeTheme`, `src/atlas/fond-de-carte.ts`).

## Ajouter quelque chose au site

1. Une couleur passe par un jeton de `tokens.css` : Rétro la reçoit tout seul.
2. Un nouveau bouton s'ajoute à la liste « LES BOUTONS » de `retro.css`, un
   nouveau champ à celle des champs.
3. Une exception à ces listes double `:root` dans son sélecteur.
4. `SONAA_THEME=retro npm run check:mobile` et `check:pied` mesurent le thème.

## Écarté

- Suivre le réglage clair ou sombre du système : Rétro n'est ni l'un ni
  l'autre, c'est un choix.
- Une seconde feuille par composant : quarante fichiers à tenir pour un thème.
