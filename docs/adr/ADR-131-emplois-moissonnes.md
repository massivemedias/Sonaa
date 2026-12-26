# ADR-131 : les offres d'emploi moissonnées au Québec

Date : 8 décembre 2026. Statut : retiré le 26 décembre 2026, voir ADR-139.

## Pourquoi

Mika, le 8 décembre 2026 : « scanne automatiquement les jobs qu'il y a dans
l'événementiel et mets-les dans Emplois, avec les liens. D'abord le Québec :
bars, techniciens de scène, tout ce qui a à voir avec la sonorisation et le
monde de la nuit. Et que l'admin puisse rafraîchir sans que j'utilise de
jetons. »

## Ce qui est décidé

- Une moisson gratuite, `scripts/moissonner-emplois.ts`, sans clé ni API
  payante : le Guichet-Emplois (seize recherches par mots-clés et trois codes
  CNP 2021, 52119, 52113 et 64301, limitées au Québec, triées par date, cinq
  secondes et demie entre deux pages comme le demande son robots.txt) et le
  flux RSS du babillard de CITT/ICTS, filtré sur le Québec.
- Un tri par règles (`scripts/lib/emplois-externes.ts`) garde la scène, le
  son, le DJ et le bar ; la sécurité, le service et la production seulement
  quand le poste ou l'employeur nomme un bar, un club, une salle, un
  festival ou un événement.
- SONAA ne recopie pas l'offre : titre, employeur, ville, date et lien vers
  la source, où l'on postule.
- Le résultat est un fichier, `public/emplois-externes.json`, refait toutes
  les six heures par `.github/workflows/emplois.yml`, écrit sur `main` et
  republié comme les news. Une offre reste jusqu'à sa date limite, ou 30
  jours après sa publication.
- L'onglet Refresh de l'admin gagne une case « Offres d'emploi (Québec) »,
  gratuite. Tant que le Worker déployé ne la connaît pas, la case Calendrier
  lance aussi la moisson.
- La page Emplois montre les offres des membres d'abord, puis les offres
  repérées, avec un lien « Voir l'offre sur Guichet-Emplois ».

## Écarté

- Indeed, Jobillico, LinkedIn : conditions d'utilisation qui interdisent la
  lecture automatique, ou pages protégées contre les robots.
- Une recherche par Claude : elle coûte des jetons à chaque passe.
