# ADR-139 : Sonaa Studio en première page, et la fin des emplois

Date : 26 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Mika, le 26 décembre 2026, devant l'entrée « Emplois » du menu : « sur le site
enlève tout de Emploi.. je veux que tu mettes en première page et premier lien
toutes les infos de Sonaa Studio ! » Puis, le même soir, à propos de la sortie :
« release le 1er janvier, gratuitement, version bêta ».

## Sonaa Studio d'abord

Depuis le même jour, l'accueil n'en garde que l'essentiel : voir ADR-141.

- **Premier lien** : « Sonaa Studio » ouvre le menu du haut, celui du téléphone
  et les sept entrées de l'accueil. Son sous-menu mène aux chapitres de sa page
  (`#/studio/synthes`, `#/studio/boite`...).
- **Première page** : l'ouverture de l'accueil porte son nom, sa sortie et son
  bouton. Dessous viennent ses écrans, ses 46 plugins, la rangée d'appareils, ses
  chapitres et sa fiche. Les soirées, les styles, les labels, les mixtapes et les
  news suivent, inchangés ; « Ce soir, on sort où ? » titre les soirées.
- **Rien n'est en double** : l'accueil et la page `/studio/` partagent
  `src/studio/Programme.tsx` (familles, rangée) et `src/studio/Chapitres.tsx`.
- **En Rétro**, le ruban de l'annonce entre en haut à droite, passe derrière la
  fenêtre, et ses sept bandes portent les sept familles de plugins.
- **La sortie** : « Bêta gratuite le 2 janvier sur Mac, Windows bientôt ». Annoncée
  d'abord pour le 1er, elle a été repoussée d'un jour par Mika : Drum Box se
  reconstruit, et « c'est mieux de créer de l'attente ». Mika a aussi
  tranché le même jour : « Mac le 1er, Windows plus tard », Windows sortant après
  un essai sur un vrai PC. La phrase
  des titres de page est `etatDuStudio` (`src/lib/studio.ts`), celle de l'écran
  est dans `src/studio/TitreStudio.tsx`. Remplir `TELECHARGEMENT_STUDIO` met le
  téléchargement et retire la date, seulement après le « publie » de Mika.
- Le titre et la description de l'accueil pour les moteurs de recherche restent
  ceux des soirées : c'est par elles qu'on trouve le site.
- `sonaa.ca/#sonaa-studio`, déjà partagé, ouvre l'accueil, donc Sonaa Studio.

## Plus d'emplois

- Retirés : l'entrée du menu, `/emplois/` et ses pages par ville et par offre, le
  plan du site, l'onglet du profil, celui de l'administration, les deux lignes du
  menu du compte, la moisson toutes les six heures et sa case dans le Refresh.
- Une ancienne adresse `/emplois/...` ouvre l'accueil.
- **Les offres et les CV déposés restent dans la base**, sans page pour les
  lire : les effacer ne se défait pas, et Mika ne l'a pas demandé. Les
  migrations SQL restent aussi, elles sont l'histoire de la base.
- Le code est dans l'historique git, avant ce commit. Les démos se servaient de
  sa feuille de style : elle s'appelle maintenant `demos-structure.css`.
