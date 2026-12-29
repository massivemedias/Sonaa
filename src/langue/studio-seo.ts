/* TEXTES SEO DE SONAA STUDIO : FAQ principale, 12 guides, 7 familles et
 * gabarits des 46 fiches plugins, en francais et en anglais (ADR-146).
 *
 * Chaque fait correspond au logiciel reel tel que decrit dans
 * src/langue/studio-page.ts et src/lib/studio.ts. */

import type { FamilleStudio } from '../studio/plugins.ts';
import type { GuideStudioId } from '../studio/seo-guides.ts';

//ms comment : A question and its answer
export interface QuestionReponse {
  //ms comment : Text: "Is Sonaa Studio free?"
  readonly q: string;
  //ms comment : Text: "Yes. The public beta of Sonaa Studio downloads directly for free..."
  readonly r: string;
}

//ms comment : A part of a guide
interface SectionGuide {
  //ms comment : Its title
  readonly titre: string;
  //ms comment : Its text
  readonly texte: string;
}

//ms comment : The texts of a guide
interface TexteGuide {
  //ms comment : Text: "Sonaa Studio: free DAW for Mac and Windows (beta Jan 2, 2027) - SONAA"
  readonly titreSeo: string;
  //ms comment : Text: "Meet Sonaa Studio, a free DAW entering beta on January 2, 2027 for..."
  readonly description: string;
  //ms comment : Text: "A free DAW for Mac and Windows in a single window"
  readonly h1: string;
  //ms comment : Text: "Sonaa Studio launches its free beta on January 2, 2027. Open a full..."
  readonly chapeau: string;
  //ms comment : List of texts, the first one is "Everything you need to finish a track"
  readonly sections: readonly [SectionGuide, SectionGuide, SectionGuide];
  //ms comment : List of texts, the first one is "Does the beta cost anything?"
  readonly faq: readonly [QuestionReponse, QuestionReponse, QuestionReponse];
}

//ms comment : The texts of a family of plugins
interface TexteFamille {
  //ms comment : Text: "8 built-in synths in Sonaa Studio: Limbo, Wave, Bass, Touch, Tandem..."
  readonly titreSeo: string;
  //ms comment : Text: "Explore all eight synthesizers inside Sonaa Studio: wavetables, FM..."
  readonly description: string;
  //ms comment : Text: "The 8 synths of Sonaa Studio"
  readonly h1: string;
  //ms comment : Text: "Eight focused synths, from ten-minute evolving drones to instant club..."
  readonly chapeau: string;
  //ms comment : List of texts, the first one is "Which synths support MPE?"
  readonly faq: readonly [QuestionReponse, QuestionReponse];
}

//ms comment : Every text of the guides, families and plugins
export interface StudioSeoDict {
  //ms comment : Text: "Frequently asked questions"
  readonly faqTitre: string;
  //ms comment : List of texts, the first one is "Is Sonaa Studio free?"
  readonly faq: readonly QuestionReponse[];
  //ms comment : Text: "Seven families and all 46 plugins"
  readonly explorerTitre: string;
  //ms comment : Text: "Every family and every plugin has its own page with its real..."
  readonly explorerTexte: string;
  //ms comment : Text: "Sonaa Studio guides"
  readonly guidesTitre: string;
  //ms comment : Text: "Everything about electronic music production, plugin formats, drums..."
  readonly guidesTexte: string;
  //ms comment : Text: "Back to Sonaa Studio"
  readonly retourStudio: string;
  //ms comment : Text: "All 7 plugin families"
  readonly toutesFamilles: string;
  //ms comment : Text: "In the same family"
  readonly memeFamille: string;
  //ms comment : Text: "Related guides"
  readonly guidesLies: string;
  //ms comment : Text: "Atlas styles to explore"
  readonly stylesLies: string;
  //ms comment : Text: "Featured plugins"
  readonly pluginsInclus: string;
  //ms comment : Text: "View page"
  readonly voirFiche: string;
  //ms comment : Text: "Breadcrumb"
  readonly filArianeLabel: string;
  //ms comment : Text: "Inside Sonaa Studio"
  readonly ficheTitre: string;
  //ms comment : Text: "Family"
  readonly ficheFamille: string;
  //ms comment : Text: "Systems"
  readonly ficheSystemes: string;
  //ms comment : Text: "Apple Silicon or Intel Mac (macOS 11+) and Windows PC"
  readonly ficheSystemesVal: string;
  //ms comment : Text: "External plugins"
  readonly fichePlugins: string;
  //ms comment : Text: "VST3 and CLAP, plus Audio Units on Mac, and hardware MIDI"
  readonly fichePluginsVal: string;
  //ms comment : Text: "Export and sharing"
  readonly ficheExport: string;
  //ms comment : Text: "WAV, AIFF and FLAC (mix or stems), direct publish to sonaa.ca/tracks/"
  readonly ficheExportVal: string;
  //ms comment : Text: "Languages and themes"
  readonly ficheLangues: string;
  //ms comment : Text: "English, French and Spanish, four Retro themes"
  readonly ficheLanguesVal: string;
  //ms comment : Text: "Availability"
  readonly ficheDispo: string;
  //ms comment : Text: "Free beta on January 2, 2027 for Mac and Windows"
  readonly ficheDispoVal: string;
  //ms comment : Text that changes with its values, such as "...: ... plugin in Sonaa Studio - SONAA"
  readonly pluginTitreSeo: (nom: string, famille: string) => string;
  //ms comment : Text that changes with its values, such as "... (...) in Sonaa Studio: ... Included in the free Mac and Windows..."
  readonly pluginDescription: (nom: string, desc: string, famille: string) => string;
  //ms comment : Text that changes with its values, such as "... is part of the ... family in Sonaa Studio."
  readonly pluginSousTitre: (nom: string, famille: string) => string;
  //ms comment : The texts of each guide
  readonly guides: Record<GuideStudioId, TexteGuide>;
  //ms comment : The texts of each family
  readonly familles: Record<FamilleStudio, TexteFamille>;
}

//ms comment : The French texts
export const STUDIO_SEO_FR: StudioSeoDict = {
  faqTitre: 'Questions fréquentes',
  faq: [
    {
      q: 'Sonaa Studio est-il gratuit ?',
      r: 'Oui. La bêta publique de Sonaa Studio se télécharge directement et gratuitement dès le 2 janvier 2027 sur Mac et Windows. Un compte SONAA gratuit se relie une seule fois à la première ouverture.',
    },
    {
      q: 'Sur quels ordinateurs Sonaa Studio fonctionne-t-il ?',
      r: 'Sonaa Studio tourne sur Mac Apple Silicon ou Intel (macOS 11 et plus) et sur PC Windows. Une fois le compte relié dans le navigateur, le logiciel s’ouvre ensuite sans connexion Internet.',
    },
    {
      q: 'Peut-on charger ses propres plugins VST3, CLAP et Audio Units ?',
      r: 'Oui. En plus de ses 46 instruments et effets intégrés, Sonaa Studio charge les plugins VST3 et CLAP sur Mac et Windows, ainsi que les Audio Units sur Mac. Vos synthés et boîtes à rythmes externes se synchronisent en MIDI.',
    },
    {
      q: 'Combien d’instruments et d’effets sont intégrés ?',
      r: 'Quarante-six plugins faits maison, rangés en sept familles : huit synthés, dix batteries, cinq modules de platines et d’échantillonnage, six effets de timbre, six d’espace, sept de dynamique et quatre outils.',
    },
    {
      q: 'Quelle est la différence entre les vues Live et Track ?',
      r: 'Dans Live, vous lancez des clips et vous testez des idées librement. Dans Track, vous construisez le morceau de l’intro à l’outro avec son automation et ses prises. La touche Tab passe de l’une à l’autre sans couper le son.',
    },
    {
      q: 'Decks permet-il vraiment de mixer dans un morceau ?',
      r: 'Oui. Decks place deux platines, un mixer et un looper directement dans une piste, et tout ce que vous mixez s’enregistre dans la session. Editor isole aussi les quatre voix d’un morceau entier et cale ses boucles au tempo.',
    },
    {
      q: 'Dans quels formats peut-on exporter et publier ses morceaux ?',
      r: 'Vous exportez en WAV, AIFF et FLAC, en un seul fichier stéréo ou piste par piste. Vous pouvez aussi publier directement vers sonaa.ca/tracks/, en public ou en privé, avec votre pochette ou une pochette dessinée par l’assistant Rétro.',
    },
    {
      q: 'En quelles langues et thèmes le logiciel existe-t-il ?',
      r: 'Sonaa Studio est traduit en français, anglais et espagnol. Quatre habits Rétro changent l’apparence complète de la session sans arrêter la musique : Brun et ruban, Bleu nuit, Crème et Vert sapin.',
    },
  ],
  explorerTitre: 'Les sept familles et les 46 plugins',
  explorerTexte: 'Chaque famille et chaque plugin a sa fiche détaillée avec sa vraie interface et sa place dans le studio.',
  guidesTitre: 'Guides Sonaa Studio',
  guidesTexte: 'Tout savoir sur la production, les formats de plugins, les batteries, les platines et la compatibilité Mac et Windows.',
  retourStudio: 'Retour à Sonaa Studio',
  toutesFamilles: 'Les 7 familles de plugins',
  memeFamille: 'Dans la même famille',
  guidesLies: 'Guides liés',
  stylesLies: 'Styles de l’atlas à explorer',
  pluginsInclus: 'Plugins mis en avant',
  voirFiche: 'Voir la fiche',
  filArianeLabel: 'Fil d’Ariane',
  ficheTitre: 'Dans Sonaa Studio',
  ficheFamille: 'Famille',
  ficheSystemes: 'Systèmes',
  ficheSystemesVal: 'Mac Apple Silicon ou Intel (macOS 11+) et PC Windows',
  fichePlugins: 'Plugins externes',
  fichePluginsVal: 'VST3 et CLAP, plus Audio Units sur Mac, et MIDI matériel',
  ficheExport: 'Export et partage',
  ficheExportVal: 'WAV, AIFF et FLAC (mix ou pistes séparées), publication directe sur sonaa.ca/tracks/',
  ficheLangues: 'Langues et thèmes',
  ficheLanguesVal: 'Français, anglais et espagnol, quatre thèmes Rétro',
  ficheDispo: 'Disponibilité',
  ficheDispoVal: 'Bêta gratuite le 2 janvier 2027 sur Mac et Windows',
  pluginTitreSeo: (nom, famille) => `${nom} : plugin ${famille.toLowerCase()} de Sonaa Studio · SONAA`,
  pluginDescription: (nom, desc, famille) => `${nom} (${famille}) dans Sonaa Studio : ${desc} Inclus dans la bêta gratuite sur Mac et Windows le 2 janvier 2027.`,
  pluginSousTitre: (nom, famille) => `${nom} fait partie de la famille ${famille} de Sonaa Studio.`,
  guides: {
    'daw-gratuit': {
      titreSeo: 'Sonaa Studio : DAW gratuit sur Mac et Windows (bêta 2 janvier 2027) · SONAA',
      description: 'Découvrez Sonaa Studio, un DAW gratuit en bêta le 2 janvier 2027 sur Mac et Windows : 46 plugins intégrés, VST3, CLAP, Audio Units, clips et arrangement.',
      h1: 'Un DAW gratuit sur Mac et Windows, dans une seule fenêtre',
      chapeau: 'Sonaa Studio sort en bêta gratuite le 2 janvier 2027. Vous lancez une session complète dès la première minute avec 46 instruments et effets intégrés, 301 sons et boucles, et vos propres plugins VST3, CLAP et Audio Units.',
      sections: [
        {
          titre: 'Tout ce qu’il faut pour produire sans rien acheter de plus',
          texte: 'Contrairement à une version d’essai bridée, la bêta de Sonaa Studio réunit les huit synthés, la boîte à rythmes Drum Box, le kit modulaire Cargo, les platines Decks et les vingt-trois effets dans la même installation. Les 301 sons et boucles inclus sont tous joués par les instruments du logiciel.',
        },
        {
          titre: 'Du premier clip au fichier final',
          texte: 'La vue Live sert à tester des boucles et improviser. La vue Track aligne le morceau de l’intro à l’outro avec automation et prises. Quand le titre est prêt, l’export sort en WAV, AIFF ou FLAC, en un fichier ou piste par piste, ou part directement sur sonaa.ca/tracks/.',
        },
        {
          titre: 'Un compte gratuit, zéro mot de passe dans l’app',
          texte: 'Téléchargez la bêta en un clic, sans créer de compte sur le site, puis autorisez le logiciel dans le navigateur à la première ouverture. Votre mot de passe ne passe jamais par l’application, et une fois relié, Sonaa Studio s’ouvre aussi hors ligne.',
        },
      ],
      faq: [
        { q: 'Faut-il payer pendant la bêta ?', r: 'Non, la bêta du 2 janvier 2027 est entièrement gratuite sur Mac et Windows.' },
        { q: 'L’export audio est-il bloqué ?', r: 'Non, vous exportez vos morceaux en WAV, AIFF et FLAC, en stéréo ou piste par piste.' },
        { q: 'Le logiciel marche-t-il sans Internet ?', r: 'Oui, une fois votre compte SONAA relié la première fois, Sonaa Studio s’ouvre sans connexion.' },
      ],
    },
    'logiciel-electro': {
      titreSeo: 'Logiciel de musique électronique tout-en-un : Sonaa Studio · SONAA',
      description: 'Un logiciel pensé pour la musique électronique : 46 plugins maison, clips prêts pour les 257 styles de l’atlas SONAA, MIDI matériel et export sans perte.',
      h1: 'Le logiciel conçu pour la musique électronique',
      chapeau: 'Des nappes de dix minutes aux kicks de club taillés à la synthèse, Sonaa Studio a été bâti pour écrire, arranger, mixer et publier des morceaux électroniques sans se perdre dans dix fenêtres.',
      sections: [
        {
          titre: '257 styles de l’atlas directement en clips',
          texte: 'L’atlas SONAA décrit l’histoire, le BPM et les motifs de 257 genres électroniques. Dans Sonaa Studio, ces mêmes styles deviennent des clips prêts à glisser sur une piste, de la batterie à l’ambiance, pour démarrer sur une vraie base rythmique.',
        },
        {
          titre: 'Synthèse, échantillonnage et machines externes',
          texte: 'Wave combine tables d’ondes, FM, samples et grains sur quatre oscillateurs. Tandem couvre le quotidien en un regard. Vos synthés et boîtes à rythmes matériels jouent en MIDI, parfaitement calés sur l’horloge de la session.',
        },
        {
          titre: 'Pensé pour la scène comme pour le studio',
          texte: 'Passez de la vue Live à la vue Track avec la touche Tab sans couper la musique. Quatre habits Rétro (Brun et ruban, Bleu nuit, Crème, Vert sapin) adaptent le contraste de la fenêtre à votre studio ou à une salle sombre.',
        },
      ],
      faq: [
        { q: 'Peut-on brancher un synthé ou une boîte à rythmes MIDI ?', r: 'Oui, vos machines matérielles jouent en MIDI en synchronisation avec la session.' },
        { q: 'Sonaa Studio est-il traduit en français ?', r: 'Oui, le logiciel est disponible en français, anglais et espagnol.' },
        { q: 'Peut-on publier un morceau fini directement depuis l’app ?', r: 'Oui, vers sonaa.ca/tracks/, en public ou en privé, avec votre pochette ou un dessin généré en local.' },
      ],
    },
    'clips-arrangement': {
      titreSeo: 'DAW avec lanceur de clips et vue arrangement : Live et Track · SONAA',
      description: 'Composez avec des clips dans Live puis structurez votre morceau dans Track. La touche Tab passe d’une vue à l’autre dans Sonaa Studio sans arrêter la lecture.',
      h1: 'Lanceur de clips et arrangement dans la même session',
      chapeau: 'Dans Sonaa Studio, l’improvisation et le montage ne sont pas séparés. Live et Track partagent les mêmes pistes, et une seule pression sur Tab bascule de l’une à l’autre pendant que la musique continue.',
      sections: [
        {
          titre: 'Live : chercher et déclencher sans frein',
          texte: 'La vue Live rassemble vos boucles et motifs en grille. Démarrez avec un des 257 clips de styles de l’atlas ou vos propres boucles, testez des combinaisons, puis faites évoluer les réglages en direct.',
        },
        {
          titre: 'Track : bâtir de l’intro à l’outro',
          texte: 'Lorsque la structure apparaît, basculez en vue Track pour étaler vos clips sur la timeline, enregistrer vos prises et dessiner les automations qui font respirer le morceau du début à la fin.',
        },
        {
          titre: 'Automatisation et modulation à portée de souris',
          texte: 'Chaque réglage des vingt-trois effets peut suivre un LFO, une enveloppe ou le signal d’une autre piste. La courbe affichée à l’écran correspond toujours exactement à ce que vous entendez.',
        },
      ],
      faq: [
        { q: 'La musique s’arrête-t-elle quand on passe de Live à Track ?', r: 'Non, la touche Tab bascule instantanément d’une vue à l’autre sans couper la lecture.' },
        { q: 'Y a-t-il des clips fournis de base ?', r: 'Oui, 301 sons et boucles ainsi que des clips couvrant les 257 styles de l’atlas SONAA.' },
        { q: 'Peut-on enregistrer des prises audio ou MIDI ?', r: 'Oui, la vue Track gère vos prises et votre automation sur la durée complète du morceau.' },
      ],
    },
    'plugins-integres': {
      titreSeo: '46 plugins intégrés : synthés, batteries, platines et effets · SONAA',
      description: 'Tour complet des 46 plugins inclus dans Sonaa Studio : 8 synthés, 10 batteries, 5 outils de platines et sampling, et 23 effets graphiques.',
      h1: '46 instruments et effets faits maison, livrés de série',
      chapeau: 'Pas de collection disparate à installer un par un : chaque plugin de Sonaa Studio partage la même grammaire visuelle, les quatre thèmes Rétro et une modulation directe sur chaque réglage.',
      sections: [
        {
          titre: 'Huit synthés et dix pièces de batterie',
          texte: 'De Limbo (drones évolutifs) à Patch (synthèse modulaire avec visuels audio-réactifs), en passant par Wave, Bass, Touch, Tandem, Vintage et Arp, la section synthé couvre tout le spectre. Côté rythme, Drum Box et Cargo s’accompagnent de huit synthétiseurs de percussions dédiés.',
        },
        {
          titre: 'Cinq outils de platines et d’échantillonnage',
          texte: 'Decks intègre deux platines et un mixer dans une piste. Editor découpe les quatre voix d’un titre entier au tempo. Sampler, One Shot et Tuner complètent la boîte à outils pour les samples et vos playlists.',
        },
        {
          titre: 'Vingt-trois effets dessinés pour être tirés à la souris',
          texte: 'Timbre (Filter EQ, Disto, Hell, Vocoder, Resonator, Autoshift), Espace (Reverb, Delay, Chorus, Phaser, Autopan, Glitch), Dynamique (Comp, Multiband, Punch, Duck, Gate, Clipper, Limiter) et Outils (Notes, Scope, Utility, Patch FX) fonctionnent tous en prise directe.',
        },
      ],
      faq: [
        { q: 'Les 46 plugins sont-ils tous inclus gratuitement ?', r: 'Oui, ils sont tous fournis avec la bêta gratuite de Sonaa Studio le 2 janvier 2027.' },
        { q: 'Peut-on moduler leurs réglages ?', r: 'Oui, chaque réglage d’effet peut suivre un LFO, une enveloppe ou une autre piste.' },
        { q: 'Les instruments utilisent-ils des samples imposés ?', r: 'Les huit pièces de batterie (Kick, Snare, Hat, Clap, Tom, Cymbal, Bell, Perc) fonctionnent par synthèse, sans aucun sample.' },
      ],
    },
    'vst3-clap-au': {
      titreSeo: 'DAW compatible VST3, CLAP et Audio Units : Sonaa Studio · SONAA',
      description: 'Utilisez vos plugins VST3, CLAP et Audio Units (sur Mac) dans Sonaa Studio, aux côtés des 46 plugins maison et de vos synthés matériels en MIDI.',
      h1: 'Vos plugins VST3, CLAP et Audio Units, chez eux dans Sonaa Studio',
      chapeau: 'Ne repartez pas de zéro : Sonaa Studio accueille vos instruments et effets VST3 et CLAP sur Mac et Windows, ainsi que les Audio Units sur Mac, dans les mêmes pistes que ses 46 plugins intégrés.',
      sections: [
        {
          titre: 'Formats modernes et standards du studio',
          texte: 'VST3 assure la compatibilité avec l’immense catalogue d’éditeurs tiers. CLAP apporte un format ouvert pensé pour la performance et la modulation. Sur Mac, les Audio Units s’ajoutent naturellement à la liste.',
        },
        {
          titre: 'Chaînage libre avec les plugins maison',
          texte: 'Mélangez librement un synthé tiers avec Filter EQ, Disto ou Reverb de Sonaa Studio, ou terminez une chaîne externe dans Comp, Clipper et Limiter. Tout passe dans le même moteur et s’exporte en WAV, AIFF ou FLAC.',
        },
        {
          titre: 'Pont direct avec vos machines externes',
          texte: 'Au-delà des logiciels, Sonaa Studio pilote vos synthétiseurs et boîtes à rythmes matériels en MIDI, calés sur le tempo de la session. Note : VST est une marque déposée de Steinberg Media Technologies GmbH.',
        },
      ],
      faq: [
        { q: 'Quels formats de plugins tiers sont lus ?', r: 'VST3 et CLAP sur Mac et Windows, plus Audio Units sur Mac.' },
        { q: 'Peut-on combiner plugins tiers et plugins Sonaa Studio sur la même piste ?', r: 'Oui, chaque piste mélange librement instruments et effets internes et externes.' },
        { q: 'L’export inclut-il mes plugins externes ?', r: 'Oui, l’export WAV, AIFF et FLAC rend le mix complet ou chaque piste séparément.' },
      ],
    },
    'boite-a-rythmes': {
      titreSeo: 'Boîte à rythmes et synthèse de batterie dans un DAW : Drum Box et Cargo · SONAA',
      description: 'Programmez vos rythmes avec Drum Box (16 pistes, 64 pas), Cargo (64 pads, 37 kits) et 8 synthés de batterie sans sample dans Sonaa Studio.',
      h1: 'Drum Box, Cargo et huit pièces de batterie synthétisées',
      chapeau: 'Le groove est au cœur de la musique électronique. Sonaa Studio réunit un séquenceur 16 pistes à 64 pas, un rack de 64 pads entièrement modulable et huit instruments de batterie calculés en temps réel.',
      sections: [
        {
          titre: 'Drum Box : 16 pistes, 64 pas, huit effets',
          texte: 'Pensée pour composer vite, Drum Box aligne seize pistes sur 64 pas avec des kits classés par style et huit effets intégrés. Passez d’un quatre-temps techno à un break syncopé sans quitter la même interface.',
        },
        {
          titre: 'Cargo : votre kit à vous sur 64 pads',
          texte: 'Cargo vous laisse choisir librement l’instrument et les effets de chacun de ses soixante-quatre pads. Partez d’un des 37 kits inclus ou assemblez le vôtre de toutes pièces avec vos samples et synthés.',
        },
        {
          titre: 'Huit pièces pures, sans un seul sample',
          texte: 'Kick, Snare, Hat, Clap, Tom, Cymbal, Bell et Perc se chargent aussi individuellement. Chaque frappe est synthétisée en direct : hauteur, claquement, longueur et texture bougent sans artefacts de découpe.',
        },
      ],
      faq: [
        { q: 'Combien de pas et de pistes offre Drum Box ?', r: 'Seize pistes, 64 pas, huit effets intégrés et des kits rangés par style.' },
        { q: 'Combien de kits sont livrés dans Cargo ?', r: 'Cargo démarre avec 37 kits et propose 64 pads accueillant chacun un instrument et ses effets.' },
        { q: 'Peut-on utiliser uniquement Kick ou Snare sur une piste ?', r: 'Oui, les huit pièces (Kick, Snare, Hat, Clap, Tom, Cymbal, Bell, Perc) s’utilisent séparément.' },
      ],
    },
    'platines-dj': {
      titreSeo: 'Platines DJ intégrées dans un DAW : Decks, Editor et Sampler · SONAA',
      description: 'Mixez sur deux platines directement dans une piste avec Decks, isolez quatre voix au tempo avec Editor et jouez vos boucles dans Sampler.',
      h1: 'Deux platines DJ et le sampling directement dans votre morceau',
      chapeau: 'Plus besoin d’exporter une boucle vers un autre logiciel pour tester un enchaînement. Decks, Editor, Sampler, One Shot et Tuner font entrer la culture DJ au centre de la session.',
      sections: [
        {
          titre: 'Decks : deux platines, un mixer, un looper',
          texte: 'Glissez Decks sur une piste pour charger deux titres, mixer au fader, boucler un passage et enregistrer votre geste directement dans la timeline du morceau.',
        },
        {
          titre: 'Editor : quatre voix et boucles calées au tempo',
          texte: 'Importez un morceau entier dans Editor pour récupérer sa boucle et accéder à ses quatre voix séparées, automatiquement calées sur le tempo de votre session.',
        },
        {
          titre: 'Sampler, One Shot et Tuner',
          texte: 'Sampler joue un son au clavier, d’un coup ou coupé en tranches, ou plusieurs sons répartis sur les touches. One Shot offre neuf effets rapides sur une frappe unique. Tuner vous permet d’écouter vos playlists directement dans une piste.',
        },
      ],
      faq: [
        { q: 'Ce que je mixe dans Decks s’enregistre-t-il dans le projet ?', r: 'Oui, tout ce que vous mixez sur les deux platines s’enregistre directement dans le morceau.' },
        { q: 'Editor gère-t-il les voix séparées (stems) ?', r: 'Oui, il extrait la boucle et les quatre voix d’un morceau entier, au tempo de la session.' },
        { q: 'Peut-on découper un sample en tranches ?', r: 'Oui, Sampler lit un son d’un coup ou découpé en tranches jouables au clavier.' },
      ],
    },
    'synthes-mpe': {
      titreSeo: 'Synthés MPE et synthèse modulaire dans un DAW : Wave, Touch et Patch · SONAA',
      description: 'Exploitez votre clavier MPE avec Wave, Tandem et Touch, sculptez des drones avec Limbo et câblez vos propres instruments et visuels dans Patch.',
      h1: 'Synthés MPE, drones évolutifs et atelier modulaire',
      chapeau: 'De la prise en main immédiate au patch expérimental, les huit synthés de Sonaa Studio couvrent la synthèse soustractive, les tables d’ondes, la FM, les grains, le MPE et la création modulaire.',
      sections: [
        {
          titre: 'Expression par doigt avec Wave, Tandem et Touch',
          texte: 'Wave (quatre oscillateurs, 245 tables d’ondes, FM, samples et grains), Tandem (deux oscillateurs, deux filtres) et Touch lisent tous les trois le MPE : chaque doigt contrôle son propre timbre et sa propre hauteur. Touch reste aussi jouable sans clavier MPE.',
        },
        {
          titre: 'Patch et Patch FX : fabriquez ce qui n’existe pas encore',
          texte: 'Reliez librement des modules pour inventer votre instrument dans Patch, jusqu’aux visuels qui réagissent au son. Son jumeau Patch FX reprend le même atelier modulaire pour bâtir vos propres effets.',
        },
        {
          titre: 'Limbo, Vintage, Bass et Arp',
          texte: 'Limbo fait évoluer nappes et drones pendant des minutes. Vintage regroupe six synthés d’époque. Bass livre vingt styles de basses prêts en un clic, et Arp transforme un accord tenu en séquence complète.',
        },
      ],
      faq: [
        { q: 'Quels synthés de Sonaa Studio lisent le MPE ?', r: 'Wave, Tandem et Touch sont compatibles MPE.' },
        { q: 'Peut-on créer ses propres visuels audio-réactifs ?', r: 'Oui, Patch permet de relier des modules pour créer à la fois l’instrument et des images qui bougent avec le son.' },
        { q: 'Faut-il obligatoirement un clavier MPE pour Touch ?', r: 'Non, Touch est conçu pour les claviers MPE mais se joue aussi avec un clavier classique ou à la souris.' },
      ],
    },
    'techno-house': {
      titreSeo: 'Produire de la techno et de la house avec Sonaa Studio · SONAA',
      description: 'Kicks synthétisés, Drum Box 16 pistes, Bass 20 styles, Duck pour le sidechain, Filter EQ 24 filtres et clips pour tous les sous-genres techno et house.',
      h1: 'Produire de la techno et de la house, du premier groove au club',
      chapeau: 'Des grooves hypnotiques de minimal et dub techno aux basses acides et house de Chicago, Sonaa Studio rassemble dans une seule fenêtre les outils exacts de la culture club.',
      sections: [
        {
          titre: 'Construire un kick et une basse qui respirent',
          texte: 'Kick bâtit votre grosse caisse en quatre couches, et vous dessinez sa hauteur et son volume sur l’onde. Posez Bass juste derrière (vingt styles prêts en un clic) et laissez Duck effacer le grave sous chaque frappe selon la courbe que vous dessinez.',
        },
        {
          titre: 'Faire bouger la texture sur huit minutes',
          texte: 'Filter EQ propose 24 filtres, quatre LFO et trois modes de phase pour animer un accord ou un charley. Disto empile trois étages et 22 circuits, de la saturation douce au signal industriel. Delay et Reverb donnent l’espace.',
        },
        {
          titre: 'Partir d’un vrai motif de l’atlas',
          texte: 'Retrouvez les BPM, structures et motifs rythmiques des sous-genres house et techno dans l’atlas SONAA, puis glissez leurs clips directement dans la vue Live pour bâtir votre arrangement.',
        },
      ],
      faq: [
        { q: 'Comment faire un sidechain propre entre kick et basse ?', r: 'Le plugin Duck est dédié à cet effet : vous dessinez exactement la courbe selon laquelle la basse s’efface sous le kick.' },
        { q: 'Sonaa Studio convient-il au live techno ?', r: 'Oui, la vue Live lance des clips et la touche Tab bascule vers Track sans jamais couper la lecture.' },
        { q: 'Puis-je mettre mes basses en mono avant le mastering ?', r: 'Oui, Utility gère la largeur stéréo, la phase, le gain et la mise en mono des graves.' },
      ],
    },
    'drum-and-bass': {
      titreSeo: 'Produire de la drum and bass et bass music avec Sonaa Studio · SONAA',
      description: 'Découpez vos breaks dans Sampler, sculptez le sub avec Bass, ajoutez du punch et tenez le plafond avec Multiband, Clipper et Limiter.',
      h1: 'Produire de la drum and bass et de la bass music',
      chapeau: 'Transitoires nets, sub maîtrisé, breaks découpés à la main : Sonaa Studio réunit les processeurs de dynamique et d’échantillonnage qu’exige la bass music moderne.',
      sections: [
        {
          titre: 'Trancher les breaks et jouer les basses',
          texte: 'Découpez une boucle de batterie en tranches dans Sampler pour la réarranger au clavier, ou combinez Drum Box et Cargo pour des couches modernes. Bass fournit vingt styles de graves jusqu’au dubstep.',
        },
        {
          titre: 'Sculpter le punch et la saturation',
          texte: 'Disto passe de la lampe tiède à la destruction sonore sur 22 circuits et trois étages. Punch règle exactement l’attaque et la queue de vos percussions, tandis que Hell empile un écho qui change de hauteur à chaque tour.',
        },
        {
          titre: 'Tenir le mix avec précision',
          texte: 'Comp enchaîne quatre compresseurs au caractère distinct. Multiband contrôle cinq bandes indépendantes. Clipper tranche proprement les crêtes avant Limiter, et Scope montre l’onde, le cercle, le spectre et le relief.',
        },
      ],
      faq: [
        { q: 'Peut-on découper un breakbeat dans Sonaa Studio ?', r: 'Oui, Sampler coupe n’importe quel son en tranches jouables directement au clavier.' },
        { q: 'Le studio inclut-il un clipper et un compresseur multibande ?', r: 'Oui, Clipper, Multiband (cinq bandes), Comp (quatre compresseurs) et Limiter sont intégrés.' },
        { q: 'Puis-je contrôler la phase et le spectre de mon sub ?', r: 'Oui, Utility met les graves en mono et Scope affiche onde, cercle, spectre et relief.' },
      ],
    },
    'daw-mac': {
      titreSeo: 'DAW gratuit pour Mac Apple Silicon et Intel (macOS 11+) · SONAA',
      description: 'Sonaa Studio tourne sur Mac Apple Silicon et Intel dès macOS 11. Bêta gratuite le 2 janvier 2027, avec Audio Units, VST3, CLAP et 46 plugins intégrés.',
      h1: 'Sonaa Studio sur Mac : Apple Silicon, Intel et Audio Units',
      chapeau: 'Conçu pour tourner nativement sur Mac Apple Silicon comme sur Mac Intel dès macOS 11, Sonaa Studio combine ses 46 plugins intégrés avec vos Audio Units, VST3 et CLAP.',
      sections: [
        {
          titre: 'Compatibilité macOS étendue',
          texte: 'Que vous produisiez sur un MacBook récent à puce Apple ou sur un Mac Intel sous macOS 11 et plus, la session reste identique et s’échange sans conversion avec vos collaborations sur Windows.',
        },
        {
          titre: 'Vos Audio Units, VST3 et CLAP réunis',
          texte: 'Sur Mac, Sonaa Studio charge les trois grands formats de plugins tiers : Audio Units, VST3 et CLAP. Gardez vos effets habituels et complétez-les avec les synthés et outils maison.',
        },
        {
          titre: 'Du studio au live mobile',
          texte: 'Toute la session tient dans une seule fenêtre claire, déclinée en quatre thèmes Rétro. Reliez votre compte SONAA à la première ouverture, puis emportez votre studio partout, même sans Internet.',
        },
      ],
      faq: [
        { q: 'Quelle version de macOS faut-il ?', r: 'macOS 11 ou plus récent, sur Mac Apple Silicon ou Intel.' },
        { q: 'Les Audio Units (AU) fonctionnent-ils ?', r: 'Oui, Sonaa Studio supporte Audio Units sur Mac en plus de VST3 et CLAP.' },
        { q: 'Puis-je ouvrir une session créée sur Mac sous Windows ?', r: 'Oui, Sonaa Studio tourne sur Mac et Windows avec les mêmes 46 plugins intégrés.' },
      ],
    },
    'daw-windows': {
      titreSeo: 'DAW gratuit pour Windows (bêta 2 janvier 2027) : Sonaa Studio · SONAA',
      description: 'Un DAW gratuit sur PC Windows avec 46 plugins intégrés, VST3, CLAP, synthés MPE, boîte à rythmes 64 pas, platines Decks et export WAV, AIFF et FLAC.',
      h1: 'Sonaa Studio sur Windows : un studio électronique complet et gratuit',
      chapeau: 'La bêta gratuite de Sonaa Studio sort sur PC Windows le même jour que sur Mac, le 2 janvier 2027, avec les mêmes 46 instruments et effets, vos plugins VST3 et CLAP et l’export sans perte.',
      sections: [
        {
          titre: 'Même logiciel, mêmes 46 plugins dès le jour 1',
          texte: 'Aucune fonction réservée à un seul système : la version Windows embarque Live et Track, les huit synthés, Drum Box, Cargo, Decks, Editor, les vingt-trois effets, les 301 sons et boucles et les 257 clips de l’atlas.',
        },
        {
          titre: 'VST3, CLAP et matériel MIDI',
          texte: 'Chargez vos instruments et effets VST3 et CLAP directement dans vos pistes et synchronisez vos synthés ou boîtes à rythmes matériels en MIDI sur le tempo de la session.',
        },
        {
          titre: 'Installation et export simples',
          texte: 'Le téléchargement se lance en un clic dès la sortie, avec connexion au compte SONAA à la première ouverture. À l’export, vos morceaux sortent en WAV, AIFF ou FLAC, en un fichier ou piste par piste, prêts pour le mastering ou sonaa.ca/tracks/.',
        },
      ],
      faq: [
        { q: 'La version Windows sort-elle le même jour que la version Mac ?', r: 'Oui, la bêta gratuite sort le 2 janvier 2027 sur Mac et Windows.' },
        { q: 'Quels plugins externes fonctionnent sur Windows ?', r: 'Les formats VST3 et CLAP sont pris en charge sur Windows.' },
        { q: 'Faut-il payer pour exporter en WAV ou FLAC ?', r: 'Non, les exports WAV, AIFF et FLAC (mix complet ou pistes séparées) sont inclus.' },
      ],
    },
  },
  familles: {
    synthes: {
      titreSeo: 'Les 8 synthés de Sonaa Studio : Limbo, Wave, Bass, Touch, Tandem, Vintage, Arp, Patch · SONAA',
      description: 'Découvrez les huit synthétiseurs intégrés de Sonaa Studio : tables d’ondes, FM, grains, MPE, basses prêtes en un clic, synthés d’époque et atelier modulaire.',
      h1: 'Les 8 synthés de Sonaa Studio',
      chapeau: 'Huit synthés complémentaires, du drone de dix minutes à la basse immédiate. Wave, Tandem et Touch lisent le MPE : chaque doigt a son geste.',
      faq: [
        { q: 'Quels synthés supportent le MPE ?', r: 'Wave, Tandem et Touch sont compatibles avec les claviers MPE.' },
        { q: 'Quel synthé choisir pour débuter rapidement ?', r: 'Tandem se règle en six gestes, de sombre à brillant ou de mince à gros, et Bass propose vingt styles de basses prêts en un clic.' },
      ],
    },
    batteries: {
      titreSeo: 'Les 10 batteries de Sonaa Studio : Drum Box, Cargo et 8 pièces synthétisées · SONAA',
      description: 'Drum Box (16 pistes, 64 pas), Cargo (64 pads, 37 kits) et huit synthétiseurs de batterie (Kick, Snare, Hat, Clap, Tom, Cymbal, Bell, Perc) sans sample.',
      h1: 'Les 10 plugins de batterie',
      chapeau: 'Drum Box pour séquencer vite sur seize pistes et 64 pas, Cargo pour bâtir votre kit sur 64 pads à partir de 37 kits, et huit pièces à la synthèse sans un seul sample.',
      faq: [
        { q: 'Les huit pièces de batterie utilisent-elles des samples ?', r: 'Non, Kick, Snare, Hat, Clap, Tom, Cymbal, Bell et Perc sont entièrement synthétisés.' },
        { q: 'Peut-on charger son propre instrument sur chaque pad de Cargo ?', r: 'Oui, chacun des 64 pads de Cargo accueille un instrument et ses effets.' },
      ],
    },
    platines: {
      titreSeo: 'Platines et sampling dans Sonaa Studio : Decks, Sampler, Editor, One Shot, Tuner · SONAA',
      description: 'Mixez sur deux platines dans une piste avec Decks, isolez quatre voix au tempo avec Editor et jouez vos samples dans Sampler, One Shot et Tuner.',
      h1: 'Platines et échantillonnage',
      chapeau: 'Decks pose deux platines dans une piste et enregistre votre mix dans le morceau. Editor extrait les boucles et quatre voix d’un titre entier. Sampler joue le reste au clavier.',
      faq: [
        { q: 'Peut-on isoler la voix d’un morceau dans Editor ?', r: 'Oui, Editor extrait les quatre voix d’un morceau entier et cale la boucle au tempo de la session.' },
        { q: 'Decks fonctionne-t-il en direct dans une session ?', r: 'Oui, les deux platines, le mixer et le looper vivent dans une piste et s’enregistrent dans le morceau.' },
      ],
    },
    timbre: {
      titreSeo: 'Effets de timbre de Sonaa Studio : Filter EQ, Disto, Hell, Vocoder, Resonator, Autoshift · SONAA',
      description: 'Six effets de sculpture sonore intégrés : égaliseur animé 24 filtres, saturation 22 circuits, écho de hauteur, vocoder, résonateur et correction de voix.',
      h1: 'Les 6 effets de timbre',
      chapeau: 'De l’égalisation chirurgicale en phase linéaire à la destruction sonore : chaque courbe se tire à la souris et chaque réglage suit un LFO, une enveloppe ou une autre piste.',
      faq: [
        { q: 'Combien de filtres et de circuits offrent Filter EQ et Disto ?', r: 'Filter EQ aligne 24 filtres, quatre LFO et trois modes de phase. Disto réunit trois étages et 22 circuits.' },
        { q: 'Autoshift sert-il uniquement aux voix robotiques ?', r: 'Non, il rend une voix juste, la transpose ou la pousse franchement vers l’effet robot.' },
      ],
    },
    espace: {
      titreSeo: 'Effets d’espace de Sonaa Studio : Reverb, Delay, Chorus, Phaser, Autopan, Glitch · SONAA',
      description: 'Reverb (avec gated reverb), échos de bande Delay, 6 chorus, phaser et flanger, panoramique rythmique, et Glitch pour découper le son en rythme.',
      h1: 'Les 6 effets d’espace',
      chapeau: 'Placez vos sons dans une petite pièce ou une cathédrale, figez un écho de bande calé au tempo, ou posez des blocs sur la grille de Glitch pour couper, répéter et tordre le son.',
      faq: [
        { q: 'Reverb inclut-il une gated reverb ?', r: 'Oui, en plus des espaces allant de la petite pièce à la cathédrale.' },
        { q: 'Delay se synchronise-t-il au tempo ?', r: 'Oui, les échos de bande sont calés au tempo et vont jusqu’au gel sonore.' },
      ],
    },
    dynamique: {
      titreSeo: 'Effets de dynamique de Sonaa Studio : Comp, Multiband, Punch, Duck, Gate, Clipper, Limiter · SONAA',
      description: 'Sept processeurs de dynamique : quatre compresseurs en série, multibande cinq bandes, transient shaper, sidechain Duck, gate, clipper et limiteur.',
      h1: 'Les 7 effets de dynamique',
      chapeau: 'Contrôlez l’impact, le groove et le niveau final avec des courbes lisibles à l’écran : exactement ce qui s’affiche est ce que vous entendez.',
      faq: [
        { q: 'Quel plugin utiliser pour le sidechain ?', r: 'Duck efface la basse sous le kick selon la courbe que vous dessinez.' },
        { q: 'Peut-on combiner plusieurs compresseurs dans Comp ?', r: 'Oui, Comp aligne quatre compresseurs à la suite, chacun avec son caractère.' },
      ],
    },
    outils: {
      titreSeo: 'Outils de Sonaa Studio : Notes, Scope, Utility et Patch FX · SONAA',
      description: 'Quatre outils essentiels intégrés : accords et gammes MIDI, analyseur visuel Scope, utilitaire stéréo/phase/mono et atelier d’effets modulaires Patch FX.',
      h1: 'Les 4 outils essentiels',
      chapeau: 'Ce qui accompagne chaque piste et chaque mix : générer des accords, voir son signal sous tous les angles, mettre le grave en mono et bâtir vos propres effets modulaires.',
      faq: [
        { q: 'Que montre Scope ?', r: 'L’onde, le cercle, le spectre et le relief de ce que vous entendez.' },
        { q: 'À quoi sert Patch FX ?', r: 'C’est le même atelier modulaire que Patch, dédié à la fabrication d’effets audio.' },
      ],
    },
  },
};

//ms comment : The English texts
export const STUDIO_SEO_EN: StudioSeoDict = {
  faqTitre: 'Frequently asked questions',
  faq: [
    {
      q: 'Is Sonaa Studio free?',
      r: 'Yes. The public beta of Sonaa Studio downloads directly for free starting January 2, 2027 for Mac and Windows. You link a free SONAA account once on first launch.',
    },
    {
      q: 'Which computers can run Sonaa Studio?',
      r: 'Sonaa Studio runs on Apple Silicon or Intel Macs (macOS 11 and later) and on Windows PCs. Once your account is linked through the browser, the app opens offline.',
    },
    {
      q: 'Can I load my own VST3, CLAP and Audio Units plugins?',
      r: 'Yes. Alongside its 46 built-in instruments and effects, Sonaa Studio hosts VST3 and CLAP plugins on Mac and Windows, plus Audio Units on Mac. Hardware synths and drum machines sync over MIDI.',
    },
    {
      q: 'How many built-in instruments and effects are included?',
      r: 'Forty-six in-house plugins organized in seven families: eight synths, ten drum plugins, five deck and sampling tools, six tone effects, six space effects, seven dynamics processors and four utility tools.',
    },
    {
      q: 'What is the difference between Live and Track views?',
      r: 'In Live, you launch clips and explore ideas freely. In Track, you build the song from intro to outro with automation and takes. Press Tab to switch between them without stopping playback.',
    },
    {
      q: 'Can Decks really mix inside a track?',
      r: 'Yes. Decks places two turntables, a mixer and a looper inside a track, and everything you mix is recorded into the session. Editor also splits a whole song into four stems and locks loops to tempo.',
    },
    {
      q: 'Which export and publishing formats are supported?',
      r: 'You can export WAV, AIFF and FLAC, as a single stereo mix or track by track. You can also publish straight to sonaa.ca/tracks/, public or private, with your own cover or one generated by the Retro assistant.',
    },
    {
      q: 'Which languages and themes are available?',
      r: 'Sonaa Studio comes in English, French and Spanish. Four Retro themes change the look of the entire session without stopping the music: Brown and ribbon, Night blue, Cream and Fir green.',
    },
  ],
  explorerTitre: 'Seven families and all 46 plugins',
  explorerTexte: 'Every family and every plugin has its own page with its real interface and its role inside the studio.',
  guidesTitre: 'Sonaa Studio guides',
  guidesTexte: 'Everything about electronic music production, plugin formats, drums, decks, and Mac or Windows compatibility.',
  retourStudio: 'Back to Sonaa Studio',
  toutesFamilles: 'All 7 plugin families',
  memeFamille: 'In the same family',
  guidesLies: 'Related guides',
  stylesLies: 'Atlas styles to explore',
  pluginsInclus: 'Featured plugins',
  voirFiche: 'View page',
  filArianeLabel: 'Breadcrumb',
  ficheTitre: 'Inside Sonaa Studio',
  ficheFamille: 'Family',
  ficheSystemes: 'Systems',
  ficheSystemesVal: 'Apple Silicon or Intel Mac (macOS 11+) and Windows PC',
  fichePlugins: 'External plugins',
  fichePluginsVal: 'VST3 and CLAP, plus Audio Units on Mac, and hardware MIDI',
  ficheExport: 'Export and sharing',
  ficheExportVal: 'WAV, AIFF and FLAC (mix or stems), direct publish to sonaa.ca/tracks/',
  ficheLangues: 'Languages and themes',
  ficheLanguesVal: 'English, French and Spanish, four Retro themes',
  ficheDispo: 'Availability',
  ficheDispoVal: 'Free beta on January 2, 2027 for Mac and Windows',
  pluginTitreSeo: (nom, famille) => `${nom}: ${famille.toLowerCase()} plugin in Sonaa Studio · SONAA`,
  pluginDescription: (nom, desc, famille) => `${nom} (${famille}) in Sonaa Studio: ${desc} Included in the free Mac and Windows beta on January 2, 2027.`,
  pluginSousTitre: (nom, famille) => `${nom} is part of the ${famille} family in Sonaa Studio.`,
  guides: {
    'daw-gratuit': {
      titreSeo: 'Sonaa Studio: free DAW for Mac and Windows (beta Jan 2, 2027) · SONAA',
      description: 'Meet Sonaa Studio, a free DAW entering beta on January 2, 2027 for Mac and Windows: 46 built-in plugins, VST3, CLAP, Audio Units, clips and arrangement.',
      h1: 'A free DAW for Mac and Windows in a single window',
      chapeau: 'Sonaa Studio launches its free beta on January 2, 2027. Open a full session right away with 46 built-in instruments and effects, 301 sounds and loops, and support for your VST3, CLAP and Audio Units plugins.',
      sections: [
        {
          titre: 'Everything you need to finish a track',
          texte: 'Instead of a stripped-down trial, the beta ships with all eight synths, Drum Box, Cargo, Decks and twenty-three effects inside one install. All 301 included sounds and loops are played by Sonaa Studio’s own instruments.',
        },
        {
          titre: 'From first clip to final export',
          texte: 'Live view is made for looping and sketching ideas. Track view arranges the song from intro to outro with automation and takes. Export in WAV, AIFF or FLAC, stereo or track by track, or publish directly to sonaa.ca/tracks/.',
        },
        {
          titre: 'One free account, no password inside the app',
          texte: 'Download the beta in one click with no sign-up gate on the site, then link the app through your browser on first launch. Your password never touches the desktop software, and once linked, Sonaa Studio opens offline.',
        },
      ],
      faq: [
        { q: 'Does the beta cost anything?', r: 'No, the January 2, 2027 beta is completely free on Mac and Windows.' },
        { q: 'Is audio export restricted?', r: 'No, you can export WAV, AIFF and FLAC as a single mix or track by track.' },
        { q: 'Can I use it offline?', r: 'Yes, once your SONAA account is linked on first launch, it opens without Internet.' },
      ],
    },
    'logiciel-electro': {
      titreSeo: 'All-in-one electronic music production software: Sonaa Studio · SONAA',
      description: 'Built for electronic music: 46 in-house plugins, clips for all 257 atlas styles, hardware MIDI sync, and lossless WAV, AIFF and FLAC export.',
      h1: 'Software built for electronic music production',
      chapeau: 'From ten-minute evolving drones to club kicks made from scratch, Sonaa Studio keeps sketching, arranging, mixing and publishing inside one focused window.',
      sections: [
        {
          titre: 'All 257 atlas styles ready as clips',
          texte: 'The SONAA atlas maps the history, BPM and drum patterns of 257 electronic genres. Inside Sonaa Studio, those same styles appear as clips ready to drop into a track, from drums to ambience.',
        },
        {
          titre: 'Synthesis, sampling and external hardware',
          texte: 'Wave blends wavetables, FM, samples and grains across four oscillators. Tandem keeps everything in one view. Your hardware synths and drum machines play over MIDI, locked to the session clock.',
        },
        {
          titre: 'Made for both studio and live performance',
          texte: 'Switch between Live and Track views with Tab without interrupting playback. Four Retro themes (Brown and ribbon, Night blue, Cream, Fir green) adapt the screen to bright rooms or dark booths.',
        },
      ],
      faq: [
        { q: 'Does it sync with hardware synths and drum machines?', r: 'Yes, external gear plays over MIDI in time with the session.' },
        { q: 'What languages does it support?', r: 'English, French and Spanish.' },
        { q: 'Can I publish finished tracks straight from the app?', r: 'Yes, to sonaa.ca/tracks/, public or private, with your cover or a local Retro cover.' },
      ],
    },
    'clips-arrangement': {
      titreSeo: 'Clip launcher and arrangement DAW: Live and Track · SONAA',
      description: 'Sketch with clips in Live view and arrange in Track view. Press Tab in Sonaa Studio to jump between both workflows without stopping the music.',
      h1: 'Clip launching and full arrangement in one session',
      chapeau: 'In Sonaa Studio, sketching and finishing stay connected. Live and Track share the same tracks, and Tab switches between them instantaneously while audio keeps playing.',
      sections: [
        {
          titre: 'Live view for fast sketching',
          texte: 'Trigger loops and patterns in a grid. Start with any of the 257 style clips from the atlas or load your own loops, test combinations, and tweak parameters on the fly.',
        },
        {
          titre: 'Track view for intro-to-outro structure',
          texte: 'Move to Track view whenever the idea clicks. Lay out clips across the timeline, record takes, and draw automation curves that carry the track from start to finish.',
        },
        {
          titre: 'Direct modulation on every effect',
          texte: 'Every control across the twenty-three effects can follow an LFO, an envelope or another track. The curve drawn on screen always matches what you hear.',
        },
      ],
      faq: [
        { q: 'Does audio stop when switching between Live and Track?', r: 'No, Tab switches instantly while playback keeps running.' },
        { q: 'Are starter clips included?', r: 'Yes, 301 sounds and loops plus clips covering all 257 styles of the SONAA atlas.' },
        { q: 'Can I record takes and automation?', r: 'Yes, Track view supports takes and full timeline automation.' },
      ],
    },
    'plugins-integres': {
      titreSeo: '46 built-in synths, drums, decks and effects · Sonaa Studio · SONAA',
      description: 'Full breakdown of the 46 plugins inside Sonaa Studio: 8 synths, 10 drum plugins, 5 deck and sampling tools, and 23 visual effects.',
      h1: '46 in-house instruments and effects included by default',
      chapeau: 'No scattered installers to maintain: every plugin in Sonaa Studio shares the same visual clarity, the four Retro themes, and direct modulation on every parameter.',
      sections: [
        {
          titre: 'Eight synths and ten drum instruments',
          texte: 'From Limbo’s evolving drones to Patch’s modular audio-reactive playground, alongside Wave, Bass, Touch, Tandem, Vintage and Arp, the synth lineup covers every role. Drum Box and Cargo sit next to eight synthesized drum pieces.',
        },
        {
          titre: 'Five deck and sampling plugins',
          texte: 'Decks embeds two turntables and a mixer inside a track. Editor splits a whole song into four stems locked to tempo. Sampler, One Shot and Tuner round out sampling and playback.',
        },
        {
          titre: 'Twenty-three hands-on effects',
          texte: 'Tone (Filter EQ, Disto, Hell, Vocoder, Resonator, Autoshift), Space (Reverb, Delay, Chorus, Phaser, Autopan, Glitch), Dynamics (Comp, Multiband, Punch, Duck, Gate, Clipper, Limiter) and Tools (Notes, Scope, Utility, Patch FX) all respond directly to mouse drag.',
        },
      ],
      faq: [
        { q: 'Are all 46 plugins included for free?', r: 'Yes, all 46 come bundled in the free beta on January 2, 2027.' },
        { q: 'Can I modulate effect controls?', r: 'Yes, any effect setting can follow an LFO, an envelope or another track.' },
        { q: 'Do the drum pieces rely on samples?', r: 'No, Kick, Snare, Hat, Clap, Tom, Cymbal, Bell and Perc are fully synthesized without samples.' },
      ],
    },
    'vst3-clap-au': {
      titreSeo: 'VST3, CLAP and Audio Units DAW: Sonaa Studio · SONAA',
      description: 'Run your VST3, CLAP and Audio Units (Mac) plugins in Sonaa Studio alongside 46 built-in instruments and effects plus hardware MIDI.',
      h1: 'Bring your VST3, CLAP and Audio Units plugins into Sonaa Studio',
      chapeau: 'Keep the tools you already love: Sonaa Studio loads VST3 and CLAP plugins on Mac and Windows, plus Audio Units on Mac, right next to its 46 built-in plugins.',
      sections: [
        {
          titre: 'Open and industry-standard formats',
          texte: 'VST3 covers the widest catalog of commercial and free plugins. CLAP delivers a modern open format built for efficiency and modulation. Mac users also get native Audio Units support.',
        },
        {
          titre: 'Mix internal and third-party chains freely',
          texte: 'Route a third-party synth through Sonaa Studio’s Filter EQ, Disto or Reverb, or finish an external bus with Comp, Clipper and Limiter. Everything exports cleanly to WAV, AIFF or FLAC.',
        },
        {
          titre: 'Hardware MIDI right alongside software',
          texte: 'Sequence your external synths and drum machines over MIDI locked to the session clock. Note: VST is a registered trademark of Steinberg Media Technologies GmbH.',
        },
      ],
      faq: [
        { q: 'Which third-party plugin formats are supported?', r: 'VST3 and CLAP on Mac and Windows, plus Audio Units on Mac.' },
        { q: 'Can internal and external plugins share a track?', r: 'Yes, you can freely combine built-in and third-party plugins on any track.' },
        { q: 'Are third-party plugins rendered on export?', r: 'Yes, WAV, AIFF and FLAC export renders either the full mix or individual tracks.' },
      ],
    },
    'boite-a-rythmes': {
      titreSeo: 'Drum machine and synthesized drums inside a DAW: Drum Box & Cargo · SONAA',
      description: 'Program rhythms with Drum Box (16 tracks, 64 steps), Cargo (64 pads, 37 kits) and 8 sample-free drum synths inside Sonaa Studio.',
      h1: 'Drum Box, Cargo and eight sample-free drum synths',
      chapeau: 'Rhythm drives electronic music. Sonaa Studio packs a 16-track, 64-step drum machine, a 64-pad modular kit rack, and eight synthesized drum instruments into the same session.',
      sections: [
        {
          titre: 'Drum Box: 16 tracks, 64 steps, eight effects',
          texte: 'Built to lock in grooves fast, Drum Box pairs sixteen tracks and 64 steps with style-sorted kits and eight integrated effects, from tight four-on-the-floor techno to broken beats.',
        },
        {
          titre: 'Cargo: build any kit across 64 pads',
          texte: 'Load whatever instrument and effects you want on each of Cargo’s sixty-four pads. Start from 37 included kits or assemble your own hybrid percussion instrument.',
        },
        {
          titre: 'Eight individual pieces, zero samples',
          texte: 'Kick, Snare, Hat, Clap, Tom, Cymbal, Bell and Perc can each sit on their own track. Every hit is synthesized live so pitch, snap and decay stay fluid and clean.',
        },
      ],
      faq: [
        { q: 'How many tracks and steps does Drum Box have?', r: 'Sixteen tracks, 64 steps, eight built-in effects and kits grouped by style.' },
        { q: 'How many kits ship with Cargo?', r: 'Cargo starts from 37 kits and offers 64 pads that each hold an instrument and its effects.' },
        { q: 'Can I load Kick or Snare individually?', r: 'Yes, all eight drum synths work standalone on any track.' },
      ],
    },
    'platines-dj': {
      titreSeo: 'DJ decks inside a DAW: Decks, Editor and Sampler · SONAA',
      description: 'Mix two turntables inside a track with Decks, extract four stems locked to tempo in Editor, and slice samples across your keys in Sampler.',
      h1: 'Two DJ decks and sampling built right into your track',
      chapeau: 'No need to bounce loops into another app just to test a transition. Decks, Editor, Sampler, One Shot and Tuner bring DJ culture directly inside your production workflow.',
      sections: [
        {
          titre: 'Decks: two turntables, mixer and looper',
          texte: 'Drop Decks onto a track to blend two tunes, loop sections, and record every move directly into the arrangement.',
        },
        {
          titre: 'Editor: four stems and tempo-synced loops',
          texte: 'Load a full track in Editor to grab its loop and work with its four separated stems, automatically synced to the session tempo.',
        },
        {
          titre: 'Sampler, One Shot and Tuner',
          texte: 'Play a sound across the keyboard or slice it up with Sampler. Add quick impact with One Shot’s nine effects, or audition your playlists right inside a track using Tuner.',
        },
      ],
      faq: [
        { q: 'Does Decks record my mix into the song?', r: 'Yes, whatever you mix on the two decks is recorded straight into the track.' },
        { q: 'Can Editor pull out stems?', r: 'Yes, it separates a whole song into four stems and matches its loop to the session tempo.' },
        { q: 'Can Sampler slice loops across the keyboard?', r: 'Yes, it plays a sound in one shot or cut into playable slices.' },
      ],
    },
    'synthes-mpe': {
      titreSeo: 'MPE synths and modular DAW: Wave, Touch and Patch · SONAA',
      description: 'Play expressively with MPE on Wave, Tandem and Touch, shape evolving drones in Limbo, and wire instruments plus reactive visuals in Patch.',
      h1: 'MPE synthesis, evolving drones and modular design',
      chapeau: 'From instant analog-style patches to experimental modular rigs, Sonaa Studio’s eight synths span subtractive, wavetable, FM, granular, MPE and modular synthesis.',
      sections: [
        {
          titre: 'Per-finger expression on Wave, Tandem and Touch',
          texte: 'Wave (four oscillators, 245 wavetables, FM, samples and grains), Tandem (two oscillators, two filters) and Touch all support MPE. Touch also plays comfortably on a standard keyboard.',
        },
        {
          titre: 'Patch and Patch FX: build custom instruments and effects',
          texte: 'Wire modules together inside Patch to invent your own instrument, all the way to visuals that react to the audio. Patch FX brings that same modular workshop to effect design.',
        },
        {
          titre: 'Limbo, Vintage, Bass and Arp',
          texte: 'Limbo creates pads and drones that drift for minutes. Vintage gathers six classic-era synths. Bass ships twenty instant bass styles, and Arp turns any held chord into a full sequence.',
        },
      ],
      faq: [
        { q: 'Which Sonaa Studio synths read MPE?', r: 'Wave, Tandem and Touch all support MPE keyboards.' },
        { q: 'Can Patch generate audio-reactive visuals?', r: 'Yes, you can wire modules all the way to visuals that move with the sound.' },
        { q: 'Do I need an MPE controller for Touch?', r: 'No, Touch is made for MPE keyboards but also plays without one.' },
      ],
    },
    'techno-house': {
      titreSeo: 'Producing techno and house with Sonaa Studio · SONAA',
      description: 'Synthesized kicks, 16-track Drum Box, 20-style Bass, Duck sidechain, 24-filter equalizer and style clips for techno and house production.',
      h1: 'Produce techno and house from first groove to club master',
      chapeau: 'From hypnotic minimal and dub techno to classic house and acid basslines, Sonaa Studio puts core club production tools inside one uncluttered window.',
      sections: [
        {
          titre: 'Kick and bass that lock together',
          texte: 'Build your kick in four layers in Kick, and draw its pitch and volume right on the wave. Pair it with Bass (twenty ready-made styles) and let Duck carve space underneath using a custom curve.',
        },
        {
          titre: 'Keep long arrangements alive',
          texte: 'Filter EQ packs 24 filters, four LFOs and three phase modes to keep chords and hats moving. Disto stacks three stages and 22 circuits from warm drive to harsh grit, backed by Delay and Reverb.',
        },
        {
          titre: 'Start from authentic atlas grooves',
          texte: 'Check BPM ranges, lineage and drum patterns for every house and techno subgenre in the SONAA atlas, then drag matching clips straight into Live view.',
        },
      ],
      faq: [
        { q: 'How do I set up kick/bass sidechain?', r: 'Use Duck: draw the exact curve that pulls the bass down under each kick hit.' },
        { q: 'Does it work well for live techno sets?', r: 'Yes, Live view triggers clips and Tab flips to Track without stopping the music.' },
        { q: 'Can I keep the low end in mono?', r: 'Yes, Utility handles width, phase, gain and mono bass.' },
      ],
    },
    'drum-and-bass': {
      titreSeo: 'Producing drum and bass and bass music with Sonaa Studio · SONAA',
      description: 'Slice breaks in Sampler, shape subs in Bass, add impact with Punch and Disto, and control loud mixes using Multiband, Clipper and Limiter.',
      h1: 'Produce drum and bass and heavy bass music',
      chapeau: 'Crisp transients, tight low end and sliced breaks: Sonaa Studio packs the sampling and dynamics tools modern bass music demands.',
      sections: [
        {
          titre: 'Slice breakbeats and dial in subs',
          texte: 'Cut any drum loop into playable slices with Sampler, or layer hits across Drum Box and Cargo. Bass offers twenty low-end styles stretching up to dubstep.',
        },
        {
          titre: 'Push grit and transient snap',
          texte: 'Disto moves from warm tube saturation to wrecked harmonics across three stages and 22 circuits. Punch dials attack and tail while Hell delivers pitch-shifting echoes.',
        },
        {
          titre: 'Keep headroom under control',
          texte: 'Comp stacks four compressors in series. Multiband splits processing across five draggable bands. Clipper shaves peaks cleanly before Limiter, while Scope shows wave, circle, spectrum and relief.',
        },
      ],
      faq: [
        { q: 'Can I chop breakbeats in Sonaa Studio?', r: 'Yes, Sampler cuts any audio file into slices playable from your keyboard.' },
        { q: 'Are a clipper and multiband compressor included?', r: 'Yes, Clipper, 5-band Multiband, 4-stage Comp and Limiter are all built in.' },
        { q: 'Can I inspect phase and sub spectrum?', r: 'Yes, Utility enforces mono bass and Scope displays wave, circle, spectrum and relief.' },
      ],
    },
    'daw-mac': {
      titreSeo: 'Free DAW for Apple Silicon and Intel Mac (macOS 11+) · SONAA',
      description: 'Sonaa Studio runs on Apple Silicon and Intel Macs (macOS 11+). Free beta launching January 2, 2027 with Audio Units, VST3, CLAP and 46 built-in plugins.',
      h1: 'Sonaa Studio for Mac: Apple Silicon, Intel and Audio Units',
      chapeau: 'Built for both Apple Silicon and Intel Macs running macOS 11 or later, Sonaa Studio pairs 46 built-in plugins with your Audio Units, VST3 and CLAP collection.',
      sections: [
        {
          titre: 'Wide macOS support',
          texte: 'Whether you work on a recent Apple Silicon laptop or an Intel Mac on macOS 11+, sessions stay consistent and cross-platform with Windows collaborators.',
        },
        {
          titre: 'Audio Units, VST3 and CLAP together',
          texte: 'On Mac, Sonaa Studio hosts all three major plugin formats so your existing libraries sit right next to the 46 built-in synths, drums and effects.',
        },
        {
          titre: 'Studio-ready and offline-capable',
          texte: 'Everything lives inside one clean window with four Retro themes. Link your free SONAA account once in the browser, then open your studio anywhere without Internet.',
        },
      ],
      faq: [
        { q: 'Which macOS version is required?', r: 'macOS 11 or later on Apple Silicon or Intel Macs.' },
        { q: 'Are Audio Units (AU) supported?', r: 'Yes, alongside VST3 and CLAP on Mac.' },
        { q: 'Are Mac sessions compatible with Windows?', r: 'Yes, both platforms run the exact same 46 built-in plugins.' },
      ],
    },
    'daw-windows': {
      titreSeo: 'Free DAW for Windows (beta January 2, 2027): Sonaa Studio · SONAA',
      description: 'A free Windows DAW with 46 built-in plugins, VST3, CLAP, MPE synths, 64-step Drum Box, Decks DJ turntables and lossless WAV, AIFF and FLAC export.',
      h1: 'Sonaa Studio for Windows: a complete free electronic studio',
      chapeau: 'The free beta lands on Windows PC on the exact same day as Mac, January 2, 2027, bringing all 46 built-in instruments and effects, VST3 and CLAP hosting, and lossless export.',
      sections: [
        {
          titre: 'Full feature parity from day one',
          texte: 'Nothing is held back: the Windows version ships Live and Track views, all eight synths, Drum Box, Cargo, Decks, Editor, twenty-three effects, 301 sounds and loops, and all 257 atlas clips.',
        },
        {
          titre: 'VST3, CLAP and hardware MIDI',
          texte: 'Load your VST3 and CLAP plugins on any track and sync hardware synths and drum machines over MIDI locked to session tempo.',
        },
        {
          titre: 'Clean setup and unrestricted export',
          texte: 'Download in one click when the beta opens, and link your free SONAA account on first launch. Export full mixes or individual stems as WAV, AIFF or FLAC, or publish straight to sonaa.ca/tracks/.',
        },
      ],
      faq: [
        { q: 'Does Windows launch the same day as Mac?', r: 'Yes, the free beta launches on January 2, 2027 for both Mac and Windows.' },
        { q: 'Which plugin formats run on Windows?', r: 'VST3 and CLAP are supported on Windows.' },
        { q: 'Is lossless export free?', r: 'Yes, WAV, AIFF and FLAC export (stereo or stems) is included.' },
      ],
    },
  },
  familles: {
    synthes: {
      titreSeo: '8 built-in synths in Sonaa Studio: Limbo, Wave, Bass, Touch, Tandem, Vintage, Arp, Patch · SONAA',
      description: 'Explore all eight synthesizers inside Sonaa Studio: wavetables, FM, granular, MPE, one-click bass styles, vintage emulations and modular visuals.',
      h1: 'The 8 synths of Sonaa Studio',
      chapeau: 'Eight focused synths, from ten-minute evolving drones to instant club basses. Wave, Tandem and Touch support MPE for per-finger expression.',
      faq: [
        { q: 'Which synths support MPE?', r: 'Wave, Tandem and Touch all read MPE keyboards.' },
        { q: 'Which synth is fastest for dialing in a sound?', r: 'Tandem is shaped with six gestures, from dark to bright or thin to big, and Bass delivers twenty styles in one click.' },
      ],
    },
    batteries: {
      titreSeo: '10 drum plugins in Sonaa Studio: Drum Box, Cargo and 8 synthesized pieces · SONAA',
      description: 'Drum Box (16 tracks, 64 steps), Cargo (64 pads, 37 kits) and eight sample-free drum synths (Kick, Snare, Hat, Clap, Tom, Cymbal, Bell, Perc).',
      h1: 'The 10 drum plugins',
      chapeau: 'Drum Box for fast 16-track sequencing, Cargo for building custom 64-pad kits from 37 starters, and eight synthesized pieces with zero samples.',
      faq: [
        { q: 'Do the eight drum pieces use samples?', r: 'No, Kick, Snare, Hat, Clap, Tom, Cymbal, Bell and Perc are fully synthesized.' },
        { q: 'Can every Cargo pad hold its own instrument?', r: 'Yes, each of Cargo’s 64 pads loads an instrument and its effects.' },
      ],
    },
    platines: {
      titreSeo: 'Decks and sampling in Sonaa Studio: Decks, Sampler, Editor, One Shot, Tuner · SONAA',
      description: 'Mix two turntables inside a track with Decks, isolate four stems locked to tempo in Editor, and slice samples in Sampler, One Shot and Tuner.',
      h1: 'Decks and sampling',
      chapeau: 'Decks drops two turntables inside a track and records your mix into the song. Editor pulls loops and four stems from a full track. Sampler plays the rest on the keys.',
      faq: [
        { q: 'Can Editor extract stems from a song?', r: 'Yes, it separates four stems and locks loops to your session tempo.' },
        { q: 'Does Decks record straight into the arrangement?', r: 'Yes, both turntables, the mixer and the looper live on a track and record into the song.' },
      ],
    },
    timbre: {
      titreSeo: 'Tone effects in Sonaa Studio: Filter EQ, Disto, Hell, Vocoder, Resonator, Autoshift · SONAA',
      description: 'Six tone-shaping effects: 24-filter animated EQ, 22-circuit distortion, pitch-shifting echo, vocoder, resonator and vocal tuning.',
      h1: 'The 6 tone effects',
      chapeau: 'From surgical phase-aware filtering to wrecked harmonics: every curve drags directly with the mouse and follows LFOs, envelopes or other tracks.',
      faq: [
        { q: 'How many filters and circuits do Filter EQ and Disto include?', r: 'Filter EQ packs 24 filters, four LFOs and three phase modes. Disto offers three stages and 22 circuits.' },
        { q: 'Can Autoshift do subtle tuning as well as robot voices?', r: 'Yes, it keeps a voice in tune, transposes it, or pushes it into full robotic territory.' },
      ],
    },
    espace: {
      titreSeo: 'Space effects in Sonaa Studio: Reverb, Delay, Chorus, Phaser, Autopan, Glitch · SONAA',
      description: 'Reverb (including gated reverb), tempo-synced tape Delay, six chorus machines, phaser/flanger, tempo autopan, and Glitch to chop sound in time.',
      h1: 'The 6 space effects',
      chapeau: 'Move sounds from tight rooms to cathedrals, freeze tempo-synced tape echoes, or drop blocks on the Glitch grid to cut, repeat and bend the sound.',
      faq: [
        { q: 'Does Reverb include gated reverb?', r: 'Yes, alongside rooms ranging from tight spaces to cathedrals.' },
        { q: 'Is Delay tempo-synced?', r: 'Yes, its tape echoes lock to session tempo and stretch all the way to freeze.' },
      ],
    },
    dynamique: {
      titreSeo: 'Dynamics effects in Sonaa Studio: Comp, Multiband, Punch, Duck, Gate, Clipper, Limiter · SONAA',
      description: 'Seven dynamics processors: four compressors in series, 5-band multiband, transient shaper, Duck sidechain, gate, clipper and ceiling limiter.',
      h1: 'The 7 dynamics effects',
      chapeau: 'Shape impact, groove and final loudness with responsive curves where what you see on screen is exactly what you hear.',
      faq: [
        { q: 'Which plugin handles sidechain ducking?', r: 'Duck pulls the bass aside under the kick along the exact curve you draw.' },
        { q: 'How many compressors live inside Comp?', r: 'Four compressors in a row, each with its own character.' },
      ],
    },
    outils: {
      titreSeo: 'Essential tools in Sonaa Studio: Notes, Scope, Utility and Patch FX · SONAA',
      description: 'Four everyday tools: MIDI chords and scales, visual Scope analyzer, stereo/phase/mono Utility and modular effect workshop Patch FX.',
      h1: 'The 4 essential tools',
      chapeau: 'The backbone of every track and mix: build chords, inspect audio visually, keep bass mono and patch your own custom effects.',
      faq: [
        { q: 'What does Scope display?', r: 'Wave, circle, spectrum and relief views of what you hear.' },
        { q: 'What is Patch FX?', r: 'The same modular workshop as Patch, built specifically for creating audio effects.' },
      ],
    },
  },
};
