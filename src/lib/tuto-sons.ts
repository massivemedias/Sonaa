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

export type Bilingue = { readonly fr: string; readonly en: string };

export interface Reglage {
  readonly nom: Bilingue;
  readonly valeur: number | Bilingue;
  readonly unite?: string;
}

/** Le pas de depart, la duree en pas, la note MIDI, la velocite. */
export type Note = readonly [number, number, number, number];

/** Des coups : un caractere par pas, « - » ou une force de 1 a 9. La grille se
    repete jusqu'au bout de la boucle. */
export interface Piste {
  readonly voix: string;
  readonly nom: Bilingue;
  readonly grille: string;
}

export type Motif = readonly Note[] | readonly Piste[];

export interface EtapeDeSon {
  readonly motif: string;
  readonly titre: Bilingue;
  readonly geste: Bilingue;
  readonly ecoute: Bilingue;
  readonly reglages: readonly Reglage[];
}

export interface SonDeTuto {
  readonly id: string;
  readonly machine: string;
  readonly nom: Bilingue;
  readonly intro: Bilingue;
  readonly motifs: Readonly<Record<string, Motif>>;
  readonly etapes: readonly EtapeDeSon[];
  readonly verifier: readonly Bilingue[];
  /** Plus ou moins fort que d'habitude dans ce style, en dB. Pour tutos.py. */
  readonly niveau?: number;
}

export interface TutoDeStyle {
  readonly bpm: number;
  /** La longueur de la boucle, en doubles croches. */
  readonly pas: number;
  readonly intro: Bilingue;
  readonly ensemble: Bilingue;
  /** Dans l'ordre ou on les construit : chacun joue avec ceux d'avant. */
  readonly sons: readonly SonDeTuto[];
  readonly sources: readonly string[];
}

/** Les courbes mesurees sur les fichiers, en dB sous la plus forte bande. */
export interface MesuresDuSon {
  /** Les sons d'avant, finis et ensemble. Rien pour le premier. */
  readonly reste: readonly number[] | null;
  readonly etapes: readonly (readonly number[])[];
  /** Ce qu'il faut de gain pour l'ecouter seul au meme niveau que les autres. */
  readonly seul: number;
}

export interface MesuresDuStyle {
  readonly hz: readonly number[];
  readonly sons: Readonly<Record<string, MesuresDuSon>>;
}

/* UN FICHIER PAR STYLE, charge a l'ouverture seulement. Le bouton existe des
   que le fichier existe : aucune liste a tenir a la main. */
const TUTOS = import.meta.glob<{ default: unknown }>('../data/tutos/*.json');
const MESURES = import.meta.glob<{ default: unknown }>('../data/tutos-mesures/*.json');

export const STYLES_AVEC_TUTO: ReadonlySet<string> = new Set(Object.keys(TUTOS).map((c) => c.replace(/^.*\/|\.json$/g, '')));

/* Une ponctuation double ne passe pas seule a la ligne. */
export const dit = (x: Bilingue): string => (langue === 'fr' ? x.fr.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : x.en);

export async function tutoDuStyle(genreId: string): Promise<{ tuto: TutoDeStyle; mesures: MesuresDuStyle } | null> {
  const tuto = TUTOS[`../data/tutos/${genreId}.json`];
  const mesures = MESURES[`../data/tutos-mesures/${genreId}.json`];
  if (!tuto || !mesures) return null;
  const [a, b] = await Promise.all([tuto(), mesures()]);
  return { tuto: a.default as TutoDeStyle, mesures: b.default as MesuresDuStyle };
}

const NOMS: Readonly<Record<'fr' | 'en', readonly string[]>> = {
  fr: ['do', 'do♯', 'ré', 'mi♭', 'mi', 'fa', 'fa♯', 'sol', 'la♭', 'la', 'si♭', 'si'],
  en: ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'],
};

export const nomDeNote = (midi: number, l: 'fr' | 'en' = langue): string => NOMS[l][midi % 12] ?? '';
export const hertz = (midi: number): number => Math.round(440 * Math.pow(2, (midi - 69) / 12));

/** « 1 200 Hz », « 70 », « dent de scie ». */
export function valeurEcrite(r: Reglage): string {
  if (typeof r.valeur !== 'number') return dit(r.valeur);
  const n = r.valeur.toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA');
  if (!r.unite) return n;
  return r.unite === '%' && langue === 'en' ? `${n}%` : `${n}\u00a0${r.unite}`;
}

/* ═══ CE QUI SE DESSINE ═══ Une rangee par voix de batterie ou par hauteur
   jouee, de la plus aigue a la plus grave. */
export interface Frappe {
  readonly debut: number;
  readonly duree: number;
  /** De 0 a 1. */
  readonly force: number;
}
export interface Rangee {
  readonly cle: string;
  readonly nom: string;
  readonly hz?: number;
  readonly frappes: readonly Frappe[];
}

const enPistes = (m: Motif): m is readonly Piste[] => !Array.isArray(m[0]);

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
export const motifFinal = (s: SonDeTuto): Motif => s.motifs[s.etapes[s.etapes.length - 1]?.motif ?? ''] ?? [];

/* ═══ CE QUI S'ENTEND ═══ */

export const ENSEMBLE = 'ensemble';

export interface Vue {
  /** Le son choisi, ou l'ensemble. */
  readonly son: string;
  /** L'etape choisie dans chaque son, depuis zero. */
  readonly etapes: Readonly<Record<string, number>>;
  readonly avecLeReste: boolean;
  /** Les sons coupes dans l'ensemble. */
  readonly muets: readonly string[];
}

/** Les boucles ouvertes et leur gain. La cle est le nom du fichier. */
export type Melange = ReadonlyMap<string, number>;

const fichierFini = (s: SonDeTuto): string => `${s.id}-${s.etapes.length}`;

export function melangeDe(tuto: TutoDeStyle, mesures: MesuresDuStyle, v: Vue): Melange {
  if (v.son === ENSEMBLE) return new Map(tuto.sons.filter((s) => !v.muets.includes(s.id)).map((s) => [fichierFini(s), 1]));
  const rang = tuto.sons.findIndex((s) => s.id === v.son);
  const cle = `${v.son}-${(v.etapes[v.son] ?? 0) + 1}`;
  if (rang < 1 || !v.avecLeReste) return new Map([[cle, mesures.sons[v.son]?.seul ?? 1]]);
  return new Map([...tuto.sons.slice(0, rang).map((s) => [fichierFini(s), 1] as const), [cle, 1]]);
}

/** Ce qu'on risque de vouloir entendre ensuite, a charger d'avance. */
export function fichiersDe(tuto: TutoDeStyle, son: string): readonly string[] {
  const s = tuto.sons.find((x) => x.id === son);
  return s ? s.etapes.map((_, i) => `${s.id}-${i + 1}`) : tuto.sons.map(fichierFini);
}

export interface Melangeur {
  /** Ouvre ces boucles et ferme les autres, quand toutes sont chargees. */
  readonly regler: (melange: Melange) => Promise<void>;
  readonly prechauffer: (cles: readonly string[]) => void;
  /** Le temps ecoule dans la boucle, en secondes. */
  readonly position: () => number;
  readonly fermer: () => void;
}

const FONDU = 0.03;
/* L'encodeur MP3 pose un silence en tete, dont la longueur varie. Chaque
   fichier porte donc un quart de seconde de sa propre boucle avant et apres,
   et on repete une fenetre au milieu. La meme valeur que dans tutos.py. */
const BORD_DE_BOUCLE = 0.25;

/** A appeler DANS le geste : le contexte audio s'ouvre avant la premiere
    attente, sinon Safari le garde muet. */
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
