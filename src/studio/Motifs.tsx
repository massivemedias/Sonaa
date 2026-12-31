/* LES DESSINS DES AFFICHES DE SONAA STUDIO : un par plugin, et chacun dit ce
 * que fait le sien. Voir docs/adr/ADR-141-affiches-et-liste-d-attente.md.
 *
 * LA GRAMMAIRE EST CELLE DU RUBAN : des bandes epaisses, a plat, dans les memes
 * sept couleurs (affiches.css), et deux affiches n'ont jamais la meme figure.
 * Deux formats, parce qu'une affiche large recadree en hauteur perd son
 * dessin : LARGE pour celle qui prend l'ecran, HAUTE pour deux cote a cote et
 * pour le telephone.
 *
 * LA PLACE DU NOM RESTE LIBRE : en haut a gauche. Tout est calcule, rien n'est
 * mesure a l'ecran. */

import type { CSSProperties, ReactNode } from 'react';

//ms comment : The seven bands
const TOURS = [0, 1, 2, 3, 4, 5, 6] as const;
/** La couleur d'une bande : --m1 a --m7, posees par le fond de l'affiche. */
//ms comment : Colour of a band
const c = (n: number): string => `var(--m${(((n % 7) + 7) % 7) + 1})`;
//ms comment : Writes a number with one decimal
const n1 = (x: number): string => String(Math.round(x * 10) / 10);

/** Une bande : un trait epais qui se deroule quand l'affiche arrive. */
//ms comment : One band that unrolls
function Bande({ d, e, k, rang = k }: { readonly d: string; readonly e: number; readonly k: number; readonly rang?: number }) {
  return <path className="mo-bande" d={d} pathLength={1} style={{ stroke: c(k), strokeWidth: e + 1.5, '--rang': rang } as CSSProperties} />;
}

/** Des disques l'un dans l'autre, du plus grand au plus petit. */
//ms comment : Discs inside each other
function Disques({ x, y, r, ecart, de = 0, n = 7 }: { readonly x: number; readonly y: number; readonly r: number; readonly ecart: number; readonly de?: number; readonly n?: number }) {
  return (
    <>
      {TOURS.slice(0, n).map((k) => (
        <circle key={k} className="mo-rond" cx={x} cy={y} r={r - k * ecart} style={{ fill: c(k + de), '--rang': k } as CSSProperties} />
      ))}
    </>
  );
}

//ms comment : A drawing, tall or wide
type Dessin = (haut: boolean) => ReactNode;

/* LIMBO : un astre qui se couche, et son reflet qui n'en finit ecart. */
//ms comment : The drawing of Limbo: a setting sun
const limbo: Dessin = (haut) => {
  const [x, y, r, ecart] = haut ? [450, 870, 420, 54] : [1100, 520, 480, 60];
  return (
    <>
      <clipPath id={`mo-limbo-${haut}`}>
        <rect x="0" y="0" width="1600" height={y} />
      </clipPath>
      <g clipPath={`url(#mo-limbo-${haut})`}>
        <Disques x={x} y={y} r={r} ecart={ecart} />
      </g>
      {TOURS.map((k) => (
        <rect key={k} className="mo-rond" x={x - r + k * ecart * 0.72} y={y + 10 + k * 54} width={2 * (r - k * ecart * 0.72)} height={44 - k * 4} style={{ fill: c(k), '--rang': k } as CSSProperties} />
      ))}
    </>
  );
};

/* WAVE : une onde, a sept hauteurs. */
//ms comment : The drawing of Wave: a wave
const wave: Dessin = (haut) => {
  const [e, y, a, l] = haut ? [46, 520, 96, 560] : [52, 250, 150, 520];
  return TOURS.map((k) => {
    const h = y + k * e;
    let d = `M${-l / 2} ${h}`;
    for (let x = -l / 2, s = 1; x < 1900; x += l / 2, s = -s) d += `C${x + l * 0.18} ${h + s * a} ${x + l * 0.32} ${h + s * a} ${x + l / 2} ${h}`;
    return <Bande key={k} k={k} e={e * 1.24} d={d} />;
  });
};

/* BASS : ca roule. Des demi-tours enchaines, au ras du sol. */
//ms comment : The drawing of Bass: something that rolls
const bass: Dessin = (haut) => {
  const [e, r, y, x0] = haut ? [40, 200, 700, 130] : [42, 190, 330, 850];
  return TOURS.slice(0, 5).map((k) => {
    const d = (k - 2) * e;
    let p = `M${x0 - r - d} 1500V${y}`;
    for (let i = 0; i < 6; i++) {
      const rayon = i % 2 === 0 ? r + d : r - d;
      p += `a${rayon} ${rayon} 0 0 ${i % 2 === 0 ? 1 : 0} ${2 * rayon} 0`;
    }
    return <Bande key={k} k={4 - k} rang={k} e={e} d={p} />;
  });
};

/* TOUCH : cinq doigts, chacun ses empreintes. */
//ms comment : The drawing of Touch: five fingers
const touch: Dessin = (haut) => {
  const l = haut ? 176 : 200;
  const x0 = haut ? 12 : 600;
  const tops = haut ? [690, 520, 450, 505, 640] : [330, 150, 70, 140, 300];
  return tops.map((y, i) => (
    <g key={i}>
      {TOURS.slice(0, 4).map((k) => {
        const m = k * 24;
        const w = l - 14 - 2 * m;
        return (
          <path
            key={k}
            className="mo-monte"
            d={`M${x0 + i * l + m} 1500V${y + w / 2 + m}a${w / 2} ${w / 2} 0 0 1 ${w} 0V1500Z`}
            style={{ fill: c(i + k * 2), '--rang': i } as CSSProperties}
          />
        );
      })}
    </g>
  ));
};

/* TANDEM : deux roues, une chaine. */
//ms comment : The drawing of Tandem: two wheels and a chain
const tandem: Dessin = (haut) => {
  const [xa, xb, y, r, e] = haut ? [245, 655, 670, 178, 32] : [820, 1330, 330, 240, 42];
  return (
    <>
      {[0, 1].map((k) => {
        const q = r + 30 + (1 - k) * e;
        return <path key={k} className="mo-rond" d={`M${xa} ${y - q}H${xb}a${q} ${q} 0 0 1 0 ${2 * q}H${xa}a${q} ${q} 0 0 1 0 ${-2 * q}Z`} style={{ fill: c(k === 0 ? 5 : 3), '--rang': k } as CSSProperties} />;
      })}
      <Disques x={xa} y={y} r={r + 30 - e * 0.5} ecart={e} n={6} />
      <Disques x={xb} y={y} r={r + 30 - e * 0.5} ecart={e} de={2} n={6} />
    </>
  );
};

/* VINTAGE : le ruban des chaines hi-fi, avec ses deux virages. */
//ms comment : The drawing of Vintage: the ribbon of old machines
const vintage: Dessin = (haut) => {
  const [e, x, y] = haut ? [44, 130, 880] : [54, 760, 620];
  return TOURS.map((k) => {
    const [serre, large] = [60 + k * e, 60 + (6 - k) * e];
    const d = haut
      ? `M${x - (6 - k) * e + 200} 1500V${y}a${large} ${large} 0 0 1 ${large} ${-large}H960`
      : `M${x - (6 - k) * e} 1500V${y}a${large} ${large} 0 0 1 ${large} ${-large}h150a${serre} ${serre} 0 0 0 ${serre} ${-serre}V-60`;
    return <Bande key={k} k={k} e={e} d={d} />;
  });
};

/* ARP : un escalier, une marche par note. */
//ms comment : The drawing of Arp: stairs
const arp: Dessin = (haut) => {
  const [e, ecart, h, x0, y0] = haut ? [30, 180, 96, -60, 1010] : [32, 230, 124, 240, 860];
  return TOURS.map((k) => {
    let d = `M${x0 + k * e - ecart} ${y0 + k * e}`;
    for (let i = 0; i < 8; i++) d += `h${ecart}v${-h}`;
    return <Bande key={k} k={k} e={e} d={`${d}h${ecart}`} />;
  });
};

/* PATCH : des cables, d'une prise a l'autre. */
//ms comment : The drawing of Patch: cables
const patch: Dessin = (haut) => {
  const prises: readonly (readonly [number, number, number, number, number])[] = haut
    ? [[80, 560, 560, 480, 230], [250, 500, 820, 560, 300], [70, 740, 420, 560, 150], [330, 700, 830, 440, 260], [150, 860, 690, 690, 210], [560, 820, 840, 780, 160], [60, 1010, 440, 860, 160]]
    : [[660, 110, 1240, 90, 330], [800, 250, 1520, 150, 380], [560, 640, 1080, 210, 300], [120, 760, 900, 90, 160], [980, 330, 1420, 300, 240], [330, 860, 760, 480, 260], [1330, 60, 1560, 420, 200]];
  const e = haut ? 26 : 32;
  return prises.map(([xa, ya, xb, yb, mou], k) => (
    <g key={k}>
      <Bande k={k} e={e} d={`M${xa} ${ya}C${xa} ${ya + mou} ${xb} ${yb + mou} ${xb} ${yb}`} />
      {[[xa, ya], [xb, yb]].map(([x, y]) => (
        <g key={`${x}`}>
          <circle cx={x} cy={y} r={e * 1.5} style={{ fill: c(k) }} />
          <circle cx={x} cy={y} r={e * 0.62} className="mo-trou" />
        </g>
      ))}
    </g>
  ));
};

/* DRUM BOX : les pas d'une boite a rythmes, chacun sa figure. */
//ms comment : Shape of each step of the drum machine
const FIGURES = '0312504132041350221403512043152040312541';
//ms comment : The drawing of Drum Box: the steps
const drumBox: Dessin = (haut) => {
  const t = haut ? 150 : 136;
  const [x0, y0, cols, rangs] = haut ? [0, 450, 6, 7] : [784, 0, 6, 7];
  return Array.from({ length: cols * rangs }, (_, i) => {
    const x = x0 + (i % cols) * t;
    const y = y0 + Math.floor(i / cols) * t;
    const f = FIGURES[(i * 7 + Math.floor(i / cols)) % FIGURES.length];
    const [fond, encre] = [c(i * 3 + Math.floor(i / cols)), c(i * 3 + Math.floor(i / cols) + 2 + (i % 3))];
    const figure =
      f === '0' ? <circle cx={x + t / 2} cy={y + t / 2} r={t / 2} />
      : f === '1' ? <path d={`M${x} ${y}h${t}a${t} ${t} 0 0 1 ${-t} ${t}Z`} />
      : f === '2' ? <path d={`M${x} ${y + t}v${-t}a${t} ${t} 0 0 1 ${t} ${t}Z`} />
      : f === '3' ? <path d={`M${x} ${y + t / 2}a${t / 2} ${t / 2} 0 0 1 ${t} 0ZM${x} ${y + t}a${t / 2} ${t / 2} 0 0 1 ${t} 0Z`} />
      : f === '4' ? <circle cx={x + t / 2} cy={y + t / 2} r={t / 4} />
      : <path d={`M${x + t} ${y}v${t}h${-t}a${t} ${t} 0 0 1 ${t} ${-t}Z`} />;
    return (
      <g key={i} className="mo-rond" style={{ '--rang': (i * 5) % 11 } as CSSProperties}>
        <rect x={x} y={y} width={t + 1} height={t + 1} style={{ fill: fond }} />
        <g style={{ fill: encre }}>{figure}</g>
      </g>
    );
  });
};

/* CARGO : des conteneurs empiles, il en rentre toujours un. */
//ms comment : The drawing of Cargo: boxes
const cargo: Dessin = (haut) => {
  const h = haut ? 118 : 122;
  const rangs: readonly (readonly number[])[] = haut
    ? [[0, 330, 300, 270], [120, 420, 360], [0, 250, 380, 270], [60, 380, 260, 200], [0, 300, 340, 260], [0, 420, 300, 180]]
    : [[1010, 330, 260], [820, 260, 380, 140], [700, 420, 250, 230], [610, 300, 360, 330], [40, 380, 300, 410, 260, 210], [0, 300, 420, 260, 380, 240]];
  const bas = haut ? 1180 : 860;
  return rangs.flatMap(([x0 = 0, ...larges], j) => {
    let x = x0;
    return larges.map((l, i) => {
      const [gx, y] = [x, bas - (rangs.length - j) * h];
      x += l;
      return (
        <g key={`${j}-${i}`} className="mo-tombe" style={{ '--rang': (rangs.length - j) * 2 + i } as CSSProperties}>
          <rect x={gx + 3} y={y + 3} width={l - 6} height={h - 6} style={{ fill: c(j * 3 + i * 2 + 1) }} />
          <path className="mo-tole" d={Array.from({ length: Math.floor((l - 50) / 26) }, (_, q) => `M${gx + 34 + q * 26} ${y + 22}v${h - 44}`).join('')} />
        </g>
      );
    });
  });
};

/* DECKS : deux disques, et la lumiere dessus. Seule la lumiere tourne : un rond
   qui tourne sur son centre ne se voit pas, et coutait une couche par anneau. */
//ms comment : The drawing of Decks: two records
const decks: Dessin = (haut) => {
  const disques: readonly (readonly [number, number, number, number, number])[] = haut
    ? [[640, 700, 400, 50, 0], [60, 980, 260, 32, 3]]
    : [[1290, 190, 600, 74, 0], [230, 900, 270, 34, 3]];
  //ms comment : Light on a record
  const reflet = (x: number, y: number, r: number): string =>
    [20, 200].map((a) => {
      //ms comment : A point on the edge of the record
      const p = (q: number): string => `${n1(x + r * Math.cos((q * Math.PI) / 180))} ${n1(y + r * Math.sin((q * Math.PI) / 180))}`;
      return `M${x} ${y}L${p(a)}A${r} ${r} 0 0 1 ${p(a + 26)}Z`;
    }).join('');
  return disques.map(([x, y, r, ecart, de]) => (
    <g key={x}>
      <Disques x={x} y={y} r={r} ecart={ecart} de={de} />
      <path d={reflet(x, y, r)} className="mo-reflet mo-tourne" style={{ transformOrigin: `${x}px ${y}px` }} />
      <circle cx={x} cy={y} r={ecart * 0.42} className="mo-trou" />
    </g>
  ));
};

/* SAMPLER : un son coupe en tranches, et rejoue dans le desordre. */
//ms comment : The drawing of Sampler: a sound cut into slices
const sampler: Dessin = (haut) => {
  const [x, y, r, ecart, l] = haut ? [450, 800, 330, 48, 110] : [1120, 420, 400, 58, 134];
  return [-3, -2, -1, 0, 1, 2].map((k) => (
    <g key={k} className="mo-tombe" style={{ '--rang': k + 3 } as CSSProperties}>
      <clipPath id={`mo-tranche-${haut}-${k}`}>
        <rect x={x + k * l} y="-300" width={l - 9} height="1900" />
      </clipPath>
      <g clipPath={`url(#mo-tranche-${haut}-${k})`}>
        <Disques x={x} y={y + [40, -70, 60, -30, 80, -50][k + 3]!} r={r} ecart={ecart} />
      </g>
    </g>
  ));
};

/* EDITOR : un morceau entre, ses quatre voix sortent. */
//ms comment : The drawing of Editor: one track, four parts
const editor: Dessin = (haut) => {
  const [e, x, y, fin, ecart] = haut ? [54, 60, 690, 960, 150] : [64, 560, 470, 1640, 200];
  return [0, 1, 2, 3].map((k) => {
    const [a, b] = [y + (k - 1.5) * e, y + (k - 1.5) * ecart - (haut ? 20 : 60)];
    return <Bande key={k} k={[0, 2, 5, 3][k] ?? 0} rang={k} e={e} d={`M-60 ${a}H${x}C${x + 200} ${a} ${x + 130} ${b} ${x + 350} ${b}H${fin}`} />;
  });
};

/* FILTER : tout passe, puis plus rien. */
//ms comment : The drawing of Filter: everything passes, then nothing
const filter: Dessin = (haut) => {
  const [e, y, x] = haut ? [44, 590, 420] : [54, 360, 1000];
  return [...TOURS, 7].map((k) => {
    const h = y + k * e;
    const s = h - 130 + k * 6;
    return (
      <path
        key={k}
        className="mo-monte"
        d={`M-60 ${h}H${x - 220}C${x - 90} ${h} ${x - 70} ${s} ${x + 20 - k * 4} ${s}S${x + 150 - k * 14} ${h + 80} ${x + 400 - k * 40} 1500H-60Z`}
        style={{ fill: k === 7 ? 'var(--fond)' : c(k), '--rang': k * 0.6 } as CSSProperties}
      />
    );
  });
};

/* DISTO : une onde tranquille qui finit en dents de scie. */
//ms comment : The drawing of Disto: a calm wave that becomes sharp
const disto: Dessin = (haut) => {
  const [e, y, l] = haut ? [38, 600, 110] : [46, 270, 150];
  return TOURS.map((k) => {
    const h = y + k * e;
    let d = `M-80 ${h}`;
    for (let i = 0; i < 14; i++) d += `L${-80 + (i + 1) * l} ${n1(h + (i % 2 ? 1 : -1) * Math.min(180, 6 + i * i * (haut ? 3.6 : 2.6)))}`;
    return <Bande key={k} k={k} e={e} d={d} />;
  });
};

/* REVERB : des voutes, l'une derriere l'autre. */
//ms comment : The drawing of Reverb: vaults
const reverb: Dessin = (haut) => {
  const [x, y, l, ecart] = haut ? [450, 450, 420, 54] : [1100, 30, 500, 64];
  return TOURS.map((k) => {
    const w = l - k * ecart;
    const t = y + k * ecart * 0.86;
    return <path key={k} className="mo-monte" d={`M${x - w} 1500V${t + w * 1.1}Q${x - w} ${t + w * 0.36} ${x} ${t}Q${x + w} ${t + w * 0.36} ${x + w} ${t + w * 1.1}V1500Z`} style={{ fill: c(k), '--rang': k } as CSSProperties} />;
  });
};

/* HELL : un echo qui descend a chaque tour. */
//ms comment : The drawing of Hell: an echo that goes down
const hell: Dessin = (haut) => {
  const [x0, y0, r0, dx, dy] = haut ? [170, 600, 150, 122, 88] : [700, 170, 220, 180, 104];
  return TOURS.map((k) => {
    const r = r0 * (1 - k * 0.085);
    return (
      <g key={k} className="mo-tombe" style={{ '--rang': k } as CSSProperties}>
        <circle cx={x0 + k * dx} cy={y0 + k * dy} r={r} style={{ fill: c(k) }} />
        <circle cx={x0 + k * dx} cy={y0 + k * dy} r={r * 0.62} style={{ fill: c(k + 6) }} />
        <circle cx={x0 + k * dx} cy={y0 + k * dy} r={r * 0.3} style={{ fill: c(k + 1) }} />
      </g>
    );
  });
};

/* COMP : le ruban serre, et tout tient dans la main. */
//ms comment : The drawing of Comp: a ribbon that is squeezed
const comp: Dessin = (haut) => {
  const [y, large, serre, x] = haut ? [690, 70, 14, 450] : [400, 92, 18, 1060];
  //ms comment : Edges of a band, wide then narrow
  const bord = (k: number): readonly [number, number] => [y + (k - 3.5) * large, y + (k - 3.5) * serre];
  const l = haut ? 330 : 420;
  return TOURS.map((k) => {
    const [[a, b], [a2, b2]] = [bord(k), bord(k + 1)];
    return (
      <path
        key={k}
        className="mo-rond"
        d={`M-80 ${a}H${x - l}C${x - l / 3} ${a} ${x - l / 3} ${b} ${x} ${b}S${x + l / 3} ${a} ${x + l} ${a}H1700V${a2 + 1}H${x + l}C${x + l / 3} ${a2 + 1} ${x + l / 3} ${b2 + 1} ${x} ${b2 + 1}S${x - l / 3} ${a2 + 1} ${x - l} ${a2 + 1}H-80Z`}
        style={{ fill: c(k), '--rang': k } as CSSProperties}
      />
    );
  });
};

/* BACKLINE : une guitare, et le son qui s'elargit autour d'elle. */
//ms comment : The drawing of Backline: a guitar and its rings of sound
const backline: Dessin = (haut) => {
  const [x, y, taille, angle, e] = haut ? [300, 662, 0.9, -7, 19] : [1130, 176, 0.98, -7, 32];
  const corps = 'M128 -26C138 -62 168 -84 196 -112C212 -140 180 -156 140 -146C92 -132 62 -98 12 -98C-48 -98 -84 -146 -152 -146C-234 -146 -266 -74 -266 2C-266 86 -224 156 -142 156C-70 156 -50 108 2 108C52 108 84 138 124 136C156 134 170 112 154 90C138 66 128 52 128 26Z';
  const manche = 'M110 -20H640L664 -40L792 -52C812 -50 812 -20 792 -14L690 20H110Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${taille})`}>
      {TOURS.slice(0, 6).map((k) => (
        <path key={k} className="mo-rond" d={`${corps}${manche}`} strokeLinejoin="round" style={{ fill: c(k), stroke: c(k), strokeWidth: (6 - k) * 2 * e, '--rang': k } as CSSProperties} />
      ))}
      <path d={corps} style={{ fill: c(6) }} />
      <path d={manche} className="mo-trou" />
      {[-96, 22].map((px) => <rect key={px} x={px} y="-44" width="40" height="88" rx="10" className="mo-trou" />)}
      <rect x="-196" y="-50" width="26" height="100" rx="8" className="mo-trou" />
      {[-9, 0, 9].map((c1, i) => <path key={c1} d={`M-184 ${c1 * 3.2}L110 ${c1 * 1.4}H664`} style={{ fill: 'none', stroke: c(i + 1), strokeWidth: 5 }} />)}
      {[[-132, 104], [-84, 84]].map(([px, py]) => <circle key={px} cx={px} cy={py} r="17" className="mo-trou" />)}
    </g>
  );
};

/* HYDRA : un seul corps, et des tetes qui se relevent de partout. */
//ms comment : The drawing of Hydra: necks that rise, each with its head
const hydra: Dessin = (haut) => {
  //ms comment : Each neck: foot, height of the bend, radius of the bend (negative bends left), first colour
  const cous: readonly (readonly [number, number, number, number])[] = haut
    ? [[345, 700, -112, 3], [610, 650, 112, 5], [475, 550, -92, 0]]
    : [[1070, 232, -92, 3], [1370, 168, 92, 5], [1225, 122, -78, 0], [190, 690, 104, 1]];
  const e = haut ? 92 : 84;
  return cous.map(([x, y, r, k], i) => {
    const a = Math.abs(r);
    const [tx, ty] = [x + 2 * r, y + e * 0.34];
    const d = `M${x} 1500V${y}a${a} ${a} 0 0 ${r > 0 ? 1 : 0} ${2 * r} 0V${ty}`;
    return (
      <g key={i}>
        {[1, 0.62, 0.24].map((q, j) => <Bande key={q} k={k + j} rang={i} e={e * q} d={d} />)}
        <path d={`M${tx} ${ty + e}v${e * 0.52}m${-e * 0.24} ${e * 0.3}l${e * 0.24} ${-e * 0.3}l${e * 0.24} ${e * 0.3}`} style={{ fill: 'none', stroke: c(k + 6), strokeWidth: e * 0.13 }} />
        <Disques x={tx} y={ty + e * 0.3} r={e * 0.84} ecart={e * 0.19} de={k} n={4} />
        <circle cx={tx} cy={ty + e * 0.3} r={e * 0.17} className="mo-trou" />
      </g>
    );
  });
};

/* ZENITH : le spectre du morceau, monte tout en haut du cadran. */
//ms comment : The drawing of Zenith: the spectrum of a track around a dial
const zenith: Dessin = (haut) => {
  const [x, y, r, long, n] = haut ? [450, 850, 176, 190, 41] : [1180, 300, 150, 230, 45];
  //ms comment : Length of a bar, from its place on the half circle
  const force = (q: number): number => 0.5 + 0.28 * Math.sin(q * Math.PI) + 0.13 * Math.sin(q * 19) + 0.09 * Math.sin(q * 47);
  return (
    <>
      {TOURS.map((k) => (
        <path
          key={k}
          className="mo-bande"
          pathLength={1}
          d={Array.from({ length: n }, (_, i) => i).filter((i) => Math.min(6, Math.floor((Math.abs(i / (n - 1) - 0.5) * 2) * 7)) === k).map((i) => {
            const q = i / (n - 1);
            const a = Math.PI * (1 + q);
            const [u, v] = [Math.cos(a), Math.sin(a)];
            const f = r + 26 + long * force(q);
            return `M${n1(x + u * (r + 26))} ${n1(y + v * (r + 26))}L${n1(x + u * f)} ${n1(y + v * f)}`;
          }).join('')}
          style={{ stroke: c(k), strokeWidth: haut ? 12 : 11, '--rang': k } as CSSProperties}
        />
      ))}
      <Disques x={x} y={y} r={r} ecart={r / 7} />
    </>
  );
};

//ms comment : Every drawing by name
const DESSINS = {
  limbo, wave, bass, touch, tandem, vintage, arp, patch,
  'drum-box': drumBox, cargo, decks, sampler, editor,
  filter, disto, reverb, hell, comp, backline, hydra, zenith,
} satisfies Record<string, Dessin>;
//ms comment : Name of a drawing
export type NomDeMotif = keyof typeof DESSINS;

/** Ou commence chaque dessin en hauteur, sur ses 900 de large (mesure a l'ecran). */
//ms comment : Where each drawing starts from the top
const HAUT_DE = {
  limbo: 425, wave: 395, bass: 375, touch: 425, tandem: 405, vintage: 505, arp: 420, patch: 380,
  'drum-box': 450, cargo: 450, decks: 280, sampler: 425, editor: 395,
  filter: 435, disto: 380, reverb: 425, hell: 425, comp: 420, backline: 394, hydra: 408, zenith: 420,
} satisfies Record<NomDeMotif, number>;

//ms comment : Shows a drawing
export function Motif({ nom, haut }: { readonly nom: NomDeMotif; readonly haut: boolean }) {
  return (
    <svg className="mo" viewBox={haut ? `0 ${HAUT_DE[nom]} 900 10` : '0 0 1600 860'} preserveAspectRatio={haut ? 'xMidYMin' : 'xMidYMax slice'} aria-hidden="true">
      {DESSINS[nom](haut)}
    </svg>
  );
}
