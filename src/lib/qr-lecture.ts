/* LECTURE D'UN CODE QR, SANS DEPENDANCE. Voir docs/adr/ADR-129-billetterie.md.
 *
 * La porte lit les billets avec la camera du telephone. Chrome sur Android
 * sait le faire seul (BarcodeDetector) ; Safari sur iPhone, non. Ce module
 * lit donc lui-meme une image : seuil adaptatif, trois reperes, motif
 * d'alignement, projection, format, Reed-Solomon, segments. Il lit les
 * versions 1 a 10 aux quatre niveaux de correction ; nos billets sont en
 * version 4, niveau M (voir qr.ts).
 *
 * Le chemin suit la norme ISO/IEC 18004 et la facon de faire de ZXing,
 * ecrite de nouveau et reduite a ce dont la porte a besoin. */

import { MASQUES } from './qr';

//ms comment : An image
export interface ImageBrute {
  //ms comment : Its pixels
  data: Uint8ClampedArray | Uint8Array;
  //ms comment : Width
  width: number;
  //ms comment : Height
  height: number;
}

/* ---------- Corps de Galois GF(256), polynome 0x11d ---------- */

//ms comment : Powers, for the calculations of the QR codes
const EXP = new Uint8Array(512);
//ms comment : Logarithms, for the same
const LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255] as number;
}
//ms comment : Multiplies two numbers of the code
const mul = (a: number, b: number): number => (a && b ? (EXP[(LOG[a] as number) + (LOG[b] as number)] as number) : 0);
//ms comment : Inverse of a number of the code
const inv = (a: number): number => EXP[255 - (LOG[a] as number)] as number;

/* Polynomes, coefficient du plus haut degre en tete, sans zeros de tete. */
//ms comment : A polynomial, highest degree first
type Poly = number[];
//ms comment : Removes the zeros at the start
const norm = (p: Poly): Poly => {
  let i = 0;
  while (i < p.length - 1 && p[i] === 0) i++;
  return p.slice(i);
};
//ms comment : Degree of a polynomial
const deg = (p: Poly): number => p.length - 1;
//ms comment : One number of a polynomial
const coef = (p: Poly, d: number): number => p[p.length - 1 - d] ?? 0;
//ms comment : Whether a polynomial is zero
const nul = (p: Poly): boolean => p[0] === 0;
//ms comment : Adds two polynomials
function plus(a: Poly, b: Poly): Poly {
  if (nul(a)) return b;
  if (nul(b)) return a;
  const [petit, grand] = a.length < b.length ? [a, b] : [b, a];
  const r = grand.slice();
  const ecart = grand.length - petit.length;
  petit.forEach((c, i) => (r[i + ecart] = (r[i + ecart] as number) ^ c));
  return norm(r);
}
//ms comment : Multiplies a polynomial by one term
function foisMonome(p: Poly, d: number, c: number): Poly {
  if (c === 0 || nul(p)) return [0];
  return [...p.map((x) => mul(x, c)), ...new Array<number>(d).fill(0)];
}
//ms comment : Multiplies two polynomials
function fois(a: Poly, b: Poly): Poly {
  if (nul(a) || nul(b)) return [0];
  const r = new Array<number>(a.length + b.length - 1).fill(0);
  a.forEach((x, i) => b.forEach((y, j) => (r[i + j] = (r[i + j] as number) ^ mul(x, y))));
  return norm(r);
}
//ms comment : Value of a polynomial at a point
function evaluer(p: Poly, x: number): number {
  if (x === 0) return coef(p, 0);
  let r = 0;
  for (const c of p) r = mul(r, x) ^ c;
  return r;
}

/** Corrige un bloc Reed-Solomon en place. Faux si le bloc est perdu. */
//ms comment : Repairs a damaged block; false when it is lost
export function corrigerBloc(bloc: number[], nCorr: number): boolean {
  const synd = new Array<number>(nCorr).fill(0);
  let propre = true;
  for (let i = 0; i < nCorr; i++) {
    const s = evaluer(bloc, EXP[i] as number);
    synd[nCorr - 1 - i] = s;
    if (s) propre = false;
  }
  if (propre) return true;

  /* Algorithme d'Euclide : localisateur sigma et evaluateur omega. */
  let rDer: Poly = [1, ...new Array<number>(nCorr).fill(0)];
  let r: Poly = norm(synd);
  if (deg(rDer) < deg(r)) [rDer, r] = [r, rDer];
  let tDer: Poly = [0];
  let t: Poly = [1];
  while (2 * deg(r) >= nCorr) {
    const rAvant = rDer;
    const tAvant = tDer;
    rDer = r;
    tDer = t;
    if (nul(rDer)) return false;
    r = rAvant;
    let q: Poly = [0];
    const invTete = inv(coef(rDer, deg(rDer)));
    while (deg(r) >= deg(rDer) && !nul(r)) {
      const ecart = deg(r) - deg(rDer);
      const k = mul(coef(r, deg(r)), invTete);
      q = plus(q, foisMonome([1], ecart, k));
      r = plus(r, foisMonome(rDer, ecart, k));
    }
    t = plus(fois(q, tDer), tAvant);
    if (deg(r) >= deg(rDer)) return false;
  }
  const s0 = coef(t, 0);
  if (!s0) return false;
  const k0 = inv(s0);
  const sigma = fois(t, [k0]);
  const omega = fois(r, [k0]);

  /* Chien : les racines de sigma donnent les positions. */
  const nErr = deg(sigma);
  if (2 * nErr > nCorr) return false;
  const lieux: number[] = [];
  if (nErr === 1) lieux.push(coef(sigma, 1));
  else for (let i = 1; i < 256 && lieux.length < nErr; i++) if (evaluer(sigma, i) === 0) lieux.push(inv(i));
  if (lieux.length !== nErr) return false;

  /* Forney : la valeur de chaque erreur. */
  for (let i = 0; i < nErr; i++) {
    const li = lieux[i] as number;
    const xi = inv(li);
    let den = 1;
    for (let j = 0; j < nErr; j++) if (j !== i) den = mul(den, mul(lieux[j] as number, xi) ^ 1);
    if (!den) return false;
    const pos = bloc.length - 1 - (LOG[li] as number);
    if (pos < 0) return false;
    bloc[pos] = (bloc[pos] as number) ^ mul(evaluer(omega, xi), inv(den));
  }
  for (let i = 0; i < nCorr; i++) if (evaluer(bloc, EXP[i] as number)) return false;
  return true;
}

/* ---------- Structure d'un code, versions 1 a 10 ---------- */

/* Par version puis par niveau L, M, Q, H : [correction par bloc, blocs du
   groupe 1, donnees par bloc du groupe 1, blocs du groupe 2, donnees par
   bloc du groupe 2]. Table 9 de la norme. */
//ms comment : How the data is cut into blocks
type Structure = readonly [number, number, number, number, number];
//ms comment : How it is cut for every size of code
const STRUCTURES: readonly (readonly Structure[])[] = [
  [[7, 1, 19, 0, 0], [10, 1, 16, 0, 0], [13, 1, 13, 0, 0], [17, 1, 9, 0, 0]],
  [[10, 1, 34, 0, 0], [16, 1, 28, 0, 0], [22, 1, 22, 0, 0], [28, 1, 16, 0, 0]],
  [[15, 1, 55, 0, 0], [26, 1, 44, 0, 0], [18, 2, 17, 0, 0], [22, 2, 13, 0, 0]],
  [[20, 1, 80, 0, 0], [18, 2, 32, 0, 0], [26, 2, 24, 0, 0], [16, 4, 9, 0, 0]],
  [[26, 1, 108, 0, 0], [24, 2, 43, 0, 0], [18, 2, 15, 2, 16], [22, 2, 11, 2, 12]],
  [[18, 2, 68, 0, 0], [16, 4, 27, 0, 0], [24, 4, 19, 0, 0], [28, 4, 15, 0, 0]],
  [[20, 2, 78, 0, 0], [18, 4, 31, 0, 0], [18, 2, 14, 4, 15], [26, 4, 13, 1, 14]],
  [[24, 2, 97, 0, 0], [22, 2, 38, 2, 39], [22, 4, 18, 2, 19], [26, 4, 14, 2, 15]],
  [[30, 2, 116, 0, 0], [22, 3, 36, 2, 37], [20, 4, 16, 4, 17], [24, 4, 12, 4, 13]],
  [[18, 2, 68, 2, 69], [26, 4, 43, 1, 44], [24, 6, 19, 2, 20], [28, 6, 15, 2, 16]],
];
//ms comment : Places of the small marks for every size of code
const ALIGNEMENTS: readonly (readonly number[])[] = [
  [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
];
//ms comment : Largest size that can be read
const VERSION_MAX = STRUCTURES.length;

/* Le niveau ecrit dans le format (L=01, M=00, Q=11, H=10) vers l'ordre L, M, Q, H. */
//ms comment : Order of the levels of repair
const NIVEAU_DU_FORMAT = [1, 0, 3, 2] as const;

//ms comment : Every possible description of a code
const FORMATS: readonly number[] = Array.from({ length: 32 }, (_, d) => {
  let r = d;
  for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  return ((d << 10) | r) ^ 0x5412;
});

//ms comment : Counts the ones in a number
function bitsAUn(x: number): number {
  let n = 0;
  for (; x; x &= x - 1) n++;
  return n;
}

//ms comment : The squares of a code, true for black
type Grille = boolean[][];

//ms comment : Squares that hold no data
function zonesFixes(version: number): Grille {
  const n = 17 + 4 * version;
  const f: Grille = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  //ms comment : Marks a rectangle of them
  const marquer = (x0: number, y0: number, l: number, h: number): void => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) if (x >= 0 && y >= 0 && x < n && y < n) (f[y] as boolean[])[x] = true;
  };
  /* Reperes, separateurs, format et module noir. */
  marquer(0, 0, 9, 9);
  marquer(n - 8, 0, 8, 9);
  marquer(0, n - 8, 9, 8);
  marquer(6, 0, 1, n);
  marquer(0, 6, n, 1);
  const pos = ALIGNEMENTS[version - 1] as readonly number[];
  const dernier = pos[pos.length - 1];
  for (const a of pos)
    for (const b of pos) {
      if ((a === 6 && b === 6) || (a === 6 && b === dernier) || (a === dernier && b === 6)) continue;
      marquer(a - 2, b - 2, 5, 5);
    }
  if (version >= 7) {
    marquer(n - 11, 0, 3, 6);
    marquer(0, n - 11, 6, 3);
  }
  return f;
}

//ms comment : Reads the description of a code, or null
function lireFormat(m: Grille): { niveau: number; masque: number } | null {
  const n = m.length;
  //ms comment : One square as 1 or 0
  const at = (x: number, y: number): number => ((m[y] as boolean[])[x] ? 1 : 0);
  let a = 0;
  let b = 0;
  //ms comment : Adds a square to the first copy
  const poserA = (i: number, x: number, y: number): void => void (a |= at(x, y) << i);
  //ms comment : Adds a square to the second copy
  const poserB = (i: number, x: number, y: number): void => void (b |= at(x, y) << i);
  for (let i = 0; i <= 5; i++) poserA(i, 8, i);
  poserA(6, 8, 7);
  poserA(7, 8, 8);
  poserA(8, 7, 8);
  for (let i = 9; i < 15; i++) poserA(i, 14 - i, 8);
  for (let i = 0; i < 8; i++) poserB(i, n - 1 - i, 8);
  for (let i = 8; i < 15; i++) poserB(i, 8, n - 15 + i);
  let meilleur = -1;
  let distance = 4;
  FORMATS.forEach((c, d) => {
    const e = Math.min(bitsAUn(c ^ a), bitsAUn(c ^ b));
    if (e < distance) {
      distance = e;
      meilleur = d;
    }
  });
  if (meilleur < 0) return null;
  return { niveau: NIVEAU_DU_FORMAT[meilleur >>> 3] as number, masque: meilleur & 7 };
}

//ms comment : Signs of the short alphabet
const ALPHANUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

//ms comment : Reads the text in the data, or null
function segments(octets: readonly number[], version: number): string | null {
  let pos = 0;
  const total = octets.length * 8;
  //ms comment : Reads some bits
  const lire = (n: number): number => {
    if (pos + n > total) throw new Error('fin');
    let v = 0;
    for (let i = 0; i < n; i++, pos++) v = (v << 1) | (((octets[pos >>> 3] as number) >>> (7 - (pos & 7))) & 1);
    return v;
  };
  const grand = version >= 10;
  let texte = '';
  try {
    while (total - pos >= 4) {
      const mode = lire(4);
      if (mode === 0) break;
      if (mode === 1) {
        let reste = lire(grand ? 12 : 10);
        for (; reste >= 3; reste -= 3) {
          const v = lire(10);
          if (v > 999) return null;
          texte += String(v).padStart(3, '0');
        }
        if (reste === 2) {
          const v = lire(7);
          if (v > 99) return null;
          texte += String(v).padStart(2, '0');
        } else if (reste === 1) {
          const v = lire(4);
          if (v > 9) return null;
          texte += String(v);
        }
      } else if (mode === 2) {
        let reste = lire(grand ? 11 : 9);
        for (; reste >= 2; reste -= 2) {
          const v = lire(11);
          if (v >= 45 * 45) return null;
          texte += (ALPHANUM[Math.floor(v / 45)] as string) + (ALPHANUM[v % 45] as string);
        }
        if (reste === 1) {
          const v = lire(6);
          if (v >= 45) return null;
          texte += ALPHANUM[v] as string;
        }
      } else if (mode === 4) {
        const nb = lire(grand ? 16 : 8);
        const o = new Uint8Array(nb);
        for (let i = 0; i < nb; i++) o[i] = lire(8);
        texte += new TextDecoder('utf-8').decode(o);
      } else if (mode === 7) {
        /* ECI : on lit l'indicateur et on garde l'UTF-8. */
        const p = lire(8);
        if ((p & 0xc0) === 0x80) lire(8);
        else if ((p & 0xe0) === 0xc0) lire(16);
      } else if (mode === 3) lire(16);
      else if (mode === 5) continue;
      else if (mode === 9) lire(8);
      else return null;
    }
  } catch {
    return null;
  }
  return texte;
}

/** Le texte d'une grille deja echantillonnee (`true` = noir, sans marge). */
//ms comment : Reads the text of a clean code, or null
export function decoderMatrice(m: Grille): string | null {
  const n = m.length;
  if (n < 21 || (n - 17) % 4 !== 0) return null;
  const version = (n - 17) / 4;
  if (version > VERSION_MAX) return null;
  const format = lireFormat(m);
  if (!format) return null;
  const [nCorr, b1, d1, b2, d2] = (STRUCTURES[version - 1] as readonly Structure[])[format.niveau] as Structure;
  const nbBlocs = b1 + b2;
  const totalMots = b1 * (d1 + nCorr) + b2 * (d2 + nCorr);

  const f = zonesFixes(version);
  const masque = MASQUES[format.masque] as (x: number, y: number) => boolean;
  const mots: number[] = [];
  let octet = 0;
  let nb = 0;
  lecture: for (let droite = n - 1; droite >= 1; droite -= 2) {
    if (droite === 6) droite = 5;
    for (let v = 0; v < n; v++)
      for (let j = 0; j < 2; j++) {
        const x = droite - j;
        const y = ((droite + 1) & 2) === 0 ? n - 1 - v : v;
        if ((f[y] as boolean[])[x]) continue;
        const bit = (m[y] as boolean[])[x] !== masque(x, y);
        octet = (octet << 1) | (bit ? 1 : 0);
        if (++nb === 8) {
          mots.push(octet);
          octet = 0;
          nb = 0;
          if (mots.length === totalMots) break lecture;
        }
      }
  }
  if (mots.length !== totalMots) return null;

  /* Desentrelacement, puis correction bloc par bloc. */
  //ms comment : Length of a block
  const longueur = (b: number): number => (b < b1 ? d1 : d2);
  const blocs: number[][] = Array.from({ length: nbBlocs }, () => []);
  let k = 0;
  for (let i = 0; i < Math.max(d1, d2); i++) for (let b = 0; b < nbBlocs; b++) if (i < longueur(b)) (blocs[b] as number[]).push(mots[k++] as number);
  for (let i = 0; i < nCorr; i++) for (let b = 0; b < nbBlocs; b++) (blocs[b] as number[]).push(mots[k++] as number);
  const donnees: number[] = [];
  for (let b = 0; b < nbBlocs; b++) {
    const bloc = blocs[b] as number[];
    if (!corrigerBloc(bloc, nCorr)) return null;
    donnees.push(...bloc.slice(0, longueur(b)));
  }
  return segments(donnees, version);
}

/* ---------- De l'image a la grille ---------- */

//ms comment : A point
interface Point {
  //ms comment : From the left
  x: number;
  //ms comment : From the top
  y: number;
}
//ms comment : A big corner mark
interface Repere extends Point {
  //ms comment : Size of one square, in pixels
  module: number;
  //ms comment : Number of times it was seen
  vus: number;
}

/* Seuil adaptatif par blocs de 8 pixels, a la facon du HybridBinarizer de
   ZXing : chaque bloc prend la moyenne de ses 5 x 5 voisins, et un bloc
   sans contraste herite de ses voisins. 1 = noir. */
/* Moyenne 3 x 3, en deux passes (lignes puis colonnes). Le grain d'un
   capteur dans une salle sombre tombe d'un facteur trois ; un module de
   trois pixels ou plus y survit. */
//ms comment : Makes the image softer
function lisser(gris: Uint8Array, w: number, h: number): void {
  const t = new Uint16Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      t[i] = (gris[x > 0 ? i - 1 : i] as number) + (gris[i] as number) + (gris[x < w - 1 ? i + 1 : i] as number);
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      gris[i] = Math.round(((t[y > 0 ? i - w : i] as number) + (t[i] as number) + (t[y < h - 1 ? i + w : i] as number)) / 9);
    }
}

//ms comment : Turns the image into black and white
function binariser(img: ImageBrute, adoucir: boolean): Uint8Array {
  const { width: w, height: h, data } = img;
  const gris = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < w * h; i++, p += 4) gris[i] = ((data[p] as number) * 77 + (data[p + 1] as number) * 150 + (data[p + 2] as number) * 29) >> 8;
  if (adoucir) lisser(gris, w, h);
  const bin = new Uint8Array(w * h);
  const B = 8;
  if (w < 5 * B || h < 5 * B) {
    let s = 0;
    for (let i = 0; i < w * h; i++) s += gris[i] as number;
    const seuil = s / (w * h);
    for (let i = 0; i < w * h; i++) bin[i] = (gris[i] as number) <= seuil ? 1 : 0;
    return bin;
  }
  const bw = Math.ceil(w / B);
  const bh = Math.ceil(h / B);
  const sommes = new Float32Array(bw * bh);
  const mins = new Uint8Array(bw * bh);
  const ecarts = new Uint8Array(bw * bh);
  for (let by = 0; by < bh; by++)
    for (let bx = 0; bx < bw; bx++) {
      const x0 = Math.min(bx * B, w - B);
      const y0 = Math.min(by * B, h - B);
      let s = 0;
      let min = 255;
      let max = 0;
      for (let y = y0; y < y0 + B; y++)
        for (let x = x0; x < x0 + B; x++) {
          const g = gris[y * w + x] as number;
          s += g;
          if (g < min) min = g;
          if (g > max) max = g;
        }
      sommes[by * bw + bx] = s;
      mins[by * bw + bx] = min;
      ecarts[by * bw + bx] = max - min;
    }
  /* Un bloc est uniforme quand son ecart reste sous 24 niveaux, comme dans
     ZXing, ou sous le double du grain de l'image (l'ecart du quart des blocs
     les plus calmes) : le grain d'une camera de telephone depasse souvent 24
     sur un fond blanc. Plafond a 48 pour garder les codes peu contrastes.
     Le grain se mesure hors des blocs ecrases au noir (ou au blanc) : dans une
     salle sombre, le cadre du telephone est a zero, son grain est coupe en
     deux, et l'ecran tamise semblait alors trop granuleux pour etre uniforme. */
  const nonEcrases: number[] = [];
  for (let k = 0; k < ecarts.length; k++) {
    const min = mins[k] as number;
    if (min > 2 && min + (ecarts[k] as number) < 253) nonEcrases.push(ecarts[k] as number);
  }
  const tri = nonEcrases.length >= ecarts.length / 8 ? nonEcrases.sort((a, b) => a - b) : Array.from(ecarts).sort((a, b) => a - b);
  const ecartMin = Math.min(48, Math.max(24, 2 * (tri[Math.floor(tri.length / 4)] as number)));
  const noir = new Float32Array(bw * bh);
  for (let by = 0; by < bh; by++)
    for (let bx = 0; bx < bw; bx++) {
      const k = by * bw + bx;
      const min = mins[k] as number;
      let moy = (sommes[k] as number) / (B * B);
      if ((ecarts[k] as number) <= ecartMin) {
        moy = min / 2;
        if (by > 0 && bx > 0) {
          const voisins = ((noir[k - bw] as number) + 2 * (noir[k - 1] as number) + (noir[k - bw - 1] as number)) / 4;
          if (min < voisins) moy = voisins;
        }
      }
      noir[k] = moy;
    }
  for (let by = 0; by < bh; by++)
    for (let bx = 0; bx < bw; bx++) {
      const cx = Math.min(Math.max(bx, 2), bw - 3);
      const cy = Math.min(Math.max(by, 2), bh - 3);
      let s = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) s += noir[(cy + dy) * bw + cx + dx] as number;
      const seuil = s / 25;
      const x0 = Math.min(bx * B, w - B);
      const y0 = Math.min(by * B, h - B);
      for (let y = y0; y < y0 + B; y++) for (let x = x0; x < x0 + B; x++) bin[y * w + x] = (gris[y * w + x] as number) <= seuil ? 1 : 0;
    }
  return bin;
}

//ms comment : Widths of the five bands of a mark
type Bandes = [number, number, number, number, number];

//ms comment : Whether five bands look like a mark
function ratioRepere(c: Readonly<Bandes>): boolean {
  let total = 0;
  for (const v of c) {
    if (v === 0) return false;
    total += v;
  }
  if (total < 7) return false;
  /* Tolerance un peu plus large que ZXing (moitie d'un module) : a trois ou
     quatre pixels par module, le flou et le bruit deplacent souvent un bord
     d'un pixel entier. Le triangle et Reed-Solomon trient ensuite. */
  const m = total / 7;
  const e = m * 0.7;
  return (
    Math.abs(m - (c[0])) < e &&
    Math.abs(m - (c[1])) < e &&
    Math.abs(3 * m - c[2]) < 3 * e &&
    Math.abs(m - (c[3])) < e &&
    Math.abs(m - (c[4])) < e
  );
}

/* Recompte les cinq bandes d'un repere le long d'une colonne (vertical) ou
   d'une ligne, a partir d'un centre presume. Renvoie le centre corrige. */
//ms comment : Measures the bands again in another direction
function recouper(bin: Uint8Array, w: number, h: number, fixe: number, depart: number, max: number, totalAvant: number, vertical: boolean): number {
  const lim = vertical ? h : w;
  //ms comment : Whether a pixel is black
  const noir = (i: number): boolean => (vertical ? bin[i * w + fixe] : bin[fixe * w + i]) === 1;
  const c: Bandes = [0, 0, 0, 0, 0];
  let i = depart;
  while (i >= 0 && noir(i)) {
    c[2]++;
    i--;
  }
  if (i < 0) return NaN;
  while (i >= 0 && !noir(i) && (c[1]) <= max) {
    c[1]++;
    i--;
  }
  if (i < 0 || (c[1]) > max) return NaN;
  while (i >= 0 && noir(i) && (c[0]) <= max) {
    c[0]++;
    i--;
  }
  if ((c[0]) > max) return NaN;
  i = depart + 1;
  while (i < lim && noir(i)) {
    c[2]++;
    i++;
  }
  if (i === lim) return NaN;
  while (i < lim && !noir(i) && (c[3]) < max) {
    c[3]++;
    i++;
  }
  if (i === lim || (c[3]) >= max) return NaN;
  while (i < lim && noir(i) && (c[4]) < max) {
    c[4]++;
    i++;
  }
  if ((c[4]) >= max) return NaN;
  const total = c.reduce((a, b) => a + b, 0);
  if (5 * Math.abs(total - totalAvant) >= 2 * totalAvant) return NaN;
  return ratioRepere(c) ? i - c[4] - c[3] - c[2] / 2 : NaN;
}

//ms comment : Finds the corner marks
function chercherReperes(bin: Uint8Array, w: number, h: number): Repere[] {
  const liste: Repere[] = [];
  const pas = 1;
  //ms comment : Checks a possible mark
  const essayer = (c: Bandes, fin: number, y: number): boolean => {
    const total = c.reduce((a, b) => a + b, 0);
    const x0 = fin - c[4] - c[3] - c[2] / 2;
    const cy = recouper(bin, w, h, Math.floor(x0), y, c[2], total, true);
    if (Number.isNaN(cy)) return false;
    const cx = recouper(bin, w, h, Math.floor(cy), Math.floor(x0), c[2], total, false);
    if (Number.isNaN(cx)) return false;
    const module = total / 7;
    for (const r of liste) {
      if (Math.abs(cy - r.y) <= module && Math.abs(cx - r.x) <= module && (Math.abs(module - r.module) <= 1 || Math.abs(module - r.module) <= r.module)) {
        const n = r.vus + 1;
        r.x = (r.x * r.vus + cx) / n;
        r.y = (r.y * r.vus + cy) / n;
        r.module = (r.module * r.vus + module) / n;
        r.vus = n;
        return true;
      }
    }
    liste.push({ x: cx, y: cy, module, vus: 1 });
    return true;
  };
  for (let y = pas - 1; y < h; y += pas) {
    let c: Bandes = [0, 0, 0, 0, 0];
    let etat = 0;
    for (let x = 0; x < w; x++) {
      if (bin[y * w + x] === 1) {
        if (etat & 1) etat++;
        c[etat] = (c[etat] as number) + 1;
      } else if (etat & 1) c[etat] = (c[etat] as number) + 1;
      else if (etat === 4) {
        if (ratioRepere(c) && essayer(c, x, y)) {
          c = [0, 0, 0, 0, 0];
          etat = 0;
        } else {
          c = [c[2], c[3], c[4], 1, 0];
          etat = 3;
        }
      } else {
        etat++;
        c[etat] = (c[etat] as number) + 1;
      }
    }
    if (etat === 4 && ratioRepere(c)) essayer(c, w, y);
  }
  return liste;
}

//ms comment : Distance between two points
const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

/* Les meilleurs trios de reperes : tailles proches, triangle rectangle
   isocele. Chaque trio revient ordonne : haut gauche, haut droit, bas gauche. */
//ms comment : Best groups of three marks
function trios(liste: Repere[]): [Repere, Repere, Repere][] {
  let c = liste.filter((r) => r.vus >= 2);
  if (c.length < 3) c = liste.slice();
  c.sort((a, b) => b.vus - a.vus);
  c = c.slice(0, 12);
  const notes: { t: [Repere, Repere, Repere]; e: number }[] = [];
  for (let i = 0; i < c.length; i++)
    for (let j = i + 1; j < c.length; j++)
      for (let k = j + 1; k < c.length; k++) {
        const a = c[i] as Repere;
        const b = c[j] as Repere;
        const d = c[k] as Repere;
        const tailles = [a.module, b.module, d.module];
        const tMin = Math.min(...tailles);
        const tMax = Math.max(...tailles);
        if (tMax > 1.6 * tMin) continue;
        const cotes = [
          { l: dist(b, d), coin: a, autres: [b, d] },
          { l: dist(a, d), coin: b, autres: [a, d] },
          { l: dist(a, b), coin: d, autres: [a, b] },
        ].sort((x, y) => x.l - y.l);
        const [s0, s1, s2] = cotes as [(typeof cotes)[0], (typeof cotes)[0], (typeof cotes)[0]];
        const moy = (a.module + b.module + d.module) / 3;
        if (s0.l < 12 * moy) continue;
        const hyp = Math.hypot(s0.l, s1.l);
        const e = Math.abs(s1.l - s0.l) / s1.l + Math.abs(s2.l - hyp) / hyp + (tMax - tMin) / tMax / 2;
        if (e > 0.6) continue;
        const coin = s2.coin;
        let [p, q] = s2.autres as [Repere, Repere];
        const croix = (p.x - coin.x) * (q.y - coin.y) - (p.y - coin.y) * (q.x - coin.x);
        if (croix < 0) [p, q] = [q, p];
        notes.push({ t: [coin, p, q], e });
      }
  return notes.sort((x, y) => x.e - y.e).slice(0, 3).map((n) => n.t);
}

/* Homographie qui envoie quatre points (u, v) de la grille sur quatre points
   de l'image : systeme lineaire 8 x 8, pivot partiel. */
//ms comment : Finds how to go from the code to the image
function homographie(src: readonly [number, number][], dst: readonly Point[]): ((u: number, v: number) => Point) | null {
  const a: number[][] = [];
  src.forEach(([u, v], i) => {
    const { x, y } = dst[i] as Point;
    a.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x]);
    a.push([0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  });
  for (let col = 0; col < 8; col++) {
    let piv = col;
    for (let r = col + 1; r < 8; r++) if (Math.abs((a[r] as number[])[col] as number) > Math.abs((a[piv] as number[])[col] as number)) piv = r;
    if (Math.abs((a[piv] as number[])[col] as number) < 1e-9) return null;
    [a[col], a[piv]] = [a[piv] as number[], a[col] as number[]];
    const lp = a[col] as number[];
    for (let r = 0; r < 8; r++) {
      if (r === col) continue;
      const lr = a[r] as number[];
      const f = (lr[col] as number) / (lp[col] as number);
      for (let k = col; k < 9; k++) lr[k] = (lr[k] as number) - f * (lp[k] as number);
    }
  }
  const hh = a.map((l, i) => (l[8] as number) / (l[i] as number));
  const [h0, h1, h2, h3, h4, h5, h6, h7] = hh as [number, number, number, number, number, number, number, number];
  return (u, v) => {
    const z = h6 * u + h7 * v + 1;
    return { x: (h0 * u + h1 * v + h2) / z, y: (h3 * u + h4 * v + h5) / z };
  };
}

/* Le motif d'alignement en bas a droite : on essaie chaque point d'une
   fenetre autour de l'estimation et on garde celui dont le centre est noir,
   l'anneau interieur blanc et l'anneau exterieur noir. */
//ms comment : Finds the small mark at the bottom right
function chercherAlignement(bin: Uint8Array, w: number, h: number, est: Point, ex: Point, ey: Point, module: number): Point | null {
  //ms comment : Whether a pixel is black
  const noir = (x: number, y: number): boolean => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    return xi >= 0 && yi >= 0 && xi < w && yi < h && bin[yi * w + xi] === 1;
  };
  const motif: [number, number, boolean][] = [];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) motif.push([dx, dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1]);
  const rayon = 7 * module;
  const pas = Math.max(1, module / 3);
  let meilleur: Point | null = null;
  let note = -1;
  for (let oy = -rayon; oy <= rayon; oy += pas)
    for (let ox = -rayon; ox <= rayon; ox += pas) {
      const cx = est.x + ox;
      const cy = est.y + oy;
      let n = 0;
      for (const [dx, dy, attendu] of motif) if (noir(cx + dx * ex.x + dy * ey.x, cy + dx * ex.y + dy * ey.y) === attendu) n++;
      const s = n - Math.hypot(ox, oy) / (rayon * 4);
      if (n >= 23 && s > note) {
        note = s;
        meilleur = { x: cx, y: cy };
      }
    }
  if (!meilleur) return null;
  /* Recentrer sur la tache noire du milieu. */
  const { x, y } = meilleur;
  let g = x;
  let d = x;
  while (noir(g - 1, y) && x - g < module * 1.5) g--;
  while (noir(d + 1, y) && d - x < module * 1.5) d++;
  let hh = y;
  let b = y;
  while (noir(x, hh - 1) && y - hh < module * 1.5) hh--;
  while (noir(x, b + 1) && b - y < module * 1.5) b++;
  return { x: (g + d + 1) / 2, y: (hh + b + 1) / 2 };
}

//ms comment : Flips a code
function transposer(m: Grille): Grille {
  return m.map((l, y) => l.map((_, x) => (m[x] as boolean[])[y] as boolean));
}

//ms comment : Reads the code between three marks, or null
function lireTrio(bin: Uint8Array, w: number, h: number, [hg, hd, bg]: [Repere, Repere, Repere]): string | null {
  const module = (hg.module + hd.module + bg.module) / 3;
  const estimee = Math.round((dist(hg, hd) + dist(hg, bg)) / 2 / module) + 7;
  const v0 = Math.round((estimee - 17) / 4);
  for (const version of [v0, v0 + 1, v0 - 1]) {
    if (version < 1 || version > VERSION_MAX) continue;
    const n = 17 + 4 * version;
    const ex = { x: (hd.x - hg.x) / (n - 7), y: (hd.y - hg.y) / (n - 7) };
    const ey = { x: (bg.x - hg.x) / (n - 7), y: (bg.y - hg.y) / (n - 7) };
    //ms comment : Place of a square, when the code is flat
    const affine = (u: number, v: number): Point => ({ x: hg.x + (u - 3.5) * ex.x + (v - 3.5) * ey.x, y: hg.y + (u - 3.5) * ex.y + (v - 3.5) * ey.y });
    const coins: [number, number][] = [[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5]];
    const points: Point[] = [hg, hd, bg];
    const essais: { uv: number; p: Point }[] = [];
    if (version === 1) essais.push({ uv: n - 3.5, p: affine(n - 3.5, n - 3.5) });
    else {
      const est = affine(n - 6.5, n - 6.5);
      const trouve = chercherAlignement(bin, w, h, est, ex, ey, module);
      if (trouve) essais.push({ uv: n - 6.5, p: trouve });
      essais.push({ uv: n - 6.5, p: est });
    }
    for (const { uv, p } of essais) {
      const t = homographie([...coins, [uv, uv]], [...points, p]);
      if (!t) continue;
      const m: Grille = [];
      for (let y = 0; y < n; y++) {
        const ligne: boolean[] = [];
        for (let x = 0; x < n; x++) {
          const q = t(x + 0.5, y + 0.5);
          const xi = Math.floor(q.x);
          const yi = Math.floor(q.y);
          ligne.push(xi >= 0 && yi >= 0 && xi < w && yi < h && bin[yi * w + xi] === 1);
        }
        m.push(ligne);
      }
      const texte = decoderMatrice(m) ?? decoderMatrice(transposer(m));
      if (texte !== null) return texte;
    }
  }
  return null;
}

//ms comment : Tries every group of marks
function chercher(bin: Uint8Array, w: number, h: number): string | null {
  for (const trio of trios(chercherReperes(bin, w, h))) {
    const texte = lireTrio(bin, w, h, trio);
    if (texte !== null) return texte;
  }
  return null;
}

/** Le texte du premier code QR trouve dans une image RGBA (celle de
    `getImageData`), ou null. Essaie aussi le code en negatif. */
/** `adoucir` : lisser l'image avant de la lire. Utile dans le noir (grain
    fort), nuisible sur un code net et minuscule : la porte alterne, une
    image sur deux. */
//ms comment : Finds and reads the first code of an image, or null
export function lireQR(image: ImageBrute, adoucir = false): string | null {
  const { width: w, height: h } = image;
  if (w < 21 || h < 21 || image.data.length < w * h * 4) return null;
  const bin = binariser(image, adoucir);
  const texte = chercher(bin, w, h);
  if (texte !== null) return texte;
  for (let i = 0; i < bin.length; i++) bin[i] = bin[i] ? 0 : 1;
  return chercher(bin, w, h);
}
