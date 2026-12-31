/* LES DESSINS DES GUIDES (ADR-155). Chaque partie d'un guide est une affiche,
 * comme sur la page du Studio (Mika, 31 decembre 2026 : « fais quelque chose
 * comme la page d'accueil de Studio quand tu presentes les plugins »), et chaque
 * affiche a son dessin : les sept bandes du ruban qui prennent la forme de ce
 * dont on parle. Ils servent a tous les guides, rien ici n'est propre a Arp.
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

//ms comment : Seventy dots, one colour for each family of presets
const points = (): ReactNode => {
  const familles = [14, 15, 9, 8, 8, 16];
  const couleurs = [0, 1, 2, 3, 4, 5];
  let famille = 0;
  let reste = familles[0] ?? 0;
  return Array.from({ length: 70 }, (_, i) => {
    if (!reste) {
      famille += 1;
      reste = familles[famille] ?? 99;
    }
    reste -= 1;
    const colonne = Math.floor(i / 5);
    return <circle key={i} className="mo-rond" cx={60 + colonne * 60} cy={60 + (i % 5) * 60} r={23} style={{ fill: couleur(couleurs[famille] ?? 0), '--rang': colonne / 2 } as CSSProperties} />;
  });
};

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
const DESSINS = { depart, suite, ondes, filtre, volume, boucle, echos, points, anneaux, potard, question, route } satisfies Record<string, () => ReactNode>;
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
