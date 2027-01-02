/* LE GUIDE D'ARP, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/arp.json), jamais recopies ici. */

import { ARP_AFFICHE, ARP_PRESETS, ARP_REGLAGES } from './arp.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Arp, in French
export const ARP_FR: Guide = {
  titreSeo: 'Arp, le guide complet : séquenceur, synthé et effets · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet d’Arp : 70 presets à écouter, des images annotées, un tutoriel pas à pas et tous les réglages expliqués.',
  affiche: ARP_AFFICHE,
  slogan: 'Tu tiens un accord. Il joue la ligne.',
  phrase: 'Un séquenceur, un synthé et ses effets, dans une seule fenêtre.',
  vedette: { id: 'p-hypno-seq', nom: 'Écouter Hypno Seq', mot: 'Le son qui arrive avec Arp.' },
  chapitres: [
    {
      id: 'debut',
      court: '30 secondes',
      titre: '30 secondes',
      slogan: 'Et ça joue déjà.',
      blocs: [
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Arp. Glisse-le sur une piste MIDI.'],
            ['Appuie sur espace', 'La ligne part. Tu n’as rien à programmer.'],
            ['Clique Random', 'Un autre son, une autre ligne. Cmd Z revient en arrière.'],
            ['Tourne Cutoff', 'Le son s’ouvre. Tu joues déjà.'],
          ],
        },
        { type: 'astuce', texte: 'Tu aimes le son, pas les notes ? Clique Nouvelle. Le son reste, la ligne change.' },
      ],
    },
    {
      id: 'visite',
      court: 'La visite',
      titre: 'La visite',
      slogan: 'Huit cases autour d’un écran.',
      blocs: [
        { type: 'texte', p: ['Dans l’app, clique une case : son détail s’ouvre au milieu.'] },
        {
          type: 'visite',
          src: 'sequence',
          alt: 'La face d’Arp, ses huit cases et l’onglet Effets, numérotés de 1 à 9',
          mesure: [2200, 672],
          zones: [
            { nom: 'Séquence', texte: 'Les notes. Seize pas, un accord, et six pistes pour les faire vivre.', chapitre: 'sequence', repere: [16.4, 12.4] },
            { nom: 'Osc 1', texte: 'La première onde. Le caractère du son vient d’abord d’ici.', chapitre: 'ondes', repere: [16.4, 35] },
            { nom: 'Osc 2', texte: 'La deuxième onde. Un peu désaccordée, elle élargit. Une quinte plus haut, elle durcit.', chapitre: 'ondes', repere: [16.4, 57.7] },
            { nom: 'Sub et bruit', texte: 'Du grave dessous, du souffle dessus.', chapitre: 'ondes', repere: [16.4, 80.4] },
            { nom: 'Filtre', texte: 'Il coupe les aigus et les rend. C’est lui qui fait bouger la ligne.', chapitre: 'filtre', repere: [94.1, 12.4] },
            { nom: 'Ampli', texte: 'Le volume de chaque note : sèche, ronde ou tenue.', chapitre: 'ampli', repere: [94.1, 35] },
            { nom: 'LFO', texte: 'Dix mains invisibles qui tournent les réglages pour toi.', chapitre: 'lfo', repere: [94.1, 57.7] },
            { nom: 'Les voix', texte: 'Une note ou plusieurs, qui glissent ou qui s’empilent.', chapitre: 'ampli', repere: [94.1, 80.4] },
            { nom: 'Effets', texte: 'L’autre onglet. Douze effets, dont quatre vrais plugins de Sonaa Studio.', chapitre: 'effets', repere: [98.9, -0.5] },
          ],
        },
      ],
    },
    {
      id: 'sequence',
      court: 'Séquence',
      titre: 'La séquence',
      slogan: 'Seize pas, et ça tourne.',
      blocs: [
        { type: 'film', src: 'sequence', alt: 'La séquence d’Arp joue Hypno Seq, les pas s’allument un par un', mesure: [1600, 490] },
        { type: 'texte', p: ['Tiens un accord : Arp le joue note par note, seize pas à la fois.'] },
        {
          type: 'gestes',
          items: [
            ['Clique dans une colonne', 'Une note se pose à cette hauteur.'],
            ['Clique une note', 'Elle s’en va. Un silence, c’est aussi du rythme.'],
            ['Glisse sur plusieurs colonnes', 'Tu dessines la mélodie d’un trait.'],
            ['Tire le trait jaune du bout', 'La suite raccourcit. À 7 pas, elle se décale contre la mesure.'],
            ['Clique le + à côté de l’accord', 'Un accord de plus, une mesure chacun. Huit au maximum.'],
          ],
        },
        { type: 'texte', p: ['Au-dessus des notes, six pistes. Elles changent la même mélodie sans toucher aux notes. Écoute : c’est toujours la même suite.'] },
        {
          type: 'sons',
          titre: 'La même suite, six pistes',
          sons: [
            { id: 'piste-sans', nom: 'Rien', mot: 'Droite. Correcte. Un peu morte.' },
            { id: 'piste-accent', nom: 'Accent', mot: 'Certains pas tapent plus fort.' },
            { id: 'piste-slide', nom: 'Slide', mot: 'Une note glisse dans la suivante.' },
            { id: 'piste-gate', nom: 'Gate', mot: 'Courtes ou longues, pas par pas.' },
            { id: 'piste-ratchet', nom: 'Ratchet', mot: 'Un pas bégaie : 2, 3 ou 4 coups.' },
            { id: 'piste-chance', nom: 'Chance', mot: 'Une note vient, ou pas. Jamais deux tours pareils.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Séquence ou accord',
          sons: [
            { id: 'piste-accent', nom: 'Un accord', mot: 'Il tourne sur place. Hypnotique.' },
            { id: 'accords', nom: 'Plusieurs accords', mot: 'La même forme, qui voyage.' },
          ],
        },
        { type: 'astuce', texte: 'La ligne te plaît ? Bouton Clip, puis clique une case de la Session. Elle devient un clip MIDI, note par note.' },
      ],
    },
    {
      id: 'ondes',
      court: 'Les ondes',
      titre: 'Les ondes',
      slogan: 'Change-la, c’est un autre instrument.',
      blocs: [
        { type: 'image', src: 'osc1', alt: 'La page Osc 1 d’Arp : l’onde, le registre, les demi-tons, Fine, Phase, Ring', mesure: [2200, 672] },
        { type: 'texte', p: ['Tout part d’une onde. Écoute la même ligne, six fois.'] },
        {
          type: 'sons',
          titre: 'Six ondes, la même ligne',
          sons: [
            { id: 'onde-sine', nom: 'Sine', mot: 'Ronde. Une flûte sous l’eau.' },
            { id: 'onde-tri', nom: 'Tri', mot: 'Douce, à peine plus claire.' },
            { id: 'onde-saw', nom: 'Saw', mot: 'Riche et mordante. La base d’une basse.' },
            { id: 'onde-square', nom: 'Square', mot: 'Creuse. Une vieille console de jeu.' },
            { id: 'onde-pulse', nom: 'Pulse', mot: 'Fine et nasale.' },
            { id: 'onde-fm', nom: 'FM', mot: 'Métallique, tordue par l’autre onde.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Deux ondes ensemble',
          sons: [
            { id: 'fm', nom: 'FM', mot: 'L’une fait trembler l’autre. Des cloches.' },
            { id: 'sync', nom: 'Sync', mot: 'L’une force l’autre à recommencer. Ça mord.' },
            { id: 'ring', nom: 'Ring', mot: 'Elles se multiplient. Un robot.' },
            { id: 'fold', nom: 'Fold', mot: 'L’onde se replie sur elle-même. Du papier froissé.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Fine à 5 sur Osc 2', 'Les deux ondes battent. Plus large, tout de suite.'],
            ['Demi-tons à +7', 'Une quinte. Dur, froid, très club.'],
            ['Monte Sub', 'La ligne prend du poids. Garde-le sobre si tu as déjà une basse.'],
            ['Un peu de Noise', 'Du souffle à l’attaque. Le son devient moins propre, plus vrai.'],
          ],
        },
      ],
    },
    {
      id: 'filtre',
      court: 'Le filtre',
      titre: 'Le filtre',
      slogan: 'Une porte pour les aigus.',
      blocs: [
        { type: 'film', src: 'filtre', alt: 'Le filtre d’Arp s’ouvre et se ferme pendant que la ligne joue', mesure: [1600, 490] },
        { type: 'texte', p: ['Fermée, la ligne est loin. Ouverte, elle est devant toi. Tire le point : de côté la coupure, vers le haut la résonance.'] },
        {
          type: 'sons',
          titre: 'Cutoff',
          sons: [
            { id: 'cutoff-ferme', nom: 'Fermé', mot: 'Derrière un mur.' },
            { id: 'cutoff-moitie', nom: 'À moitié', mot: 'La porte s’entrouvre.' },
            { id: 'cutoff-ouvert', nom: 'Ouvert', mot: 'Dans la pièce.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Res',
          sons: [
            { id: 'res-sans', nom: 'Sans', mot: 'Le filtre se fait oublier.' },
            { id: 'res-avec', nom: 'Avec', mot: 'Il chante. C’est l’acide.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Cinq filtres',
          sons: [
            { id: 'filtre-lp24', nom: 'LP24', mot: 'Coupe franchement. Le classique.' },
            { id: 'filtre-lp12', nom: 'LP12', mot: 'Coupe en douceur.' },
            { id: 'filtre-dirty', nom: 'Dirty', mot: 'Sale. Il crie quand Res monte.' },
            { id: 'filtre-bp', nom: 'BP', mot: 'Une radio au milieu du son.' },
            { id: 'filtre-hp', nom: 'HP', mot: 'Il enlève le grave. Parfait pour un break.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Et autour',
          sons: [
            { id: 'load', nom: 'Load', mot: 'Pousse le son dans le filtre : épais, puis serré.' },
            { id: 'comb', nom: 'Comb', mot: 'Un tube, une quinte au-dessus de la note.' },
          ],
        },
        { type: 'astuce', texte: 'Cutoff bas, Res haut, Env à moitié, quelques accents. Tu viens de faire une ligne acide.' },
      ],
    },
    {
      id: 'ampli',
      court: 'L’ampli',
      titre: 'L’ampli',
      slogan: 'Un coup sec, ou une nappe.',
      blocs: [
        { type: 'image', src: 'ampli', alt: 'La page Ampli d’Arp : l’enveloppe du volume et ses quatre réglages', mesure: [2200, 672] },
        {
          type: 'gestes',
          items: [
            ['Decay court, Sustain à zéro', 'Un pluck. Chaque note claque et s’en va.'],
            ['Attack et Release longs', 'Une nappe. Les notes fondent ensemble.'],
            ['Width', 'Les notes se placent de gauche à droite.'],
            ['Bass Mono', 'Le grave reste au centre. Indispensable sur un gros système.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Une voix, ou sept',
          sons: [
            { id: 'onde-saw', nom: 'Une', mot: 'Nette. Elle perce.' },
            { id: 'unison', nom: 'Unison', mot: 'Des copies désaccordées. Énorme.' },
          ],
        },
        { type: 'astuce', texte: 'Unison sur une ligne rapide, ça devient vite de la purée. Garde-le pour les stabs et les leads.' },
      ],
    },
    {
      id: 'lfo',
      court: 'Les LFO',
      titre: 'Dix LFO',
      slogan: 'Dix mains qui tournent les réglages.',
      blocs: [
        { type: 'film', src: 'lfo', alt: 'Un LFO d’Arp dessine un papillon de Lorenz et bouge le filtre', mesure: [1600, 490] },
        { type: 'texte', p: ['Un LFO bouge un réglage à ta place. Il atteint tout : le synthé, les effets, même les autres LFO. 32 liens en tout.'] },
        {
          type: 'pas',
          items: [
            ['Choisis un numéro', 'De 1 à 10, en haut de la page LFO.'],
            ['Choisis une forme', 'Ou dessine la tienne au crayon.'],
            ['Tire le numéro sur un réglage', 'N’importe lequel. Une bande jaune montre sa course.'],
          ],
        },
        {
          type: 'sons',
          titre: 'Trois façons de bouger le filtre',
          sons: [
            { id: 'lfo-vague', nom: 'Une vague', mot: 'Elle va, elle vient.' },
            { id: 'lfo-hasard', nom: 'Le hasard', mot: 'Une valeur au sort, à chaque pas.' },
            { id: 'lfo-lorenz', nom: 'Lorenz', mot: 'Du chaos. Il se répète presque, jamais vraiment.' },
          ],
        },
        { type: 'astuce', texte: 'Quatre mesures par tour, une petite dose sur Cutoff. Personne ne l’entend bouger. Tout le monde sent que ça vit.' },
      ],
    },
    {
      id: 'effets',
      court: 'Les effets',
      titre: 'Les effets',
      slogan: 'Douze, dont quatre vrais plugins.',
      blocs: [
        { type: 'image', src: 'effets', alt: 'L’onglet Effets d’Arp : la liste à gauche, la face de Disto à droite', mesure: [2780, 672] },
        { type: 'texte', p: ['Tire une case pour doser, clique son nom pour l’ouvrir. Disto, Hell, Delay et Reverb sont les vrais plugins de Sonaa Studio, entiers.'] },
        {
          type: 'gestes',
          items: [
            ['Delay à 25 %', 'La ligne se répond à elle-même. L’espace arrive.'],
            ['Pump', 'Le volume plonge à chaque temps. Ça laisse passer le kick.'],
            ['Crush', 'Moins de bits. Un vieux sampler.'],
            ['Cercles', 'Cinq tortures à la suite : Warp, Spin, Shatter, Chop, Metal. Pour les breaks.'],
          ],
        },
        { type: 'astuce', texte: 'Pas assez de place ? Le bouton aux deux pointes, dans la barre d’Arp, l’agrandit.' },
      ],
    },
    {
      id: 'tuto',
      court: 'Ta ligne',
      titre: 'Ta ligne',
      slogan: 'D’une onde nue à un morceau, en six pas.',
      blocs: [
        { type: 'texte', p: ['Écoute chaque pas, puis fais-le dans l’app.'] },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une onde nue', texte: 'C’est laid. C’est normal.', regle: 'Osc 1 sur Saw, Osc 2 à zéro, filtre ouvert.' },
            { son: 'pas-2', titre: 'Une deuxième, un peu fausse', texte: 'Elles battent entre elles. Le son respire.', regle: 'Osc 2 à 75 %, sur Saw. Un peu de Fine en moins sur l’un, un peu en plus sur l’autre.' },
            { son: 'pas-3', titre: 'Du poids', texte: 'Tu ne l’entends pas trop. Enlève-le, il manque.', regle: 'Sub à 60 %.' },
            { son: 'pas-4', titre: 'Le filtre se ferme', texte: 'Chaque note s’ouvre puis se referme. Voilà le mouvement.', regle: 'Cutoff à 38 %, Res à 55 %. Amount à 50 %, Decay à 30 %.' },
            { son: 'pas-5', titre: 'Le groove', texte: 'Les mêmes notes. Plus la même histoire.', regle: 'Des accents à trois forces, trois slides, des Gate inégaux. Accent à 80 %, Glide à 35 %.' },
            { son: 'pas-6', titre: 'De l’espace', texte: 'Un écho, un peu de pièce. C’est fini.', regle: 'Effets : Delay à 28 %, Reverb à 20 %.' },
          ],
        },
        { type: 'astuce', texte: 'Enregistre-le : le signet, dans la barre d’Arp. Il t’attendra dans tes presets, avec sa suite et ses effets.' },
      ],
    },
    {
      id: 'sons',
      court: '70 presets',
      titre: '70 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        { type: 'texte', p: ['Le suivant part tout seul. Chaque preset a sa propre suite et son propre son.'] },
        {
          type: 'presets',
          familles: [
            { nom: 'Basses', mot: 'Ça tient le bas.', sons: ARP_PRESETS.basses },
            { nom: 'Séquences', mot: 'Ça tourne. C’est le cœur d’Arp.', sons: ARP_PRESETS.sequences },
            { nom: 'Leads', mot: 'Ça passe devant.', sons: ARP_PRESETS.leads },
            { nom: 'Stabs', mot: 'Un coup, un accord.', sons: ARP_PRESETS.stabs },
            { nom: 'Nappes', mot: 'Ça s’étale, ça dure.', sons: ARP_PRESETS.nappes },
            { nom: 'Fous', mot: 'On t’aura prévenu.', sons: ARP_PRESETS.fous },
          ],
        },
      ],
    },
    {
      id: 'cousins',
      court: 'Ses cousins',
      titre: 'Ses cousins',
      slogan: 'Tu les connais déjà.',
      blocs: [
        {
          type: 'cousins',
          items: [
            { nom: 'Roland TB-303', pareil: 'Une petite suite, des accents, des slides, un filtre qui chante.', ici: 'Tu vois tes notes. Et tu as deux ondes, un sub, des accords.' },
            { nom: 'Roland SH-101', pareil: 'Un synthé simple, un sub, un séquenceur dedans.', ici: 'Chaque pas a sa longueur, sa force, sa chance.' },
            { nom: 'Les gros modulaires des années 70', pareil: 'Un motif court qui tourne pendant qu’une main ouvre le filtre.', ici: 'Pas de câbles. Dix LFO à la place de la main.' },
            { nom: 'Ableton Operator', pareil: 'Des cases autour d’un écran. Tu cliques, le détail s’ouvre.', ici: 'Le séquenceur est dans l’instrument, pas à côté.' },
            { nom: 'Xfer Serum', pareil: 'Tu dessines un LFO, tu le tires sur un réglage.', ici: 'Les LFO d’Arp sont communs à toutes les voix. Et ils atteignent aussi les effets.' },
            { nom: 'Arturia Pigments', pareil: 'Un séquenceur à plusieurs pistes : longueur, slide, chance.', ici: 'Moins de moteurs, moins de pages. Tu arrives au but plus vite.' },
          ],
          mention: 'Ces noms appartiennent à leurs marques. On compare pour que tu te repères, rien de plus.',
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
            ['Mon clip joue, mais la suite se tait.', 'C’est voulu : tes notes passent devant. Mets MIDI sur Accords pour qu’Arp les arpège, ou sur Les deux.'],
            ['Je veux jouer au clavier par-dessus.', 'MIDI sur Les deux, puis lecture. La suite et tes mains jouent ensemble.'],
            ['La ligne ne joue pas.', 'Regarde le rond en haut à gauche de l’écran : il doit être allumé. Et il faut au moins un accord sous les notes.'],
            ['Mon LFO ne fait rien.', 'Il lui faut une cible et une dose. Tire son numéro sur un réglage.'],
            ['Je veux garder ma suite et changer de son.', 'Prends-la d’abord avec Clip. Un preset arrive avec sa propre suite.'],
            ['Je veux garder mon son et changer de suite.', 'Choisis un style à côté de Random, puis clique Nouvelle.'],
            ['J’ai tout cassé.', 'Cmd Z, ou Ctrl Z sur Windows. Autant de fois qu’il faut.'],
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
        { type: 'texte', p: ['Clique un groupe pour l’ouvrir.'] },
        {
          type: 'reglages',
          groupes: [
            { nom: 'Séquence', ids: ARP_REGLAGES.sequence },
            { nom: 'Ondes, sub et bruit', ids: ARP_REGLAGES.ondes },
            { nom: 'Filtre', ids: ARP_REGLAGES.filtre },
            { nom: 'Enveloppes et ampli', ids: ARP_REGLAGES.ampli },
            { nom: 'Les voix', ids: ARP_REGLAGES.voix },
            { nom: 'LFO', ids: ARP_REGLAGES.lfo },
            { nom: 'Effets', ids: ARP_REGLAGES.effets },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Son histoire',
      titre: 'Son histoire',
      slogan: 'D’un plugin à part à celui-ci.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Une ligne hypnotique, c’est trois choses : des notes, un filtre, un écho. D’habitude, elles vivent dans trois fenêtres. Tu ajustes l’une, tu perds l’autre.',
            'Arp les met au même endroit. Il a commencé seul, comme un plugin à part, MM‑ARP. Il est entré dans Sonaa Studio avec le même son. Puis sa façade a été refaite, plusieurs fois.',
          ],
        },
        {
          type: 'versions',
          items: [
            ['31 décembre 2026', '1.2.1434', 'Un preset à notre nom, dans les Fous : Maudite Machine.'],
            ['31 décembre 2026', '1.2.1428', 'Track, Accent, Load, HP, Comb et FB s’entendent enfin, et se voient sur la courbe.'],
            ['30 décembre 2026', '1.2.1397', 'Plus large dans la piste.'],
            ['27 décembre 2026', '1.1.1067', 'Dix LFO à dessiner, 32 liens, du chaos.'],
            ['27 décembre 2026', '1.1.1007', 'Le filtre devient une ligne qu’on tire. Des knobs simples dans les détails.'],
            ['27 décembre 2026', '1.1.988', 'Nouvelle façade : huit cases autour d’un écran.'],
            ['25 décembre 2026', '1.1.771', 'Plus étroit, pour laisser voir le reste.'],
            ['24 décembre 2026', '0.1.404', 'Arp entre dans Sonaa Studio. Le même son que MM‑ARP, au bit près.'],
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
            'Dans la première version, certaines colonnes étaient plus larges que d’autres. J’ai regardé ça et j’ai demandé pourquoi. C’était la durée des notes. Personne ne pouvait le deviner. Maintenant elles sont toutes pareilles.',
            'Les knobs étaient trop petits aussi. Ils ont grossi.',
            'Si tu te poses une question en regardant Arp, c’est qu’il y a encore quelque chose à arranger. Écris-moi : menu Aide, Signaler un bogue.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
