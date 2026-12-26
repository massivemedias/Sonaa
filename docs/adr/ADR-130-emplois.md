# ADR-130 : les emplois, offres des salles et banque de profils

Date : 7 décembre 2026. Statut : retiré le 26 décembre 2026, voir ADR-139.

## Pourquoi

Mika, le 7 décembre 2026 : « que les salles proposent des postes, barman,
cherche DJ, busboy, n'importe quoi, et un truc recherche d'emploi pour que
les gens mettent leur CV et que les salles puissent aller chercher. Les
salles, les festivals, les bénévoles, tout pour faire travailler les gens. »

## Ce qui est décidé

- Une section `/emplois/` (ancre `#/emplois`), dans le menu, la rangée du
  haut et le pied de page, avec quatre onglets : Offres, Profils, Publier une
  offre, Mon profil.
- Les offres (`offres_emploi`) se lisent sans compte. Tout membre connecté
  publie au nom d'une salle, d'un club, d'un festival ou d'un collectif, sans
  validation préalable. Huit catégories (bar, DJ, technique, service,
  sécurité, production, communication, autre), trois rémunérations (payé, au
  cachet, bénévole). Une offre vit 14 à 90 jours (120 au plus en base) puis
  disparaît seule.
- Les profils (`profils_emploi`), un par compte, ne se lisent qu'avec un
  compte : aucune politique RLS pour `anon`, aucun pré-rendu, aucune entrée
  dans le plan du site. La personne choisit son contact, peut cacher son
  profil ou le retirer.
- Le CV est du texte plus des liens https (PDF sur Drive, SoundCloud). Pas
  de téléversement de fichier pour l'instant : rien à stocker, rien à
  scanner.
- La modération masque une offre ou un profil depuis la liste ; un
  déclencheur empêche l'auteur de démasquer. Plafond de vingt offres par
  compte et par jour.
- Les tables sont indépendantes de la billetterie (ADR-129) et des lieux du
  corpus ; la migration est datée après celle de la billetterie.
- Les libellés vivent dans `src/langue/emplois.ts`, branchés sur le
  dictionnaire par une seule clé, pour éviter les conflits avec la branche de
  la billetterie.

## Complément du 8 décembre 2026

- Publier une offre et déposer un CV se font depuis le menu du compte, depuis
  l'onglet Emploi de la page profil et depuis deux boutons en tête de la
  section. Aucun réglage de rôle : tout membre connecté peut faire les deux.
- L'admin a un onglet Emplois : nouveautés depuis la dernière visite (heure
  gardée dans le navigateur), masquer ou rétablir, état de la moisson.
- Chaque offre insérée et chaque CV déposé envoient un courriel à Mika par
  `notifier_mika` (migration `20261208210000`). Les modifications n'envoient
  rien.

## Ce qui reste ouvert

- Réserver la banque de profils aux comptes qui ont publié une offre, plutôt
  qu'à tout membre connecté.
- Lier une offre à la fiche d'un lieu de l'atlas.
