# ADR-152 : le bouton « Activer la bêta »

Date : 30 décembre 2026. Statut : accepté. L'ADR-151 (la vente) est sur une branche, pas installé.

## Pourquoi

Mika, le 30 décembre 2026 : « me faut un bouton pour dire aussi d'activer la beta.. et quand je clic sur le bouton
activer la beta ya les infolettres qui partent et a ce moment la les liens pour download et installer ». Jusque-là,
ouvrir les téléchargements demandait de changer le code et de republier le site.

## Ce que ça change

- Le site demande `sortie_studio` à la base. Fermée, il annonce le 2 janvier ; ouverte, il montre les deux boutons de
  téléchargement, sans republier. Les titres des pages pour Google suivent à la publication suivante.
- L'onglet « Bêta du Studio » a en haut : ce qui manque, « Activer la bêta », « M'envoyer un essai », et une fois
  ouverte « Refermer les téléchargements ».
- La fonction `studio-sortie` vérifie d'abord les deux paquets (en ligne, 1.2.1372 au moins : ils peuvent s'éteindre à
  distance et ont ce que les courriels annoncent), ouvre les liens, puis envoie le courriel par Resend.
- Il va aux membres et à la liste d'attente, sans ceux qui ont quitté la liste ni ceux qui se sont désabonnés.
- Personne ne le reçoit deux fois : la lettre créée chez Resend est notée dans la base, et un deuxième clic la retrouve.
- La lettre est `public/infolettre/sortie/lettre.html`, avec ses images à côté.

## Ce que ça ne fait pas

- Le bouton ne met aucun paquet en ligne : `outils/publier.sh` du dépôt Studio, après le « publie » de Mika.
- Refermer retire les liens du site, pas le courriel déjà parti ni les paquets : leur adresse est publique.
- La clé de Resend est un secret de Supabase (`RESEND_API_KEY`), posé par Mika.
