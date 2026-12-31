/* LE PETIT ARP (ADR-154) : seize pas, six potards, six missions. Une mission se
 * coche quand le geste est fait, jamais avant. Le son est dans petit-arp.ts. */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { t } from '../../langue/langue.ts';
import { auHasard, coupure, demarrer, DEPART, GAMME, nomDeNote, ONDES, resonance, type NomDePotard, type Pas, type PetitArp, type Reglages } from './petit-arp.ts';
import { Potard } from './Potard.tsx';
import { analyseur, prendreLaMain, rendreLaMain, useSon } from './son.ts';

//ms comment : Name of the small Arp for the player of the page
const MOI = 'petit-arp';
//ms comment : Names of the waves, as in the app
const NOM_ONDE = { sine: 'Sine', triangle: 'Tri', sawtooth: 'Saw', square: 'Square' } as const;
//ms comment : Drawing of each wave
const DESSIN_ONDE = {
  sine: 'M2 12C7 -4 12 -4 16 12S25 28 30 12',
  triangle: 'M2 12L9 3L23 21L30 12',
  sawtooth: 'M2 20L16 4V20L30 4V20',
  square: 'M2 20V4H16V20H30V4',
} as const;
//ms comment : Knobs, in the order of the screen
const POTARDS: readonly (readonly [NomDePotard, string])[] = [
  ['cutoff', 'Cutoff'],
  ['res', 'Res'],
  ['env', 'Env'],
  ['decay', 'Decay'],
  ['lfo', 'LFO'],
  ['delay', 'Delay'],
];
//ms comment : Knob that a mission asks for
const VISE: readonly (NomDePotard | null)[] = [null, 'cutoff', 'res', null, null, 'lfo'];

//ms comment : Colour of a band of the ribbon
const encre = (style: CSSStyleDeclaration, n: number): string => style.getPropertyValue(`--ruban-${n}`).trim() || '#ffc857';

/** L'ecran : le son en colonnes fines, et la courbe du filtre par-dessus. */
//ms comment : The screen: the sound, and the filter over it
function Ecran({ reglages, joue }: { readonly reglages: Reglages; readonly joue: boolean }) {
  //ms comment : The drawing surface
  const toile = useRef<HTMLCanvasElement>(null);
  const { cutoff, res } = reglages.potards;
  //ms comment : Draws, again and again only while it plays
  useEffect(() => {
    const c = toile.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    const style = getComputedStyle(c);
    const couleurs = [1, 2, 3, 4, 5, 6].map((n) => encre(style, n));
    const donnees = new Uint8Array(1024);
    let suite = 0;
    //ms comment : One picture
    const peindre = (): void => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const [l, h] = [c.clientWidth, c.clientHeight];
      if (c.width !== Math.round(l * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(l * dpr);
        c.height = Math.round(h * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, l, h);
      const a = analyseur();
      const cadence = a?.context.sampleRate ?? 48000;
      if (a && joue) {
        a.getByteFrequencyData(donnees);
        for (let x = 0; x < l; x += 5) {
          const hz = 40 * 2 ** ((x / l) * 8.6);
          const v = (donnees[Math.min(1023, Math.round((hz / cadence) * 2048))] ?? 0) / 255;
          const haut = v * v * h * 0.92;
          g.fillStyle = couleurs[Math.min(5, Math.floor((x / l) * 6))] ?? '#ffc857';
          g.fillRect(x, h - haut, 3, haut);
        }
      }
      /* la meme loi que les deux filtres du son : pente de 24 dB et bosse */
      const fc = coupure(cutoff);
      const q = [10 ** (resonance(res) / 20), 10 ** ((resonance(res) * 0.35) / 20)];
      g.beginPath();
      for (let x = 0; x <= l; x += 2) {
        const w = (40 * 2 ** ((x / l) * 8.6)) / fc;
        const db = q.reduce((s, k) => s - 10 * Math.log10((1 - w * w) ** 2 + (w / k) ** 2), 0);
        g.lineTo(x, h * 0.42 - (db / 48) * h * 0.8);
      }
      g.lineWidth = 2.5;
      g.strokeStyle = encre(style, 4);
      g.stroke();
      if (joue) suite = requestAnimationFrame(peindre);
    };
    peindre();
    window.addEventListener('resize', peindre);
    return () => {
      cancelAnimationFrame(suite);
      window.removeEventListener('resize', peindre);
    };
  }, [cutoff, res, joue]);
  return <canvas ref={toile} className="rtfm-jouet-ecran" aria-hidden="true" />;
}

//ms comment : The small Arp and its missions
export function JouetArp() {
  const m = t.rtfm.jouet;
  //ms comment : Everything that can be changed
  const [r, setR] = useState<Reglages>(DEPART);
  //ms comment : Missions done
  const [faites, setFaites] = useState<readonly boolean[]>([false, false, false, false, false, false]);
  //ms comment : Step heard now
  const [pas, setPas] = useState(-1);
  const joue = useSon().id === MOI;
  //ms comment : The sound
  const arp = useRef<PetitArp | null>(null);
  //ms comment : Last height drawn by the hand, so a drag does not blink
  const trait = useRef<{ colonne: number; note: number | null } | null>(null);

  //ms comment : Ticks a mission
  const cocher = useCallback((i: number): void => setFaites((f) => (f[i] ? f : f.map((x, j) => x || j === i))), []);
  //ms comment : Changes the settings, for the ear and the eye
  const changer = (neuf: Reglages): void => {
    setR(neuf);
    arp.current?.regler(neuf);
    if (neuf.potards.cutoff < 0.3) cocher(1);
    if (neuf.potards.res > 0.6) cocher(2);
    if (neuf.pas.filter((x) => x.accent).length >= DEPART.pas.filter((x) => x.accent).length + 3) cocher(3);
    if (neuf.pas.some((x) => x.slide)) cocher(4);
    if (neuf.potards.lfo > 0.25) cocher(5);
  };
  //ms comment : Changes one step
  const changerPas = (i: number, quoi: Partial<Pas>): void => changer({ ...r, pas: r.pas.map((x, j) => (j === i ? { ...x, ...quoi } : x)) });

  //ms comment : Plays or stops
  const basculer = (): void => {
    if (joue) {
      arp.current?.arreter();
      arp.current = null;
      rendreLaMain(MOI);
      return;
    }
    prendreLaMain(MOI, () => {
      arp.current?.arreter();
      arp.current = null;
    });
    arp.current = demarrer(r);
    cocher(0);
  };
  //ms comment : Follows the step that plays
  useEffect(() => {
    if (!joue) {
      setPas(-1);
      return;
    }
    let suite = 0;
    //ms comment : Looks at every picture of the screen
    const voir = (): void => {
      const p = arp.current?.pas() ?? -1;
      setPas(p < 0 ? -1 : p % 16);
      suite = requestAnimationFrame(voir);
    };
    suite = requestAnimationFrame(voir);
    return () => cancelAnimationFrame(suite);
  }, [joue]);
  //ms comment : Silence when the page goes away
  useEffect(
    () => () => {
      arp.current?.arreter();
      arp.current = null;
      rendreLaMain(MOI);
    },
    []
  );

  //ms comment : Column and height under the hand
  const sousLaMain = (e: PointerEvent): { colonne: number; note: number } | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-colonne]');
    if (!el) return null;
    const b = el.getBoundingClientRect();
    const note = Math.min(GAMME.length - 1, Math.max(0, Math.floor(((b.bottom - e.clientY) / b.height) * GAMME.length)));
    return { colonne: Number(el.dataset.colonne), note };
  };
  //ms comment : Arrows change the note, space removes it
  const auClavier = (e: KeyboardEvent, i: number): void => {
    const n = r.pas[i]?.note ?? null;
    if (e.key === 'ArrowUp') changerPas(i, { note: n === null ? 0 : Math.min(GAMME.length - 1, n + 1) });
    else if (e.key === 'ArrowDown') changerPas(i, { note: n === null || n === 0 ? null : n - 1 });
    else if (e.key === ' ' || e.key === 'Enter') changerPas(i, { note: n === null ? 0 : null });
    else return;
    e.preventDefault();
  };

  const prochaine = faites.indexOf(false);
  return (
    <div className="rtfm-jouet">
      <div className="rtfm-jouet-barre">
        <button type="button" className="stu-geste rtfm-jouet-jouer" aria-pressed={joue} onClick={basculer}>
          {joue ? t.rtfm.stop : t.rtfm.jouer}
        </button>
        <div className="rtfm-ondes" role="group" aria-label={m.onde}>
          {ONDES.map((o) => (
            <button key={o} type="button" aria-pressed={r.onde === o} onClick={() => changer({ ...r, onde: o })}>
              <svg viewBox="0 0 32 24" aria-hidden="true">
                <path d={DESSIN_ONDE[o]} />
              </svg>
              {NOM_ONDE[o]}
            </button>
          ))}
        </div>
        <div className="rtfm-jouet-liens">
          <button type="button" className="rtfm-lien" onClick={() => changer({ ...r, pas: auHasard() })}>
            {m.hasard}
          </button>
          <button type="button" className="rtfm-lien" onClick={() => changer(DEPART)}>
            {m.refaire}
          </button>
        </div>
      </div>

      <div className="rtfm-jouet-corps">
        <div className="rtfm-jouet-machine">
          <div
            className="rtfm-pas-grille"
            onPointerDown={(e) => {
              const x = sousLaMain(e);
              if (!x) return;
              const note = r.pas[x.colonne]?.note === x.note ? null : x.note;
              trait.current = { colonne: x.colonne, note };
              changerPas(x.colonne, { note });
            }}
            onPointerMove={(e) => {
              if (!trait.current) return;
              const x = sousLaMain(e);
              if (!x || (x.colonne === trait.current.colonne && (trait.current.note === null || x.note === trait.current.note))) return;
              const note = trait.current.note === null ? null : x.note;
              trait.current = { colonne: x.colonne, note };
              changerPas(x.colonne, { note });
            }}
            onPointerUp={() => {
              trait.current = null;
            }}
            onPointerLeave={() => {
              trait.current = null;
            }}
            onPointerCancel={() => {
              trait.current = null;
            }}
          >
            {r.pas.map((x, i) => (
              <div
                key={i}
                className="rtfm-pas"
                data-ici={pas === i ? '1' : undefined}
                data-temps={i % 4 === 0 ? '1' : undefined}
              >
                <div
                  className="rtfm-pas-colonne"
                  data-colonne={i}
                  role="slider"
                  tabIndex={0}
                  aria-orientation="vertical"
                  aria-label={m.pas(i + 1)}
                  aria-valuemin={0}
                  aria-valuemax={GAMME.length}
                  aria-valuenow={x.note === null ? 0 : x.note + 1}
                  aria-valuetext={x.note === null ? m.silence : nomDeNote(x.note)}
                  onKeyDown={(e) => auClavier(e, i)}
                >
                  {x.note !== null && (
                    <i data-accent={x.accent ? '1' : undefined} data-slide={x.slide ? '1' : undefined} style={{ '--h': x.note } as CSSProperties} />
                  )}
                </div>
                <button type="button" className="rtfm-pas-touche" data-sorte="accent" aria-pressed={x.accent} aria-label={`${m.accent}, ${m.pas(i + 1)}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => changerPas(i, { accent: !x.accent })} />
                <button type="button" className="rtfm-pas-touche" data-sorte="slide" aria-pressed={x.slide} aria-label={`${m.slide}, ${m.pas(i + 1)}`} onPointerDown={(e) => e.stopPropagation()} onClick={() => changerPas(i, { slide: !x.slide })} />
              </div>
            ))}
          </div>
          <p className="rtfm-pas-legende">
            <span data-sorte="accent">{m.accent}</span>
            <span data-sorte="slide">{m.slide}</span>
            {m.mode}
          </p>
          <div className="rtfm-jouet-bas">
            <Ecran reglages={r} joue={joue} />
            <div className="rtfm-potards">
              {POTARDS.map(([cle, nom]) => (
                <Potard key={cle} nom={nom} v={r.potards[cle]} vise={VISE[prochaine] === cle} onTourner={(v) => changer({ ...r, potards: { ...r.potards, [cle]: v } })} />
              ))}
            </div>
          </div>
        </div>

        <div className="rtfm-missions">
          <h3>{m.missions}</h3>
          <ol>
            {m.liste.map(([quoi, effet], i) => (
              <li
                data-ici={i === prochaine ? '1' : undefined}
                data-faite={faites[i] ? '1' : undefined}
                key={quoi}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx={12} cy={12} r={10} />
                  {faites[i] && <path d="M7 12.5l3.4 3.4L17.2 8.6" />}
                </svg>
                <div>
                  <strong>{quoi}</strong>
                  {(faites[i] || i === prochaine) && <span>{effet}</span>}
                </div>
              </li>
            ))}
          </ol>
          <p role="status">{prochaine < 0 ? m.bravo : ''}</p>
        </div>
      </div>
    </div>
  );
}
