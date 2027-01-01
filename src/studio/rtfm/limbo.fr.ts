/* LE GUIDE DE LIMBO, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/limbo.json), jamais recopies ici. */

import { LIMBO_AFFICHE, LIMBO_PRESETS, LIMBO_REGLAGES } from './limbo.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Limbo, in French
export const LIMBO_FR: Guide = {
  titreSeo: 'Limbo, le guide complet : le synthé d’ambiance · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Limbo : douze sources, des modules, une grande réverbe, des enveloppes de plusieurs minutes, la carte des sons, la mutation et 134 sons à écouter.',
  affiche: LIMBO_AFFICHE,
  slogan: 'Des sons qui ne finissent pas.',
  phrase: 'Nappes, drones, textures. Tiens une note : le son change pendant des minutes.',
  vedette: {
    id: 'p-slow-morning',
    nom: 'Écouter Slow Morning',
    mot: 'Un accord, et il vit tout seul.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Tiens un accord.',
      blocs: [
        { type: 'film', src: 'paysage', alt: 'Le paysage de Limbo bouge pendant qu’on tire son point', mesure: [1600, 610] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Limbo. Glisse-le sur une piste MIDI.'],
            ['Choisis un son', 'Les flèches dans la barre, ou la carte des sons.'],
            ['Tiens un accord', 'Longtemps. Hold le garde pour toi.'],
            ['Tire le paysage', 'Son point tourne deux macros à la fois.'],
          ],
        },
        { type: 'astuce', texte: 'Une note courte ne montre presque rien. Laisse-lui le temps.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'Trois sources, un paysage, une sortie.',
      blocs: [
        {
          type: 'texte',
          p: ['Le son va de gauche à droite : les sources, puis Main. Clique une case, son détail s’ouvre au milieu.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'La face de Limbo numérotée : sources A, B, C, paysage, macros, modules, effet, réverbe, finition',
          mesure: [1760, 672],
          zones: [
            { nom: 'Source A', texte: 'Le premier son.', chapitre: 'sources', repere: [9, 24] },
            { nom: 'Source B', texte: 'Le deuxième.', chapitre: 'sources', repere: [9, 54] },
            { nom: 'Source C', texte: 'Éteinte, elle attend.', chapitre: 'sources', repere: [9, 83] },
            { nom: 'Paysage', texte: 'Le son des dernières secondes.', chapitre: 'macros', repere: [50, 35] },
            { nom: 'Macros', texte: 'Quatre gestes par son.', chapitre: 'macros', repere: [50, 83] },
            { nom: 'Modules', texte: 'Ce que Main fait au son.', chapitre: 'modules', repere: [89, 22] },
            { nom: 'Effet', texte: 'Nuages, échos, orbite.', chapitre: 'espace', repere: [89, 44] },
            { nom: 'Réverbe', texte: 'La pièce, petite ou immense.', chapitre: 'espace', repere: [89, 65] },
            { nom: 'Finition', texte: 'Chaleur, air, largeur.', chapitre: 'espace', repere: [89, 87] },
          ],
        },
      ],
    },
    {
      id: 'sources',
      court: 'Sources',
      titre: 'Douze sources',
      slogan: 'Trois à la fois.',
      blocs: [
        { type: 'image', src: 'case-source', alt: 'La source A ouverte : son onde et ses réglages', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Chaque canal a sa machine. Wave, Sample et Grains viennent de Wave. Haze et Body sont à Limbo.'],
        },
        {
          type: 'sons',
          titre: 'Les onze qui font du son',
          sons: [
            { id: 'src-wave', nom: 'Wave', mot: 'Une table d’ondes.' },
            { id: 'src-double', nom: 'Double', mot: 'Deux ondes qui se fondent.' },
            { id: 'src-fm', nom: 'FM', mot: 'Métal et cloches.' },
            { id: 'src-ring', nom: 'Ring', mot: 'Deux ondes multipliées.' },
            { id: 'src-fractal', nom: 'Fractal', mot: 'Une onde dans une onde.' },
            { id: 'src-sync', nom: 'Sync Grains', mot: 'Des grains réglés.' },
            { id: 'src-sample', nom: 'Sample', mot: 'Un son que tu déposes.' },
            { id: 'src-grains', nom: 'Grains', mot: 'Ce son en poussière.' },
            { id: 'src-noise', nom: 'Noise', mot: 'Vent et souffle.' },
            { id: 'src-haze', nom: 'Haze', mot: 'Un nuage par harmonique.' },
            { id: 'src-body', nom: 'Body', mot: 'Un corps qu’on frappe.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Body : huit matières',
          sons: [
            { id: 'body-string', nom: 'String' },
            { id: 'body-bar', nom: 'Bar' },
            { id: 'body-plate', nom: 'Plate' },
            { id: 'body-bell', nom: 'Bell' },
            { id: 'body-glass', nom: 'Glass' },
            { id: 'body-skin', nom: 'Skin' },
            { id: 'body-gong', nom: 'Gong' },
            { id: 'body-tube', nom: 'Tube' },
          ],
        },
        { type: 'astuce', texte: 'La douzième, Input, fait passer le son d’une autre piste dans Limbo.' },
      ],
    },
    {
      id: 'modules',
      court: 'Modules',
      titre: 'Les modules',
      slogan: 'Sculpter le son.',
      blocs: [
        { type: 'image', src: 'case-module', alt: 'Un module Low Pass ouvert avec sa courbe', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Deux par source, deux dans Main. Une place vide est un plus : clique.'],
        },
        {
          type: 'sons',
          titre: 'Le même son, treize fois',
          sons: [
            { id: 'mod-sans', nom: 'Sans', mot: 'Pour comparer.' },
            { id: 'mod-low-pass', nom: 'Low Pass', mot: 'Plus sombre.' },
            { id: 'mod-high-pass', nom: 'High Pass', mot: 'Sans graves.' },
            { id: 'mod-band-pass', nom: 'Band Pass', mot: 'Une fenêtre.' },
            { id: 'mod-notch', nom: 'Notch', mot: 'Un creux.' },
            { id: 'mod-loop-pass', nom: 'Loop Pass' },
            { id: 'mod-all-pass', nom: 'All Pass', mot: 'La phase tourne.' },
            { id: 'mod-comb', nom: 'Comb', mot: 'Une résonance accordée.' },
            { id: 'mod-tube', nom: 'Tube', mot: 'Comme un tuyau.' },
            { id: 'mod-vowel', nom: 'Vowel', mot: 'Une voyelle.' },
            { id: 'mod-shift', nom: 'Shift', mot: 'Les harmoniques glissent.' },
            { id: 'mod-ring-mod', nom: 'Ring Mod', mot: 'Métallique.' },
            { id: 'mod-shaper', nom: 'Shaper', mot: 'Du grain.' },
            { id: 'mod-cloud', nom: 'Cloud', mot: 'Des grains.' },
          ],
        },
      ],
    },
    {
      id: 'espace',
      court: 'Espace',
      titre: 'Effet, réverbe, finition',
      slogan: 'Là où il grandit.',
      blocs: [
        { type: 'image', src: 'case-reverbe', alt: 'La réverbe Vast ouverte', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Les effets',
          sons: [
            { id: 'fx-off', nom: 'Sans' },
            { id: 'fx-cloud', nom: 'Cloud', mot: 'Un nuage de grains.' },
            { id: 'fx-combs', nom: 'Combs', mot: 'Des résonances.' },
            { id: 'fx-bodies', nom: 'Bodies', mot: 'Dans un objet.' },
            { id: 'fx-tube', nom: 'Tube' },
            { id: 'fx-echoes', nom: 'Echoes', mot: 'Des échos flous.' },
            { id: 'fx-taps', nom: 'Taps', mot: 'Des répétitions.' },
            { id: 'fx-orbite', nom: 'Orbit', mot: 'Autour de ta tête.' },
          ],
        },
        { type: 'image', src: 'case-finition', alt: 'La finition : Ensemble, Warmth, Air, Width', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Réverbes',
          sons: [
            { id: 'v-sec', nom: 'Sec' },
            { id: 'v-room', nom: 'Room', mot: 'Une pièce.' },
            { id: 'v-vast', nom: 'Vast', mot: 'Immense.' },
            { id: 'v-shimmer', nom: 'Shimmer', mot: 'Une octave qui monte.' },
          ],
        },
        {
          type: 'sons',
          titre: 'La finition',
          sons: [
            { id: 'o-rien', nom: 'Sans' },
            { id: 'o-ensemble', nom: 'Ensemble' },
            { id: 'o-warmth', nom: 'Warmth' },
            { id: 'o-air', nom: 'Air' },
            { id: 'o-mono', nom: 'Width 0 %' },
            { id: 'o-large', nom: 'Width large' },
          ],
        },
        { type: 'astuce', texte: 'Freeze, sur Vast, tient le son sans fin.' },
      ],
    },
    {
      id: 'env',
      court: 'Env',
      titre: 'Enveloppes',
      slogan: 'Des minutes, pas des secondes.',
      blocs: [
        { type: 'image', src: 'grand-enveloppes', alt: 'Les enveloppes en grand', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Trois pour le volume, seize libres, jusqu’à 64 points. Elles tournent une fois, tiennent ou bouclent.'],
        },
        {
          type: 'sons',
          titre: 'La même source',
          sons: [
            { id: 'env-court', nom: 'Court', mot: 'Un coup.' },
            { id: 'env-lente', nom: 'Lente', mot: 'Elle monte doucement.' },
            { id: 'env-boucle', nom: 'En boucle', mot: 'Un rythme.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tire un point', 'Temps et niveau.'],
            ['Sync', 'Elle suit le tempo.'],
            ['Transformer', 'Étirer, inverser, au hasard.'],
          ],
        },
      ],
    },
    {
      id: 'mouvement',
      court: 'Bouge',
      titre: 'LFO et liaisons',
      slogan: 'Rien ne reste en place.',
      blocs: [
        { type: 'image', src: 'piste-mod', alt: 'Trois LFO et la liste des liaisons', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Trois LFO, seize liaisons. Map : clique un réglage, il bouge.'],
        },
        {
          type: 'sons',
          titre: 'La même note',
          sons: [
            { id: 'mv-rien', nom: 'Immobile' },
            { id: 'mv-lfo', nom: 'LFO', mot: 'Sur le filtre.' },
            { id: 'mv-position', nom: 'Position', mot: 'L’onde voyage.' },
            { id: 'mv-pan', nom: 'Pan', mot: 'Gauche, droite.' },
            { id: 'mv-hasard', nom: 'Hasard' },
            { id: 'mv-derive', nom: 'Drift', mot: 'Une dérive lente.' },
          ],
        },
      ],
    },
    {
      id: 'macros',
      court: 'Macros',
      titre: 'Quatre gestes',
      slogan: 'Et le paysage.',
      blocs: [
        { type: 'film', src: 'macros', alt: 'Les quatre macros tournées l’une après l’autre', mesure: [1600, 610] },
        {
          type: 'texte',
          p: ['Chaque son a quatre macros à lui, avec leurs noms.'],
        },
        {
          type: 'sons',
          titre: 'Slow Morning, zéro puis à fond',
          sons: [
            { id: 'mac1-0', nom: 'Light 0' },
            { id: 'mac1-1', nom: 'Light 100' },
            { id: 'mac2-0', nom: 'Colour 0' },
            { id: 'mac2-1', nom: 'Colour 100' },
            { id: 'mac3-0', nom: 'Space 0' },
            { id: 'mac3-1', nom: 'Space 100' },
            { id: 'mac4-0', nom: 'Bloom 0' },
            { id: 'mac4-1', nom: 'Bloom 100' },
          ],
        },
      ],
    },
    {
      id: 'carte',
      court: 'Carte',
      titre: 'La carte des sons',
      slogan: 'Se promener.',
      blocs: [
        { type: 'image', src: 'grand-carte', alt: 'La carte : 134 points, du sombre au clair, du calme à l’agité', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Onglet Carte. À gauche le sombre, à droite le clair, en haut l’agité. Un clic essaie le son.'],
        },
      ],
    },
    {
      id: 'mutation',
      court: 'Mutation',
      titre: 'Mutation',
      slogan: 'Huit enfants d’un son.',
      blocs: [
        { type: 'image', src: 'grand-mutation', alt: 'Huit enfants d’un son, avec leur forme d’onde', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Muter fabrique huit cousins. Écoute-les. Rien ne change avant ton clic.'],
        },
        {
          type: 'sons',
          titre: 'Un parent, trois enfants',
          sons: [
            { id: 'mut-0', nom: 'Parent', mot: 'Velvet Room' },
            { id: 'mut-1', nom: 'Enfant 1' },
            { id: 'mut-2', nom: 'Enfant 2' },
            { id: 'mut-3', nom: 'Enfant 3' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Force', 'Un cousin proche ou un étranger.'],
            ['Ce qui change', 'Sources, modules, temps, mouvement, espace.'],
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton son',
      slogan: 'Ta première nappe, en six pas.',
      blocs: [
        {
          type: 'texte',
          p: ['Écoute chaque pas, puis fais-le. Pars du preset Init.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une scie', texte: 'Nue.', regle: 'Source A : Wave, table Twin Saw.' },
            { son: 'pas-2', titre: 'Épaissir', texte: 'Plus large, plus lente.', regle: 'Position 30, Unison 6, Detune 34. Attaque 2 s, Release 4 s.' },
            { son: 'pas-3', titre: 'Un filtre qui respire', texte: 'Il s’ouvre et se ferme.', regle: 'Module Low Pass à 900 Hz. LFO 1 sur sa Freq, à 0,08 Hz.' },
            { son: 'pas-4', titre: 'Un chœur au-dessus', texte: 'De l’air.', regle: 'Source B : table Choir, Pitch +12, Level -14 dB.' },
            { son: 'pas-5', titre: 'Des échos', texte: 'Ils se perdent.', regle: 'Effet Echoes, Time 430 ms, Feedback 45, Diffuse 80.' },
            { son: 'pas-6', titre: 'L’immensité', texte: 'Voilà ta nappe.', regle: 'Réverbe Vast, 9 s. Ensemble 30, Air 30, Width 120.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre.' },
      ],
    },
    {
      id: 'sons',
      court: '134 presets',
      titre: '134 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['Dix familles. Le suivant part tout seul.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: LIMBO_PRESETS[0][0], mot: 'Des tapis larges.', sons: LIMBO_PRESETS[0][1] },
            { nom: LIMBO_PRESETS[1][0], mot: 'Une note qui tient.', sons: LIMBO_PRESETS[1][1] },
            { nom: LIMBO_PRESETS[2][0], mot: 'Des matières.', sons: LIMBO_PRESETS[2][1] },
            { nom: LIMBO_PRESETS[3][0], mot: 'Des paysages entiers.', sons: LIMBO_PRESETS[3][1] },
            { nom: LIMBO_PRESETS[4][0], mot: 'Ils bougent en rythme.', sons: LIMBO_PRESETS[4][1] },
            { nom: LIMBO_PRESETS[5][0], mot: 'Presque des chœurs.', sons: LIMBO_PRESETS[5][1] },
            { nom: LIMBO_PRESETS[6][0], mot: 'Frappées, longues.', sons: LIMBO_PRESETS[6][1] },
            { nom: LIMBO_PRESETS[7][0], mot: 'Frottées.', sons: LIMBO_PRESETS[7][1] },
            { nom: LIMBO_PRESETS[8][0], mot: 'Lourdes et lentes.', sons: LIMBO_PRESETS[8][1] },
            { nom: LIMBO_PRESETS[9][0], mot: 'Bruits et montées.', sons: LIMBO_PRESETS[9][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Ses cousins',
      slogan: 'La même famille d’idées.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'Korg Wavestation', pareil: 'Des sons qui évoluent tout seuls.', ici: 'Des enveloppes longues et des boucles.' },
            { nom: 'Yamaha DX7', pareil: 'La FM, le métal, les cloches.', ici: 'La source FM, et onze autres.' },
            { nom: 'Waldorf Microwave', pareil: 'Les tables d’ondes.', ici: 'Les tables de Wave, et tu peux dessiner les tiennes.' },
            { nom: 'Mutable Instruments Clouds', pareil: 'Le son en nuages de grains.', ici: 'Grains, Cloud et Haze.' },
          ],
          mention: 'Ces noms appartiennent à leurs marques. On compare les idées pour que tu te repères. Les sons, eux, n’ont pas été comparés.',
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
            ['Le son met du temps à venir.', 'Son attaque est longue. Raccourcis le premier point de l’enveloppe.'],
            ['Il ne s’arrête jamais.', 'Hold est allumé, ou Freeze sur la réverbe.'],
            ['C est pâle.', 'Il est éteint. Clique son plus.'],
            ['Ça prend toute la place dans mon mix.', 'Baisse la réverbe, ajoute un High Pass, rétrécis Width.'],
            ['J’ai tout déréglé.', 'Cmd Z, ou rechoisis le preset.'],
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
            { nom: 'La face', ids: LIMBO_REGLAGES.base },
            { nom: 'Les sources', ids: LIMBO_REGLAGES.sources },
            { nom: 'Les modules', ids: LIMBO_REGLAGES.modules },
            { nom: 'Effet, réverbe, finition', ids: LIMBO_REGLAGES.espace },
            { nom: 'Les enveloppes', ids: LIMBO_REGLAGES.env },
            { nom: 'Le mouvement', ids: LIMBO_REGLAGES.mouvement },
            { nom: 'Dessiner une onde', ids: LIMBO_REGLAGES.dessin },
            { nom: 'La mutation', ids: LIMBO_REGLAGES.mutation },
            { nom: 'Jouer', ids: LIMBO_REGLAGES.jeu },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Du gros son d’ambiance.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Il est né pour faire des nappes et des drones qui n’en finissent pas.',
            'Deux jours plus tard, il a été refait : deux nouvelles sources, une grande réverbe, une carte des sons.',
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
              '31 décembre 2026',
              '1.2.1424',
              'Un plantage corrigé quand le son change sous une note.',
            ],
            [
              '27 décembre 2026',
              '1.1.1025',
              'Refait : Haze, Body, la grande réverbe, 133 sons.',
            ],
            [
              '25 décembre 2026',
              '0.1.612',
              'Ondes à dessiner, mutation, accordages, zones de clavier.',
            ],
            [
              '25 décembre 2026',
              '0.1.584',
              'Limbo arrive.',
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
            'Je voulais un synthé pour faire du gros son d’ambiance.',
            'Des sons vraiment extraordinaires, qui tiennent en petit et en très grand.',
            'Tiens un accord, ferme les yeux, et laisse-le voyager.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
