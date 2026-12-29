# ADR-144 : « Mixtapes » devient « Tracks », et on y publie depuis Sonaa Studio

Date : 26 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 26 décembre 2026 : « j'aimerais que les gens puissent exporter leurs
tracks directement sur sonaa.ca [...] ils peuvent publier directement sur
sonaa.ca, mettre en privé, mettre un cover ou même le générer eux-mêmes avec un
assistant (qui design un truc aux couleurs de Retro) donc.. Mixtapes ne devrait
plus s'appeler tel quel ». Le nom, « un truc qui sonne anglais et dispo en
français aussi », est son choix : **Tracks**, le même dans les deux langues.

## Les adresses

| Adresse | Ce qu'elle ouvre |
| --- | --- |
| `/tracks/`, `#/tracks` | la liste, avec Tout, Morceaux et Mixtapes (`?type=`) |
| `/mixtapes/`, `/sons/` | la même liste, canonique vers `/tracks/` |
| `/tracks/<id>/` | un morceau |
| `/mixtapes/<id>/` | une mixtape : son adresse n'a pas changé |
| `#/mixtapes/a/<compte>`, `/artistes/<compte>/` | un artiste, inchangé |
| `#/boutique` | la page de vente, toujours fermée (elle s'appelait Tracks) |

## Un son dit ce qu'il est

`dj_sets.nature` (`mixtape` ou `morceau`), `origine` (`site` ou `studio`) et
`droits_le`, la date où la personne a dit avoir le droit de publier. La table
garde son nom. Au dépôt, la nature se choisit (rien n'est coché d'avance), et le
son est public ou privé ; public reste le départ (décision du 14 septembre 2026).
Un son privé s'ouvre pour son auteur seulement, avec une ligne qui le dit.

## L'assistant de pochette

`src/pochette/dessins.ts` : douze figures, cinq fonds, les couleurs du ruban.
Une phrase (« un voyage en mer ») choisit le dessin et le fond par ses mots, et
six propositions se dessinent. **Tout se calcule dans le navigateur : ni
intelligence artificielle, ni serveur, ni coût.** Sonaa Studio dessine les mêmes
de son côté : une figure ou une couleur de plus va dans les deux dépôts.

## Relier Sonaa Studio

Le logiciel ouvre `#/studio/connexion`, la personne dit oui, et la page rend un
code à `127.0.0.1` (RFC 8252). Le logiciel l'échange, avec un secret dont la page
n'a vu que l'empreinte (PKCE), contre une session à lui
(`supabase/functions/studio-connexion`). Il n'a jamais le mot de passe. Le code
vit deux minutes, sert une fois, et la base n'en garde que l'empreinte
(`studio_codes`, fermée à tous). La page refuse tout retour ailleurs que
`127.0.0.1`.

Le 29 décembre 2026, premier essai sur un vrai Mac : la page échouait pour tout le
monde. `supabase-js` envoie aussi l'en-tête `x-client-info`, que la fonction ne
permettait pas, et le navigateur bloquait la demande. Toute fonction appelée depuis
le site doit permettre cet en-tête.
