# ADR-160 : le lien de la bêta part aussi après l'ouverture

- **Date** : 31 décembre 2026
- **Statut** : acceptée (Mika, carte « Oui, envoie le lien »)

## Problème

Le courriel de sortie ne part qu'une fois, au clic « Activer la bêta » (ADR-152). La bande de Sonaa Studio (ADR-159) propose au téléphone « Reçois le lien sur ton ordinateur ». Après l'ouverture, qui s'y inscrivait entrait sur la liste et ne recevait rien, alors que la fenêtre annonçait encore « le jour de la sortie ».

## Décision

1. `supabase/functions/studio-lien` envoie la même lettre, aussitôt, à l'adresse qui vient de s'inscrire. Avant l'ouverture elle répond « ferme » et n'envoie rien.
2. La base décide (`prendre_lien_studio`) : une seule lettre par adresse, jamais à qui s'est retiré, 80 par jour (le compte Resend en permet 100, et les avis à Mika passent par le même). Un envoi raté rend la place.
3. Elle ne dit pas si une adresse est déjà sur la liste : déjà servie ou inconnue, la réponse est la même.
4. La fenêtre a ses textes d'après l'ouverture, et dit toujours où trouver les paquets si le courriel n'arrive pas.
5. Au téléphone, le retour de Google finit l'inscription même quand la bêta est ouverte.
6. Sur le calendrier, la bande suit les premières soirées au lieu de clore la page.
