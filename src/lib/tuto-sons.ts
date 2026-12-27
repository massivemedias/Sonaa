/* LES TUTOS DE SONS : comment se fabriquent les sons d'un style, a l'oreille.
 *
 * Mika, le 25 decembre 2026 : des tutos dans la partie styles, d'abord pour
 * les basses, puis « pas forcement juste basse, tous les sons en fait ».
 * Voir ADR-132.
 *
 * Un style est une boucle de deux mesures. Chaque son (kick, batterie, basse,
 * sequence, nappe, lead) s'y monte en etapes, et chaque etape a son fichier,
 * fabrique par scripts/sons/tutos.py AVEC LES VALEURS ECRITES DANS LA PAGE
 * (data/tutos/<style>.json) : ce qu'on lit est ce qu'on entend.
 *
 * TOUTES LES BOUCLES TOURNENT ENSEMBLE, quelques-unes sont ouvertes. Passer
 * d'une etape a l'autre est un fondu de trente millisecondes, pas un nouveau
 * depart : l'oreille compare deux sons au meme endroit de la mesure, et c'est
 * la seule facon d'entendre ce qu'un reglage change. */

import { langue } from '../langue/langue.ts';

//ms comment : A text in both languages
export type Bilingue = { readonly fr: string; readonly en: string };

//ms comment : A setting to make on a synth
export interface Reglage {
  //ms comment : Name
  readonly nom: Bilingue;
  //ms comment : Value
  readonly valeur: number | Bilingue;
  //ms comment : Unit of the value
  readonly unite?: string;
}

/** Le pas de depart, la duree en pas, la note MIDI, la velocite. */
//ms comment : A note: start, length, pitch and strength
export type Note = readonly [number, number, number, number];

/** Des coups : un caractere par pas, « - » ou une force de 1 a 9. La grille se
    repete jusqu'au bout de la boucle. */
//ms comment : One drum line
export interface Piste {
  //ms comment : Which voice plays
  readonly voix: string;
  //ms comment : Name
  readonly nom: Bilingue;
  //ms comment : One sign for each step
  readonly grille: string;
}

//ms comment : Notes or drum lines
export type Motif = readonly Note[] | readonly Piste[];

//ms comment : One step to build a sound
export interface EtapeDeSon {
  //ms comment : Pattern played
  readonly motif: string;
  //ms comment : Title
  readonly titre: Bilingue;
  //ms comment : What to do
  readonly geste: Bilingue;
  //ms comment : What to listen to
  readonly ecoute: Bilingue;
  //ms comment : Settings to make
  readonly reglages: readonly Reglage[];
}

//ms comment : A sound to build
export interface SonDeTuto {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Machine, or its name
  readonly machine: string;
  //ms comment : Name
  readonly nom: Bilingue;
  //ms comment : First text
  readonly intro: Bilingue;
  //ms comment : Patterns
  readonly motifs: Readonly<Record<string, Motif>>;
  //ms comment : Steps
  readonly etapes: readonly EtapeDeSon[];
  //ms comment : How to know that it is right
  readonly verifier: readonly Bilingue[];
  /** Plus ou moins fort que d'habitude dans ce style, en dB. Pour tutos.py. */
  //ms comment : Louder or softer than usual, in dB
  readonly niveau?: number;
}

//ms comment : The tutorial of a style
export interface TutoDeStyle {
  //ms comment : Tempo in beats per minute
  readonly bpm: number;
  /** La longueur de la boucle, en doubles croches. */
  //ms comment : Length of the loop, in steps
  readonly pas: number;
  //ms comment : First text
  readonly intro: Bilingue;
  //ms comment : About all the sounds together
  readonly ensemble: Bilingue;
  /** Dans l'ordre ou on les construit : chacun joue avec ceux d'avant. */
  //ms comment : The sounds, in the order they are built
  readonly sons: readonly SonDeTuto[];
  //ms comment : Sources used
  readonly sources: readonly string[];
}

/** Les courbes mesurees sur les fichiers, en dB sous la plus forte bande. */
//ms comment : What was measured on a sound
export interface MesuresDuSon {
  /** Les sons d'avant, finis et ensemble. Rien pour le premier. */
  //ms comment : The sounds before it, null for the first one
  readonly reste: readonly number[] | null;
  //ms comment : Steps
  readonly etapes: readonly (readonly number[])[];
  /** Ce qu'il faut de gain pour l'ecouter seul au meme niveau que les autres. */
  //ms comment : Gain needed to hear it alone
  readonly seul: number;
}

//ms comment : What was measured for a style
export interface MesuresDuStyle {
  //ms comment : Frequencies of the curves
  readonly hz: readonly number[];
  //ms comment : Measures of each sound
  readonly sons: Readonly<Record<string, MesuresDuSon>>;
}

/* UN FICHIER PAR STYLE, charge a l'ouverture seulement. Le bouton existe des
   que le fichier existe : aucune liste a tenir a la main. */
//ms comment : The tutorial files
const TUTOS = import.meta.glob<{ default: unknown }>('../data/tutos/*.json');
//ms comment : The measure files
const MESURES = import.meta.glob<{ default: unknown }>('../data/tutos-mesures/*.json');

//ms comment : Styles that have a tutorial
export const STYLES_AVEC_TUTO: ReadonlySet<string> = new Set(Object.keys(TUTOS).map((c) => c.replace(/^.*\/|\.json$/g, '')));

/* Une ponctuation double ne passe pas seule a la ligne. */
//ms comment : Text in the language of the site
export const dit = (x: Bilingue): string => (langue === 'fr' ? x.fr.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : x.en);

//ms comment : Loads the tutorial of a style, or null
export async function tutoDuStyle(genreId: string): Promise<{ tuto: TutoDeStyle; mesures: MesuresDuStyle } | null> {
  const tuto = TUTOS[`../data/tutos/${genreId}.json`];
  const mesures = MESURES[`../data/tutos-mesures/${genreId}.json`];
  if (!tuto || !mesures) return null;
  const [a, b] = await Promise.all([tuto(), mesures()]);
  return { tuto: a.default as TutoDeStyle, mesures: b.default as MesuresDuStyle };
}

//ms comment : Names of the twelve notes
const NOMS: Readonly<Record<'fr' | 'en', readonly string[]>> = {
  fr: ['do', 'do♯', 'ré', 'mi♭', 'mi', 'fa', 'fa♯', 'sol', 'la♭', 'la', 'si♭', 'si'],
  en: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
};

//ms comment : Name of a note
export const nomDeNote = (midi: number, l: 'fr' | 'en' = langue): string => NOMS[l][midi % 12] ?? '';
//ms comment : Frequency of a note
export const hertz = (midi: number): number => Math.round(440 * Math.pow(2, (midi - 69) / 12));

/** « 1 200 Hz », « 70 », « dent de scie ». */
//ms comment : Writes the value of a setting
export function valeurEcrite(r: Reglage): string {
  if (typeof r.valeur !== 'number') return dit(r.valeur);
  const n = r.valeur.toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA');
  if (!r.unite) return n;
  return r.unite === '%' && langue === 'en' ? `${n}%` : `${n}\u00a0${r.unite}`;
}

/* ═══ CE QUI SE DESSINE ═══ Une rangee par voix de batterie ou par hauteur
   jouee, de la plus aigue a la plus grave. */
//ms comment : One hit in the drawing
export interface Frappe {
  //ms comment : Start
  readonly debut: number;
  //ms comment : Duration
  readonly duree: number;
  /** De 0 a 1. */
  //ms comment : Strength, from 0 to 1
  readonly force: number;
}
//ms comment : One row of the drawing
export interface Rangee {
  //ms comment : Key used to compare or find it
  readonly cle: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Frequency of the row
  readonly hz?: number;
  //ms comment : Its hits
  readonly frappes: readonly Frappe[];
}

//ms comment : Whether a pattern is made of drum lines
const enPistes = (m: Motif): m is readonly Piste[] => !Array.isArray(m[0]);

//ms comment : Turns a pattern into rows to draw
export function rangees(motif: Motif, pas: number, l: 'fr' | 'en' = langue): readonly Rangee[] {
  if (enPistes(motif))
    return motif.map((p) => ({
      cle: p.voix,
      nom: p.nom[l],
      frappes: Array.from({ length: pas }, (_, i) => ({ debut: i, duree: 0.8, force: (Number(p.grille[i % p.grille.length]) * 14) / 127 })).filter((f) => f.force > 0),
    }));
  return [...new Set(motif.map((n) => n[2]))]
    .sort((a, b) => b - a)
    .map((midi) => ({
      cle: String(midi),
      nom: nomDeNote(midi, l),
      hz: hertz(midi),
      frappes: motif.filter((n) => n[2] === midi).map(([debut, duree, , velocite]) => ({ debut, duree, force: velocite / 127 })),
    }));
}

/** Le motif que joue un son une fois fini. */
//ms comment : Pattern of a sound once it is finished
export const motifFinal = (s: SonDeTuto): Motif => s.motifs[s.etapes[s.etapes.length - 1]?.motif ?? ''] ?? [];

/* ═══ CE QUI S'ENTEND ═══ */

//ms comment : Name used for all the sounds together
export const ENSEMBLE = 'ensemble';

//ms comment : What is chosen on the page
export interface Vue {
  /** Le son choisi, ou l'ensemble. */
  //ms comment : Sound chosen, or all of them
  readonly son: string;
  /** L'etape choisie dans chaque son, depuis zero. */
  //ms comment : Steps
  readonly etapes: Readonly<Record<string, number>>;
  //ms comment : True to hear the other sounds too
  readonly avecLeReste: boolean;
  /** Les sons coupes dans l'ensemble. */
  //ms comment : Sounds that are muted
  readonly muets: readonly string[];
}

/** Les boucles ouvertes et leur gain. La cle est le nom du fichier. */
//ms comment : Loops that play and their gain
export type Melange = ReadonlyMap<string, number>;

//ms comment : File of a sound once it is finished
const fichierFini = (s: SonDeTuto): string => `${s.id}-${s.etapes.length}`;

//ms comment : Loops to play for what is chosen
export function melangeDe(tuto: TutoDeStyle, mesures: MesuresDuStyle, v: Vue): Melange {
  if (v.son === ENSEMBLE) return new Map(tuto.sons.filter((s) => !v.muets.includes(s.id)).map((s) => [fichierFini(s), 1]));
  const rang = tuto.sons.findIndex((s) => s.id === v.son);
  const cle = `${v.son}-${(v.etapes[v.son] ?? 0) + 1}`;
  if (rang < 1 || !v.avecLeReste) return new Map([[cle, mesures.sons[v.son]?.seul ?? 1]]);
  return new Map([...tuto.sons.slice(0, rang).map((s) => [fichierFini(s), 1] as const), [cle, 1]]);
}

/** Ce qu'on risque de vouloir entendre ensuite, a charger d'avance. */
//ms comment : Files that may be needed next
export function fichiersDe(tuto: TutoDeStyle, son: string): readonly string[] {
  const s = tuto.sons.find((x) => x.id === son);
  return s ? s.etapes.map((_, i) => `${s.id}-${i + 1}`) : tuto.sons.map(fichierFini);
}

//ms comment : The player of the loops
export interface Melangeur {
  /** Ouvre ces boucles et ferme les autres, quand toutes sont chargees. */
  //ms comment : Plays these loops and stops the others
  readonly regler: (melange: Melange) => Promise<void>;
  //ms comment : Loads some loops ahead
  readonly prechauffer: (cles: readonly string[]) => void;
  /** Le temps ecoule dans la boucle, en secondes. */
  //ms comment : Second reached in the loop
  readonly position: () => number;
  //ms comment : Stops everything
  readonly fermer: () => void;
}

//ms comment : Length of a fade, in seconds
const FONDU = 0.03;
/* L'encodeur MP3 pose un silence en tete, dont la longueur varie. Chaque
   fichier porte donc un quart de seconde de sa propre boucle avant et apres,
   et on repete une fenetre au milieu. La meme valeur que dans tutos.py. */
//ms comment : Extra sound at both ends of each file, in seconds
const BORD_DE_BOUCLE = 0.25;

/** A appeler DANS le geste : le contexte audio s'ouvre avant la premiere
    attente, sinon Safari le garde muet. */
//ms comment : Opens the player; to call inside the click
export function ouvrirMelangeur(genreId: string, duree: number): Melangeur {
  const ac = new AudioContext();
  void ac.resume();
  const sortie = ac.createGain();
  sortie.gain.value = 0.9;
  sortie.connect(ac.destination);

  const sons = new Map<string, Promise<AudioBuffer>>();
  const portes = new Map<string, GainNode>();
  let depart = 0;
  let dernier = 0;
  let ferme = false;

  /* Une lecture ratee s'oublie, pour se retenter au prochain choix. */
  //ms comment : Loads a loop
  const charger = (cle: string): Promise<AudioBuffer> => {
    const deja = sons.get(cle);
    if (deja) return deja;
    const p = fetch(`${import.meta.env.BASE_URL}sons/tutos/${genreId}/${cle}.mp3`).then(async (r) => {
      if (!r.ok) throw new Error(`${cle} : ${r.status}`);
      return ac.decodeAudioData(await r.arrayBuffer());
    });
    sons.set(cle, p);
    p.catch(() => sons.delete(cle));
    return p;
  };

  return {
    /* UN CHOIX EN RETARD LAISSE JOUER LE PRECEDENT, puis prend sa place d'un
       coup : jamais la moitie d'un melange. Seul le dernier choix compte. */
    regler: async (melange) => {
      const numero = (dernier += 1);
      const lus = await Promise.all([...melange.keys()].map(async (cle) => [cle, await charger(cle)] as const));
      if (ferme || numero !== dernier) return;
      const maintenant = ac.currentTime;
      const quand = maintenant + 0.05;
      const premier = depart === 0;
      if (premier) depart = quand;
      for (const [cle, tampon] of lus) {
        if (portes.has(cle)) continue;
        const s = ac.createBufferSource();
        s.buffer = tampon;
        s.loop = true;
        s.loopStart = BORD_DE_BOUCLE;
        s.loopEnd = BORD_DE_BOUCLE + duree;
        const g = ac.createGain();
        g.gain.value = premier ? (melange.get(cle) ?? 0) : 0;
        s.connect(g).connect(sortie);
        s.start(quand, BORD_DE_BOUCLE + ((quand - depart) % duree));
        portes.set(cle, g);
      }
      if (premier) return;
      for (const [cle, { gain }] of portes) {
        const ici = gain.value;
        gain.cancelScheduledValues(maintenant);
        gain.setValueAtTime(ici, maintenant);
        gain.setValueAtTime(ici, quand);
        gain.linearRampToValueAtTime(melange.get(cle) ?? 0, quand + FONDU);
      }
    },
    prechauffer: (cles) => {
      for (const cle of cles) void charger(cle).catch(() => undefined);
    },
    position: () => (depart ? Math.max(0, ac.currentTime - depart) % duree : 0),
    fermer: () => {
      if (ferme) return;
      ferme = true;
      void ac.close();
    },
  };
}
