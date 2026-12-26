# ADR-142 : un seul design, celui du ruban

Date : 26 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 26 décembre 2026, devant la page de Sonaa Studio : « ce design est
vraiment bien ! c'est bon, j'ai trouvé mon design pour Sonaa ! c'est parfait !
maintenant mets ce genre de design partout dans le site avec les mêmes couleurs,
supprime l'autre thème ».

## Un seul thème

Le thème sombre est supprimé, avec les deux carrés qui permettaient de choisir,
`src/lib/theme.ts`, le mur de pochettes de l'accueil et ses captures. Ceci
remplace la partie « deux thèmes » d'ADR-133. L'attribut `data-theme="retro"`
reste, écrit en dur dans `index.html` : toute la feuille `retro.css` s'y accroche.
Un ancien choix gardé dans un navigateur n'est plus lu.

## Une affiche en tête de chaque page

L'en-tête d'une page porte la classe `tete-affiche` et contient
`<AfficheDePage de="..." />` : titre en grand à gauche, figure à droite, d'un bord
de l'écran à l'autre. Au téléphone la figure passe au pied de l'affiche.

| Page | Figure | Fond |
| --- | --- | --- |
| Calendrier | sept arches, les prochaines soirées dessous | brun |
| News, annoncer | un signal | nuit |
| Styles, une famille | le ruban qui monte et tourne | brun |
| Labels, démos | des disques | sapin |
| Atlas | un globe | nuit |
| Mixtapes | une cassette | crème |
| Profil | un buste | sapin |
| Pages à lire | le ruban | brun |

La fiche d'un style ou d'un label montre ses vraies pochettes (`tete-pochettes`),
tenues par le ruban debout. Sans pochette, la figure de sa rubrique.

Les sept couleurs sont celles du ruban, à plat. Jamais d'aplat jaune en fond.

## Le grain

Mika, le même jour : « j'adore le fait qu'il y ait un peu de grain partout ». Le grain
des affiches de Sonaa Studio (`--papier`, `src/design/grain.css`) couvre aussi les en-têtes, le ruban de
l'accueil, celui de `/studio/` et celui du pied ; jamais les mots, une pochette ou une
face de plugin.

Les bandes d'un ruban se touchent toujours, et leurs virages ont le même centre :
écartées, « le design est cassé » (Mika).

## Le reste

Les titres de section des pages à lire sont en Caprasimo jaune, et le ruban,
couché, ferme chaque page au-dessus du pied.

## Une page de plus

Une classe, un fond (`data-fond`), une figure dans `FIGURES`. `--bord` et `--sous`
se redisent si sa colonne n'est pas celle du site. Un titre qui est une phrase
prend `data-titre="long"`.
