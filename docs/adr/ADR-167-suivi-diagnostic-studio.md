# ADR-167 : Suivi technique et d'utilisation de Sonaa Studio

## Date
2 janvier 2027

## Contexte
Pour assurer le support client de Sonaa Studio, Mika souhaite voir par utilisateur l'appareil où l'app est installée, le nombre d'ouvertures, le temps d'utilisation, les coupures audio et les plantages depuis son tableau de bord admin, avec transparence dès l'installeur et conformité Loi 25.

## Décision
1. **Base Supabase (`supabase/migrations/20270102120000_suivi_studio.sql`)** :
   - Deux tables fermées par RLS (`studio_appareils`, `studio_sessions`), sans aucun accès direct pour `anon` ni `authenticated`.
   - RPC `suivi_studio(la_session, le_poste, le_detail)` réservée aux comptes connectés (`authenticated`), avec plafond de 200 nouvelles sessions par jour par compte, validation stricte des bornes et détection de session plantée.
   - RPC `admin_studio_suivi()` et `admin_studio_suivi_utilisateur(la_personne)` réservées à `public.is_moderator()`.
2. **Client C++ (`Studio/src/sonaa/Telemetry.h/.cpp`)** :
   - Envoie au lancement (après 8 s), toutes les 5 minutes et à la fermeture propre (attente bornée à 2,5 s pour ne jamais bloquer hors ligne) : empreinte anonymisée du poste, OS, architecture, modèle, processeur, RAM, écran, type de pilote audio, fréquence, tampon, version, langue, thème, nombre de plugins tiers, durée écoulée, coupures audio (`xruns`), exports et publications.
   - Un marqueur `suivi-vivant.json` est posé pendant la session et supprimé à la fermeture propre : s'il reste au lancement suivant, la session précédente est marquée en plantage une seule fois.
   - Ne collecte jamais la musique, les sessions, les noms de fichiers, le nom d'ordinateur, le nom d'utilisateur système ni le nom personnel d'une carte son (`getTypeName()` seulement).
3. **Consentement et transparence (Loi 25)** :
   - Mention explicite dans les conditions des installeurs macOS et Windows (`conditions-fr/en/es.html`, propagée vers Windows par `textes.py`).
   - Case désactivable à tout moment dans `Préférences > Mise à jour` (`partageDiagnostic`).
4. **Tableau de bord admin (`#/admin/suivi`)** :
   - Nouveau composant `src/atlas/SuiviStudioAdmin.tsx` branché dans `AdminPage.tsx`, avec recherche, tri, totaux globaux et panneau détaillé par utilisateur (appareils enregistrés et 100 dernières sessions).
   - Libellés bilingues FR/EN dans `src/langue/studio-page.ts`, styles dans `src/atlas/admin.css` sans crochet ni boîte arrondie.

## Conséquences
- Dès que Mika applique la migration SQL dans Supabase et publie le site et la prochaine version de Sonaa Studio, l'onglet Suivi Studio affiche les données par utilisateur.
- Avant application de la migration, l'app ignore silencieusement l'absence de la RPC et continue de fonctionner normalement.
