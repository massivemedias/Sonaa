# ADR-164 : Assistants IA, résumé ville, llms.txt exact, JSON-LD valide et ancres ChatGPT

Date : 31 décembre 2026
Statut : Accepté (Mission 7 SEO)

## Contexte

ChatGPT est la première source de visites de `sonaa.ca` (environ 150 visites par semaine, surtout vers le calendrier). Avant cette mission :

1. Les pages de ville (`/soirees/<ville>/` et `/en/soirees/<ville>/`) ne donnaient qu'un compteur générique sans la date la plus lointaine ni la date du relevé.
2. `llms.txt` dépassait 380 lignes en listant les 257 styles et les 52 plugins individuellement, contenait encore « $0 » sur les liens d'obtention de la bêta, parlait à tort de « 1,000+ festivals » et écrivait en dur « 22 / 23 cities ».
3. Certains blocs JSON-LD pouvaient laisser une référence `@id` vers `#org` non définie sur `/en/`, `sameAs` ou `image` vides, `availability` figée en `PreOrder` sans `availabilityEnds` au 29 janvier 2027, ou une `endDate` antérieure à `startDate`.
4. Les ancres `#/calendrier/` et `#/clubs/` avec barre finale partagées par ChatGPT devaient être normalisées dans `cheminDuHash()`, et vérifiées avec `?utm_source=chatgpt.com`.

## Décision

1. **Helper partagé `src/lib/resume-ville-soirees.ts`** (avec tests unitaires) utilisé par `scripts/prerender.ts` et `src/atlas/CalendrierPage.tsx` (via `HeroAccueil.tsx` et `src/langue/langue.ts`) pour afficher une phrase factuelle en tête de chaque page de ville et de famille de soirées : nombre exact de soirées à venir, date la plus lointaine, et date du relevé (`data-resume-ville="1"`).
2. **`llms.txt` court et exact** généré dynamiquement depuis les vraies données (`PLUGINS`, `INDEX_LABELS`, `clubsPre`, `festivalsPre`, `PAYS_LIEUX`, `villesConnues`, `MARQUES`, `GUIDES_STUDIO`, `GUIDES_RTFM`, `STUDIO_SORTI`), bêta publique du 2 au 29 janvier 2027, aucune mention de « $0 » ni de tarif futur décidé.
3. **JSON-LD assaini** : `SCHEMA_ORG` ajouté sur `/en/`, `PUBLISHER_ORG` inline sur `SoftwareApplication`, `availability` piloté par `STUDIO_SORTI` avec `availabilityEnds: '2027-01-29'` (y compris `index.html`), `finEvenement()` protégeant `endDate >= startDate`, suppression des tableaux `sameAs` / `image` vides.
4. **Ancres ChatGPT** : `cheminDuHash()` normalise les barres finales sur `#/calendrier` et `#/clubs` (tests ajoutés dans `src/lib/chemins.test.ts`).
5. **Contrôles automatiques** :
   - Nouveau contrôle bloquant `scripts/check-jsonld.ts` (`npm run check:jsonld`) branché dans `scripts/publier.mjs` et `.github/workflows/deploy.yml` (validation JSON-LD sur `dist/`, aucune note/avis inventé, contrôle et liens vivants de `llms.txt`).
   - Extensions Playwright dans `scripts/check-langue-seo.ts` vérifiant le résumé ville FR/EN (pré-rendu + React) et les 6 cas d'ancres `#/calendrier`, `#/clubs`, `?utm_source=chatgpt.com` et `/en/#/...`.

## Conséquences

- Les assistants IA lisent en tête des pages de villes une réponse directe, datée et vérifiable, et une table des matières `llms.txt` concise sans chiffres périmés.
- Toute régression JSON-LD ou lien mort dans `llms.txt` bloque la publication avant déploiement.
- Aucune donnée inventée, aucune promesse tarifaire après le 29 janvier 2027.
