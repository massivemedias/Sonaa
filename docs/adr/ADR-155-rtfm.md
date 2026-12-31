# ADR-155 : le RTFM, un guide par plugin

Date : 31 décembre 2026. Statut : accepté. Le guide d'Arp est écrit, les autres suivront.

## Pourquoi

Mika, le 31 décembre 2026 : « pour chaque plugin absolument chaque plugin tu fasse une page web avec tous les details de
comment on l'utilise », avec images, animations, tutoriels, presets à écouter, analogies avec d'autres synthés,
histoire, versions et une note personnelle. « Ca doit se comporter comme un site dans un site », dans
sonaa.ca/studio/rtfm/, et « commence par Arp et on verra pour le reste apres ».

## Ce que ça change

- `/studio/rtfm/` est l'accueil de Read The Fuckin' Manual ! : tous les plugins, par famille, avec une recherche. Un
  plugin sans guide y a déjà sa place et sa phrase, avec « bientôt ».
- `/studio/rtfm/<plugin>/` est un guide : trente secondes pour jouer, un petit Arp jouable dans la page, la visite de
  la face, tutoriels, presets par famille, réglages, analogies, histoire, versions, questions, note de Mika.
- Sous le menu du site, une barre à lui : RTFM (retour à son accueil), le fil d'Ariane, la liste des plugins. RTFM est
  aussi dans le menu du site, dans celui du téléphone, sur `/studio/` et sur la page du plugin.
- Tout existe en français et en anglais, en HTML complet pour les moteurs de recherche (`scripts/prerender.ts`).
- Dans Sonaa Studio, le bouton i d'un plugin agrandi, à gauche de la croix, ouvre
  `/studio/rtfm/#/studio/rtfm/<plugin>` : un plugin sans guide mène à l'accueil, à sa place.

## Un guide de plus

1. Son nom dans `GUIDES_RTFM` (`src/studio/rtfm/guides.ts`), sa ligne dans `charger.ts`.
2. Ses textes, `<plugin>.fr.ts` et `<plugin>.en.ts`, et ce qui ne se traduit pas, `<plugin>.commun.ts`.
3. Ses réglages, lus dans l'aide de l'app par `scripts/rtfm-textes.ts`.
4. Ses images, films et sons dans `public/studio/rtfm/<plugin>/`, tous sortis du vrai plugin, et ses deux images de
   partage `partage-fr.jpg` et `partage-en.jpg` (1200 x 630).
5. `src/studio/rtfm/rtfm.test.ts` refuse un fichier absent ou de trop, et une différence entre les deux langues.

## Ce que ça ne fait pas

- Les sons s'écoutent sans compte : ce sont des démonstrations courtes, pas des téléchargements.
- `guides.ts` n'importe rien : `chemins.ts` le lit avant que la langue soit connue. Un import qui mène à `langue.ts`
  ouvrait toutes les pages `/en/` en français ; `src/langue/langue-adresse.test.ts` le surveille.
- Le petit Arp de la page est un jouet écrit pour elle, pas le moteur de l'app.

## Suite, le même jour

Mika, devant la page de Sonaa Studio : « je ne vois pas le menu, c'est censé être un sous-site ». Deux causes.

- Son navigateur montrait la version d'avant la publication : la coquille gardée par le service worker ne connaissait pas `/studio/rtfm/` et ouvrait `/studio/`. Les adresses du RTFM sortent de cette règle (`navigateFallbackDenylist`, vite.config.ts) : elles viennent toujours du serveur, donc un guide neuf s'ouvre dès sa publication. Hors ligne, elles ne s'ouvrent pas.
- Le menu du RTFM tenait sous un seul mot, « Plugins ». Ses sept familles sont maintenant dans sa barre, et se déroulent au survol comme le menu du site. Sous 1100 px, la liste unique reste.

Remplacé le même jour par ADR-156 : le RTFM est rangé dans le menu de Sonaa Studio, il n'a plus de barre à lui, n'est
plus dans le menu de sonaa.ca, et son accueil est fait d'images.

## Suite : une page à lire

Mika, le 31 décembre 2026 à 12 h 33, devant le guide d'Arp : « plus fin », « trop grossier comme une présentation
PowerPoint », « moins interactif aussi ». Sur la carte, il choisit « Une page calme à lire, avec les images et les sons
à écouter, sans jouet ». Un guide est donc un mode d'emploi imprimé, et les suivants feront pareil :

- Plus d'affiche en haut, plus d'aplats du ruban, plus de grosses lettres dans la page : le nom du plugin, son logo,
  puis des lignes de deux colonnes (un nom, ce qu'il fait) séparées par un filet.
- Le petit Arp jouable, la face à cliquer, l'escalier du tutoriel et la recherche de réglages sont retirés. La face est
  une image numérotée avec sa légende ; les réglages s'ouvrent par groupe.
- Il ne reste que les sons à cliquer. Un film est une image fixe tant qu'on ne demande pas « Voir et écouter », et
  s'arrête quand il sort de l'écran. Rien ne bouge seul.
- Une police à elle, à 12 h 42, devant les grosses lettres rondes (« trouve quelque chose de plus interessant que
  cette font ») : Sansita Swashed pour le nom, les titres, le slogan et la note, fine et à boucles. Licence OFL, servie
  par nous (`public/fonts/`). Des lettres en lignes pour le nom du plugin ont duré dix minutes : refusées.
- L'accueil du RTFM ne change pas.

## Suite : le vrai logo, et tout à l'écran sur ordinateur

Mika, le 31 décembre 2026 à 12 h 54, devant un nom en lettres rayées et un escalier dessiné pour la page : « attention met
toujours le vrai logo du synth », « je veux pas que ce soit trop scrollable pendant des heures », « je veux le max
d'infos quand on est en desktop ». Pour tous les guides :

- Le nom d'un plugin est toujours à côté de son dessin à lui, `public/studio/rtfm/<slug>/logo.svg`, copié forme pour
  forme et couleur pour couleur d'`Emblem.cpp` dans l'app. Jamais un dessin inventé. Un test refuse un guide sans logo.
- À partir de 1100 px : toute la largeur (1720 px, 2400 sur un très grand écran, barres et pied compris), le sommaire en
  une ligne qui reste sous le menu, les chapitres deux par deux (trois au-delà de 1900 px), des lignes de 28 px. Le
  guide d'Arp passe de 17 à 6 écrans. La visite, les presets et les réglages prennent toute la largeur.
- Pas de grande fin « Sonaa Studio » sous un guide sur ordinateur : la barre mène déjà à la bêta.
- Sous 1100 px, une colonne et des cibles de 44 px, comme avant.

## Suite : des affiches, comme la page de Studio

Mika, le 31 décembre 2026 à 13 h 13, devant la page à lire en colonnes et en lettres cursives : « non c'est horrible »,
« c'est le bordel meme le logo », « fait quelque chose comme la page d'accueil de studio quand tu presente les plugins ».
Ceci remplace le dessin des deux suites d'avant ; restent les sons à cliquer sans jouet et le vrai logo.

- Un guide est une suite d'affiches, celles de `/studio/` (`affiches.css`, `Motif`) : le plugin en grand, puis une par
  chapitre, son nom, une phrase, un ruban dessiné, ce qu'il y a à savoir, et le vrai écran au pied.
- Chaque guide dit ses affiches dans `<plugin>.commun.ts` (`ARP_AFFICHE` : le fond, le dessin, pleine largeur ou deux par
  deux). Les dessins sont dans `src/studio/rtfm/Dessins.tsx`. Un test refuse un chapitre sans affiche.
- Le sommaire est une bande claire qui reste sous le menu, avec le vrai logo du plugin.
- La page est plus longue que celle en colonnes, 12 écrans au lieu de 6 sur un ordinateur de 1440 points.
- Sansita Swashed est retirée du dépôt : les titres reprennent la police des affiches.
