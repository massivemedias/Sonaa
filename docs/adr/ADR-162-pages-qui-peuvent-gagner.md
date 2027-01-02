# ADR-162 : pages a fort potentiel SEO (Mission 5)

Date : 31 decembre 2026. Statut : accepte.

## Pourquoi

Suite aux missions 1 (langue imposee par l'adresse, ADR-153), 2 (pages dediees clubs et festivals, ADR-157), 4 (bande Sonaa Studio, ADR-159) et 3 (sitemaps decoupes, IndexNow incremental et noindex des labels presque vides, ADR-161), la mission 5 aligne les pages les plus recherchees (volumes Semrush du 31 decembre 2026) sans aucun fait invente, sans cannibalisation de requete et sans promesse tarifaire apres la beta.

## Ce qui a ete mis en place

1. **Une requete = une page pour Sonaa Studio**
   - Titres `free daw` / `daw gratuit` portes par `/en/studio/` et `/studio/` avec reponse en tete et `SONAA` en fin de titre.
   - Guide `daw-gratuit` recentre sur la decouverte de la beta (2 au 29 janvier 2027), `logiciel-electro` aligne sur `logiciel mao gratuit`, `daw-mac` et `daw-windows` precises.
   - Nouveau guide comparatif honnete `comparatif-daw` (`/studio/comparatif-daw-gratuit/` et `/en/studio/best-free-daw-comparison/`) : ce que Sonaa Studio fait, ce qu'il ne fait pas, et quand GarageBand, Waveform Free, Ardour, LMMS, Ableton Live, FL Studio, Bitwig ou Reaper sont plus adaptes.
   - Aucun prix mentionne et aucune promesse de gratuite apres la beta du 2 au 29 janvier 2027.

2. **Vraie page « Genres de musique electronique » (`/styles/` et `/en/styles/`)**
   - H1 et titre orientes requete (`electronic music genres` / `genres de musique electronique`).
   - Tableau HTML complet des 257 genres (`src/atlas/TableauGenres.tsx` et pre-rendu) avec Genre, Famille, Annee, BPM et Origine courte tiree de `rythmes.json`.
   - Filtre client leger et defilement horizontal sur mobile sans debordement.

3. **Motifs de batterie lisibles en texte et top 30 styles**
   - Nouveau module pur `src/lib/motif-texte.ts` (`TOP_30_STYLES`, `FAMILLE_MOTIF_ID`, `formaterMotifTexte`, `extraireOrigineCourte`, `titreStyleSeo`) avec tests unitaires.
   - Grille texte alignee (`1... 2... 3... 4...` + `X / x / .`) ajoutee sur les 14 familles (dont Techno et House), sur les 30 styles majeurs en tete (`src/atlas/MotifTexteBloc.tsx`), et sous la grille interactive dans `CoursDuStyle.tsx` pour les 257 styles.
   - Liens vers les festivals jouant le style (avec annee verifiee ou `date a venir` / `date TBA`) et vers `/soirees/`.

4. **Festivals 2027 par pays et par mois (seuil >= 5 dates verifiees)**
   - Nouveaux modules `src/lib/festivals-2027-chemins.ts` (leger, sans importer le corpus des lieux) et `src/lib/festivals-2027.ts` (+ tests unitaires).
   - 34 pages dediees FR/EN (`/festivals/2027/<pays|mois>/`) : 9 pays (Pays-Bas 20, Allemagne 18, Royaume-Uni 17, Canada 14, Espagne 11, Etats-Unis 9, France 9, Belgique 8, Croatie 8) et 8 mois (fevrier a septembre 2027).
   - Composant `src/atlas/Festivals2027Page.tsx` monte par `LieuxPage` sans charger MapLibre.
   - Mention explicite `date a venir` / `date TBA` des qu'une prochaine edition n'est pas encore datee.

5. **Titres et descriptions orientes clic**
   - Reponse en tete et `SONAA` en fin de titre sur `/clubs/<ville>/`, `/soirees/<ville>/`, `/soirees/<ville>/<famille>/`, `/festivals/`, `/styles/` et les 30 styles principaux, synchronises entre `scripts/prerender.ts`, `src/langue/langue.ts`, `ParcourirView.tsx`, `LieuxPage.tsx` et `CalendrierPage.tsx`.
   - Aucune modification sur les labels hors sujet comme Aftermath Entertainment.

## Verification

- Tests unitaires `src/lib/motif-texte.test.ts`, `src/lib/festivals-2027.test.ts` et `src/lib/chemins.test.ts`.
- Controle Playwright `scripts/check-langue-seo.ts` etendu aux paires `styles-idx`, `comparatif` et `fest-2027`, plus verification du `<table>` sur `/styles/` et des motifs `<pre>` sur `drum-and-bass`, `techno` et `house`.
