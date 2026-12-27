import { describe, expect, it } from 'vitest';
import { lienDuBillet } from './billetterie.ts';
import { matriceQR } from './qr.ts';
import { corrigerBloc, decoderMatrice, lireQR, type ImageBrute } from './qr-lecture.ts';

//ms comment : A link for the tests
const LIEN = lienDuBillet('0f3a9c51e7b2d4086a1c5e93');

/* Generateur pseudo aleatoire reproductible. */
//ms comment : Makes numbers that look random but are always the same
function hasard(graine: number): () => number {
  let s = graine >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

//ms comment : A point
type P = [number, number];

/* Homographie de quatre points vers quatre points (meme methode que le
   lecteur, ecrite a part pour ne pas tester le code par lui-meme). */
//ms comment : Moves four points onto four others
function projection(src: readonly P[], dst: readonly P[]): (u: number, v: number) => P {
  const a: number[][] = [];
  src.forEach(([u, v], i) => {
    const [x, y] = dst[i] as P;
    a.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  });
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[p]![c]!)) p = r;
    [a[c], a[p]] = [a[p]!, a[c]!];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = a[r]![c]! / a[c]![c]!;
      for (let k = c; k < 9; k++) a[r]![k]! -= f * a[c]![k]!;
    }
  }
  const h = a.map((l, i) => l[8]! / l[i]!);
  return (u, v) => {
    const z = h[6]! * u + h[7]! * v + 1;
    return [(h[0]! * u + h[1]! * v + h[2]!) / z, (h[3]! * u + h[4]! * v + h[5]!) / z];
  };
}

//ms comment : How the image is drawn
interface Rendu {
  //ms comment : Width
  w: number;
  //ms comment : Height
  h: number;
  //ms comment : Corners of the code
  coins: [P, P, P, P]; /* haut gauche, haut droit, bas droit, bas gauche du code, marge comprise */
  //ms comment : Amount of noise
  bruit?: number;
  //ms comment : How uneven the light is
  eclairage?: number;
  //ms comment : True to swap black and white
  negatif?: boolean;
  //ms comment : True to flip it
  miroir?: boolean;
  //ms comment : Number that starts the random draw
  graine?: number;
  /* Les niveaux du blanc et du noir de l'ecran, et du fond hors de l'ecran. */
  //ms comment : Level of the white
  clair?: number;
  //ms comment : Level of the black
  fonce?: number;
  //ms comment : Level around the screen
  fond?: number;
}

/* Dessine la grille dans une image RGBA, avec sur-echantillonnage, bruit et
   eclairage inegal, comme une photo d'ecran prise a la porte. */
//ms comment : Draws the code like a bad photo
function rendre(m: boolean[][], r: Rendu): ImageBrute {
  const n = m.length + 8;
  const versCode = projection(r.coins, [[0, 0], [n, 0], [n, n], [0, n]]);
  const alea = hasard(r.graine ?? 7);
  const data = new Uint8ClampedArray(r.w * r.h * 4);
  for (let y = 0; y < r.h; y++)
    for (let x = 0; x < r.w; x++) {
      let noirs = 0;
      let dehors = 0;
      for (let sy = 0; sy < 3; sy++)
        for (let sx = 0; sx < 3; sx++) {
          const [u, v] = versCode(x + (sx + 0.5) / 3, y + (sy + 0.5) / 3);
          const cu = Math.floor(u) - 4;
          const cv = Math.floor(v) - 4;
          const c = r.miroir ? cv : cu;
          const l = r.miroir ? cu : cv;
          if (l >= 0 && c >= 0 && l < m.length && c < m.length && m[l]![c]) noirs++;
          if (u < 0 || v < 0 || u >= n || v >= n) dehors++;
        }
      const clair = r.clair ?? 225;
      const fonce = r.fonce ?? 35;
      let g = clair - (noirs / 9) * (clair - fonce);
      if (r.fond !== undefined) g += (dehors / 9) * (r.fond - clair);
      if (r.negatif) g = 255 - g;
      g += (r.eclairage ?? 0) * (x / r.w - 0.5);
      g += ((alea() - 0.5) * 2 * (r.bruit ?? 0));
      const i = (y * r.w + x) * 4;
      data[i] = g;
      data[i + 1] = g;
      data[i + 2] = g;
      data[i + 3] = 255;
    }
  return { data, width: r.w, height: r.h };
}

//ms comment : Corners of a turned square
function carre(cx: number, cy: number, cote: number, angle: number): [P, P, P, P] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  //ms comment : One corner
  const pt = (dx: number, dy: number): P => [cx + dx * c - dy * s, cy + dx * s + dy * c];
  const d = cote / 2;
  return [pt(-d, -d), pt(d, -d), pt(d, d), pt(-d, d)];
}

describe('decoderMatrice', () => {
  it('relit le lien d\'un billet', () => {
    expect(decoderMatrice(matriceQR(LIEN))).toBe(LIEN);
  });

  it('relit un texte court et un texte avec accents', () => {
    expect(decoderMatrice(matriceQR('a'))).toBe('a');
    expect(decoderMatrice(matriceQR('Soirée à Montréal'))).toBe('Soirée à Montréal');
  });

  it('corrige des modules abimes', () => {
    const m = matriceQR(LIEN);
    const alea = hasard(3);
    for (let i = 0; i < 8; i++) {
      const x = 9 + Math.floor(alea() * 15);
      const y = 9 + Math.floor(alea() * 15);
      m[y]![x] = !m[y]![x];
    }
    expect(decoderMatrice(m)).toBe(LIEN);
  });

  it('refuse une grille de taille impossible', () => {
    expect(decoderMatrice([[true]])).toBeNull();
  });
});

describe('corrigerBloc', () => {
  it('corrige jusqu\'a la moitie des mots de correction', () => {
    const m = matriceQR(LIEN);
    const alea = hasard(11);
    /* Une grille fortement abimee hors des zones fixes perd au moins un bloc. */
    for (let i = 0; i < 200; i++) {
      const x = 9 + Math.floor(alea() * 15);
      const y = 9 + Math.floor(alea() * 15);
      m[y]![x] = !m[y]![x];
    }
    expect(decoderMatrice(m)).not.toBe(LIEN);
  });

  it('laisse un bloc propre intact', () => {
    const bloc = [0, 0, 0, 0];
    expect(corrigerBloc(bloc, 2)).toBe(true);
    expect(bloc).toEqual([0, 0, 0, 0]);
  });
});

describe('lireQR', () => {
  const m = matriceQR(LIEN);

  it('lit un code droit, net', () => {
    expect(lireQR(rendre(m, { w: 320, h: 320, coins: carre(160, 160, 41 * 6, 0) }))).toBe(LIEN);
  });

  it('lit un code tourne', () => {
    for (const deg of [17, 45, 90, 180, 250]) {
      const img = rendre(m, { w: 360, h: 360, coins: carre(180, 180, 41 * 5.5, (deg * Math.PI) / 180) });
      expect(lireQR(img), `${deg} degres`).toBe(LIEN);
    }
  });

  it('lit un code vu de biais', () => {
    const img = rendre(m, { w: 400, h: 360, coins: [[70, 40], [330, 70], [350, 320], [40, 300]] });
    expect(lireQR(img)).toBe(LIEN);
  });

  it('lit un code petit dans une grande image bruitee et mal eclairee', () => {
    const img = rendre(m, { w: 640, h: 480, coins: carre(400, 210, 41 * 3.2, 0.2), bruit: 30, eclairage: 70, graine: 5 });
    expect(lireQR(img)).toBe(LIEN);
  });

  it('lit un code flou et granuleux a 3,5 pixels par module', () => {
    const img = rendre(m, { w: 640, h: 480, coins: carre(250, 200, 41 * 3.5, 0.05), bruit: 40, graine: 2 });
    const flou = img.data.slice();
    for (let y = 1; y < img.height - 1; y++)
      for (let x = 1; x < img.width - 1; x++) {
        let t = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t += img.data[((y + dy) * img.width + x + dx) * 4]!;
        const i = (y * img.width + x) * 4;
        flou[i] = flou[i + 1] = flou[i + 2] = t / 9;
      }
    expect(lireQR({ ...img, data: flou })).toBe(LIEN);
  });

  it('lit, une image sur deux, un ecran tamise dans une salle sombre', () => {
    /* Mesure du 7 decembre 2026 sur le banc camera : ecran a 35 %, cadre du
       telephone a zero, grain du capteur de 28 niveaux. Sans lissage, rien
       ne sortait ; lissee, l'image se lit. */
    const img = rendre(m, { w: 720, h: 720, coins: carre(360, 340, 41 * 3.6, 0.08), clair: 70, fonce: 5, fond: 0, bruit: 14, graine: 4 });
    const flou = img.data.slice();
    for (let y = 1; y < img.height - 1; y++)
      for (let x = 1; x < img.width - 1; x++) {
        let t = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t += img.data[((y + dy) * img.width + x + dx) * 4]!;
        const i = (y * img.width + x) * 4;
        flou[i] = flou[i + 1] = flou[i + 2] = t / 9;
      }
    expect(lireQR({ ...img, data: flou }, true)).toBe(LIEN);
  });

  it('lit en moins de 60 ms une image de 720 pixels sans code, lissee ou non', () => {
    const alea = hasard(3);
    const data = new Uint8ClampedArray(720 * 720 * 4).map((_, i) => (i % 4 === 3 ? 255 : 90 + Math.floor(alea() * 40)));
    for (const adoucir of [false, true]) {
      const t0 = performance.now();
      expect(lireQR({ data, width: 720, height: 720 }, adoucir)).toBeNull();
      expect(performance.now() - t0).toBeLessThan(60);
    }
  });

  it('lit un code en miroir et un code en negatif', () => {
    expect(lireQR(rendre(m, { w: 320, h: 320, coins: carre(160, 160, 41 * 6, 0.1), miroir: true }))).toBe(LIEN);
    expect(lireQR(rendre(m, { w: 320, h: 320, coins: carre(160, 160, 41 * 6, 0.1), negatif: true }))).toBe(LIEN);
  });

  it('ne voit rien dans du bruit', () => {
    const alea = hasard(9);
    const data = new Uint8ClampedArray(200 * 200 * 4).map(() => Math.floor(alea() * 256));
    expect(lireQR({ data, width: 200, height: 200 })).toBeNull();
  });
});
