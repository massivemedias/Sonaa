# ADR-158 : ta première track, et la démo en une minute

Date : 31 décembre 2026. Statut : accepté ; l'avis de Mika à l'écran est attendu.

## Pourquoi

Après la comparaison avec le site d'Ableton (ADR-154), Mika a choisi, le 31 décembre 2026 : une page
« ton premier morceau, pas à pas » (« on fait ça ! ») et une vidéo de démo d'une minute (« il nous
faut ça à mort ! »). Pas de page des nouveautés pour l'instant.

## Ce que c'est

- `/studio/premiere-track/` et `/en/studio/first-track/` : le film en haut, puis neuf gestes, une
  image chacun, de la fenêtre vide au fichier exporté. Aucune note à écrire : trois clips de la
  banque, une intro, le morceau monté dans Track, l'export.
- Liens : « La démo en une minute » sur l'accueil du Studio, un menu sous « Aide » dans la barre du
  Studio, une section dans la page Aide, une ligne dans la commande à 0 $.
- Un film par langue (`public/studio/premier/film-<fr|en>.mp4`, 10 Mo, une minute), chargé
  seulement quand on appuie sur lecture (`preload="none"`), rien à demander à un autre site.
- Référencement : la page est pré-rendue avec ses neuf gestes, le film est déclaré en `VideoObject`.

## Comment c'est fait

Le film est la vraie app, jouée par une vraie souris dans un banc jetable, avec le son que l'app
sort vraiment ; aucune image n'est dessinée à la main. Les neuf images de la page viennent des mêmes
prises. Les sources (banc, montage, son) sont dans `/mnt/project-files/sonaa/demo/sources/`, jamais
dans le dépôt du Studio.

## À savoir

- « Ton premier morceau » s'appelle « Ta première track » depuis le 31 décembre 2026, à midi (Mika) :
  dans la page, les menus, l'adresse et le film. L'ancienne adresse, `/studio/premier-morceau/`,
  ouvre toujours la page et dit par un canonique où est la bonne.
- Une face refaite dans l'app, un clip renommé ou un menu déplacé se corrige aussi ici : refaire les
  prises, pas retoucher les images.
- Les noms des clips (Back Alley, Octave Sidewalk, Sixteen Lanes) sont ceux de la banque de l'app.
- Pas de sous-titres : le film n'a pas de voix, chaque geste est écrit à l'image.
- Une page neuve de `/studio/` est toujours demandée au serveur (`navigateFallbackDenylist` dans
  `vite.config.ts`) : la coquille gardée par le navigateur d'un habitué ne la connaissait pas et
  montrait l'accueil à la place. Qui a encore la version d'avant doit accepter la mise à jour une
  fois, ou ouvrir le lien avec `?nocache=1`.
