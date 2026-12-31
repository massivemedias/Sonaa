# ADR-161 : ménage de l'index, sitemaps découpés, `lastmod` réel et IndexNow incrémental

- **Date** : 31 décembre 2026
- **Statut** : acceptée, en ligne (lot 1 ; `noindex` massif sur labels en attente de validation de Mika)
- **Contexte** : Mission 3 SEO (après ADR-153, ADR-157 et ADR-159)

## Problème

1. `sitemap.xml` contenait toutes les pages (~9 143 URLs) en un seul bloc avec la date du jour comme `lastmod` partout, empêchant Google de savoir ce qui change vraiment et de voir quelles familles de pages sont indexées dans Search Console.
2. `indexnow.json` envoyait jusqu'à 10 000 URLs à chaque déploiement, même quand presque rien n'avait changé.
3. Les soirées manuelles passées (sorties de la requête des 60 prochains jours) et les lieux/festivals marqués `inactif` disparaissaient en 404.
4. Des centaines de fiches de labels générées par gabarit court et sans sorties ni pistes restent indexables, mais un passage massif en `noindex` (> 100 pages) nécessite le feu vert explicite de Mika avec les comptes et 10 exemples.

## Décision

1. **Bibliothèque dédiée (`scripts/lib/sitemaps.ts` + `scripts/lib/sitemaps.test.ts`)** :
   - Découpe les URLs indexables en 8 sitemaps par sorte de page : `sitemap-studio.xml`, `sitemap-styles.xml`, `sitemap-festivals.xml`, `sitemap-clubs.xml`, `sitemap-soirees.xml`, `sitemap-labels.xml`, `sitemap-machines.xml`, `sitemap-autres.xml`.
   - Génère `sitemap.xml` comme `<sitemapindex>` listant chaque sitemap enfant non vide avec sa date `<lastmod>` la plus récente.
   - Calcule une empreinte SHA-1 courte (`titre + description + corps`) pour chaque page et compare avec `sitemap-empreintes.json` publié précédemment : une page inchangée conserve sa vraie date `lastmod`. En cas d'amorçage sans empreintes précédentes, `bootstrap = true` évite tout envoi massif à IndexNow.
2. **IndexNow incrémental (`scripts/prerender.ts` + `.github/workflows/deploy.yml`)** :
   - `indexnow.json` ne contient plus que les adresses vraiment nouvelles ou modifiées.
   - Le workflow `deploy.yml` vérifie `urlList.length` avant de poster : si `0`, aucun appel inutile n'est envoyé.
3. **Soirées passées et festivals/lieux terminés (`scripts/prerender.ts` + `src/atlas/FicheLieuPage.tsx` + `src/langue/langue.ts`)** :
   - Les soirées manuelles des 90 derniers jours sont servies avec `noindex, follow`, `canonical` vers `/soirees/<ville>/` et un lien vers les prochaines soirées de la ville.
   - Les festivals dont la dernière édition datée est terminée affichent un bloc « Édition terminée » (FR/EN) avec liens vers la ville et l'index des festivals.
   - Les lieux et festivals `inactif: true` sont servis avec `noindex, follow` et `canonical` vers la ville ou `/festivals/`.
4. **Audit des pages minces et des liens cassés (`scripts/mesurer-pages-minces.ts`, `npm run audit:seo`)** :
   - Mesure la longueur réelle de texte propre (hors `<nav>`) de chaque section indexable dans `dist/`.
   - Liste les liens internes cassés et les éventuels liens vers `/emplois/`.
   - Mesure les labels minces (gabarit générique ou texte < 120 caractères, 0 sortie Discogs, 0 piste du corpus) sans appliquer le `noindex` massif avant validation de Mika.

## Conséquences

- Search Console peut désormais suivre séparément l'indexation de chaque type de page via `sitemap.xml`.
- Les moteurs compatibles IndexNow ne reçoivent que les changements réels.
- Les soirées manuelles passées et éditions terminées ne laissent plus de pages mortes.
- Le passage en `noindex` du lot de labels gabarits/vides attend la confirmation oui/non de Mika.
