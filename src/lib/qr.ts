/* UN CODE QR, SANS DEPENDANCE. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Le billet n'a besoin que d'une chose : son lien, une cinquantaine de
 * caracteres (https://sonaa.ca/#/billet/ et 24 chiffres hexadecimaux). On
 * n'ecrit donc qu'une taille de code : la version 4, correction M, en mode
 * octet, soit 62 octets au plus. C'est assez pour le lien, et un code de
 * 33 modules se lit de loin sur un telephone mal eclaire.
 *
 * L'algorithme suit la norme ISO/IEC 18004 : donnees, Reed-Solomon sur
 * GF(256), placement en zigzag, choix du masque par penalites, format. */

//ms comment : Number of squares on a side
const TAILLE = 33;
//ms comment : Number of blocks
const BLOCS = 2;
//ms comment : Data in a block
const DONNEES_PAR_BLOC = 32;
//ms comment : Repair data in a block
const CORRECTION_PAR_BLOC = 18;
//ms comment : Data in the whole code
const CAPACITE = BLOCS * DONNEES_PAR_BLOC;
//ms comment : Longest text that fits, in bytes
export const QR_MAX_OCTETS = CAPACITE - 2;

//ms comment : Multiplies two numbers of the code
function mul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

//ms comment : Prepares the calculation of the repair data
function diviseur(degre: number): number[] {
  const r = new Array<number>(degre).fill(0);
  r[degre - 1] = 1;
  let racine = 1;
  for (let i = 0; i < degre; i++) {
    for (let j = 0; j < degre; j++) {
      r[j] = mul(r[j] ?? 0, racine);
      if (j + 1 < degre) r[j] = (r[j] ?? 0) ^ (r[j + 1] ?? 0);
    }
    racine = mul(racine, 0x02);
  }
  return r;
}

//ms comment : Calculates the repair data
function reste(donnees: readonly number[], div: readonly number[]): number[] {
  const r = new Array<number>(div.length).fill(0);
  for (const b of donnees) {
    const f = b ^ (r.shift() ?? 0);
    r.push(0);
    div.forEach((d, i) => {
      r[i] = (r[i] ?? 0) ^ mul(d, f);
    });
  }
  return r;
}

//ms comment : Turns the text into the data of the code
function motsDeCode(octets: readonly number[]): number[] {
  const bits: number[] = [];
  //ms comment : Adds some bits
  const pousser = (v: number, n: number): void => {
    for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1);
  };
  pousser(0b0100, 4);
  pousser(octets.length, 8);
  octets.forEach((o) => pousser(o, 8));
  pousser(0, Math.min(4, CAPACITE * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const donnees: number[] = [];
  for (let i = 0; i < bits.length; i += 8) donnees.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  for (let pad = 0xec; donnees.length < CAPACITE; pad ^= 0xec ^ 0x11) donnees.push(pad);

  const div = diviseur(CORRECTION_PAR_BLOC);
  const blocs = Array.from({ length: BLOCS }, (_, b) => donnees.slice(b * DONNEES_PAR_BLOC, (b + 1) * DONNEES_PAR_BLOC));
  const corrections = blocs.map((b) => reste(b, div));
  const sortie: number[] = [];
  for (let i = 0; i < DONNEES_PAR_BLOC; i++) blocs.forEach((b) => sortie.push(b[i] ?? 0));
  for (let i = 0; i < CORRECTION_PAR_BLOC; i++) corrections.forEach((c) => sortie.push(c[i] ?? 0));
  return sortie;
}

//ms comment : The squares of a code, true for black
type Grille = boolean[][];

//ms comment : Draws the marks that never change
function fonctions(): { m: Grille; f: Grille } {
  const m: Grille = Array.from({ length: TAILLE }, () => new Array<boolean>(TAILLE).fill(false));
  const f: Grille = Array.from({ length: TAILLE }, () => new Array<boolean>(TAILLE).fill(false));
  //ms comment : Sets one square
  const poser = (x: number, y: number, noir: boolean): void => {
    if (x < 0 || y < 0 || x >= TAILLE || y >= TAILLE) return;
    (m[y] as boolean[])[x] = noir;
    (f[y] as boolean[])[x] = true;
  };
  for (let i = 0; i < TAILLE; i++) {
    poser(6, i, i % 2 === 0);
    poser(i, 6, i % 2 === 0);
  }
  /* Les trois reperes, et leur bordure blanche. */
  for (const [cx, cy] of [[3, 3], [TAILLE - 4, 3], [3, TAILLE - 4]] as const) {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        poser(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
  }
  /* L'alignement de la version 4. */
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) poser(26 + dx, 26 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  /* Les zones du format, reservees ici, ecrites a la fin. */
  for (let i = 0; i < 9; i++) {
    if (i === 6) continue; /* la ligne de synchronisation reste */
    poser(8, i, false);
    poser(i, 8, false);
  }
  for (let i = 0; i < 8; i++) {
    poser(TAILLE - 1 - i, 8, false);
    poser(8, TAILLE - 1 - i, false);
  }
  poser(8, TAILLE - 8, true);
  return { m, f };
}

//ms comment : Writes the description of the code
function format(m: Grille, masque: number): void {
  const donnee = (0 << 3) | masque; /* correction M = 00 */
  let r = donnee;
  for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  const bits = ((donnee << 10) | r) ^ 0x5412;
  //ms comment : Reads one bit of it
  const b = (i: number): boolean => ((bits >>> i) & 1) !== 0;
  //ms comment : Sets one square
  const poser = (x: number, y: number, v: boolean): void => {
    (m[y] as boolean[])[x] = v;
  };
  for (let i = 0; i <= 5; i++) poser(8, i, b(i));
  poser(8, 7, b(6));
  poser(8, 8, b(7));
  poser(7, 8, b(8));
  for (let i = 9; i < 15; i++) poser(14 - i, 8, b(i));
  for (let i = 0; i < 8; i++) poser(TAILLE - 1 - i, 8, b(i));
  for (let i = 8; i < 15; i++) poser(8, TAILLE - 15 + i, b(i));
  poser(8, TAILLE - 8, true);
}

//ms comment : The eight ways to mix the squares
export const MASQUES: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

//ms comment : How hard a code is to read; lower is better
function penalite(m: Grille): number {
  let p = 0;
  //ms comment : Reads one square
  const at = (x: number, y: number): boolean => (m[y] as boolean[])[x] as boolean;
  /* Suites de cinq modules ou plus, en ligne et en colonne. */
  for (let sens = 0; sens < 2; sens++)
    for (let a = 0; a < TAILLE; a++) {
      let suite = 1;
      for (let b = 1; b < TAILLE; b++) {
        const v = sens ? at(a, b) : at(b, a);
        const avant = sens ? at(a, b - 1) : at(b - 1, a);
        if (v === avant) suite++;
        else {
          if (suite >= 5) p += suite - 2;
          suite = 1;
        }
      }
      if (suite >= 5) p += suite - 2;
    }
  /* Carres de deux sur deux. */
  for (let y = 0; y < TAILLE - 1; y++)
    for (let x = 0; x < TAILLE - 1; x++) {
      const c = at(x, y);
      if (c === at(x + 1, y) && c === at(x, y + 1) && c === at(x + 1, y + 1)) p += 3;
    }
  /* Motifs qui ressemblent a un repere. */
  const motif = [true, false, true, true, true, false, true];
  for (let a = 0; a < TAILLE; a++)
    for (let b = 0; b + 7 <= TAILLE; b++)
      for (let sens = 0; sens < 2; sens++) {
        if (!motif.every((v, i) => (sens ? at(a, b + i) : at(b + i, a)) === v)) continue;
        //ms comment : Whether a square is white or outside
        const blanc = (i: number): boolean => i < 0 || i >= TAILLE || !(sens ? at(a, i) : at(i, a));
        if ([1, 2, 3, 4].every((k) => blanc(b - k)) || [1, 2, 3, 4].every((k) => blanc(b + 6 + k))) p += 40;
      }
  /* Equilibre du noir et du blanc. */
  let noirs = 0;
  m.forEach((l) => l.forEach((v) => (noirs += v ? 1 : 0)));
  p += Math.floor(Math.abs(noirs * 20 - TAILLE * TAILLE * 10) / (TAILLE * TAILLE)) * 10;
  return p;
}

/** La grille du code QR de `texte` : `true` est un module noir, sans la
    marge blanche de quatre modules, que l'affichage ajoute. */
//ms comment : Makes the QR code of a text
export function matriceQR(texte: string): boolean[][] {
  const octets = [...new TextEncoder().encode(texte)];
  if (octets.length > QR_MAX_OCTETS) throw new Error('texte trop long pour le code QR');
  const mots = motsDeCode(octets);
  const { m: base, f } = fonctions();
  let i = 0;
  for (let droite = TAILLE - 1; droite >= 1; droite -= 2) {
    if (droite === 6) droite = 5;
    for (let v = 0; v < TAILLE; v++)
      for (let j = 0; j < 2; j++) {
        const x = droite - j;
        const montee = ((droite + 1) & 2) === 0;
        const y = montee ? TAILLE - 1 - v : v;
        if (!(f[y] as boolean[])[x] && i < mots.length * 8) {
          (base[y] as boolean[])[x] = (((mots[i >>> 3] ?? 0) >>> (7 - (i & 7))) & 1) !== 0;
          i++;
        }
      }
  }
  let meilleure: Grille | null = null;
  let score = Infinity;
  MASQUES.forEach((masque, k) => {
    const m = base.map((l, y) => l.map((v, x) => (!(f[y] as boolean[])[x] && masque(x, y) ? !v : v)));
    format(m, k);
    const s = penalite(m);
    if (s < score) {
      score = s;
      meilleure = m;
    }
  });
  return meilleure as unknown as boolean[][];
}
