# ADR-129 : la billetterie

Date : 7 décembre 2026. Statut : accepté, écrit, portes fermées par
`BILLETTERIE_ACTIVE`.

## Pourquoi

Mika, le 30 novembre 2026 : « je veux que les gens aient la possibilité
d'acheter leur billet sur Sonaa de n'importe quel event, je devrais avoir un
pourcentage, tout petit, qui ne se voit pas ». L'étude de Ticket Tailor,
d'Eventbrite et de Lepointdevente est dans le doc Claude « Billets Sonaa :
étude et proposition ». Le 7 décembre : « ok commence le travail ».

## Ce qui est décidé

- **Charges directes Stripe Connect.** L'organisateur branche son propre
  compte Stripe (Express, frais et pertes à sa charge, identité vérifiée par
  Stripe). Chaque paiement est une charge sur SON compte, avec l'en-tête
  `Stripe-Account`, et SONAA prélève sa commission par
  `application_fee_amount`. SONAA n'encaisse jamais l'argent d'un tiers.
- **Une commande, une soirée, un vendeur.** Le panier multi-vendeurs
  d'ADR-084 (C3) ne se pose pas : la billetterie n'a pas besoin que SONAA
  devienne vendeur officiel ni percepteur des taxes de l'organisateur.
- **La commission : 2,5 % + 0,35 $ par billet payant, plafonnée à 3 $,
  jamais plus de la moitié du prix, rien sur un billet gratuit.** Elle est en
  base (`tarif_billetterie`), calculée à la commande et écrite sur la
  commande : un tarif changé ne touche aucune vente passée.
- **Prix tout inclus.** L'organisateur fixe un prix, l'acheteur paie ce prix,
  sans ligne de frais (Loi sur la protection du consommateur, art. 224). La
  commission ne s'affiche pas à l'acheteur ; l'organisateur la voit dans son
  tableau de bord. Si l'organisateur est inscrit aux taxes, le prix les
  contient et le billet les détaille.
- **Le code du billet est 96 bits au hasard**, écrit par la base. Il sert de
  lien (`#/billet/<code>`) et de contenu du code QR. Impossible à deviner, il
  n'a pas besoin de signature.
- **Le code QR est dessiné par SONAA**, sans dépendance (`src/lib/qr.ts`,
  version 4, correction M). Comparé module pour module à la bibliothèque
  segno le 7 décembre 2026.
- **La porte est une page web** (`#/porte/<evenement>/<cle>`). La clé de scan
  est propre à la soirée, changée d'un bouton. La liste est gardée dans le
  téléphone : sans réseau, la porte décide sur cette liste et envoie les
  entrées au retour du réseau. La base reste juge du premier scan.
- **La caméra** passe par `BarcodeDetector`. Là où il manque (Safari), le
  portier scanne avec l'appareil photo : le billet s'ouvre sur SONAA avec un
  bouton « Valider l'entrée », parce que la porte est gardée dans ce
  téléphone.
- **Le paiement est constaté deux fois** : au retour du navigateur, et par
  le webhook Connect signé (`STRIPE_WEBHOOK_BILLETS`). Les deux relisent la
  session chez Stripe ; la base ne crée les billets et n'envoie le courriel
  qu'une fois.
- **Les places sont retenues 35 minutes** pendant le paiement ; la session
  Stripe expire à 30.
- **Tout s'écrit par la passerelle**, avec le secret de la mesure, comme la
  mise en avant (ADR-109). Le visiteur ne lit que l'événement en vente ; le
  portier, avec sa clé, que la liste de sa soirée.

## Ce que cela ne fait pas encore

- Remboursement depuis le tableau de bord : l'organisateur rembourse dans
  son tableau de bord Stripe. La commande ne passe pas encore « remboursée »
  chez SONAA, et la commission n'est pas rendue automatiquement.
- Codes promo, liste d'invités, liste d'attente, transfert à un ami,
  Apple Wallet et Google Wallet, vente à la porte.
- Les soirées créées par un organisateur n'entrent pas d'elles-mêmes dans
  le calendrier : elles s'y rattachent par `soiree_id` quand la soirée y est
  déjà (moissonnée ou saisie).

## Ce qui ouvre les portes

`BILLETTERIE_ACTIVE` à `true`, une fois réunis : Stripe Connect activé sur le
compte de Mika, la migration appliquée, le Worker redéployé avec
`STRIPE_WEBHOOK_BILLETS`, une première vente réelle sur une soirée de Mika,
et les conditions d'achat et de vente écrites.
