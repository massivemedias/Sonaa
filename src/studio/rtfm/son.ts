/* LE SON DU RTFM : un seul a la fois, dans toute la page (ADR-155).
 *
 * DEUX SORTES. Un ton tourne en boucle, et passer d'un ton a l'autre dans la
 * meme bande garde l'endroit de la boucle : on compare deux sons au meme moment
 * de la phrase, comme on tourne un potard. Un preset joue une fois, puis le
 * suivant part tout seul.
 *
 * Le contexte audio nait dans le geste du visiteur (Safari le demande). */

import { useSyncExternalStore } from 'react';
import { annoncerLecture, quandLAutreDemarre } from '../../lib/lecture-set.ts';

//ms comment : Length of one bar at 124 beats per minute, in seconds
const MESURE = 240 / 124;
//ms comment : Silence a decoder may leave at the start of an mp3, in seconds
const TETE_MP3 = 1105 / 44100;

//ms comment : What is playing
export interface EtatDuSon {
  //ms comment : Name of the sound, null for silence
  readonly id: string | null;
  //ms comment : True while its file is on its way
  readonly charge: boolean;
  //ms comment : Name of the sound that did not come
  readonly panne: string | null;
}

//ms comment : Nothing is playing
const SILENCE: EtatDuSon = { id: null, charge: false, panne: null };
//ms comment : Current state
let etat: EtatDuSon = SILENCE;
//ms comment : Who wants to know
const abonnes = new Set<() => void>();
//ms comment : Tells the page what is playing
const publier = (e: EtatDuSon): void => {
  etat = e;
  for (const f of abonnes) f();
};

//ms comment : The sound engine of the browser, made at the first click
let ac: AudioContext | null = null;
//ms comment : Everything goes through it, so the page can draw the sound
let analyse: AnalyserNode | null = null;
//ms comment : The sound that plays
let source: AudioBufferSourceNode | null = null;
//ms comment : Its volume, for a soft cut
let volume: GainNode | null = null;
//ms comment : When it started, in the time of the engine
let depart = 0;
//ms comment : Length of what plays
let duree = 0;
//ms comment : The family of tones that plays, to keep the place in the loop
let groupe: string | null = null;
//ms comment : Number of the last request: an older one that arrives late is ignored
let demande = 0;
//ms comment : How to stop what is not a file: the small Arp or a film
let occupant: (() => void) | null = null;
//ms comment : Files already read
const tampons = new Map<string, Promise<AudioBuffer>>();

/** Le moteur, reveille dans le geste. */
//ms comment : Wakes the engine, during the click
export function moteur(): { readonly ac: AudioContext; readonly sortie: AnalyserNode } {
  if (!ac || !analyse) {
    ac = new AudioContext({ latencyHint: 'interactive' });
    analyse = ac.createAnalyser();
    analyse.fftSize = 2048;
    analyse.smoothingTimeConstant = 0.72;
    analyse.connect(ac.destination);
  }
  if (ac.state !== 'running') void ac.resume();
  return { ac, sortie: analyse };
}

//ms comment : Reads a file once
const lire = (contexte: AudioContext, url: string): Promise<AudioBuffer> => {
  const deja = tampons.get(url);
  if (deja) return deja;
  const p = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`${r.status}`);
      return r.arrayBuffer();
    })
    .then((b) => contexte.decodeAudioData(b));
  tampons.set(url, p);
  p.catch(() => tampons.delete(url));
  return p;
};

//ms comment : Cuts the current file without a click
const couper = (): void => {
  if (!ac || !source || !volume) return;
  source.onended = null;
  volume.gain.setTargetAtTime(0, ac.currentTime, 0.008);
  source.stop(ac.currentTime + 0.06);
  source = null;
  volume = null;
};

//ms comment : Silence
export function arreter(): void {
  demande += 1;
  couper();
  groupe = null;
  const f = occupant;
  occupant = null;
  f?.();
  publier(SILENCE);
}

/** Quelqu'un d'autre prend la parole : le petit Arp, un film. `fin` le fait
    taire quand un autre son part. */
//ms comment : Something else takes the floor
export function prendreLaMain(id: string, fin: () => void): void {
  arreter();
  annoncerLecture('rtfm');
  occupant = fin;
  publier({ id, charge: false, panne: null });
}
//ms comment : It gives it back
export function rendreLaMain(id: string): void {
  if (etat.id !== id) return;
  occupant = null;
  publier(SILENCE);
}

//ms comment : Plays a file, from the start or from a place in the loop
async function lancer(id: string, url: string, boucle: string | null, ensuite?: () => void): Promise<void> {
  const { ac: contexte, sortie } = moteur();
  const place = boucle !== null && boucle === groupe && source ? contexte.currentTime - depart : 0;
  const f = occupant;
  occupant = null;
  f?.();
  annoncerLecture('rtfm');
  demande += 1;
  const moi = demande;
  if (boucle === null) couper();
  publier({ id, charge: true, panne: null });
  let tampon: AudioBuffer;
  try {
    tampon = await lire(contexte, url);
  } catch {
    if (moi === demande) {
      couper();
      groupe = null;
      publier({ id: null, charge: false, panne: id });
    }
    return;
  }
  if (moi !== demande) return;
  /* la place dans la boucle a bouge pendant le chargement */
  const ecoule = place > 0 && source ? contexte.currentTime - depart : 0;
  couper();
  const s = contexte.createBufferSource();
  const v = contexte.createGain();
  s.buffer = tampon;
  s.connect(v).connect(sortie);
  v.gain.value = 0;
  v.gain.setTargetAtTime(1, contexte.currentTime, 0.004);
  if (boucle !== null) {
    const mesures = Math.max(1, Math.round(tampon.duration / MESURE));
    const net = Math.min(tampon.duration, mesures * MESURE);
    const tete = tampon.duration - net > 0.012 ? TETE_MP3 : 0;
    s.loop = true;
    s.loopStart = tete;
    s.loopEnd = Math.min(tampon.duration, tete + net);
    duree = net;
    const dans = ecoule % net;
    s.start(0, tete + dans);
    depart = contexte.currentTime - dans;
  } else {
    duree = tampon.duration;
    s.onended = () => {
      if (source !== s) return;
      source = null;
      volume = null;
      if (ensuite) ensuite();
      else publier(SILENCE);
    };
    s.start(0);
    depart = contexte.currentTime;
  }
  source = s;
  volume = v;
  groupe = boucle;
  publier({ id, charge: false, panne: null });
}

/** Un ton, en boucle. Le meme une deuxieme fois : silence. */
//ms comment : Plays or stops a tone
export function basculerTon(id: string, url: string, famille: string): void {
  if (etat.id === id) arreter();
  else void lancer(id, url, famille);
}

/** Un preset, puis ceux qui le suivent. */
//ms comment : Plays or stops a preset, the next ones follow
export function basculerPreset(file: readonly { readonly id: string; readonly url: string }[], rang: number): void {
  const x = file[rang];
  if (!x) {
    arreter();
    return;
  }
  if (etat.id === x.id) arreter();
  else void lancer(x.id, x.url, null, rang + 1 < file.length ? () => basculerPreset(file, rang + 1) : undefined);
}

/** Ou en est la lecture, de 0 a 1. */
//ms comment : How far the sound is, from 0 to 1
export const avancee = (): number => (ac && source && duree > 0 ? ((ac.currentTime - depart) % duree) / duree : 0);
//ms comment : The sound to draw, null before the first click
export const analyseur = (): AnalyserNode | null => analyse;

//ms comment : Follows the state
const suivre = (f: () => void): (() => void) => {
  abonnes.add(f);
  return () => abonnes.delete(f);
};
//ms comment : What is playing, for a component
export const useSon = (): EtatDuSon => useSyncExternalStore(suivre, () => etat, () => SILENCE);

/* Un set, une mixtape ou une video du site part : le guide se tait. */
if (typeof window !== 'undefined') quandLAutreDemarre('rtfm', arreter);
