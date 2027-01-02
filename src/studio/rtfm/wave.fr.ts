/* LE GUIDE DE WAVE, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/wave.json), jamais recopies ici. */

import { WAVE_AFFICHE, WAVE_PRESETS, WAVE_REGLAGES } from './wave.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Wave, in French
export const WAVE_FR: Guide = {
  titreSeo: 'Wave, le guide complet : le synthé à tables d’ondes · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Wave : 245 tables d’ondes en relief 3D, samples et grains, FM, filtres, LFO à relier, cinq « comment faire » et 194 sons à écouter.',
  affiche: WAVE_AFFICHE,
  slogan: 'Le son en relief.',
  phrase: 'Une table d’ondes, c’est un paysage. Wave te le montre en 3D, et tu te promènes dedans.',
  vedette: {
    id: 'p-growler',
    nom: 'Écouter Growler',
    mot: 'Le son avec lequel Wave arrive.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Pose-le, joue, tire le relief.',
      blocs: [
        { type: 'film', src: 'relief', alt: 'Growler joue : la crête blanche avance dans le relief', mesure: [1600, 434] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Wave. Glisse-le sur une piste MIDI.'],
            ['Choisis un son', 'Deux menus dans la barre : la famille, puis le son.'],
            ['Tire le relief', 'De côté : le timbre change. C’est Position.'],
            ['Tire un geste', 'Sombre ou brillant, court ou long. Six mots suffisent.'],
          ],
        },
        { type: 'astuce', texte: 'Perdu ? Clique Hasard : il croise deux sons de la même famille. Cmd Z rend le tien.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'De gauche à droite, comme le son.',
      blocs: [
        {
          type: 'texte',
          p: ['Quatre oscillateurs font le son. Le relief montre celui que tu choisis. À droite, les gestes et six cases à ouvrir.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'La face de Wave numérotée : sons, oscillateurs, table, relief, réglette, gestes, cases, hasard',
          mesure: [2480, 672],
          zones: [
            { nom: 'Les sons', texte: 'La famille, puis le son.', chapitre: 'sons', repere: [38, 3.5] },
            { nom: 'A, B, C, D', texte: 'Un + en allume un de plus.', chapitre: 'melange', repere: [8, 42] },
            { nom: 'La table', texte: '245, en 14 familles.', chapitre: 'relief', repere: [31, 13] },
            { nom: 'Le relief', texte: 'La crête blanche, c’est ce qu’on entend.', chapitre: 'relief', repere: [31, 48] },
            { nom: 'La réglette', texte: 'Position. La bande : où l’emmène un LFO.', chapitre: 'relief', repere: [31, 94] },
            { nom: 'Six gestes', texte: 'Tout le son d’un coup.', chapitre: 'gestes', repere: [73, 31] },
            { nom: 'Six cases', texte: 'Un clic ouvre la page.', chapitre: 'filtre', repere: [52, 75] },
            { nom: 'Espace', texte: 'Chorus, delay, réverbe.', chapitre: 'espace', repere: [95.5, 75] },
            { nom: 'Hasard', texte: 'Un son neuf, jamais muet.', chapitre: 'gestes', repere: [97, 3.5] },
          ],
        },
      ],
    },
    {
      id: 'relief',
      court: 'Relief',
      titre: 'Le relief',
      slogan: 'Une crête, une onde.',
      blocs: [
        { type: 'film', src: 'position', alt: 'Position va d’un bout à l’autre de la table Vowels', mesure: [1600, 434] },
        {
          type: 'texte',
          p: ['Une table, c’est une suite d’ondes rangées l’une derrière l’autre. Position dit laquelle tu entends. Bouge-la, le son parle.'],
        },
        {
          type: 'sons',
          titre: 'La même table, Growl',
          sons: [
            { id: 'o-debut', nom: '0 %', mot: 'La première onde.' },
            { id: 'o-milieu', nom: '50 %', mot: 'Au milieu.' },
            { id: 'o-fin', nom: '100 %', mot: 'La dernière.' },
            { id: 'o-voyage', nom: 'En voyage', mot: 'Un LFO s’y promène.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tirer de côté', 'Position.'],
            ['Tirer de haut en bas', 'Warp, s’il y en a un. Sinon le volume.'],
            ['La molette', 'Tourne le paysage.'],
            ['Clic droit', 'Choisir la table, ou un autre dessin.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Une table par famille',
          sons: [
            { id: 'tab-saw-square', nom: 'Saw Square', mot: 'Basics.' },
            { id: 'tab-eighties-poly', nom: 'Eighties Poly', mot: 'Vintage.' },
            { id: 'tab-gospel', nom: 'Gospel', mot: 'Harmonics.' },
            { id: 'tab-fm-glass', nom: 'FM Glass', mot: 'FM.' },
            { id: 'tab-vowels', nom: 'Vowels', mot: 'Formants.' },
            { id: 'tab-phaser-saw', nom: 'Phaser Saw', mot: 'Filters.' },
            { id: 'tab-sync-saw', nom: 'Sync Saw', mot: 'Sync.' },
            { id: 'tab-tear', nom: 'Tear', mot: 'Distortion.' },
            { id: 'tab-cello', nom: 'Cello', mot: 'Instruments.' },
            { id: 'tab-gamelan', nom: 'Gamelan', mot: 'Metal.' },
            { id: 'tab-chip-arp', nom: 'Chip Arp', mot: 'Digital.' },
            { id: 'tab-fractal', nom: 'Fractal', mot: 'Complex.' },
            { id: 'tab-reese', nom: 'Reese', mot: 'Bass.' },
            { id: 'tab-radio', nom: 'Radio', mot: 'Noise.' },
          ],
        },
        {
          type: 'comment',
          titre: 'Warp : tordre l’onde',
          src: 'case-osc-a',
          alt: 'La page d’un oscillateur : Table, Warp, potards et enveloppe',
          mesure: [2480, 672],
          pas: [
            ['Ouvre', 'Clique un oscillateur, sa page arrive.'],
            ['Choisis', 'Un Warp dans la liste, puis dose-le.'],
            ['Écoute', 'La même onde, et Warp qui monte et descend.'],
          ],
          sons: [
            { id: 'wa-off', nom: 'Off', mot: 'Telle quelle.' },
            { id: 'wa-sync', nom: 'Sync', mot: 'Elle repart trop tôt : ça crie.' },
            { id: 'wa-formant', nom: 'Formant', mot: 'Une bouche.' },
            { id: 'wa-pulse', nom: 'Pulse', mot: 'Plus mince.' },
            { id: 'wa-bend', nom: 'Bend', mot: 'Penchée.' },
            { id: 'wa-fold', nom: 'Fold', mot: 'Repliée sur elle-même.' },
            { id: 'wa-crush', nom: 'Crush', mot: 'En marches.' },
            { id: 'wa-noise', nom: 'Noise', mot: 'Elle s’effrite.' },
          ],
        },
        { type: 'astuce', texte: 'Tu as une table à toi ? Lâche le fichier sur un oscillateur.' },
      ],
    },
    {
      id: 'matiere',
      court: 'Samples',
      titre: 'Samples et grains',
      slogan: 'Un vrai son à la place de l’onde.',
      blocs: [
        { type: 'image', src: 'case-sample', alt: 'Un piano lu comme un sample', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Chaque oscillateur lit une table, un sample ou des grains. Seize sons sont fournis, ou lâche le tien : il joue juste sur tout le clavier.'],
        },
        {
          type: 'sons',
          titre: 'Les seize',
          sons: [
            { id: 'sa-choir', nom: 'Choir' },
            { id: 'sa-voice', nom: 'Voice' },
            { id: 'sa-whisper', nom: 'Whisper' },
            { id: 'sa-strings', nom: 'Strings' },
            { id: 'sa-cello', nom: 'Cello' },
            { id: 'sa-flute', nom: 'Flute' },
            { id: 'sa-piano', nom: 'Piano' },
            { id: 'sa-music-box', nom: 'Music Box' },
            { id: 'sa-glass', nom: 'Glass' },
            { id: 'sa-gong', nom: 'Gong' },
            { id: 'sa-rain', nom: 'Rain' },
            { id: 'sa-vinyl', nom: 'Vinyl' },
            { id: 'sa-wind', nom: 'Wind' },
            { id: 'sa-tape-chord', nom: 'Tape Chord' },
            { id: 'sa-modem', nom: 'Modem' },
            { id: 'sa-drum-loop', nom: 'Drum Loop' },
          ],
        },
        {
          type: 'comment',
          titre: 'Grains : la même voix, en morceaux',
          src: 'case-grains',
          alt: 'Une voix en grains',
          mesure: [2480, 672],
          pas: [],
          sons: [
            { id: 'gr-sample', nom: 'Sample', mot: 'Entière.' },
            { id: 'gr-gros', nom: 'Gros grains', mot: 'Size 220 ms : on la reconnaît.' },
            { id: 'gr-petits', nom: 'Petits grains', mot: 'Size 22 ms : elle bourdonne.' },
            { id: 'gr-gel', nom: 'Gelée', mot: 'Speed à 0 : elle ne finit jamais.' },
            { id: 'gr-nuage', nom: 'Nuage', mot: 'Spray, Tune et Width en haut.' },
          ],
        },
        { type: 'astuce', texte: 'Un fichier à toi fait 60 secondes au plus. Root dit sa note d’origine.' },
      ],
    },
    {
      id: 'melange',
      court: 'FM',
      titre: 'À quatre',
      slogan: 'Côte à côte, ou l’un dans l’autre.',
      blocs: [
        {
          type: 'sons',
          titre: 'Ajouter',
          sons: [
            { id: 'mix-un', nom: 'A seul' },
            { id: 'mix-deux', nom: 'A + B', mot: 'B désaccordé : Fine 12.' },
            { id: 'mix-sub', nom: 'A + B + C', mot: 'C : Sub, une octave dessous.' },
            { id: 'mix-quatre', nom: 'Les quatre', mot: 'D : un chœur par-dessus.' },
          ],
        },
        { type: 'image', src: 'case-matrice', alt: 'La matrice : en haut les montages tout faits, en dessous la FM, à droite les liaisons', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['FM : un oscillateur en secoue un autre très vite. Page Matrice, onze montages tout faits ; un clic en pose un. Une case dit combien B secoue A.'],
        },
        {
          type: 'sons',
          titre: 'B dans A',
          sons: [
            { id: 'fm-non', nom: 'Sans', mot: 'Une onde ronde.' },
            { id: 'fm-peu', nom: '18 %', mot: 'Elle s’éclaire.' },
            { id: 'fm-fort', nom: '55 %', mot: 'Elle mord.' },
            { id: 'fm-coarse2', nom: 'B une octave plus haut', mot: 'Coarse 2 : creux.' },
            { id: 'fm-pince', nom: 'Pincée', mot: 'Une enveloppe courte sur B.' },
            { id: 'fm-cloche', nom: 'Cloche', mot: 'B hors de la note.' },
            { id: 'fm-deux', nom: 'C > B > A', mot: 'Un étage de plus.' },
            { id: 'fm-retour', nom: 'Feedback', mot: 'A se secoue lui-même.' },
          ],
        },
        { type: 'astuce', texte: 'Un oscillateur qui secoue n’a pas besoin de s’entendre : baisse son Out.' },
      ],
    },
    {
      id: 'filtre',
      court: 'Filtre',
      titre: 'Les filtres',
      slogan: 'Deux, et quatre caractères.',
      blocs: [
        { type: 'image', src: 'case-filtre', alt: 'La page Filtre : un point à tirer sur la courbe', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Tire le point : de côté Freq, de haut en bas Res. La deuxième courbe montre jusqu’où l’enveloppe l’emmène.'],
        },
        {
          type: 'sons',
          titre: 'Sept types',
          sons: [
            { id: 'f-lp-12', nom: 'LP 12', mot: 'Ferme en douceur.' },
            { id: 'f-lp-24', nom: 'LP 24', mot: 'Ferme pour de bon.' },
            { id: 'f-bp-12', nom: 'BP 12', mot: 'Garde le milieu.' },
            { id: 'f-bp-24', nom: 'BP 24', mot: 'Plus étroit.' },
            { id: 'f-hp-12', nom: 'HP 12', mot: 'Enlève le grave.' },
            { id: 'f-hp-24', nom: 'HP 24', mot: 'Il n’en reste rien.' },
            { id: 'f-notch', nom: 'Notch', mot: 'Creuse un trou.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Quatre circuits, le même réglage',
          sons: [
            { id: 'ci-clean', nom: 'Clean', mot: 'Propre.' },
            { id: 'ci-warm', nom: 'Warm', mot: 'Il arrondit.' },
            { id: 'ci-scream', nom: 'Scream', mot: 'Il hurle.' },
            { id: 'ci-ladder', nom: 'Ladder', mot: 'Il chante.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Deux filtres ensemble',
          sons: [
            { id: 'ro-serial', nom: 'Serial', mot: 'L’un après l’autre.' },
            { id: 'ro-parallel', nom: 'Parallel', mot: 'Côte à côte.' },
            { id: 'ro-split', nom: 'Split', mot: 'Chacun ses oscillateurs.' },
          ],
        },
      ],
    },
    {
      id: 'bouger',
      court: 'Bouger',
      titre: 'Faire bouger',
      slogan: 'Une source, un clic, une cible.',
      blocs: [
        { type: 'image', src: 'relier', alt: 'Relier est allumé : tout ce qui peut bouger s’éclaire', mesure: [2480, 672] },
        {
          type: 'pas',
          items: [
            ['Relier', 'Ce bouton est à côté de chaque enveloppe et de chaque LFO.'],
            ['Clique une cible', 'Tout ce qui s’éclaire peut bouger. Tu peux changer de page.'],
            ['Tire', 'Sans lâcher, de haut en bas : combien.'],
            ['Échap', 'C’est fini. Douze liaisons au plus.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Growl, pas à pas',
          sons: [
            { id: 're-un', nom: 'Immobile' },
            { id: 're-deux', nom: 'LFO 1 > Position', mot: 'À la croche, elle grogne.' },
            { id: 're-trois', nom: 'LFO 2 > Filter', mot: 'Et elle s’ouvre, lentement.' },
          ],
        },
        {
          type: 'comment',
          titre: 'Un LFO, cinq humeurs',
          src: 'case-lfo',
          alt: 'Les deux LFO et ce qu’ils bougent',
          mesure: [2480, 672],
          pas: [],
          sons: [
            { id: 'l-rien', nom: 'Sans' },
            { id: 'l-temps', nom: 'Au temps', mot: 'Sync, 1/4.' },
            { id: 'l-vite', nom: 'Random', mot: '1/16 : au hasard.' },
            { id: 'l-derive', nom: 'Drift', mot: 'Il dérive, sans horloge.' },
            { id: 'l-carre', nom: 'Carré', mot: 'Sur Volume : ça hache.' },
          ],
        },
        {
          type: 'comment',
          titre: 'Trois enveloppes à tirer',
          src: 'case-env',
          alt: 'Trois enveloppes à tirer : Volume, Env 2, Env 3',
          mesure: [2480, 672],
          pas: [],
          sons: [
            { id: 'x-court', nom: 'Courte', mot: 'Sustain à zéro.' },
            { id: 'x-long', nom: 'Longue', mot: 'Elle traîne.' },
            { id: 'x-lent', nom: 'Lente', mot: 'Attack d’une seconde.' },
            { id: 'x-rythme', nom: 'En rythme', mot: 'Env 2 en mode 1/16 : elle repart toute seule.' },
          ],
        },
      ],
    },
    {
      id: 'voix',
      court: 'Voix',
      titre: 'Les voix',
      slogan: 'Une note, ou une foule.',
      blocs: [
        { type: 'image', src: 'case-voix', alt: 'La page Les voix', mesure: [2480, 672] },
        {
          type: 'sons',
          titre: 'Unison : six foules',
          sons: [
            { id: 'u-off', nom: 'Off', mot: 'Une seule voix.' },
            { id: 'u-classic', nom: 'Classic', mot: 'Désaccordées, large.' },
            { id: 'u-drift', nom: 'Drift', mot: 'Chacune flotte.' },
            { id: 'u-shimmer', nom: 'Shimmer', mot: 'Des octaves brillent.' },
            { id: 'u-position', nom: 'Position', mot: 'Chacune son onde.' },
            { id: 'u-phase', nom: 'Phase', mot: 'Large sans désaccord.' },
            { id: 'u-random', nom: 'Random', mot: 'Chaque note est autre.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Une ligne liée',
          sons: [
            { id: 'v-poly', nom: 'Poly', mot: 'Les notes s’empilent.' },
            { id: 'v-mono', nom: 'Mono', mot: 'Une à la fois, elle repart.' },
            { id: 'v-legato', nom: 'Legato', mot: 'Une seule note qui glisse.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Pitch : la chute au départ',
          sons: [
            { id: 'p-chute-non', nom: 'Sans' },
            { id: 'p-chute', nom: '+30 st', mot: 'Elle tombe en 45 ms : un kick.' },
          ],
        },
      ],
    },
    {
      id: 'gestes',
      court: 'Gestes',
      titre: 'Six gestes',
      slogan: 'Tout le son, d’un seul trait.',
      blocs: [
        { type: 'film', src: 'gestes', alt: 'Les six gestes tirés l’un après l’autre', mesure: [1600, 434] },
        {
          type: 'texte',
          p: ['Un geste tourne plusieurs réglages à la fois. Au milieu, il ne change rien. Double-clic : il y revient.'],
        },
        {
          type: 'sons',
          titre: 'Le son de départ',
          sons: [
            { id: 'g-rien', nom: 'Tout au milieu' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sombre / Brillant',
          sons: [
            { id: 'g-bright-moins', nom: 'Sombre' },
            { id: 'g-bright-plus', nom: 'Brillant' },
          ],
        },
        {
          type: 'sons',
          titre: 'Court / Long',
          sons: [
            { id: 'g-long-moins', nom: 'Court' },
            { id: 'g-long-plus', nom: 'Long' },
          ],
        },
        {
          type: 'sons',
          titre: 'Doux / Mordant',
          sons: [
            { id: 'g-bite-moins', nom: 'Doux' },
            { id: 'g-bite-plus', nom: 'Mordant' },
          ],
        },
        {
          type: 'sons',
          titre: 'Mince / Gros',
          sons: [
            { id: 'g-thick-moins', nom: 'Mince' },
            { id: 'g-thick-plus', nom: 'Gros' },
          ],
        },
        {
          type: 'sons',
          titre: 'Calme / Vivant',
          sons: [
            { id: 'g-alive-moins', nom: 'Calme' },
            { id: 'g-alive-plus', nom: 'Vivant' },
          ],
        },
        {
          type: 'sons',
          titre: 'Près / Loin',
          sons: [
            { id: 'g-space-moins', nom: 'Près' },
            { id: 'g-space-plus', nom: 'Loin' },
          ],
        },
        { type: 'astuce', texte: 'Un geste se module aussi : Map et l’automation le prennent.' },
      ],
    },
    {
      id: 'espace',
      court: 'Espace',
      titre: 'L’espace',
      slogan: 'Trois effets à la sortie.',
      blocs: [
        { type: 'image', src: 'case-espace', alt: 'La page Espace', mesure: [2480, 672] },
        {
          type: 'sons',
          titre: 'La même phrase',
          sons: [
            { id: 'e-sec', nom: 'Sec' },
            { id: 'e-chorus', nom: 'Chorus', mot: 'Plus large.' },
            { id: 'e-delay', nom: 'Delay', mot: 'À la croche pointée.' },
            { id: 'e-reverb', nom: 'Réverbe', mot: 'Une salle de 3,5 s.' },
            { id: 'e-shimmer', nom: 'Shimmer', mot: 'Une octave s’envole.' },
          ],
        },
        { type: 'astuce', texte: 'À zéro, un effet ne coûte rien et ne change rien.' },
      ],
    },
    {
      id: 'grand',
      court: 'En grand',
      titre: 'En grand',
      slogan: 'Le relief en géant, huit onglets.',
      blocs: [
        { type: 'film', src: 'grand', alt: 'La grande vue de Wave, onglet après onglet', mesure: [1600, 1106] },
        {
          type: 'texte',
          p: ['Le rond aux deux pointes l’agrandit. À droite : l’onde exacte, ses harmoniques, et ce qui sort. Essentiel garde ce qui sert tout le temps.'],
        },
      ],
    },
    {
      id: 'faire',
      court: 'Comment faire',
      titre: 'Comment faire',
      slogan: 'Cinq choses qu’on veut vite.',
      blocs: [
        {
          type: 'comment',
          titre: '1. Une basse qui grogne en rythme',
          src: 'case-lfo',
          alt: 'Un LFO calé sur le tempo bouge Position',
          mesure: [2480, 672],
          pas: [
            ['La table', 'A : Growl, Position 20.'],
            ['Le LFO', 'LFO 1 : Sync, 1/8. Relier, puis Position, +40.'],
            ['Le filtre', 'Scream, Freq 800, Res 38, Drive 8. Relie aussi LFO 1, +20.'],
            ['Le grave', 'B : Sub, Coarse 0.5, Level -4. Mono.'],
          ],
          sons: [
            { id: 'h-grogne-1', nom: 'La table' },
            { id: 'h-grogne-2', nom: 'Le LFO' },
            { id: 'h-grogne-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '2. Une cloche en FM',
          src: 'case-osc-b',
          alt: 'La page de B, son enveloppe et son Out à zéro',
          mesure: [2480, 672],
          pas: [
            ['A et B', 'Shapes, tous les deux. B : Coarse 7, Out au plus bas.'],
            ['B dans A', 'Matrice, FM, case B vers A : 32 %.'],
            ['L’enveloppe de B', 'Decay 500 ms, Sustain à zéro : l’éclat s’éteint.'],
            ['L’air', 'Volume : Decay 1,6 s. Reverb 35.'],
          ],
          sons: [
            { id: 'h-cloche-1', nom: 'A seul' },
            { id: 'h-cloche-2', nom: 'B dans A' },
            { id: 'h-cloche-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '3. Une nappe avec n’importe quel son',
          src: 'case-grains',
          alt: 'Un son en grains, dans A',
          mesure: [2480, 672],
          pas: [
            ['Ton son', 'Lâche-le sur A. Ici, Piano.'],
            ['Grains', 'Speed 0, Position 20, Size 160 ms, Density 45, Spray 12.'],
            ['Large', 'Width 90. Attack 900 ms, Release 1,8 s.'],
            ['Loin', 'Freq 3 kHz. Reverb 45, Shimmer 35, Chorus 25.'],
          ],
          sons: [
            { id: 'h-nappe-1', nom: 'Le piano' },
            { id: 'h-nappe-2', nom: 'En grains' },
            { id: 'h-nappe-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '4. Un kick',
          src: 'case-voix',
          alt: 'Pitch et Fall sont dans la page Les voix',
          mesure: [2480, 672],
          pas: [
            ['Une onde ronde', 'A : Shapes, Coarse 0.5. Volume : Decay 340 ms, Sustain à zéro.'],
            ['La chute', 'Les voix : Pitch +34, Fall 38 ms.'],
            ['Le clic', 'B : Noise, Level -14, Decay 18 ms, Sustain à zéro.'],
            ['Le poids', 'Filtre : Warm, Drive 9.'],
          ],
          sons: [
            { id: 'h-kick-1', nom: 'L’onde' },
            { id: 'h-kick-2', nom: 'La chute' },
            { id: 'h-kick-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '5. Jouer avec la main',
          src: 'case-matrice',
          alt: 'La matrice : une colonne par source, une ligne par cible',
          mesure: [2480, 672],
          pas: [
            ['La molette', 'Matrice : colonne Wheel, ligne A Position, et tire.'],
            ['La force', 'Colonne Vel, ligne Filter 1 Freq : fort, il s’ouvre.'],
            ['En MPE', 'Slide ouvre le filtre, la pression monte le son. Rien à relier.'],
            ['Hold', 'La note reste. Tes deux mains sont libres pour tirer.'],
          ],
          sons: [],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton son',
      slogan: 'Une basse en six pas.',
      blocs: [
        {
          type: 'texte',
          p: ['Écoute chaque pas, puis fais-le. Clic droit, Init : on part de rien.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une table', texte: 'Nue.', regle: 'A : Reese, Position 30. Mono. Volume : Release 90 ms.' },
            { son: 'pas-2', titre: 'Un sub', texte: 'Le sol.', regle: 'B : Sub, Coarse 0.5, Level -5.' },
            { son: 'pas-3', titre: 'Le filtre', texte: 'Il s’ouvre à chaque note.', regle: 'Ladder, Freq 260, Res 32, Drive 7, Env 45. Env 2 : Decay 240 ms.' },
            { son: 'pas-4', titre: 'La note', texte: 'Plus courte, et sensible.', regle: 'Volume : Decay 500 ms, Sustain -8. Velocity vers Filter 1 Freq : +15.' },
            { son: 'pas-5', titre: 'Le voyage', texte: 'Le relief avance, sur deux mesures.', regle: 'LFO 1 : Triangle, Sync, 2, Retrig éteint. Vers A Position : +50.' },
            { son: 'pas-6', titre: 'L’espace', texte: 'Voilà ta basse.', regle: 'Unison Drift, 3 copies, 25 %. Delay 14, 1/8 D, Back 35. Reverb 8.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre.' },
      ],
    },
    {
      id: 'sons',
      court: 'Presets',
      titre: '194 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['Dix familles. Le suivant part tout seul.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: 'Basses', mot: 'Du grave qui bouge.', sons: WAVE_PRESETS[0][1] },
            { nom: 'Leads', mot: 'Devant le mix.', sons: WAVE_PRESETS[1][1] },
            { nom: 'Nappes', mot: 'Des tapis.', sons: WAVE_PRESETS[2][1] },
            { nom: 'Textures', mot: 'Des lieux.', sons: WAVE_PRESETS[3][1] },
            { nom: 'Séquences', mot: 'Un accord tenu, et ça joue.', sons: WAVE_PRESETS[4][1] },
            { nom: 'Plucks', mot: 'Courts.', sons: WAVE_PRESETS[5][1] },
            { nom: 'Claviers', mot: 'Sous les deux mains.', sons: WAVE_PRESETS[6][1] },
            { nom: 'Orchestre', mot: 'De vrais instruments, refaits.', sons: WAVE_PRESETS[7][1] },
            { nom: 'Percussions', mot: 'Une boîte à rythmes entière.', sons: WAVE_PRESETS[8][1] },
            { nom: 'Effets', mot: 'Pour les transitions.', sons: WAVE_PRESETS[9][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Ses cousins',
      slogan: 'Si tu connais déjà ceux-là.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'PPG Wave', pareil: 'Celui qui a lancé les tables d’ondes.', ici: 'Position, c’est le même voyage.' },
            { nom: 'Xfer Serum', pareil: 'Une table en 3D, des LFO à relier.', ici: 'Quatre oscillateurs, et la FM entre tous.' },
            { nom: 'Ableton Wavetable', pareil: 'Deux filtres, une matrice.', ici: 'La matrice est dans la case du même nom.' },
            { nom: 'Yamaha DX7', pareil: 'Un oscillateur en secoue un autre.', ici: 'Onze montages, et n’importe quelle onde.' },
          ],
          mention: 'Ces noms appartiennent à leurs marques. On compare les idées pour que tu te repères : ni les sons ni la compatibilité n’ont été essayés.',
        },
      ],
    },
    {
      id: 'coince',
      court: 'Pannes',
      titre: 'Ça coince ?',
      slogan: 'Souvent, c’est un détail.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['Le relief ne bouge pas.', 'Rien n’est relié à Position. Ou c’est un autre oscillateur qui bouge : clique-le.'],
            ['Warp est pâle.', 'Choisis d’abord un type dans la liste, à côté.'],
            ['Un oscillateur ne s’entend pas.', 'Son Out est à zéro : il sert à en secouer un autre. Remonte Out.'],
            ['Une seule note sort.', 'Les voix : il est en Mono ou Legato. Clique Poly.'],
            ['La note ne s’arrête plus.', 'Hold est allumé, en haut à droite.'],
          ],
        },
      ],
    },
    {
      id: 'reglages',
      court: 'Réglages',
      titre: 'Réglages',
      slogan: 'Tous, avec les mots de l’app.',
      blocs: [
        {
          type: 'texte',
          p: ['Clique un groupe pour l’ouvrir.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'L’onde', ids: WAVE_REGLAGES.onde },
            { nom: 'Samples et grains', ids: WAVE_REGLAGES.sample },
            { nom: 'La FM', ids: WAVE_REGLAGES.fm },
            { nom: 'Les filtres', ids: WAVE_REGLAGES.filtre },
            { nom: 'Enveloppes, LFO, liaisons', ids: WAVE_REGLAGES.mouvement },
            { nom: 'Les voix', ids: WAVE_REGLAGES.voix },
            { nom: 'Les gestes', ids: WAVE_REGLAGES.gestes },
            { nom: 'L’espace', ids: WAVE_REGLAGES.espace },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Le premier synthé de Sonaa Studio.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Wave est le premier synthé de l’app. Sa face a été refaite plusieurs fois : trop de potards, trop complexe.',
            'Trois jours avant la bêta, une question : qu’est-ce qui le distingue ? La réponse est au milieu de l’écran.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              '30 décembre 2026',
              '1.2.1406',
              'Les potards à couronne.',
            ],
            [
              '30 décembre 2026',
              '1.2.1403',
              'Le relief en 3D, la face actuelle.',
            ],
            [
              '29 décembre 2026',
              '1.2.1274',
              'Les six gestes, Hasard, les huit onglets.',
            ],
            [
              '25 décembre 2026',
              '0.1.485',
              'L’expression par note, en MPE.',
            ],
            [
              '23 décembre 2026',
              '0.1.273',
              'Samples et grains.',
            ],
            [
              '23 décembre 2026',
              '0.1.268',
              '141 sons, Chorus, Delay, Reverb, Shimmer.',
            ],
            [
              '23 décembre 2026',
              '0.1.125',
              'Il passe à 245 tables.',
            ],
            [
              '23 décembre 2026',
              '0.1.12',
              'Wave arrive.',
            ],
          ],
        },
      ],
    },
    {
      id: 'mot',
      court: 'Un mot',
      titre: 'Un mot',
      slogan: 'de celui qui l’a voulu.',
      blocs: [
        {
          type: 'note',
          p: [
            'Je voulais quelque chose d’imposant, pas un jouet : du rétro futuriste.',
            'Et voir la forme d’onde pour vrai, en 3D, qui saute aux yeux.',
            'Tire le relief, et écoute où il t’emmène.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
