# ADR-141 : une affiche par plugin, la liste d'attente, un accueil léger

Date : 26 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Mika, le 26 décembre 2026, devant les captures brunes qui se suivaient :
« je veux faire le maximum de téléchargements pour Studio ! ça doit être
aguicheur ! [...] on arrive pas à voir la différence, ça doit être une grosse
publicité pour vendre ! fais quelque chose de design ». Puis, devant le bouton
« Me prévenir à la sortie », qui ouvrait un courriel : « ça ouvre une petite
fenêtre à l'intérieur et les gens peuvent mettre leur adresse courriel ». Enfin :
« sur la page d'accueil y'a trop d'informations sur Sonaa Studio.. il faut un
bouton en savoir plus et à ce moment-là on tombe sur la page de présentation de
l'app ».

## L'accueil

Il ouvre toujours sur Sonaa Studio (ADR-139), mais n'en dit plus que l'essentiel :
le nom, la sortie, une phrase, « Me prévenir à la sortie », « En savoir plus », et
une image, la fenêtre du logiciel dans un seul thème. Les écrans, les 46 plugins et
les affiches ne vivent que sur `/studio/`. Ceci remplace la partie « Première
page » d'ADR-139.

**Une capture montre toujours le logiciel tel qu'il est.** La première version
coupait la même session en biais dans quatre thèmes. Mika, le même jour :
« attention à ça parce que ça induit en erreur même si c'est joli ». Jamais
plusieurs thèmes dans une même fenêtre : la dernière affiche de `/studio/` en
montre quatre entières, chacune avec son nom.

## Les affiches

- **Un plugin, une affiche** (`src/studio/Affiches.tsx`), bord à bord, comme sur
  un mur : 21 plugins (18 au départ, Hydra, Zenith et Backline le 31 décembre 2026), les huit batteries à l'unité sur une seule, et les quatre
  thèmes Rétro du logiciel sur la dernière. Elles remplacent les rangées de
  captures de `/studio/`.
- **Ce qui les sépare d'un coup d'œil** : une figure à chacun, dessinée avec le
  ruban de l'accueil (`src/studio/Motifs.tsx` : le soleil de Limbo, les cinq
  doigts de Touch, l'escalier d'Arp, les conteneurs de Cargo), un fond parmi
  quatre, son nom en Caprasimo, et sa vraie face dans le thème qui ressort sur
  ce fond.
- **Aucune affiche ne change avec le thème du site** : comme une pochette, elle a
  ses couleurs à elle.
- **Le texte dit deux choses différentes** : `slogans` accroche, `plugins`
  explique. Jamais deux fois la même phrase.
- La bande de chaque famille prend la couleur de sa bande du ruban, reste en haut
  pendant qu'on descend, et garde le bouton à portée.
- En hauteur (deux de front, et au téléphone), le dessin commence sous les mots :
  `HAUT_DE` dit où, mesuré sur chaque figure.

## La liste d'attente

- La petite fenêtre (`src/studio/Prevenir.tsx`) est un vrai `<dialog>`. Un champ,
  un bouton, les jours qui restent. L'adresse va dans `studio_attente`, une table
  que personne ne lit directement (migration `20261226060000`).
- **L'accord est exprès et daté**, comme le demandent la loi canadienne contre le
  pourriel et la loi 25 du Québec : la phrase près du bouton dit qui écrit et
  pourquoi, sa version est gardée avec l'adresse (`ACCORD`, `src/lib/prevenir.ts`).
  Changer la phrase, c'est changer la version.
- **S'en aller** : chaque envoi doit porter le lien de la personne,
  `https://sonaa.ca/#/studio/stop/<jeton>`. Il demande un clic, parce que des
  messageries ouvrent les liens toutes seules pour les vérifier.
- **L'admin** (`#/admin/studio`) montre la liste, copie les adresses et donne un
  fichier CSV avec le lien de chacun. Rien ne part tout seul : un envoi attend
  l'accord de Mika.
- **Les membres du site n'y sont pas.** Ils ont accepté un compte, pas une
  infolettre : leur écrire pour annoncer un logiciel demande leur accord d'abord.
- Sans base (un build local sans ses variables), le bouton rouvre un courriel.

## Refaire les images

`npx tsx scripts/captures-studio.ts <dossier>` : la table `AFFICHES` dit dans quel
thème du logiciel chaque affiche se montre.

## Les dessins suivent le défilement

Mika, le 26 décembre 2026 : « quand on scroll sur la page on a pas le temps de voir
la petite animation [...] peut-être que cette animation doit se faire en parallax au
scroll ». Chaque dessin se trace donc avec la main (`view-timeline`, fin
d'`affiches.css`) : il commence quand l'affiche est bien entrée, il est entier quand
elle est au milieu de l'écran. Un navigateur sans ces animations le joue une fois,
plus tard et plus lentement.
