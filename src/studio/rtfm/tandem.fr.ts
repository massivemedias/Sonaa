/* LE GUIDE DE TANDEM, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/tandem.json), jamais recopies ici. */

import { TANDEM_AFFICHE, TANDEM_PRESETS, TANDEM_REGLAGES } from './tandem.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Tandem, in French
export const TANDEM_FR: Guide = {
  titreSeo: 'Tandem, le guide complet : le synthé analogique · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Tandem : deux oscillateurs, deux filtres, neuf cases, 139 sons à écouter, des percussions, six gestes, un tutoriel pas à pas et tous les réglages.',
  affiche: TANDEM_AFFICHE,
  slogan: 'Le synthé de tous les jours.',
  phrase: 'Deux oscillateurs, deux filtres, neuf cases. Simple à prendre en main, et il va loin.',
  vedette: {
    id: 'p-low-sun',
    nom: 'Écouter Low Sun',
    mot: 'Le son qui arrive avec Tandem.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Et ça sonne.',
      blocs: [
        { type: 'film', src: 'roues', alt: 'Les deux roues de Tandem tournent pendant que les accords changent', mesure: [1600, 610] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Tandem. Glisse-le sur une piste MIDI.'],
            ['Clique une famille', 'Un son arrive. Encore un clic : le suivant.'],
            ['Joue', 'Le clavier de l’ordinateur marche aussi (Maj M, puis Z).'],
            ['Tourne un geste', 'Sombre ou Brillant, Court ou Long : le son change, rien ne casse.'],
          ],
        },
        { type: 'astuce', texte: 'Au milieu, un geste ne change rien. Tu reviens toujours au preset.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'Neuf cases, dans l’ordre du son.',
      blocs: [
        {
          type: 'texte',
          p: ['En haut, les sons, les roues et les gestes. En bas, neuf cases : clique, le détail s’ouvre à leur place.'],
        },
        {
          type: 'visite',
          src: 'accueil',
          alt: 'La face de Tandem, numérotée de 1 à 9 : Osc A, Osc B, Mélange, Filtre, Env, LFO, Frappe, Voix, Espace',
          mesure: [1760, 672],
          zones: [
            { nom: 'Osc A', texte: 'La première onde.', chapitre: 'ondes', repere: [5.6, 66] },
            { nom: 'Osc B', texte: 'La deuxième, à côté.', chapitre: 'ondes', repere: [16.7, 66] },
            { nom: 'Mélange', texte: 'A, B, Sub, souffle, Ring.', chapitre: 'melange', repere: [27.7, 66] },
            { nom: 'Filtre', texte: 'Neuf filtres, deux si tu veux.', chapitre: 'filtre', repere: [38.7, 66] },
            { nom: 'Env', texte: 'La vie d’une note.', chapitre: 'env', repere: [49.7, 66] },
            { nom: 'LFO', texte: 'Ce qui bouge tout seul.', chapitre: 'lfo', repere: [60.7, 66] },
            { nom: 'Frappe', texte: 'Le choc des percussions.', chapitre: 'frappe', repere: [71.7, 66] },
            { nom: 'Voix', texte: 'Combien de notes, quelle largeur.', chapitre: 'voix', repere: [82.7, 66] },
            { nom: 'Espace', texte: 'Chorus, écho, pièce.', chapitre: 'espace', repere: [93.7, 66] },
          ],
        },
      ],
    },
    {
      id: 'ondes',
      court: 'Ondes',
      titre: 'Deux oscillateurs',
      slogan: 'Tout part de là.',
      blocs: [
        { type: 'image', src: 'case-osc-a', alt: 'La case Osc A ouverte : quatre ondes, la hauteur, Sweep et le volume', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Choisis une onde. Shape la déforme, quelle qu’elle soit.'],
        },
        {
          type: 'sons',
          titre: 'Les quatre ondes',
          sons: [
            { id: 'w-sine', nom: 'Sine', mot: 'Rond, un seul son.' },
            { id: 'w-triangle', nom: 'Triangle', mot: 'Doux, un peu creux.' },
            { id: 'w-saw', nom: 'Saw', mot: 'Riche, la base.' },
            { id: 'w-pulse', nom: 'Pulse', mot: 'Creux, comme un jeu.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Shape',
          sons: [
            { id: 'sh-rien', nom: 'Scie à 0 %', mot: 'Nette.' },
            { id: 'sh-fond', nom: 'Scie à 100 %', mot: 'Elle se dédouble.' },
            { id: 'sh-pulse', nom: 'Carré aminci', mot: 'Nasillard.' },
            { id: 'sh-pli', nom: 'Sinus plié', mot: 'Des harmoniques en plus.' },
          ],
        },
      ],
    },
    {
      id: 'melange',
      court: 'Mélange',
      titre: 'Mélange',
      slogan: 'Deux ondes, et ce qu’elles font ensemble.',
      blocs: [
        { type: 'image', src: 'case-melange', alt: 'La case Mélange ouverte : volumes de A et B, Sub, souffle, Ring, Drive et EQ', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Ajoute un morceau',
          sons: [
            { id: 'm-un', nom: 'A seul', mot: 'Une scie.' },
            { id: 'm-deux', nom: 'A et B', mot: 'Un peu désaccordées : ça vit.' },
            { id: 'm-quinte', nom: 'Une quinte', mot: 'B à +7.' },
            { id: 'm-octave', nom: 'Une octave dessous', mot: 'B à -12.' },
            { id: 'm-sub', nom: 'Avec Sub', mot: 'Le poids.' },
            { id: 'm-noise', nom: 'Avec du souffle', mot: 'De l’air.' },
            { id: 'm-ring', nom: 'Ring', mot: 'Métallique.' },
          ],
        },
        {
          type: 'sons',
          titre: 'A pousse B',
          sons: [
            { id: 'm-fm', nom: 'FM', mot: 'Comme une cloche.' },
            { id: 'm-sync', nom: 'Sync', mot: 'Un cri.' },
            { id: 'm-sweep', nom: 'Sweep', mot: 'La note tombe en place.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['FM et Fall', 'A secoue B ; Fall retombe le coup.'],
            ['Sync', 'B repart à chaque tour de A. Bouge sa hauteur : le timbre chante.'],
            ['Drive et Heat', 'Du grain, puis de la chaleur.'],
          ],
        },
      ],
    },
    {
      id: 'filtre',
      court: 'Filtre',
      titre: 'Le filtre',
      slogan: 'Il décide de la couleur.',
      blocs: [
        { type: 'image', src: 'grand-filtre', alt: 'Le filtre en grand : la courbe, le spectre et les neuf formes', mesure: [2240, 1280] },
        {
          type: 'texte',
          p: ['Tire le point : de côté Freq, de haut en bas Res. Env l’ouvre à chaque note.'],
        },
        {
          type: 'sons',
          titre: 'Les neuf formes',
          sons: [
            { id: 'f-lp-24', nom: 'LP 24', mot: 'Grave, net.' },
            { id: 'f-lp-12', nom: 'LP 12', mot: 'Plus ouvert.' },
            { id: 'f-bp-24', nom: 'BP 24', mot: 'Une fenêtre étroite.' },
            { id: 'f-bp-12', nom: 'BP 12', mot: 'Fenêtre large.' },
            { id: 'f-hp-24', nom: 'HP 24', mot: 'Sans graves.' },
            { id: 'f-hp-12', nom: 'HP 12', mot: 'Plus doux.' },
            { id: 'f-notch', nom: 'Notch', mot: 'Un creux.' },
            { id: 'f-formant', nom: 'Formant', mot: 'Une voyelle.' },
            { id: 'f-goominim', nom: 'GOOMINIM', mot: 'Chaud et gros.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Deux filtres',
          sons: [
            { id: 'r-serial', nom: 'Serial', mot: 'L’un après l’autre.' },
            { id: 'r-parallel', nom: 'Parallel', mot: 'Côte à côte.' },
            { id: 'r-split', nom: 'Split', mot: 'A dans l’un, B dans l’autre.' },
          ],
        },
      ],
    },
    {
      id: 'env',
      court: 'Env',
      titre: 'Enveloppes',
      slogan: 'La vie d’une note.',
      blocs: [
        { type: 'image', src: 'grand-enveloppes', alt: 'Les deux enveloppes en grand, volume en bleu et filtres en jaune', mesure: [2240, 1280] },
        {
          type: 'sons',
          titre: 'Le temps',
          sons: [
            { id: 'x-court', nom: 'Court', mot: 'Un coup.' },
            { id: 'x-long', nom: 'Long', mot: 'Il traîne.' },
            { id: 'x-lent', nom: 'Lent', mot: 'Il gonfle.' },
            { id: 'x-loop', nom: 'En boucle', mot: 'L’enveloppe devient un rythme.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tire un point', 'Le temps et le niveau, sur la courbe.'],
            ['Vel', 'Joue fort : plus fort et plus brillant.'],
            ['Once, Hold, Loop', 'Elle va au bout, elle tient, ou elle recommence.'],
          ],
        },
      ],
    },
    {
      id: 'lfo',
      court: 'LFO',
      titre: 'LFO et vibrato',
      slogan: 'Ça bouge tout seul.',
      blocs: [
        { type: 'image', src: 'grand-lfo', alt: 'Les deux LFO en grand, l’un carré, l’autre en triangle', mesure: [2240, 1280] },
        {
          type: 'sons',
          titre: 'Le même son',
          sons: [
            { id: 'l-rien', nom: 'Immobile', mot: 'Pour comparer.' },
            { id: 'l-filtre', nom: 'Sur le filtre', mot: 'Il s’ouvre en rythme.' },
            { id: 'l-volume', nom: 'Sur le volume', mot: 'Haché.' },
            { id: 'l-pas', nom: 'Steps', mot: 'Une marche au hasard.' },
            { id: 'l-shape', nom: 'Sur Shape', mot: 'L’onde respire.' },
            { id: 'l-vibrato', nom: 'Vibrato', mot: 'La note tremble.' },
            { id: 'l-deux', nom: 'Les deux', mot: 'Le filtre et l’onde.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Sync', 'Le LFO suit le tempo et le swing de la Session.'],
            ['Fade', 'Il arrive après la note.'],
            ['Molette', 'Elle ajoute du vibrato.'],
          ],
        },
      ],
    },
    {
      id: 'frappe',
      court: 'Frappe',
      titre: 'Percussions',
      slogan: '24 coups, un clic.',
      blocs: [
        { type: 'film', src: 'frappe', alt: 'La page Frappe : un clic sur un pad charge et joue le coup', mesure: [1600, 914] },
        {
          type: 'texte',
          p: ['Un clic charge le son et le joue. Punch, Click, Sweep et Hits le sculptent.'],
        },
        {
          type: 'sons',
          titre: 'Fabrique un kick',
          sons: [
            { id: 'h-rien', nom: 'Un sinus', mot: 'Mou.' },
            { id: 'h-sweep', nom: 'Avec Sweep', mot: 'La hauteur tombe.' },
            { id: 'h-punch', nom: 'Punch', mot: 'Ça claque.' },
            { id: 'h-click', nom: 'Click', mot: 'L’attaque.' },
            { id: 'h-heat', nom: 'Heat', mot: 'Plus gros.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Du souffle',
          sons: [
            { id: 'h-bruit', nom: 'Une caisse', mot: 'Du bruit, court.' },
            { id: 'h-hits', nom: 'Des claps', mot: 'Trois coups serrés.' },
          ],
        },
      ],
    },
    {
      id: 'gestes',
      court: 'Gestes',
      titre: 'Six gestes',
      slogan: 'Un potard, un sentiment.',
      blocs: [
        { type: 'film', src: 'gestes', alt: 'Les six gestes tournés l’un après l’autre', mesure: [1600, 610] },
        {
          type: 'texte',
          p: ['Six potards qui touchent plusieurs réglages à la fois. Au milieu, rien ne change.'],
        },
        {
          type: 'sons',
          titre: 'Le même son',
          sons: [
            { id: 'g-rien', nom: 'Au milieu', mot: 'Le départ.' },
            { id: 'g-bright-moins', nom: 'Sombre' },
            { id: 'g-bright-plus', nom: 'Brillant' },
            { id: 'g-length-moins', nom: 'Court' },
            { id: 'g-length-plus', nom: 'Long' },
            { id: 'g-bite-moins', nom: 'Doux' },
            { id: 'g-bite-plus', nom: 'Mordant' },
            { id: 'g-fat-moins', nom: 'Mince' },
            { id: 'g-fat-plus', nom: 'Gros' },
            { id: 'g-motion-moins', nom: 'Calme' },
            { id: 'g-motion-plus', nom: 'Vivant' },
            { id: 'g-distance-moins', nom: 'Près' },
            { id: 'g-distance-plus', nom: 'Loin' },
          ],
        },
      ],
    },
    {
      id: 'voix',
      court: 'Voix',
      titre: 'Voix',
      slogan: 'Une note ou douze.',
      blocs: [
        { type: 'image', src: 'case-voix', alt: 'La case Voix ouverte : Poly, Mono, Legato, Unison, l’éventail et Glide', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'Épaisseur',
          sons: [
            { id: 'v-un', nom: 'Deux ondes' },
            { id: 'v-unisson', nom: 'Unison 7', mot: 'Un mur.' },
            { id: 'v-chorus1', nom: 'Chorus I', mot: 'Lent et large.' },
            { id: 'v-chorus2', nom: 'Chorus II', mot: 'Plus vif.' },
            { id: 'v-drift', nom: 'Drift', mot: 'Un vieux synthé.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Glide',
          sons: [
            { id: 'v-glide-non', nom: 'Sans Glide' },
            { id: 'v-glide-oui', nom: 'Avec Glide', mot: 'Les notes coulent.' },
          ],
        },
      ],
    },
    {
      id: 'espace',
      court: 'Espace',
      titre: 'Espace',
      slogan: 'Autour du son.',
      blocs: [
        { type: 'image', src: 'case-espace', alt: 'La case Espace ouverte : Chorus, écho calé, pièce et sortie', mesure: [1760, 672] },
        {
          type: 'sons',
          titre: 'La même ligne',
          sons: [
            { id: 'e-sec', nom: 'Sec' },
            { id: 'e-echo', nom: 'Écho', mot: 'Calé sur le tempo.' },
            { id: 'e-room', nom: 'Room', mot: 'Une pièce.' },
            { id: 'e-large', nom: 'Width 180 %', mot: 'Très large.' },
            { id: 'e-mono', nom: 'Width 0 %', mot: 'Au centre.' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton son',
      slogan: 'D’une scie nue à ta basse, en six pas.',
      blocs: [
        {
          type: 'texte',
          p: ['Écoute chaque pas, puis fais-le. Pars du preset Init.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une scie', texte: 'Nue.', regle: 'Osc A en Saw, B au plus bas, filtre ouvert.' },
            { son: 'pas-2', titre: 'Un deuxième', texte: 'Plus gros.', regle: 'B en Pulse, Pitch -12, Fine +6.' },
            { son: 'pas-3', titre: 'Le filtre', texte: 'Il s’ouvre à chaque note.', regle: 'Freq 320 Hz, Res 30, Env 42, Decay des filtres 260 ms.' },
            { son: 'pas-4', titre: 'La note', texte: 'Courte, une à la fois.', regle: 'Decay 600 ms, Sustain 35, Release 80, Voix Mono.' },
            { son: 'pas-5', titre: 'Le poids', texte: 'Il claque.', regle: 'Drive 10, Sub -8, Punch 30.' },
            { son: 'pas-6', titre: 'L’espace', texte: 'Il reste à jouer.', regle: 'Écho 20 % en 1/8 D, Back 35, Room 15.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre.' },
      ],
    },
    {
      id: 'sons',
      court: '139 presets',
      titre: '139 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['Rangés par famille. Le suivant part tout seul. Hasard croise deux sons d’une famille.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: TANDEM_PRESETS[0][0], mot: 'Rondes et lourdes.', sons: TANDEM_PRESETS[0][1] },
            { nom: TANDEM_PRESETS[1][0], mot: 'Devant.', sons: TANDEM_PRESETS[1][1] },
            { nom: TANDEM_PRESETS[2][0], mot: 'Lentes, larges.', sons: TANDEM_PRESETS[2][1] },
            { nom: TANDEM_PRESETS[3][0], mot: 'Comme un ensemble.', sons: TANDEM_PRESETS[3][1] },
            { nom: TANDEM_PRESETS[4][0], mot: 'Ça sonne fort.', sons: TANDEM_PRESETS[4][1] },
            { nom: TANDEM_PRESETS[5][0], mot: 'Pianos et orgues.', sons: TANDEM_PRESETS[5][1] },
            { nom: TANDEM_PRESETS[6][0], mot: 'Court, pincé.', sons: TANDEM_PRESETS[6][1] },
            { nom: TANDEM_PRESETS[7][0], mot: 'Un coup sec.', sons: TANDEM_PRESETS[7][1] },
            { nom: TANDEM_PRESETS[8][0], mot: 'Kicks, caisses, chapeaux.', sons: TANDEM_PRESETS[8][1] },
            { nom: TANDEM_PRESETS[9][0], mot: 'Du métal.', sons: TANDEM_PRESETS[9][1] },
            { nom: TANDEM_PRESETS[10][0], mot: 'Des rythmes tout seuls.', sons: TANDEM_PRESETS[10][1] },
            { nom: TANDEM_PRESETS[11][0], mot: 'Bruits et montées.', sons: TANDEM_PRESETS[11][1] },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Cousins',
      titre: 'Ses cousins',
      slogan: 'Tu les connais déjà.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'Ableton Analog', pareil: 'Deux oscillateurs, deux filtres, deux enveloppes.', ici: 'Le même esprit, avec une face par partie.' },
            { nom: 'Roland Juno-106', pareil: 'Son chorus large.', ici: 'Chorus I et II, réglés sur ses mesures connues.' },
            { nom: 'Moog Minimoog', pareil: 'Un filtre en échelle, chaud.', ici: 'La forme GOOMINIM du filtre.' },
            { nom: 'Sequential Prophet-5', pareil: 'Le synthé à tout faire.', ici: 'Basses, nappes, cuivres : douze familles.' },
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
            ['Je n’entends rien.', 'La piste est-elle armée ? Freq tout en bas ferme le filtre. A et B au plus bas, sans Sub ni souffle : silence.'],
            ['Mon accord ne sort pas.', 'Voix est sur Mono ou Legato. Passe en Poly.'],
            ['Un réglage est pâle.', 'Il dort. Detune attend Unison, Gap attend Hits, Color attend du souffle. Tourne ce qui le réveille.'],
            ['Le son est trop large pour une basse.', 'Spread près de 0 %, Width à 0 %.'],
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
            { nom: 'La face', ids: TANDEM_REGLAGES.base },
            { nom: 'Les oscillateurs', ids: TANDEM_REGLAGES.ondes },
            { nom: 'Le mélange', ids: TANDEM_REGLAGES.melange },
            { nom: 'Les filtres', ids: TANDEM_REGLAGES.filtre },
            { nom: 'Les enveloppes', ids: TANDEM_REGLAGES.env },
            { nom: 'LFO et vibrato', ids: TANDEM_REGLAGES.lfo },
            { nom: 'La frappe', ids: TANDEM_REGLAGES.frappe },
            { nom: 'La voix', ids: TANDEM_REGLAGES.voix },
            { nom: 'L’espace et la sortie', ids: TANDEM_REGLAGES.espace },
            { nom: 'Les six gestes', ids: TANDEM_REGLAGES.gestes },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Un Analog à la maison.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Au départ : un synthé simple, beau et complet, comme celui qu’on ouvre sans réfléchir.',
            'Deux jours plus tard, il a été refait : neuf cases, deux roues, des percussions, et une place pour chaque réglage.',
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
              '28 décembre 2026',
              '1.2.1230',
              'En grand : les roues debout, sept onglets.',
            ],
            [
              '27 décembre 2026',
              '1.1.1112',
              'Six gestes, des ondes à leur vraie forme, 18 réglages de plus.',
            ],
            [
              '27 décembre 2026',
              '1.1.1078',
              'Refait : neuf cases, deux roues, 139 sons, les percussions et Hasard.',
            ],
            [
              '25 décembre 2026',
              '0.1.492',
              'Tandem arrive, avec cinquante sons.',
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
            'Je voulais mon Analog à moi.',
            'Tout doit être là, et si c’est trop réduit, c’est facile d’accès. Et faire une percussion doit être facile.',
            'Clique une famille et joue. Le reste vient tout seul.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
