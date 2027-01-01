# ADR-166 : 20 nouveaux flux clubs officiels et moisson 2027 des festivals

Date : 1er janvier 2027
Statut : Accepté

## Contexte

Plusieurs des 20 villes du calendrier avaient peu ou pas de soirées issues de sources officielles (0 à Tokyo, 7 à Bruxelles, 8 à Madrid, 9 à Marseille, 14 à Miami, 15 à Barcelone), et 607 festivals actifs sur 765 n'avaient pas encore de date 2027 vérifiée alors que la plupart l'affichent dans leur balise `<title>`, `<meta description>`, `<h1>` ou JSON-LD.

## Décision

1. **Lecteur de dates officielles de festivals (`scripts/lib/dates-festival.ts`)** :
   - Conservation de `lireDatesJsonLd()` en priorité absolue.
   - Ajout de `lireDatesTexteFestival()` (plages explicites 2027/2028 en FR/EN/DE/ES/NL/IT/PT dans `<title>`, `description`, `og:description`, `<h1>`, `<h2>`, `<time>`, durée bornée de 1 à 14 jours, rejet des dates passées ou sans jour précis).
   - Ajout de `lireDatesFestival()` et du drapeau `--tous` (parallélisme de 12, lot nocturne porté à 80) dans `scripts/moissonner-dates-festivals.ts`.
   - Exécution complète : **63 nouveaux festivals 2027** ajoutés avec leur source officielle (155 -> **218 festivals 2027** vérifiés ; `FLY Open Air` écarté car deux soirées de club avaient été fusionnées sur 21 jours).
2. **20 nouveaux flux clubs officiels HTTP 200 sans CAPTCHA (`scripts/ingerer-salles-monde.ts`)** :
   - Ajout de deux parseurs génériques testés : `parserJsonLdSalle()` (Schema.org `Event`/`MusicEvent`) et `parserTribeSalle()` (API REST WordPress The Events Calendar `/wp-json/tribe/events/v1/events`).
   - Filtrage électronique strict (`estElectronique`) activé sur les salles généralistes.
   - Enregistrement de 20 clubs vérifiés dans 11 villes (Tokyo : VENT, SEL OCTAGON TOKYO, Solfa ; Madrid : Tempo Audiophile Club, Specka, The Bassement, La Riviera ; Barcelone : Moog ; Miami : LIV, The Ground ; Marseille : L'Embobineuse ; Amsterdam : Lofi ; Chicago : Ramova Theatre, Masada ; Toronto : Future Nightlife, Wiggle Room ; Toulouse : Les Halles de la Cartoucherie, Poney Club ; Los Angeles : The Spotlight ; Londres : Dalston Superstore).
   - Parallélisation de `collecter()` par lots de 6 et envoi `verser()` dédoublonné par lots de 100 lignes.
   - Essai à blanc (`--lire`) : **224 soirées à venir** retenues en 11 secondes sur les 26 salles configurées.

## Conséquences

- `moissons.yml` alimente automatiquement chaque nuit 26 salles officielles à travers les villes du calendrier et balaie 80 festivals sans date par nuit.
- Aucune date ni soirée inventée : chaque entrée renvoie vers son site officiel.
