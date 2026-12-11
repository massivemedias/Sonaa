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
  est propre à la soirée, changée d'un bouton. Avec du réseau, la base
  tranche chaque scan : elle seule sait ce que les autres portes viennent de
  faire, et deux portes qui reçoivent la même capture d'écran à la même
  seconde n'en laissent passer qu'une. Si la base ne répond pas en 1,5 s, la
  porte tranche sur la liste gardée dans le téléphone, garde l'entrée en file
  et l'envoie au retour du réseau ; elle reste sur sa liste vingt secondes
  avant de redemander à la base, pour ne pas faire attendre la file. Une
  annulation d'entrée porte l'heure de l'entrée annulée : la base n'efface
  que celle-là, jamais celle qu'une autre porte a faite entre-temps.
- **Ce que la porte ne peut pas savoir hors réseau** : un billet entré à une
  autre porte depuis sa dernière liste. Deux portes coupées du réseau peuvent
  donc laisser passer la même capture d'écran ; la base le note au retour.
- **La caméra** passe par `BarcodeDetector` là où il existe (Chrome sur
  Android) et, ailleurs (Safari sur iPhone), par un lecteur de codes QR écrit
  par SONAA, sans dépendance (`src/lib/qr-lecture.ts`, versions 1 à 10) :
  seuil adaptatif, trois repères, alignement, projection, Reed-Solomon. Il
  lit le carré du milieu de l'image à pleine résolution (720 pixels au
  plus), en 5 à 60 ms, dès 3 pixels par module, flou, granuleux, tourné, de
  biais, en miroir ou en négatif (15 tests sur des images de synthèse). Une
  image sur deux est lissée avant la lecture : dans une salle sombre, le
  grain du capteur empêchait sinon toute lecture. Banc du 7 décembre 2026,
  la vraie page du billet affichée sur un téléphone filmé par une caméra
  simulée (de face, de biais, tête en bas, reflet de spot, écran tamisé,
  écran au minimum dans le noir avec gros grain, téléphone loin, flou de
  bougé) : huit cas sur huit lus en moins d'une demi-seconde. Un lecteur de codes branché tape dans le champ de
  saisie. Le bouton « Valider l'entrée » du billet reste pour qui scanne
  avec l'appareil photo.
- **La porte a trois onglets.** Scanner ; Liste (chercher un nom ou la fin
  du code, faire entrer à la main, annuler une entrée, compte par type,
  liste imprimable) ; Vendre (vente à la porte, et le code QR de la page de
  vente pour payer sur son téléphone). Les billets d'une même commande
  entrent d'un geste. Une porte peut n'accepter que certains types (« Pas à
  cette porte »). Son et vibration à chaque scan. Toutes les 15 secondes, la
  porte envoie ce qui attend et ne redemande que ce qui a changé : plusieurs
  portes voient les entrées les unes des autres.
- **La vente à la porte** est encaissée par l'organisateur (comptant ou son
  terminal). SONAA ne prend rien dessus et ne touche pas cet argent ; les
  billets naissent déjà entrés.
- **Le paiement est constaté deux fois** : au retour du navigateur, et par
  le webhook Connect signé (`STRIPE_WEBHOOK_BILLETS`). Les deux relisent la
  session chez Stripe ; la base ne crée les billets et n'envoie le courriel
  qu'une fois.
- **Les places sont retenues 35 minutes** pendant le paiement ; la session
  Stripe expire à 30.
- **Tout s'écrit par la passerelle**, avec le secret de la mesure, comme la
  mise en avant (ADR-109). Le visiteur ne lit que l'événement en vente ; le
  portier, avec sa clé, que la liste de sa soirée.

## Le niveau de Ticket Tailor (7 décembre 2026, deuxième passe)

Mika : « tu as bien vérifié avec tout ce que fait Ticket Tailor pour la
billetterie, le contrôle des billets aussi, je veux que tout soit dans le
site ». Ajouté, fonction par fonction :

- **Vente** : paliers (un billet s'ouvre quand le précédent est épuisé),
  date d'ouverture et de fin par billet, minimum et maximum par commande,
  billets « duo » (une unité fait entrer plusieurs personnes), prix libre
  avec minimum, billets cachés qu'un code d'accès affiche, capacité de la
  salle tous billets confondus, codes promo (pourcentage ou montant, nombre
  d'utilisations, date de fin, billets visés, lien `?code=`), liste
  d'attente quand c'est complet, avec avis automatique quand des places se
  libèrent.
- **Après l'achat** : transfert gratuit à un ami (nouveau code, l'ancien
  meurt, trois fois au plus), ajout à l'agenda (.ics et Google), billet
  imprimable, page « Retrouver mes billets » (même réponse qu'il y ait des
  billets ou non, limitée par adresse et par IP), rappel par courriel la
  veille (tâche planifiée du Worker, toutes les cinq minutes depuis la
  troisième passe).
- **Organisateur** : commandes (chercher, corriger nom et courriel,
  renvoyer, rembourser une commande ou un billet par l'API Stripe), invités
  (liste collée, billets gratuits, envoi optionnel), liste d'attente,
  message aux participants (trois par jour), rapport (par billet, par
  provenance, par jour, entrées par quart d'heure, codes), annulation de la
  soirée qui rembourse tout le monde, avis de vente par courriel, code à
  coller dans son site (`?integre=1`), affiche QR à télécharger, soirée à
  dupliquer.
- **La commission sur un remboursement** : rendue quand la soirée est
  annulée (`refund_application_fee`), gardée sur un remboursement voulu par
  l'organisateur, comme le font Ticket Tailor et Eventbrite. Un
  remboursement fait dans le tableau de bord Stripe arrive par le webhook
  `charge.refunded` et annule les billets chez SONAA.
- **Le lien de vente dans un code QR** s'écrit sans les tirets de
  l'identifiant (`#/billets/<32 chiffres>`) : il tient alors dans la
  version 4 du code.

## Le reste de Ticket Tailor (8 décembre 2026, troisième passe)

Mika : « as-tu vu tout ce que Ticket Tailor fait, je veux la même chose ».
Ce qui manquait encore, ajouté dans la même migration (pas encore appliquée
en production) :

- **Liens de suivi** : un lien `?ref=<code>` par promoteur ou par canal ;
  chaque visite et chaque vente lui sont comptées dans le rapport.
- **À l'achat** : jusqu'à huit questions (texte, choix dans une liste, case
  à cocher, obligatoires ou non), un nom sur chaque billet, les conditions
  de l'organisateur à accepter, la case d'infolettre (décochée par défaut),
  un mot de l'organisateur dans le courriel des billets.
- **Genres de billet** : `billet` (fait entrer), `extra` (vestiaire,
  t-shirt : un code remis à la porte, hors capacité, jamais compté comme
  une entrée), `don` (montant libre, aucun billet, aucune commission).
- **Frais de SONAA ajoutés pour l'acheteur**, au choix de l'organisateur :
  le prix affiché reste tout inclus (LPC art. 224) et dit la part de frais ;
  l'organisateur reçoit son prix entier. Sans effet sur un prix libre.
- **Carte à la porte sans terminal** : la porte compose la vente, un code QR
  `#/billets/p/<commande>` s'affiche, l'acheteur paie sur son téléphone au
  compte Stripe de l'organisateur, la porte voit le paiement arriver (elle
  le constate chez Stripe si le webhook tarde) et les billets sont déjà
  entrés. Commission normale ; le comptant à la porte reste à 0 %.
- **Organisateur** : commande ajoutée à la main (virement, partenaire :
  aucune commission), note interne sur une commande, annulation d'une
  commande sans carte, places retenues (prises en premier par les invités),
  mise en vente programmée d'un brouillon, d'autres dates de la même
  soirée (une série : la page d'achat montre les autres dates), report à une
  nouvelle date avec courriel à chaque détenteur, paniers abandonnés avec
  une relance par panier, avis « En vente » à qui a demandé d'être prévenu
  à l'ouverture.
- **La tâche planifiée passe à cinq minutes** : la mise en vente programmée
  et l'avis d'ouverture tombent à l'heure dite.

## Un compte Stripe qui existe déjà (8 décembre 2026)

Mika voulait brancher le compte Stripe de VRSTL, ouvert pour la soirée
précédente du label, plutôt que d'en créer un neuf. Ticket Tailor fait de même :
on branche son propre compte Stripe.

- **Deux portes dans l'espace organisateur** : « Ouvrir un compte Stripe »
  (compte Express créé par SONAA, comme avant) et « J'ai déjà un compte
  Stripe » (autorisation OAuth de Stripe Connect, compte Standard).
- **Le retour passe par la passerelle**, à
  `api/billetterie/stripe/retour`, une adresse à inscrire telle quelle dans
  les réglages Connect, onglet OAuth. L'aller-retour porte un état signé avec
  le secret de la passerelle : le membre et une limite de quinze minutes.
  La passerelle échange le code contre l'identifiant du compte et vérifie
  qu'il peut encaisser.
- **Un compte prêt ne se remplace jamais** : les ventes passées et leurs
  remboursements y vivent. Un compte Express commencé et pas fini, lui, cède
  la place. Un même compte Stripe ne se branche que sur un seul profil.
- **SONAA a son propre compte Stripe**, la plateforme qui touche la
  commission, distinct de celui de VRSTL (décision de Mika, 8 décembre
  2026). Son identifiant public `ca_...` va dans `wrangler.toml`
  (`STRIPE_CONNECT_CLIENT_ID`). Vide, le bouton reste caché.

## Ce que cela ne fait pas encore

- Apple Wallet et Google Wallet : il faut un compte Apple Developer (99 $
  US par an) et un compte émetteur Google Wallet au nom de Mika.
- Le paiement sans contact sur le téléphone du portier (Tap to Pay) : il
  demande une application native. La vente à la porte s'encaisse donc hors
  de SONAA, ou en ligne sur le téléphone de l'acheteur.
- Les places numérotées, les abonnements, les cartes cadeaux, le panier de
  plusieurs soirées, les SMS, et
  les comptes d'équipe (plusieurs personnes dans un même espace
  organisateur ; la porte, elle, se partage par son lien).
- Les soirées créées par un organisateur n'entrent pas d'elles-mêmes dans
  le calendrier : elles s'y rattachent par `soiree_id` quand la soirée y est
  déjà (moissonnée ou saisie).

## Ce qui ouvre les portes

`BILLETTERIE_ACTIVE` à `true`, une fois réunis : Stripe Connect activé sur le
compte de Mika, la migration appliquée, le Worker redéployé (avec sa tâche
planifiée) et `STRIPE_WEBHOOK_BILLETS` posé pour un point de terminaison
Connect qui écoute `checkout.session.completed`,
`checkout.session.async_payment_succeeded` et `charge.refunded`, une
première vente réelle sur une soirée de Mika, et les conditions d'achat et
de vente écrites.
