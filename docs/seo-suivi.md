# Suivi SEO hebdomadaire : sonaa.ca

Une ligne par semaine, chaque lundi, à partir de Google Search Console, de `#/admin/seo` et de `#/admin/studio`.

## Tableau de suivi

| Semaine | Pages indexées | Doublons | Clics Google (28 j) | Visites ChatGPT (/ sem) | Visites Studio | Inscriptions | Notes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2026-12-31 | 6 080 | 2 535 | 91 (74 600 aff., pos. 8,6) | ~150 | ~53 (26-30 déc.) | 18 | Départ avant les missions SEO 1 à 8 |

## Procédure chaque lundi

1. **Google Search Console** (`Pages`) : relever les pages indexées et les doublons (« page en double, Google n'a pas choisi la même URL canonique »).
2. **Google Search Console** (`Performances`, 28 derniers jours) : relever les clics, les affichages et la position moyenne.
3. **`#/admin/seo`** (fenêtre 7 jours) : relever les visites provenant de `ChatGPT`, les visiteurs estimés humains (hors Singapour et centres de données), les visites `Sonaa Studio` et les clics des bandes Studio.
4. **`#/admin/studio`** : relever le nombre total d'inscriptions à la bêta.

## Audit Lighthouse mobile (avant Mission 8, 2027-01-01)

Mesures prises sur `https://sonaa.ca` en mode mobile simulé (Lighthouse 13.9.1) avant les optimisations de la mission 8 :

| Page | Perf | SEO | A11y | FCP | LCP | TBT | CLS | Poids |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Accueil (`/`) | 100 | 100 | 100 | 1,0 s | 1,0 s | 30 ms | 0,001 | 1 466 KiB |
| Studio (`/studio/`) | 100 | 100 | 100 | 1,0 s | 1,0 s | 0 ms | 0 | 1 164 KiB |
| Guide (`/studio/daw-gratuit-mac-windows/`) | 100 | 100 | 100 | 0,9 s | 0,9 s | 0 ms | 0 | 723 KiB |
| Style (`/styles/techno/dub-techno/`) | 99 | 100 | 100 | 1,0 s | 1,0 s | 60 ms | 0 | 2 787 KiB |
| Soirées (`/soirees/montreal-ca/`) | 75 | 100 | 100 | 1,2 s | 7,0 s | 110 ms | 0,062 | 7 993 KiB |
| Club (`/clubs/berlin-de/berghain-berlin/`) | 78 | 100 | 100 | 1,0 s | 6,4 s | 50 ms | 0 | 1 128 KiB |
| Festival (`/festivals/ade-amsterdam-pays-bas/`) | 77 | 100 | 100 | 1,0 s | 6,4 s | 50 ms | 0 | 1 086 KiB |
| Label (`/labels/warp-records/`) | 100 | 100 | 100 | 1,0 s | 1,0 s | 70 ms | 0 | 2 098 KiB |
| Machine (`/news/marques/elektron/analog-rytm/`) | 90 | 100 | 99 | 1,0 s | 3,6 s | 0 ms | 0 | 703 KiB |

Les mesures après déploiement seront ajoutées ici dans la même session une fois la mission 8 en ligne.
