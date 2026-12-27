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

Aucun courriel ne prévient d'un nouveau message : il faut ouvrir l'onglet. Pas de capture
d'écran ni de session jointe. Un compte effacé emporte ses messages.
