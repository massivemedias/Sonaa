# ADR-149 : s'inscrire à la bêta, c'est créer son compte SONAA

Date : 29 décembre 2026. Statut : accepté.

## Pourquoi

Mika, le 29 décembre 2026 : « faut leur demander de s'inscrire sur le site ET de ce fait ils
reçoivent la mailing liste. donc en fait le bouton s'inscrire a la beta ca doit etre comme
sinscrire sur le site ». Jusque-là, « S'inscrire à la bêta » prenait seulement une adresse, et la
personne découvrait à la première ouverture de l'app (ADR-145) qu'il lui fallait un compte.

## Ce que ça change

- La fenêtre du bouton (`src/studio/Prevenir.tsx`) demande un courriel et un mot de passe, ou Google.
  Un seul geste met l'adresse sur la liste d'attente et crée le compte (`inscrireALaBeta`,
  `src/lib/prevenir.ts`).
- La liste passe en premier : si le compte rate, l'adresse est gardée, et recommencer ne l'écrit pas
  deux fois.
- Une adresse qui a déjà un compte est une réussite, même avec un autre mot de passe. On essaie de la
  connecter, puis on lui dit que ce compte-là ouvrira le logiciel.
- Quelqu'un de déjà connecté n'a qu'un clic à faire.
- Google fait quitter la page : l'inscription en cours est notée dans le navigateur une heure au plus
  (`src/lib/beta-studio.ts`) et se termine seule au retour.
- Le bouton Google ne se montre pas dans le navigateur interne de Facebook et d'Instagram, où Google
  refuse la connexion. La publicité du Studio vit là.
- La phrase d'accord nomme les deux choses, le compte et les courriels ; sa version (`ACCORD`) est
  « 2026-12-30 ». La politique de confidentialité dit la même chose, en français et en anglais.

## Ce qui ne change pas

- « Se connecter », en haut du site, crée un compte sans mettre personne sur la liste : cette porte ne
  porte pas la phrase d'accord, et la loi canadienne anti-pourriel en demande une.
- La base ne change pas : `prevenir_studio` et les comptes existaient déjà.
- Aucun courriel ne part à l'inscription.
