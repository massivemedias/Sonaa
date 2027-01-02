/* LE GUIDE DE VINTAGE, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/vintage.json), jamais recopies ici. */

import { VINTAGE_AFFICHE, VINTAGE_PRESETS, VINTAGE_REGLAGES } from './vintage.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Vintage, in French
export const VINTAGE_FR: Guide = {
  titreSeo: 'Vintage, le guide complet : huit synthés d’époque · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Vintage : huit machines d’époque et leur façade, cinq « comment faire », un son monté en six pas et 458 presets à écouter.',
  affiche: VINTAGE_AFFICHE,
  slogan: 'Huit synthés, un seul plugin.',
  phrase: 'De 1970 à 2002. Chacun a sa façade, ses boutons, son filtre et son caractère.',
  vedette: {
    id: 'p-mini-deep-contour',
    nom: 'Écouter Deep Contour',
    mot: 'Trois oscillateurs, un filtre, une basse.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Choisis une machine, puis un son.',
      blocs: [
        { type: 'image', src: 'etagere', alt: 'L’étagère : les huit machines en petit, avec leur année', mesure: [2480, 672] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Vintage. Glisse-le sur une piste MIDI.'],
            ['Ouvre l’étagère', 'Un clic sur le petit portrait, à gauche. Les huit arrivent.'],
            ['Choisis un son', 'La liste est dessous, rangée par famille.'],
            ['Tourne', 'Le filtre d’abord : Cutoff, Freq ou Frequency selon la machine.'],
          ],
        },
        { type: 'astuce', texte: 'Change de machine sans crainte : chacune retrouve ses réglages quand tu reviens.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'La façade change, le reste ne bouge pas.',
      blocs: [
        {
          type: 'texte',
          p: ['À gauche, le choix. Au milieu, la machine. En haut et en bas, ce que Sonaa Studio ajoute aux huit.'],
        },
        {
          type: 'visite',
          src: 'face-mini',
          alt: 'La face de Vintage numérotée : machine, listes, réglages communs, oscillateurs, mélange, filtre, deuxième panneau, voix',
          mesure: [2480, 672],
          zones: [
            { nom: 'La machine', texte: 'Les flèches, ou un clic : l’étagère.', chapitre: 'machines', repere: [5.6, 18] },
            { nom: 'Deux listes', texte: 'D’origine ou Sonaa.', chapitre: 'sons', repere: [5.6, 45] },
            { nom: 'Ce qu’on ajoute', texte: 'Force, usure, molette.', chapitre: 'commun', repere: [54.5, 8.5] },
            { nom: 'Les ondes', texte: 'Trois oscillateurs, ici.', chapitre: 'goominim', repere: [39, 31] },
            { nom: 'Le mélange', texte: 'Chacun son volume.', chapitre: 'goominim', repere: [58.5, 51] },
            { nom: 'Le filtre', texte: 'Et ses deux enveloppes.', chapitre: 'goominim', repere: [78, 49] },
            { nom: 'La main gauche', texte: 'Le deuxième panneau.', chapitre: 'goominim', repere: [36, 82] },
            { nom: 'Un son de dehors', texte: 'Une piste entre dans la machine.', chapitre: 'commun', repere: [60, 84.5] },
            { nom: 'Les voix', texte: 'Combien, et où.', chapitre: 'commun', repere: [45, 95.5] },
          ],
        },
      ],
    },
    {
      id: 'machines',
      court: 'Machines',
      titre: 'Les huit',
      slogan: 'Une phrase chacune, pour choisir.',
      blocs: [
        { type: 'film', src: 'machines', alt: 'Les huit machines l’une après l’autre, chacune avec un son à elle', mesure: [1600, 434] },
        {
          type: 'sons',
          titre: 'Le son avec lequel chacune arrive',
          sons: [
            { id: 'm-mini', nom: 'GOOMINIM', mot: '1970. La grosse basse.' },
            { id: 'm-voyage', nom: 'REGAYOV', mot: '2002. Un filtre par oreille.' },
            { id: 'm-uno', nom: '601ONUJ', mot: '1984. Les nappes et leur chorus.' },
            { id: 'm-oracle', nom: '5TEHPORP', mot: '1978. Cuivres et sync.' },
            { id: 'm-obi', nom: 'AXBO', mot: '1981. Huit voix, énormes.' },
            { id: 'm-sixop', nom: '7XD', mot: '1983. Le piano de verre.' },
            { id: 'm-semi', nom: '02SM', mot: '1978. Des cris et des câbles.' },
            { id: 'm-duo', nom: 'YESSYDO', mot: '1972. Le funk, à deux notes.' },
          ],
        },
      ],
    },
    {
      id: 'goominim',
      court: 'GOOMINIM',
      titre: 'GOOMINIM',
      slogan: 'Une note à la fois, et c’est assez.',
      blocs: [
        { type: 'image', src: 'face-mini', alt: 'La façade de GOOMINIM : bois, trois rangées de potards', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Lis-la de gauche à droite : trois oscillateurs, leur mélange, le filtre, le volume.'],
        },
        {
          type: 'sons',
          titre: 'Empiler',
          sons: [
            { id: 'mi-un', nom: 'Osc 1', mot: 'Seul.' },
            { id: 'mi-deux', nom: '+ Osc 2', mot: 'Une quinte plus haut.' },
            { id: 'mi-trois', nom: '+ Osc 3', mot: '32’ : le sol tremble.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Six ondes',
          sons: [
            { id: 'mi-triangle', nom: 'Triangle', mot: 'Douce.' },
            { id: 'mi-shark', nom: 'Shark', mot: 'Entre les deux.' },
            { id: 'mi-saw', nom: 'Saw', mot: 'Pleine.' },
            { id: 'mi-square', nom: 'Square', mot: 'Creuse.' },
            { id: 'mi-wide', nom: 'Wide', mot: 'Plus serrée.' },
            { id: 'mi-narrow', nom: 'Narrow', mot: 'Nasale.' },
          ],
        },
        { type: 'film', src: 'coupure', alt: 'Cutoff s’ouvre puis se referme pendant que la basse joue', mesure: [1600, 434] },
        {
          type: 'sons',
          titre: 'Emphasis : le filtre chante',
          sons: [
            { id: 'mi-res0', nom: '0', mot: 'Rond.' },
            { id: 'mi-res50', nom: '5', mot: 'Il parle.' },
            { id: 'mi-res80', nom: '8', mot: 'Il siffle avec toi.' },
          ],
        },
        {
          type: 'sons',
          titre: 'La sortie dans l’entrée',
          sons: [
            { id: 'mi-retour0', nom: 'Sans' },
            { id: 'mi-retour', nom: 'Avec', mot: 'External In levé : ça épaissit, puis ça grogne.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: 'regayov',
      court: 'REGAYOV',
      titre: 'REGAYOV',
      slogan: 'Un filtre par oreille.',
      blocs: [
        { type: 'image', src: 'face-voyage', alt: 'La façade de REGAYOV : cuir, surface tactile et écran bleu', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Ses ondes n’ont pas de crans : elles se fondent l’une dans l’autre. Au milieu, pose la souris sur la surface : de côté Cutoff, de haut en bas Resonance.'],
        },
        {
          type: 'sons',
          titre: 'L’onde qui glisse',
          sons: [
            { id: 'vo-triangle', nom: 'Triangle' },
            { id: 'vo-scie', nom: 'Scie' },
            { id: 'vo-carre', nom: 'Carré' },
            { id: 'vo-fine', nom: 'Fine' },
            { id: 'vo-voyage', nom: 'Tout le trajet', mot: 'Un LFO la promène.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Deux filtres',
          sons: [
            { id: 'vo-ensemble', nom: 'Ensemble', mot: 'Spacing au centre.' },
            { id: 'vo-ecarte', nom: 'Écartés', mot: 'Chaque oreille a le sien. Mets un casque.' },
            { id: 'vo-hautbas', nom: 'High Low', mot: 'Un passe-haut, puis un passe-bas.' },
          ],
        },
        {
          type: 'sons',
          titre: 'La pente',
          sons: [
            { id: 'vo-pente1', nom: '1 pôle', mot: 'Ouvert, aéré.' },
            { id: 'vo-pente4', nom: '4 pôles', mot: 'Rond, sombre.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '601onuj',
      court: '601ONUJ',
      titre: '601ONUJ',
      slogan: 'Un oscillateur et un chorus.',
      blocs: [
        { type: 'image', src: 'face-uno', alt: 'La façade de 601ONUJ : des curseurs et de grosses touches de couleur', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Un seul oscillateur par note, mais trois sons dedans : Saw, Pulse et Sub. Tout est en curseurs : tu vois le son d’un coup d’œil.'],
        },
        {
          type: 'sons',
          titre: 'Ce qu’il mélange',
          sons: [
            { id: 'un-scie', nom: 'Saw', mot: 'La scie.' },
            { id: 'un-pwm', nom: 'Pulse, PWM', mot: 'Elle respire toute seule.' },
            { id: 'un-sub', nom: '+ Sub', mot: 'Une octave dessous.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le chorus, sa signature',
          sons: [
            { id: 'un-chorus0', nom: 'Off', mot: 'Étroit.' },
            { id: 'un-chorus1', nom: 'I', mot: 'Large et lent.' },
            { id: 'un-chorus2', nom: 'II', mot: 'Plus vite, plus mouillé.' },
          ],
        },
        {
          type: 'sons',
          titre: 'HPF',
          sons: [
            { id: 'un-hpf-basse', nom: 'Bass', mot: 'Gonfle le grave.' },
            { id: 'un-hpf-plat', nom: 'Flat', mot: 'Ne touche à rien.' },
            { id: 'un-hpf-haut', nom: '2', mot: 'Laisse la place à la basse.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '5tehporp',
      court: '5TEHPORP',
      titre: '5TEHPORP',
      slogan: 'Deux oscillateurs qui se tordent.',
      blocs: [
        { type: 'image', src: 'face-oracle', alt: 'La façade de 5TEHPORP : noyer, potards striés, touches grises', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Poly Mod est son secret : l’enveloppe du filtre et l’oscillateur B bougent A, note par note.'],
        },
        {
          type: 'sons',
          titre: 'Poly Mod',
          sons: [
            { id: 'or-mod0', nom: 'Sans', mot: 'Un son simple.' },
            { id: 'or-mod', nom: 'B dans Freq A', mot: 'Une cloche.' },
            { id: 'or-modfiltre', nom: 'B dans le filtre', mot: 'Il gratte.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sync',
          sons: [
            { id: 'or-sync0', nom: 'Sans' },
            { id: 'or-sync', nom: 'Avec', mot: 'B force A à repartir : il crie.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le reste',
          sons: [
            { id: 'or-normal', nom: 'Cinq voix', mot: 'Son calme.' },
            { id: 'or-unison', nom: 'Unison', mot: 'Les cinq sur une note.' },
            { id: 'or-rev2', nom: 'Rev 1/2', mot: 'Son premier filtre.' },
            { id: 'or-rev3', nom: 'Rev 3', mot: 'Le suivant.' },
          ],
        },
        { type: 'astuce', texte: 'Le deuxième panneau accorde chaque note de la gamme, une par une.' },
      ],
      sous: true,
    },
    {
      id: 'axbo',
      court: 'AXBO',
      titre: 'AXBO',
      slogan: 'Huit voix un peu fausses. Exprès.',
      blocs: [
        { type: 'image', src: 'face-obi', alt: 'La façade d’AXBO : aluminium, filets bleus, touches à voyant', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Chaque voix a son petit défaut et sa place entre les oreilles. C’est ce qui la rend énorme.'],
        },
        {
          type: 'sons',
          titre: 'Son filtre',
          sons: [
            { id: 'ob-2p', nom: '2 P', mot: 'Ouvert, brillant.' },
            { id: 'ob-4p', nom: '4 P', mot: 'Plus rond.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Chord : un doigt, un accord',
          sons: [
            { id: 'ob-note', nom: 'Off', mot: 'La note.' },
            { id: 'ob-quinte', nom: 'Fifth', mot: 'Deux notes.' },
            { id: 'ob-min7', nom: 'Minor 7', mot: 'Quatre.' },
            { id: 'ob-min9', nom: 'Minor 9', mot: 'Tout de suite chic.' },
          ],
        },
        {
          type: 'sons',
          titre: 'La justesse',
          sons: [
            { id: 'ob-juste', nom: 'Trop juste', mot: 'Age et Spread à zéro.' },
            { id: 'ob-vieux', nom: 'Vivante', mot: 'Les deux levés.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '7xd',
      court: '7XD',
      titre: '7XD',
      slogan: 'Six ondes pures, aucun filtre.',
      blocs: [
        { type: 'image', src: 'operateur', alt: '7XD : les 32 algorithmes, l’écran vert, l’opérateur 2 ouvert', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Un opérateur est une onde ronde. En vert, ceux qu’on entend. En orange, ceux qui les tordent. Clique un opérateur pour le régler.'],
        },
        {
          type: 'sons',
          titre: 'Op 2 tord op 1',
          sons: [
            { id: 'si-nu', nom: '0', mot: 'Rond.' },
            { id: 'si-peu', nom: '60', mot: 'Il s’éclaire.' },
            { id: 'si-fort', nom: '88', mot: 'Il mord.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Coarse : le rapport fait le timbre',
          sons: [
            { id: 'si-rapport2', nom: '2', mot: 'Creux.' },
            { id: 'si-rapport3', nom: '3', mot: 'Une clarinette.' },
            { id: 'si-rapport7', nom: '7', mot: 'Du verre.' },
            { id: 'si-rapport14', nom: '14', mot: 'Le marteau du piano.' },
            { id: 'si-faux', nom: '3,5', mot: 'Une cloche fausse.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le même son, cinq algorithmes',
          sons: [
            { id: 'si-alg1', nom: '1' },
            { id: 'si-alg5', nom: '5' },
            { id: 'si-alg16', nom: '16' },
            { id: 'si-alg22', nom: '22' },
            { id: 'si-alg32', nom: '32', mot: 'Un orgue.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Feedback',
          sons: [
            { id: 'si-retour0', nom: 'Sans' },
            { id: 'si-retour7', nom: 'Avec', mot: 'À 7, l’onde se tord elle-même.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: '02sm',
      court: '02SM',
      titre: '02SM',
      slogan: 'Deux filtres qui crient, et des câbles.',
      blocs: [
        { type: 'film', src: 'cables', alt: 'Des câbles qu’on tire d’une prise à l’autre, et le son qui change', mesure: [1600, 434] },
        {
          type: 'texte',
          p: ['Sans câble, elle joue déjà. Un câble prend la place de ce qui était branché d’office.'],
        },
        {
          type: 'gestes',
          items: [
            ['Tirer d’une prise à l’autre', 'Brancher.'],
            ['Lâcher dans le vide', 'Débrancher.'],
            ['Cliquer une prise', 'La liste de tout ce qui peut y aller.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Ses deux filtres',
          sons: [
            { id: 'se-bas', nom: 'Passe-bas', mot: 'Sage.' },
            { id: 'se-bascrie', nom: 'Peak', mot: 'Il crie.' },
            { id: 'se-deux', nom: 'Les deux', mot: 'Un passe-haut qui chante devant.' },
            { id: 'se-rev1', nom: 'Rev 1', mot: 'Rude.' },
            { id: 'se-rev2', nom: 'Rev 2', mot: 'Plus propre.' },
            { id: 'se-ring', nom: 'Ring', mot: 'Du métal.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: 'yessydo',
      court: 'YESSYDO',
      titre: 'YESSYDO',
      slogan: 'Deux notes, et le hasard.',
      blocs: [
        { type: 'image', src: 'face-duo', alt: 'La façade de YESSYDO : tôle claire et curseurs de couleur', mesure: [2480, 672] },
        {
          type: 'texte',
          p: ['Tiens deux touches : VCO 1 prend la plus basse, VCO 2 la plus haute. Sample and Hold tire une valeur au hasard à chaque coup d’horloge.'],
        },
        {
          type: 'sons',
          titre: 'Deux touches',
          sons: [
            { id: 'du-une', nom: 'Une', mot: 'Les deux ensemble.' },
            { id: 'du-deux', nom: 'Deux', mot: 'Chacun la sienne.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le mouvement',
          sons: [
            { id: 'du-sh', nom: 'Sample and Hold', mot: 'Le filtre saute au hasard.' },
            { id: 'du-marches', nom: 'En marches', mot: 'La hauteur, cette fois.' },
            { id: 'du-repete', nom: 'Repeat', mot: 'Le LFO rejoue la note.' },
            { id: 'du-ring', nom: 'Ring', mot: 'Du métal qui grince.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Trois époques, trois filtres',
          sons: [
            { id: 'du-rev1', nom: 'Rev 1', mot: 'Clair.' },
            { id: 'du-rev2', nom: 'Rev 2', mot: 'Rond.' },
            { id: 'du-rev3', nom: 'Rev 3', mot: 'Net.' },
          ],
        },
      ],
      sous: true,
    },
    {
      id: 'commun',
      court: 'En commun',
      titre: 'Aux huit',
      slogan: 'Ce que Sonaa Studio ajoute.',
      blocs: [
        {
          type: 'sons',
          titre: 'Age',
          sons: [
            { id: 'co-age0', nom: '0 %', mot: 'Neuve.' },
            { id: 'co-age100', nom: '100 %', mot: 'Elle sort du grenier.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Unison',
          sons: [
            { id: 'co-un1', nom: 'Une voix' },
            { id: 'co-un5', nom: 'Cinq voix', mot: 'Sur la même note.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le jeu',
          sons: [
            { id: 'co-force', nom: 'Vel > Filter', mot: 'Jouer fort ouvre le filtre.' },
            { id: 'co-glide', nom: 'Glide', mot: 'Legato : les notes liées glissent.' },
          ],
        },
        {
          type: 'texte',
          p: ['Un son de dehors : sur GOOMINIM, REGAYOV, 02SM et YESSYDO, choisis une piste au lieu de « Aucune piste ». Sa voix ou sa batterie passe dans le filtre.'],
        },
        { type: 'astuce', texte: 'Sur 7XD, Age s’appelle Grain : c’est la rudesse de ses vieux convertisseurs.' },
      ],
    },
    {
      id: 'grand',
      court: 'En grand',
      titre: 'En grand',
      slogan: 'De plus gros potards, et un clavier.',
      blocs: [
        { type: 'film', src: 'grand', alt: 'Quatre machines en grand, avec leurs touches et leurs molettes', mesure: [1600, 1030] },
        {
          type: 'texte',
          p: ['Le rond aux deux pointes l’agrandit. La façade se replie sur deux lignes, et le clavier se joue à la souris : plus bas sur la touche, plus fort.'],
        },
      ],
    },
    {
      id: 'faire',
      court: 'Comment faire',
      titre: 'Comment faire',
      slogan: 'Cinq sons qu’on veut vite.',
      blocs: [
        {
          type: 'comment',
          titre: '1. Une grosse basse',
          src: 'face-mini',
          alt: 'GOOMINIM',
          mesure: [2480, 672],
          pas: [
            ['Les ondes', 'GOOMINIM. Osc 1 et 2 : Saw, 16’, le deuxième à +6. Osc 3 : Square, 32’.'],
            ['Le filtre', 'Cutoff 150 Hz, Emphasis 25, Contour 45. Decay 280 ms, Sustain 15.'],
            ['La colère', 'Monte External In sans choisir de piste : la sortie revient dans l’entrée.'],
          ],
          sons: [
            { id: 'h-basse-1', nom: 'Les ondes' },
            { id: 'h-basse-2', nom: 'Le filtre' },
            { id: 'h-basse-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '2. Une nappe qui flotte',
          src: 'face-uno',
          alt: '601ONUJ',
          mesure: [2480, 672],
          pas: [
            ['L’onde', '601ONUJ. Saw et Pulse, PWM 70 mené par le LFO à 0,6 Hz.'],
            ['Le temps', 'Freq 1,6 kHz. Attack 600 ms, Decay 3 s, Sustain 75, Release 1,6 s.'],
            ['La largeur', 'Chorus I, HPF sur 1.'],
          ],
          sons: [
            { id: 'h-nappe-1', nom: 'L’onde' },
            { id: 'h-nappe-2', nom: 'Le temps' },
            { id: 'h-nappe-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '3. Un piano électrique',
          src: 'operateur',
          alt: '7XD, l’opérateur 2 ouvert',
          mesure: [2480, 672],
          pas: [
            ['La base', '7XD, algorithme 5. Op 1 seul : Coarse 1, il descend lentement.'],
            ['Le marteau', 'Op 2 : Coarse 14, niveau 62, Velocity 6. Plus tu frappes, plus il brille.'],
            ['Le corps', 'Op 3 et 4, un peu désaccordés. Feedback 3.'],
          ],
          sons: [
            { id: 'h-piano-1', nom: 'La base' },
            { id: 'h-piano-2', nom: 'Le marteau' },
            { id: 'h-piano-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '4. Un filtre qui saute au hasard',
          src: 'cables',
          alt: '02SM et ses trois câbles',
          mesure: [2480, 672],
          pas: [
            ['L’horloge', '02SM. MG Sqr vers Clock : le LFO donne les coups.'],
            ['Le hasard', 'White vers S/H In, S/H vers Total. LP MG à 35.'],
            ['La hauteur', 'Fm MG à 25 : elle saute aussi.'],
            ['Toute seule', 'MG Sqr vers Trig In : elle joue sans toi.'],
          ],
          sons: [
            { id: 'se-cable0', nom: 'Sans câble' },
            { id: 'se-cable1', nom: 'Le hasard' },
            { id: 'se-cable2', nom: 'La hauteur' },
            { id: 'se-cable3', nom: 'Toute seule' },
          ],
        },
        {
          type: 'comment',
          titre: '5. Un duo à un seul synthé',
          src: 'face-duo',
          alt: 'YESSYDO',
          mesure: [2480, 672],
          pas: [
            ['Deux timbres', 'YESSYDO. VCO 1 : Square. VCO 2 : Saw. Tiens deux notes.'],
            ['Le filtre', 'Cutoff 350, Resonance 45, enveloppe 55. Decay 300 ms, Sustain 25.'],
            ['La vie', 'S/H vers le filtre : 30. LFO 8 Hz, Glide 60 ms.'],
          ],
          sons: [
            { id: 'h-deux-1', nom: 'Deux timbres' },
            { id: 'h-deux-2', nom: 'Le filtre' },
            { id: 'h-deux-3', nom: 'Fini' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton son',
      slogan: 'Des cuivres géants, en six pas.',
      blocs: [
        {
          type: 'texte',
          p: ['Sur AXBO. Écoute chaque pas, puis fais-le. Choisis Init dans la liste : on part de rien.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une scie', texte: 'Nue.', regle: 'Osc 1 : Saw. Osc 2 au plus bas.' },
            { son: 'pas-2', titre: 'Deux scies', texte: 'Ça bat, ça s’épaissit.', regle: 'Osc 2 : Saw, Detune +12.' },
            { son: 'pas-3', titre: 'Le filtre', texte: 'Il s’ouvre à chaque accord.', regle: '4 P, Frequency 350, Resonance 10, Modulation 45. Filtre : Decay 700 ms, Sustain 45, Release 200 ms.' },
            { son: 'pas-4', titre: 'Le souffle', texte: 'Des lèvres, pas un marteau.', regle: 'Filtre : Attack 70 ms.' },
            { son: 'pas-5', titre: 'La main', texte: 'Joue plus fort, ça brille.', regle: 'Loudness : Attack 12 ms, Release 260 ms. Vel > Filter 35.' },
            { son: 'pas-6', titre: 'La foule', texte: 'Voilà tes cuivres.', regle: 'Age 50, Spread 70. Unison, 2 voix par note, Detune 10.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre.' },
      ],
    },
    {
      id: 'sons',
      court: 'Presets',
      titre: '458 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['D’origine : des réglages publiés à l’époque, recopiés potard par potard. Sonaa : les nôtres. Le suivant part tout seul.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: 'GOOMINIM, d’origine', mot: '22', cle: 'mini', sons: VINTAGE_PRESETS[0][1] },
            { nom: 'GOOMINIM, Sonaa', mot: '20', cle: 'mini', sons: VINTAGE_PRESETS[1][1] },
            { nom: 'REGAYOV, Sonaa', mot: '19', cle: 'voyage', sons: VINTAGE_PRESETS[2][1] },
            { nom: '601ONUJ, Sonaa', mot: '54', cle: 'uno', sons: VINTAGE_PRESETS[3][1] },
            { nom: '5TEHPORP, d’origine', mot: '38', cle: 'oracle', sons: VINTAGE_PRESETS[4][1] },
            { nom: '5TEHPORP, Sonaa', mot: '21', cle: 'oracle', sons: VINTAGE_PRESETS[5][1] },
            { nom: 'AXBO, d’origine', mot: '103', cle: 'obi', sons: VINTAGE_PRESETS[6][1] },
            { nom: 'AXBO, Sonaa', mot: '25', cle: 'obi', sons: VINTAGE_PRESETS[7][1] },
            { nom: '7XD, Sonaa', mot: '50', cle: 'sixop', sons: VINTAGE_PRESETS[8][1] },
            { nom: '02SM, d’origine', mot: '30', cle: 'semi', sons: VINTAGE_PRESETS[9][1] },
            { nom: '02SM, Sonaa', mot: '31', cle: 'semi', sons: VINTAGE_PRESETS[10][1] },
            { nom: 'YESSYDO, d’origine', mot: '14', cle: 'duo', sons: VINTAGE_PRESETS[11][1] },
            { nom: 'YESSYDO, Sonaa', mot: '31', cle: 'duo', sons: VINTAGE_PRESETS[12][1] },
          ],
        },
      ],
    },
    {
      id: 'laquelle',
      court: 'Laquelle ?',
      titre: 'Laquelle ?',
      slogan: 'Tu cherches un son, pas une année.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['Une basse énorme', 'GOOMINIM. Pour la fermer net et la rejouer en rythme, va plutôt voir Bass.'],
            ['Une basse large, qui bouge', 'REGAYOV, filtres écartés.'],
            ['Une nappe douce', '601ONUJ avec son chorus. Plus grande : AXBO.'],
            ['Des cuivres', 'AXBO pour la taille, 5TEHPORP pour le mordant.'],
            ['Un lead qui déchire', '5TEHPORP avec Sync, ou 02SM avec Peak.'],
            ['Un piano, une cloche', '7XD. Aucune autre ne sait faire ça.'],
            ['Des bruits de robot', '02SM et ses câbles, YESSYDO et son hasard.'],
            ['Un son à construire vite', 'Tandem : tout est au même endroit, sans époque.'],
          ],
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
            ['Une seule note sort.', 'C’est normal sur GOOMINIM, REGAYOV et 02SM. Ailleurs : éteins Legato et Unison.'],
            ['La molette ne fait rien.', 'Choisis ce qu’elle bouge : Osc Mod ou Filter Mod sur GOOMINIM, un câble sur 02SM.'],
            ['Un la sonne sans arrêt.', 'A-440 est allumé. Il sert à accorder, éteins-le.'],
            ['02SM s’est tue.', 'Un câble a pris la place du clavier ou du volume. Lâche-le dans le vide.'],
            ['C’est un peu faux.', 'C’est Age. À zéro, tout est juste.'],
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
          p: ['Une machine ne montre que les siens. Clique un groupe pour l’ouvrir.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'Sur les huit', ids: VINTAGE_REGLAGES.commun },
            { nom: 'Les oscillateurs', ids: VINTAGE_REGLAGES.ondes },
            { nom: 'LFO et modulation', ids: VINTAGE_REGLAGES.mouvement },
            { nom: 'Le filtre', ids: VINTAGE_REGLAGES.filtre },
            { nom: 'Les enveloppes et le volume', ids: VINTAGE_REGLAGES.enveloppes },
            { nom: 'La main gauche', ids: VINTAGE_REGLAGES.main },
            { nom: '7XD : les opérateurs', ids: VINTAGE_REGLAGES.sixop },
            { nom: '02SM : ses panneaux', ids: VINTAGE_REGLAGES.semi },
            { nom: '02SM : les prises', ids: VINTAGE_REGLAGES.prises },
            { nom: 'YESSYDO', ids: VINTAGE_REGLAGES.duo },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Un petit bijou, disait la commande.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Vintage est né le jour de Noël 2026, avec six machines. Deux jours plus tard, tout était refait : une façade d’époque chacune, et de vrais boutons.',
            'Les réglages d’origine viennent des manuels et des fiches publiées avec ces machines. Le son est calculé ici, sans un seul sample.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              '31 décembre 2026',
              '1.2.1434',
              'Un preset « Maudite Machine » dans chaque machine.',
            ],
            [
              '30 décembre 2026',
              '1.2.1421',
              '02SM et YESSYDO arrivent. Plus large, deux panneaux.',
            ],
            [
              '27 décembre 2026',
              '1.1',
              'Les façades d’époque, puis les vrais boutons.',
            ],
            [
              '25 décembre 2026',
              '1.1',
              'Vintage arrive, avec six machines.',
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
            'Je voulais les synthés que tout le monde a entendus sans connaître leur nom.',
            'Pas une image avec des boutons : chaque potard est là, et il fait ce qu’il doit faire.',
            'Commence par GOOMINIM, une seule note, et tourne le filtre.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
