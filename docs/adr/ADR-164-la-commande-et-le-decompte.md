# ADR-164 : la commande liée au compte, et les deux décomptes

- **Date** : 31 décembre 2026
- **Statut** : acceptée

## Demande de Mika

« faire une interface d'achat [...] c'est juste 0 $ puisque c'est la bêta, et c'est relié au compte donc quoi qu'il arrive il y a un décompte, comme une démo complète », puis, à la fin, « merci d'avoir participé à cette bêta ». Et le même soir : « peut-être aussi le décompte avant l'ouverture de la bêta sur le site ».

## Décision

1. La page de commande (ADR-154) montre le compte, la date de fin et les jours qui restent. Son bouton dit « Commander pour 0 $ ».
2. Sur cette page seulement, une fois la bêta ouverte, le compte vient d'abord et les fichiers ensuite. Ailleurs, le téléchargement reste en un clic (choix de Mika du 26 décembre) : le logiciel demande le compte de toute façon.
3. La fin vient de la base, `etat_beta_studio`, la même que lit le logiciel. Le site la demande sans le compte du visiteur, sinon la base le compterait comme quelqu'un qui a ouvert l'app. Avant le 2 janvier, la durée entière est montrée.
4. Finie, la page remercie et n'a plus de bouton. Ce qui vient après est l'ADR-151.
5. Avant l'ouverture, un décompte est sur l'accueil, sur la page du Studio et sur celle de la commande : samedi 2 janvier 2027, 14 h à Montréal. Mika ouvre lui-même d'un clic (ADR-152) : à zéro, la page redemande à la base toutes les 30 secondes et les boutons changent tout seuls.
6. Aucun prix à venir n'est écrit.
