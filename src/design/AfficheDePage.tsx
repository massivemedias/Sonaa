/* L'AFFICHE D'UNE PAGE : la grande figure a droite de son titre. Mika, le 26
 * decembre 2026, devant la page de Sonaa Studio : « j'ai trouve mon design pour
 * Sonaa, mets ce genre de design partout dans le site ». Voir ADR-142.
 *
 * ELLE SE POSE DANS L'EN-TETE de la page, qui porte la classe `tete-affiche` et
 * un `data-fond` : l'en-tete garde son titre et ses mots, ceci n'est qu'un
 * dessin. La grammaire est celle des affiches des plugins (studio/Motifs.tsx) :
 * des bandes epaisses, a plat, dans les sept couleurs du ruban, et chaque
 * rubrique a sa figure, qui dit ce qu'on y trouve. */

import type { CSSProperties, ReactNode } from 'react';
import './affiche-de-page.css';

//ms comment : The seven colours, by number
const SEPT = [0, 1, 2, 3, 4, 5, 6] as const;
//ms comment : Colour of a band
const c = (n: number): string => `var(--m${(((n % 7) + 7) % 7) + 1})`;
//ms comment : Rank of a shape, for its movement
const rang = (n: number, fill?: string): CSSProperties => ({ '--rang': n, ...(fill ? { fill } : {}) }) as CSSProperties;

//ms comment : One band of the ribbon
function Bande({ d, e, k }: { readonly d: string; readonly e: number; readonly k: number }) {
  return <path className="ap-bande" d={d} pathLength={1} style={{ stroke: c(k), strokeWidth: e + 1.5, ...rang(k) }} />;
}
//ms comment : Circles inside each other
function Disques({ x, y, r, ecart, n = 7, de = 0 }: { readonly x: number; readonly y: number; readonly r: number; readonly ecart: number; readonly n?: number; readonly de?: number }) {
  return SEPT.slice(0, n).map((k) => <circle key={k} className="ap-rond" cx={x} cy={y} r={r - k * ecart} style={rang(k, c(k + de))} />);
}
/** Des arches l'une dans l'autre, posees au sol. */
//ms comment : Arches inside each other
function Arches({ x, l, haut, n, ecart, i = 0 }: { readonly x: number; readonly l: number; readonly haut: number; readonly n: number; readonly ecart: number; readonly i?: number }) {
  return SEPT.slice(0, n).map((k) => {
    const w = l - 2 * k * ecart;
    return <path key={k} className="ap-monte" d={`M${x + k * ecart} 420V${haut + w / 2 + k * ecart}a${w / 2} ${w / 2} 0 0 1 ${w} 0V420Z`} style={rang(i + k, c(i + k * 2))} />;
  });
}

/* Chaque figure tient dans 900 sur 400, posee au sol, et peut sortir a droite. */
//ms comment : The drawings, one for each kind of page
const FIGURES = {
  /* LE RUBAN : les pages qui se lisent. Il passe une bosse et repart. */
  ruban: SEPT.map((k) => {
    const d = (k - 3) * 32;
    const [a, b] = [190 - d, 190 + d];
    return <Bande key={k} k={k} e={32} d={`M${450 - a} 460V${255}a${a} ${a} 0 0 1 ${2 * a} 0a${b} ${b} 0 0 0 ${2 * b} 0V-60`} />;
  }),
  /* CALENDRIER : les sept soirs, et le samedi plus haut que les autres. */
  calendrier: [262, 238, 214, 176, 112, 40, 150].map((haut, i) => <Arches key={i} i={i} x={44 + i * 122} l={116} haut={haut} n={4} ecart={14} />),
  /* NEWS : un signal qui part. */
  news: (
    <>
      <Disques x={650} y={400} r={370} ecart={46} />
      <circle cx={650} cy={400} r={38} className="ap-trou" />
    </>
  ),
  /* STYLES : le ruban d'un seul tenant, qui monte et tourne. Les bandes se
     touchent et leurs virages ont le meme centre : ecartees, elles avaient
     l'air cassees (Mika, le 26 decembre 2026). */
  styles: SEPT.map((k) => {
    const r = 58 + (6 - k) * 46;
    return <Bande key={k} k={k} e={46} d={`M${578 - r} 460V${384}a${r} ${r} 0 0 1 ${r} ${-r}H1500`} />;
  }),
  /* LABELS : des disques. */
  labels: (
    <>
      <Disques x={330} y={330} r={170} ecart={24} de={2} />
      <circle cx={330} cy={330} r={9} className="ap-trou" />
      <Disques x={690} y={215} r={250} ecart={34} />
      <circle cx={690} cy={215} r={14} className="ap-trou" />
    </>
  ),
  /* ATLAS : le globe et ses meridiens. */
  atlas: (
    <>
      {SEPT.map((k) => (
        <ellipse key={k} className="ap-rond" cx={640} cy={250} rx={285 - k * 42} ry={285} style={rang(k, c(k))} />
      ))}
      {[-150, -50, 50, 150].map((h) => (
        <path key={h} className="ap-filet" d={`M340 ${250 + h}H940`} />
      ))}
    </>
  ),
  /* MIXTAPES : la cassette. */
  mixtapes: (
    <>
      <rect className="ap-monte" x={250} y={36} width={600} height={420} rx={38} style={rang(0, c(6))} />
      {SEPT.slice(0, 6).map((k) => (
        <rect key={k} className="ap-monte" x={292} y={76 + k * 40} width={516} height={41} style={rang(k, c(k))} />
      ))}
      <rect x={352} y={136} width={396} height={130} rx={65} className="ap-trou" />
      <Disques x={420} y={201} r={52} ecart={15} n={3} />
      <Disques x={680} y={201} r={52} ecart={15} n={3} />
      <path className="ap-trou" d="M390 420l26 -72h268l26 72z" />
    </>
  ),
  /* PROFIL : quelqu'un. */
  profil: (
    <>
      <Arches x={360} l={540} haut={226} n={7} ecart={32} />
      <Disques x={630} y={128} r={112} ecart={26} n={4} de={1} />
    </>
  ),
  /* LE RTFM : un livre ouvert. Les pages montent de la reliure et se couchent,
     les virages d'un cote ont le meme centre (ADR-153). */
  livre: SEPT.flatMap((k) => {
    const r = 215 - k * 30;
    return [1, -1].map((s) => <Bande key={`${k}${s}`} k={k} e={30} d={`M${590 + s * (15 + k * 30)} 460V300a${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${s * r} ${-r}h${s * (90 + (s > 0 ? 40 : 0))}`} />);
  }),
  /* ARP : la ligne qui monte marche par marche, son affiche en plus grand. */
  escalier: SEPT.map((k) => <Bande key={k} k={k} e={30} d={`M${215 + k * 30} 480V${318 + k * 30}h150v-104h150v-104h150v-104h400`} />),
} satisfies Record<string, ReactNode>;

//ms comment : Names of the drawings
export type FigureDePage = keyof typeof FIGURES;

//ms comment : The poster at the top of a page
export function AfficheDePage({ de }: { readonly de: FigureDePage }) {
  return (
    <svg className="ap" viewBox="0 0 900 400" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      {FIGURES[de]}
    </svg>
  );
}
