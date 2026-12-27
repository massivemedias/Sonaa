/* LE LECTEUR D'UNE DEMO : un bouton, une forme d'onde, l'extrait marque.

   POURQUOI PAS LE LECTEUR DES MIXTAPES. Celui-la tient une seule balise pour
   tout le site et une barre en bas de l'ecran : une mixtape s'ecoute en
   naviguant. Une demo s'ecoute la ou elle est, quelques secondes, puis la
   suivante. Chaque lecteur garde donc sa balise, et une seule joue a la fois.

   L'EXTRAIT. Un label entend d'abord les vingt secondes que l'artiste a
   choisies, comme sur LabelRadar ; le morceau entier se debloque quand il
   retient la demo. `verrou` borne la lecture a l'extrait. Le meme composant
   sert a l'artiste pour placer l'extrait : `onPlacer` remplace alors le
   deplacement par le choix du debut. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { faPause, faPlay } from '@fortawesome/free-solid-svg-icons';
import { FaIcon } from './FaIcon.tsx';
import { mmss } from '../lib/sets.ts';
import { annoncerLecture, quandLAutreDemarre } from '../lib/lecture-set.ts';
import { EXTRAIT_S } from '../lib/demos.ts';
import { t } from '../langue/langue.ts';

//ms comment : Width of a bar, in pixels
const LARGEUR_BARRE = 2;
//ms comment : Space between two bars, in pixels
const ECART = 1;

/* UNE SEULE DEMO A LA FOIS. Le radar en montre des dizaines ; lancer la
   suivante doit couper la precedente sans qu'on la cherche des yeux. */
//ms comment : The demo that plays, one at a time
let actif: HTMLAudioElement | null = null;

//ms comment : What this component receives
interface Props {
  /** L'adresse du son : R2 pour une demo deposee, un objet local avant. */
  //ms comment : Address of the file
  readonly src: string;
  //ms comment : Waveform, as levels
  readonly onde: Uint8Array | null;
  //ms comment : Duration
  readonly duree: number;
  //ms comment : Start of the best part, in seconds
  readonly extrait: number;
  /** Ne joue que l'extrait. */
  //ms comment : True to play only the best part
  readonly verrou?: boolean;
  /** Toucher l'onde place l'extrait au lieu de s'y deplacer. */
  //ms comment : Called when the preview moves
  readonly onPlacer?: (debut: number) => void;
  /** Appele au premier son, une fois : le radar s'en sert pour dire a
      l'artiste qu'un label a ecoute. */
  //ms comment : Called at the first play
  readonly onPremiereEcoute?: () => void;
}

//ms comment : The player of a demo
export function DemoLecteur({ src, onde, duree, extrait, verrou = false, onPlacer, onPremiereEcoute }: Props) {
  //ms comment : The canvas we draw on
  const toile = useRef<HTMLCanvasElement | null>(null);
  //ms comment : The sound
  const audio = useRef<HTMLAudioElement | null>(null);
  //ms comment : True once it was played
  const deja = useRef(false);
  //ms comment : True while it plays
  const [joue, setJoue] = useState(false);
  //ms comment : Place in the sound, in seconds
  const [position, setPosition] = useState(0);
  //ms comment : True when something failed
  const [erreur, setErreur] = useState(false);

  const debut = Math.max(0, Math.min(extrait, Math.max(0, duree - EXTRAIT_S)));
  const fin = duree > 0 ? Math.min(duree, debut + EXTRAIT_S) : debut + EXTRAIT_S;

  /* La balise se cree au premier geste et part avec le composant. Changer de
     source (un autre fichier choisi avant l'envoi) la recharge. */
  //ms comment : Stops the sound when the demo is left
  useEffect(() => {
    return () => {
      const a = audio.current;
      if (a) {
        a.pause();
        a.removeAttribute('src');
        a.load();
        if (actif === a) actif = null;
      }
      audio.current = null;
    };
  }, [src]);

  //ms comment : Stops when another player starts
  useEffect(() => quandLAutreDemarre('demo', () => audio.current?.pause()), []);

  //ms comment : Prepares the sound at the first click
  const balise = useCallback((): HTMLAudioElement => {
    if (audio.current) return audio.current;
    const a = new Audio();
    a.preload = 'none';
    a.src = src;
    a.addEventListener('play', () => setJoue(true));
    a.addEventListener('pause', () => setJoue(false));
    a.addEventListener('ended', () => setJoue(false));
    a.addEventListener('error', () => {
      setErreur(true);
      setJoue(false);
    });
    a.addEventListener('timeupdate', () => setPosition(a.currentTime));
    audio.current = a;
    return a;
  }, [src]);

  /* LE VERROU SE TIENT A CHAQUE PAS DE TEMPS. Sorti de l'extrait, le son
     revient a son debut et s'arrete : on ne peut pas glisser au-dela. */
  //ms comment : Keeps the sound inside the best part when it is locked
  useEffect(() => {
    if (!verrou || !joue) return;
    const a = audio.current;
    if (a && a.currentTime >= fin) {
      a.pause();
      a.currentTime = debut;
      setPosition(debut);
    }
  }, [position, verrou, joue, debut, fin]);

  //ms comment : Plays, from a given place if asked
  const lancer = useCallback(
    (depuis?: number) => {
      const a = balise();
      if (actif && actif !== a) actif.pause();
      actif = a;
      const borne = verrou ? Math.min(Math.max(depuis ?? a.currentTime, debut), fin - 0.5) : depuis;
      if (borne !== undefined && Number.isFinite(borne)) a.currentTime = borne;
      else if (verrou && (a.currentTime < debut || a.currentTime >= fin)) a.currentTime = debut;
      setErreur(false);
      void a.play().then(
        () => {
          annoncerLecture('demo');
          if (!deja.current) {
            deja.current = true;
            onPremiereEcoute?.();
          }
        },
        () => setErreur(true),
      );
    },
    [balise, verrou, debut, fin, onPremiereEcoute],
  );

  //ms comment : Plays or stops
  const basculer = (): void => {
    const a = audio.current;
    if (a && !a.paused) a.pause();
    else lancer(verrou && position < debut ? debut : undefined);
  };

  //ms comment : Plays the best part
  const ecouterExtrait = (): void => lancer(debut);

  /* --- Le dessin, comme celui des mixtapes, l'extrait en plus ------------ */

  //ms comment : Draws the wave
  const dessiner = useCallback(() => {
    const c = toile.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const l = c.clientWidth;
    const h = c.clientHeight;
    if (l === 0 || h === 0) return;
    if (c.width !== Math.round(l * dpr)) {
      c.width = Math.round(l * dpr);
      c.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, l, h);
    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue('--accent').trim() || '#ffc857';
    const pas = LARGEUR_BARRE + ECART;
    const n = Math.max(1, Math.floor(l / pas));
    const avancee = duree > 0 ? position / duree : 0;
    const a0 = duree > 0 ? debut / duree : 0;
    const a1 = duree > 0 ? fin / duree : 0;
    for (let i = 0; i < n; i += 1) {
      let v = 46;
      if (onde) {
        v = 0;
        const d0 = Math.floor((i / n) * onde.length);
        const d1 = Math.max(d0 + 1, Math.floor(((i + 1) / n) * onde.length));
        for (let j = d0; j < d1 && j < onde.length; j += 1) v = Math.max(v, onde[j] ?? 0);
      }
      const hb = Math.max(2, (v / 255) * (h - 2));
      const frac = (i + 0.5) / n;
      const dansExtrait = frac >= a0 && frac <= a1;
      ctx.fillStyle =
        frac <= avancee && (joue || position > 0)
          ? accent
          : dansExtrait
            ? 'oklch(0.62 0.04 260)'
            : 'oklch(0.34 0.012 260)';
      ctx.fillRect(i * pas, (h - hb) / 2, LARGEUR_BARRE, hb);
    }
    /* Les bornes de l'extrait, deux traits fins : on voit ou il commence
       meme quand la forme d'onde y est basse. */
    if (duree > 0) {
      ctx.fillStyle = accent;
      ctx.fillRect(Math.round(a0 * l), 0, 1, h);
      ctx.fillRect(Math.min(l - 1, Math.round(a1 * l)), 0, 1, h);
    }
  }, [onde, duree, position, debut, fin, joue]);

  //ms comment : Draws again when something changes
  useEffect(() => {
    dessiner();
  }, [dessiner]);

  //ms comment : Draws again when the window changes size
  useEffect(() => {
    //ms comment : Draws the wave again
    const r = (): void => dessiner();
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, [dessiner]);

  //ms comment : Place of the mouse on the wave, from 0 to 1
  const fraction = (e: React.MouseEvent<HTMLCanvasElement>): number => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  };

  //ms comment : A click moves the sound, or the start of the best part
  const toucher = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (duree <= 0) return;
    const s = fraction(e) * duree;
    if (onPlacer) {
      const d = Math.max(0, Math.min(Math.floor(s), Math.max(0, Math.floor(duree - EXTRAIT_S))));
      onPlacer(d);
      lancer(d);
      return;
    }
    lancer(s);
  };

  //ms comment : The arrows move the sound
  const clavier = (e: React.KeyboardEvent<HTMLCanvasElement>): void => {
    const pas = onPlacer ? 1 : 5;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const sens = e.key === 'ArrowRight' ? pas : -pas;
      if (onPlacer) onPlacer(Math.max(0, Math.min(debut + sens, Math.max(0, Math.floor(duree - EXTRAIT_S)))));
      else lancer(Math.max(0, position + sens));
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      basculer();
    }
  };

  return (
    <div className="dm-lecteur">
      <button type="button" className="dm-jouer" onClick={basculer} aria-label={joue ? t.demos.pause : t.demos.ecouterTout}>
        <FaIcon icon={joue ? faPause : faPlay} />
      </button>
      <div className="dm-lecteur-corps">
        <canvas
          ref={toile}
          className="dm-onde"
          onClick={toucher}
          onKeyDown={clavier}
          role="slider"
          tabIndex={0}
          aria-label={onPlacer ? t.demos.extraitAide : t.demos.avancer}
          aria-valuemin={0}
          aria-valuemax={Math.round(duree)}
          aria-valuenow={Math.round(onPlacer ? debut : position)}
          aria-valuetext={onPlacer ? t.demos.extraitDe(mmss(debut), mmss(fin)) : mmss(position)}
        />
        <p className="dm-temps">
          <span>{mmss(position)}</span>
          <button type="button" className="dm-extrait" onClick={ecouterExtrait} title={t.demos.ecouterExtrait}>
            {t.demos.extraitDe(mmss(debut), mmss(fin))}
          </button>
          <span>{duree > 0 ? mmss(duree) : ''}</span>
        </p>
        {erreur && <p className="dm-erreur">{t.demos.erreurLecture}</p>}
      </div>
    </div>
  );
}
