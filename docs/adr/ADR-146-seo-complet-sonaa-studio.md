# ADR-146 : référencement complet de sonaa.ca et 130 pages Sonaa Studio

Date : 26 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 26 décembre 2026 : « maintenant je veux que tu t'occupes à 100 % du
référencement complet du site ! je veux que Sonaa Studio soit mis en avant !
fais des pages.. prends exemple sur massivemedias.com ! je veux un seo vraiment
vraiment complet ! ».

L'audit a aussi révélé quatre défauts concrets :
1. `lang="en"` n'était jamais posé sur les pages `/en/` : `scripts/prerender.ts`
   cherchait `<html lang="fr">`, mais la balise porte aussi `data-theme="retro"`.
2. `index.html` annonçait encore « 219 styles » et ne mentionnait pas Sonaa
   Studio dans le titre, la description ni le JSON-LD.
3. L'accueil pré-rendu citait encore « Track ID », retiré le 6 décembre (ADR-127).
4. `llms.txt` ne contenait ni Sonaa Studio ni FAQ rapide pour les moteurs IA,
   et `robots.txt` ne déclarait pas les robots d'aperçu social.

## Ce qui a été mis en place

- **Registre léger et partagé (`src/studio/seo-guides.ts`)** : douze guides
  FR/EN à forte intention (DAW gratuit Mac/Windows, logiciel électro, clips et
  arrangement, 46 plugins, VST3/CLAP/AU, boîte à rythmes, platines DJ, synthés
  MPE/modulaire, techno/house, drum and bass, DAW Mac, DAW Windows), sans
  importer ni le corpus ni `captures.json`.
- **Dictionnaire bilingue (`src/langue/studio-seo.ts`)** : textes complets, FAQ
  principale (8 Q&R), contenus des 12 guides (3 sections + 3 Q&R chacun), des
  7 familles (2 Q&R chacune) et gabarits des 46 fiches plugins.
- **130 nouvelles pages pré-rendues et navigables en React**
  (`src/studio/StudioPagesSeo.tsx`, `src/studio/studio-seo.css`,
  `src/lib/chemins.ts`) :
  - 24 pages guides (`/studio/<slugFr>/` et `/en/studio/<slugEn>/`)
  - 14 pages familles (`/studio/famille/<famille>/` et `/en/...`)
  - 92 pages plugins (`/studio/plugin/<slug>/` et `/en/...`) avec leurs vraies
    captures et dimensions `captures.json`.
- **Correctifs techniques et données structurées (`index.html`, `scripts/prerender.ts`)** :
  - Correctif `lang="en"` sur toutes les pages `/en/`.
  - Balises `robots`, `og:image:alt`, `og:locale:alternate`, `twitter:title`,
    `twitter:description`, `twitter:image` et `twitter:image:alt` sur toutes les
    pages pré-rendues.
  - JSON-LD `SoftwareApplication` pour Sonaa Studio et chacun des 46 plugins,
    `FAQPage` sur `/studio/`, les guides et les familles, `ItemList` des
    plugins, `Organization` avec `founder`, `WebSite`.
  - Suppression de la mention `Track ID` sur l'accueil FR/EN, mise en avant de
    Sonaa Studio dès le `<title>`, la description et le HTML pré-rendu.
- **Maillage interne** : depuis les 257 pages de styles (FR/EN) vers le guide
  Sonaa Studio adapté à la famille, et depuis les pages marques/machines vers
  le guide VST3/CLAP/AU.
- **`llms.txt` et `robots.txt`** : inspirés de `massivemedias.com`, Sonaa Studio
  en tête, nombre réel de labels, section FAQ rapide IA, liste complète des
  guides, familles et 46 plugins ; `robots.txt` autorise explicitement les
  robots d'aperçu social et les robots IA tout en pointant vers `llms.txt` et
  `sitemap.xml`.

## Ce qui reste inchangé

- Aucune modification du pied de page (`PiedDePage.tsx`), aucun crochet CSS,
  aucune carte arrondie : même grammaire éditoriale `.tete-affiche` et
  `.stu-boite` que le reste du site.
- `indexnow.json` reste sous la limite de 10 000 URLs.
