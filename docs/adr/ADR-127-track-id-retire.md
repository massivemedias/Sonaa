# ADR-127 : Track ID est retiré

Date : 6 décembre 2026. Statut : accepté. Remplace ADR-091.

## Pourquoi

Mika : « Enlève Track ID (Shazam) de SONAA et désabonne-toi de AudD Indie ».
La reconnaissance de morceau passait par l'API payante d'AudD (5 USD par mois).

## Ce qui est décidé

- La page `/reconnaitre/`, le bouton Track ID de la barre du haut, du menu
  mobile et de l'accueil, l'entrée « Mes écoutes » du menu du compte sont
  retirés, avec tout `src/reconnaitre/`.
- « Entendu récemment » sur la fiche d'un style et l'onglet Scans de l'admin
  partent aussi : ils ne vivaient que des morceaux nommés par AudD.
- La passerelle perd `api/reconnaitre-track`, `api/scan` et la variable
  `AUDD_API_KEY`. La section « Ce qui est partagé » de la page de
  confidentialité, qui ne parlait que d'AudD, est retirée.
- Les tables Supabase (`scans`, écoutes du compte) restent en place : les
  supprimer est irréversible et ne coûte rien à garder.
- L'adresse `/reconnaitre/` n'est plus pré-rendue ; elle retombe sur l'accueil.

## Ce qui reste à faire hors du dépôt

- Redéployer la passerelle (`wrangler deploy`) et retirer le secret
  `AUDD_API_KEY` (`wrangler secret delete AUDD_API_KEY`).
