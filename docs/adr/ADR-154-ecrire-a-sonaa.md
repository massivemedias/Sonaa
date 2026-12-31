# ADR-154 : écrire à SONAA, l'aide et la commande à 0 $

Date : 31 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Mika, le 31 décembre 2026 : « met en bas du site pour faire un commentaire ou n'importe quoi
d'important à signaler par un formulaire de contact », la même chose « directement sur le sous site
de sonaa studio », « essai d'analyser le site d'ableton live pour voir ce que nous devons faire »,
et « il va falloir que je fasse une interface de paiement [...] Sonaa Studio Beta est gratuit et ce
sera 0$ ».

## Ce que c'est

- **Contact** : premier lien du pied de page, partout, et un bouton à la fin de `/studio/` et de
  la page Aide. Une fenêtre (`src/studio/Contact.tsx`) : le sujet, le message, un courriel si on
  veut une réponse. Pas de compte demandé. Le brouillon reste si on ferme, un envoi répété après
  une coupure ne fait qu'une ligne. Si le site ne peut pas le prendre, un lien l'ouvre tout écrit
  dans la boîte courriel de la personne.
- **La base** : table `messages_site` (migration `20261231090000`). Personne n'y écrit ni n'y lit
  directement : `ecrire_a_sonaa` valide et limite, `admin_messages` et `admin_message_regler` sont
  à l'administration.
- **L'admin** : l'onglet « Messages » (`#/admin/retours`, `src/atlas/MessagesAdmin.tsx`) réunit les
  messages du site et ceux de la fenêtre du logiciel (ADR-147), ce qui reste à régler en haut.
  Un courriel prévient Mika de chaque nouveau message, comme pour les inscriptions et les sets
  (`notifier_mika`). L'envoi de Cloudflare répondait 502 (« could not find domain config of sending
  domain ») ; Mika a dit oui à Resend le même jour : la base appelle la fonction `prevenir-mika`
  (migration `20261231100000`), avec le même secret du coffre, au plus 60 avis par jour pour rester
  sous le forfait gratuit. Les billets passent encore par la passerelle, pas par ici.
- **Aide** (`/studio/aide/`, `/en/studio/help/`) : installer sur Mac et sur Windows, sept pannes
  courantes, puis le formulaire et le serveur Discord « Sonaa Studio » (créé le 31 décembre 2026, son
  adresse est `DISCORD_STUDIO` dans `src/lib/studio.ts`, aussi au bas de `/studio/`).
- **Obtenir la bêta** (`/studio/obtenir/`, `/en/studio/get/`) : une commande à 0 $, avec ce qui est
  compris. Aucune carte n'est demandée. Le bouton est `GesteStudio` : l'inscription avant la
  sortie, les deux téléchargements après, sans rien à changer ici.

## Pourquoi la base, et non un simple courriel

Une première fenêtre, en ligne quelques heures le même jour (`e1ec1e45`), envoyait le message par la
passerelle seulement : le courriel ne partant pas, chaque visiteur lisait « Le message n'est pas
parti ». Elle est remplacée, sa route `api/contact` aussi. Un message se garde d'abord ; le courriel
ne fait que prévenir.

## Ce que ça ne fait pas

- Le vrai paiement n'est pas ici : il est écrit dans ADR-151, sur sa branche, et attend le prix.
  Cette page en est la place : la même commande, un autre total.
- Pas de pièce jointe : les images d'un inconnu demanderaient une modération.
- La page « ton premier morceau » et la démo : ADR-158.
- Mika, le 31 décembre 2026 : pas de page des nouveautés pour l'instant, pas de prix étudiant, un
  Discord oui. Un remboursement doit retirer l'accès (ADR-151, sur sa branche).
