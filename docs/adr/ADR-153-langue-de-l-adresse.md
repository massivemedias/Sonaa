# ADR-153 : chaque adresse de contenu impose sa langue

Date : 31 décembre 2026. Statut : accepté.

## Pourquoi

Dans Search Console (inspection de `https://sonaa.ca/studio/plugin/bass/`),
Google voyait la page française avec `<html lang="en">` et le titre anglais
« Bass: synths plugin in Sonaa Studio ». Résultat : les pages `/en/` étaient
rejetées comme copies des pages françaises (2 535 doublons recensés).

Cause racine : dans `src/langue/langue.ts`, `langueDeLAdresse()` ne répondait
que pour `/en/`. Sur une adresse française, elle retournait `null`, donc
`langueDuNavigateur()` prenait la main. Comme Googlebot se présente en anglais,
React écrasait le HTML français pré-rendu par la version anglaise.

De plus, `cheminDuHash()` renvoyait toujours un chemin français, ce qui faisait
sortir les visiteurs anglophones de `/en/` pendant la navigation interne, et
plusieurs composants écrasaient le `<title>` pré-rendu par un titre générique.

## Ce qui a été décidé

- `langueDeLAdresse(chemin, hash)` (`src/lib/chemins.ts`) : toute adresse sous
  `/en/` est en anglais, toute autre adresse de contenu est en français. Seule la
  racine nue `/` (sans ancre de page) suit encore le navigateur. Le choix
  manuel (`localStorage['sonaa-langue']`) garde la priorité.
- `cheminDansLangue(chemin, cible)` et `cheminDuHash(hash, cible)` conservent
  le préfixe `/en/` pendant la navigation interne en anglais (y compris les
  slugs propres aux guides Studio) et replient sur `/en/` pour les rares routes
  sans équivalent anglais. `choisirLangue()` bascule directement vers l'URL
  jumelle.
- `src/atlas/AvisLangue.tsx` : barre plate et discrète quand la langue de
  l'adresse diffère de celle du navigateur (sans choix manuel), avec un lien
  direct vers la jumelle et aucune redirection automatique.
- `src/lib/seo-tete.ts` : `poserTitrePage()` préserve le `<title>` pré-rendu
  à l'arrivée sur une page connue ; `synchroniserMetaRoute()` maintient
  `canonical`, `og:url`, `hreflang` et `lang` lors de la navigation interne.
- Pages machines (`NewsPage.tsx` / `MarquesNews.tsx`) : un seul `<h1>`, celui
  de la marque ou machine affichée.
- Garde-fou Playwright `scripts/check-langue-seo.ts` (`npm run check:langue-seo`,
  ajouté à `npm run publier`) : ouvre dix paires FR/EN en `en-US` avec stockage
  vide et vérifie `lang`, `title`, `description`, `canonical`, `og:*`,
  `hreflang`, `h1`, l'avis de langue et la navigation `/en/`.

## Conséquences

- Les robots anglophones lisent désormais les pages françaises en français et
  les pages `/en/` en anglais.
- La validation des doublons dans Search Console devra être demandée seulement
  après la mission 2 (pages dédiées par club et festival).
