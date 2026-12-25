/* LES TUTOS DE BASSE : comment se fabrique la basse d'un style, a l'oreille.
 *
 * Mika, le 25 decembre 2026 : « infrabasse, basses qui roulent, sub bass, de
 * style musical en particulier ... on pourrait avoir des tutos sur le site
 * de Sonaa dans la partie style ». Voir ADR-132.
 *
 * Un tuto est une boucle de deux mesures montee en etapes. Chaque etape a son
 * fichier, fabrique par scripts/sons/basses.py AVEC LES VALEURS ECRITES DANS
 * LA PAGE (tutos-basse.json) : ce qu'on lit est ce qu'on entend.
 *
 * TOUTES LES BOUCLES TOURNENT ENSEMBLE, une seule est ouverte. Passer d'une
 * etape a l'autre est un fondu de trente millisecondes, pas un nouveau
 * depart : l'oreille compare deux sons au meme endroit de la mesure, et
 * c'est la seule facon d'entendre ce qu'un reglage change. */

import { langue } from '../langue/langue.ts';

type Bilingue = { readonly fr: string; readonly en: string };

export interface Reglage {
  readonly nom: Bilingue;
  readonly valeur: number | Bilingue;
  readonly unite?: string;
}

/** Le pas de depart, la duree en pas, la note MIDI, la velocite. */
export type Note = readonly [number, number, number, number];

export interface EtapeDeTuto {
  readonly motif: string;
  readonly titre: Bilingue;
  readonly geste: Bilingue;
  readonly ecoute: Bilingue;
  readonly reglages: readonly Reglage[];
}

export interface TutoDeBasse {
  readonly bpm: number;
  /** Les pas du kick sur toute la boucle, « x » ou « - ». */
  readonly kick: string;
  readonly intro: Bilingue;
  readonly motifs: Readonly<Record<string, readonly Note[]>>;
  readonly etapes: readonly EtapeDeTuto[];
  readonly verifier: readonly Bilingue[];
  readonly sources: readonly string[];
}

/** Les courbes mesurees sur les fichiers, en dB sous la plus forte bande. */
export interface Spectres {
  readonly hz: readonly number[];
  readonly kick: readonly number[];
  readonly etapes: readonly (readonly number[])[];
}

/* LA LISTE EST EMBARQUEE, LE RESTE SE CHARGE A L'OUVERTURE : c'est elle qui
   dit si le bouton existe. Un test la tient d'accord avec le fichier. */
export const STYLES_AVEC_TUTO: ReadonlySet<string> = new Set(['darkdisco']);

export const dit = (x: Bilingue): string => x[langue];

export async function tutoDeBasse(genreId: string): Promise<{ tuto: TutoDeBasse; spectres: Spectres } | null> {
  const [tutos, courbes] = await Promise.all([import('../data/tutos-basse.json'), import('../data/spectres-basse.json')]);
  const tuto = (tutos.default as unknown as Record<string, TutoDeBasse>)[genreId];
  const spectres = (courbes.default as unknown as Record<string, Spectres>)[genreId];
  return tuto && spectres ? { tuto, spectres } : null;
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

export interface Boucles {
  readonly choisir: (etape: number) => void;
  readonly batterie: (avec: boolean) => void;
  /** Le temps ecoule dans la boucle, en secondes. */
  readonly position: () => number;
  readonly fermer: () => void;
}

const FONDU = 0.03;

/** Lance la boucle d'un tuto. A appeler DANS le geste : le contexte audio
    s'ouvre avant la premiere attente, sinon Safari le garde muet. */
export async function lancerBoucles(genreId: string, etapes: number, premiere: number, avecBatterie: boolean): Promise<Boucles> {
  const ac = new AudioContext();
  void ac.resume();
  const sortie = ac.createGain();
  sortie.gain.value = 0.9;
  sortie.connect(ac.destination);

  let voulue = premiere;
  let ouverte = premiere;
  let depart = 0;
  let duree = 0;
  let ferme = false;
  const portes = new Map<number | 'batterie', GainNode>();

  const lire = async (nom: string): Promise<AudioBuffer> => {
    const r = await fetch(`${import.meta.env.BASE_URL}sons/tuto-basse-${genreId}-${nom}.wav`);
    if (!r.ok) throw new Error(`${nom} : ${r.status}`);
    return ac.decodeAudioData(await r.arrayBuffer());
  };
  const brancher = (cle: number | 'batterie', son: AudioBuffer, quand: number, gain: number): void => {
    const s = ac.createBufferSource();
    s.buffer = son;
    s.loop = true;
    const g = ac.createGain();
    g.gain.value = gain;
    s.connect(g).connect(sortie);
    s.start(quand, depart ? (quand - depart) % duree : 0);
    portes.set(cle, g);
  };
  const regler = (cle: number | 'batterie', v: number): void => {
    const g = portes.get(cle)?.gain;
    if (!g) return;
    g.cancelScheduledValues(ac.currentTime);
    g.setValueAtTime(g.value, ac.currentTime);
    g.linearRampToValueAtTime(v, ac.currentTime + FONDU);
  };
  const ouvrir = (etape: number): void => {
    if (etape === ouverte || !portes.has(etape)) return;
    regler(ouverte, 0);
    regler(etape, 1);
    ouverte = etape;
  };
  const fermer = (): void => {
    if (ferme) return;
    ferme = true;
    void ac.close();
  };

  /* UNE ETAPE EN RETARD LAISSE JOUER LA PRECEDENTE, puis prend sa place des
     qu'elle est lue. Une lecture ratee se retente au prochain choix. */
  const enRoute = new Set<number>();
  const charger = (etape: number): void => {
    if (portes.has(etape) || enRoute.has(etape)) return;
    enRoute.add(etape);
    void lire(`etape${etape + 1}`)
      .then((b) => {
        if (ferme) return;
        brancher(etape, b, ac.currentTime + 0.05, 0);
        if (voulue === etape) ouvrir(etape);
      })
      .catch(() => undefined)
      .finally(() => enRoute.delete(etape));
  };

  try {
    /* LA BATTERIE ET L'ETAPE DEMANDEE D'ABORD, pour partir vite ; les autres
       rejoignent la boucle en marche, a leur place dans la mesure. */
    const [fond, son] = await Promise.all([lire('batterie'), lire(`etape${premiere + 1}`)]);
    duree = son.duration;
    const quand = ac.currentTime + 0.06;
    brancher('batterie', fond, quand, avecBatterie ? 1 : 0);
    brancher(premiere, son, quand, 1);
    depart = quand;
  } catch (e) {
    fermer();
    throw e;
  }
  for (let i = 0; i < etapes; i += 1) charger(i);

  return {
    choisir: (etape) => {
      voulue = etape;
      charger(etape);
      ouvrir(etape);
    },
    batterie: (avec) => regler('batterie', avec ? 1 : 0),
    position: () => Math.max(0, ac.currentTime - depart) % duree,
    fermer,
  };
}
