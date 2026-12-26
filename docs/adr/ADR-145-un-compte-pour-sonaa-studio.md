# ADR-145 : un compte pour Sonaa Studio

Date : 26 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 26 décembre 2026 : « je veux que la personne se log pour pouvoir télécharger déjà,
et que ça demande à se log aussi une fois que l'app est installée et lancée, ça ouvre le
navigateur et ça autorise, même si c'est gratuit ».

## Ce que c'est

- Sur le site, sans session, « Télécharger » ouvre le panneau de connexion, qui dit pourquoi.
  La connexion faite, le même bouton télécharge (`src/studio/GesteStudio.tsx`).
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
