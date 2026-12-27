/* LA CONSTRUCTION D'UNE ECOUTE : LE DROP D'ABORD, PUIS LA MONTEE, UN TEMPS DE
   SILENCE, ET LE DROP QUI REVIENT.

   Un motif joue en boucle des la premiere seconde ne raconte rien : on a tout
   entendu au bout d'une mesure. La forme d'un morceau de club tient en
   quinze secondes : la batterie se tait pendant une montee de caisse et de
   bruit blanc, un temps de silence, et tout revient d'un coup.

   LE DROP D'ABORD. La premiere version faisait entrer les pistes une a une ;
   Mika, le 30 octobre 2026 : « des que je clique sur play j'entends juste le
   kick, je veux quelque chose de complet ». On ouvre donc sur le motif
   entier, et la tension vient apres.

   UN CYCLE est la longueur du motif : une mesure en 16 ou 12 pas, deux en 32.
   Le plan est une suite de cycles ; chacun dit quelles pistes jouent et dans
   quelle section on est. La page et la video lisent le meme plan. */

import type { Motif } from '../../lib/rythmes.ts';

//ms comment : Rise, or the moment when everything plays
export type Section = 'montee' | 'drop';

//ms comment : One turn of the pattern in the track
export interface Cycle {
  //ms comment : Which part it belongs to
  readonly section: Section;
  /** Les pistes qui jouent pendant ce cycle, dans l'ordre du motif. */
  //ms comment : Lines that play during this turn
  readonly actives: readonly boolean[];
}

/** La duree d'un pas, en secondes : un double-croche en 16 et 32 pas, un
    croche de mesure ternaire en 12. */
//ms comment : Length of a step, in seconds
export function dureeDuPas(motif: Motif): number {
  const noire = 60 / motif.bpm;
  return motif.pas === 12 ? noire / 3 : noire / 4;
}

/** Le nombre de pas d'un temps : quatre doubles croches, ou trois croches. */
//ms comment : Number of steps in a beat
export const pasParTemps = (motif: Motif): number => (motif.pas === 12 ? 3 : 4);

/* Au-dela de 3,5 s par cycle (tempo lent, ou motif de deux mesures), chaque
   drop ne dure qu'un cycle : sinon l'ecoute passerait vingt secondes, et
   une story n'en a pas tant. */
//ms comment : Above this length, each part lasts a single turn, in seconds
const CYCLE_LONG = 3.5;

//ms comment : The turns of the track, in order
export function plan(motif: Motif): Cycle[] {
  const tout = motif.pistes.map(() => true);
  /* La montee garde tout sauf le kick : c'est son absence qui fait attendre
     le drop. */
  const montee: Cycle = { section: 'montee', actives: motif.pistes.map((p, i) => i > 0 || p.voix !== 'kick') };
  const drop: Cycle = { section: 'drop', actives: tout };
  const long = motif.pas * dureeDuPas(motif) > CYCLE_LONG;
  return long ? [drop, montee, drop] : [drop, drop, montee, drop, drop];
}

//ms comment : The current state
export interface Etat {
  //ms comment : Number of the turn
  readonly cycle: number;
  //ms comment : Which part it belongs to
  readonly section: Section;
  /** L'etape affichee sous la grille : 0 le premier drop, 1 la montee, 2 le
      silence, 3 le drop qui revient (et tourne ensuite). */
  //ms comment : Stage shown under the grid
  readonly etape: 0 | 1 | 2 | 3;
  //ms comment : Lines that play
  readonly actives: readonly boolean[];
  /** Le pas dans le cycle, 0 a pas - 1. */
  //ms comment : Step in the turn
  readonly pas: number;
  /** Le dernier temps de la montee : rien ne joue. */
  //ms comment : True at the end of the rise, when nothing plays
  readonly silence: boolean;
  /** De 0 a 1 sur la montee, pour le bruit blanc et la lumiere. */
  //ms comment : How far the rise is, from 0 to 1
  readonly tension: number;
  /** Le premier temps du drop qui suit la montee, pour l'impact. */
  //ms comment : True on the first beat after the rise
  readonly impact: boolean;
}

/** Ou en est l'ecoute au pas global `p`. Apres le dernier cycle, le drop
    tourne en boucle. */
//ms comment : Where the track is at a given step
export function etatAu(motif: Motif, cycles: readonly Cycle[], p: number): Etat {
  const n = motif.pas;
  const c = Math.floor(p / n);
  const pas = Math.floor(p) % n;
  const indice = Math.min(c, cycles.length - 1);
  const cycle = cycles[indice] ?? { section: 'drop' as const, actives: motif.pistes.map(() => true) };
  const indiceMontee = cycles.findIndex((x) => x.section === 'montee');
  const montee = cycle.section === 'montee';
  const silence = montee && pas >= n - pasParTemps(motif);
  const etape = montee ? (silence ? 2 : 1) : indice < indiceMontee ? 0 : 3;
  return {
    cycle: indice,
    section: cycle.section,
    etape,
    actives: cycle.actives,
    pas,
    silence,
    tension: montee ? Math.min(1, (p - c * n) / (n - pasParTemps(motif))) : 0,
    impact: c === indiceMontee + 1 && pas === 0,
  };
}
