# ADR-135 : l'annonce de Sonaa Studio sur l'accueil

Date : 25 décembre 2026. Statut : remplacé en partie par ADR-139, le 26 décembre 2026
(Sonaa Studio ouvre l'accueil, avec sa date et son prix).

## Pourquoi

Mika, le 25 décembre 2026 : « prépare sonaa.ca, je veux l'annonce en page
d'accueil, avec Sonaa Studio ». Le logiciel n'est pas encore à télécharger : il
attend l'accord d'Apple, puis le « publie » de Mika.

## Ce qui est décidé

- L'annonce est la première chose sous l'ouverture de l'accueil, et la septième
  entrée de l'ouverture y mène. `sonaa.ca/#sonaa-studio` se partage telle quelle.
- Elle est posée sur le fond du site, jamais sur un aplat de couleur (refusé par
  Mika le 26 décembre 2026, voir l'ADR-133) : le nom, puis de vraies captures du logiciel, sans maquette d'ordinateur. Cinq
  onglets posés sur l'écran : Live, Track, Clips, Decks, Plugins.
- Les captures suivent le thème et la langue du visiteur : en Rétro, on voit le
  Studio en Rétro. Une seule se charge, les autres quand la souris approche ; au
  téléphone, un recadrage à lui.
- Un seul interrupteur, `TELECHARGEMENT_STUDIO` dans `src/lib/studio.ts`. Nul :
  « Bientôt sur Mac » et un bouton qui écrit à bonjour@sonaa.ca. Rempli
  (adresse, version) : le même bouton télécharge, et « bientôt » disparaît
  partout, page statique comprise.
- Ni prix ni date tant que Mika ne les a pas donnés. Aucune marque de machine,
  aucun réseau, aucun titre d'un vrai morceau dans les captures. La mention de
  Steinberg est là parce que la page cite le format VST3.

## Refaire les captures

Elles viennent du vrai logiciel, pas d'un montage. Un dossier d'images nommées
`<ecran>-<sombre|retro>-<fr|en>.png`, en 2880 x 1800, puis
`npx tsx scripts/captures-studio.ts <dossier>` écrit `public/studio/`. À refaire
si le thème Rétro du Studio change, sinon l'écran jure avec la page.

## Écarté

- Un formulaire d'adresses : une table, un consentement et une ligne de plus
  dans la confidentialité, pour quelques semaines d'attente.
- Renvoyer vers l'Instagram du site : le compte a été suspendu le 6 décembre
  2026, et rien ne dit qu'il est rouvert.
- Une page à part : elle viendra quand il y aura quelque chose à télécharger. Demandée par Mika
  le jour même, elle existe : voir l'ADR-136, qui change aussi « Bientôt sur Mac »
  en « Bientôt disponible sur Mac et Windows ».
