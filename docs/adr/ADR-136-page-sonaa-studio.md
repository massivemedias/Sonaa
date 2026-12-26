# ADR-136 : la page de Sonaa Studio

Date : 25 décembre 2026. Statut : accepté, complété par ADR-139 (l'accueil montre les
mêmes choses, et la sortie a une date).

## Pourquoi

Mika, le 25 décembre 2026 : « bientôt disponible sur Mac et Windows, et mets
tous les plugins intéressants là-dedans, fais une belle page attirante ».
L'ADR-135 repoussait la page à la sortie : cette demande la remplace sur ce point.

## Ce qui est décidé

- Une adresse, `/studio/` et `/en/studio/`, pré-rendue, avec son image de
  partage. L'accueil y mène par « Voir tous les plugins », et la septième
  entrée de l'ouverture aussi.
- Le nom puis « Bientôt disponible sur Mac et Windows » vont d'un bord à l'autre
  de leur colonne. Le corps des lettres se calcule sur la largeur du bloc et sur
  des proportions mesurées (`TitreStudio.tsx`) : l'accueil et la page partagent
  ce titre. Changer un mot, c'est remesurer sa proportion.
- Les 46 plugins sont rangés en sept familles, une ligne chacune
  (`FAMILLES_STUDIO`, `src/studio/plugins.ts`). En Rétro, ces lignes sont les sept
  bandes du ruban de l'accueil (ADR-133). Une affiche de festival en quatre rangs
  sur un aplat jaune les a précédées d'un jour, refusée par Mika. Dessous, la
  rangée du logiciel : les 46 appareils à leur vraie taille, l'un après l'autre.
  Un nom y mène, et la défiler allume le nom.
- Puis un chapitre par famille, avec les faces ouvertes en grand : Live et
  Track, Synthés, Batteries, Platines, Effets. Enfin une fiche, « Dans la boîte ».
- Le nom porte le logo d'origine, la calligraphie de la barre du logiciel, puis
  « Studio » dans la police des titres (`src/studio/NomStudio.tsx`). Mika, le même
  soir : « et mets le logo originale Sonaa Studio ». Sur l'accueil, sur la page et
  dans l'entrée du menu ; jamais redessiné, seulement à l'encre du fond.
- Aucune carte, aucune pilule, aucun dégradé, aucun fond de couleur : la nuit, le
  ruban et de vraies captures. Elles suivent le thème et la langue, et ne se chargent qu'en approchant.
- Ni prix ni date. L'interrupteur reste `TELECHARGEMENT_STUDIO` ; une fois
  rempli, le titre dit « Disponible sur Mac » et le bouton télécharge. Windows
  y entrera quand un paquet Windows existera.

## Ce qui reste vrai seulement si on le tient

- Les chiffres (46 plugins depuis Cargo, 301 sons, 257 styles) viennent du dépôt
  du Studio, relevés le 26 décembre 2026. Un plugin de plus : sa famille dans
  `plugins.ts`, sa phrase dans les deux langues, ses captures.
- Windows : l'app se compile et s'ouvre dans Wine, elle n'a jamais été essayée
  sur un vrai PC. La page dit « bientôt », jamais « disponible ».
- Vintage est recadré : la gauche de sa face porte des noms de marques à l'envers.
- Drum Box, et jamais son ancien nom : c'est celui d'une machine d'Elektron.

## Refaire les captures

Un sous-dossier `plugins/` à côté des écrans de l'ADR-135, en images
`<plugin>[-grand]-<sombre|retro>-<fr|en>.png` prises à deux fois la taille, puis
`npx tsx scripts/captures-studio.ts <dossier>` : il écrit les WebP et leurs
mesures dans `src/studio/captures.json`.

L'image de partage (`public/studio/partage-fr.jpg` et `partage-en.jpg`) est le haut
de cette page en Rétro, en 1200 x 630. Les familles y sont écrites : à refaire quand
l'une d'elles change.

## Écarté

- Une grille de 45 vignettes avec un nom et un texte chacune : c'est la page que
  tout le monde fait, et personne ne la lit.
- Mettre les captures en cache d'avance : 12 Mo pour qui n'ouvre jamais la page.

## Mise à jour du 26 décembre 2026 : les noms au survol, le long des bandes

Mika, devant les noms posés tout droit : « je veux le voir afficher au hover et
je veux que ça suive les colonnes courbées, là ça dépasse ».

- Au repos, une bande ne dit que sa famille. Ses plugins se montrent quand la
  souris vient dessus, virage et montée compris ; au doigt, un appui l'ouvre.
- En Rétro sur grand écran, les noms sont écrits sur un chemin au milieu de la
  bande (`src/studio/NomsEnCourbe.tsx`). Le tracé se relit dans le CSS du ruban,
  il n'est écrit qu'une fois. Le texte rapetisse si la place manque.
- Au téléphone il n'y a ni survol ni virage : les noms s'y lisent toujours.
