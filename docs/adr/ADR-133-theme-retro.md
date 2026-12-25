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
  Refaites le 25 décembre 2026, le jour même : Mika trouvait le fond noyer
  « un peu trop clair un peu trop brun » et a envoyé deux images. La première
  est le fond, #191919, un gris neutre dont descendent tous les autres. La
  deuxième est une palette de cinq couleurs, lue comme celle des accents :
  jaune #FFC857, orange #FF7A00, pétrole #2A9D8F, bleu nuit #264653 (l'eau des
  cartes) et blanc cassé #F1FAEE (les encres). Si le Studio change, on recopie.
- La police est Google Sans (400 à 700), la même que dans le Studio, servie par
  le site. Licence OFL dans `public/fonts/google-sans-OFL.txt`.
- La forme vient du Studio : boutons pleins à coins de 6 px avec un trait
  sombre au bord, menu en boutons dont la page ouverte est allumée, champs en
  puits, mots en minuscules, tout à plat (ni verre, ni ombre, ni dégradé). Les
  entrées de l'accueil, les familles et les styles sont des clips de couleur.
- Les teintes de famille sont vieillies par un mélange avec un gris chaud.
  L'encre y est presque noire.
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
