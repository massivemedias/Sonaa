# CONTEXTE : sonaa.ca

Fichier maître des chantiers en cours, chargé par `CLAUDE.md` au début de chaque
conversation. Mis à jour le 26 novembre 2026 (atlas étendu à 257 styles et 2 644 morceaux
vérifiés ; 2 460 labels électroniques dont 128 québécois, 64 espagnols et 61 mexicains avec
carte des maisons mères ; 746 festivals actifs dans 85 pays dont 43 en Espagne et séparation
clubs/salles ; moisson automatique des salles électro de Montréal via Squarespace JSON et
WordPress REST).

Règle : quand un chantier change ce qui est décrit ici, mettre ce fichier à jour dans le
même commit. Ce qui n'est écrit nulle part est perdu à la conversation suivante. Claude
Code et Antigravity le lisent en ouvrant une session et le mettent à jour à la fin de
chaque mission : l'état de publication, le chantier touché, une ligne de journal.

---

## OÙ ON EN EST, À DIRE EN TÊTE DE CHAQUE MESSAGE

Mika, 26 déc 2026, 19 h 05 : « je sais pas quand c'est fait ou que tu me demandes quelque chose, quand
t'es en attente ou quoi ». Dans chaque fil, chaque message commence par un seul état, en gras :

- **Fini** : c'est livré, avec le lien ou le numéro de version.
- **En cours** : ça avance, rien à faire de son côté.
- **J'ai besoin de toi** : la question ou le geste vient tout de suite après, numéroté s'il y en a plusieurs.
- **En pause** : dire ce qu'on attend, et de qui.

S'il y a une question, elle passe en premier : jamais au milieu ni à la fin d'un paragraphe.
Jamais de bloc `=== POUR MIKA ===` (Mika, 29 déc 2026) : écris toute question en texte normal dans une couleur qui ressort (ex. ambre `#f59e0b`).

## ENVIRONNEMENT DE DEV (13 déc 2026)

- Outils partagés par tous les projets dans `Work/_Dependances` (Google Drive), chargés par `~/.zshrc` : Node 22 et npm, Python 3.13 (et 3.12) installés par uv, venv commun `_Dependances/venv` avec les librairies Python des scripts (liste dans `_Dependances/requirements-commun.txt`). Mode d'emploi : `_Dependances/LISEZMOI.md`.
- Ne jamais installer Node, npm ou Python dans le dossier du projet, ni en global.
- Les dépendances de chaque projet sont rangées dans `_Dependances/modules/<projet>` et le `node_modules` du projet est un lien symbolique vers ce dossier. Rien n'est exclu de la synchro Google Drive : l'attribut `com.apple.fileprovider.ignore#P` et le wrapper `npm` ont été retirés le 13 déc 2026, à la demande de Mika qui ne veut rien hors de Drive.
- Caches npm, uv et pip dans `_Dependances/caches`, donc dans Drive.
- Ici : `npm ci` puis `npm run publier` depuis un terminal zsh, sans préfixe de PATH. Les anciens `.outils.nosync/node`, `.node_modules.nosync` et le cache npm local sont supprimés ; `.outils.nosync/deploy-main` (clone de déploiement) est conservé.

## ÉTAT DE PUBLICATION (2 janv. 2027)

- **Carte interactive de l'Atlas harmonisée en rétro sombre et crème, publié sur `main`** (2 janv. 2027) : refonte de la carte `AtlasLieux` (`AtlasLieux.tsx`, `lieux.css`, `fond-de-carte.ts`, `CarteLabels.tsx`, `retro.css`, `retro-clair.css`). Graticule et équateur partagés (`installerGraticule`, masqués au zoom ville `maxZoom: 6.5`), noms de pays propres dans la langue du site sur toutes les cartes, bandeau supérieur pétrole nuit (sombre) / crème (clair) avec rail de zones segmenté, barre de légende compacte sous la carte, pastilles cernées et fiche flottante à plat en Fredoka dans les deux thèmes. Ruban 7 couleurs retiré du haut des deux cartes (`label.css`, `lieux.css`).

- **Thème Rétro crème (clair) et sélecteur Sombre/Crème, publié sur `main`** (2 janv. 2027) : ajout du thème clair `src/design/retro-clair.css` calqué sur `retrocreme` de Sonaa Studio (barre `#c9a970`, fond papier grainé `#ead7b0`, panneaux `#f6e8c9`, champs `#fbf2dd`, encre `#33200f`, accent vermillon `#ad3212` AA+, logos inversés en espresso), module `src/lib/theme.ts` avec persistance `localStorage` et script anti-flash dans `index.html`, sélecteur deux pastilles `ChoixTheme` dans la barre du haut et le menu mobile, et bascule en direct des cartes MapLibre (`fond-de-carte.ts`, `CarteLabels.tsx`) entre palette sombre et palette crème vintage sans recharger les tuiles.

- **Page Annuaire des labels et carte mondiale en rétro sombre, publié sur `main`** (2 janv. 2027) : refonte de `#/labels` (`LabelPage.tsx`, `CarteLabels.tsx`, `label.css`, `retro.css`, `fond-de-carte.ts`, `bande-studio.css`, `langue.ts`). Carte mondiale rétro sombre (océan pétrole `#16303b`, terres brun chaud `#281d14`, frontières sobres, libellés de pays dans la langue du site sans empilement bilingue, graticule et équateur discrets, pastilles à 4 paliers du ruban + anneau vinyle dès 30 labels, légende et contrôles espresso), planche Atlas coiffée du ruban 7 couleurs, panneau des villes classé avec rang carré et jauge plate, barre d'outils unifiée avec recherche effaçable et état du filtre, cartes pochettes vinyles (8 incontournables teintées sur les 7 bandes du ruban), logos sur crème d'archive et bande Studio harmonisée en Fredoka.

- **Complétion rapide du profil après connexion (prénom, nom, ville, artiste), publié sur `main`** (2 janv. 2027) : la fenêtre après connexion (`AuthButton.tsx`, `completerProfil` dans `src/lib/auth.ts`) demande aussi la ville obligatoire (`SelecteurVille`) et le nom d'artiste facultatif (`artistes.nom`) à tout compte incomplet (existant ou nouveau, courriel ou Google), pour renseigner les colonnes `Prénom et nom`, `Artiste` et `Ville` dans l'admin.

- **Prénom et nom à l'inscription et dans l'admin, publié sur `main`** (2 janv. 2027) : champs `Prénom` et `Nom` ajoutés aux formulaires d'inscription (`AuthButton.tsx`, `Prevenir.tsx`), fenêtre rapide après connexion si le compte n'a pas encore son prénom/nom (ex. lien magique ou ancien compte), enregistrement dans `user_metadata` et `profiles`, migration `supabase/migrations/20270102140000_identite_membres.sql` appliquée dans Supabase et affichage dans les onglets `Membres`, `Beta` et `Suivi Studio`.

- **Suivi technique et d'utilisation de Sonaa Studio, publié sur `main`** (2 janv. 2027, ADR-167) : module C++ `Studio/src/sonaa/Telemetry.h/.cpp` (appareil, OS, CPU/RAM, écran, pilote audio sans nom privé, ouvertures, durée, coupures audio, exports, publications et détection des plantages via marqueur `suivi-vivant.json`), case désactivable dans Préférences > Mise à jour (`partageDiagnostic`), mention Loi 25 dans les conditions des installeurs macOS/Windows (`conditions-fr/en/es.html`), migration `supabase/migrations/20270102120000_suivi_studio.sql` appliquée dans Supabase (tables verrouillées + RPC `suivi_studio` / `admin_studio_suivi` / `admin_studio_suivi_utilisateur`, contrôles ajoutés à `supabase/banc-securite.sql`) et nouvel onglet admin `#/admin/suivi` (`src/atlas/SuiviStudioAdmin.tsx`, `src/lib/suivi-studio-admin.ts` + tests).

- **Formulaires rétro SONAA sans bordure autour des champs, sur `main`** (2 janv. 2027) : nouvelle feuille partagée `src/design/formulaire-retro.css` (ruban 7 couleurs, affiche bleu nuit avec motif, feuille crème `#f0dfb9`, champs ivoire `#fdf8ea` sans bordure autour des inputs, selects et textareas, zéro crochet à gauche), appliquée à tous les formulaires utilisateurs : Radar et Déposer une démo (`RadarLabels.tsx`, `DemosPage.tsx`), Annoncer (`AnnoncerPage.tsx`), Profil et Déposer/Modifier un son (`ProfilPage.tsx`, `ModifierSet.tsx`, `profil.css`), Ajouter une soirée (`FormulaireSoiree.tsx`, `formulaire-soiree.css`), Mise en avant (`MettreEnAvant.tsx`), Commentaires (`MixtapeSociale.tsx`), Contributions (`contribute.css`), Billetterie (`billetterie.css`) et Contact/Prévenir (`prevenir.css`).

- **Police des titres Fredoka à la place de Titan One, sur `main`** (2 janv. 2027) : remplacement de `public/fonts/titan-one*` par `public/fonts/fredoka-*` (`src/design/retro.css`, `src/atlas/lieux.css`).

- **Encarts affiliés ciblés en repli des encarts vides, sur `main`** (2 janv. 2027) : lorsque `ENCARTS` n'a aucun annonceur direct actif pour la page, `<Encart />` affiche un encart partenaire sobre ciblé par page via Plugin Boutique, Reverb (Awin) et Amazon.ca (`choisirEncartAffilie` dans `src/lib/encarts.ts`, `lienPromosPluginBoutique` dans `src/lib/affiliation.ts`), avec trois photos éditoriales sombres (`public/encarts/aff-plugins.webp`, `aff-machines.webp`, `aff-sorties.webp`), suppression de la double ligne au contact de `BandeStudio`, mention d'affiliation (incluant Amazon quand applicable), lien inline vers `#/annoncer` et mesure sans cookie dans `mesure_encarts` (`aff-pb-*`, `aff-reverb-*`, `aff-amazon-*`). Déployé aussi en exemplaire unique sur les fiches clubs et festivals (`FicheLieuPage.tsx`), les pages festivals 2027 (`Festivals2027Page.tsx`) et les pages labels (`LabelPage.tsx`).

- **Bouton Refresh refait et 100 % gratuit (0 jeton IA), publié sur `main`** (2 janv. 2027) : remplacement de `scripts/refresh-ia.ts` (Claude/Anthropic) par `scripts/refresh-gratuit.ts` et `scripts/lib/refresh-gratuit.ts` (+ tests) utilisant uniquement des sources publiques gratuites (JSON-LD, texte HTML et sous-pages billets/info des sites officiels de festivals, Wikidata SPARQL trié par notoriété avec filtrage strict des doublons/rock/arènes/écoles de danse, Wikipédia et `public/lieux-decouverts.json` scoré pour la vie nocturne). Retrait de `budget` et `ANTHROPIC_API_KEY` dans `.github/workflows/refresh.yml`, ajout de `enrichir-labels-wikidata.ts` sous `labels`, lot par défaut porté à 80 festivals et garde `vitest run src/data/lieux-et-festivals.test.ts`. Interface `RefreshAdmin.tsx` refaite avec vrai bouton accent SONAA (`.sp-action.admin-refresh-bouton`), lancement en un clic sans fenêtre de coût, bouton Tout cocher / Tout décocher et mention sobre `0 jeton IA`.

- **Une capture d'écran avec les messages de Sonaa Studio, sur `main`** (2 janv. 2027, demande de Mika, ADR-147) : bouton « Voir la capture » dans l'onglet Messages de l'admin. Migration `20270102000000_capture_studio.sql` à coller dans Supabase ; sans elle, les messages arrivent quand même, sans leur capture.

- **Moissons enrichies : 20 nouveaux flux clubs officiels dans 11 villes et 63 nouveaux festivals 2027 datés, sur `main`** (1er janv. 2027, ADR-166) : ajout de `parserJsonLdSalle()` et `parserTribeSalle()` dans `scripts/ingerer-salles-monde.ts` (+ tests) portant l'adaptateur à 26 salles officielles HTTP 200 sans CAPTCHA (224 soirées retenues en 11 s à blanc, dont Tokyo 15, Barcelone 31, Amsterdam 22, Miami 26, Madrid 18, Toronto 19) ; ajout de `lireDatesTexteFestival()` / `lireDatesFestival()` dans `scripts/lib/dates-festival.ts` (+ tests) et du mode `--tous` dans `scripts/moissonner-dates-festivals.ts` (lot nocturne porté à 80) faisant passer les festivals avec date 2027 vérifiée de 155 à 218. `Moissons de la nuit` relancé en direct après publication.

- **Mission 8 SEO : vitesse mobile (MapLibre et corpus sortis des chemins critiques), écran admin `#/admin/seo`, `docs/seo-suivi.md` et `docs/liens-a-demander.md`, sur `main`** (1er janv. 2027, ADR-165) : séparation de `src/atlas/AtlasLieux.tsx` (chargé à la demande depuis `LieuxPage.tsx`, retirant MapLibre des fiches clubs et festivals), extraction de `src/data/villes-clubs.ts` et passage à `resume-styles.json` dans `CalendrierPage.tsx` et `ChoixStyles.tsx`, retrait de l'import CSS inutilisé `google-sans-flex`, `preconnect` vers le worker dans `index.html` et chargement différé de `LectureArticle` dans `NewsPage.tsx` ; nouvel onglet admin `#/admin/seo` (`src/atlas/SeoAdmin.tsx` + `src/lib/seo-admin.ts` + tests) sans migration ni changement worker (sources dont Perplexity/Copilot/Gemini/Ecosia/Qwant, sortes de pages, tunnel bandes Studio et inscriptions bêta, isolement des robots probables Singapour/centres de données) ; ajout de `docs/seo-suivi.md` (ligne de départ 31 déc. 2026 + Lighthouse avant) et `docs/liens-a-demander.md` (30 sites réels, rien envoyé). Programme SEO 8/8 terminé.

- **Mission 7 SEO : assistants IA (ChatGPT), résumé ville daté, `llms.txt` court et exact, JSON-LD assaini et ancres `#/calendrier` / `#/clubs` vérifiées, sur `main`** (31 déc 2026, ADR-164) : ajout de `src/lib/resume-ville-soirees.ts` (+ tests) et des clés FR/EN dans `src/langue/langue.ts` pour afficher en tête et en HTML pré-rendu une phrase exacte (nombre de soirées, date la plus lointaine, date du relevé) sur les pages de villes et de familles de soirées (`CalendrierPage`, `HeroAccueil`, `prerender.ts`) ; `llms.txt` condensé et dynamique (52 plugins, bêta du 2 janv. au 2 févr. 2027, état `STUDIO_SORTI`, 0 « $0 », vrais comptes de villes/clubs/festivals/labels, liens vérifiés) ; JSON-LD assaini (`SCHEMA_ORG` sur `/en/`, `PUBLISHER_ORG` inline, `availabilityEnds: '2027-01-29'`, `finEvenement()`, retrait des `sameAs` / `image` vides) ; normalisation des barres finales sur `#/calendrier/` et `#/clubs/` dans `src/lib/chemins.ts` (+ tests) ; nouveau contrôle bloquant `scripts/check-jsonld.ts` (`npm run check:jsonld`) dans `scripts/publier.mjs` et `deploy.yml`, et vérifications Playwright ajoutées dans `scripts/check-langue-seo.ts`. Suite : mission 8.

- **Commande à 0 $ liée au compte, jours de bêta restants et décompte avant l'ouverture, sur `main`** (31 déc 2026, ADR-164) : `/studio/obtenir/` montre le compte, la date de fin et les jours qui restent (`src/lib/fin-beta.ts`, lus dans la base), puis remercie une fois la bêta finie ; l'accueil, `/studio/` et la commande portent le décompte jusqu'au samedi 2 janvier, 14 h à Montréal (`src/studio/Decompte.tsx`), qui s'efface tout seul quand Mika active la bêta.
- **Mission 6 SEO : maillage interne complet, 0 orpheline, 0 lien cassé et contrôle pré-publication, sur `main`** (31 déc 2026, ADR-163) : correction du slug vide du label `трип` qui écrasait `/labels/` et `/en/labels/` (1 436 orphelines + 8 liens cassés corrigés) ; annuaires labels alignés sur les fiches indexables + lien `/labels/demos/` ; ajout de `src/lib/maillage.ts` (`stylesPourMachine`, `machinesPourStyle`, `labelsVoisins`) ; maillage croisé styles <-> labels / festivals / clubs / machines / soirées / Studio, festivals -> clubs et calendrier de la ville, labels -> styles et labels voisins, marques/machines -> 5 à 8 styles + VST3/CLAP/AU, et 5 styles précis sur chaque page Studio (React + pré-rendu) ; nouveau contrôle bloquant `scripts/check-maillage.ts` (`npm run check:maillage`) ajouté à `npm run publier` et `deploy.yml` (0 orpheline, 0 lien cassé, <= 4 clics depuis `/`). Suite : mission 7.

- **Mission 5 SEO : pages à fort potentiel, tableau des 257 genres, motifs texte, festivals 2027 et guide comparatif honnête, sur `main`** (31 déc 2026, ADR-162) : `/styles/` et `/en/styles/` affichent un vrai tableau filtrable (genre, famille, année, BPM, origine sourcée) ; `src/lib/motif-texte.ts` ajoute les grilles de batterie lisibles en texte (`<pre>`) sur les 14 familles, les 30 styles majeurs et dans `CoursDuStyle.tsx` avec liens vers les festivals et soirées ; 34 pages dédiées `/festivals/2027/<pays|mois>/` (9 pays et 8 mois avec >= 5 dates vérifiées, `src/atlas/Festivals2027Page.tsx` sans MapLibre) et mention explicite `date à venir` / `date TBA` ; guide `comparatif-daw` honnête sans promesse tarifaire après la bêta (2 janv. au 2 févr. 2027) ; titres orientés clic sur `/studio/`, `/clubs/<ville>/`, `/soirees/<ville>/`, `/festivals/` et les styles. Suite : mission 6.

- **Mission 3 SEO (lot 2) : 796 labels presque vides cachés aux moteurs, sur `main`** (31 déc 2026, ADR-161, « Oui,
  cache-les » de Mika) : `noindex, follow` en français et en anglais, règle dans `scripts/lib/labels-minces.ts`. Une fiche
  revient toute seule dès qu'elle a un vrai texte ou trois sorties. Phrase automatique « Tech House, House, Deep House »
  retirée de 826 fiches. Suite : mission 5.

- **Mission 3 SEO (lot 1) : ménage de l'index, sitemaps découpés, `lastmod` réel et IndexNow incrémental, sur `main`** (31 déc 2026, ADR-161) : `scripts/lib/sitemaps.ts` (+ tests) découpe `sitemap.xml` en index `<sitemapindex>` vers 8 sitemaps par sorte de page (`studio`, `styles`, `festivals`, `clubs`, `soirees`, `labels`, `machines`, `autres`), garde la vraie date `<lastmod>` par empreinte SHA-1 (`sitemap-empreintes.json`) et limite `indexnow.json` aux adresses vraiment nouvelles ou modifiées (`.github/workflows/deploy.yml` n'envoie rien si la liste est vide). `scripts/prerender.ts` garde vivantes les soirées manuelles passées (90 derniers jours, `noindex` + `canonical` vers la ville), les lieux/festivals `inactif: true` (`noindex` + `canonical` parent) et affiche « Édition terminée » sur les festivals passés (`FicheLieuPage.tsx` + `langue.ts`). `scripts/mesurer-pages-minces.ts` (`npm run audit:seo`) mesure le texte propre, les liens internes cassés et les labels minces. Le lot des labels vides : voir le lot 2 au-dessus.

- **Le lien de la bêta part aussi après l'ouverture, sur `main`** (31 déc 2026, ADR-160, demande de Mika) : la fonction `studio-lien` envoie la lettre de sortie à qui s'inscrit une fois la bêta ouverte, une seule fois par adresse, 80 par jour (migration `20261231190000_lien_studio.sql`). Avant l'ouverture, rien ne part. Sur le calendrier, la bande de Sonaa Studio passe au milieu de la liste, après huit soirées au plus. Si l'agenda met plus de six secondes à répondre, elle se montre en bas de la page en attendant (sinon le contrôle « seo langue » ne la trouve pas).

- **Mission 4 SEO : une bande sobre Sonaa Studio sur chaque page de contenu, sur `main`** (31 déc 2026, ADR-159) : nouveau composant `src/studio/BandeStudio.tsx` (+ `bande-studio.css`), posé en un seul exemplaire sur `CalendrierPage`, `LieuxPage`, `FicheLieuPage`, `ParcourirView` (avec retrait de l'ancien bloc statique de `CoursDuStyle`), `LabelPage`, `MarquesNews` et `NewsPage`. Texte contextuel FR/EN dans `src/langue/langue.ts`, état en direct via `useSortieStudio()` et `etatDuStudio()`, action téléphone « Reçois le lien sur ton ordinateur » ouvrant `src/studio/Prevenir.tsx` (`estMobile()` dans `src/lib/studio.ts`), et mesure sans cookie par sorte de page via `mesurerBandeStudio()` / `cibleMesureStudio()` dans `src/lib/mesure.ts` (branchée sur `mesurerEncart` / `mesure_encarts`, visible dans l'onglet Annonces de l'admin sans redéployer le worker ni migrer la base). Liste des 52 plugins intacte. `scripts/check-langue-seo.ts` vérifie la présence d'exactement 1 `.bande-studio` par page de contenu et l'ouverture de `FenetrePrevenir` sur iPhone.

- **Mission 2 SEO : pages dédiées lieux, festivals, villes et familles de soirées, sur `main`** (31 déc 2026, ADR-157) : `LieuxPage` rend désormais `src/atlas/FicheLieuPage.tsx` (sans monter MapLibre ni `lieux-decouverts.json`) dès que l'adresse vise un club (`?lieu=`) ou un festival (`?festival=`), avec son propre `<h1>`, titre, faits, description, prochaine édition sourcée, styles reliés, prochaines soirées, 5 à 10 voisins utiles et liens retour vers la ville et l'atlas complet. `AtlasLieux` affiche le `<h1>` et le titre propres à la ville ou aux festivals et ajoute le lien « Voir la fiche ». `src/lib/chemins.ts` conserve `?famille=` sur `/soirees/<ville>/<famille>/` (`FAMILLES_SOIREES_SLUGS`) et `CalendrierPage` / `HeroAccueil` affichent le `<h1>` et le titre de la ville ou de la famille sans modifier les préférences sauvegardées ; `ParcourirView` met à jour `document.title` au changement de niveau. `scripts/check-langue-seo.ts` vérifie en plus la parité du `<h1>`, la paire `soirees-famille`, l'absence de `.lx-plan` et l'unicité de `/clubs/toronto-ca/rhythm-toronto/`, `/clubs/berlin-de/berghain-berlin/`, `/clubs/berlin-de/tresor-berlin/`, `/festivals/sonus-croatie/` et `/festivals/ade-amsterdam-pays-bas/`. La validation des doublons dans Google Search Console peut maintenant être demandée.

- **Mission 1 SEO : chaque adresse de contenu impose sa langue, sur `main`** (31 déc 2026, ADR-153) : corrige le défaut Search Console où `/studio/plugin/bass/` (et les autres adresses françaises) s'affichait en anglais pour Googlebot. `langueDeLAdresse(chemin, hash)` impose `fr` ou `en` sur toute adresse de contenu (seule la racine nue `/` suit le navigateur, le choix manuel garde la priorité). `cheminDansLangue()` et `cheminDuHash(hash, cible)` gardent `/en/` pendant la navigation anglaise et font basculer `choisirLangue()` vers la jumelle. `src/atlas/AvisLangue.tsx` affiche un bandeau discret vers la jumelle sans redirection quand la langue de l'adresse diffère de celle du navigateur. `src/lib/seo-tete.ts` préserve le `<title>` pré-rendu au premier chargement et synchronise `canonical`, `og:url`, `hreflang` et `lang`. Contrôle Playwright `scripts/check-langue-seo.ts` (`npm run check:langue-seo`) ajouté à `npm run publier`. Validation des doublons Search Console à demander seulement après la mission 2.

- **Contact, Aide et commande à 0 $** (31 déc 2026, demande de Mika, ADR-154) : « Contact » en premier dans le pied de
  page, une fenêtre pour écrire sans compte, les messages dans l'onglet « Messages » de l'admin (`#/admin/retours`) avec
  ceux du logiciel, une page Aide (`/studio/aide/`) et une commande à 0 $ (`/studio/obtenir/`). En ligne, base comprise :
  la migration `20261231090000_messages_site.sql` est installée depuis le 31 déc 2026 à midi (collée par Mika, ne pas la
  rejouer). Le vrai paiement est sur une autre branche (ADR-151) ; le prix est choisi, la vente reste éteinte.
- **Avis à Mika par Resend** (31 déc 2026, « Oui » de Mika, ADR-154) : la passerelle Cloudflare répond 502 pour sonaa.ca.
  La fonction `prevenir-mika` est déployée et la migration `20261231100000_avis_par_resend.sql` installée (31 déc 2026,
  collée par Mika) : un vrai message d'essai est parti de bout en bout. Les billets passent encore par Cloudflare.
- **« Ta première track » et la démo filmée** (31 déc 2026, demande de Mika, ADR-158 ; « Ton premier morceau »
  jusqu'à midi, l'ancienne adresse marche) : `/studio/premiere-track/` et `/en/studio/first-track/`, un film de 1 min 28 par langue puis dix gestes en images,
  mastering compris. La musique est celle que Mika a choisie le soir même (« Beton ! parfait ! ») ; son avis sur le film est
  attendu. Ses cinq clips et un son sans saut demandent l'app 1.2.1499 ou plus récente, pas le paquet 1.2.1402 : en publier une avant d'ouvrir
  les téléchargements ;
  liés depuis l'accueil du Studio, le menu Aide, la page Aide et la commande à 0 $. Tout vient de la vraie app : une face
  refaite se corrige aussi ici (sources dans `/mnt/project-files/sonaa/demo/sources/`).
- **Sonaa Studio est un sous-site, avec son propre menu** (31 déc 2026, demande de Mika, ADR-156) : une barre à lui sous
  celle de sonaa.ca, sur toutes ses pages (Synthés, Batteries, Platines, Effets, RTFM, Aide, Obtenir la bêta). RTFM ne
  va plus jamais dans le menu de sonaa.ca. L'accueil du RTFM est refait en images. Code : `src/studio/BarreStudio.tsx`.
- **Trois affiches de plus sur `/studio/`** (31 déc 2026) : Hydra, Zenith et Backline ont leur affiche plein écran, chacune son
  motif (`src/studio/Motifs.tsx`) : 21 affiches de plugin. Backline ferme les synthés, Hydra ouvre les effets, Zenith les ferme.
- **52 plugins sur le site** (31 déc 2026, demande de Mika) : Hydra, Backline, Backline FX, Zenith, Reference et Radar ont
  leur page, leur image et leur phrase, en français et en anglais. Seul Channel Mixer n'a pas de page (il est déjà sur
  chaque piste), il reste nommé dans le RTFM. L'adresse `46-plugins-synthes-effets-integres` garde son nombre : elle est
  indexée. Un plugin de plus : `src/studio/plugins.ts`, `seo-guides.ts`, `src/langue/studio-page.ts`, `studio-seo.ts`.
- **Le RTFM, un guide par plugin de Sonaa Studio** (31 déc 2026, demande de Mika, ADR-155) : `/studio/rtfm/`, Read The
  Fuckin' Manual !, un site dans le site, en français et en anglais, avec son fil d'Ariane. Le guide d'Arp
  est complet (109 sons, 5 images, 3 films, tutoriel, histoire, versions, note de Mika).
  Celui de Backline aussi (206 sons, dont les 77 presets, 5 images, 3 films), le 31 déc 2026. Celui de Bass est en ligne (343 sons, les 21 faces en images,
  3 films). Celui de Tandem est en ligne. Ceux de Limbo (212 sons) et de Touch
  (170 sons) sont en ligne. Celui de Wave (2 janv 2027, 327 sons, 4 films, cinq « Comment faire » en images) est en ligne.
  Celui de Vintage (2 janv 2027, 574 sons, une affiche par machine, 458 presets, cinq « Comment faire ») est en
  ligne. Celui de Patch aussi (2 janv 2027, 158 sons, 3 films, les 81 modules, 53 presets,
  cinq « Comment faire ») : chaque synthé a maintenant son guide. Un guide est fait des mêmes
  affiches que `/studio/`, une par chapitre (Mika, le même jour : « fais quelque chose comme la page d'accueil de
  studio ») : un grand nom, un ruban dessiné, le vrai écran, sans jouet, avec le vrai logo du plugin (`logo.svg`, copié
  de l'app). Les colonnes de texte serrées et les lettres cursives sont refusées. Les
  autres plugins y ont leur place, leurs guides restent à écrire. La note personnelle est un brouillon, avis de Mika
  attendu. Code : `src/studio/rtfm/`, médias : `public/studio/rtfm/`.
  Le même contenu en livre : trois PDF dans `public/studio/rtfm/`, liés en haut de l'accueil (`LIVRES`, RtfmPage.tsx). Un
  guide qui change demande de les refaire (script hors dépôt, `studio/rtfm/livre/` des fichiers du projet).
- **Bouton « Activer la bêta »** (30 déc 2026, demande de Mika, ADR-152) : en haut de l'onglet « Bêta du Studio » de
  l'admin. Un clic ouvre les téléchargements sur le site et envoie le courriel de sortie aux membres et à la liste
  d'attente. En ligne, fermé. Il attend deux choses : un paquet 1.2.1372 ou plus récent (« publie » de Mika) et la clé
  `RESEND_API_KEY` posée par Mika dans les secrets de Supabase.
- **Bêta de Sonaa Studio du 2 janvier au 2 février 2027 et son interrupteur** (30 déc 2026, demande de Mika, ADR-150) : onglet
  « Bêta du Studio » de l'admin (`#/admin/beta`) pour éteindre l'app à distance (tout le monde, vieilles versions, une
  personne), changer la date de fin, le message et le bouton. En ligne le 30 déc 2026, base comprise.
- **« S'inscrire à la bêta » crée le compte SONAA et met sur la liste d'attente, sur `main`** (29 déc 2026, demande de
  Mika, ADR-149) : courriel et mot de passe, ou Google ; un clic pour qui est déjà connecté. « Se connecter » en haut du
  site ne met toujours personne sur la liste. Code : `src/studio/Prevenir.tsx`, `src/lib/prevenir.ts`,
  `src/lib/beta-studio.ts`. Avis de Mika attendu.
- **Refonte éditoriale Atlas sans boîtes, tri curatorial et enrichissement Wikidata des labels, sur `main`** (29 déc 2026, retour visuel de Mika sur `#/clubs`) :
  - **Données Atlas nettoyées** : `src/lib/lieux-decouverts.ts` filtre désormais les lieux hors sujet (écoles de danse, spas, bibliothèques, bowling, coworking, etc.) et les doublons des lieux vérifiés (`6 915 -> 6 656`, Montréal `226 -> 212`). Par défaut dans `src/atlas/LieuxPage.tsx`, `inclureDecouverts` est à `false` : Montréal affiche ses **21 clubs vérifiés** (`01 Stereo`, `02 Club Electric Avenue`, `03 Newspeak`, `04 Le Salon Daomé`, `05 SAT...`) au lieu de 247 fiches brutes OSM/Google. Un lien discret `+ Autres lieux sur la carte (6 656)` permet toujours de les afficher.
  - **Tri éditorial** : ajout de `triClubs` (`Sélection` par défaut dans l'ordre curatorial de `LIEUX_ET_FESTIVALS`, `Soirées` ou `Capacité`).
  - **Design épuré sans boîtes** : retrait de `.lx-mode` et `.lx-vue-monde` des listes encadrées/mono de `retro.css` et `base.css` ; 5 onglets nus en haut ; bandeau rapide des 20 villes (wrap sur ordinateur, défilement horizontal 44 px sur mobile) ; retrait du point lumineux jaune (`.lx-bascule-point`), des pilules jaunes (`.lx-badge-soirees` devient texte ambre nu) et des fausses jauges cyan (`.lx-jauge-piste` / `.lx-jauge-barre`).
  - **Lisibilité des lignes Atlas** (29 déc 2026, retour visuel de Mika sur `Dieze Warehouse`) : `Titan One` conservé uniquement sur les grands titres (`.lx-titre`, `.lx-bloc-titre`, `.lx-groupe-titre`). Les noms de lieux (`.lx-carte-nom`), fiches de carte (`.lx-fiche-nom`), numéros de rang (`.lx-rang-num`) et onglets de catégorie (`.lx-mode`) passent en `Google Sans Flex Variable` en graisse épaisse (`880` / `820`, `--lx-police-forte`) ; pays (`.lx-groupe-pays`) et métadonnées (styles, capacité, soirées, liens) en `Google Sans` (`0.8` à `0.84 rem`, casse normale). Calendrier et Labels non modifiés.
  - **Labels Wikidata** : `scripts/enrichir-labels-wikidata.ts` interroge Wikidata SPARQL par lots `UNION` (QID + Discogs `P1955`) et enrichit **+99 labels** (81 QID, 18 Discogs, 8 conflits de pays ignorés). Total `src/data/labels-index.json` : **2 591 labels** (2 206 pays, **1 342 villes**, **1 678 sur la carte**).

- **Optimisation bundle, 20 villes Atlas, labels et automatisation calendrier/festivals, sur `main`** (29 déc 2026, préparation lancement 2 janv 2027) :
  - **Performance** : `scripts/generer-chemins-styles.ts` génère `src/data/resume-styles.json` (37 Ko) utilisé par `MiniLecteur.tsx`, `pochettes.ts`, `DefileDesStyles.tsx` et `Accueil.tsx` à la place de `corpus.json` (1,8 Mo). Retrait des deux polices mortes `@fontsource-variable/big-shoulders-display` et `@fontsource-variable/geist-mono` dans `src/main.tsx` et des `lazy()` redondants dans `src/studio/StudioPage.tsx`. Le bundle d'entrée `index-*.js` passe de **2,23 Mo (651 Ko gzip)** à **902 Ko (282 Ko gzip)** (-60 %).
  - **Atlas 20 villes** : **68 nouveaux clubs et bars audiophiles vérifiés** ajoutés dans `src/data/lieux-et-festivals.ts` (`toulouse-fr` 8 -> 18, `marseille-fr` 8 -> 18, `lyon-fr` 9 -> 18, `losangeles-us` 11 -> 19, `bruxelles-be` 11 -> 19, `chicago-us` 12 -> 19, `montpellier-fr` 14 -> 18, `paris-fr` 16 -> 22, `madrid-es` 16 -> 22). **20/20 villes** comptent maintenant au moins **18 clubs dédiés actifs**.
  - **Labels** : `scripts/enrichir-labels-lancement.ts` corrige les homonymes de pays (ZTT, Freestyle Dust, Dindisc, Wall Of Sound, NovaMute, Science, Clean Up Records, Invada, Chinese Man Records, etc.), enrichit 82 labels phares vérifiés + 13 déduits des résumés/profils, et ajoute 3 labels absents (Macadam Mambo, Hard Fist, N.A.A.F.I). Total dans `src/data/labels-index.json` : **2 591 labels** (2 203 pays, **1 333 villes**, **1 670 sur la carte**).
  - **Calendrier et mises à jour automatiques** : ajout de `scripts/ingerer-salles-monde.ts` (HTTP 200 sans CAPTCHA, 80 soirées à venir vérifiées : Le Bikini Toulouse 35, Halle Tropisme Montpellier 14, Le Sucre Lyon 17, La Rayonne Lyon 6, La Machine Paris 4, Petit Bain Paris 4) avec badge `site de la salle` / `venue site`, et de `scripts/moissonner-dates-festivals.ts` (tranche tournante de 50 festivals/nuit en JSON-LD gratuit, 0 jeton IA ; Siam Songkran 2027-04-10 -> 2027-04-13 déjà ajouté). Branchés dans `.github/workflows/moissons.yml`, `.github/workflows/refresh.yml` (cron inclut désormais `calendrier`) et `scripts/mac/moissonner.sh`. Pour activer en plus Eventbrite (20 villes) et Shotgun (5 villes) en local sur le Mac : lancer `npm run planifier:mac` (avertissement `Library/CloudStorage` ajouté dans `planifier.sh`).
  - **Langue** : correctif `check:langue` sur `src/atlas/LieuxPage.tsx` (`t.atlasResultats`, `t.atlasReinitialiser`).

- **Tout le site dit « tu », sur `main`** (29 déc 2026, « Oui » de Mika) : le site
  disait « vous », Sonaa Studio et les posts « tu ». Les textes français (`src/langue/`, À propos, pages pré-rendues,
  cours de production, courriels) sont tous au « tu » ; l'anglais ne change pas. Les courriels des billets
  (`worker/src/`) changeront au prochain déploiement du worker, qui se fait à la main. La phrase d'accord de
  « Me prévenir » change, donc sa version aussi (`ACCORD`, `src/lib/prevenir.ts`).
- **Sonaa Studio, le logiciel de sonaa.ca, sur `main`** (29 déc 2026, demande de Mika : « une totale adéquation avec
  sonaa.ca.. pour tout ») : captures des 46 plugins et des fenêtres refaites sur la 1.2.1446 le 31 déc (`scripts/captures-studio.ts`,
  FR et EN), textes périmés corrigés (Bass, Sampler, Wave, Filter EQ...), Repeat devient Glitch (l'ancienne adresse y
  mène), batteries rangées à leur vraie largeur, images de partage refaites. Chaque page de style mène à ses clips dans
  l'app ; l'app, elle, naît aux couleurs du site et ouvre ses pages (menu Aide, À propos, clic droit d'un style).
  Une face refaite dans l'app se refait ici : textes, captures, partage.
- **La page défile par-dessus les cartes, sur `main`** (27 déc 2026, demande de Mika) : sur les cinq cartes
  (`creerCarte`), la molette fait défiler la page tant qu'on n'a pas cliqué sur la carte ; au téléphone, un doigt fait
  défiler tant qu'on n'a pas tapé dessus. Pincer, Ctrl ou Cmd avec la molette, et les boutons zooment toujours.
- **sonaa.ca/studio sans ancre, sur `main`** (26 déc 2026, demande de Mika, ADR-148) : la barre montre `/studio/` et non
  plus `/studio/#/studio`, pareil pour les guides, familles et fiches de plugins. Les anciens liens marchent.
- **Les bogues du Studio arrivent dans l'admin, sur `main`** (26 déc 2026, demande de Mika, ADR-147) : onglet
  « Bogues du Studio » (`#/admin/retours`), rempli par la fenêtre du menu Aide de Sonaa Studio. Table `studio_retours`
  et ses fonctions déjà dans la base (accord de Mika). Aucun courriel d'avis ; jamais essayé avec un vrai compte.
- **Infolettre de la sortie** : ENVOYÉE par Mika le 26 déc 2026 à 20 h 22, aux 101 membres, par Resend, en français puis en anglais.
  Désabonnements et retours : dans Resend, compte massivemedias.
- **Infolettre « Quoi de neuf »** (30 déc 2026, demande de Mika) : images et texte dans `public/infolettre/nouveautes/`, lus par le
  courriel. Ne pas les renommer ni les effacer. Le site ne montre rien de neuf ; c'est Mika qui envoie, depuis Resend.
- **Images de l'infolettre de Sonaa Studio** (26 déc 2026, demande de Mika) : `public/infolettre/studio/`, lues par le
  courriel de sortie. Ne pas les renommer ni les effacer après l'envoi. Le site ne montre rien de neuf ; rien n'est envoyé.
- **Référencement complet et 130 pages Sonaa Studio, sur `main`** (26 déc 2026, demande de Mika, ADR-146) :
  12 guides FR/EN (`src/studio/seo-guides.ts`, `src/langue/studio-seo.ts`), 7 pages familles et 46 fiches
  plugins par langue, FAQ et JSON-LD `SoftwareApplication` / `FAQPage` / `ItemList` / `Organization`,
  correctif `lang="en"` sur les pages anglaises, retrait de `Track ID` de l'accueil, maillage depuis les
  257 styles et les pages marques/machines, `llms.txt` et `robots.txt` refondus sur le modèle de `massivemedias.com`.
- **Téléchargement direct et compte à l'ouverture de Sonaa Studio, sur `main`** (26 déc 2026, choix de Mika, ADR-145 mis à jour) : prêt pour le
  2 janvier, invisible d'ici là. Sur le site, « Télécharger » lance le fichier immédiatement en un clic, Mac ou Windows selon le
  visiteur, sans mur de connexion. Le logiciel demande le compte SONAA une seule fois à sa première ouverture, par `/studio/connexion`. Le jour de la sortie,
  remplir `TELECHARGEMENT_STUDIO` (version, mac, windows) dans `src/lib/studio.ts`, rien d'autre.
- **« Mixtapes » s'appelle « Tracks », publié sur `main`** (26 déc 2026, nom choisi par Mika, ADR-144) : la
  section tient les morceaux et les mixtapes. On dépose en public ou en privé, avec sa pochette ou une pochette
  dessinée par l'assistant (douze dessins aux couleurs du Rétro, sans IA ni coût). Les vieilles adresses marchent.
  La page `#/studio/connexion` et la fonction `studio-connexion` relient Sonaa Studio à un compte du site.
- **L'atelier de design RETIRÉ du site** (27 déc 2026, demande de Mika, ADR-143) : plus de bouton « Design » en
  bas à gauche. Les réglages déjà appliqués restent dans les feuilles du site.

- **Un seul design, celui du ruban, publié sur `main`** (26 déc 2026, demande de Mika, ADR-142) : « j'ai trouvé
  mon design pour Sonaa ! [...] mets ce genre de design partout dans le site avec les mêmes couleurs, supprime
  l'autre thème ». Le thème sombre et les deux carrés du choix sont partis. Chaque page ouvre sur une grande
  affiche (`src/design/AfficheDePage.tsx`), et le ruban ferme chaque page au-dessus du pied.

- **Logo épaissi publié partout** (25 déc 2026 au soir, « je préfère 1 épaissi pour tout ! remplace
  partout » de Mika, ADR-137) : le logotype d'origine, traits plus gras. Site, icônes, écrans de
  lancement, images de partage, page du Studio, et le logiciel de son côté. Le tracé est
  `SonaaLogo.svg` ; tout le reste sort de `scripts/build-brand.sh`.

- **Démos pour les labels publiées sur `main`** (25 déc 2026, « Les deux » de Mika, ADR-134) :
  l'artiste dépose un morceau et choisit vingt secondes, les labels vérifiés les trouvent par style
  et reçoivent le contact de ceux qu'ils retiennent. Une demande de compte label attend la
  vérification de Mika dans `#/admin/labels`. Voir la section des démos.
- **Espaces à louer publiés sur `main`** (25 déc 2026, même accord, demandés par Mika le 28 nov) :
  44 lofts, entrepôts, galeries et centres d'art de 19 villes, loués pour une soirée comme Le Livart
  (`src/data/espaces-a-louer.ts`, montés par `LieuxPage.tsx`). Filtre à part, carré évidé sur la
  carte, section 03 de la liste avec adresse et genre. Le Livart et les Entrepôts Dominion quittent les salles ;
  l'ancien filtre des salles à louer s'appelle « Salles de spectacle ». Le relevé des cartes du lundi
  ne les double plus (`dejaEspace`). Sources et doutes : `docs/recherches/2026-11-28-espaces-a-louer.md`.

- **Sonaa Studio en première page et premier lien publié sur `main`** (26 déc 2026, demande de Mika,
  ADR-139) : premier du menu avec un sous-menu, ouverture de l'accueil, allégée le même jour (ADR-141). Sortie annoncée :
  bêta gratuite le 2 janvier 2027 sur Mac et Windows (Mika, 26 déc 2026 : « Sur windows Aussi le 2!! » ; la version
  Windows n'a pas encore tourné sur un vrai PC). Avis de Mika attendu.
  Au jour de la sortie, après le « publie » de Mika : remplir `TELECHARGEMENT_STUDIO` dans
  `src/lib/studio.ts`, rien d'autre. L'annonce du 25 déc 2026 (ADR-135) en fait maintenant partie.

- **Une affiche par plugin et la liste d'attente du Studio publiées sur `main`** (26 déc 2026, demandes de
  Mika, ADR-141) : l'accueil ne garde que l'essentiel du Studio (nom, sortie, une image, « En savoir plus »).
  Sur `/studio/`, 18 plugins (21 depuis le 31 déc) ont chacun leur affiche (figure, couleurs, nom en
  grand, vraie face), captures refaites en 1.1.833 avec les nouveaux Rétro du logiciel et la nouvelle Drum Box. « Me prévenir à la
  sortie » ouvre une petite fenêtre avec un champ courriel ; la liste est dans l'admin, « Liste du Studio »,
  avec le lien de désabonnement de chacun. Aucun envoi sans l'accord de Mika ; les membres du site n'ont pas
  accepté d'infolettre. Avis de Mika attendu.

- **Page de Sonaa Studio publiée sur `main`** (25 déc 2026, demande de Mika, ADR-136) : `/studio/` et
  `/en/studio/`, « Bêta gratuite le 2 janvier sur Mac et Windows », les 46 plugins en sept familles (les sept bandes
  du ruban en Rétro) puis à leur vraie taille, et leurs faces en grand par famille. L'accueil dit la même chose et y mène. Textes
  dans `src/langue/studio-page.ts`, liste dans `src/studio/plugins.ts`. Avis de Mika attendu.
- **Logo de Sonaa Studio posé** (26 déc 2026, choisi par Mika, ADR-140) : le logo Sonaa intact et
  « Studio » en Caprasimo dessous (`public/brand/sonaa-studio.svg`), en grand sur l'accueil et sur sa
  page (`TitreStudio`) ; l'icône du logiciel est un S moutarde sur bleu nuit.

- **Thème Rétro publié sur `main`** (25 déc 2026, demande de Mika, ADR-133) : un second thème aux
  couleurs, à la police (Google Sans) et aux boutons du thème Rétro de Sonaa Studio. Le sombre reste
  celui de départ, inchangé. Choix par deux cases près de FR et EN, en haut du menu sur téléphone.
  Tout est dans `src/design/retro.css` : un nouveau bouton s'ajoute à sa liste. Le même jour, fond
  refait en brun très foncé #211710, et partout les cinq couleurs de sa palette ou leurs mélanges
  (« ça doit être brun dark et les couleurs que je t'ai donné »).
  Le ruban de l'accueil est « vraiment bon » (Mika, 26 déc). Ses titres sont
  en Caprasimo, choisie par Mika le même jour. L'annonce et la page de Sonaa Studio continuent ce
  ruban ; plus jamais d'aplat jaune (« un truc jaune dégueulasse »). Avis de Mika attendu.

- **Menu du haut en simples mots, avec sous-menus publié sur `main`** (26 déc 2026, demande de Mika, ADR-138) :
  plus aucun bouton, dans les deux thèmes ; un sous-menu s'ouvre au survol et mène à une page déjà
  réglée (Ce week-end, Festivals, DJing). Contenu dans `src/atlas/sous-menus.ts`. Avis de Mika attendu.

- **Tutos des sons du dark disco, de l’indie dance et du minimal tech publiés sur `main`** (25 déc 2026, demande de Mika, ADR-132) :
  dans « Produire ce style », un seul bouton pour le cours et le tuto. Kick, batterie, basse, synthés, montés
  étape par étape, à écouter seuls, avec le reste ou tous ensemble, FR et EN. Un style de plus = un
  fichier dans `src/data/tutos/`, puis `scripts/sons/tutos.py`. Les autres styles restent à faire.
  Le dark disco a été refait le même jour : Mika a rejeté la première boucle, la nouvelle est réglée en
  mesurant ses références (Damon Jee, Curses) et il l'a choisie avant la mise en ligne. Le minimal tech
  a été refait de la même façon le 26 déc 2026 (mesuré sur Matador et Gaiser, boucle choisie par Mika).
  L'indie dance attend son choix entre deux boucles.
  Plus tard (Mika) : des modèles de sons à télécharger avec des clips.

- **Club Electric Avenue et salles découvertes en ligne** (13 déc 2026, un push sur `main` déploie
  seul par `deploy.yml`) : fiche `electric-avenue-montreal` (discothèque rétro, 1476 rue Crescent ;
  capacité 400 estimée). Choix de Mika : « Ajout direct, fiches légères ». `npm run moissonner:lieux`
  (`.github/workflows/lieux.yml`, chaque lundi et case Lieux du Refresh) balaie OpenStreetMap et
  Google Places autour des 20 villes et écrit `public/lieux-decouverts.json` ; la page Atlas les
  charge à la demande (`src/lib/lieux-decouverts.ts`), petits marqueurs pâles, badge « Repéré sur
  les cartes », lien Google Maps, sans styles ni capacité. Un lieu monté en fiche complète en sort.

- **Complétion des villes des labels publiée sur `main`** (11 déc 2026, `npm run publier`
  depuis une session cloud, feu vert de Mika) : 310 labels de plus ont leur ville ; la carte
  passe à 1 231 labels dans 236 villes de 47 pays, vérifiée en ligne (`4befaf9`). Voir la
  section des labels.
- **Billetterie fusionnée sur `main`** (PR #20, 8 déc 2026, feu vert de Mika) : en ligne
  portes fermées (`BILLETTERIE_ACTIVE` à `false`). Migration `20261207120000_billetterie.sql`
  collée par Mika dans l'éditeur SQL le 8 déc 2026 vers 4 h 55 UTC (donc absente de
  `supabase_migrations.schema_migrations`, ne pas la rejouer) ; la base de production
  correspond au banc (fonctions, colonnes, contraintes, index, déclencheur, tarif 250/35/300).
  Worker `sonaa-sets` redéployé depuis le M5 le 8 déc 2026 vers 5 h UTC (version `e0f1f7ad`,
  tâche planifiée `*/5 * * * *` active). Restent Stripe Connect et `STRIPE_WEBHOOK_BILLETS`.
- **Déploiement GitHub Pages en échec depuis le 9 déc 2026** : le test
  `src/atlas/RefreshAdmin.test.tsx` attendait encore 750 000 jetons alors que la PR #28 a
  ramené l'estimation à 490 000. Rien n'a été mis en ligne depuis `11091f5` (8 déc). Test
  corrigé le 11 déc 2026 (`3c8317f`) ; la publication de la complétion des villes, le même
  jour, remet en ligne tout ce qui attendait (dont le bouton Stripe existant de la PR #25 et
  les marqueurs de la PR #30).
- **Brancher un compte Stripe existant** (8 déc 2026, PR #25, fusionnée le 9 déc) : bouton « J'ai
  déjà un compte Stripe » (OAuth Connect) pour que VRSTL branche le compte de sa dernière
  soirée. Décision de Mika : un compte Stripe à part pour Sonaa, la plateforme qui touche la
  commission. Compte « Sonaa » (`acct_1UkVGR2KBudLbmS5`, bonjour@sonaa.ca) activé le 9 déc
  2026, Connect confirmé (encaissement direct par l'organisateur, pertes à Stripe, tableau
  Express), OAuth allumé, adresse de retour inscrite, `client_id` posé dans
  `worker/wrangler.toml`. Worker redéployé le 9 déc (version `ad21e4c0`). Webhook Connect
  « sonaa-billets » (`we_1UkvnF2KBudLbmS5CqyuEC7F`, 3 événements) créé. Le 11 déc 2026, Mika a
  posé `STRIPE_SECRET_KEY` (clé complète du compte Sonaa) et `STRIPE_WEBHOOK_BILLETS` en type
  Secret dans Cloudflare ; contrôlé : `paiement` vrai, webhook répond « signature refusee » sans
  signature. Profil organisateur VRSTL Records créé. Reste : VRSTL autorise son compte Stripe,
  puis vente test.
- **En ligne sur `main`** (`77e177e`, publié le 6 déc 2026 vers 7 h 40 UTC) : encarts
  publicitaires et page `/annoncer/` (PR #11 et #19). Worker `sonaa-sets` redéployé
  (version `54c75be4`). Migration Supabase des encarts pas encore appliquée.
- **Avant** (`9c58a88`, publié le 6 déc 2026 vers 6 h UTC par `npm run publier`
  depuis le MacBook Pro M5 de Mika) : bouton REFRESH avec case Calendrier, coût estimé et bouton
  Accepter, lien Instagram sur les fiches de lieux, retrait de Track ID (PR #17). Worker
  `sonaa-sets` redéployé par Mika le 6 déc 2026 (version `8d817ae4`).
- **Le Mac de publication est le M5** (« MacBookPro-de-Mika »), pas le M4. Depuis le 12 déc 2026
  le dépôt est dans Google Drive (`Work/Sonaa`) et les outils sont partagés (voir ENVIRONNEMENT DE DEV) :
  plus de Node ni de `node_modules` en `.nosync`, plus de préfixe de PATH.
  Wrangler y est connecté au compte Cloudflare massivemedias@gmail.com.

Plus ancien :

- **En ligne sur `main`** : la carte des labels par ville et la liste qui remplace la
  carte au zoom d'une ville (`81ab4f6`, 24 novembre 2026, vérifiée sur sonaa.ca).
- **Si Mika voit encore l'ancienne carte** : la page est en cache (dix minutes chez GitHub
  Pages). Recharger avec `?nocache=1`.
- **En attente depuis le 5 septembre 2026** : `claude/check-app-status-01H3QrBXLzaoFc4cruoVJ4mX`,
  389 commits du jeu SONAA DJ Tycoon, jamais fusionnés.
- **Relevé des branches du 25 déc 2026** : rien d'autre n'attend. Les branches `refresh/...` sont les
  propositions du bouton REFRESH, à accepter dans l'admin ; les autres sont déjà sur `main` ou dépassées.
- **Une session cloud peut publier** depuis `566f1af` : `check:mobile` ne bloque plus sur le
  calendrier quand le build n'a pas les variables Supabase. `check:pied` dépend du réseau
  et peut échouer sur un délai dépassé : le relancer avant de conclure à un vrai défaut.
- **Des robots poussent sur `main` chaque jour** : moissons de la nuit (6 h 17 UTC), news
  (0 h 17 et 12 h 17 UTC), news par marque (11 h 47 et 23 h 47 UTC), relevé des vues (4 h
  UTC). Toujours faire `git pull` avant de fusionner une branche.

---

## ATLAS DES STYLES (23 nov 2026, commit `198c263`)

Revue complète des 14 familles demandée par Mika : l'atlas passe de **219 à 257 styles**
et **2 644 morceaux YouTube vérifiés** (0 vidéo morte, 0 style sous 3 morceaux, minimum 5
morceaux par style).

- **38 styles ajoutés** dans `src/data/corpus.json` (écrit via `scripts/lib/corpus-store.ts`),
  avec leurs cours FR/EN (`src/data/cours.json`, `cours-en.json`, `cours-ids.json`,
  `motifs-cours.json`), textes anglais (`src/data/textes-en.json`) et motifs audio
  (`src/data/rythmes.json`, `src/atlas/rythme/instruments.ts`, `echantillons.ts`) :
  - les **6 trous Discogs** documentés dans `src/lib/correspondance-styles.ts` (`TROUS` est
    maintenant vide) : `Synthwave`, `Eurodance`, `Vaporwave`, `Italodance`, `Hands Up`,
    `Eurobeat` ;
  - **32 autres styles** : `Italo Body Music`, `Organic House`, `Afro Tech`, `Big Room House`,
    `Ballroom`, `Guaracha`, `Hardgroove`, `Free Tekno`, `Neo-Rave`, `Slow House`, `Neo-Trance`,
    `Witch House`, `Minimalisme`, `Digital Dancehall`, `Autonomic`, `Sambass`, `Glitch Hop`,
    `Tearout`, `Colour Bass`, `Wave`, `Drift Phonk`, `Kuduro`, `Moombahton`, `Baile Funk`,
    `Darksynth`, `Hyperpop`, `Rawstyle`, `Industrial Hardcore`, `Singeli`, `Hauntology`,
    `Dreampunk`, `Digital Cumbia`.
- **Réparations sur les 219 fiches existantes** : `psycore`, `hitech`, `twilightpsy` et
  `psytech` montés à 6 morceaux chacun (les 16 kicks/basses mesurés d'ADR-124 restent
  intacts), 4 vidéos YouTube mortes remplacées, et labels historiques/actuels complétés
  sur 32 fiches.
- **Comptes dynamiques** : `scripts/prerender.ts` et `src/atlas/AProposPage.tsx` calculent
  le nombre de styles depuis `STRUCTURES` ; `src/langue/langue.ts` affiche 257.

---

## LABELS ÉLECTRONIQUES ET CARTE DES MAISONS MÈRES (25 nov 2026)

- **2 459 labels 100 % musique électronique** publiés sur `sonaa.ca/labels/` (`src/data/labels.json`,
  `src/data/labels-index.json`, `scripts/moissonner-labels.ts`), dont :
  - **128 labels québécois** (`q: 1`, dont **VRSTL Records**, **SOAME Records**, **Lazy Days Recordings**, **AlpaKa MuziK**, **Tech Safari Records**, **SPF Infini**, **Voyage Funktastique**, **Kohlenstoff Records**, **Moderna Records**, **Slugz Music**, **OCTOV**, **Detuned Transmissions**, **Epsilonlab**, **Complot**, **Default Recordings**, **idioms**, **wave logs**, **Gravecult Records**, **Monkey Dub Recording**, **Quantum Digits Recordings**, **Alterflow** à Québec et **Tour de Bras** à Rimouski) ;
  - **64 labels espagnols** (dont **PoleGroup**, **Semantica Records**, **Mindshake Records**, **Seven Villas**, **Lapsus Records**, **Fayer**, **Analog Solutions**, **Playground Records**, **Disboot**, **Foehn Records**, **Hivern Discs**, **Suara**, **Stereo Productions**, **elrow Music**, **Sincopat**, **Factor City**, **Rotten City**, **Subsist Records**, **Blackworks**) ;
  - **61 labels mexicains** (dont **Undergroove Music** à Mexico avec logo et discographie Discogs, **Akbal Music**, **Illegal Alien Records**, **Future Techno Records**, **ANAOH**, **Uxmal Records**, **Pleiadian Records**, **BioMechanix Records**, **Tenampa Recordings**, **Umor Rex**, **Nopal Beat**, **Duro**, **NAAFI**, **Zamna Records**, etc.) ;
  - **Amérique latine renforcée** : **28 au Brésil**, **15 en Argentine**, **7 en Colombie**, **5 au Chili** ;
  - **+841 labels Beatport internationaux** ajoutés les 24 et 25 nov 2026 (Beatport direct étant derrière Cloudflare 403, le scan complet s'appuie sur le catalogue Beatport public LabelTide + Discogs API).
- **Sorties vérifiées à la main** (28 nov 2026, publiées) :
  `src/data/labels-sorties-verifiees.json`, que la moisson Discogs ne touche pas, fondu par
  `avecSortiesVerifiees` (`src/lib/labels.ts`) devant les sorties Discogs. 11 labels, 44 sorties
  relevées sur Bandcamp (AlpaKa MuziK, Lazy Days, SOAME, Moderna, Jump Source, Voyage Funktastique,
  La Crème, Chiwawa, OCTOV, Ritmo Fatale, Atomnation). Complété le 28 nov 2026 (sur
  `main` depuis le 25 déc) : 18 labels, 74 sorties. Liens corrigés : Ärder
  (`arder.bandcamp.com`), Kohlenstoff (`berline.bandcamp.com`), Tech Safari
  (`beatspace-techsafari.bandcamp.com`, vitrine officielle tenue par Beatspace), Muses of Eden
  (`musesofeden1.bandcamp.com`, réédite Jean-Pierre Labrèche). SPF Infini n'a pas de Bandcamp
  (série de TDJ sur Collection Disques Durs) : `site` vidé, sorties relevées sur Bleep. Malka Tuti
  et Lumière Noire avaient un bon lien, leurs sorties 2026 sont ajoutées.
- **Correction de `NAFF`** (`naff`) : maison mère replacée de Toronto à Montréal, Québec.
- **222 labels généralistes / majors** masqués par le drapeau réversible `horsElectronique: true`
  (aucune suppression).
- **Carte des maisons mères par ville** (`src/atlas/CarteLabels.tsx`, `src/atlas/label.css`),
  décrite ci-dessous.

### Carte par ville et liste d'une ville (23 et 24 nov 2026)

Les règles de Mika : « les adresses exactes on s'en fout, l'important ce sont les villes et
pays » (23 nov) ; « dès que nous zoomons pour arriver à cette vue, au lieu de cette vue je
veux juste une liste » (24 nov, devant le nuage de points de Montréal). **La carte ne
dessine jamais un point par label, et ne montre jamais les rues.**

- Un point par ville, posé au point médian de ses labels, dont la taille suit le nombre de
  labels ; à l'échelle du monde, les villes proches se regroupent.
- **Zoomer jusqu'à une ville (zoom 7,5, le maximum) ou la toucher remplace la carte par la
  liste de ses labels**, en colonnes, du plus connu au moins connu, avec logo, année et
  morceaux dans l'atlas. « Retour à la carte » la ramène sur la région de la ville.
- À côté de la carte (dessous sur téléphone), un index classe les villes par nombre de
  labels ; « Montréal & Québec » ouvre directement la liste de Montréal ; le lien « Voir la
  maison mère sur la carte » d'une fiche ouvre la liste de sa ville et y marque le label.
- Regroupement dans `src/lib/villes-des-labels.ts` (avec ses tests). Les noms moissonnés
  sont unifiés (Toronto, Ontario devient Toronto ; Brooklyn devient New York ;
  Francfort-sur-le-Main devient Francfort) ; une région prise pour une ville (coordonnées
  rondes, comme l'Ohio) est rangée sous son pays. **Une ville à moins de 12 km d'une
  ville qui a plus de labels rejoint sa liste** (Neuilly-sur-Seine dans Paris) ; la fiche
  du label garde sa commune.
- **Les coordonnées des labels moissonnés avant le 24 novembre ne sont pas des adresses** :
  elles ont été posées en nuage autour du centre-ville, ou autour de la capitale quand la
  ville manque. Elles ne servent qu'à retrouver la ville et ne s'affichent jamais telles
  quelles. Celles des villes complétées sont le centre de la ville chez Wikidata.
- **1 231 labels dans 236 villes de 47 pays** (Londres 175, Montréal 120, Berlin 84, New
  York 69, Paris 48), le 11 décembre. Les 404 labels sans ville connue mais avec des
  coordonnées sont rangés sous leur pays dans l'index (« Ville non renseignée »), sans
  point sur la carte. **882 labels, presque tous moissonnés après le 25 novembre, n'ont
  ni ville ni coordonnées** : ils sont sur la page des labels mais absents de la carte et
  de son index.

### Complétion des villes (24 nov et 11 déc 2026, `npm run completer:villes-labels`)

Mika : « complète les villes des 671 labels ». `scripts/completer-villes-labels.ts`,
relancé le 11 décembre sur les données de `main` (2 517 labels), a trouvé la ville de
**310 labels sur 1 595 sans ville** (223 par l'adresse de contact Discogs, 61 par la zone
MusicBrainz, 18 par une phrase de présentation, 8 par le siège Wikidata). Publié le 11
décembre.

- **Ordre des sources** : siège ou lieu de fondation chez Wikidata (P159, P740), adresse
  de contact Discogs (la première adresse d'une fiche), zone MusicBrainz, puis une
  tournure de présentation (« based in Leeds », « basé à Lyon »), jamais un nom cité au
  passage.
- **Une ville n'est retenue que si** c'est une localité GeoNames (cities5000) de plus de
  5 000 habitants dans le pays du label ; un quartier compte pour sa ville (« Hollywood »
  est Los Angeles) ; nom français et anglais et coordonnées viennent de Wikidata (CC0).
  `villeSource` dit d'où vient chaque ville ; la moisson la conserve.
- **Pièges réglés, avec leurs tests** (`scripts/lib/villes-labels.test.ts`) : « York »
  dans « New York », « Springfield, Ohio », « Quebec » qui est la province, un mois
  (« March »), un immeuble (« Sakura Bld. »), un État (« Oregon »), un pays
  (« Greece »), un homonyme lointain (London, Kentucky), un ancien nom (« Northampton »
  pour Allentown), un élément Wikidata parasite (« lsjbot Duisburg »). Ajoutés le 11
  décembre : le nom du label lu comme un lieu (« Orange Mountain Music »), l'État écrit
  seul sur la ligne suivante (« Union City / NJ »), la ville après une rue anglaise
  (« Kingston Road New Malden »), la calle abrégée (« C/Cardona »), la province entre
  parenthèses (« Manresa (Barcelona) »), et le test « même nom » de Wikidata, toujours
  faux depuis le 24 novembre, qui donnait « unité urbaine de Stockholm » ou « cité de
  Wakefield ». Un quartier remonte à la grande ville à moins de 12 km (New Malden est
  Londres).
- **Les 1 285 restants n'ont aucune source sûre** : pas d'adresse Discogs, ou une adresse
  sans ville reconnue, ou un nom ambigu. Les relancer ne trouvera rien de plus sans
  nouvelle source ; le cache est dans `.villes-labels-cache/` (ignoré par git), et une
  relance sur cache prend deux minutes.
- **Les sources sont lentes** : Discogs sans jeton (25 requêtes par minute), MusicBrainz
  (une par seconde), et le SPARQL de Wikidata bridé à une requête par minute le 24
  novembre ; une passe complète a pris environ une heure.

---

## ATLAS CLUBS, SALLES ET FESTIVALS (26 nov 2026)

- **19 déc 2026, SEO** : une page par festival (`/festivals/<id>/`, données `Festival` quand la
  prochaine édition est datée), une page par club ou salle (`/clubs/<ville>/<id>/`, `NightClub` ou
  `MusicVenue`), et l'index `/festivals/` avec les éditions annoncées, en français et en anglais.
  Environ 2 400 pages de plus. Motif : Semrush (base Canada) donne « igloofest » 22 200 recherches
  par mois, « piknic electronik » 9 900, « berghain » 5 400, contre 90 pour « techno montreal ».
  Titres de labels raccourcis, descriptions uniques, Instagram dans `sameAs`, IndexNow plafonné à
  10 000 adresses (limite du protocole).

- 13 déc 2026 : pourquoi Club Electric Avenue manquait. L'atlas est fait à la main et la seule
  découverte de lieux était dix propositions Claude cadrées sur l'électro underground. Ajout d'un
  balayage des cartes (OSM toujours, Google Places avec clé), au plus 30 propositions par ville (puis 150),
  sans revenir sur ce que Mika a écarté. Tourne aussi au cron, 0 jeton. Le même jour : clé Google
  « Sonaa refresh lieux » (projet Google Cloud Massive, restreinte à Places API New) posée en secret
  `GOOGLE_PLACES_API_KEY` ; quatre recherches Google par ville, champs Pro seulement (palier
  gratuit), plafond levé à 150 propositions par ville.

- **28 nov 2026 (publié sur `main` par `npm run publier`)** : **760 festivals
  actifs** après 14 ajouts vérifiés (Rainbow Spirit ex Rainbow Serpent, Field Maneuvers, Meakusma,
  Toffler Festival, SW4, L'Ososphère, Memòri, Why Not Now?, Starlight Gizeh, Tomorrowland Thailand,
  Lost Paradise, Lost In Dreams Vancouver, Shifted, AURA Sofia) et **champ `prochaineEdition`**
  (début, fin, source) rempli pour 65 festivals ; l'affichage le montre jusqu'au lendemain de la fin,
  puis retombe sur `mois`. Les capacités de Meakusma, Toffler, Ososphère, Why Not Now?, Starlight,
  Lost Paradise, Lost In Dreams, Shifted et AURA sont des estimations (non publiées).
- **746 festivals électroniques actifs** dans 85 pays (dont **65 au Canada** et **43 en Espagne**,
  après ajout le 26 nov de 45 nouveaux festivals actifs et 9 nouveaux pays actifs : Islande,
  Ukraine, Luxembourg, Ouzbékistan, La Réunion, Jordanie, Israël, Île Maurice, République
  dominicaine, plus Norvège, Finlande, France, Allemagne, Italie, Royaume-Uni, Grèce, Slovénie,
  Slovaquie, Bulgarie, Hongrie, Chypre, Turquie, Malte, Inde, Chine, Australie, Nouvelle-Zélande,
  Maroc, Égypte, Tunisie, Afrique du Sud, États-Unis, Mexique, Colombie, Chili, Pérou et Suède) dans
  `src/data/lieux-et-festivals.ts` ; **67 festivals disparus** (dont Eclipse Festival) masqués de
  l'affichage et de la carte via le drapeau réversible `inactif: true`.
- **Séparation clubs / salles** : les clubs et bars musicaux (`estSalle` absent) sont mis en
  avant ; les salles à louer / salles de spectacle généralistes (`estSalle: true`) sont
  séparées et affichées avec leurs prochains événements.
- **Identité visuelle** : palette inspirée de `breakbeat.co.uk`, police **Google Sans Flex**,
  et esthétique affiche de club (ADR-125, aucun crochet sur bord gauche, aucune pilule IA).
- **11 déc 2026, couleurs de la carte** : clubs jaune, festivals orange, salles fuchsia en mode Tout ; en mode « Salles à louer », le marqueur prend
  la couleur de sa capacité (jaune moins de 500, orange 500 à 1 999, fuchsia 2 000 et plus,
  gris si non publiée) avec une légende au-dessus de la carte.

---

## CALENDRIER DES SOIRÉES ET MOISSONS AUTOMATIQUES (23 nov 2026)

### Ce qui tourne automatiquement aujourd'hui
- **Resident Advisor** : lu en direct par le Worker Cloudflare `sonaa-sets.massivemedias.workers.dev`.
- **Ticketmaster (20 villes)**, **Lepointdevente (Grand Montréal)** et **Salles de Montréal (`scripts/ingerer-salles-mtl.ts`)** : chaque nuit à 1 h 17 via `.github/workflows/moissons.yml`. L'adaptateur `salles-mtl` lit directement les flux JSON publics (HTTP 200 sans CAPTCHA) de **Newspeak**, **New City Gas** (WordPress REST `ncgevent`), **Ausgang Plaza**, **Bar Le Ritz PDB**, **Théâtre Fairmount** et **Le Ministère** (pages HTML et JSON-LD, tout sauf les podcasts, depuis le 15 déc 2026), filtre les soirées électroniques pour les salles généralistes, et verse en idempotent dans Supabase `soirees_manuelles` (`source = 'salles-mtl'`).
- **Eventbrite**, **Shotgun (5 villes françaises)** et **Salles de Montréal (relais du matin)** : chaque matin à 6 h 43 sur le Mac de Mika via `scripts/mac/planifier.sh` (`launchd`, ADR-119) car Eventbrite et Shotgun bloquent les IP GitHub Actions.
- **Facebook** : passe manuelle guidée dans `docs/ANTIGRAVITY.md` (aucune API publique).
- **Bouton « Passées »** (28 nov 2026) : bascule dans la barre du calendrier, affiche les soirées des 60 derniers jours (RA et saisies), de la plus récente à la plus ancienne, sans toucher la liste à venir. Le menu « Quand » propose aussi les 60 jours passés, sous les jours à venir.

### Angles morts restants sur les 33 salles/clubs électro de Montréal
Audit réalisé suite à l'oubli de la soirée techno **GUAIYARU + CHINAMITO & DEIKER MORA** du
samedi 28 novembre 2026 au **Blue Room** (3956 boul. Saint-Laurent, 3e étage), publiée sur
Instagram `@theblueroommtl` avant Resident Advisor (`ra.co/clubs/290582`) :

1. **Tixr (`tixr.com/groups/...`)** : bloqué par un défi anti-bot Cloudflare (`HTTP 403`), donc non contourné. **New City Gas** est déjà couvert autrement via son API WordPress REST ; `Stereo`, `StereoBar`, `SAT`, `La Voûte`, `Soubois` et `Yoko Luna` restent suivis via Resident Advisor et Lepointdevente lorsqu'ils y publient.
2. **Instagram-first** : 8 lieux underground publient leurs flyers d'abord ou uniquement sur
   Instagram (`@theblueroommtl`, `@systeme.mtl`, `@sanssoleilbar`, `@cabaretberlinmtl`,
   `@vinodiscobar`, `@nwhr.mtl`, `@esc.mtl`, `@lesalondaome`).

Prochaine étape optionnelle : stocker les comptes `@instagram` officiels sur chaque lieu de
`lieux-et-festivals.ts` pour afficher un lien direct vers leur calendrier Instagram sur
chaque fiche club/salle.

---

## BOUTON REFRESH DE L'ADMIN (28 nov 2026, publié, case Calendrier et bouton Accepter publiés le 6 déc 2026)

- Passe automatique tous les deux jours à 9 h 23 UTC (4 h 23 à Montréal l'hiver), en plus du bouton.
- Onglet **Refresh** de `#/admin` (`src/atlas/RefreshAdmin.tsx`, `src/lib/refresh.ts`) : cases
  labels, artistes, calendrier, festivals, lieux, styles. REFRESH affiche d'abord le coût estimé
  (jetons et dollars, table `COUT` de `src/lib/refresh.ts`, seuls festivals, lieux et styles
  coûtent) et rien ne part avant Accepter. Calendrier relance Ticketmaster, Lepointdevente et
  les salles de Montréal, versés en base sans PR.
- Le bouton appelle `api/refresh` du Worker `sonaa-sets` (réservé aux modérateurs), qui lance
  `.github/workflows/refresh.yml` avec le secret Worker `GITHUB_REFRESH_TOKEN` et rend les cinq
  dernières passes et les PR `refresh/*` ouvertes.
- La tâche relance les moissons labels, sorties et artistes, puis `scripts/refresh-ia.ts`
  (Claude avec recherche web) : prochaine édition de 30 festivals posée dans
  `lieux-et-festivals.ts` (source vérifiée joignable), festivals, lieux et styles absents
  seulement proposés dans `docs/refresh/AAAA-MM-JJ.md` et `.json`. Tout arrive dans une PR, jamais sur `main`.
- Onglet **Nouveautés** (`src/atlas/NouveautesAdmin.tsx`, route Worker `api/refresh/propositions`) :
  Mika garde ou écarte chaque proposition, le choix est écrit dans le `.json` de la PR. Une
  proposition `garde: true` est à monter en fiche complète par la session suivante.
- Posé par Mika : secret Worker `GITHUB_REFRESH_TOKEN`, secret de dépôt `ANTHROPIC_API_KEY`,
  réglage « Allow GitHub Actions to create pull requests » (la PR #12 a été ouverte par un refresh).
- Coût réduit le 9 déc 2026 (branche `claude/project-thread-lvqw26`, PR ouverte) : ~4,30 $ (Opus,
  ~750 000 jetons) à ~0,30 $ estimé, plafond 0,50 $. Dates de festival lues d'abord dans le JSON-LD
  du site (`scripts/lib/dates-festival.ts`, gratuit), Claude Haiku 5.5 sur au plus 10 restants, un
  festival cherché en vain n'est pas recherché avant 21 jours. La passe automatique (cron) ne
  dépense aucun jeton (budget 0).

---

## INSTAGRAM DES LIEUX ET COMPTE @sonaa.ca (publié le 6 déc 2026)

- Beaucoup de soirées ne sont annoncées que sur Instagram. Compte dédié **@sonaa.ca** (nom
  SONAA, courriel `bonjour@sonaa.ca`), pas le compte perso de Mika, pour suivre les clubs,
  salles et festivals des 20 villes.
- **État au 6 déc 2026, 2 h (Montréal)** : compte créé puis suspendu aussitôt par Instagram ;
  Mika a fait appel (réponse annoncée en une heure, par courriel). Ne pas créer de second compte.
  Une fois rétabli : photo, bio avec sonaa.ca, quelques publications, puis suivre lentement.
- **Courriel `bonjour@sonaa.ca`** : redirection WHC (espace client, fiche du domaine sonaa.ca,
  « Redirection de courriel », 1 sur 3) vers le Gmail de Mika, vérifiée et testée le 6 déc 2026.
  Le MX de sonaa.ca (DNS chez Cloudflare) pointe vers `emailfwd.sonaa.ca`, serveur de
  redirection de WHC. WHC affiche « Serveurs de noms incorrects » avec un bouton Corriger :
  **ne jamais cliquer Corriger**, ça sortirait le DNS de Cloudflare et casserait le site et le
  Worker. Toute modification WHC demande un code envoyé au Gmail de Mika.
- `npm run moissonner:instagram` lit le site officiel de chaque lieu des 20 villes et écrit
  `src/data/instagram-lieux.json` (id du lieu vers identifiant) et `docs/instagram-a-suivre.md`
  (liste à suivre, Montréal d'abord, une cinquantaine de comptes par jour). Les sites des lieux
  sont injoignables depuis le cloud : la première passe tourne sur le Mac, les suivantes dans
  `refresh.yml` avec la case lieux.
- Fiches de l'atlas : lien Instagram à côté du site officiel (`src/lib/instagram-lieux.ts`) ; le
  lien du site s'appelle « Instagram » quand le site officiel est déjà la page Instagram.
- Première moisson faite sur le M5 le 6 déc 2026 : 340 comptes trouvés sur les sites, 370 au
  total dans la liste avec les lieux dont le site est déjà Instagram (Montréal 35 sur 58).
- Plus tard : une passe Chrome qui lit le fil de @sonaa.ca pour en tirer les soirées.

---

## ENCARTS PUBLICITAIRES VENDUS EN DIRECT (30 nov 2026, publié le 6 déc 2026 sur `main`)

- Choix de Mika le 30 nov : vendre des encarts au mois à des magasins audio (Moog Audio,
  Steve's, Long & McQuade), pas AdSense. Trafic mesuré : environ 1 000 vues par semaine.
  Décision dans `docs/adr/ADR-128-encarts-vendus-en-direct.md`.
- Quatre emplacements (`src/atlas/Encart.tsx`) : accueil, cours « Produire ce style »,
  pages de marques, calendrier d'une ville. Ciblage par la page, sans cookie (Loi 25).
- Ajouter un annonceur : une entrée dans `ENCARTS` (`src/lib/encarts.ts`) et son image
  1200 × 400 dans `public/encarts/`. Vide, chaque emplacement se propose « à louer ».
- Page `/annoncer/` (`src/atlas/AnnoncerPage.tsx`) : chiffres sur 30 jours, emplacements,
  format, formulaire vers la table `demandes_annonce`. Pas de lien dans le pied (`check:pied`
  y limite les liens à sept) : on y arrive par les encarts libres.
- Compteurs : `api/mesure` du Worker appelle `mesurer_encarts` ; onglet Annonces de l'admin.
- Worker redéployé le 6 déc 2026 (version `54c75be4`). Reste à appliquer
  `supabase/migrations/20261130120000_encarts.sql` : absente de la base au 6 déc, le CLI
  Supabase n'est pas installé sur le M5. Sans elle, la page se tait sur les chiffres et le
  formulaire échoue.

---

## BILLETTERIE (8 déc 2026, fusionnée sur `main` par la PR #20, portes fermées)

- Étude et plan dans le doc Claude « Billets Sonaa : étude et proposition »
  (https://claude.ai/artifact/1KEwKu2UimUi3kNiDyoPGX). Décisions dans
  `docs/adr/ADR-129-billetterie.md`.
- Stripe Connect en charges directes : l'organisateur reste le vendeur, Sonaa prélève
  `application_fee_amount`. Commission en base (`tarif_billetterie`) : 2,5 % + 0,35 $ par
  billet payant, plafond 3 $, zéro sur les gratuits, incluse dans le prix affiché.
- Migration `supabase/migrations/20261207120000_billetterie.sql` (testée sur un Postgres
  local), passerelle `worker/src/billetterie.ts` (routes `api/billetterie/*`), pages
  `src/billetterie/` (`#/billets/<id>`, `#/billet/<code>`, `#/organisateur`,
  `#/porte/<id>/<cle>`), code QR maison `src/lib/qr.ts`.
- `BILLETTERIE_ACTIVE` (`src/config.ts`) à `false` : seul le bouton des fiches de soirée est
  caché, les pages répondent pour les essais.
- Deuxième passe, même jour : le niveau de Ticket Tailor (paliers, codes promo, prix libre,
  capacité, liste d'attente, invités, transfert, agenda, remboursements par l'API Stripe,
  annulation de soirée, message aux participants, rapport, rappel la veille, vente à la
  porte, achat intégré au site de l'organisateur). Porte à trois onglets (Scanner, Liste,
  Vendre), lecteur QR maison pour l'iPhone (`src/lib/qr-lecture.ts`), page
  `#/billets/retrouver`. Captures dans `/mnt/project-files/billetterie/`.
- Contrôle de bout en bout, même jour : vraie base Postgres 16, vrai Worker, Stripe et
  courriels simulés, quatre téléphones de portiers dans Chromium. 80 contrôles par l'API,
  27 aux portes, 8 scans caméra, 8 à l'achat, tous verts après corrections : la base
  tranche chaque scan quand le réseau répond (deux portes laissaient passer la même
  capture d'écran dans les 15 s), une annulation hors réseau n'efface plus l'entrée d'une
  autre porte, le lecteur QR lit aussi un écran tamisé dans le noir, un code promo épuisé
  ne se dit plus « invalide » et se relit sous verrou. Le banc est dans
  `/mnt/project-files/billetterie/banc/`.
- Troisième passe, 8 déc : le reste de Ticket Tailor. Liens de suivi par promoteur,
  questions à l'achat, nom par billet, conditions de l'organisateur, infolettre, extras
  remis à la porte, dons sans commission, frais ajoutés pour l'acheteur au choix,
  carte à la porte sur le téléphone de l'acheteur (`#/billets/p/<commande>`), commande
  ajoutée à la main, note interne, places retenues, mise en vente programmée, autres
  dates (séries), report avec courriel, paniers abandonnés et relance, avis d'ouverture.
  Tâche planifiée à cinq minutes. Banc : 89 contrôles par l'API (`nouveautes.mjs`) et
  15 dans le navigateur (`tailor-nav.cjs`), verts, anciennes suites toujours vertes.
- À faire par Mika avant d'ouvrir : activer Stripe Connect, appliquer la migration,
  redéployer le Worker (il porte maintenant une tâche planifiée, `crons` dans
  `wrangler.toml`), poser `STRIPE_WEBHOOK_BILLETS` (point de terminaison Connect sur
  `https://sonaa-sets.massivemedias.workers.dev/api/billetterie/webhook`, événements
  `checkout.session.completed`, `checkout.session.async_payment_succeeded` et
  `charge.refunded`), première vente réelle, conditions écrites.

---

## EMPLOIS : RETIRÉS LE 26 DÉC 2026

- Demande de Mika : « enlève tout de Emploi ». Menu, pages, profil, administration, plan du site et
  moisson des offres sont partis (ADR-139). Le code est dans l'historique git.
- Les tables et ce qui y a été déposé (offres, CV) restent dans Supabase, à effacer seulement s'il le
  demande. Le Worker garde l'ancienne permission de lancer la moisson jusqu'à son prochain
  redéploiement ; elle ne mène plus à rien.

## RAPPELS DE PUBLICATION ET GARDE-FOUS

- **Publier uniquement via `npm run publier`** (21 contrôles bloquants : `tsc`, `validate:data`,
  `css`, `crochets`, `constantes`, `exports`, `tirets`, `plafond`, `matcher`, `labels`,
  `writes`, `nature`, `superposition`, `genres RA`, `accents`, `langue`, `vitest`, `build` +
  `prerender`, `secrets`, `pied`, `mobile`).
- **ADR-050** : aucun morceau de Maudite Machine dans `src/data/corpus.json` (son label
  `VRSTL Records` est dans l'annuaire `labels.json` uniquement).
- **ADR-124** : les 16 genres de la famille `psy` ont des kicks/basses WAV mesurés dans
  `public/sons/` et vérifiés par `src/atlas/rythme/echantillons.test.ts`.
- **Zéro tiret cadratin (`U+2014`) ni demi-cadratin (`U+2013`)** partout dans le dépôt.

---

## DÉMOS POUR LES LABELS, FAÇON LABELRADAR (25 nov et 12 déc 2026, publiées le 25 déc 2026)

Mika : « que les gens puissent poster leurs tracks et qu'elles soient disponibles pour
que les labels aillent la chercher selon le style ».

- **Appliquée sur Supabase le 12 déc 2026** : `supabase/migrations/20261125120000_demos_pour_les_labels.sql`
  (tables `labels_comptes`, `demos`, `demo_envois`, `demo_decisions`, fonctions
  `radar_demos`, `decider_demo`, `suivi_de_mes_demos`, `labels_ouverts`, `admin_labels_comptes`,
  `admin_demos`). Essai dans une transaction annulée : 19 contrôles de sécurité sur 19.
  Vérifié après application : sécurité active sur les 4 tables, seule `labels_ouverts`
  est lisible sans connexion.
- Règles : une démo n'est jamais publique ; seuls les labels vérifiés par Mika l'écoutent ;
  extrait de 20 s choisi par l'artiste ; contact de l'artiste rendu seulement quand le label
  la retient ; 10 démos par compte, 5 par semaine, 20 envois privés par mois.
- **Interface écrite le 12 déc 2026** (ADR-134) : trois onglets sous la page des labels,
  `#/labels/demos` (déposer, page pré-rendue `/labels/demos/`), `#/labels/demos/miennes`
  (suivi) et `#/labels/radar` (radar du label vérifié, demande de compte). Deux liens sous
  le chapeau de l'annuaire, et « Ce label écoute ses démos sur SONAA » sur la fiche d'un
  label vérifié. Onglets admin `#/admin/labels` (vérifier ou refuser) et `#/admin/demos`.
- Le radar filtre par famille de styles, BPM, tonalité Camelot, état et envois privés.
  L'extrait de 20 s se place sur l'onde ; retenir débloque le morceau entier et le contact.
- Essayées le 25 déc 2026 en deux moitiés. Les règles sur la vraie base, avec quatre comptes
  d'essai dans une transaction annulée : demande de label, vérification, radar, retenir, contact,
  plafonds, refus d'un étranger ; rien n'y est resté. Le parcours entier dans Chromium, sombre et
  Rétro, ordinateur et téléphone, avec une base simulée. Jamais encore un vrai compte de bout en bout.
- Reste : courriel à l'artiste quand un label le retient (il faut une route de la
  passerelle qui n'écrive pas qu'à Mika).

---

## ARBITRAGES EN ATTENTE

- Démos : sans perte jusqu'à 200 Mo, ou MP3 seulement comme LabelRadar.
- Démos : l'artiste voit-il les labels qui ont passé sa démo, ou seulement ceux qui l'ont
  écoutée ou retenue.
- Billetterie : lancement fondateurs à 0 % jusqu'au 31 mars 2027 ou non (le taux de
  2,5 % + 0,35 $ est posé en base, modifiable sans code).
- Dépôt Sonaa sur le M5 : le sortir d'iCloud vers `~/Dev/Sonaa` (publication rapide, plus de
  fichiers abîmés), ou le laisser dans iCloud (synchronisé entre Mac, mais lent).
- Les 404 labels sans ville connue : les garder seulement dans l'index (état actuel), ou
  les poser au centre de leur pays avec un point d'une autre forme.
- Les 882 labels sans ville ni coordonnées : les ranger sous leur pays dans l'index de la
  carte, ou les laisser hors de la carte (état actuel).
- Coordonnées inventées des labels moissonnés avant le 24 novembre : les laisser (la carte
  ne s'en sert que pour trouver la ville), ou les remplacer par le centre de la ville.
- Nouveaux labels : lancer `npm run completer:villes-labels` à chaque moisson de nuit, ou
  seulement à la main.
- Tarif des encarts : publier une grille sur `/annoncer/`, ou garder « sur demande ».

---

## JOURNAL DES MISSIONS

- 2 janv 2027, Claude Code : la bêta du Studio finit le 2 février 2027 au lieu du 29 janvier (Mika : « ben plutôt 2 février ») :
  base, pages, données structurées, `llms.txt` et courriel de sortie ; la 1.2.1522 déjà publiée suit la base (ADR-150).
- 31 déc 2026, Claude Code : les contrôles du site construit (`pied`, `mobile`, `seo langue`) prennent un port libre au lieu
  d'un numéro fixe : deux publications lancées en même temps sur le Mac ne se bloquent plus.
- 31 déc 2026, Claude Code : les deux films de « Ta première track » refaits une troisième fois avec la musique choisie par
  Mika, sombre et hypnotique, ses cinq clips dans la banque de l'app (1.2.1491), images et textes de la page suivis (ADR-158).
- 31 déc 2026, Claude Code : commande à 0 $ liée au compte, jours de bêta restants et décompte avant l'ouverture (ADR-164).
- 31 déc 2026, Claude Code : 796 labels presque vides cachés aux moteurs, phrase automatique retirée de 826 fiches (ADR-161, lot 2).
- 31 déc 2026, Claude Code : les deux films de « Ta première track » refaits avec une vraie track indie dance, réglée sur
  les mesures de six tracks du style, et le mastering montré à l'écran ; dix gestes au lieu de neuf, images neuves (ADR-158).
- 31 déc 2026, Claude Code : le guide d'Arp refait en quinze affiches, comme les plugins sur `/studio/`, chacune son
  ruban (`src/studio/rtfm/Dessins.tsx`) ; la page serrée en lettres cursives est retirée, sa police aussi (ADR-155).
- 31 déc 2026, Claude Code : le serveur Discord « Sonaa Studio » créé, son lien sur la page Aide et au bas de `/studio/`
  (`DISCORD_STUDIO` dans `src/lib/studio.ts`), en français et en anglais.
- 31 déc 2026, Claude Code : « Ton premier morceau » devient « Ta première track » (page, menus, adresse, film) ; messages
  du site et avis par courriel installés dans la base et essayés de bout en bout.
- 31 déc 2026, Claude Code : le guide d'Arp porte le vrai logo d'Arp et tient en 6 écrans sur ordinateur au lieu de 17,
  chapitres côte à côte (ADR-155).
- 31 déc 2026, Claude Code : le guide d'Arp refait en page à lire, plus fine et sans jouet (ADR-155, « Suite : une page à
  lire ») ; nouvelles polices, Monoton et Sansita Swashed ; sons, images et
  films gardés, en français et en anglais.
- 31 déc 2026, Claude Code : grandes affiches de Hydra (des cous et leurs têtes), Zenith (le spectre autour d'un cadran) et
  Backline (une guitare dans le ruban) sur `/studio/`, slogans et captures en français et en anglais.
- 31 déc 2026, Claude Code : Hydra, Backline, Backline FX, Zenith, Reference et Radar ont leur page (« chaque plugin doit
  avoir sa place », Mika) : 52 plugins partout, textes et images en français et en anglais, images de partage refaites.
- 31 déc 2026, Claude Code : le guide de Backline dans le RTFM, en français et en anglais, neuf rubans dessinés de plus ;
  la barre des chapitres d'un guide ne dépasse plus de l'écran à 1280 points de large.
- 31 déc 2026, Claude Code : le guide de Bass dans le RTFM, en français et en anglais, avec une grille de ses 21 faces à
  écouter ; publié le même jour.
- 31 déc 2026, Claude Code : le guide de Tandem dans le RTFM, en français et en anglais ; publié le soir même.
- 31 déc 2026, Claude Code : le guide de Limbo dans le RTFM, en français et en anglais (sons, captures, 3 films) ; pas encore publié.
- 31 déc 2026 : RTFM des effets, une page par famille avec le mode d'emploi complet (manuel.ts, écrit par studio/rtfm/manuel.py depuis les textes d'aide de l'app). Mode d'emploi d'Espace validé par Mika, qui veut des flèches sur chaque face (reperes.ts, Reperes.tsx). Branchée (adresses, pré-rendu, accueil, tests), pas encore publiée.
- 1er janv 2027 : Espace, Couleur et Dynamique en ligne (ac3ce536). Famille Outils (notes, scope, utility, patch-fx, reference, radar) prête sur la branche, pas publiée ; noms autour des faces réalignés quand une rangée en a moins de quatre.
- 1er janv 2027 : famille Couleur (Filter EQ, Disto, Hell, Vocoder, Resonator, Autoshift, Backline FX) écrite de la même façon, sons et faces captés ; sur la branche, pas publiée.
- 1er janv 2027 : famille Dynamique (Comp, Multiband, Punch, Duck, Gate, Clipper, Limiter, Zenith) écrite de la même façon, avec flèches ; pas publiée, oui de Mika attendu.
- 1er janv 2027 : Outils en ligne (00e46bf). Page Samplers (Sampler, One Shot, Cargo, Drum Box) écrite avec flèches, sons et mode d'emploi ; sur la branche, pas publiée, oui de Mika attendu.
- 2 janv 2027 : « un peu plus complet, slice etc, comment faire » : 18 tutos pas à pas ajoutés à la page Samplers (tutos.ts, images tuto-*), pas publiés.
- 31 déc 2026, Claude Code : le guide de Touch dans le RTFM, en français et en anglais (170 sons, captures, 3 films) ; pas encore publié.
- 31 déc 2026, Claude Code : page « Ton premier morceau » et démo en une minute de Sonaa Studio, en français et en
  anglais (ADR-158) ; les avis à Mika passent par Resend (ADR-154, migration à installer).
- 31 déc 2026, Claude Code : toutes les images de Sonaa Studio refaites sur la 1.2.1446 (« attention on a évolué ! », Mika) :
  46 plugins, fenêtres, affiches, RTFM ; textes accordés (21 styles de Bass, 8 machines de Vintage, 28 circuits, batteries).
- 31 déc 2026, Claude Code : Sonaa Studio a son propre menu sur toutes ses pages, RTFM quitte celui de sonaa.ca, et
  l'accueil du RTFM montre les vraies faces des plugins (ADR-156).
- 31 déc 2026, Claude Code : le menu du RTFM se voit, ses sept familles en mots dans sa barre ; un lien RTFM sur `/studio/`
  et dans son sous-menu ; ses adresses viennent toujours du serveur, jamais de la coquille gardée par le navigateur.
- 31 déc 2026, Claude Code : le RTFM de Sonaa Studio, `/studio/rtfm/`, et le guide complet d'Arp en français et en
  anglais (ADR-155). RTFM dans les menus. Les autres guides restent à écrire.
- 31 déc 2026, Claude Code : formulaire de contact, page Aide et commande à 0 $ de Sonaa Studio, après lecture du site
  d'Ableton (ADR-154).
- 31 déc 2026, Claude Code : première fenêtre « Contact », par courriel seulement (`e1ec1e45`) ; l'envoi échouait, elle est remplacée par celle d'ADR-154.
- 31 déc 2026, Claude Code : `/studio/` plantait vers Decks. Une affiche ne s'anime plus que près de l'écran (`data-pres`), et un disque grandit par son rayon : 18 couches graphiques à Decks au lieu de 244, même dessin.
- 30 déc 2026, Claude Code : capture de festivals psytrance de Mika, Flor da Vida ajouté (capacité estimée),
  dates 2027 posées sur Indian Spirit, VooV, Burning Mountain, Dimension et Masters of Puppets (déplacé
  à Valeč) ; Ozora garde le 23 juillet du site officiel. Poussé sur `main`.

Le plus récent en haut. Une ligne par mission : la date, l'auteur, ce qui a changé, où en
est la publication.

- 2 janv 2027, Claude Code : le manuel entier en PDF (français, anglais, espagnol, 250 pages, 19 Mo chacun), à télécharger en haut du RTFM ; fait des guides et de l'aide de l'app par un script hors dépôt ; en ligne.
- 2 janv 2027, Claude Code : les noms de familles et de choix restés en français dans les PDF anglais et espagnol, et dans les guides web anglais (`nomEn`), prennent la traduction de l'app ; PDF refaits ; sur la branche, attend le oui de Mika.
- 2 janv 2027, Claude Code : le guide de Patch dans le RTFM, en français et en anglais ; les réglages y portent le nom de leur module (`scripts/rtfm-textes.ts`) ; en ligne (7fd714ee).
- 2 janv 2027, Claude Code : le guide de Vintage dans le RTFM, en français et en anglais ; les noms des réglages que l'aide de l'app laisse à la façade sont dans `scripts/rtfm-textes.ts` ; en ligne (7fd714ee).
- 2 janv 2027, Claude Code : le guide de Wave dans le RTFM, en français et en anglais, avec des « Comment faire » en images (bloc `comment`) ; celui de Bass dit que son film montre le style 303BT ; en ligne.
- 30 déc 2026, Claude Code : images de l'infolettre « Quoi de neuf » mises en ligne (`public/infolettre/nouveautes/`), courriel préparé dans Resend.
- 29 déc 2026, Claude Code : petits textes des bandes de l'accueil en Fraunces italique (choix de Mika devant cinq
  polices en images). Publié.
- 29 déc 2026, Claude Code : le bouton « S'inscrire à la bêta » crée le compte du site et ajoute à la liste d'attente,
  d'un seul geste (ADR-149). Publié.
- 29 déc 2026, Claude Code : relier Sonaa Studio échouait pour tout le monde (`studio-connexion` refusait l'en-tête
  `x-client-info`) ; fonction redéployée, essai avec un vrai compte attendu.
- 29 déc 2026, Claude Code : tout le site passe du « vous » au « tu », comme l'app. Publié.
- 29 déc 2026, Claude Code : Sonaa Studio et sonaa.ca accordés, captures 1.2.1294, Glitch à la place de Repeat, liens
  dans les deux sens. Publié.
- 27 déc 2026, Claude Code : tête des news rangée (demande de Mika) : les vues (Le fil, Marques, Mon matos) sont des mots,
  les rayons et les genres une seule barre ; poussé sur `main`.
- 27 déc 2026, Claude Code : tout le code du site commenté en anglais, une ligne `//ms comment :` par fonction, réglage
  et champ (pages, scripts, styles, base, robots, fabrication des sons), demande de Mika ; la règle est dans `CLAUDE.md`.
  Rien ne change à l'écran. Publié.
- 27 déc 2026, Claude Code : le bouton « Design » et son panneau (`src/atelier/`) retirés du site. Publié.
- 26 déc 2026, Antigravity : téléchargement de Sonaa Studio passé en 1 clic direct sans mur de connexion sur le site, compte SONAA conservé à la première ouverture de l'app (choix de Mika, ADR-145 mis à jour), textes SEO FR/EN alignés. Publié.
- 26 déc 2026, Claude Code : le plugin Filter s'appelle Filter EQ sur `/studio` et ses pages (demande de Mika), adresses inchangées ; ses captures montrent encore l'ancien nom. Publié.
- 26 déc 2026, Claude Code : sur le ruban de `/studio`, le nom de plugin survolé est dans une forme arrondie, plus une case (demande de Mika). Publié.
- 26 déc 2026, Claude Code : l'atelier de design oublie tout seul la couleur illisible (#bb8368) restée dans le navigateur de Mika sur les plugins de Dynamique. Publié.
- 26 déc 2026, Claude Code : l'adresse de Sonaa Studio est sonaa.ca/studio, sans `#/studio` au bout, sous-pages comprises (ADR-148). Publié.
- 26 déc 2026, Antigravity : pages Styles (`#/parcourir`, familles et fiches de genre) refondues dans le thème rétro du ruban : vraies pochettes vinyles sur les 7 bandes de couleurs (contraste AA+ vérifié), fonds d'affiche alternés cohérents entre famille et genres (`pv-hero.tete-affiche`), section éditoriale de famille en deux colonnes avec faits, et largeur de lecture confortable (`66-68ch`). Publié.
- 2 janv. 2027, Claude Code : capture jointe aux messages de Sonaa Studio (ADR-147), migration à installer.
- 26 déc 2026, Claude Code : onglet « Bogues du Studio » dans l'admin, pour les messages envoyés depuis Sonaa Studio (ADR-147). Publié.
- 26 déc 2026, Claude Code : règle ajoutée en tête, chaque message dit où on en est (Fini, En cours, J'ai besoin de toi, En pause), et l'état de l'infolettre.
- 26 déc 2026, Claude Code : infolettre complète en français puis en anglais (demande de Mika), neuf images `-en` ajoutées dans `public/infolettre/studio/`.
- 26 déc 2026, Claude Code : troisième export de l'atelier appliqué, les noms des familles de `/studio/` en Titan One, clairs sur les deux oranges. Publié.
- 26 déc 2026, Claude Code : le titre Sonaa Studio de l'accueil et de /studio/ est plus petit (logo de 16 rem au plus, ligne de la date plafonnée à 1,35 rem au lieu de remplir la colonne). Publié.
- 26 déc 2026, Claude Code : le lien « Relier Sonaa Studio » ouvert par l'app arrivait chiffré et le site ne le reconnaissait pas, il le lit maintenant (`ancreEnClair`). Publié.
- 26 déc 2026, Antigravity : référencement complet de `sonaa.ca` et 130 nouvelles pages Sonaa Studio (guides, familles, plugins, JSON-LD, `llms.txt`, `robots.txt`, correctif `lang="en"`, maillage styles et marques, ADR-146). Publié.
- 26 déc 2026, Claude Code : un compte demandé pour télécharger Sonaa Studio, boutons Mac et Windows prêts pour le 2 janvier (ADR-145). Publié, invisible tant que `TELECHARGEMENT_STUDIO` est nul.
- 26 déc 2026, Antigravity : déploiement GitHub Actions passé sur Node 22 (`.github/workflows/deploy.yml`) et ménage des anciennes PR et branches fusionnées. Publié.
- 26 déc 2026, Claude Code : ruban de `/studio/` revenu à Caprasimo et à l'encre du site ; au téléphone, bandes minces qui s'ouvrent d'un toucher (Mika). Publié.
- 26 déc 2026, Claude Code : `/studio/` au téléphone, noms des plugins en colonnes (Mika : « ça fait brouillon »), encre de Dynamique lisible. Publié.
- 26 déc 2026, Claude Code : deuxième export de l'atelier appliqué, encres du ruban de `/studio/`. Publié.
- 26 déc 2026, Claude Code : premier export de l'atelier appliqué, une police et une encre par famille sur le ruban de `/studio/`. Publié.
- 26 déc 2026, Claude Code : la cible de l'atelier (bouton, bloc allumé, bandes du ruban). Publié.
- 26 déc 2026, Claude Code : « Mixtapes » devient « Tracks », morceaux et mixtapes, dépôt public ou privé, assistant de pochette, connexion de Sonaa Studio (Mika, ADR-144) ; poussé sur `main`.
- 26 déc 2026, Claude Code : l'atelier de design (`src/atelier/`, ADR-143), les sept couleurs du ruban écrites une
  seule fois dans `retro.css`. Publié.
- 26 déc 2026, Claude Code : le grain des affiches sur tous les en-têtes et les rubans du site, le ruban de la page Styles recollé (Mika, ADR-142) ; poussé sur `main`.
- 26 déc 2026, Claude Code : sur la page de Sonaa Studio, les dessins des affiches se tracent au rythme du défilement (Mika, ADR-141) ; poussé sur `main`.
- 26 déc 2026, Claude Code : le design du ruban partout, une affiche en tête de chaque page, thème sombre supprimé (Mika, ADR-142) ; poussé sur `main`.
- 26 déc 2026, Claude Code : page de Sonaa Studio, les noms des plugins se montrent au survol et suivent le virage de leur bande (Mika, ADR-136) ; poussé sur `main`.
- 26 déc 2026, Claude Code : Sonaa Studio annoncé le 2 janvier sur Mac et Windows (Mika), titres, fenêtre « Me prévenir », fiche et images de partage ; poussé sur `main`.
- 26 déc 2026, Claude Code : accueil allégé avec « En savoir plus », une affiche par plugin sur la page de Sonaa Studio, captures refaites avec ses nouveaux Rétro, petite fenêtre « Me prévenir » et sa liste dans l'admin (ADR-141) ; puis les thèmes montrés chacun dans sa fenêtre, à la demande de Mika ; poussé sur `main`.
- 26 déc 2026, Claude Code : logo de Sonaa Studio (ADR-140), le logo Sonaa et « Studio » dessous, sur l'accueil et sa page ; poussé sur `main`.
- 26 déc 2026, Claude Code : sortie de Sonaa Studio repoussée au 2 janvier 2027 (Mika), titres et images de partage ; poussé sur `main`.
- 26 déc 2026, Claude Code : Cargo, 46e plugin de la page de Sonaa Studio ; toutes ses captures et ses images de partage refaites sur la version 1.1 du jour (nouveaux Decks et Drum Box, nouveau brun du Rétro, nouveau logo) ; poussé sur `main`.
- 26 déc 2026, Claude Code : la sortie du 1er janvier annoncée pour Mac, « Windows bientôt », titres, fiche, images de partage (choix de Mika) ; poussé sur `main`.
- 26 déc 2026, Claude Code : Sonaa Studio en première page et premier lien, bêta gratuite annoncée pour le 1er janvier, et emplois retirés du site (menu, pages, moisson ; données gardées), ADR-139 ; poussé sur `main`.
- 26 déc 2026, Claude Code : Caprasimo pour les titres du Rétro, annonce et page de Sonaa Studio refaites dans le style du ruban, sans aplat jaune dans les deux thèmes (ADR-133, ADR-135, ADR-136) ; poussé sur `main`.
- 25 déc 2026 au soir, Claude Code : logo épaissi partout (ADR-137), choisi par Mika après neuf
  tours de nouveaux logos refusés. Publié.
- 26 déc 2026, Claude Code : police des titres du Rétro (Sonaa Titre), menu du haut sans boutons et sous-menus au survol dans les deux thèmes, ADR-133 et ADR-138 ; poussé sur `main`.
- 26 déc 2026, Claude Code : minimal tech refait (124 BPM droit, une seule note de basse découpée par le kick, un charley, gouttes, bips, nappe ; 31 étapes), cours accordé en FR et EN ; boucle choisie par Mika à l'écoute, poussé sur `main`.
- 25 déc 2026, Claude Code : dark disco refait d'après les références de Mika (118 BPM, basse sur une note, caisse à réverbe coupée, bourdon, synthé, guitare ; 35 étapes), cours accordé en FR et EN ; choisi par Mika à l'écoute, poussé sur `main`.
- 25 déc 2026, Claude Code : captures de l'annonce de Sonaa Studio refaites sur la version 0.1.630 (Rétro brun très foncé, nouveau Limbo) ; poussées sur `main`.
- 25 déc 2026, Claude Code : textes du Rétro en blanc cassé et beiges chauds, les mêmes que dans Sonaa Studio ; poussé sur `main`.
- 25 déc 2026, Claude Code : Rétro en brun très foncé (#211710, à la place du gris #191919), familles, styles et cases dans la palette de Mika et ses mélanges, ADR-133 ; poussé sur `main`.
- 25 déc 2026, Claude Code : démos pour les labels (ADR-134) et espaces à louer remis sur le site du jour, essayés et publiés sur `main` ; relevé des cartes sans doublons (13 espaces, ĒLA Nightclub).
- 25 déc 2026, Claude Code : Rétro plus sombre et sans brun, d'après deux images de Mika (fond #191919, jaune, orange, pétrole, blanc cassé), ADR-133 ; poussé sur `main`.
- 25 déc 2026, Claude Code : annonce de Sonaa Studio sur l'accueil, captures dans les deux thèmes et les deux langues, téléchargement prêt à allumer, ADR-135 ; poussée sur `main`.
- 25 déc 2026, Claude Code : page de Sonaa Studio, 45 plugins capturés dans les deux thèmes et les deux langues, accueil « bientôt disponible sur Mac et Windows », ADR-136 ; poussée sur `main`.
- 25 déc 2026, Claude Code : les entrées de l'accueil en Rétro deviennent un ruban de sept bandes (ADR-133), et Sonaa Studio porte son logo d'origine ; poussé sur `main`.
- 25 déc 2026, Claude Code : thème Rétro, celui de Sonaa Studio, au choix du visiteur à côté du sombre (couleurs, police, boutons, cartes), ADR-133 ; poussé sur `main`.
- 25 déc 2026, Claude Code : rattrapage demandé par Mika ; liens Bandcamp morts réparés pour cinq labels et sorties vérifiées (18 labels, 74 sorties, travail du 28 nov resté sur sa branche) ; poussé sur `main`.
- 25 déc 2026, Claude Code : le tuto des sons fondu dans « Produire ce style » (demande de Mika), et la plage de tempo lue aussi dans les cours en anglais ; poussé sur `main`.
- 25 déc 2026, Claude Code : tuto des sons du minimal tech (cinq sons, 29 étapes), avec le swing ; poussé sur `main`.
- 25 déc 2026, Claude Code : tuto des sons de l’indie dance (six sons, 35 étapes), sur LinnDrum et TR-808 ; poussé sur `main`.
- 25 déc 2026, Claude Code : tuto de tous les sons du dark disco (six sons, 35 étapes à écouter, l’ensemble), le tuto de basse en fait partie ; poussé sur `main`.
- 25 déc 2026, Claude Code : tuto de basse du dark disco (six étapes à écouter, notes, spectre mesuré, FR et EN), ADR-132 ; poussé sur `main`, feu vert de Mika.
- 19 déc 2026, Claude Code : SEO emplois, une page par offre publiée sur SONAA (JobPosting), une page par ville avec les offres moissonnées, /emplois/ en anglais ; poussé sur `main`.
- 19 déc 2026, Claude Code : SEO, pages festivals et clubs (~2 400 adresses), titres et descriptions des labels, Instagram en `sameAs` ; poussé sur `main`.
- 15 déc 2026, Claude Code : Entrepôts Dominion ajouté à l'atlas, soirées du Ministère moissonnées chaque nuit, découverte des lieux élargie (salles d'événements, salles de concert, bars live, OSM et Google) ; poussé sur `main`.
- 13 déc 2026, Claude Code : salles découvertes (OSM, Google Places) ajoutées en fiches légères sur l'atlas des 20 villes, moisson hebdo `lieux.yml` ; poussé sur `main`.
- 13 déc 2026, Claude Code : Club Electric Avenue ajouté, découverte des lieux par OpenStreetMap et Google Places dans le refresh ; poussé sur `main`, non publié.
- 13 déc 2026, Claude Code : Emplois, menu à Montréal seulement, CV pour tous les métiers de l'événementiel, moisson par ville au Canada ; poussé sur `main`, migration `metiers` appliquée par Mika.
- 11 déc 2026, Claude Code : image de partage de la marque (carte de repli FR et EN) avec le logotype Sonaa à la place du mot SONAA en lettres, le reste identique ; fusionnée par la PR #33, publiée au déploiement.
- 11 déc 2026, Claude Code : complétion des villes relancée sur les données de `main`, 310 labels de plus ont leur ville (carte à 236 villes de 47 pays), six pièges de lecture corrigés ; publié par `npm run publier` depuis la branche `claude/stoic-noether-wde808` ; ce déploiement met aussi en ligne tout ce qui attendait depuis le 9 déc.
- 11 déc 2026, Claude Code : clés Stripe du compte Sonaa posées en Secret dans le Worker (par Mika), contrôlées en ligne ; test `RefreshAdmin` remis à 490 000 jetons pour débloquer le déploiement Pages en échec depuis le 9 déc ; PR à fusionner, le déploiement publie ensuite.
- 11 déc 2026, Claude Code : atlas en jaune canard (clubs), orange (festivals) et fuchsia (salles) dans tous les modes ; publication bloquée tant que la PR #31 n'est pas fusionnée.
- 11 déc 2026, Claude Code : marqueurs des salles à louer colorés par capacité (jaune, orange, fuchsia) avec légende, en mode Salles seulement ; fusionné sur `main`, `npm run publier` à lancer depuis le M5.
- 9 déc 2026, Claude Code : compte Stripe « Sonaa » activé par Mika (Event ticketing, versements manuels, Radar Lite), Connect confirmé (organisateurs encaissent eux-mêmes, Stripe porte les pertes, tableau Express), OAuth allumé, adresse de retour inscrite, `STRIPE_CONNECT_CLIENT_ID` posé dans `wrangler.toml` ; PR #25, Worker à redéployer avec la clé secrète du compte Sonaa.
- 9 déc 2026, Claude Code : coût du REFRESH réduit (Haiku 5.5, JSON-LD gratuit d'abord, plafond 0,50 $, cron sans jeton) ; PR ouverte.
- 8 déc 2026, Claude Code : emplois simples (menu du compte, onglet profil, boutons), onglet Emplois de l'admin, courriel à Mika à chaque offre ou CV ; migration `20261208210000` à appliquer ; PR ouverte.
- 8 déc 2026, Claude Code : emplois moissonnés au Québec (Guichet-Emplois, CITT), toutes les six heures et depuis le Refresh, ADR-131 ; PR ouverte.
- 8 déc 2026, Claude Code : bouton « J'ai déjà un compte Stripe » (OAuth Stripe Connect, ADR-129) pour brancher le compte de VRSTL ; banc `existant.mjs` 30/30, anciennes suites vertes ; PR #25, Worker à redéployer avec le `client_id` du nouveau compte Stripe de Sonaa.
- 8 déc 2026, Claude Code : Worker `sonaa-sets` redéployé depuis le M5 (`e0f1f7ad`, tâche planifiée aux cinq minutes, routes de la billetterie en service) ; restent Stripe Connect et le webhook.
- 8 déc 2026, Claude Code : migration de la billetterie appliquée en production (collée par Mika, vérifiée contre le banc) ; Worker, Stripe Connect et webhook à faire.
- 8 déc 2026, Claude Code : main (Emplois) ramené dans la branche de la billetterie, conflits de `main.tsx` et `contexte.md` réglés, 20 contrôles sur 22 verts (`pied` rouge à cause du lien Emplois, `plafond` muet depuis le cloud) ; PR #20 fusionnée sur feu vert de Mika, migration et Worker en attente.
- 8 déc 2026, Claude Code : billetterie, le reste de Ticket Tailor (liens de suivi, questions, nom par billet, extras, dons, frais ajoutés, carte à la porte sur le téléphone de l'acheteur, commande à la main, séries, report, paniers abandonnés, avis d'ouverture, mise en vente programmée). Même PR, portes fermées, migration et Worker à déployer.
- 7 déc 2026, Claude Code : section Emplois (offres des salles et banque de profils), ADR-130, migration `20261207180000_emplois.sql` ; branche `claude/project-thread-i8euqe`, PR ouverte, pas publié.
- 7 déc 2026, Claude Code : contrôle de bout en bout de la billetterie (achat, quatre portes, hors réseau, caméra) ; scan tranché par la base, annulation protégée, code promo épuisé, lecteur QR renforcé pour les salles sombres. Même PR, portes fermées.
- 7 déc 2026, Claude Code : billetterie au niveau de Ticket Tailor (vente, porte à trois onglets, lecteur QR pour iPhone, remboursements, invités, liste d'attente, rapport), ADR-129 complété. Même PR, portes fermées, migration et Worker à déployer.
- 7 déc 2026, Claude Code : billetterie écrite (Stripe Connect, billets QR, porte hors réseau, espace organisateur), ADR-129. PR ouverte, portes fermées, migration et Worker à déployer.
- 6 déc 2026, Claude Code : encarts mis en ligne depuis le M5 (`77e177e`, 21 contrôles ok), `/annoncer/` vérifiée, Worker redéployé (`54c75be4`) ; migration Supabase des encarts en attente.
- 6 déc 2026, Claude Code : encarts publicitaires vendus en direct, page `/annoncer/`,
  compteurs d'affichages et de clics (ADR-128). Fusionné et publié.
- 6 déc 2026, Claude Code : branche caucvz fusionnée dans `main`, première moisson Instagram sur le Mac (340 comptes), Node local dans `.outils.nosync/`. Publication par `npm run publier`.
- 6 déc 2026, Claude Code : Track ID retiré (page, boutons, Entendu récemment, Scans, routes AudD de la passerelle), ADR-127. Fusionné sur `main` ; passerelle à redéployer.
- 6 déc 2026, Claude Code : redirection WHC `bonjour@sonaa.ca` vers le Gmail de Mika ; compte Instagram @sonaa.ca créé, suspendu à l'inscription, appel en cours.
- 6 déc 2026, Claude Code : publié depuis le M5 (`9c58a88`) le refresh avec case Calendrier et bouton Accepter, et l'Instagram des lieux (370 comptes) ; Worker redéployé par Mika.
- 5 déc 2026, Claude Code : lien Instagram sur les fiches de lieux, moisson `moissonner:instagram` et liste `docs/instagram-a-suivre.md` pour le compte @sonaa.ca.
- 2 déc 2026, Claude Code : refresh, case Calendrier (Ticketmaster, Lepointdevente, salles de Montréal) et coût estimé en jetons avec bouton Accepter ; consommation réelle écrite dans la PR. Worker à redéployer.
- 30 nov 2026, Claude Code : refresh automatique tous les deux jours (`refresh.yml`, cron 9 h 23 UTC).
- 30 nov 2026, Claude Code : étude de la billetterie (Ticket Tailor, Eventbrite) et proposition chiffrée dans un doc Claude. Aucun code, rien à publier.
- 28 nov 2026, Claude Code : accueil mobile, le haut du titre « Ce soir, » ne passe plus sous la barre fixe sur iPhone (le retrait lit la zone de sécurité iOS). Publié.
- 28 nov 2026, Claude Code : calendrier, le jour d'une soirée se lit dans le fuseau de la ville (les passées tombaient un jour trop tard). Publié.

- 28 nov 2026, Claude Code : menu « Quand » du calendrier, groupe « Jours passés » (60 jours), Ce soir reste par défaut. Publié.

- 28 nov 2026, Claude Code : bouton « Passées » dans le calendrier (60 derniers jours, FR et EN). Publié.

- 28 nov 2026, Claude Code : bouton REFRESH dans l'admin (onglet, route Worker `api/refresh`,
  tâche `refresh.yml`, recherche `refresh-ia.ts`, onglet Nouveautés). Sur `claude/project-thread-caucvz`, non publié.
- 28 nov 2026, Claude Code : recherche web festivals et labels, 14 festivals ajoutés, dates de
  prochaine édition pour 65 festivals, sorties Bandcamp vérifiées pour 11 labels. PR #3 publiée depuis une session cloud
  par `npm run publier`, à la demande de Mika.

- 26 nov 2026, Claude Code : page Mixtapes, « Dernières mixtapes » et « Les artistes »
  passent en casse normale et en demi-gras (titres, ligne artiste/durée/écoutes), à la
  demande de Mika qui trouvait les capitales trop grossières (`src/atlas/sets.css`).
- 24 nov 2026, Claude Code : ville complétée pour 280 labels sur 713 sans ville
  (`scripts/completer-villes-labels.ts`), carte à 227 villes ; proches banlieues jointes
  à leur grande ville sur la carte. Relancé et publié le 11 déc 2026.
- 24 nov 2026, Claude Code : ce fichier passe la carte par ville en « publiée », vérifiée
  en ligne.
- 24 nov 2026, Claude Code : zoomer jusqu'à une ville ou la toucher remplace la carte par
  la liste de ses labels (`e88ea82`). Publié avec `81ab4f6`.
- 24 nov 2026 : `check:mobile` passe sans les variables Supabase (`566f1af`), ce qui permet
  de publier depuis une session cloud. Publié.
- 23 nov 2026 : 56 petits labels électroniques québécois, dont SOAME Records (`0d4d685`).
  Publié.
- 23 nov 2026, Claude Code : carte des labels par ville (`bf536d8`). Publiée avec
  `81ab4f6`.
- 23 nov 2026 : création de ce fichier (`0f89230`). Publié.
- 23 nov 2026 : carte mondiale des maisons mères, un point par label (`8a74cda`).
  Remplacée par la carte par ville.
