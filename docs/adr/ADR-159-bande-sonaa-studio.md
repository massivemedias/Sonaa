# ADR-159 : une bande sobre Sonaa Studio sur chaque page de contenu

- **Date** : 31 décembre 2026
- **Statut** : acceptée, en ligne
- **Contexte** : Mission 4 SEO (avant l'ouverture de la bêta du 2 janvier 2027 à 14 h, heure de Montréal)

## Problème

La majorité du trafic organique et IA (ChatGPT en tête) arrive sur le calendrier, les villes, les clubs, les festivals, les styles, les labels, les machines et les news, sans jamais voir Sonaa Studio. De plus, environ 6 visites sur 10 se font sur téléphone, où l'app desktop (Mac et Windows) ne s'installe pas.

## Décision

1. **Composant unique (`src/studio/BandeStudio.tsx` + `src/studio/bande-studio.css`)** : une seule bande sobre intégrée dans le flux de la page (jamais en fenêtre surgissante, jamais collée en bas/haut), délimitée par deux filets `var(--filet)`, sans pilules, sans cartes arrondies empilées, sans dégradés, sans bordure gauche, avec des cibles tactiles de 44 px.
2. **Texte contextuel en français et anglais (`src/langue/langue.ts`)** :
   - Style / famille / index : « Fais ta propre boucle de [style] : les clips sont déjà dans Sonaa Studio ».
   - Calendrier / ville / club / festival : « Tu produis aussi ? ».
   - Machine / marque : « Branche-la dans Sonaa Studio ».
   - Label : « Envoie ta démo », puis lien secondaire vers le dépôt de démos (et Studio).
   - News : « Passe de l'actu à la prod ».
   - L'état de la bêta vient exclusivement de `useSortieStudio()` et `etatDuStudio(langue, sorti)` (`src/lib/sortie-studio.ts`, `src/lib/studio.ts`), jamais d'un texte figé. Aucun prix écrit, aucune promesse sur l'après-bêta, liste des 52 plugins intacte.
3. **Adaptation téléphone (`estMobile` dans `src/lib/studio.ts`)** : sur téléphone et tablette, le bouton principal devient « Reçois le lien sur ton ordinateur » et ouvre la fenêtre d'inscription existante (`src/studio/Prevenir.tsx`) sans inscrire personne sans son geste. Sur ordinateur, le bouton mène à `/studio/` (ou `/en/studio/`).
4. **Une seule bande par page** : ajoutée sur `CalendrierPage.tsx`, `LieuxPage.tsx`, `FicheLieuPage.tsx`, `ParcourirView.tsx` (et retrait de l'ancien bloc statique `coursStudioTitre` dans `CoursDuStyle.tsx`), `LabelPage.tsx`, `MarquesNews.tsx` et `NewsPage.tsx`.
5. **Mesure sans cookie (`src/lib/mesure.ts`)** : réutilise le pipeline existant `mesurerEncart` / `api/mesure` / `mesure_encarts` via `cibleMesureStudio(sorte)` (`encart: "studio-<sorte>"` et emplacement autorisé `'accueil' | 'cours' | 'marque' | 'calendrier'`), sans modification du Worker ni migration SQL. Les affichages (50 % visible via `IntersectionObserver`) et les clics apparaissent directement dans l'onglet Annonces de l'admin (`stats_encarts`).

## Conséquences

- Chaque visiteur des pages à fort trafic découvre Sonaa Studio dans son contexte, sur ordinateur comme sur téléphone, sans nuire à la lecture.
- Aucune nouvelle clé, aucun courriel envoyé, aucune modification du catalogue de 52 plugins.
