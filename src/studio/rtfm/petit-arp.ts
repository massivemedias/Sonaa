/* LE PETIT ARP QUI SE JOUE DANS LA PAGE (ADR-154) : le son.
 *
 * Ce n'est pas le vrai : une onde doublee, un filtre raide, une enveloppe, un
 * LFO et un echo, assez pour sentir ce que fait chaque potard d'Arp. Les vrais
 * sons du plugin sont les fichiers du guide. */

import { moteur } from './son.ts';

//ms comment : Beats per minute, the same as the sounds of the guide
const TEMPO = 124;
//ms comment : Length of one step, in seconds
export const PAS = 60 / TEMPO / 4;
//ms comment : Number of steps
export const NB_PAS = 16;
//ms comment : Notes of a column, from low to high, in semitones: A minor
export const GAMME = [0, 3, 5, 7, 8, 10, 12, 15] as const;
//ms comment : Lowest note, A1
const GRAVE = 33;
//ms comment : Name of each note
const NOMS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
//ms comment : Name of a note of the column
export const nomDeNote = (rang: number): string => {
  const n = GRAVE + (GAMME[rang] ?? 0);
  return `${NOMS[n % 12]}${Math.floor(n / 12) - 1}`;
};

//ms comment : Waves of the small Arp
export const ONDES = ['sine', 'triangle', 'sawtooth', 'square'] as const;
//ms comment : One of the waves
export type Onde = (typeof ONDES)[number];

//ms comment : One step
export interface Pas {
  //ms comment : Height in the scale, null for silence
  readonly note: number | null;
  //ms comment : Hits harder
  readonly accent: boolean;
  //ms comment : Slides into the next note
  readonly slide: boolean;
}

//ms comment : Knobs of the small Arp, all from 0 to 1
export interface Potards {
  //ms comment : How far the highs go
  readonly cutoff: number;
  //ms comment : How much the filter sings
  readonly res: number;
  //ms comment : How much each note opens the filter
  readonly env: number;
  //ms comment : How long it stays open
  readonly decay: number;
  //ms comment : How much the filter moves on its own
  readonly lfo: number;
  //ms comment : How much echo
  readonly delay: number;
}
//ms comment : Name of a knob
export type NomDePotard = keyof Potards;

//ms comment : Everything that can be changed
export interface Reglages {
  //ms comment : The wave
  readonly onde: Onde;
  //ms comment : The sixteen steps
  readonly pas: readonly Pas[];
  //ms comment : The knobs
  readonly potards: Potards;
}

//ms comment : One step written short
const p = (note: number | null, accent = false, slide = false): Pas => ({ note, accent, slide });
//ms comment : How the small Arp arrives
export const DEPART: Reglages = {
  onde: 'sawtooth',
  pas: [p(0, true), p(0), p(3), p(0), p(null), p(1), p(0), p(4), p(0, true), p(0), p(3), p(null), p(6), p(3), p(1), p(0)],
  potards: { cutoff: 0.55, res: 0.25, env: 0.4, decay: 0.35, lfo: 0, delay: 0.2 },
};

/** Une ligne au hasard, mais jamais n'importe quoi : la fondamentale revient
    souvent, et le premier temps joue toujours. */
//ms comment : Draws another line
export function auHasard(tirer: () => number = Math.random): readonly Pas[] {
  return Array.from({ length: NB_PAS }, (_, i) => {
    const fort = i % 4 === 0;
    if (i > 0 && tirer() < (fort ? 0.12 : 0.24)) return p(null);
    const note = tirer() < (fort ? 0.6 : 0.38) ? 0 : Math.floor(tirer() * GAMME.length);
    return p(i === 0 ? 0 : note, tirer() < (fort ? 0.5 : 0.14), tirer() < 0.12);
  });
}

//ms comment : Cutoff in hertz
export const coupure = (v: number): number => 70 * 2 ** (v * 7.4);
//ms comment : Resonance of each of the two filters, in decibels
export const resonance = (v: number): number => v * 17;
//ms comment : Frequency of a note
const hertz = (rang: number): number => 440 * 2 ** ((GRAVE + (GAMME[rang] ?? 0) - 69) / 12);

//ms comment : The small Arp while it plays
export interface PetitArp {
  //ms comment : Takes the new settings
  readonly regler: (r: Reglages) => void;
  //ms comment : Step heard now, -1 before the first one
  readonly pas: () => number;
  //ms comment : Silence
  readonly arreter: () => void;
}

//ms comment : Starts the small Arp
export function demarrer(depart: Reglages): PetitArp {
  const { ac, sortie } = moteur();
  let r = depart;
  const ampli = ac.createGain();
  ampli.gain.value = 0;
  const filtres = [ac.createBiquadFilter(), ac.createBiquadFilter()] as const;
  const [f1, f2] = filtres;
  const oscs = [ac.createOscillator(), ac.createOscillator()] as const;
  const melange = ac.createGain();
  melange.gain.value = 0.32;
  oscs.forEach((o, i) => {
    o.detune.value = i ? 6 : -6;
    o.connect(melange);
  });
  melange.connect(f1).connect(f2).connect(ampli);
  const vague = ac.createOscillator();
  vague.frequency.value = 1 / (PAS * 32);
  const ampleur = ac.createGain();
  vague.connect(ampleur);
  for (const f of filtres) {
    f.type = 'lowpass';
    ampleur.connect(f.detune);
  }
  const maitre = ac.createGain();
  maitre.gain.value = 0;
  maitre.gain.setTargetAtTime(0.8, ac.currentTime, 0.01);
  /* un son trop fort s'arrondit au lieu de craquer */
  const garde = ac.createDynamicsCompressor();
  garde.threshold.value = -10;
  garde.ratio.value = 12;
  garde.attack.value = 0.002;
  garde.release.value = 0.12;
  const echo = ac.createDelay(1);
  echo.delayTime.value = PAS * 3;
  const envoi = ac.createGain();
  const retour = ac.createGain();
  retour.gain.value = 0.42;
  const doux = ac.createBiquadFilter();
  doux.type = 'lowpass';
  doux.frequency.value = 2600;
  ampli.connect(maitre);
  ampli.connect(envoi).connect(echo).connect(doux).connect(maitre);
  doux.connect(retour).connect(echo);
  maitre.connect(garde).connect(sortie);

  //ms comment : Puts the settings that do not wait for a note
  const poser = (): void => {
    const t = ac.currentTime;
    for (const o of oscs) if (o.type !== r.onde) o.type = r.onde;
    /* les ondes douces sont plus discretes : elles montent un peu */
    melange.gain.setTargetAtTime({ sine: 0.62, triangle: 0.56, sawtooth: 0.3, square: 0.24 }[r.onde], t, 0.02);
    f1.Q.setTargetAtTime(resonance(r.potards.res), t, 0.02);
    f2.Q.setTargetAtTime(resonance(r.potards.res) * 0.35, t, 0.02);
    ampleur.gain.setTargetAtTime(r.potards.lfo * 2400, t, 0.03);
    envoi.gain.setTargetAtTime(r.potards.delay * 0.8, t, 0.03);
  };
  poser();
  for (const o of oscs) o.start();
  vague.start();

  const debut = ac.currentTime + 0.06;
  let prochain = 0;
  let lie = false;
  //ms comment : Prepares one step
  const jouer = (i: number, t: number): void => {
    const x = r.pas[i % NB_PAS];
    const apres = r.pas[(i + 1) % NB_PAS];
    if (!x || x.note === null) {
      lie = false;
      return;
    }
    const hz = hertz(x.note);
    for (const o of oscs) {
      if (lie) o.frequency.setTargetAtTime(hz, t, 0.022);
      else o.frequency.setValueAtTime(hz, t);
    }
    const { cutoff, env, decay } = r.potards;
    const bas = Math.min(16000, coupure(cutoff));
    const haut = Math.min(17000, bas * 2 ** (env * (x.accent ? 4.6 : 3.2)));
    const chute = 0.03 + decay * decay * 0.5;
    for (const f of filtres) {
      f.frequency.setTargetAtTime(haut, t, lie ? 0.02 : 0.0015);
      f.frequency.setTargetAtTime(bas, t + 0.012, chute);
    }
    const force = x.accent ? 0.95 : 0.55;
    if (!lie) ampli.gain.setTargetAtTime(0, t, 0.001);
    ampli.gain.setTargetAtTime(force, t + (lie ? 0 : 0.003), 0.003);
    lie = x.slide && apres !== undefined && apres.note !== null;
    if (!lie) ampli.gain.setTargetAtTime(0, t + PAS * 0.62, 0.02);
  };
  //ms comment : Prepares the steps to come
  const programmer = (): void => {
    /* un onglet reste cache : on reprend au present, sans tout rejouer d'un coup */
    const present = Math.floor((ac.currentTime - debut) / PAS);
    if (prochain < present) prochain = present + 1;
    while (debut + prochain * PAS < ac.currentTime + 0.14) {
      jouer(prochain, debut + prochain * PAS);
      prochain += 1;
    }
  };
  programmer();
  const minuteur = window.setInterval(programmer, 25);

  return {
    regler: (neuf) => {
      r = neuf;
      poser();
    },
    pas: () => Math.floor((ac.currentTime - debut) / PAS),
    arreter: () => {
      window.clearInterval(minuteur);
      maitre.gain.cancelScheduledValues(ac.currentTime);
      maitre.gain.setTargetAtTime(0, ac.currentTime, 0.015);
      const fin = ac.currentTime + 0.12;
      for (const o of [...oscs, vague]) o.stop(fin);
      window.setTimeout(() => garde.disconnect(), 200);
    },
  };
}
