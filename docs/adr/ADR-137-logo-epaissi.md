# ADR-137 : le logo épaissi, partout

Date : 25 décembre 2026. Statut : accepté par Mika.

## Pourquoi

Mika voulait un nouveau logo pour Sonaa et Sonaa Studio. Neuf tours de dessins
neufs ont été refusés. Puis : « prendre le logo Sonaa d'origine et le pimper un
peu, peut-être l'améliorer, l'épaissir un peu ». Devant trois versions, le même
soir : « je préfère 1 épaissi pour tout ! remplace partout ».

## Ce qui est décidé

- Le logotype garde ses lettres et ses boucles. Chaque trait gagne 8 unités de
  chaque côté pour un mot large de 1900 : les déliés font à peu près le double,
  les pleins un peu plus. La petite boucle du haut du S a été rouverte, elle se
  serait bouchée.
- La source est un tracé, `SonaaLogo.svg`. `SonaaLogo.png` et
  `SonaaLogoCircle.png` en sortent, aux dimensions et au cadre des anciens : rien
  à recaler dans les pages, ni dans le masque du nom de Sonaa Studio.
- `scripts/build-brand.sh` refait le reste. Les icônes demandent neuf pixels
  d'épaississement de moins qu'avant, et plus aucun au-dessus de 48 pixels
  (`scripts/refaire-favicon.sh`).
- Les quatre images de partage écrites à l'avance (`og.png`,
  `og-calendrier.png`, `studio/partage-fr.jpg`, `studio/partage-en.jpg`) ont reçu
  le nouveau logo à la place exacte de l'ancien. Une nouvelle capture le prendra
  toute seule.
- L'ancien logotype fin reste dans l'historique du dépôt (commit `6972259`).

## Ce qui est refusé

« Studio » en grosses lettres 3D collées au logo : « c'est joli mais c'est pas ce
que je souhaite ».
