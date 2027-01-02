# ADR-150 : éteindre la bêta de Sonaa Studio à distance

Date : 30 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 30 décembre 2026 : « est ce que je vais pouvoir eteindre la beta ? genre killswitch », puis
« le 2 janvier c'est le start de la beta, la fin le 29 janvier », puis, le 2 janvier : « ben plutôt 2 février ». Jusque-là, une app reliée une fois
s'ouvrait pour toujours sans rien demander.

## Ce que ça change

- L'app demande `etat_beta_studio` au lancement, puis toutes les heures. L'onglet « Bêta du Studio » de
  l'admin (`#/admin/beta`) l'éteint pour tout le monde, pour les vieilles versions ou pour une seule
  personne, change la date de fin, le message, le mot du bouton et la page qu'il ouvre.
- Une réponse compte au lancement suivant, jamais pendant que quelqu'un joue.
- La date de fin est aussi dans l'app (`Beta::kEnd`, le 2 février 2027 à minuit, Montréal ; la 1.2.1522 publiée porte encore le 29 janvier et suit la base) : elle vaut sans Internet.
  La changer ici ne touche que ceux que l'app a pu joindre depuis.
- Le site en panne ne ferme rien : la dernière réponse tient, puis la date.
- Une fois la bêta finie, les projets déjà commencés s'ouvrent, s'enregistrent et s'exportent. Un projet
  neuf demande la nouvelle version.
- La base garde de chacun son compte, sa version et sa dernière ouverture. La politique de
  confidentialité et les conditions de l'app le disent.

## Ce que ça ne fait pas

- Ce n'est pas une licence : quelqu'un qui modifie l'app ou son fichier de réponse passe outre. La
  licence signée viendra avec la version vendue.
- Les versions 1.2.1212 et 1.2.1323, déjà données, ne demandent rien et ne s'éteignent pas.
