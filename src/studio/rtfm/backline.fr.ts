/* LE GUIDE DE BACKLINE, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/backline.json), jamais recopies ici. */

import { BACKLINE_AFFICHE, BACKLINE_PRESETS, BACKLINE_REGLAGES } from './backline.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Backline, in French
export const BACKLINE_FR: Guide = {
  titreSeo: 'Backline, le guide complet : guitares, amplis et pédales · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Backline : 206 sons à écouter, 46 pédales, dix amplis, huit baffles, un tutoriel pas à pas et tous les réglages.',
  affiche: BACKLINE_AFFICHE,
  slogan: 'Joue de la guitare, sans guitare.',
  phrase: 'Vingt instruments, 46 pédales, dix amplis et huit baffles, sur un seul ruban.',
  vedette: {
    id: 'p-neon-strings',
    nom: 'Écouter Neon Strings',
    mot: 'Le son qui arrive avec Backline.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Et c’est branché.',
      blocs: [
        { type: 'film', src: 'plancher', alt: 'Le plancher de Backline : l’instrument, l’ampli, le chorus et la salle s’ouvrent l’un après l’autre', mesure: [1600, 800] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Backline. Glisse-le sur une piste MIDI.'],
            ['Joue', 'Ton clavier MIDI, ou celui de l’ordinateur avec Maj M.'],
            ['Change de preset', 'Les flèches, à côté du nom. Il y en a 77.'],
            ['Coupe une pédale', 'Clique son interrupteur, en bas. Clique encore, elle revient.'],
          ],
        },
        { type: 'astuce', texte: 'Une place vide ? Clique le +. Les 46 pédales s’ouvrent dessous.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'Tout est sur le ruban.',
      blocs: [
        {
          type: 'texte',
          p: ['Le son part à gauche et sort à droite. Clique un objet : il s’ouvre dessous.'],
        },
        {
          type: 'visite',
          src: 'source',
          alt: 'La face de Backline, numérotée de 1 à 9 : l’instrument, les pédales, l’ampli, le baffle',
          mesure: [1760, 672],
          zones: [
            { nom: 'L’instrument', texte: 'Ce que tu joues. Guitare, basse, clavier, synthé, ou un son à toi.', chapitre: 'instruments', repere: [2, 11] },
            { nom: 'Avant l’ampli', texte: 'Six places. Les compresseurs, les wahs et les saturations vont souvent là.', chapitre: 'pedales', repere: [15.4, 11] },
            { nom: 'Une place vide', texte: 'Clique le +, choisis une pédale. Tu peux aussi y tirer une pédale déjà posée.', chapitre: 'pedales', repere: [32.6, 21] },
            { nom: 'L’ampli', texte: 'Dix, dont trois pour la basse. Ou aucun.', chapitre: 'ampli', repere: [43.7, 11] },
            { nom: 'Le baffle', texte: 'Le haut-parleur, et un micro que tu déplaces devant.', chapitre: 'baffle', repere: [59.8, 11] },
            { nom: 'Après l’ampli', texte: 'Quatre places. Les échos et les salles y restent propres.', chapitre: 'pedales', repere: [71, 11] },
            { nom: 'Instrument, Jeu, Sample', texte: 'Trois pages : choisir, jouer, ou déposer un son.', chapitre: 'jeu', repere: [2, 48.5] },
            { nom: 'Ton sample', texte: 'Un son à toi à la place de la guitare. Il passe dans les mêmes pédales.', chapitre: 'sample', repere: [64.1, 78] },
            { nom: 'Les six potards', texte: 'La main du musicien : l’attaque, l’endroit, la paume.', chapitre: 'instruments', repere: [66.4, 52] },
          ],
        },
      ],
    },
    {
      id: 'instruments',
      court: 'Instruments',
      titre: 'Vingt instruments',
      slogan: 'Aucun enregistrement dedans.',
      blocs: [
        {
          type: 'texte',
          p: ['Une corde, une lame, une onde : tout est calculé pendant que tu joues. Écoute-les.'],
        },
        {
          type: 'sons',
          titre: 'Huit guitares',
          sons: [
            { id: 'i-single-coil', nom: 'Single Coil', mot: 'Claire et fine. Funk, arpèges.' },
            { id: 'i-twin-coil', nom: 'Twin Coil', mot: 'Grasse et chaude. Le rock.' },
            { id: 'i-hollow-body', nom: 'Hollow Body', mot: 'Ronde, feutrée. Le jazz.' },
            { id: 'i-baritone', nom: 'Baritone', mot: 'Une quarte plus bas. Le western.' },
            { id: 'i-twelve', nom: 'Twelve', mot: 'Douze cordes. Ça brille.' },
            { id: 'i-acoustic', nom: 'Acoustic', mot: 'Cordes d’acier, caisse en bois.' },
            { id: 'i-nylon', nom: 'Nylon', mot: 'Douce, jouée au doigt.' },
            { id: 'i-endless', nom: 'Endless', mot: 'La note ne meurt pas.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Quatre basses',
          sons: [
            { id: 'i-finger-bass', nom: 'Finger Bass', mot: 'Aux doigts, ronde.' },
            { id: 'i-pick-bass', nom: 'Pick Bass', mot: 'Au médiator, elle mord.' },
            { id: 'i-slap-bass', nom: 'Slap Bass', mot: 'Le pouce frappe, la corde claque.' },
            { id: 'i-fretless', nom: 'Fretless', mot: 'Sans frettes. Elle chante.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Quatre claviers',
          sons: [
            { id: 'i-tine-piano', nom: 'Tine Piano', mot: 'Des tiges, presque des cloches.' },
            { id: 'i-reed-piano', nom: 'Reed Piano', mot: 'Nasal. Il grogne quand tu tapes.' },
            { id: 'i-clav', nom: 'Clav', mot: 'Des touches qui pincent une corde.' },
            { id: 'i-organ', nom: 'Organ', mot: 'Un orgue à tirettes.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Quatre synthés',
          sons: [
            { id: 'i-wide-saw', nom: 'Wide Saw', mot: 'Un mur de dents de scie.' },
            { id: 'i-pulse', nom: 'Pulse', mot: 'Un vieux jeu vidéo.' },
            { id: 'i-sync-lead', nom: 'Sync Lead', mot: 'Un lead qui déchire.' },
            { id: 'i-strings', nom: 'Strings', mot: 'Des cordes de synthé.' },
          ],
        },
        {
          type: 'sons',
          titre: 'La même guitare, une autre main',
          sons: [
            { id: 'place-chevalet', nom: 'Près du chevalet', mot: 'Sec, brillant, un peu méchant.' },
            { id: 'place-manche', nom: 'Vers le manche', mot: 'Rond. La même corde, plus loin.' },
            { id: 'mediator', nom: 'Au médiator', mot: 'Attack haut. Ça accroche.' },
            { id: 'doigt', nom: 'Au doigt', mot: 'Attack bas. La note arrive en douceur.' },
            { id: 'mute-non', nom: 'Cordes libres', mot: 'Mute à zéro.' },
            { id: 'mute-oui', nom: 'La paume posée', mot: 'Mute à 70 %. Court et serré.' },
          ],
        },
        { type: 'astuce', texte: 'Les six potards changent de nom avec l’instrument. Sur l’orgue, ce sont d’autres gestes.' },
      ],
    },
    {
      id: 'jeu',
      court: 'Jeu',
      titre: 'Le jeu',
      slogan: 'Une touche, six cordes.',
      blocs: [
        { type: 'film', src: 'manche', alt: 'Le manche de Backline : les cordes de Open Highway vibrent accord après accord', mesure: [1600, 800] },
        {
          type: 'texte',
          p: ['Page Jeu. Une touche joue un accord entier, placé comme sur un vrai manche. Les cordes qui sonnent s’allument.'],
        },
        {
          type: 'sons',
          titre: 'La même touche, neuf formes',
          sons: [
            { id: 'accord-note', nom: 'Note', mot: 'Une corde.' },
            { id: 'accord-octave', nom: 'Octave', mot: 'Deux fois la même.' },
            { id: 'accord-power', nom: 'Power', mot: 'Le rock.' },
            { id: 'accord-major', nom: 'Major', mot: 'Joyeux.' },
            { id: 'accord-minor', nom: 'Minor', mot: 'Sombre.' },
            { id: 'accord-sus-2', nom: 'Sus 2', mot: 'Ni gai ni triste.' },
            { id: 'accord-sus-4', nom: 'Sus 4', mot: 'Il attend la suite.' },
            { id: 'accord-seventh', nom: 'Seventh', mot: 'Le blues.' },
            { id: 'accord-minor-7', nom: 'Minor 7', mot: 'Doux, soul.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Strum',
          sons: [
            { id: 'strum-sans', nom: 'Sans', mot: 'Toutes les cordes d’un coup.' },
            { id: 'strum-avec', nom: 'Avec', mot: 'La main passe dessus.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Glisse sur le manche', 'Tu grattes les cordes à la souris.'],
            ['Legato, puis un peu de Glide', 'Le doigt glisse d’une note à l’autre.'],
            ['Vib', 'Le doigt tremble quand la note dure.'],
          ],
        },
      ],
    },
    {
      id: 'sample',
      court: 'Ton sample',
      titre: 'Ton sample',
      slogan: 'Lâche un son. Il est branché.',
      blocs: [
        { type: 'image', src: 'sample', alt: 'La page Sample de Backline : l’onde du riff Pacific Coast et les vingt-huit sons de la librairie', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Dépose un fichier n’importe où sur Backline. Une voix, une boucle, une batterie : il passe dans tes pédales.'],
        },
        {
          type: 'sons',
          titre: 'Le même riff',
          sons: [
            { id: 'son-nu', nom: 'Nu', mot: 'Pacific Coast, de la librairie.' },
            { id: 'son-pedales', nom: 'Dans les pédales', mot: 'Velcro, Phaser, Ping Pong, Hall.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Keys', 'Il se joue au clavier, à la bonne hauteur.'],
            ['Shot', 'En entier, à chaque touche.'],
            ['Loop', 'En boucle, au tempo de la Session.'],
            ['Tire les bords de l’onde', 'Tu n’en gardes qu’un morceau.'],
          ],
        },
        { type: 'astuce', texte: 'Rien sous la main ? Vingt-huit sons attendent à droite : douze riffs, huit basses, huit notes.' },
      ],
    },
    {
      id: 'pedales',
      court: 'Pédales',
      titre: '46 pédales',
      slogan: 'Chacune son boîtier.',
      blocs: [
        { type: 'image', src: 'etagere', alt: 'Les pédales de Backline, rangées par famille sous le plancher', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Six places avant l’ampli, quatre après. Écoute le même son, une pédale à la fois.'],
        },
        {
          type: 'sons',
          titre: 'Le départ',
          sons: [
            { id: 'e-rien', nom: 'Aucune pédale', mot: 'Le son de départ.' },
            { id: 'e-squeeze', nom: 'Squeeze', mot: 'Tout devient égal. Les notes durent.' },
            { id: 'e-wah', nom: 'Wah', mot: 'Le pied sur la pédale.' },
            { id: 'e-auto-wah', nom: 'Auto Wah', mot: 'Il s’ouvre quand tu joues fort.' },
            { id: 'e-talk', nom: 'Talk', mot: 'La guitare dit des voyelles.' },
          ],
        },
        {
          type: 'sons',
          titre: 'La hauteur',
          sons: [
            { id: 'e-octaver', nom: 'Octaver', mot: 'Une basse joue avec toi.' },
            { id: 'e-pitch', nom: 'Pitch', mot: 'Une deuxième note, à l’intervalle choisi.' },
            { id: 'e-detune', nom: 'Detune', mot: 'Deux copies un peu fausses. Large.' },
            { id: 'e-ring', nom: 'Ring', mot: 'Cloches et robots.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Ce qui ondule',
          sons: [
            { id: 'e-chorus', nom: 'Chorus', mot: 'Liquide.' },
            { id: 'e-flanger', nom: 'Flanger', mot: 'Un avion passe.' },
            { id: 'e-phaser', nom: 'Phaser', mot: 'Des creux qui voyagent.' },
            { id: 'e-vibe', nom: 'Vibe', mot: 'Un vieux phaser qui boite.' },
            { id: 'e-tremolo', nom: 'Tremolo', mot: 'Le volume bat.' },
            { id: 'e-vibrato', nom: 'Vibrato', mot: 'La hauteur ondule.' },
            { id: 'e-rotary', nom: 'Rotary', mot: 'Un haut-parleur qui tourne.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Les échos',
          sons: [
            { id: 'e-delay', nom: 'Delay', mot: 'Nets.' },
            { id: 'e-tape-echo', nom: 'Tape Echo', mot: 'La bande s’use et flotte.' },
            { id: 'e-analog-echo', nom: 'Analog Echo', mot: 'Sombres, derrière.' },
            { id: 'e-ping-pong', nom: 'Ping Pong', mot: 'Gauche, droite.' },
            { id: 'e-reverse', nom: 'Reverse', mot: 'Chaque morceau revient à l’envers.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Les salles',
          sons: [
            { id: 'e-spring', nom: 'Spring', mot: 'Le ressort d’un vieil ampli.' },
            { id: 'e-room', nom: 'Room', mot: 'Une pièce, courte.' },
            { id: 'e-hall', nom: 'Hall', mot: 'Une grande salle.' },
            { id: 'e-shimmer', nom: 'Shimmer', mot: 'La salle monte à l’octave. Un chœur.' },
            { id: 'e-freeze', nom: 'Freeze', mot: 'L’instant s’arrête. Joue par-dessus.' },
          ],
        },
        {
          type: 'sons',
          titre: 'L’ordre change tout',
          sons: [
            { id: 'ordre-delay-debut', nom: 'Écho, puis Distortion', mot: 'Les échos s’écrasent dans le mur.' },
            { id: 'ordre-delay-fin', nom: 'Distortion, puis écho', mot: 'Le mur se répète, proprement.' },
            { id: 'wah-avant', nom: 'Wah, puis Fuzz', mot: 'Le fuzz mange le balayage.' },
            { id: 'wah-apres', nom: 'Fuzz, puis Wah', mot: 'Le balayage passe en grand.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tire une pédale sur une autre place', 'Elles échangent.'],
            ['Tourne un potard dessiné', 'Directement sur la pédale. Double-clic : sa valeur de départ.'],
            ['Retirer', 'La place se vide. Cmd Z rend la pédale.'],
          ],
        },
      ],
    },
    {
      id: 'distorsions',
      court: 'Distorsions',
      titre: 'Distorsions',
      slogan: 'Dix-huit. Quatre circuits chacune.',
      blocs: [
        { type: 'film', src: 'circuits', alt: 'Les quatre circuits de Chainsaw s’enchaînent : Buzzsaw, Rust, Swarm, Engine', mesure: [1600, 800] },
        {
          type: 'texte',
          p: ['Le même riff, dix-neuf fois. La première est propre.'],
        },
        {
          type: 'sons',
          titre: 'Les classiques',
          sons: [
            { id: 'd-rien', nom: 'Propre', mot: 'Avant l’orage.' },
            { id: 'd-overdrive', nom: 'Overdrive', mot: 'Douce, les médiums devant.' },
            { id: 'd-distortion', nom: 'Distortion', mot: 'Franche et serrée.' },
            { id: 'd-fuzz', nom: 'Fuzz', mot: 'Sale. Il crache en mourant.' },
            { id: 'd-sustain-fuzz', nom: 'Sustain Fuzz', mot: 'Un mur gras qui tient.' },
            { id: 'd-octave-fuzz', nom: 'Octave Fuzz', mot: 'Avec l’octave du dessus.' },
            { id: 'd-tube', nom: 'Tube', mot: 'Une lampe qui chauffe.' },
            { id: 'd-bass-drive', nom: 'Bass Drive', mot: 'Le grave reste propre.' },
            { id: 'd-crush', nom: 'Crush', mot: 'Une vieille console.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Les féroces',
          sons: [
            { id: 'd-metal', nom: 'Metal', mot: 'Trois étages de gain.' },
            { id: 'd-chainsaw', nom: 'Chainsaw', mot: 'Ça scie.' },
            { id: 'd-gravel', nom: 'Gravel', mot: 'Des attaques en gravier.' },
            { id: 'd-velcro', nom: 'Velcro', mot: 'Une pile presque morte.' },
            { id: 'd-folder', nom: 'Folder', mot: 'L’onde se replie.' },
            { id: 'd-tri-band', nom: 'Tri Band', mot: 'Grave, milieu, aigu : chacun le sien.' },
            { id: 'd-meltdown', nom: 'Meltdown', mot: 'L’ampli s’effondre, puis hurle.' },
            { id: 'd-torn', nom: 'Torn', mot: 'Un haut-parleur déchiré.' },
            { id: 'd-square', nom: 'Square', mot: 'Ta guitare devient un jeu vidéo.' },
            { id: 'd-mangler', nom: 'Mangler', mot: 'Des nombres mélangés. Le plus méchant.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Metal',
          sons: [
            { id: 'c-metal-modern', nom: 'Modern', mot: 'Serré, plein de grave.' },
            { id: 'c-metal-vintage', nom: 'Vintage', mot: 'Moins de gain, plus rond.' },
            { id: 'c-metal-tight', nom: 'Tight', mot: 'Le grave coupé net.' },
            { id: 'c-metal-raw', nom: 'Raw', mot: 'Tout l’aigu dehors.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Chainsaw',
          sons: [
            { id: 'c-chainsaw-buzzsaw', nom: 'Buzzsaw', mot: 'La scie du death metal.' },
            { id: 'c-chainsaw-rust', nom: 'Rust', mot: 'Rouillée, plus sombre.' },
            { id: 'c-chainsaw-swarm', nom: 'Swarm', mot: 'Un essaim.' },
            { id: 'c-chainsaw-engine', nom: 'Engine', mot: 'Un gros moteur.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Velcro',
          sons: [
            { id: 'c-velcro-zip', nom: 'Zip', mot: 'Il s’arrête net.' },
            { id: 'c-velcro-rip', nom: 'Rip', mot: 'Du tissu qu’on arrache.' },
            { id: 'c-velcro-stutter', nom: 'Stutter', mot: 'Il bégaie.' },
            { id: 'c-velcro-bug', nom: 'Bug', mot: 'Un insecte.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Tight', 'Enlève du grave avant. Les notes graves restent nettes.'],
            ['Mid EQ', 'Vers le haut, tu passes devant. Vers le bas, tu fais un mur.'],
            ['Gate', 'Le silence, même à plein gain.'],
            ['Dry', 'Un peu du son d’avant. Pour garder le bas d’une basse.'],
          ],
        },
      ],
    },
    {
      id: 'ampli',
      court: 'Ampli',
      titre: 'L’ampli',
      slogan: 'Il donne le grain.',
      blocs: [
        { type: 'image', src: 'ampli', alt: 'La page de l’ampli : Direct et les dix amplis en dessins, Gain et ses cinq potards', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Clique un dessin, l’ampli change. Joue moins fort et le son se nettoie.'],
        },
        {
          type: 'sons',
          titre: 'Pour la guitare',
          sons: [
            { id: 'a-direct', nom: 'Direct', mot: 'Pas d’ampli.' },
            { id: 'a-glass', nom: 'Glass', mot: 'Clair, brillant.' },
            { id: 'a-jangle', nom: 'Jangle', mot: 'Clair, mais il accroche.' },
            { id: 'a-tweed', nom: 'Tweed', mot: 'Petit, vieux. Il cède vite.' },
            { id: 'a-crunch', nom: 'Crunch', mot: 'Le rock.' },
            { id: 'a-lead', nom: 'Lead', mot: 'Il chante longtemps.' },
            { id: 'a-stack', nom: 'Stack', mot: 'Beaucoup de gain, serré.' },
            { id: 'a-wall', nom: 'Wall', mot: 'Le plus lourd.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Pour la basse',
          sons: [
            { id: 'a-bass-tube', nom: 'Bass Tube', mot: 'Grosse tête, chaude.' },
            { id: 'a-bass-punch', nom: 'Bass Punch', mot: 'Propre et rapide.' },
            { id: 'a-bass-round', nom: 'Bass Round', mot: 'Ronde, feutrée.' },
          ],
        },
        { type: 'astuce', texte: 'Direct coupe l’ampli. Tes pédales jouent seules : parfait pour un synthé.' },
      ],
    },
    {
      id: 'baffle',
      court: 'Baffle',
      titre: 'Le baffle',
      slogan: 'Un micro, et tu cherches.',
      blocs: [
        { type: 'image', src: 'baffle', alt: 'La page du baffle : le micro posé devant un 4x12 et les huit baffles', mesure: [1760, 672] },
        {
          type: 'texte',
          p: ['Le haut-parleur arrondit tout. Sans lui, un ampli saturé grésille. Écoute le premier.'],
        },
        {
          type: 'sons',
          titre: 'Le même ampli',
          sons: [
            { id: 'b-sans', nom: 'No Cab', mot: 'Brut. Ça grésille.' },
            { id: 'b-1x10', nom: '1x10', mot: 'Petit, serré.' },
            { id: 'b-1x12-open', nom: '1x12 Open', mot: 'Aéré.' },
            { id: 'b-2x12', nom: '2x12', mot: 'Équilibré.' },
            { id: 'b-4x12', nom: '4x12', mot: 'Le gros du rock.' },
            { id: 'b-4x12-modern', nom: '4x12 Modern', mot: 'Plus grave, plus creusé.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Pour la basse',
          sons: [
            { id: 'b-1x15-bass', nom: '1x15 Bass', mot: 'Un seul grand cône.' },
            { id: 'b-4x10-bass', nom: '4x10 Bass', mot: 'Rapide, précis.' },
            { id: 'b-8x10-bass', nom: '8x10 Bass', mot: 'Le frigo.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le micro',
          sons: [
            { id: 'micro-centre', nom: 'Au centre', mot: 'Clair, devant.' },
            { id: 'micro-bord', nom: 'Au bord', mot: 'Plus doux.' },
            { id: 'micro-loin', nom: 'Loin', mot: 'Moins de grave, un peu du sol.' },
          ],
        },
      ],
    },
    {
      id: 'tuto',
      court: 'Ton son',
      titre: 'Ton son',
      slogan: 'D’une corde nue à un son à toi, en six pas.',
      blocs: [
        {
          type: 'texte',
          p: ['Écoute chaque pas, puis fais-le dans l’app. Pars du preset Init.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une corde', texte: 'Sèche. Rien ne la porte.', regle: 'Instrument Single Coil. Pas d’ampli, pas de pédale.' },
            { son: 'pas-2', titre: 'Une main', texte: 'Une touche, un accord. La main passe sur les cordes.', regle: 'Page Jeu : Minor 7, Strum à 30 %. Sustain à 70 %, Mute à 10 %.' },
            { son: 'pas-3', titre: 'Un ampli', texte: 'Elle est dans une pièce, maintenant.', regle: 'Ampli Glass, Gain à 40 %. Baffle 2x12, Room à 12 %.' },
            { son: 'pas-4', titre: 'Le groove', texte: 'Tout est égal, et ça parle.', regle: 'Avant l’ampli : Squeeze, puis Auto Wah.' },
            { son: 'pas-5', titre: 'Un peu de saleté', texte: 'Le son avance d’un pas.', regle: 'Overdrive derrière, Drive à 35 %.' },
            { son: 'pas-6', titre: 'De l’espace', texte: 'Il reste à jouer.', regle: 'Après l’ampli : Phaser, Ping Pong, Hall.' },
          ],
        },
        { type: 'astuce', texte: 'Enregistre-le : le signet, dans la barre. Il gardera l’instrument, les pédales et leur ordre.' },
      ],
    },
    {
      id: 'sons',
      court: '77 presets',
      titre: '77 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['Le suivant part tout seul. Du plus propre au plus sale, et retour.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: 'Guitares claires', mot: 'Ça brille.', sons: BACKLINE_PRESETS.claires },
            { nom: 'Guitares saturées', mot: 'Ça mord.', sons: BACKLINE_PRESETS.saturees },
            { nom: 'Acoustiques', mot: 'Du bois et de l’air.', sons: BACKLINE_PRESETS.acoustiques },
            { nom: 'Basses', mot: 'Le bas du groupe.', sons: BACKLINE_PRESETS.basses },
            { nom: 'Claviers', mot: 'Lames, tiges et tirettes.', sons: BACKLINE_PRESETS.claviers },
            { nom: 'Synthés', mot: 'Une machine dans un ampli.', sons: BACKLINE_PRESETS.synthes },
            { nom: 'Lourds', mot: 'Préviens tes voisins.', sons: BACKLINE_PRESETS.lourds },
            { nom: 'Ambiances', mot: 'Une note, et tu attends.', sons: BACKLINE_PRESETS.ambiances },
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
            { nom: 'Native Instruments Guitar Rig', pareil: 'Des amplis, des baffles, des pédales, dans l’ordre que tu veux.', ici: 'L’instrument est dedans. Pas de guitare à brancher.' },
            { nom: 'IK Multimedia AmpliTube', pareil: 'Un micro qu’on déplace devant le haut-parleur.', ici: 'Un seul micro, deux gestes : vers le bord, ou plus loin.' },
            { nom: 'Ableton Tension', pareil: 'Une corde calculée, pas enregistrée.', ici: 'Tu choisis une guitare, pas une équation.' },
            { nom: 'Boss HM-2', pareil: 'Deux bosses de médiums, tout à fond : la scie du death metal suédois.', ici: 'Chainsaw suit la même idée. Et trois autres circuits.' },
            { nom: 'La cabine Leslie', pareil: 'Un haut-parleur qui tourne derrière un orgue.', ici: 'Rotary, sur n’importe quoi. Même une basse.' },
            { nom: 'Un vrai plancher de pédales', pareil: 'Des boîtiers, des boutons, un interrupteur.', ici: 'Pas de piles. Pas de câble qui craque.' },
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
            ['J’ai une vraie guitare.', 'Prends Backline FX, dans les Effets. Les mêmes pédales et les mêmes amplis, sur une piste audio. L’accordeur est là aussi.'],
            ['Mon accord devient de la bouillie.', 'Trop de notes dans trop de gain. Passe en Power, ou prends Tri Band : il sature chaque bande à part.'],
            ['Ça grésille.', 'Un ampli saturé sans baffle. Remets-en un.'],
            ['Ça souffle entre les notes.', 'Monte Gate, en bas. Juste assez pour que le silence soit propre.'],
            ['Glide ne fait rien.', 'Il lui faut Mono ou Legato. En Poly, il dort.'],
            ['Octaver joue faux.', 'Donne-lui une note à la fois. Un accord le perd.'],
            ['J’ai tout cassé.', 'Cmd Z, ou Ctrl Z sur Windows. Pédales, ampli, ordre : tout revient.'],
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
          p: ['Clique un groupe pour l’ouvrir. Les 46 pédales et tous leurs circuits y sont.'],
        },
        {
          type: 'reglages',
          groupes: [
            { nom: 'Le plancher', ids: BACKLINE_REGLAGES.plancher },
            { nom: 'Les instruments', ids: BACKLINE_REGLAGES.instruments },
            { nom: 'Le jeu', ids: BACKLINE_REGLAGES.jeu },
            { nom: 'Ton sample', ids: BACKLINE_REGLAGES.sample },
            { nom: 'Les distorsions', ids: BACKLINE_REGLAGES.distorsions },
            { nom: 'Les autres pédales', ids: BACKLINE_REGLAGES.pedales },
            { nom: 'Les amplis', ids: BACKLINE_REGLAGES.amplis },
            { nom: 'Les baffles et le micro', ids: BACKLINE_REGLAGES.baffles },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'Trois jours, 46 pédales.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Au départ, une demande simple : un plugin pour les guitares et les basses, avec un gros stock d’effets.',
            'Puis une deuxième : et si on pouvait en jouer directement, sans guitare ? L’ampli est devenu un instrument. L’effet d’origine existe toujours : c’est Backline FX.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              '31 décembre 2026',
              '1.2.1434',
              'Un preset à notre nom, dans les Lourds : Maudite Machine.',
            ],
            [
              '30 décembre 2026',
              '1.2.1401',
              'Changer de preset ne joue plus aucun son.',
            ],
            [
              '30 décembre 2026',
              '1.2.1388',
              'Dix distorsions féroces, et quatre circuits pour chacune des dix-huit.',
            ],
            [
              '30 décembre 2026',
              '1.2.1372',
              'Chaque pédale a son boîtier. Ses potards se tournent sur place.',
            ],
            [
              '30 décembre 2026',
              '1.2.1348',
              'Backline devient un instrument : vingt modèles, les accords, le manche, un son déposé.',
            ],
            [
              '29 décembre 2026',
              '1.2.1333',
              'L’ampli et les premières pédales.',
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
            'La première fois que je l’ai ouvert, c’était un peu trop jouet. J’ai demandé que chaque pédale ait son vrai boîtier, avec un peu de 3D. Mais pas trop.',
            'Chaque preset jouait aussi une petite phrase quand on le choisissait. Je voulais pas de son. Maintenant il attend que tu joues.',
            'Si une pédale te manque, dis-le-moi : menu Aide, Signaler un bogue.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
