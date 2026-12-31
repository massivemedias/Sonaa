# ADR-157 : pages dédiées pour chaque club, salle, festival, ville et famille de soirées

- **Date** : 31 décembre 2026
- **Statut** : acceptée, en ligne
- **Contexte** : Mission 2 SEO (après ADR-153)

## Problème

Le contrôle Playwright de la mission 1 (`scripts/check-langue-seo.ts`) a confirmé la cause des refus Google sur les clubs et festivals individuels (ex. `/clubs/toronto-ca/rhythm-toronto/`, `/festivals/sonus-croatie/`, `/clubs/berlin-de/berghain-berlin/`, `/festivals/ade-amsterdam-pays-bas/`), même en français :

1. `src/atlas/LieuxPage.tsx` montait l'atlas complet (`.lx-plan`, carte MapLibre, filtres, centaines de lignes) et imposait le même `<h1>` (« Atlas des clubs, salles et festivals ») sur toutes ces adresses.
2. Les pages de villes (`/clubs/<ville>/`), de soirées par ville (`/soirees/<ville>/`) et de familles de soirées (`/soirees/<ville>/<famille>/`) perdaient leur propre `<h1>` après montage de React (titre générique de l'atlas ou « Ne manque plus une soirée »), et `src/lib/chemins.ts` jetait le segment de famille des URL `/soirees/<ville>/<famille>/`.
3. `src/atlas/ParcourirView.tsx` ne mettait pas à jour `document.title` lors de la navigation interne entre styles, familles et index.

## Décision

1. **Page dédiée par lieu ou festival (`src/atlas/FicheLieuPage.tsx` + `src/atlas/fiche-lieu.css`)** : quand l'ancre demande `?lieu=` ou `?festival=`, le wrapper `LieuxPage` rend directement `FicheLieuPage` sans monter `MapLibre` ni charger `lieux-decouverts.json`. La page affiche le fil d'Ariane, la nature, le nom du lieu en `<h1>`, ses faits, sa description, ses liens officiels, la prochaine édition (pour les festivals datés avec source), ses styles reliés vers `/styles/...`, ses prochaines soirées (pour les villes couvertes par le calendrier), 5 à 10 voisins utiles (autres clubs et festivals de la ville ou du pays), puis les liens de retour vers la ville, l'index des festivals et l'atlas complet. Mise en page plate éditoriale (filets `var(--filet)`, `var(--police-titre)` sur `h1` uniquement, aucune pilule, aucune carte arrondie empilée, aucun dégradé, aucune bordure gauche).
2. **Titres et `<h1>` alignés partout** :
   - `AtlasLieux` (dans `src/atlas/LieuxPage.tsx`) adapte son `<h1>` et `document.title` (via `poserTitrePage`) selon la ville active ou le mode festivals, synchronise `villeActive` sur `hashchange` et ajoute un lien discret « Voir la fiche » vers chaque fiche dédiée depuis les lignes dépliées et la fiche carte.
   - `src/lib/chemins.ts` ajoute `FAMILLES_SOIREES_SLUGS` (sans importer le corpus) pour conserver `?famille=` dans `hashDuChemin` et reconstituer `/soirees/<ville>/<famille>/` dans `cheminDuHash`. `scripts/prerender.ts` transmet désormais `&famille=${f.id}` sur ces pages.
   - `src/atlas/HeroAccueil.tsx` accepte un `titre` optionnel. `src/atlas/CalendrierPage.tsx` lit `?famille=` pour préfiltrer le calendrier sans écraser les préférences sauvegardées et affiche le `<h1>` et le titre propres à la ville ou à la famille de soirées.
   - `src/atlas/ParcourirView.tsx` appelle `poserTitrePage` à chaque changement de niveau (racine, famille, genre).
3. **Vérification renforcée (`scripts/check-langue-seo.ts`)** : ajoute la 11e paire `soirees-famille` si présente dans `dist/`, compare le `<h1>` rendu au `<h1>` pré-rendu sur les paires, et vérifie l'unicité (titre, `<h1>`, texte principal distincts, absence de `.lx-plan`, présence d'un extrait de description) sur `/clubs/toronto-ca/rhythm-toronto/`, `/clubs/berlin-de/berghain-berlin/`, `/clubs/berlin-de/tresor-berlin/`, `/festivals/sonus-croatie/` et `/festivals/ade-amsterdam-pays-bas/`.

## Conséquences

- Chaque fiche de club ou de festival est désormais une vraie page distincte après hydratation React, fidèle à son HTML pré-rendu, et ne charge plus inutilement la carte ni les salles découvertes.
- Les doublons liés au mélange de langues (ADR-153) et au gabarit unique de l'atlas (ADR-157) étant tous deux corrigés, Mika peut lancer la validation des doublons dans Google Search Console après la mise en ligne.
