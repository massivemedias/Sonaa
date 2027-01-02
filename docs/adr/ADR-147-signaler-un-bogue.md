# ADR-147 : signaler un bogue depuis Sonaa Studio

Date : 26 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Mika, le 26 décembre 2026, dans l'annonce de la bêta : « il y aura une fenêtre pour envoyer les
requêtes de changements ou de bogues, mais ce n'est pas obligatoire ».

## Ce que c'est

- Dans le logiciel, menu Aide : un bogue ou un changement, un texte libre, et c'est tout. La
  fenêtre ne s'ouvre jamais toute seule. Elle montre mot pour mot ce qui part avec le message :
  la version, le système, l'ordinateur, le réglage du son et le compte. Ni la musique, ni la session.
- Le message part avec le compte déjà relié (ADR-144), par la fonction `signaler_studio` de la
  base (migration `20261227000000`). Vingt par jour et par compte au plus. Le logiciel choisit
  l'identifiant : un envoi répété après une coupure ne fait qu'une ligne.
- Dans l'admin, l'onglet « Bogues du Studio » (`#/admin/retours`,
  `src/atlas/RetoursStudioAdmin.tsx`) : ce qui reste à régler en haut, un bouton « Réglé », et
  l'adresse de la personne pour lui répondre.

## Ce que ça ne fait pas

Aucun courriel ne prévient d'un nouveau message : il faut ouvrir l'onglet. Pas de
session jointe. Un compte effacé emporte ses messages.

## 2 janvier 2027 : une page, et une capture

Mika : « dans la barre du bas et dans les paramètres on doit avoir un formulaire [...] il suffit
d'écrire le message et d'envoyer, on peut envoyer une capture d'écran aussi, le lien du bas ouvre les
paramètres ».

- Dans l'app, la fenêtre devient la page Message des Préférences. Le lien « Un bogue, une idée ? » de
  la barre du bas y mène, le menu Aide aussi.
- Une capture au plus par message : la fenêtre de l'app, ou une image choisie. La personne la voit avant
  d'envoyer. L'app la réduit en JPEG de 1,4 Mo au plus.
- Elle part après le message, par `joindre_capture_studio` (migration `20270102000000`), dans une table
  à part. Si elle est refusée, le message est quand même parti et l'app le dit.
- Dans l'admin, bouton « Voir la capture » sous le message, lisible par la modération seulement.
