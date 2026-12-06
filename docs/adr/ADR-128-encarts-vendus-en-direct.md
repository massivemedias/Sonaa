# ADR-128 : des encarts vendus en direct, ciblés par la page

Date : 30 novembre 2026. Statut : accepté.

## Pourquoi

Mika, le 30 novembre 2026 : « je veux avoir de la publicité ciblée dans
SONAA, il faut que je puisse être rémunéré correctement à chaque visite »,
et « si Moog Audio le magasin lance une pub, faut que je puisse la voir dans
des encarts de sonaa.ca ».

ADR-111 avait écarté la bannière payée au nombre de vues. C'est toujours
vrai : fin novembre 2026, SONAA fait environ 1 000 pages vues par semaine,
et une régie comme AdSense rapporterait de 5 à 15 $ par mois. Un encart
vendu au mois à un magasin de musique ne dépend pas du trafic. Mika a
choisi cette voie sur la carte de décision du 30 novembre.

## Ce qui est décidé

- Quatre emplacements : l'accueil (sous les soirées), les cours « Produire
  ce style » (sous les machines), les pages de marques et de machines des
  news, et le calendrier d'une ville (sous les soirées).
- Un encart est une entrée de `ENCARTS` dans `src/lib/encarts.ts` : un
  annonceur, ses emplacements, un lien, une image de 1200 × 400 px dans
  `public/encarts/`, une phrase en français et en anglais, des dates de
  début et de fin, et une cible facultative (styles, marques, villes). Un
  encart ciblé passe devant un encart présent partout.
- Le ciblage vient de la page, jamais du visiteur. Aucun cookie, aucun
  profil, aucun script de régie. La Loi 25 (article 8.1) ne demande donc
  aucun bandeau de consentement.
- Sans annonceur, chaque emplacement dit qu'il est à louer et mène à
  `/annoncer/`, la page que Mika envoie aux magasins. Elle montre les
  chiffres des trente derniers jours, lus en direct (`stats_publiques_site`),
  et porte un formulaire qui écrit dans `demandes_annonce`.
- Les affichages (la moitié de l'encart à l'écran) et les clics sont
  comptés par jour, par encart et par emplacement, sans rien du visiteur :
  le navigateur passe par `api/mesure` de la passerelle, qui appelle
  `mesurer_encarts`. L'onglet Annonces de l'admin les montre, avec les
  demandes des annonceurs.
- Le lien de l'annonceur reçoit `utm_source=sonaa`, `utm_medium=encart` et
  `utm_campaign=<encart>-<emplacement>` s'il n'a pas déjà de `utm_source`.
- Pas de boîte, pas de pilule, pas de crochet : l'encart est posé sous un
  filet, avec la mention « Annonce · <annonceur> » en petites capitales
  (DESIGN.md section 10, ADR-125).

## Ce que cela ne fait pas

- Pas de régie programmatique. À revoir vers 25 000 pages vues par mois
  (Google Ad Manager, Raptive, Mediavine), avec un bandeau de consentement
  et le profilage désactivé par défaut.
- Pas de tarif publié : la page dit « sur demande ».
- Les liens d'affiliation d'ADR-111 restent tels quels.
