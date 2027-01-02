/* LE GUIDE DE PATCH, en francais. Le modele : modele.ts. Les textes des modules
 * viennent de l'app (donnees/patch.json), jamais recopies ici. */

import { PATCH_AFFICHE, PATCH_PRESETS, PATCH_REGLAGES } from './patch.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Patch, in French
export const PATCH_FR: Guide = {
  titreSeo: 'Patch, le guide complet : fabrique ton synthé ou ton effet · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Patch : 81 modules à relier, 21 blocs d’un clic, cinq « comment faire », un son monté en sept pas et 53 presets à écouter.',
  affiche: PATCH_AFFICHE,
  slogan: 'Tu relies, ça sonne.',
  phrase: 'Un synthé, un effet, une image qui bouge : tu les fabriques avec des câbles.',
  vedette: {
    id: 'p-hypno-steps',
    nom: 'Écouter Hypno Steps',
    mot: 'Huit modules, et la machine joue.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Commence par un son déjà fait.',
      blocs: [
        { type: 'image', src: 'piste-dark-bass', alt: 'Patch dans la piste : huit potards, le schéma vivant, les départs et les blocs', mesure: [1760, 672] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Patch. Glisse-le sur une piste MIDI. Pour un effet : Patch FX, sur n’importe quelle piste.'],
            ['Choisis un départ', 'Basses, Plucks, Pads... Un clic donne un son, un autre le suivant.'],
            ['Tourne', 'Les huit potards de gauche sont les bons, pour ce son-là.'],
            ['Agrandis', 'Le rond aux deux pointes. L’atelier s’ouvre, avec tous les câbles.'],
          ],
        },
        { type: 'astuce', texte: 'Aucun schéma ne peut hurler : la sortie est protégée. Branche n’importe quoi, pour voir.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'Les modules à gauche, ton schéma au milieu.',
      blocs: [
        {
          type: 'texte',
          p: ['Le son va de gauche à droite et finit dans Out. Le schéma bouge pendant que tu joues : tu vois ce que tu entends.'],
        },
        {
          type: 'visite',
          src: 'grand-hypno-steps',
          alt: 'L’atelier de Patch numéroté : palette, schéma, câbles, potards, hasard, blocs, onglets',
          mesure: [2098, 1060],
          zones: [
            { nom: 'La palette', texte: '81 modules, et une recherche.', chapitre: 'sources', repere: [17, 7.5] },
            { nom: 'Une source', texte: 'Carte orange : ça fait du son.', chapitre: 'sources', repere: [41.5, 16.5] },
            { nom: 'Un traitement', texte: 'Carte verte : ça change le son.', chapitre: 'son', repere: [54.5, 16.5] },
            { nom: 'Un mouvement', texte: 'Carte jaune : ça tourne à ta place.', chapitre: 'mouvement', repere: [28.5, 54.5] },
            { nom: 'Un dosage', texte: 'De combien ça bouge. Il se tire.', chapitre: 'cables', repere: [48.5, 27.5] },
            { nom: 'Huit potards', texte: 'Ceux qui restent dans la piste.', chapitre: 'face', repere: [36.5, 73] },
            { nom: 'Au hasard', texte: 'Surprise et Muter.', chapitre: 'hasard', repere: [59, 82] },
            { nom: 'Les blocs', texte: 'Un clic, une idée branchée.', chapitre: 'blocs', repere: [80.5, 73.7] },
            { nom: 'Trois onglets', texte: 'Atelier, Face, Image.', chapitre: 'image', repere: [70, 2] },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Maj W', 'Tout voir.'],
            ['Cmd et molette', 'Zoomer sous la souris.'],
            ['Ranger', 'Remet les cartes en ordre. Le son ne change pas.'],
          ],
        },
      ],
    },
    {
      id: 'cables',
      court: 'Câbles',
      titre: 'Les câbles',
      slogan: 'Trois couleurs, et c’est tout.',
      blocs: [
        { type: 'film', src: 'cables', alt: 'Le son court dans un ruban, le mouvement dans des fils jaunes', mesure: [1600, 809] },
        {
          type: 'pas',
          items: [
            ['Le ruban', 'Le son.'],
            ['Le fil jaune', 'Ce qui fait bouger : notes, rythmes, enveloppes.'],
            ['Le fil blanc', 'L’image.'],
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tirer d’une prise à l’autre', 'Relier.'],
            ['Lâcher dans le vide', 'La liste des modules qui vont là s’ouvre.'],
            ['Lâcher un module sur un câble', 'Il se glisse dedans.'],
            ['Tirer le bout d’un câble', 'Débrancher.'],
            ['Tirer un dosage de côté', 'Plus, moins, ou à l’envers.'],
            ['Double-clic dans le vide', 'Ajouter un module.'],
            ['Suppr, Cmd D, Cmd A', 'Effacer, doubler, tout choisir.'],
          ],
        },
        { type: 'astuce', texte: 'Dans la piste, un + sur chaque câble de son : clique, choisis, le module est branché.' },
      ],
    },
    {
      id: 'sources',
      court: 'Sources',
      titre: 'Les sources',
      slogan: 'Ce qui fait du son.',
      blocs: [
        {
          type: 'sons',
          titre: 'Osc : quatre ondes',
          sons: [
            { id: 'm-osc-sine', nom: 'Sine', mot: 'Pure.' },
            { id: 'm-osc-triangle', nom: 'Triangle', mot: 'Douce.' },
            { id: 'm-osc-saw', nom: 'Saw', mot: 'Pleine.' },
            { id: 'm-osc-square', nom: 'Square', mot: 'Creuse.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Plus riche',
          sons: [
            { id: 'm-table', nom: 'Table', mot: '245 timbres qui se transforment.' },
            { id: 'm-fm', nom: 'FM', mot: 'Cloches et métal.' },
            { id: 'm-swarm', nom: 'Swarm', mot: 'Neuf oscillateurs d’un coup.' },
            { id: 'm-voice', nom: 'Voice', mot: 'Une bouche, sans paroles.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Ce qui se frappe',
          sons: [
            { id: 'm-string', nom: 'String', mot: 'Une corde pincée.' },
            { id: 'm-body-wood', nom: 'Body, Wood', mot: 'Du bois.' },
            { id: 'm-body-metal', nom: 'Metal', mot: 'Une barre.' },
            { id: 'm-body-glass', nom: 'Glass', mot: 'Un verre.' },
            { id: 'm-body-skin', nom: 'Skin', mot: 'Une peau.' },
            { id: 'm-drum', nom: 'Drum', mot: 'Kick, tom ou caisse.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Ce que tu apportes',
          sons: [
            { id: 'm-sample', nom: 'Sample', mot: 'Ton fichier. Lâche-le sur la carte.' },
            { id: 'm-grains', nom: 'Grains', mot: 'Le même, en nuage.' },
            { id: 'm-noise', nom: 'Noise', mot: 'Du souffle.' },
          ],
        },
        { type: 'astuce', texte: 'Track fait entrer le son d’une autre piste. Notes donne ce que tu joues : hauteur, durée, force.' },
      ],
    },
    {
      id: 'son',
      court: 'Son',
      titre: 'Le traitement',
      slogan: 'La même basse, sept fois.',
      blocs: [
        {
          type: 'sons',
          titre: 'Sur une basse',
          sons: [
            { id: 'm-bass', nom: 'Nue' },
            { id: 'm-filter', nom: 'Filter', mot: 'Plus sombre.' },
            { id: 'm-ladder', nom: 'Ladder', mot: 'Gras, il chante.' },
            { id: 'm-drive', nom: 'Drive', mot: 'Il mord.' },
            { id: 'm-fold', nom: 'Fold', mot: 'L’onde se replie.' },
            { id: 'm-crush', nom: 'Crush', mot: 'Vieux convertisseur.' },
            { id: 'm-vowel', nom: 'Vowel', mot: 'Elle parle.' },
            { id: 'm-comb', nom: 'Comb', mot: 'Dans un tuyau.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sur des accords',
          sons: [
            { id: 'm-chord', nom: 'Nus' },
            { id: 'm-delay', nom: 'Delay' },
            { id: 'm-space', nom: 'Space' },
            { id: 'm-chorus', nom: 'Chorus' },
            { id: 'm-phaser', nom: 'Phaser' },
            { id: 'm-shift', nom: 'Shift', mot: 'Tout décalé : du métal.' },
            { id: 'm-pitch', nom: 'Pitch', mot: 'Une autre hauteur.' },
            { id: 'm-pan', nom: 'Pan', mot: 'D’une oreille à l’autre.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Sur une batterie',
          sons: [
            { id: 'sec-drums', nom: 'Nue' },
            { id: 'm-press', nom: 'Press', mot: 'Serrée.' },
            { id: 'm-eq', nom: 'EQ' },
            { id: 'm-freeze', nom: 'Freeze', mot: 'Un instant tenu.' },
            { id: 'm-split', nom: 'Split', mot: 'Seul l’aigu est abîmé.' },
            { id: 'm-switch', nom: 'Switch', mot: 'Un autre son à chaque pas.' },
          ],
        },
        { type: 'astuce', texte: 'L’ordre compte. Un Drive avant le filtre grossit, après il gratte.' },
      ],
      sous: true,
    },
    {
      id: 'mouvement',
      court: 'Mouvement',
      titre: 'Le mouvement',
      slogan: 'Un module jaune tourne un potard pour toi.',
      blocs: [
        {
          type: 'texte',
          p: ['Toujours le même son tenu et le même filtre. Seul change ce qui le bouge.'],
        },
        {
          type: 'sons',
          titre: 'Qui tourne le filtre ?',
          sons: [
            { id: 'v-rien', nom: 'Personne' },
            { id: 'v-env', nom: 'Env', mot: 'Part à chaque note.' },
            { id: 'v-lfo', nom: 'LFO', mot: 'Tourne en rond.' },
            { id: 'v-steps', nom: 'Steps', mot: 'Saute, pas à pas.' },
            { id: 'v-curve', nom: 'Curve', mot: 'La courbe que tu dessines.' },
            { id: 'v-random', nom: 'Random', mot: 'Au hasard.' },
            { id: 'v-chaos', nom: 'Chaos', mot: 'Jamais deux fois pareil.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le rythme',
          sons: [
            { id: 'v-euclid', nom: 'Euclid', mot: '7 coups sur 16, bien répartis.' },
            { id: 'v-follow', nom: 'Follow', mot: 'Il écoute la batterie et ouvre le filtre avec elle.' },
          ],
        },
        { type: 'astuce', texte: 'Un mouvement peut en bouger un autre : un LFO sur la vitesse d’un LFO, et ça vit.' },
      ],
      sous: true,
    },
    {
      id: 'logique',
      court: 'Logique',
      titre: 'La logique',
      slogan: 'Du hasard à la mélodie.',
      blocs: [
        {
          type: 'sons',
          titre: 'Un LFO devient musicien',
          sons: [
            { id: 'l-nu', nom: 'LFO nu', mot: 'Ça glisse, ça sonne faux.' },
            { id: 'l-scale', nom: '+ Scale', mot: 'Dans la gamme. C’est une mélodie.' },
            { id: 'l-chance', nom: 'Chance', mot: 'Un coup passe, un autre non.' },
            { id: 'l-divide', nom: 'Divide', mot: 'Un coup sur trois.' },
            { id: 'l-chord', nom: 'Chord', mot: 'Un doigt, quatre notes.' },
          ],
        },
        {
          type: 'texte',
          p: ['Logic combine deux portes, Math deux mouvements, Smooth arrondit, Wait retarde.'],
        },
        { type: 'astuce', texte: 'Scale va vers Pitch ou Tune d’une source. C’est le module qui sauve tout.' },
      ],
      sous: true,
    },
    {
      id: 'blocs',
      court: 'Blocs',
      titre: 'Les blocs',
      slogan: 'Un clic, et c’est branché.',
      blocs: [
        {
          type: 'texte',
          p: ['Un bloc, c’est deux à cinq modules posés et reliés d’un coup, au bon endroit. Cmd Z le retire.'],
        },
        {
          type: 'sons',
          titre: 'L’un sur l’autre',
          sons: [
            { id: 'pile-1', nom: 'Sub' },
            { id: 'pile-2', nom: '+ Acid' },
            { id: 'pile-3', nom: '+ Melody', mot: 'Tu tiens une note, il joue.' },
            { id: 'pile-4', nom: '+ Echo' },
          ],
        },
        {
          type: 'sons',
          titre: 'Chacun, sur le même son',
          sons: [
            { id: 'b-rien', nom: 'Nu' },
            { id: 'b-stack', nom: 'Stack' },
            { id: 'b-sweep', nom: 'Sweep' },
            { id: 'b-dirt', nom: 'Dirt' },
            { id: 'b-wobble', nom: 'Wobble' },
            { id: 'b-hall', nom: 'Hall' },
            { id: 'b-pump', nom: 'Pump' },
            { id: 'b-wide', nom: 'Wide' },
            { id: 'b-rhythm', nom: 'Rhythm' },
            { id: 'b-air', nom: 'Air' },
            { id: 'b-bell', nom: 'Bell' },
            { id: 'b-talk', nom: 'Talk' },
            { id: 'b-phase', nom: 'Phase' },
            { id: 'b-chop', nom: 'Chop' },
            { id: 'b-drift', nom: 'Drift' },
            { id: 'b-crush', nom: 'Crush' },
            { id: 'b-ring', nom: 'Ring' },
          ],
        },
        { type: 'astuce', texte: 'Patch FX a un bloc de plus, Touch : plus le son entre fort, plus il s’ouvre.' },
      ],
    },
    {
      id: 'hasard',
      court: 'Hasard',
      titre: 'Surprise',
      slogan: 'Pas d’idée ? Clique.',
      blocs: [
        {
          type: 'sons',
          titre: 'Six clics sur Surprise',
          sons: [
            { id: 'hasard-1', nom: '1' },
            { id: 'hasard-2', nom: '2' },
            { id: 'hasard-3', nom: '3' },
            { id: 'hasard-4', nom: '4' },
            { id: 'hasard-5', nom: '5' },
            { id: 'hasard-6', nom: '6' },
          ],
        },
        {
          type: 'texte',
          p: ['Patch écrit un schéma entier, l’essaie en silence, règle son volume, puis te le donne. Muter garde le schéma et bouge les potards.'],
        },
        {
          type: 'sons',
          titre: 'Muter, sur Dark Bass',
          sons: [
            { id: 'mute-0', nom: 'Avant' },
            { id: 'mute-1', nom: 'Un clic' },
            { id: 'mute-2', nom: 'Deux clics' },
          ],
        },
        { type: 'astuce', texte: 'Tu n’aimes pas ? Clique encore. Tu aimais mieux avant ? Cmd Z.' },
      ],
      sous: true,
    },
    {
      id: 'face',
      court: 'Face',
      titre: 'Ta face',
      slogan: 'Dessine l’avant de ton synthé.',
      blocs: [
        { type: 'image', src: 'face', alt: 'L’onglet Face : les pièces à gauche, la face au milieu, ses couleurs à droite', mesure: [2098, 1060] },
        {
          type: 'pas',
          items: [
            ['Ouvre l’onglet Face', 'À gauche, dix pièces et tous tes réglages.'],
            ['Proposer une face', 'Le bouton en fait une d’un coup. Reclique pour une autre.'],
            ['Tire', 'Un réglage devient un potard. Pose, étire, choisis sa couleur.'],
            ['Essaie', 'Le bouton Essayer joue la face sans la bouger.'],
          ],
        },
        {
          type: 'faces',
          items: [
            { src: 'piste-rolling-acid', nom: 'Rolling Acid', mot: 'Un potard énorme, un rythme.', son: 'p-rolling-acid', ecoute: 'Rolling Acid' },
            { src: 'piste-living-wall', nom: 'Living Wall', mot: 'Un mur qui respire.', son: 'p-living-wall', ecoute: 'Living Wall' },
            { src: 'piste-little-machine', nom: 'Little Machine', mot: 'Une petite boîte à rythmes.', son: 'p-little-machine', ecoute: 'Little Machine' },
            { src: 'effet-dub-echo', nom: 'Dub Echo', mot: 'Un effet, dans Patch FX.', son: 'p-fx-dub-echo', ecoute: 'Dub Echo' },
          ],
        },
        { type: 'astuce', texte: 'Pas envie de dessiner ? Clic droit sur un potard de l’atelier : il vient dans la piste. Huit au plus.' },
      ],
    },
    {
      id: 'image',
      court: 'Image',
      titre: 'L’image',
      slogan: 'Le son se regarde.',
      blocs: [
        { type: 'film', src: 'images', alt: 'Six images de Patch jouées l’une après l’autre, avec Little Machine', mesure: [1600, 900] },
        {
          type: 'texte',
          p: ['Vingt-deux images toutes prêtes. Un clic ajoute la sienne au schéma, sans toucher au son. Bands écoute et la fait bouger : basse, milieu, aigu, coup.'],
        },
        { type: 'image', src: 'image', alt: 'L’onglet Image : l’image en direct et les vingt-deux toutes prêtes', mesure: [2098, 1060] },
        {
          type: 'gestes',
          items: [
            ['Tirer dans l’image', 'Le premier Pad du schéma : son et image d’un seul geste.'],
            ['Double-clic, ou Plein écran', 'Pour un projecteur. Échap pour revenir.'],
            ['Photo', 'Ton image ou un dossier : PNG, JPG.'],
            ['Word', 'Ton nom, en énorme.'],
          ],
        },
        { type: 'astuce', texte: 'Calm est allumé : trois grands éclairs par seconde, pas plus. Laisse-le devant un public, certains y sont sensibles.' },
      ],
    },
    {
      id: 'plugin',
      court: 'Ton plugin',
      titre: 'Ton plugin',
      slogan: 'Ton schéma, ta face, ton nom.',
      blocs: [
        {
          type: 'pas',
          items: [
            ['Finis ta face', 'Ou laisse le schéma, ça marche aussi.'],
            ['En faire un plugin', 'Le bouton est dans l’onglet Face. Donne un nom.'],
            ['Retrouve-le', 'Navigateur, tout en bas : « Tes plugins ». Il se glisse comme les autres et garde ses propres presets.'],
          ],
        },
        { type: 'astuce', texte: 'Une session garde ton plugin en entier : elle s’ouvre même sur un autre ordinateur.' },
      ],
    },
    {
      id: 'faire',
      court: 'Comment faire',
      titre: 'Comment faire',
      slogan: 'Cinq idées à câbler maintenant.',
      blocs: [
        {
          type: 'comment',
          titre: '1. Une basse acide',
          src: 'h-acide',
          alt: 'Osc, Ladder, Amp et deux enveloppes',
          mesure: [1267, 554],
          pas: [
            ['Le corps', 'Osc en Saw, -12 st. Ladder : 300 Hz, Res 74, Drive 12. Puis Amp et Out. Un Env sur Level.'],
            ['Le miaulement', 'Un deuxième Env : Decay 220 ms, Sustain 0. Vers Freq, dosé à +36 st.'],
            ['Elle joue seule', 'Euclid lance l’Env et un Random. Random passe par Scale, puis va vers Tune.'],
          ],
          sons: [
            { id: 'h-acide-1', nom: 'Le corps' },
            { id: 'h-acide-2', nom: 'Le miaulement' },
            { id: 'h-acide-3', nom: 'Seule' },
          ],
        },
        {
          type: 'comment',
          titre: '2. Une mélodie qui s’écrit seule',
          src: 'h-seul',
          alt: 'Clock et Chaos mènent deux corps, en verre et en bois',
          mesure: [1267, 554],
          pas: [
            ['Un métronome', 'Clock en 1/8, sa porte vers In d’un Body en Glass.'],
            ['Des notes', 'Chaos dans Scale, Penta Minor. Sa hauteur va vers Tune.'],
            ['Un duo', 'Un Body en Wood un coup sur trois, avec Divide. Delay, Space, et laisse tourner.'],
          ],
          sons: [
            { id: 'h-seul-1', nom: 'Le coup' },
            { id: 'h-seul-2', nom: 'Les notes' },
            { id: 'h-seul-3', nom: 'Le duo' },
          ],
        },
        {
          type: 'comment',
          titre: '3. Un kick',
          src: 'h-kick',
          alt: 'Un sinus, une chute de hauteur, un clic et un Drive',
          mesure: [1267, 554],
          pas: [
            ['La boule', 'Osc en Sine, -24 st. Env sur l’Amp : Decay 420 ms, Sustain 0.'],
            ['La chute', 'Un Env de 90 ms vers Tune, +38 st. C’est lui, le punch.'],
            ['Le clic', 'Noise et un Env de 16 ms. Un Drive sur la boule.'],
          ],
          sons: [
            { id: 'h-kick-1', nom: 'La boule' },
            { id: 'h-kick-2', nom: 'La chute' },
            { id: 'h-kick-3', nom: 'Fini' },
          ],
        },
        {
          type: 'comment',
          titre: '4. Des accords qui parlent',
          src: 'effet-say-something',
          alt: 'Say Something, dans Patch FX',
          mesure: [1052, 672],
          pas: [
            ['La bouche', 'Patch FX : In, Vowel, Out. Focus 60, Mix 85.'],
            ['Elle bouge', 'Un LFO en 1/2 vers Vowel, dosé à 80 %.'],
            ['Elle bavarde', 'Un Random en 1/8 à la place, Smooth 40. Et un Delay.'],
          ],
          sons: [
            { id: 'h-parle-1', nom: 'Un son' },
            { id: 'h-parle-2', nom: 'Elle bouge' },
            { id: 'h-parle-3', nom: 'Elle bavarde' },
          ],
        },
        {
          type: 'comment',
          titre: '5. Une nappe qui pompe',
          src: 'effet-trance-gate',
          alt: 'Trance Gate, dans Patch FX',
          mesure: [1760, 672],
          pas: [
            ['Un volume', 'Patch FX : In, Amp, Out.'],
            ['La pompe', 'Un LFO en Up, 1/4, de 0 à 1, vers Level. Comme sous un kick.'],
            ['Le hachoir', 'Euclid à la place, 9 coups sur 16. Smooth entre les deux, sinon ça claque.'],
          ],
          sons: [
            { id: 'h-respire-1', nom: 'Avant' },
            { id: 'h-respire-2', nom: 'La pompe' },
            { id: 'h-respire-3', nom: 'Le hachoir' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton premier schéma',
      slogan: 'Une basse qui roule, en sept pas.',
      blocs: [
        { type: 'film', src: 'construire', alt: 'Le schéma se monte module après module', mesure: [1600, 698] },
        {
          type: 'texte',
          p: ['Clique Vide dans les départs, puis agrandis. Écoute chaque pas, fais-le.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Un son', texte: 'Brut, sans fin de note.', regle: 'Osc en Saw, Tune -12. Vers Out.' },
            { son: 'pas-2', titre: 'Une forme', texte: 'La note commence et finit.', regle: 'Amp entre les deux. Env vers Level : Decay 420 ms, Sustain 35.' },
            { son: 'pas-3', titre: 'Un filtre', texte: 'Sombre.', regle: 'Filter en Low 24 : 420 Hz, Res 45, Drive 6.' },
            { son: 'pas-4', titre: 'Un geste', texte: 'Chaque note s’ouvre.', regle: 'Le même Env vers Freq, dosé à +26 st.' },
            { son: 'pas-5', titre: 'Du poids', texte: 'Une octave sous tes pieds.', regle: 'Un Osc en Sine, -24. Mix des deux, Blend 38.' },
            { son: 'pas-6', titre: 'Une ligne', texte: 'Tiens une note, elle roule.', regle: 'Steps, 16 pas. Value vers Tune, Gate vers l’Env.' },
            { son: 'pas-7', titre: 'De l’air', texte: 'Et c’est fini.', regle: 'Delay avant Out : 1/8 pointé, d’une oreille à l’autre.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre. Ou fais-en un plugin.' },
      ],
    },
    {
      id: 'sons',
      court: 'Presets',
      titre: '53 presets',
      slogan: 'Chacun montre une idée. Ouvre-le et regarde.',
      blocs: [
        {
          type: 'presets',
          familles: [
            { nom: 'Basses', mot: '5', sons: PATCH_PRESETS[0] },
            { nom: 'Plucks', mot: '2', sons: PATCH_PRESETS[1] },
            { nom: 'Pads', mot: '3', sons: PATCH_PRESETS[2] },
            { nom: 'Séquences', mot: '3', sons: PATCH_PRESETS[3] },
            { nom: 'Percussions', mot: '3', sons: PATCH_PRESETS[4] },
            { nom: 'Textures', mot: '2', sons: PATCH_PRESETS[5] },
            { nom: 'Keys', mot: '2', sons: PATCH_PRESETS[6] },
            { nom: 'Images', mot: '4', sons: PATCH_PRESETS[7] },
            { nom: 'Échos, effet', mot: '4', cle: 'fx', sons: PATCH_PRESETS[8] },
            { nom: 'Filtres, effet', mot: '4', cle: 'fx', sons: PATCH_PRESETS[9] },
            { nom: 'Mouvement, effet', mot: '4', cle: 'fx', sons: PATCH_PRESETS[10] },
            { nom: 'Abîmé, effet', mot: '3', cle: 'fx', sons: PATCH_PRESETS[11] },
            { nom: 'Modulation, effet', mot: '2', cle: 'fx', sons: PATCH_PRESETS[12] },
            { nom: 'Images, effet', mot: '12', cle: 'fx', sons: PATCH_PRESETS[13] },
          ],
        },
      ],
    },
    {
      id: 'choisir',
      court: 'Patch ou pas ?',
      titre: 'Patch ou pas ?',
      slogan: 'Parfois, un autre va plus vite.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['Une basse, tout de suite', 'Bass. Choisis un style, c’est prêt.'],
            ['Un synthé classique', 'Tandem. Tout est déjà câblé.'],
            ['Une nappe immense', 'Limbo. Il est fait pour ça.'],
            ['Un son que personne n’a', 'Patch.'],
            ['Un effet qui n’existe pas', 'Patch FX.'],
            ['Une image pour un live', 'Patch, onglet Image.'],
          ],
        },
      ],
    },
    {
      id: 'coince',
      court: 'Pannes',
      titre: 'Ça coince ?',
      slogan: 'Suis le câble.',
      blocs: [
        {
          type: 'questions',
          items: [
            ['Rien ne sort.', 'Ce qui n’arrive pas à Out ne s’entend pas, et son nom pâlit.'],
            ['La note ne s’arrête jamais.', 'Il manque un Env sur Level d’un Amp.'],
            ['Le câble refuse.', 'Une image ne va que dans une image. Le reste se mélange.'],
            ['« Sortie protégée »', 'Le son devenait dangereux. Baisse un Feedback ou un Res.'],
            ['Ça joue faux tout seul.', 'Glisse un Scale entre le mouvement et Tune.'],
            ['L’image reste noire.', 'Il faut un Screen au bout, un seul.'],
          ],
        },
      ],
    },
    {
      id: 'reglages',
      court: 'Modules',
      titre: '81 modules',
      slogan: 'Tous, avec leurs réglages et les mots de l’app.',
      blocs: [
        {
          type: 'texte',
          p: ['Clique une famille pour l’ouvrir.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'L’atelier et les câbles', ids: PATCH_REGLAGES.atelier },
            { nom: 'Sources', ids: PATCH_REGLAGES.sources },
            { nom: 'Son', ids: PATCH_REGLAGES.son },
            { nom: 'Mouvement', ids: PATCH_REGLAGES.mouvement },
            { nom: 'Logique', ids: PATCH_REGLAGES.logique },
            { nom: 'Tes mains', ids: PATCH_REGLAGES.mains },
            { nom: 'Image', ids: PATCH_REGLAGES.image },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Le batman de l’app.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Patch est né le jour de Noël 2026. Le soir même, il avait soixante modules, des faces à dessiner et des images.',
            'Deux jours plus tard, il était refait pour aller vite : blocs, Surprise, Muter, et un schéma vivant jusque dans la piste.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              '31 décembre 2026',
              '1.2.1434',
              'Le preset « Maudite Machine ».',
            ],
            [
              '27 décembre 2026',
              '1.1.1085',
              'Blocs, Surprise, Muter, la console du bas.',
            ],
            [
              '25 décembre 2026',
              '1.1.747',
              'Les fractales. 81 modules.',
            ],
            [
              '25 décembre 2026',
              '0.1.559',
              'Patch arrive.',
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
            'Je voulais quasiment du modulaire : inventer mes sons, et faire quelque chose de gros.',
            'Et dessiner le plugin moi-même. Et que l’image bouge avec.',
            'C’est le batman de mon app. Clique Surprise, et pars de là.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
