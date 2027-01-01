# ADR-163 : maillage interne complet et controle des orphelines (Mission 6)

Date : 31 decembre 2026. Statut : accepte.

## Pourquoi

L'audit complet du graphe de liens de `dist/` avant la mission 6 a revele un bogue critique : le label `трип` avait un `slug` vide dans les donnees, ce qui faisait ecrire `/labels//` et `/en/labels//` et ecrasait `dist/labels/index.html` et `dist/en/labels/index.html`. Resultat : 8 liens casses vers `/labels//` et 1 436 fiches `/en/labels/...` devenues orphelines. Neuf autres pages indexables (pages legales, `/annoncer/`, 3 artistes, `/studio/premiere-track/` et `/en/studio/first-track/`) n'avaient aucun lien entrant depuis la racine.

## Ce qui a ete mis en place

1. **Correction du slug vide et des annuaires `/labels/` et `/en/labels/`**
   - `labelsEnLiens()` ignore desormais les entrees sans `slug`.
   - `scripts/prerender.ts` filtre `FICHES_LABELS_VALIDES` (`Boolean(f.slug && f.slug.trim())`) et precalcule `minceParSlug` pour que `/labels/` et `/en/labels/` listent uniquement les labels indexables (plus un lien vers `/labels/demos/`).

2. **Maillage complet sans mur de liens**
   - Module pur `src/lib/maillage.ts` (+ `src/lib/maillage.test.ts`) : `stylesPourMachine`, `machinesPourStyle` et `labelsVoisins`.
   - **Styles** : liens vers les labels (plafonnes a 10), festivals (6), clubs (6), machines/marques reellement emises (6), soirees de la famille par ville (6), styles voisins (8) et guide Sonaa Studio.
   - **Festivals** : liens vers les styles, clubs de la ville, calendrier de la ville et 8 festivals voisins.
   - **Labels** : liens vers les styles associes (8) et 7 labels voisins indexables.
   - **Marques et machines** : 5 a 8 styles utilisant le materiel + guide VST3/CLAP/AU de Sonaa Studio.
   - **Pages Sonaa Studio** : 5 styles precis sur `/studio/`, les 13 guides (`GUIDES_STUDIO`), les 7 familles (`STYLES_PAR_FAMILLE_STUDIO`), les 52 fiches plugins, `aide`, `obtenir`, `premiere-track`, `/studio/rtfm/` et chaque guide RTFM (FR et EN, y compris en React dans `StudioPagesSeo.tsx`).
   - **Orphelines restantes** : liens de pied dans le pre-rendu de `/` (`/annoncer/`, `/conditions/`, `/confidentialite/`, `/mentions/`, `/labels/demos/`), liens `/artistes/<id>/` depuis `/tracks/`, et liens `/studio/premiere-track/` / `/en/studio/first-track/` depuis `/studio/`.

3. **Controle bloquant pre-publication (`scripts/check-maillage.ts`)**
   - Script `npm run check:maillage` branche dans `scripts/publier.mjs` et `.github/workflows/deploy.yml`.
   - Echoue si un lien interne est casse, si une page indexable est orpheline, si sa profondeur depasse 4 clics depuis `/`, ou si les pages temoins perdent leurs liens croises.

## Verification

- Tests unitaires `src/lib/maillage.test.ts`.
- Audit complet du graphe de liens `dist/` via `npm run check:maillage`.
