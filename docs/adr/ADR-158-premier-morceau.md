# ADR-158 : ta première track, et la démo filmée

Date : 31 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Après la comparaison avec le site d'Ableton (ADR-154), Mika a choisi, le 31 décembre 2026 : une page
« ton premier morceau, pas à pas » (« on fait ça ! ») et une vidéo de démo d'une minute (« il nous
faut ça à mort ! »). Pas de page des nouveautés pour l'instant.

## Ce que c'est

- `/studio/premiere-track/` et `/en/studio/first-track/` : le film en haut, puis dix gestes, une
  image chacun, de la fenêtre vide au fichier exporté. Aucune note à écrire : cinq clips de la
  banque, le mastering par Zenith, une intro, le morceau monté dans Track, l'export.
- Liens : « La démo, du premier clip à l'export » sur l'accueil du Studio, un menu sous « Aide » dans la barre du
  Studio, une section dans la page Aide, une ligne dans la commande à 0 $.
- Un film par langue (`public/studio/premier/film-<fr|en>.mp4`, 15 Mo, 1 min 28), chargé
  seulement quand on appuie sur lecture (`preload="none"`), rien à demander à un autre site.
- Référencement : la page est pré-rendue avec ses dix gestes, le film est déclaré en `VideoObject`.

## Comment c'est fait

Le film est la vraie app, jouée par une vraie souris dans un banc jetable, avec le son que l'app
sort vraiment ; aucune image n'est dessinée à la main. Les dix images de la page viennent des mêmes
prises. Les sources (banc, montage, son) sont dans `/mnt/project-files/sonaa/demo/sources/`, jamais
dans le dépôt du Studio.

## Le son, refait le 31 décembre 2026

Mika, devant le premier film : « la construction du son dans la vidéo est extrêmement pourrie », et
il veut un vrai son indie dance. La track est réécrite dans l'app, puis réglée sur les mesures de six
vraies tracks du style (équilibre, crêtes, tempo : des chiffres seulement, rien de copié). Elle est
devenue cinq clips de la banque de Sonaa Studio (Motor Club, Rolling Gallop, Offbeat Sparks, Three
Three Two, Sliding Hook), et Zenith la mastérise à l'écran. Au montage, seul le volume bouge : monté
pendant l'écoute et avant le mastering, pour qu'un téléphone l'entende ; aucun son n'est ajouté.

## La track définitive, le 31 décembre 2026 au soir

Mika, devant ce deuxième film : « mieux mais encore bof et en plus le son saute », puis devant trois
propositions mélodiques : « aucun des trois.. ça doit être dark ! pas trop de mélodie ou alors
quelque chose d'hypnotique ». Il a choisi la cinquième : « Béton ! parfait ! ». Elle est à 116, en
ré, sans swing : une basse sur une seule note, une boucle d'une note, une nappe grave et une sirène au
loin. Dans la banque de l'app, ce sont Raw Concrete, Load Bearing, Locked Groove, Empty Car Park et
Far Alarm. Les sauts venaient de l'app (un plugin qui ajoute du retard pendant la lecture) : ils y sont
corrigés, pas cachés au montage. Le film gagne un geste, le potard Tone de Zenith, pour que le
mastering reste sombre. Les anciens clips restent dans la banque.

## À savoir

- « Ton premier morceau » s'appelle « Ta première track » depuis le 31 décembre 2026, à midi (Mika) :
  dans la page, les menus, l'adresse et le film. L'ancienne adresse, `/studio/premier-morceau/`,
  ouvre toujours la page et dit par un canonique où est la bonne.
- Une face refaite dans l'app, un clip renommé ou un menu déplacé se corrige aussi ici : refaire les
  prises, pas retoucher les images.
- Les cinq clips du film et de la page n'existent que depuis la version 1.2.1491 de l'app, et le son ne saute plus que depuis la 1.2.1499 : le paquet
  1.2.1402, en ligne le 31 décembre 2026, ne les a pas. En publier un plus récent avant d'ouvrir les
  téléchargements.
- Pas de sous-titres : le film n'a pas de voix, chaque geste est écrit à l'image.
- Une page neuve de `/studio/` est toujours demandée au serveur (`navigateFallbackDenylist` dans
  `vite.config.ts`) : la coquille gardée par le navigateur d'un habitué ne la connaissait pas et
  montrait l'accueil à la place. Qui a encore la version d'avant doit accepter la mise à jour une
  fois, ou ouvrir le lien avec `?nocache=1`.
