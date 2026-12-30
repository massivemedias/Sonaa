# ADR-151 : vendre Sonaa Studio

Date : 30 décembre 2026. Statut : accepté, pas installé.

## Pourquoi

Mika, le 30 décembre 2026 : « Super bonne idée !!!! juste pour le prix je sais pas encore », puis « oui code le tout
maintenant ». Le plan du 29 janvier 2027 : la 1.0 sort le jour où la bêta finit, gratuite à vie pour les testeurs qui ont
aidé, à moitié prix pour les autres testeurs, avec un essai de 14 jours pour les nouveaux.

## Ce que ça change

- Une licence est à un compte SONAA, sur trois ordinateurs. `#/studio/licence` les montre et en libère un.
- La base décide (`licence_studio`), la fonction `studio-licence` signe la réponse (RSA 2048, SHA-256), l'app vérifie la
  signature avec la moitié publique de la clé. La fonction fait sa clé elle-même la première fois et la range dans
  `studio_cles` : personne ne la voit. **Ne jamais vider cette table** : toutes les licences tomberaient.
- L'app redemande au lancement, puis toutes les heures. Une licence tient 35 jours sans Internet, un essai finit à son jour.
- L'essai est à la personne et à l'ordinateur : un deuxième compte sur le même ordinateur reprend le même essai.
- Paiement sur la page de Stripe, par la passerelle (`worker/src/studio.ts`). Le prix vient de la base, jamais de la page.
  Un onglet fermé trop tôt ne perd rien : la page reprend les paiements en attente.
- L'admin (`#/admin/beta`) porte le prix, la monnaie, l'ouverture de la vente, et offre ou retire une licence.
- Le site ne montre « Acheter » que si `VENTE_STUDIO` est vrai (`src/lib/studio.ts`).

## Ce que ça ne fait pas

- Aucun prix n'est écrit dans le code ni dans ce fichier. La base refuse d'ouvrir une vente sans prix.
- Un remboursement se fait dans Stripe, puis « Retirer » dans l'admin : rien ne relie les deux.
- Les taxes ne sont pas calculées. À décider avant d'ouvrir.
- Quelqu'un qui modifie l'app elle-même passe outre : la signature empêche seulement d'inventer une licence.

## Le jour venu

1. Migration `20261230120000_vente_studio.sql`, fonction `studio-licence` (sans verify_jwt), passerelle à la main.
2. Copier la moitié publique (`action: cle`) dans l'app, faire le paquet avec `BASE_SOLD`.
3. Un achat réel, puis son remboursement.
4. Prix et ouverture dans l'admin, `VENTE_STUDIO` à vrai.
