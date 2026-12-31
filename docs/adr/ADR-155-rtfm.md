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

- Plus d'affiche en haut, plus d'aplats du ruban, plus de grosses lettres dans la page : le nom du plugin, sept traits
  fins, puis des lignes de deux colonnes (un nom, ce qu'il fait) séparées par un filet.
- Le petit Arp jouable, la face à cliquer, l'escalier du tutoriel et la recherche de réglages sont retirés. La face est
  une image numérotée avec sa légende ; les réglages s'ouvrent par groupe.
- Il ne reste que les sons à cliquer. Un film est une image fixe tant qu'on ne demande pas « Voir et écouter », et
  s'arrête quand il sort de l'écran. Rien ne bouge seul.
- Deux polices à elle, à 12 h 42, devant les grosses lettres rondes (« trouve quelque chose de plus interessant que
  cette font ») : Monoton pour le nom du plugin, en lignes comme le ruban ; Sansita Swashed pour les titres, le slogan et
  la note, fine et à boucles. Licence OFL, servies par nous (`public/fonts/`).
- L'accueil du RTFM ne change pas.
