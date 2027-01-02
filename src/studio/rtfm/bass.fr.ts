/* LE GUIDE DE BASS, en francais. Le modele : modele.ts. Les textes des reglages
 * viennent de l'app (donnees/bass.json), jamais recopies ici. */

import { BASS_AFFICHE, BASS_PRESETS, BASS_REGLAGES } from './bass.commun.ts';
import type { Guide } from './modele.ts';

//ms comment : The guide of Bass, in French
export const BASS_FR: Guide = {
  titreSeo: 'Bass, le guide complet : 21 styles de basse · RTFM Sonaa Studio',
  description: 'Le mode d’emploi complet de Bass : 21 styles, 343 sons à écouter, 15 machines, 11 filtres, le sub, Roll, un tutoriel pas à pas et tous les réglages.',
  affiche: BASS_AFFICHE,
  slogan: 'La basse de ton style, déjà prête.',
  phrase: 'Vingt et un styles, chacun sa face. Un sub propre dessous, et un son qui attend.',
  vedette: {
    id: 'p-red-curtain',
    nom: 'Écouter Red Curtain',
    mot: 'Le son qui arrive avec Bass.',
  },
  chapitres: [
    {
      id: 'debut',
      court: 'Départ',
      titre: '30 secondes',
      slogan: 'Et ça roule.',
      blocs: [
        { type: 'film', src: 'styles', alt: 'La face de Bass change avec le style choisi : Dark Disco, 303BT, Psy, Dubstep, SURUAT, 601ONUJ, Italo', mesure: [1600, 864] },
        {
          type: 'pas',
          items: [
            ['Pose-le', 'Navigateur, Plugins, Bass. Glisse-le sur une piste MIDI.'],
            ['Choisis ton style', 'Le menu Style, dans la barre. La face change avec lui.'],
            ['Tiens une note', 'Basse grave : le clavier de l’ordinateur marche aussi (Maj M, puis Z).'],
            ['Allume Roll', 'La note tenue se rejoue en suivant les seize pas.'],
          ],
        },
        { type: 'astuce', texte: 'Le même style, rechoisi, passe au son suivant.' },
      ],
    },
    {
      id: 'visite',
      court: 'Visite',
      titre: 'La visite',
      slogan: 'Une face, une basse.',
      blocs: [
        {
          type: 'texte',
          p: ['Chaque style a sa face. La vue Tout montre le plugin entier, avec tous ses réglages.'],
        },
        {
          type: 'visite',
          src: 'tout',
          alt: 'La vue Tout de Bass, numérotée de 1 à 9 : Ligne, Sub, Osc 1, Osc 2, Filtre, Ampli, Grain, LFO, Kick',
          mesure: [2480, 672],
          zones: [
            { nom: 'Ligne', texte: 'Les pas que ta note tenue déroule. Roll l’allume.', chapitre: 'roll', repere: [6, 57] },
            { nom: 'Sub', texte: 'Le grave pur, à part de tout le reste.', chapitre: 'grave', repere: [16.8, 57] },
            { nom: 'Osc 1', texte: 'La machine qui fait le corps du son.', chapitre: 'machines', repere: [27.8, 57] },
            { nom: 'Osc 2', texte: 'Une deuxième onde : plus grosse, désaccordée.', chapitre: 'machines', repere: [38.8, 57] },
            { nom: 'Filtre', texte: 'Onze filtres et leur enveloppe.', chapitre: 'filtres', repere: [49.8, 57] },
            { nom: 'Ampli', texte: 'Comment la note naît, tient et s’éteint.', chapitre: 'reglages', repere: [60.8, 57] },
            { nom: 'Grain', texte: 'Salit la machine. Le sub reste propre.', chapitre: 'filtres', repere: [71.8, 57] },
            { nom: 'LFO', texte: 'Une vague qui bouge le filtre en rythme.', chapitre: 'effets', repere: [82.8, 57] },
            { nom: 'Kick', texte: 'La basse s’efface sous le kick, puis revient.', chapitre: 'roll', repere: [93.8, 57] },
          ],
        },
      ],
    },
    {
      id: 'styles',
      court: 'Styles',
      titre: 'Vingt et une faces',
      slogan: 'Ton genre, ses réglages.',
      blocs: [
        {
          type: 'texte',
          p: ['Chaque face ne montre que ce qui compte pour son style. Écoute son son d’arrivée.'],
        },
        {
          type: 'faces',
          items: [
            { src: 'face-dark-disco', nom: 'Dark Disco', mot: 'Octaves qui galopent, écho.', son: 'p-red-curtain', ecoute: 'Red Curtain' },
            { src: 'face-indie-dance', nom: 'Indie Dance', mot: 'Une corde qui grogne.', son: 'p-sunburn', ecoute: 'Sunburn' },
            { src: 'face-minimal', nom: 'Minimal', mot: 'Court, avec du vide autour.', son: 'p-dub-closet', ecoute: 'Dub Closet' },
            { src: 'face-italo', nom: 'Italo', mot: 'Les octaves du séquenceur.', son: 'p-sunset-lane', ecoute: 'Sunset Lane' },
            { src: 'face-303bt', nom: '303BT', mot: 'Seize pas, un clavier d’une octave.', son: 'p-echo-acid', ecoute: 'Echo Acid' },
            { src: 'face-deep-house', nom: 'Deep House', mot: 'Des tirettes d’orgue.', son: 'p-sunday-organ', ecoute: 'Sunday Organ' },
            { src: 'face-tech-house', nom: 'Tech House', mot: 'Un rebond court, des fantômes.', son: 'p-elbow-room', ecoute: 'Elbow Room' },
            { src: 'face-techno', nom: 'Techno', mot: 'Le grondement derrière le kick.', son: 'p-hard-hat', ecoute: 'Hard Hat' },
            { src: 'face-psy', nom: 'Psy', mot: 'Un temps en gros plan.', son: 'p-solar-kick', ecoute: 'Solar Kick' },
            { src: 'face-dubstep', nom: 'Dubstep', mot: 'Des vitesses de Wobble.', son: 'p-vowel-monster', ecoute: 'Vowel Monster' },
            { src: 'face-drum-n-bass', nom: 'Drum & Bass', mot: 'La Reese et son creux.', son: 'p-moving-reese', ecoute: 'Moving Reese' },
            { src: 'face-garage', nom: 'Garage', mot: 'Boisé, avec des trous.', son: 'p-speed-donk', ecoute: 'Speed Donk' },
            { src: 'face-trap-808', nom: 'Trap 808', mot: 'Frappe, queue, slide.', son: 'p-falling-808', ecoute: 'Falling 808' },
            { src: 'face-infra', nom: 'Infra', mot: 'Presque rien que du sub.', son: 'p-earthquake', ecoute: 'Earthquake' },
            { src: 'face-suruat', nom: 'SURUAT', mot: 'Treize pédales au pied.', son: 'p-gliding-giant', ecoute: 'Gliding Giant' },
            { src: 'face-regayov', nom: 'REGAYOV', mot: 'Un carré X Y et deux filtres.', son: 'p-two-moons', ecoute: 'Two Moons' },
            { src: 'face-electro', nom: 'Electro', mot: 'Des bits et des accents.', son: 'p-robot-march', ecoute: 'Robot March' },
            { src: 'face-601onuj', nom: '601ONUJ', mot: 'Tout en faders.', son: 'p-wide-horizon', ecoute: 'Wide Horizon' },
            { src: 'face-funk', nom: 'Funk', mot: 'Des claques et un filtre qui parle.', son: 'p-space-boots', ecoute: 'Space Boots' },
            { src: 'face-goominim', nom: 'GOOMINIM', mot: 'Trois ondes dans un filtre.', son: 'p-big-brown-coat', ecoute: 'Big Brown Coat' },
            { src: 'face-sub', nom: 'Sub', mot: 'Un sinus, et tout ce qui le façonne.', son: 'p-falling-sub', ecoute: 'Falling Sub' },
          ],
        },
        { type: 'astuce', texte: 'Aucune face ne copie une vraie machine : tout reste dans le dessin de Bass.' },
      ],
    },
    {
      id: 'grave',
      court: 'Le grave',
      titre: 'Le sub',
      slogan: 'Un sinus, jamais sali.',
      blocs: [
        { type: 'film', src: 'psy', alt: 'La face Psy : le kick puis les trois notes, leur force et leur longueur', mesure: [1600, 864] },
        {
          type: 'texte',
          p: ['Deux étages qui ne se marchent pas dessus. Dessous, le sub : un sinus, hors du filtre et de la saturation. Dessus, la machine, coupée sous Split.'],
        },
        {
          type: 'sons',
          titre: 'Le grave, une chose à la fois',
          sons: [
            { id: 'sub-sans', nom: 'Sans sub', mot: 'La machine seule.' },
            { id: 'sub-avec', nom: 'Avec sub', mot: 'Le même son, posé.' },
            { id: 'sub-seul', nom: 'Le sub seul', mot: 'Un sinus pur.' },
            { id: 'sub-rond', nom: 'Shape à 60 %', mot: 'Il devient presque carré.' },
            { id: 'sub-telephone', nom: 'Pour un téléphone', mot: 'Harm et Ear : on entend le grave là où l’enceinte ne le joue pas.' },
            { id: 'largeur-mono', nom: 'Width à zéro', mot: 'Au centre.' },
            { id: 'largeur-large', nom: 'Width à fond', mot: 'Le haut s’écarte, le grave reste au centre.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Split', 'La frontière entre sub et machine. Autour de 90 à 120 Hz.'],
            ['Tight et Boost', 'On enlève ce qui traîne, on resserre juste au-dessus.'],
            ['Écouter', 'Le sub seul, ou la machine seule, le temps de régler.'],
          ],
        },
        { type: 'astuce', texte: 'Le sub ne descend jamais sous 26 Hz : trop bas, il remonte d’une octave.' },
      ],
    },
    {
      id: 'roll',
      court: 'Roll',
      titre: 'Roll et Duck',
      slogan: 'Tiens une note, elle roule.',
      blocs: [
        { type: 'film', src: 'acid', alt: 'La face 303BT : les seize pas s’allument l’un après l’autre', mesure: [1600, 864] },
        {
          type: 'texte',
          p: [
            'Ce film montre le style 303BT : lui seul a ce clavier et ces seize touches. Choisis-le dans le premier menu de la barre ; chaque autre style a sa propre face.',
            'Roll rejoue la note tenue en 16 ou 32 pas, à l’heure de la Session. Duck creuse sous chaque kick.',
          ],
        },
        {
          type: 'sons',
          titre: 'La même note',
          sons: [
            { id: 'note-tenue', nom: 'Tenue', mot: 'Sans Roll.' },
            { id: 'note-jouee', nom: 'Jouée à la main', mot: 'Une vraie ligne.' },
            { id: 'roll-16', nom: '1/16', mot: 'La basse qui roule.' },
            { id: 'roll-8', nom: '1/8', mot: 'Deux fois plus lent.' },
            { id: 'roll-triolets', nom: 'Triolets', mot: 'Le galop.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Glide et Duck',
          sons: [
            { id: 'glide-non', nom: 'Sans Glide', mot: 'Des notes nettes.' },
            { id: 'glide-oui', nom: 'Avec Glide', mot: 'Elles coulent.' },
            { id: 'duck-non', nom: 'Sans Duck', mot: 'Le bas est plein.' },
            { id: 'duck-oui', nom: 'Duck à 80 %', mot: 'Le kick passe.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Clique un pas', 'Une note, ou rien. Garde le clic : hauteur et longueur.'],
            ['Accent et Slide', 'Un pas frappe plus fort, un autre glisse.'],
            ['Hasard', 'Une ligne neuve dans le rythme du style. Cmd Z rend l’ancienne.'],
            ['Clip', 'La ligne devient un clip à toi, dans la Session.'],
          ],
        },
        { type: 'astuce', texte: 'Laisse vides les pas du kick : c’est ça qui fait rouler une basse.' },
      ],
    },
    {
      id: 'machines',
      court: 'Machines',
      titre: 'Quinze machines',
      slogan: 'Le corps du son.',
      blocs: [
        {
          type: 'texte',
          p: ['Le même pas, la même note, quinze machines.'],
        },
        {
          type: 'sons',
          titre: 'Les quinze',
          sons: [
            { id: 'm-ladder', nom: 'Ladder', mot: 'Large et rond.' },
            { id: 'm-pedal', nom: 'Pedal', mot: 'Deux ondes qui battent.' },
            { id: 'm-patch', nom: 'Patch', mot: 'Sec et nerveux.' },
            { id: 'm-303bt', nom: '303BT', mot: 'Le filtre qui couine.' },
            { id: 'm-saw', nom: 'Saw', mot: 'Droit et précis.' },
            { id: 'm-reese', nom: 'Reese', mot: 'Trois ondes qui grondent.' },
            { id: 'm-rubber', nom: 'Rubber', mot: 'Élastique.' },
            { id: 'm-digital', nom: 'Digital', mot: 'Net et boisé.' },
            { id: 'm-organ', nom: 'Organ', mot: 'Tirettes d’orgue.' },
            { id: 'm-growl', nom: 'Growl', mot: 'Une bouche qui parle.' },
            { id: 'm-string', nom: 'String', mot: 'Une corde pincée.' },
            { id: 'm-suruat', nom: 'SURUAT', mot: 'La basse au pied.' },
            { id: 'm-regayov', nom: 'REGAYOV', mot: 'Deux filtres côte à côte.' },
            { id: 'm-goominim', nom: 'GOOMINIM', mot: 'Gros, chaud, jamais deux notes pareilles.' },
            { id: 'm-601onuj', nom: '601ONUJ', mot: 'La douce, en faders.' },
          ],
        },
      ],
    },
    {
      id: 'filtres',
      court: 'Filtres',
      titre: 'Onze filtres',
      slogan: 'N’importe lequel, sur n’importe quelle machine.',
      blocs: [
        {
          type: 'texte',
          p: ['Res monté, pour les entendre parler.'],
        },
        {
          type: 'sons',
          titre: 'Les filtres',
          sons: [
            { id: 'f-machine', nom: 'Machine', mot: 'Celui avec lequel elle est née.' },
            { id: 'f-suruat', nom: 'SURUAT', mot: 'Une échelle qui s’arrondit.' },
            { id: 'f-regayov', nom: 'REGAYOV', mot: 'Deux échelles.' },
            { id: 'f-regayov-hp', nom: 'REGAYOV HP', mot: 'Seule la tranche passe.' },
            { id: 'f-goominim', nom: 'GOOMINIM', mot: 'Plie en douceur et chante.' },
            { id: 'f-601onuj', nom: '601ONUJ', mot: 'Rond.' },
            { id: 'f-303bt', nom: '303BT', mot: 'Acide.' },
            { id: 'f-scream', nom: 'Scream', mot: 'Il crie.' },
            { id: 'f-steep-48', nom: 'Steep 48', mot: 'Très raide.' },
            { id: 'f-comb', nom: 'Comb', mot: 'Métallique, en peigne.' },
            { id: 'f-vowel', nom: 'Vowel', mot: 'Une voyelle.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le grain',
          sons: [
            { id: 'd-rien', nom: 'Propre', mot: 'Drive à zéro.' },
            { id: 'd-warm', nom: 'Warm', mot: 'Épaissit.' },
            { id: 'd-hard', nom: 'Hard', mot: 'Écrase les sommets.' },
            { id: 'd-fold', nom: 'Fold', mot: 'Les sommets se replient.' },
            { id: 'd-fuzz', nom: 'Fuzz', mot: 'Une pédale déchirée.' },
          ],
        },
      ],
    },
    {
      id: 'effets',
      court: 'Effets',
      titre: 'L’aile droite',
      slogan: 'Chacun change la même basse.',
      blocs: [
        {
          type: 'texte',
          p: ['Chaque style a ses réglages de couleur, à droite de sa face. Les voici sur la même basse.'],
        },
        {
          type: 'sons',
          titre: 'Un à la fois',
          sons: [
            { id: 'e-rien', nom: 'Sans effet', mot: 'Le son de départ.' },
            { id: 'e-notch', nom: 'Notch', mot: 'Un creux qui voyage.' },
            { id: 'e-squash', nom: 'Squash', mot: 'Trois bandes tassées.' },
            { id: 'e-swarm', nom: 'Swarm', mot: 'Une nuée désaccordée.' },
            { id: 'e-room', nom: 'Room', mot: 'Une pièce autour.' },
            { id: 'e-chop', nom: 'Chop', mot: 'Découpée en rythme.' },
            { id: 'e-crush', nom: 'Crush', mot: 'En marches d’escalier.' },
            { id: 'e-echo', nom: 'Echo', mot: 'Le sub n’y passe pas.' },
            { id: 'e-rumble', nom: 'Rumble', mot: 'Un grondement derrière.' },
            { id: 'e-chorus', nom: 'Chorus', mot: 'Il flotte.' },
            { id: 'e-ghost', nom: 'Ghost', mot: 'Les pas vides chuchotent.' },
            { id: 'e-focus', nom: 'Focus', mot: 'Un endroit qui sort.' },
            { id: 'e-heat', nom: 'Heat', mot: 'Ça chauffe.' },
            { id: 'e-accent', nom: 'Accent', mot: 'Les accents à fond.' },
            { id: 'e-from', nom: 'From', mot: 'La note tombe d’en haut.' },
            { id: 'e-fall', nom: 'Fall', mot: 'Puis elle descend.' },
            { id: 'e-punch', nom: 'Punch', mot: 'Elle claque, comme une 808.' },
          ],
        },
        {
          type: 'sons',
          titre: 'Le Wobble',
          sons: [
            { id: 'wob-1-4', nom: '1/4', mot: 'Lent.' },
            { id: 'wob-1-8', nom: '1/8', mot: 'Au pas.' },
            { id: 'wob-1-16', nom: '1/16', mot: 'Ça tremble.' },
          ],
        },
      ],
    },
    {
      id: 'suite',
      court: 'Suite',
      titre: 'La suite de sons',
      slogan: 'Un clip, plusieurs basses.',
      blocs: [
        {
          type: 'texte',
          p: ['En bas de la face : + garde le son des potards. Huit au plus. Varier les fait se relayer pendant que la Session joue.'],
        },
        {
          type: 'sons',
          titre: 'Trois sons, un par mesure',
          sons: [
            { id: 'suite', nom: 'Night Gallop, Echo Alley, Velvet Rope', mot: 'La même ligne, trois couleurs.' },
          ],
        },
        {
          type: 'gestes',
          items: [
            ['Varier', 'En ordre, au hasard, ou choisi.'],
            ['Chaque', 'De 1 temps à 8 mesures, ou à chaque note.'],
            ['Clic droit sur un son', 'Tu le retires.'],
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
          p: ['Écoute chaque pas, puis fais-le dans la vue Tout. Pars du preset Init.'],
        },
        {
          type: 'tuto',
          pas: [
            { son: 'pas-1', titre: 'Une scie', texte: 'Nue. Rien dessous.', regle: 'Machine Saw, Sub tout en bas.' },
            { son: 'pas-2', titre: 'La ligne', texte: 'La note tenue se met à rouler.', regle: 'Roll allumé, pas R.rrR.rrO.rrF.rr.' },
            { son: 'pas-3', titre: 'Le filtre', texte: 'Chaque note s’ouvre et se referme.', regle: 'Cutoff 520 Hz, Res 34, Env 36, Env Decay 160 ms.' },
            { son: 'pas-4', titre: 'Le sub', texte: 'Le bas arrive.', regle: 'Sub -3 dB, Level -3 dB, Split 90 Hz, Shape 12.' },
            { son: 'pas-5', titre: 'Le grain', texte: 'On l’entend sur un téléphone.', regle: 'Drive 38, Dirt Warm.' },
            { son: 'pas-6', titre: 'Le kick et l’espace', texte: 'Il reste à jouer.', regle: 'Duck 40 %, Echo 26 % en 1/8 D, Width 12.' },
          ],
        },
        { type: 'astuce', texte: 'Le signet, dans la barre, l’enregistre avec sa ligne.' },
      ],
    },
    {
      id: 'sons',
      court: '343 presets',
      titre: '343 presets',
      slogan: 'Clique, écoute.',
      blocs: [
        {
          type: 'texte',
          p: ['Rangés par style. Le suivant part tout seul.'],
        },
        {
          type: 'presets',
          familles: [
            { nom: BASS_PRESETS[0][0], mot: 'Lourd et hypnotique.', sons: BASS_PRESETS[0][1] },
            { nom: BASS_PRESETS[1][0], mot: 'Du grain, comme un groupe.', sons: BASS_PRESETS[1][1] },
            { nom: BASS_PRESETS[2][0], mot: 'Court et sec.', sons: BASS_PRESETS[2][1] },
            { nom: BASS_PRESETS[3][0], mot: 'Les octaves du séquenceur.', sons: BASS_PRESETS[3][1] },
            { nom: BASS_PRESETS[4][0], mot: 'Le filtre couine.', sons: BASS_PRESETS[4][1] },
            { nom: BASS_PRESETS[5][0], mot: 'Rond et chaud.', sons: BASS_PRESETS[5][1] },
            { nom: BASS_PRESETS[6][0], mot: 'Un rebond contre le kick.', sons: BASS_PRESETS[6][1] },
            { nom: BASS_PRESETS[7][0], mot: 'Le grondement.', sons: BASS_PRESETS[7][1] },
            { nom: BASS_PRESETS[8][0], mot: 'Trois doubles croches entre deux kicks.', sons: BASS_PRESETS[8][1] },
            { nom: BASS_PRESETS[9][0], mot: 'Wobble et voyelles.', sons: BASS_PRESETS[9][1] },
            { nom: BASS_PRESETS[10][0], mot: 'La Reese, ou un sub nu.', sons: BASS_PRESETS[10][1] },
            { nom: BASS_PRESETS[11][0], mot: 'Boisé, avec des trous.', sons: BASS_PRESETS[11][1] },
            { nom: BASS_PRESETS[12][0], mot: 'Une longue note qui glisse.', sons: BASS_PRESETS[12][1] },
            { nom: BASS_PRESETS[13][0], mot: 'Presque rien que du sub.', sons: BASS_PRESETS[13][1] },
            { nom: BASS_PRESETS[14][0], mot: 'La basse au pied.', sons: BASS_PRESETS[14][1] },
            { nom: BASS_PRESETS[15][0], mot: 'Crémeux et large.', sons: BASS_PRESETS[15][1] },
            { nom: BASS_PRESETS[16][0], mot: 'Sec et robotique.', sons: BASS_PRESETS[16][1] },
            { nom: BASS_PRESETS[17][0], mot: 'La douce.', sons: BASS_PRESETS[17][1] },
            { nom: BASS_PRESETS[18][0], mot: 'Élastique et bavard.', sons: BASS_PRESETS[18][1] },
            { nom: BASS_PRESETS[19][0], mot: 'Gros et chaud.', sons: BASS_PRESETS[19][1] },
            { nom: BASS_PRESETS[20][0], mot: 'Un sinus, façonné.', sons: BASS_PRESETS[20][1] },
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
            { nom: 'Roland TB-303', pareil: 'Un filtre qui couine, des accents, des glissades.', ici: 'La face 303BT : seize pas et un clavier d’une octave.' },
            { nom: 'Moog Minimoog', pareil: 'Trois oscillateurs dans un filtre en échelle.', ici: 'GOOMINIM suit cette idée, avec un Feedback en plus.' },
            { nom: 'Moog Taurus', pareil: 'Une basse jouée au pied, énorme.', ici: 'SURUAT : ses pédales et ses deux faders.' },
            { nom: 'Moog Voyager', pareil: 'Deux filtres côte à côte, un carré à jouer.', ici: 'REGAYOV : la surface X Y et ses trois ondes.' },
            { nom: 'Roland Juno-106', pareil: 'Des faders, un chorus.', ici: '601ONUJ : tout en faders, avec l’arpège.' },
            { nom: 'Roland TR-808', pareil: 'Un kick très long, devenu une basse.', ici: 'Trap 808 : Punch, Decay et le Slide.' },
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
            ['Je n’entends presque pas le sub.', 'Des écouteurs ou un petit haut-parleur descendent peu. Regarde l’écran, ou monte Harm.'],
            ['Roll ne fait rien.', 'Il faut tenir une note. Un clip d’une seule note longue suffit.'],
            ['La suite de sons ne bouge pas.', 'Elle ne varie que pendant que la Session joue, et Varier doit être autre chose que Off.'],
            ['Mon accord ne sort pas.', 'Bass joue une note à la fois. Tiens-en plusieurs et allume Arp sur les faces qui l’ont.'],
            ['La basse mange mon kick.', 'Monte Duck, ou fais écouter ta piste de kick à la case Kick.'],
            ['Où est tel réglage ?', 'Passe en Tout, dans la barre : tous les réglages y sont.'],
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
            { nom: 'Style et barre', ids: BASS_REGLAGES.style },
            { nom: 'Le grave', ids: BASS_REGLAGES.grave },
            { nom: 'La machine', ids: BASS_REGLAGES.machine },
            { nom: 'Le filtre', ids: BASS_REGLAGES.filtre },
            { nom: 'L’ampli et le jeu', ids: BASS_REGLAGES.ampli },
            { nom: 'La ligne et Roll', ids: BASS_REGLAGES.ligne },
            { nom: 'Les effets', ids: BASS_REGLAGES.effets },
            { nom: 'La suite de sons', ids: BASS_REGLAGES.suite },
          ],
        },
      ],
    },
    {
      id: 'histoire',
      court: 'Histoire',
      titre: 'Son histoire',
      slogan: 'D’une case à vingt et une faces.',
      blocs: [
        {
          type: 'texte',
          p: [
            'Au départ : un plugin juste pour des basses. Sub, infra, la basse qui roule, la psy, le dubstep.',
            'Puis une demande : des réglages à part pour chaque style, placés autrement. La face entière est restée dans la vue Tout.',
          ],
        },
        {
          type: 'versions',
          items: [
            [
              '31 décembre 2026',
              '1.2.1423',
              'Le clavier de la face 601ONUJ s’en va, les faders grandissent.',
            ],
            [
              '30 décembre 2026',
              '1.2.1410',
              'Plus large, une aile par style, deux menus Style et Son, 343 sons.',
            ],
            [
              '30 décembre 2026',
              '1.2.1374',
              'Un style Sub. La grille de styles devient une liste.',
            ],
            [
              '28 décembre 2026',
              '1.2.1239',
              'La suite de sons.',
            ],
            [
              '27 décembre 2026',
              '1.1.1117',
              'Vingt faces, une par style. 303BT remplace Acid.',
            ],
            [
              '27 décembre 2026',
              '1.1.1046',
              'La machine GOOMINIM, réglée sur des mesures.',
            ],
            [
              '25 décembre 2026',
              '1.1.496',
              'Bass arrive : quatorze styles, un sub à part.',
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
            'Ce que je voulais, c’est gérer les subs de la manière la plus parfaite possible.',
            'Puis j’ai entendu les styles : on entend bien la différence ! Alors j’ai demandé des réglages spéciaux pour chacun.',
            'Choisis ton style et tiens une note. Le reste, c’est du plaisir.',
          ],
          signature: 'Mika, Maudite Machine',
        },
      ],
    },
  ],
};
