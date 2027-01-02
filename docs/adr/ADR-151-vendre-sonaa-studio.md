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
- L'admin (`#/admin/beta`) porte les prix, l'ouverture de la vente, et offre ou retire une licence.
- **Trois monnaies** (Mika, 31 décembre 2026) : dollar canadien, dollar américain, euro, un prix rond écrit pour chacune,
  jamais une conversion. Le pays du visiteur propose la sienne, il peut en choisir une autre. La base refuse d'ouvrir la
  vente tant qu'il en manque un.
- **Rembourser retire l'accès** (Mika, le même jour : « si je dois rembourser il faut que puisse defaire le compte ») :
  un bouton de l'admin rend l'argent chez Stripe, puis retire la licence. Un remboursement complet fait chez Stripe la
  retire aussi, par le webhook. Un paiement en double remboursé laisse l'accès, un cadeau aussi. L'app l'apprend à la
  prochaine ouverture avec Internet, 35 jours au plus tard. Une licence retirée n'ouvre jamais d'essai gratuit.
- Pas de prix étudiant (Mika, le même jour).
- Le site ne montre « Acheter » que si `VENTE_STUDIO` est vrai (`src/lib/studio.ts`).

## Ce que ça ne fait pas

- Aucun prix n'est écrit dans le code ni dans ce fichier. La base refuse d'ouvrir une vente sans prix.
- Un remboursement partiel fait chez Stripe ne retire rien.
- Les taxes ne sont pas calculées. À décider avant d'ouvrir.
- Quelqu'un qui modifie l'app elle-même passe outre : la signature empêche seulement d'inventer une licence.

## Le jour venu

1. Migration `20261231120000_vente_studio.sql`, fonction `studio-licence` (sans verify_jwt), passerelle à la main.
2. Copier la moitié publique (`action: cle`) dans l'app, faire le paquet avec `BASE_SOLD`.
3. Chez Stripe, un webhook sur `/api/studio/webhook` pour `charge.refunded` (compte SONAA, pas Connect), et son secret :
   `wrangler secret put STRIPE_WEBHOOK_STUDIO`, tapé par Mika.
4. Un achat réel, puis son remboursement.
5. Prix et ouverture dans l'admin, `VENTE_STUDIO` à vrai.

## Changement du 2 janvier 2027 (Mika)

Ceci remplace ce qui est dit plus haut sur la date et les testeurs.

- La vente ouvre a la fin de la beta, le 2 fevrier 2027, et non le 29 janvier.
- Moitie prix pour tous ceux qui ont ouvert la beta avant sa fin. L'app est
  offerte seulement aux personnes que Mika choisit dans l'admin.
- On paie une fois, l'app est a soi, les versions 1.x sont comprises. Une 2.0
  sera payante, a prix reduit pour ceux qui ont deja l'app.
- La page `#/studio/licence` prend le recu de la commande (ADR-164) : prix,
  rabais, monnaie, total, paiement chez Stripe ; une fois paye, le meme recu
  donne les fichiers, les etapes pour ouvrir l'app et les ordinateurs relies.
