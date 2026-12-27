# ADR-145 : un compte pour Sonaa Studio

Date : 26 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 26 décembre 2026 : « je veux que la personne se log pour pouvoir télécharger déjà,
et que ça demande à se log aussi une fois que l'app est installée et lancée, ça ouvre le
navigateur et ça autorise, même si c'est gratuit ».

## Mise à jour du 26 décembre 2026 (soir)

Mika retire le mur de connexion avant le téléchargement pour supprimer la double friction
sur le trafic froid (Reddit, Hacker News, KVR, YouTube) :
- Sur le site, « Télécharger » lance le fichier immédiatement en un clic (`src/studio/GesteStudio.tsx`).
- La porte de compte reste à la première ouverture du logiciel via `#/studio/connexion` (ADR-144).

## Ce que c'est (version initiale)

- Sur le site, sans session, « Télécharger » ouvrait le panneau de connexion, qui disait pourquoi.
  La connexion faite, le même bouton téléchargeait (`src/studio/GesteStudio.tsx`).
- Le paquet du visiteur (Mac ou Windows) est le bouton plein, l'autre un lien. Sur un téléphone
  les deux sont au même rang. Après un clic sur Windows, une ligne dit comment passer
  l'avertissement : le paquet n'est pas signé (choix de Mika, le même jour).
- La version donnée de Sonaa Studio s'ouvre sur une porte qui relie le compte par
  `#/studio/connexion` (ADR-144). Une fois relié, le logiciel s'ouvre sans Internet.

## Ce que ça ne fait pas

L'adresse des paquets reste publique, sur GitHub : le bouton « Mettre à jour » du logiciel la
lit sans compte. Quelqu'un qui a l'adresse directe télécharge donc sans se connecter, mais
le logiciel lui demandera un compte à l'ouverture. Cacher le fichier demanderait un stockage
privé et des mises à jour qui passent par le compte.
