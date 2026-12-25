# ADR-134 : les démos pour les labels, façon LabelRadar

Date : 12 décembre 2026. Statut : accepté, publié le 25 décembre 2026 sur
feu vert de Mika. Écrit sous le numéro 132, pris entre-temps par les tutos.

## Pourquoi

Mika, le 25 novembre 2026 : « dans la page label, je veux que ce soit la même
chose que pour LabelRadar, que les gens puissent poster leurs tracks et
qu'elles soient disponibles pour que les labels aillent les chercher selon le
style. Vérifie ce que LabelRadar fait et je veux que ce soit fait avec
SONAA. »

Ce que LabelRadar fait, relevé sur sa page d'accueil : l'artiste dépose une
démo et choisit un extrait de vingt secondes ; il l'envoie au « Public Pool »
que tous les labels parcourent, ou en privé à un label ; le label écoute
l'extrait, débloque le morceau entier quand il le retient, garde des listes,
écrit à l'artiste ; l'artiste est prévenu quand un label écoute ou montre de
l'intérêt ; les labels entrent sur invitation.

## Ce qui est décidé

- Trois onglets sous la page des labels : Déposer une démo
  (`#/labels/demos`, page pré-rendue `/labels/demos/`), Mes démos
  (`#/labels/demos/miennes`) et Radar des labels (`#/labels/radar`, jamais
  pré-rendu). Aucun slug de l'annuaire ne s'appelle `demos` ni `radar` ;
  `LabelPage` intercepte ces adresses avant de chercher une fiche, et le code
  des démos se charge à la demande.
- Le radar remplace le « Public Pool » : une démo envoyée au radar est
  visible de tous les labels vérifiés. L'envoi privé ne vise qu'un label qui
  écoute ici ; envoyer à un label absent serait envoyer dans le vide.
- Un compte label se demande sur le radar (label de l'annuaire ou nom libre,
  rôle, preuve, familles de styles écoutées) et se vérifie à la main par Mika
  dans l'onglet admin « Comptes label ». Un déclencheur garde le statut :
  personne ne se vérifie soi-même. Mika reçoit un courriel à chaque demande et
  à chaque démo.
- L'artiste étiquette sa démo avec un à trois genres de l'atlas ; le label
  déclare des familles (techno, house, disco...) et son radar s'ouvre sur
  elles. Le radar compare les familles. Filtres en plus : BPM, tonalité en
  notation Camelot, état (à écouter, retenues, signées, passées) et « envoyées
  à nous seulement ».
- L'extrait de vingt secondes, placé par l'artiste sur la forme d'onde (au
  tiers du morceau par défaut), est ce que le label entend d'abord. Retenir ou
  signer débloque le morceau entier dans le lecteur et rend le contact de
  l'artiste. Le premier son envoie « écoute » à l'artiste.
- L'artiste suit chaque démo dans Mes démos : à qui elle est partie, qui l'a
  écoutée, retenue, passée ou veut la signer, avec le mot du label. Il peut
  l'envoyer à une destination de plus ou la retirer (fichier compris).
- Plafonds en base : dix démos par compte, cinq par semaine, vingt envois
  privés par mois ; la modération en est exemptée. Fichier de 200 Mo au plus,
  dans un format que le navigateur lit (WAV, FLAC, MP3, M4A, OGG).
- Le fichier vit sur R2 par la passerelle des mixtapes, dans le dossier du
  déposant. La table des démos ne se lit que par son auteur et la
  modération ; les labels passent par `radar_demos()`, qui ne rend une ligne
  qu'à un compte vérifié pour ce label, et le contact seulement après
  « retenu » ou « signé ».
- Les libellés vivent dans `src/langue/demos.ts`, branchés sur le
  dictionnaire par une seule clé, comme les emplois.

## Ce qui n'est pas fait, et pourquoi

- Le morceau entier n'est pas chiffré : son chemin R2 est lisible par qui le
  connaît, comme les mixtapes. Ce chemin ne sort de la base que vers son
  auteur, la modération et les labels vérifiés. Le verrou de l'extrait est
  donc une règle d'interface, pas une barrière ; c'est accepté tant que les
  labels sont choisis à la main.
- Pas de messagerie entre label et artiste : le label écrit au contact rendu.
- Pas de courriel à l'artiste quand un label le retient : la route de
  notification de la passerelle n'écrit qu'à Mika. Il faudra une route dédiée.

## Fichiers

- `supabase/migrations/20261125120000_demos_pour_les_labels.sql` (appliquée
  le 12 décembre 2026)
- `src/lib/demos.ts`, `src/langue/demos.ts`
- `src/atlas/DemosPage.tsx`, `RadarLabels.tsx`, `DemoLecteur.tsx`,
  `DemosCommun.tsx`, `DemosAdmin.tsx`, `demos.css`
- `src/atlas/LabelPage.tsx`, `AdminPage.tsx`, `label.css`,
  `src/lib/lecture-set.ts`, `scripts/prerender.ts`
