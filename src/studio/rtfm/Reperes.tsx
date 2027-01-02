/* A FACE WITH ARROWS: the names sit above and below the picture, an arrow goes
 * from each name to its thing. On a narrow screen the arrows give way to
 * numbers on the picture and a numbered list under it. */

import { langue } from "../../langue/langue.ts";
import { HAUT_FACE, type Repere, REPERES } from "./reperes.ts";

//ms comment : 0 for French, 1 for English
const L = langue === "en" ? 1 : 0;
//ms comment : Height of the band of names, above and below, in picture pixels
const BANDE = 130;
//ms comment : Length and half width of an arrow head, in picture pixels
const POINTE = 20;
const AILE = 9;

//ms comment : One arrow, from a name to its thing
function Fleche({
  de,
  a,
}: {
  readonly de: readonly [number, number];
  readonly a: readonly [number, number];
}) {
  const dx = a[0] - de[0];
  const dy = a[1] - de[1];
  const n = Math.hypot(dx, dy) || 1;
  const bx = a[0] - (dx / n) * POINTE;
  const by = a[1] - (dy / n) * POINTE;
  const px = (-dy / n) * AILE;
  const py = (dx / n) * AILE;
  const pointe = `${a[0]},${a[1]} ${bx + px},${by + py} ${bx - px},${by - py}`;
  return (
    <>
      <line
        className="rtfm-fleche-ombre"
        x1={de[0]}
        y1={de[1]}
        x2={bx}
        y2={by}
      />
      <line x1={de[0]} y1={de[1]} x2={bx} y2={by} />
      <polygon points={pointe} />
    </>
  );
}

//ms comment : The face of an effect and the names of what is on it
export function FaceReperee({
  effet,
  src,
  largeur,
  nom,
}: {
  readonly effet: string;
  readonly src: string;
  readonly largeur: number;
  readonly nom: string;
}) {
  const r = REPERES[effet] ?? { haut: [], bas: [] };
  const total = HAUT_FACE + 2 * BANDE;
  const rangees: readonly (readonly [readonly Repere[], boolean])[] = [
    [r.haut, true],
    [r.bas, false],
  ];
  const tous = [...r.haut, ...r.bas];
  const pc = (v: number, sur: number) => `${(100 * v) / sur}%`;
  return (
    <figure className="rtfm-reperes">
      <div
        className="rtfm-reperes-cadre"
        style={
          {
            "--large": `${largeur} / ${total}`,
            "--face": `${largeur} / ${HAUT_FACE}`,
          } as React.CSSProperties
        }
      >
        <img
          src={src}
          width={largeur}
          height={HAUT_FACE}
          alt={nom}
          loading="lazy"
          decoding="async"
        />
        <svg viewBox={`0 0 ${largeur} ${total}`} aria-hidden="true">
          {rangees.map(([liste, dessus]) =>
            liste.map((x, i) => (
              <Fleche
                key={x.nom[0]}
                de={[
                  ((i + 0.5) * largeur) / liste.length,
                  dessus ? BANDE : total - BANDE,
                ]}
                a={[x.x, BANDE + x.y]}
              />
            )),
          )}
        </svg>
        {tous.map((x, i) => (
          <b
            key={x.nom[0]}
            className="rtfm-repere-numero"
            aria-hidden="true"
            style={{ left: pc(x.x, largeur), top: pc(x.y, HAUT_FACE) }}
          >
            {i + 1}
          </b>
        ))}
        {rangees.map(([liste, dessus]) => (
          <ul
            key={String(dessus)}
            className={
              dessus ? "rtfm-noms rtfm-noms-haut" : "rtfm-noms rtfm-noms-bas"
            }
          >
            {liste.map((x) => (
              <li key={x.nom[0]}>
                <strong>{x.nom[L]}</strong>
                <span>{x.quoi[L]}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <ol className="rtfm-reperes-liste">
        {tous.map((x) => (
          <li key={x.nom[0]}>
            <strong>{x.nom[L]}</strong> {x.quoi[L]}
          </li>
        ))}
      </ol>
    </figure>
  );
}
