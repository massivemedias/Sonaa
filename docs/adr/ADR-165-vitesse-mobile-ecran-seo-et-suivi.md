# ADR-165 : Vitesse mobile, écran SEO admin, suivi hebdomadaire et liste de liens

Date : 1er janvier 2027
Statut : Accepté (Mission 8 SEO)

## Contexte

Un audit Lighthouse mobile en production sur 9 types de pages (`https://sonaa.ca`, 1er janvier 2027) a montré de très bons scores sur l'accueil (100), `/studio/` (100), un guide (100), un style (99) et un label (100), mais quatre points à corriger :

1. `/clubs/berlin-de/berghain-berlin/` (78, LCP 6,4 s) et `/festivals/ade-amsterdam-pays-bas/` (77, LCP 6,4 s) téléchargeaient `fond-de-carte.js` (MapLibre, 291 Ko gzip / 1 Mo brut) alors que les fiches dédiées n'affichent aucune carte.
2. `/soirees/montreal-ca/` (75, LCP 7,0 s) chargeait `structures.js` (377 Ko gzip) et `lieux-et-festivals.js` (243 Ko gzip) uniquement pour obtenir la correspondance genre -> famille et les 20 noms de villes.
3. `/news/marques/elektron/analog-rytm/` (90, LCP 3,6 s) importait `LectureArticle` sans chargement différé, et `src/main.tsx` chargeait encore `@fontsource-variable/google-sans-flex/wdth.css` alors que le thème unique Retro utilise `Google Sans`, `Titan One` et `Caprasimo`.
4. Il manquait un écran d'administration SEO regroupant les sources, les sortes de pages, le tunnel vers Sonaa Studio et l'isolement des robots probables (Singapour et centres de données), ainsi que `docs/seo-suivi.md` et `docs/liens-a-demander.md`.

## Décision

1. **Performance mobile** :
   - Découpage de `src/atlas/LieuxPage.tsx` en un routeur léger qui charge `src/atlas/AtlasLieux.tsx` (et MapLibre) uniquement pour la vue carte complète.
   - Extraction de `VILLES_CLUBS` dans `src/data/villes-clubs.ts` (réexporté par `src/data/lieux-et-festivals.ts`) et remplacement de `structures.ts` par `src/data/resume-styles.json` (37 Ko) dans `CalendrierPage.tsx` et `ChoixStyles.tsx`.
   - Retrait de l'import CSS inutilisé `@fontsource-variable/google-sans-flex/wdth.css` dans `src/main.tsx`, ajout de `<link rel="preconnect" href="https://sonaa-sets.massivemedias.workers.dev" crossorigin />` dans `index.html`, et chargement différé de `LectureArticle` dans `NewsPage.tsx`.
2. **Écran admin SEO (`#/admin/seo`)** :
   - Ajout de fonctions pures testées dans `src/lib/seo-admin.ts` (+ `seo-admin.test.ts`), enrichissement des moteurs/assistants IA dans `src/lib/statistiques.ts` (Perplexity, Copilot, Gemini, Ecosia, Qwant), nouveau composant `src/atlas/SeoAdmin.tsx` branché dans `src/atlas/AdminPage.tsx` et textes FR/EN dans `src/langue/langue.ts`.
   - Réutilise uniquement les appels existants (`statsSite`, `statsEncarts`, `listerAttenteStudio`) sans aucune migration ni redéploiement du worker.
3. **Suivi et acquisition de liens** :
   - Création de `docs/seo-suivi.md` (tableau hebdomadaire avec ligne de départ du 31 déc. 2026 et relevé Lighthouse mobile avant) et `docs/liens-a-demander.md` (30 cibles réelles et pertinentes avec messages FR/EN prêts à envoyer par Mika).

## Conséquences

- Les pages clubs, festivals et soirées évitent plusieurs centaines de kilo-octets de JavaScript inutile sur mobile.
- L'équipe dispose d'une vue unifiée `#/admin/seo` distinguant visiteurs humains estimés et trafic probable de centres de données.
- Les 8 missions du programme SEO sont toutes livrées et documentées.
