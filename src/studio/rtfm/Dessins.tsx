/* LES DESSINS DES GUIDES (ADR-155). Chaque partie d'un guide est une affiche,
 * comme sur la page du Studio (Mika, 31 decembre 2026 : « fais quelque chose
 * comme la page d'accueil de Studio quand tu presentes les plugins »), et chaque
 * affiche a son dessin : les sept bandes du ruban qui prennent la forme de ce
 * dont on parle. Ils servent a tous les guides ; seules les grilles de presets sont a un plugin.
 *
 * UN SEUL CADRE, 900 sur 360. Les bandes sont calculees : une ligne, puis ses
 * paralleles. Leurs couleurs sont celles de l'affiche (affiches.css). */

import type { CSSProperties, ReactNode } from 'react';

//ms comment : A point of a drawing
type Point = readonly [number, number];
//ms comment : The seven bands
const BANDES = [0, 1, 2, 3, 4, 5, 6] as const;
//ms comment : Colour of a band
const couleur = (k: number): string => `var(--m${(k % 7) + 1})`;
//ms comment : Writes a number with one decimal
const n1 = (x: number): string => String(Math.round(x * 10) / 10);

//ms comment : The line beside another one, at this distance, corners kept sharp
function parallele(points: readonly Point[], distance: number): string {
  //ms comment : Direction square to a segment
  const travers = (i: number): Point => {
    const [a, b] = [points[Math.max(0, i)], points[Math.min(points.length - 1, i + 1)]];
    if (!a || !b) return [0, 0];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return points
    .map(([x, y], i) => {
      const u = travers(Math.max(0, i - 1));
      const v = travers(Math.min(points.length - 2, i));
      const f = distance / Math.max(0.25, 1 + u[0] * v[0] + u[1] * v[1]);
      return `${i ? 'L' : 'M'}${n1(x + (u[0] + v[0]) * f)} ${n1(y + (u[1] + v[1]) * f)}`;
    })
    .join('');
}

//ms comment : The seven bands along a line, each of this thickness
function Ruban({ points, e }: { readonly points: readonly Point[]; readonly e: number }) {
  return BANDES.map((k) => (
    <path key={k} className="mo-bande" pathLength={1} d={parallele(points, (k - 3) * e)} style={{ stroke: couleur(k), strokeWidth: e + 0.8, '--rang': k } as CSSProperties} />
  ));
}

//ms comment : Discs inside each other, as many as asked
function Disques({ x, y, r, n = 7, rang = 0 }: { readonly x: number; readonly y: number; readonly r: number; readonly n?: number; readonly rang?: number }) {
  return BANDES.slice(0, n).map((k) => <circle key={k} className="mo-rond" cx={x} cy={y} r={r * (1 - k / n)} style={{ fill: couleur(k), '--rang': rang + k / 2 } as CSSProperties} />);
}

//ms comment : Points of a curve given as a function, from one end to the other
const courbe = (de: number, a: number, f: (t: number) => Point, n = 120): Point[] => Array.from({ length: n + 1 }, (_, i) => f(de + ((a - de) * i) / n));
//ms comment : Points of an arc, angles in degrees, clockwise on the screen
const arc = (x: number, y: number, r: number, de: number, a: number): Point[] =>
  courbe(de, a, (t) => [x + r * Math.cos((t * Math.PI) / 180), y + r * Math.sin((t * Math.PI) / 180)], Math.max(12, Math.round(Math.abs(a - de) / 4)));

//ms comment : A play sign, its colours one inside the other
const depart = (): ReactNode =>
  BANDES.map((k) => {
    const r = 330 - k * 46;
    return <path key={k} className="mo-rond" d={`M${n1(560 - r * 0.5)} ${n1(180 - r * 0.87)}V${n1(180 + r * 0.87)}L${n1(560 + r)} 180Z`} style={{ fill: couleur(k), '--rang': k } as CSSProperties} />;
  });

//ms comment : A tune, one step for each note
const suite = (): ReactNode => {
  const points = [270, 110, 190, 270, 110, 190, 110, 270].flatMap((y, i): Point[] => [[i * 128 - 70, y], [i * 128 + 58, y]]);
  return <Ruban points={points} e={12} />;
};

//ms comment : A round wave that turns square, then into a saw
const ondes = (): ReactNode => (
  <Ruban
    e={12}
    points={[...courbe(-60, 320, (x): Point => [x, 180 - 82 * Math.cos(((x - 320) / 190) * Math.PI)]), [440, 98], [440, 262], [570, 262], [760, 118], [760, 262], [960, 110]]}
  />
);

//ms comment : A low pass filter: flat, a bump, then the fall
const filtre = (): ReactNode => <Ruban e={15} points={courbe(-40, 860, (x): Point => [x, 200 - 96 * Math.exp(-(((x - 500) / 105) ** 2)) + 330 / (1 + Math.exp(-(x - 690) / 38))])} />;

//ms comment : The volume of a note: it hits, falls, holds, goes
const volume = (): ReactNode => (
  <Ruban
    e={13}
    points={[[70, 460], [235, 98], [385, 222], [690, 222], [840, 460]]}
  />
);

//ms comment : A loop without end, one strand over the other
const boucle = (): ReactNode => {
  const [g, d, y, r] = [250, 650, 180, 112];
  const a = (Math.acos((2 * r) / (d - g)) * 180) / Math.PI;
  const [dessus, dessous] = [arc(g, y, r, a, 360 - a), arc(d, y, r, 180 + a, 540 - a)];
  const [debut, fin] = [dessus[dessus.length - 1], arc(d, y, r, 180 - a, 180 - a - 1)[0]];
  return (
    <>
      <Ruban e={13} points={[...dessus, ...[...dessous].reverse(), ...dessus.slice(0, 2)]} />
      {debut && fin && <Ruban e={13} points={[debut, fin]} />}
    </>
  );
};

//ms comment : A sound and its echoes
const echos = (): ReactNode =>
  ([[176, 166], [416, 116], [588, 80], [710, 56], [798, 38], [860, 25]] as const).map(([x, r], i) => (
    <g key={x}>
      <Disques x={x} y={180} r={r} rang={i} />
    </g>
  ));

//ms comment : One dot for each preset, one colour for each family, five in a column
const grille = (familles: readonly number[]): ReactNode => {
  const toutes = familles.flatMap((combien, f) => Array.from({ length: combien }, () => f));
  const pas = Math.min(60, 840 / Math.ceil(toutes.length / 5));
  return toutes.map((f, i) => {
    const colonne = Math.floor(i / 5);
    return <circle key={i} className="mo-rond" cx={n1(30 + pas / 2 + colonne * pas)} cy={n1(180 + ((i % 5) - 2) * pas)} r={n1(pas * 0.385)} style={{ fill: f < 7 ? couleur(f) : 'var(--encre)', '--rang': colonne / 2 } as CSSProperties} />;
  });
};
//ms comment : The seventy presets of Arp
const points = (): ReactNode => grille([14, 15, 9, 8, 8, 16]);
//ms comment : The seventy-seven presets of Backline
const pointsBackline = (): ReactNode => grille([10, 10, 6, 10, 8, 8, 17, 8]);
//ms comment : The presets of Bass: ten in a column, one colour after another for its styles
const pointsBass = (): ReactNode => {
  const toutes = [14, 14, 13, 12, 16, 12, 12, 12, 18, 20, 51, 12, 17, 17, 14, 14, 13, 14, 12, 19, 17].flatMap((n, f) => Array.from({ length: n }, () => f));
  return toutes.map((f, i) => {
    const colonne = Math.floor(i / 10);
    return <circle key={i} className="mo-rond" cx={n1(30 + colonne * 24)} cy={n1(72 + (i % 10) * 24)} r={9} style={{ fill: couleur(f), '--rang': colonne / 2 } as CSSProperties} />;
  });
};

//ms comment : The presets of Tandem: ten in a column, one colour after another for its families
const pointsTandem = (): ReactNode => {
  const toutes = [18, 15, 15, 7, 7, 12, 11, 8, 24, 6, 7, 10].flatMap((n, f) => Array.from({ length: n }, () => f));
  return toutes.map((f, i) => {
    const colonne = Math.floor(i / 7);
    return <circle key={i} className="mo-rond" cx={n1(36 + colonne * 42)} cy={n1(60 + (i % 7) * 40)} r={15} style={{ fill: couleur(f % 7), '--rang': colonne / 2 } as CSSProperties} />;
  });
};

//ms comment : The presets of Limbo: seven in a column, one colour after another for its families
const pointsLimbo = (): ReactNode => {
  const toutes = [21, 15, 14, 13, 14, 11, 12, 11, 12, 11].flatMap((n, f) => Array.from({ length: n }, () => f));
  return toutes.map((f, i) => {
    const colonne = Math.floor(i / 7);
    return <circle key={i} className="mo-rond" cx={n1(36 + colonne * 44)} cy={n1(60 + (i % 7) * 40)} r={15} style={{ fill: couleur(f % 7), '--rang': colonne / 2 } as CSSProperties} />;
  });
};

//ms comment : Three guitar picks, their colours one inside the other
const mediators = (): ReactNode =>
  ([[170, 190, 150, -14], [462, 172, 172, 6], [744, 190, 150, 20]] as const).map(([x, y, taille, angle], i) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
      {BANDES.map((k) => (
        <path key={k} className="mo-rond" d="M0 98C-20 98 -30 80 -52 46C-76 8 -98 -30 -94 -54C-88 -86 -44 -98 0 -98S88 -86 94 -54C98 -30 76 8 52 46C30 80 20 98 0 98Z" transform={`translate(0 ${n1(-k * 1.6)}) scale(${((taille / 98) * (1 - k / 7.6)).toFixed(3)})`} style={{ fill: couleur(k), '--rang': i * 2 + k / 2 } as CSSProperties} />
      ))}
    </g>
  ));

//ms comment : Seven strings, pulled by one finger
const cordes = (): ReactNode =>
  BANDES.map((k) => {
    const y = 42 + k * 46;
    const tire = Math.max(0, 1 - Math.abs(k - 3) / 3.4);
    return <path key={k} className="mo-bande" pathLength={1} d={`M-20 ${y}L560 ${n1(y - tire * 92)}L920 ${y}`} style={{ stroke: couleur(k), strokeWidth: 21 - k * 2, strokeLinejoin: 'round', '--rang': k } as CSSProperties} />;
  });

//ms comment : Two reels and the tape between them
const bobines = (): ReactNode => (
  <>
    <Ruban e={9} points={[[-40, 318], [230, 318], [670, 318], [940, 318]]} />
    {[230, 670].map((x, i) => (
      <g key={x}>
        <Disques x={x} y={150} r={142} rang={i} />
        {[0, 120, 240].map((a) => <circle key={a} className="mo-trou" cx={n1(x + 34 * Math.cos((a * Math.PI) / 180))} cy={n1(150 + 34 * Math.sin((a * Math.PI) / 180))} r={11} />)}
      </g>
    ))}
  </>
);

//ms comment : A flat sound goes through a pedal and comes out alive
const pedale = (): ReactNode => (
  <>
    <Ruban e={9} points={[[-40, 180], [400, 180]]} />
    <Ruban e={9} points={courbe(450, 980, (x): Point => [x, 180 - 74 * Math.sin(((x - 450) / 150) * Math.PI)])} />
    <rect x={300} y={26} width={220} height={308} rx={22} style={{ fill: 'var(--encre)' }} />
    {[354, 466].map((x) => <Disques key={x} x={x} y={92} r={36} n={3} />)}
    <Disques x={410} y={246} r={58} />
  </>
);

//ms comment : A wave pushed until its top is cut flat, then torn
const ecrase = (): ReactNode => (
  <Ruban
    e={9}
    points={[...courbe(-60, 360, (x): Point => [x, 180 - 62 * Math.sin(((x - 360) / 140) * Math.PI)]), [398, 88], [496, 88], [540, 272], [644, 272], [644, 88], [752, 88], [752, 272], [860, 272], [860, 88], [980, 88]]}
  />
);

//ms comment : A thread of sound that comes out as wide as a wall
const cornet = (): ReactNode =>
  BANDES.map((k) => {
    const [haut, bas] = [k, k + 1.03].map((i) => ({ pres: n1(166 + i * 4), loin: n1(-20 + (i * 400) / 7) }));
    if (!haut || !bas) return null;
    const dessus = `M-20 ${haut.pres}H250C480 ${haut.pres} 470 ${haut.loin} 720 ${haut.loin}H920`;
    const dessous = `V${bas.loin}H720C470 ${bas.loin} 480 ${bas.pres} 250 ${bas.pres}H-20Z`;
    return <path key={k} className="mo-rond" d={dessus + dessous} style={{ fill: couleur(k), '--rang': k } as CSSProperties} />;
  });

//ms comment : Eight speakers in two rows
const enceintes = (): ReactNode =>
  Array.from({ length: 8 }, (_, i) => (
    <g key={i}>
      <Disques x={187 + (i % 4) * 175} y={94 + Math.floor(i / 4) * 172} r={80} rang={(i % 4) + Math.floor(i / 4)} />
    </g>
  ));

//ms comment : Two rings held together
const anneaux = (): ReactNode => (
  <>
    <Ruban e={9.5} points={arc(355, 180, 128, 20, 384)} />
    <Ruban e={9.5} points={arc(545, 180, 128, 200, 564)} />
    <Ruban e={9.5} points={arc(355, 180, 128, 272, 356)} />
  </>
);

//ms comment : A knob, turned to two thirds
const potard = (): ReactNode => (
  <>
    {BANDES.map((k) => (
      <path key={k} className="mo-bande" pathLength={1} d={parallele(arc(450, 262, 236 - k * 25, 145, 395), 0)} style={{ stroke: couleur(k), strokeWidth: 25.8, '--rang': k } as CSSProperties} />
    ))}
    <path className="mo-bande" pathLength={1} d="M450 262L612 80" style={{ stroke: 'var(--fond)', strokeWidth: 30, '--rang': 6 } as CSSProperties} />
    <path className="mo-bande" pathLength={1} d="M450 262L620 71" style={{ stroke: 'var(--encre)', strokeWidth: 13, '--rang': 7 } as CSSProperties} />
  </>
);

//ms comment : A question mark
const question = (): ReactNode => (
  <>
    <Ruban e={9.5} points={[...arc(436, 120, 70, 176, 405), ...arc(506.6, 227.6, 56, 225, 180), [450.6, 248]]} />
    <Disques x={450.6} y={302} r={31} />
  </>
);

//ms comment : A road that turns back, then goes on
const route = (): ReactNode => <Ruban e={12} points={[[-40, 60], ...arc(700, 120, 60, -90, 90), ...arc(200, 240, 60, 270, 90), [960, 300]]} />;

//ms comment : Every drawing by name
const DESSINS = { depart, suite, ondes, filtre, volume, boucle, echos, points, pointsBackline, pointsBass, pointsTandem, pointsLimbo, mediators, cordes, bobines, pedale, ecrase, cornet, enceintes, anneaux, potard, question, route } satisfies Record<string, () => ReactNode>;
//ms comment : Name of a drawing
export type NomDeDessin = keyof typeof DESSINS;

//ms comment : Shows a drawing
export function Dessin({ nom }: { readonly nom: NomDeDessin }) {
  return (
    <svg className="mo rtfm-dessin" viewBox="0 0 900 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {DESSINS[nom]()}
    </svg>
  );
}

//ms comment : A disc with one more ring at each step of a tutorial
export function DisqueDuPas({ n }: { readonly n: number }) {
  return (
    <svg className="rtfm-disque" viewBox="0 0 120 120" aria-hidden="true">
      {BANDES.slice(0, n).map((k) => (
        <circle key={k} cx={60} cy={60} r={60 - k * 9} style={{ fill: couleur(k) }} />
      ))}
      <circle cx={60} cy={60} r={Math.max(6, 60 - n * 9)} className="mo-trou" />
    </svg>
  );
}
