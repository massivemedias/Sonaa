/* LE GUIDE DE TOUCH, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/touch.json), jamais recopies ici. */

import { TOUCH_AFFICHE, TOUCH_PRESETS, TOUCH_REGLAGES } from './touch.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Touch, in French
export const TOUCH_FR: Guide = {
  titreSeo: 'Touch, le guide complet : l’instrument MPE · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Touch : cinq gestes par doigt, treize matières qui se mélangent, le filtre, la calibration et 114 sons à écouter.',
  affiche: TOUCH_AFFICHE,
  slogan: 'Chaque doigt, son propre son.',
  phrase: 'Un instrument fait pour le MPE. Frappe, glisse, monte, appuie, lève : le son répond.',
  vedette: {
    id: 'p-night-glider',
    nom: 'Écouter Night Glider',
    mot: 'Un solo qui vit sous le doigt.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Pose un doigt.',
      blocs: [
        { type: 'film', src: 'doigts', alt: 'Des doigts jouent Night Glider : chaque rond bouge à sa façon', mesure: [1600, 625] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Touch. Glisse-le sur une piste MIDI.'],
            ['Choisis un son', 'Les flèches dans la barre. Dix familles.'],
            ['Joue', 'Une machine MPE, le trackpad du Mac, la souris ou un clavier.'],
            ['Appuie', 'C’est la pression qui fait vivre la note.'],
          ],
        },
        { type: 'astuce', texte: 'Un clavier ordinaire joue aussi : la frappe tient lieu de pression.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'Les doigts, les gestes, le son.',
      blocs: [
        {
          type: 'texte',
          p: ['À gauche, ce que font tes doigts. À droite, ce que ça change dans le son.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'La face de Touch numérotée : doigts, gestes, liens, matières, filtre, enveloppe, voix, effets, calibrer',
          mesure: [1720, 672],
          zones: [
            { nom: 'Doigts', texte: 'Un rond par doigt.', chapitre: 'gestes', repere: [9, 42] },
            { nom: 'Cinq gestes', texte: 'Choisis lequel régler.', chapitre: 'gestes', repere: [23, 87] },
            { nom: 'Liens', texte: 'Ce que le geste change.', chapitre: 'gestes', repere: [33, 26] },
            { nom: 'A et B', texte: 'Deux matières, mélangées.', chapitre: 'matieres', repere: [59, 36] },
            { nom: 'Filtre', texte: 'Sombre ou clair.', chapitre: 'filtre', repere: [77, 34] },
            { nom: 'Enveloppe', texte: 'Comment la note vit.', chapitre: 'filtre', repere: [90, 36] },
            { nom: 'Voix', texte: 'Poly, Mono, Legato.', chapitre: 'jeu', repere: [11, 93] },
            { nom: 'Effets', texte: 'Chorus, delay, réverbe.', chapitre: 'espace', repere: [92, 91] },
            { nom: 'Calibrer', texte: 'Régler sur ta main.', chapitre: 'calibrer', repere: [77, 4] },
          ],
        },
      ],
    },
    {
      id: 'gestes',
      court: 'Gestes',
      titre: 'Cinq gestes',
      slogan: 'Le cœur de Touch.',
      blocs: [
        { type: 'film', src: 'gestes', alt: 'Les onglets des cinq gestes, un après l’autre', mesure: [1600, 625] },
        {
          type: 'texte',
          p: ['Chaque geste tourne les réglages de sa note seulement. Un accord : chaque doigt fait son truc.'],
        },
        { type: 'image', src: 'geste-strike', alt: 'L’onglet Strike et ses liens', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Strike : la frappe',
          sons: [
            { id: 'g-strike-non', nom: 'Sans' },
            { id: 'g-strike-oui', nom: 'Avec', mot: 'Quatre frappes, de douce à forte.' },
          ],
        },
        { type: 'image', src: 'geste-glide', alt: 'L’onglet Glide', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Glide : de côté',
          sons: [
            { id: 'g-glide-non', nom: 'Sans' },
            { id: 'g-glide-oui', nom: 'Avec', mot: 'La note suit, le son aussi.' },
          ],
        },
        { type: 'image', src: 'geste-slide', alt: 'L’onglet Slide', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Slide : de haut en bas',
          sons: [
            { id: 'g-slide-non', nom: 'Sans' },
            { id: 'g-slide-oui', nom: 'Avec', mot: 'Le timbre change.' },
          ],
        },
        { type: 'image', src: 'geste-press', alt: 'L’onglet Press', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Press : appuyer',
          sons: [
            { id: 'g-press-non', nom: 'Sans' },
            { id: 'g-press-oui', nom: 'Avec', mot: 'Plus tu pousses, plus il s’ouvre.' },
          ],
        },
        { type: 'image', src: 'geste-lift', alt: 'L’onglet Lift', mesure: [1720, 672] },
        {
          type: 'sons',
          titre: 'Lift : lever',
          sons: [
            { id: 'g-lift-non', nom: 'Sans' },
            { id: 'g-lift-oui', nom: 'Avec', mot: 'Deux levers, un lent et un vif.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Ajouter', 'Un lien : ce que ce geste change.'],
            ['Tirer le point', 'Sa force, dans un sens ou dans l’autre.'],
            ['Tirer le ruban', 'La courbe : tôt ou tard.'],
          ],
        },
        {
          type: 'sons',
          titre: 'La courbe de Press',
          sons: [
            { id: 'c-tot', nom: 'Tôt', mot: 'Tout arrive vite.' },
            { id: 'c-droit', nom: 'Droite' },
            { id: 'c-tard', nom: 'Tard', mot: 'Seulement au bout.' },
          ],
        },
        { type: 'astuce', texte: 'Press sur Volume à 100 : sans appuyer, le silence.' },
      ],
    },
    {
      id: 'matieres',
      court: 'Matières',
      titre: 'Treize matières',
      slogan: 'Deux à la fois.',
      blocs: [
        {
          type: 'texte',
          p: ['A et B. Blend passe de l’une à l’autre. Chaque matière a ses deux réglages, avec ses mots.'],
        },
        {
          type: 'sons',
          titre: 'Les treize',
          sons: [
            { id: 'mat-bow', nom: 'Bow', mot: 'Un archet.' },
            { id: 'mat-reed', nom: 'Reed', mot: 'Une anche.' },
            { id: 'mat-flute', nom: 'Flute', mot: 'Un jet d’air.' },
            { id: 'mat-string', nom: 'String', mot: 'Une corde pincée.' },
            { id: 'mat-mallet', nom: 'Mallet', mot: 'Lames et cloches.' },
            { id: 'mat-glass', nom: 'Glass', mot: 'Le bord d’un verre.' },
            { id: 'mat-saw', nom: 'Saw', mot: 'Le gros synthé.' },
            { id: 'mat-sync', nom: 'Sync', mot: 'Il crie.' },
            { id: 'mat-fold', nom: 'Fold', mot: 'Une onde pliée.' },
            { id: 'mat-fm', nom: 'FM', mot: 'Métal.' },
            { id: 'mat-voice', nom: 'Voice', mot: 'Des voyelles.' },
            { id: 'mat-tones', nom: 'Tones', mot: 'Un orgue souple.' },
            { id: 'mat-air', nom: 'Air', mot: 'Du vent.' },
          ],
        },
        {
          type: 'sons',
          titre: 'De A à B : Bow et Glass',
          sons: [
            { id: 'ab-a', nom: 'A seule' },
            { id: 'ab-moitie', nom: 'Moitié' },
            { id: 'ab-b', nom: 'B seule' },
            { id: 'ab-doigt', nom: 'Sous le doigt', mot: 'Press tourne Blend.' },
          ],
        },
      ],
    },
    {
      id: 'filtre',
      court: 'Filtre',
      titre: 'Le filtre et le grave',
      slogan: 'Sculpter.',
      blocs: [
        {
          type: 'texte',
          p: ['Tire le point : de côté Cutoff, de haut en bas Res. L’onde et le filtre bougent quand tu joues.'],
        },
        {
          type: 'sons',
          titre: 'Quatre filtres',
          sons: [
            { id: 'f-low-24', nom: 'Low 24', mot: 'Franc.' },
            { id: 'f-low-12', nom: 'Low 12', mot: 'Doux.' },
            { id: 'f-band', nom: 'Band', mot: 'Le milieu.' },
            { id: 'f-high', nom: 'High', mot: 'Sans graves.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sub : une octave sous A',
          sons: [
            { id: 'sub-non', nom: 'Sans' },
            { id: 'sub-oui', nom: 'Avec', mot: 'Le grave reste plein.' },
          ],
        },
        { type: 'astuce', texte: 'Un son trop maigre ou qui siffle ? Monte Sub.' },
      ],
    },
    {
      id: 'jeu',
      court: 'Jeu',
      titre: 'Comment il joue',
      slogan: 'Juste, lié, ou libre.',
      blocs: [
        {
          type: 'sons',
          titre: 'Poly, Mono, Legato',
          sons: [
            { id: 'v-poly', nom: 'Poly', mot: 'Une voix par doigt.' },
            { id: 'v-mono', nom: 'Mono', mot: 'Une note qui repart.' },
            { id: 'v-legato', nom: 'Legato', mot: 'Une note qui glisse.' },
          ],
        },
        {
          type: 'sons',
          titre: 'In Tune : le même jeu',
          sons: [
            { id: 't-libre', nom: '0 %', mot: 'Les doigts tombent à côté.' },
            { id: 't-juste', nom: '100 %', mot: 'La note revient juste.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Slide part de',
          sons: [
            { id: 's-milieu', nom: 'Middle', mot: 'Du milieu.' },
            { id: 's-pose', nom: 'Landing', mot: 'D’où le doigt se pose.' },
            { id: 's-bas', nom: 'Bottom', mot: 'Du bas.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Weight', 'Calme un contrôleur nerveux.'],
            ['Bend', 'Combien la note suit le doigt.'],
            ['Glide Time', 'Le temps d’une note à l’autre.'],
          ],
        },
      ],
    },
    {
      id: 'espace',
      court: 'Espace',
      titre: 'Les effets',
      slogan: 'Autour de la note.',
      blocs: [
        {
          type: 'sons',
          titre: 'La même phrase',
          sons: [
            { id: 'e-sec', nom: 'Sec' },
            { id: 'e-chorus', nom: 'Chorus', mot: 'Plus large.' },
            { id: 'e-delay', nom: 'Delay', mot: 'Des échos.' },
            { id: 'e-reverb', nom: 'Réverbe', mot: 'Une salle.' },
            { id: 'e-shimmer', nom: 'Shimmer', mot: 'Une octave s’envole.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Un effet sous le doigt',
          sons: [
            { id: 'e-note', nom: 'Deux notes', mot: 'La deuxième appuie : la réverbe s’ouvre pour elle seule.' },
          ],
        },
      ],
    },
    {
      id: 'grand',
      court: 'En grand',
      titre: 'En grand',
      slogan: 'Les cinq gestes d’un coup.',
      blocs: [
        { type: 'film', src: 'grand', alt: 'La grande vue de Touch pendant qu’on joue', mesure: [1600, 963] },
        {
          type: 'texte',
          p: ['Le rond aux deux pointes l’agrandit : les doigts en haut, les cinq gestes côte à côte, tout le reste dessous.'],
        },
        { type: 'image', src: 'grand-nappe', alt: 'Choir of Wires en grand', mesure: [2260, 1360] },
        { type: 'image', src: 'grand-cordes', alt: 'Solo Cello en grand', mesure: [2260, 1360] },
      ],
    },
    {
      id: 'calibrer',
      court: 'Ta main',
      titre: 'Ta main',
      slogan: 'Règle-le sur toi.',
      blocs: [
        {
          type: 'pas',
          items: [
            ['Branche', 'Ton contrôleur MPE. Jaune en haut : il est reconnu.'],
            ['Sinon', 'Préférences, MIDI : coche MPE à côté de son nom.'],
            ['Calibrer', 'Cinq notes toutes douces, puis cinq à fond.'],
            ['Terminé', 'Tout Sonaa Studio connaît ta main.'],
          ],
        },
        {
          type: 'texte',
          p: ['Sans contrôleur, le bouton Trackpad de la barre fait du pavé du Mac une surface à dix doigts et plus.'],
        },
        { type: 'astuce', texte: 'À la souris aussi : clique un rond sur l’écran des doigts, la molette règle la pression.' },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton son',
      slogan: 'Un solo en six pas.',
      blocs: [
        {
          type: 'texte',
          p: ['Écoute chaque pas, puis fais-le. Une scie et une anche.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une scie', texte: 'Nue.', regle: 'A : Saw, Tune -12. Cutoff à fond. Aucun lien sauf Press sur Volume à 100.' },
            { son: 'pas-2', titre: 'Une anche dedans', texte: 'Plus charnu.', regle: 'B : Reed, Tune -12, Shape 60. Blend 35, Sub 35.' },
            { son: 'pas-3', titre: 'Fermer, puis appuyer', texte: 'Il s’ouvre sous le doigt.', regle: 'Cutoff 550, Res 20. Press : Cutoff +40, Volume +65.' },
            { son: 'pas-4', titre: 'Monter le doigt', texte: 'Il change de matière.', regle: 'Slide : Blend +45, Cutoff +15. Slide part de Landing.' },
            { son: 'pas-5', titre: 'La frappe et le départ', texte: 'Il réagit à tout.', regle: 'Strike : Cutoff +15, Volume +25. Lift : Release +40. In Tune 30 %.' },
            { son: 'pas-6', titre: 'L’espace', texte: 'Voilà ton solo.', regle: 'Delay 16, 1/8 D, Feedback 36. Reverb 22, Size 50. Drift 15.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre.' },
      ],
    },
    {
      id: 'sons',
      court: '114 presets',
      titre: '114 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['Dix familles. Le suivant part tout seul.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: TOUCH_PRESETS[0][0], mot: 'Une voix qui chante.', sons: TOUCH_PRESETS[0][1] },
            { nom: TOUCH_PRESETS[1][0], mot: 'Le grave sous le doigt.', sons: TOUCH_PRESETS[1][1] },
            { nom: TOUCH_PRESETS[2][0], mot: 'Des tapis qui bougent.', sons: TOUCH_PRESETS[2][1] },
            { nom: TOUCH_PRESETS[3][0], mot: 'Frottées.', sons: TOUCH_PRESETS[3][1] },
            { nom: TOUCH_PRESETS[4][0], mot: 'Au souffle.', sons: TOUCH_PRESETS[4][1] },
            { nom: TOUCH_PRESETS[5][0], mot: 'Courts et vifs.', sons: TOUCH_PRESETS[5][1] },
            { nom: TOUCH_PRESETS[6][0], mot: 'Sous les deux mains.', sons: TOUCH_PRESETS[6][1] },
            { nom: TOUCH_PRESETS[7][0], mot: 'Frappées, elles résonnent.', sons: TOUCH_PRESETS[7][1] },
            { nom: TOUCH_PRESETS[8][0], mot: 'Des gorges.', sons: TOUCH_PRESETS[8][1] },
            { nom: TOUCH_PRESETS[9][0], mot: 'Des matières.', sons: TOUCH_PRESETS[9][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Ses cousins',
      slogan: 'La même idée du doigt.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'ROLI Seaboard', pareil: 'Un clavier souple, chaque doigt à part.', ici: 'Cinq gestes nommés, réglables un à un.' },
            { nom: 'LinnStrument', pareil: 'Une grille sensible au doigt.', ici: 'Calibrer règle la force sur ta main.' },
            { nom: 'Haken Continuum', pareil: 'Une surface continue, des sons qui respirent.', ici: 'Treize matières qui se mélangent.' },
            { nom: 'Expressive E Osmose', pareil: 'La pression d’abord.', ici: 'Press change le volume, le filtre, la matière.' },
          ],
          mention: 'Ces noms appartiennent à leurs marques. On compare les idées pour que tu te repères : ni les sons ni la compatibilité n’ont été essayés.',
        },
      ],
    },
    {
      id: 'coince',
      court: 'Ça coince ?',
      titre: 'Ça coince ?',
      slogan: 'Souvent, c’est un détail.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['Aucun son.', 'Press sur Volume demande d’appuyer. Appuie, ou baisse ce lien.'],
            ['Mon contrôleur joue sans glisser.', 'Coche MPE à côté de son nom dans Préférences, MIDI.'],
            ['La force est mal dosée.', 'Clique Calibrer : cinq notes douces, cinq à fond.'],
            ['Ça tremble.', 'Monte Weight à 30 %.'],
            ['Une seule note sort.', 'Il est en Mono ou Legato. Clique Poly.'],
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
            { nom: 'Les doigts', ids: TOUCH_REGLAGES.doigts },
            { nom: 'Les gestes', ids: TOUCH_REGLAGES.gestes },
            { nom: 'Les liens', ids: TOUCH_REGLAGES.liens },
            { nom: 'Les matières', ids: TOUCH_REGLAGES.matieres },
            { nom: 'Filtre et enveloppe', ids: TOUCH_REGLAGES.filtre },
            { nom: 'Le jeu', ids: TOUCH_REGLAGES.jeu },
            { nom: 'Les effets', ids: TOUCH_REGLAGES.espace },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Pour le MPE, et qui sonne.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Il est né pour les machines MPE : facile à prendre, avec beaucoup de sons.',
            'Les premiers sons sonnaient trop comme des moustiques. La banque a été refaite, plus grosse et plus grave.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              '31 décembre 2026',
              '1.2.1427',
              'Le preset Maudite Machine.',
            ],
            [
              '26 décembre 2026',
              '1.1.898',
              'La face actuelle : le ruban.',
            ],
            [
              '26 décembre 2026',
              '1.1.890',
              'Poly, Mono, Legato dans la piste.',
            ],
            [
              '26 décembre 2026',
              '1.1.761',
              'Une banque neuve et le Sub.',
            ],
            [
              '25 décembre 2026',
              '0.1.638',
              'Le trackpad du Mac devient une surface MPE.',
            ],
            [
              '25 décembre 2026',
              '0.1.515',
              'Touch arrive.',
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
            'Je voulais un plugin fait pour le MPE, qui fonctionne extrêmement bien.',
            'Facile avec une machine, avec de bons sons dès le départ.',
            'Pose un doigt, appuie, et écoute-le te répondre.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
