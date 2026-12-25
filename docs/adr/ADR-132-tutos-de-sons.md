# ADR-132 : les tutos de sons dans les pages de style

Date : 25 décembre 2026. Statut : accepté ; dark disco, indie dance, minimal tech.

## Pourquoi

Mika, le 25 décembre 2026, d'abord : « infrabasse, basses qui roulent, sub
bass, de style musical en particulier ... on pourrait avoir des tutos sur le
site de Sonaa dans la partie style ». Puis, une fois la basse en ligne : « pas
forcément juste basse, tous les sons en fait ».

Le cours de chaque style décrit déjà ses sons. Il dit à quoi ils ressemblent,
il ne les fait pas entendre, et personne n'apprend un filtre en le lisant.

## Ce qui est décidé

- Un seul bouton, « Produire ce style » : le tuto est le milieu du cours.
  Le premier jour il avait le sien, « Tuto sons », juste à côté. Mika, en les
  voyant : « ce serait bien de merge les deux ». Le cours se lit donc dans
  l'ordre où on produit : le tempo, les sons pas à pas, l'arrangement, le mix,
  puis les machines, les outils et les morceaux à écouter.
- Rien ne se dit deux fois. Le texte du cours sur la rythmique se lit sous les
  étapes de la batterie, celui sur la basse sous la basse, celui sur les sons
  sous l'ensemble. La petite grille de batterie et « Pour commencer » ne se
  montrent que dans les styles sans tuto, où elles restent le seul exemple.
- Un style est une boucle de deux mesures. Ses sons se construisent dans
  l'ordre d'un morceau (kick, batterie, basse, puis ses synthés), chacun
  en cinq ou six étapes. Chaque étape s'écoute seule ou avec les sons d'avant,
  et on passe de l'une à l'autre sans que la boucle s'arrête. Au bout,
  l'ensemble : les sons finis, qu'on coupe et qu'on remet.
- Ce qu'on lit est ce qu'on entend. Les notes et les réglages d'un style sont
  dans `src/data/tutos/<style>.json` ; `scripts/sons/tutos.py` les lit,
  fabrique les boucles et mesure leur spectre. Changer une valeur change la
  page, le son et la courbe.
- Les réglages valent pour n'importe quel synthé : des hertz, des
  millisecondes, des décibels, des numéros de note MIDI. Aucun logiciel n'est
  nommé.
- Les sons sont des fichiers (ADR-122), jamais une synthèse du navigateur. En
  MP3, parce qu'un style en compte plus de trente : 2 Mo au lieu de 18. Chaque
  fichier porte un quart de seconde de sa propre boucle de chaque côté, et le
  navigateur répète la fenêtre du milieu : l'encodeur peut ajouter son silence,
  la boucle reste exacte.
- Les niveaux sont réglés à la mesure (intensité perçue, crêtes, spectre). Ils
  n'ont pas été écoutés par une oreille humaine avant Mika.
- On part des morceaux, pas des textes sur le style. La première boucle du dark
  disco avait été écrite d'après des articles. Mika : « absolument pas du tout »,
  et ses références, le remix de Damon Jee de Power To The People et les
  morceaux de Curses. La seconde a été réglée en mesurant ces morceaux : tempo,
  tenue du kick, porte de la caisse claire, équilibre par tiers d'octave,
  largeur. On mesure un style, on ne recopie jamais un riff, et ses fichiers
  n'entrent ni dans le dépôt ni sur le site. Mika écoute la boucle AVANT la mise
  en ligne : il a choisi celle-ci entre deux.

## Ajouter un style

1. `src/data/tutos/<style>.json`, en français et en anglais, sous
   l'identifiant du style dans le corpus. Un réglage qui agit sur le son porte
   une `cle` ; les clés de chaque machine se lisent dans `tutos.py`.
2. `python scripts/sons/tutos.py <style>` (numpy et ffmpeg), qui écrit
   `public/sons/tutos/<style>/` et `src/data/tutos-mesures/<style>.json`.
3. Rien d'autre : le tuto entre dans le cours dès que le fichier existe, et
   `src/lib/tuto-sons.test.ts` vérifie le reste.

Les notes sont en `[pas, durée, note MIDI, vélocité]`, en doubles croches, et
la batterie en grilles d'un caractère par pas : la même écriture pourra servir
aux modèles à télécharger que Mika veut plus tard.

## Écarté

- Une vidéo : elle ne se compare pas d'un clic, et elle se refait en entier
  pour une valeur changée.
- Un synthé dans la page : ce serait la synthèse du navigateur, retirée par
  ADR-122.
