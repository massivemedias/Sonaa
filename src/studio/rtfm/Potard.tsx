/* LE POTARD RUBAN D'ARP, qui se tourne (ADR-154) : la meme arche que dans l'app,
 * a la souris, au doigt ou aux fleches du clavier. */

import { useRef, type CSSProperties, type PointerEvent } from 'react';

//ms comment : Bands of the arch, from the outside
const BANDES = [1, 2, 3, 6] as const;
//ms comment : Half of the turn, in degrees
const DEMI = 135;
//ms comment : Travel of the mouse for a full turn, in pixels
const COURSE = 170;

//ms comment : A point on a circle, at an angle from the top
const point = (r: number, degres: number): string => {
  const a = ((degres - 90) * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
};
//ms comment : An arch from the start to an angle
const arche = (r: number, jusqua: number): string => `M${point(r, -DEMI)}A${r} ${r} 0 ${jusqua > 45 ? 1 : 0} 1 ${point(r, jusqua)}`;

//ms comment : What the knob receives
interface Props {
  //ms comment : Its name
  readonly nom: string;
  //ms comment : Its value, from 0 to 1
  readonly v: number;
  //ms comment : Called when it turns
  readonly onTourner: (v: number) => void;
  //ms comment : True when a mission asks for it
  readonly vise?: boolean;
}

//ms comment : The knob
export function Potard({ nom, v, onTourner, vise = false }: Props) {
  //ms comment : Where the hand took it
  const prise = useRef<{ readonly x: number; readonly y: number; readonly v: number } | null>(null);
  const angle = -DEMI + v * DEMI * 2;
  const id = `rtfm-potard-${nom.toLowerCase()}`;
  //ms comment : Follows the hand
  const suivre = (e: PointerEvent<HTMLDivElement>): void => {
    const d = prise.current;
    if (!d) return;
    onTourner(Math.min(1, Math.max(0, d.v + (e.clientX - d.x + d.y - e.clientY) / COURSE)));
  };
  return (
    <div className="rtfm-potard" data-vise={vise ? '1' : undefined}>
      <div
        className="rtfm-potard-rond"
        onPointerDown={(e) => {
          prise.current = { x: e.clientX, y: e.clientY, v };
          e.currentTarget.setPointerCapture(e.pointerId);
          document.getElementById(id)?.focus({ preventScroll: true });
        }}
        onPointerMove={suivre}
        onPointerUp={() => {
          prise.current = null;
        }}
        onPointerCancel={() => {
          prise.current = null;
        }}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {BANDES.map((k, i) => (
            <g key={k}>
              <path className="rtfm-potard-creux" d={arche(43 - i * 9, DEMI)} />
              {v > 0.004 && <path d={arche(43 - i * 9, angle)} style={{ stroke: `var(--ruban-${k})` } as CSSProperties} />}
            </g>
          ))}
          <path className="rtfm-potard-aiguille" d={`M${point(8, angle)}L${point(47, angle)}`} />
        </svg>
        <input id={id} type="range" min={0} max={100} value={Math.round(v * 100)} onChange={(e) => onTourner(Number(e.target.value) / 100)} />
      </div>
      <label htmlFor={id}>
        <span>{nom}</span> <output htmlFor={id}>{Math.round(v * 100)} %</output>
      </label>
    </div>
  );
}
