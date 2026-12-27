/* LES POCHETTES QUE SONAA DESSINE. Voir docs/adr/ADR-144-tracks.md.
 *
 * Mika, le 26 decembre 2026 : « mettre un cover ou meme le generer eux meme
 * avec un assistant, qui design un truc aux couleurs de retro ».
 *
 * RIEN NE PART SUR UN SERVEUR : tout est calcule ici, a plat, dans la
 * grammaire des affiches du site (design/AfficheDePage.tsx) et ses couleurs.
 * Une pochette est une graine : la meme graine refait la meme image.
 *
 * SONAA STUDIO DESSINE LES MEMES (src/sonaa/Cover.cpp de son depot) : memes
 * figures, memes noms, memes couleurs. Une figure de plus va des deux cotes. */

//ms comment : Every shape that can be drawn
export const FIGURES = ['soleil', 'ruban', 'arches', 'vagues', 'disque', 'rayons', 'collines', 'fleur', 'colonnes', 'tunnel', 'globe', 'virages'] as const;
//ms comment : One of those shapes
export type Figure = (typeof FIGURES)[number];

/* Les cinq fonds, et les sept couleurs que chacun laisse bien lire. Jamais un
   aplat jaune en fond, jamais un gris neutre (Mika). */
//ms comment : The backgrounds and the colours that go with them
export const FONDS = {
  brun: { fond: '#211710', encre: '#f1faee', bandes: ['#ff7a00', '#ffa031', '#ffc857', '#f1faee', '#a9b572', '#2a9d8f', '#264653'] },
  nuit: { fond: '#16303b', encre: '#f1faee', bandes: ['#ff7a00', '#ffa031', '#ffc857', '#f1faee', '#a9b572', '#2a9d8f', '#c8431b'] },
  sapin: { fond: '#17443c', encre: '#f1faee', bandes: ['#ff7a00', '#ffa031', '#ffc857', '#f1faee', '#a9b572', '#0d2f2a', '#c8431b'] },
  creme: { fond: '#f0dfb9', encre: '#211710', bandes: ['#ff7a00', '#ffa031', '#c8431b', '#211710', '#a9b572', '#2a9d8f', '#264653'] },
  orange: { fond: '#d9540f', encre: '#fff3dc', bandes: ['#211710', '#7c2410', '#ffa031', '#ffc857', '#f1faee', '#2a9d8f', '#264653'] },
} as const;
//ms comment : One of those backgrounds
export type Fond = keyof typeof FONDS;
//ms comment : Names of the backgrounds
export const NOMS_DES_FONDS = Object.keys(FONDS) as Fond[];

//ms comment : A cover, before it is drawn
export interface Pochette {
  //ms comment : Number that starts the random draw
  readonly graine: number;
  //ms comment : Its shape
  readonly figure: Figure;
  //ms comment : Its background
  readonly fond: Fond;
}

/** Un tirage qui se refait : la meme graine rend la meme suite. */
//ms comment : Makes random numbers that can be made again
export function hasard(graine: number): () => number {
  let a = graine >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), a | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/* CE QUE LES MOTS APPELLENT, en francais et en anglais. L'assistant lit la
   phrase, garde les figures et les fonds qu'elle nomme, et tire le reste. */
//ms comment : Words that call each shape
const MOTS_FIGURES: Readonly<Record<Figure, RegExp>> = {
  soleil: /soleil|couche|coucher|aube|aurore|\bete\b|plage|sun|dawn|dusk|summer|beach|chaud|warm/,
  ruban: /ruban|route|voyage|chemin|\bflow|road|trip|ribbon|glisse|roule|groov/,
  arches: /arche|porte|temple|ville|palais|desert|maroc|arch|gate|city|palace|eglise|church/,
  vagues: /vague|\bmer\b|ocean|\beau\b|marin|bleu|wave|\bsea\b|water|blue|liquid|nage|swim/,
  disque: /disque|vinyle|platine|\bdj\b|record|vinyl|club|disco|house/,
  rayons: /rayon|eclair|\bfeu\b|explos|energie|lumiere|\bray|light|\bfire|energy|burst|laser|strobe|rave/,
  collines: /colline|montagne|foret|campagne|paysage|terre|horizon|hill|mountain|forest|land|nature|folk/,
  fleur: /fleur|jardin|printemps|amour|douce?\b|tendre|flower|garden|spring|love|soft|sweet|coeur|heart/,
  colonnes: /machine|usine|robot|beton|industri|techno|immeuble|factory|concrete|tower|metal|dur\b|hard/,
  tunnel: /tunnel|transe|hypno|spirale|profond|reve|trance|deep|dream|dark|sombre|cave|minimal|acid/,
  globe: /monde|planete|globe|espace|etoile|lune|cosmi|world|planet|space|star|moon|ambient/,
  virages: /virage|serpent|labyrinthe|funk|basse|bass|snake|maze|bend|danse|dance|jungle|break/,
};
//ms comment : Words that call each background
const MOTS_FONDS: Readonly<Record<Fond, RegExp>> = {
  brun: /brun|terre|\bbois\b|cafe|desert|sombre|\bdark|brown|wood|earth|coffee|cave/,
  nuit: /nuit|minuit|bleu|\bmer\b|lune|espace|etoile|ocean|night|midnight|blue|\bsea\b|moon|space|star/,
  sapin: /sapin|foret|\bvert|jungle|jardin|pine|forest|green|garden/,
  creme: /creme|jour|clair|matin|douce?\b|sable|papier|cream|\bday|light|morning|soft|sand|paper/,
  orange: /orange|\bfeu\b|chaud|\bete\b|soleil|fire|\bhot|warm|summer|rouge|\bred\b|energie|energy/,
};
//ms comment : Text without accents nor capital letters
const sansAccent = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

//ms comment : Finds the shapes and backgrounds asked in a sentence
export function lirePhrase(phrase: string): { readonly figures: Figure[]; readonly fonds: Fond[] } {
  const p = sansAccent(phrase);
  return {
    figures: FIGURES.filter((f) => MOTS_FIGURES[f].test(p)),
    fonds: NOMS_DES_FONDS.filter((f) => MOTS_FONDS[f].test(p)),
  };
}

/** Des propositions toutes differentes : ce que la phrase et les choix
    demandent d'abord, puis ce que le hasard y ajoute. */
//ms comment : Offers covers that are all different
export function proposer(graine: number, n: number, phrase: string, figure: Figure | null, fond: Fond | null): Pochette[] {
  const h = hasard(graine);
  const lu = lirePhrase(phrase);
  //ms comment : Mixes a list
  const melanger = <T,>(l: readonly T[]): T[] => l.map((x) => [h(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  //ms comment : What was asked, or everything in a random order
  const suite = <T,>(voulus: readonly T[], tous: readonly T[]): T[] => (voulus.length ? voulus : melanger(tous)) as T[];
  const figures = suite(figure ? [figure] : lu.figures, FIGURES);
  const fonds = suite(fond ? [fond] : lu.fonds, NOMS_DES_FONDS);
  return Array.from({ length: n }, (_, i) => ({
    graine: Math.floor(h() * 4294967295),
    figure: figures[i % figures.length] as Figure,
    fond: fonds[(i + Math.floor(i / figures.length)) % fonds.length] as Fond,
  }));
}

/* ═══ LE DESSIN ═══ Tout est dans un carre de 1000. */
//ms comment : A full turn
const TOUR = Math.PI * 2;
//ms comment : Short name for the drawing surface
type C = CanvasRenderingContext2D;

/* Une figure entiere se pose au-dessus du titre ; les autres sortent du cadre
   de toute facon, et le titre n'en coupe qu'un bout. */
//ms comment : Shapes that are placed above the title
const ENTIERES: ReadonlySet<Figure> = new Set(['soleil', 'disque', 'fleur', 'globe']);

/** `bas` : la part du bas que le titre couvrira, de 0 a 1. */
//ms comment : Draws a cover without its title
function dessiner(ctx: C, p: Pochette, cote: number, bas = 0): void {
  const { fond, bandes } = FONDS[p.fond];
  const h = hasard(p.graine);
  //ms comment : Random number between two values
  const entre = (a: number, b: number): number => a + (b - a) * h();
  //ms comment : Random choice in a list
  const parmi = <T,>(l: readonly T[]): T => l[Math.min(l.length - 1, Math.floor(h() * l.length))] as T;
  /* Les sept couleurs dans l'ordre du ruban, prises d'un bout ou de l'autre :
     toujours le meme voisinage, jamais un arlequin. */
  const de = Math.floor(h() * 7);
  const sens = h() < 0.5 ? 1 : -1;
  //ms comment : Colour of a band
  const c = (k: number): string => bandes[(((de + sens * k) % 7) + 7) % 7] as string;
  //ms comment : Draws a disc
  const rond = (x: number, y: number, r: number, k: number | null): void => {
    if (r <= 0) return;
    ctx.fillStyle = k === null ? fond : c(k);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TOUR);
    ctx.fill();
  };
  //ms comment : Draws a thick line
  const bande = (k: number, e: number, tracer: () => void): void => {
    ctx.strokeStyle = c(k);
    ctx.lineWidth = e + 1.5;
    ctx.beginPath();
    tracer();
    ctx.stroke();
  };

  ctx.save();
  ctx.scale(cote / 1000, cote / 1000);
  ctx.beginPath();
  ctx.rect(0, 0, 1000, 1000);
  ctx.clip();
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, 1000, 1000);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  if (bas > 0 && ENTIERES.has(p.figure)) {
    ctx.translate(500 * bas, 0);
    ctx.scale(1 - bas, 1 - bas);
  }
  if (h() < 0.5) {
    ctx.translate(1000, 0);
    ctx.scale(-1, 1);
  }

  switch (p.figure) {
    case 'soleil': {
      const x = entre(380, 620);
      const y = entre(560, 660);
      const r = entre(330, 430);
      const n = parmi([5, 6, 7]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 1000, y);
      ctx.clip();
      for (let k = 0; k < n; k++) rond(x, y, r * (1 - k / n), k);
      ctx.restore();
      /* le reflet, qui se resserre en descendant */
      for (let k = 0; k < 7; k++) {
        const l = r * (1 - k * 0.11);
        ctx.fillStyle = c(k);
        ctx.fillRect(x - l, y + 16 + k * 56, l * 2, 42 - k * 4);
      }
      break;
    }
    case 'ruban': {
      const e = entre(52, 66);
      const x = entre(330, 480);
      const haut = entre(360, 470);
      const r = entre(230, 260);
      for (let k = 0; k < 7; k++) {
        const d = (k - 3) * e;
        bande(k, e, () => {
          ctx.moveTo(x - r + d - 60, 1100);
          ctx.lineTo(x - r + d - 60, haut);
          ctx.arc(x - 60, haut, r - d, Math.PI, 0, false);
          ctx.arc(x - 60 + 2 * r, haut, r + d, Math.PI, 0, true);
          ctx.lineTo(x - 60 + 3 * r + d, -100);
        });
      }
      break;
    }
    case 'arches': {
      const n = parmi([1, 2, 3]);
      const l = 1000 / n;
      for (let i = 0; i < n; i++) {
        const haut = entre(120, n === 1 ? 240 : 480);
        const m = n === 1 ? 7 : n === 2 ? 5 : 4;
        const g = n === 1 ? 90 : 14;
        for (let k = 0; k < m; k++) {
          const w = (l - 2 * g) * (1 - k / (m + 0.35));
          const cx = i * l + l / 2;
          const y = haut + ((l - 2 * g) - w) / 2;
          ctx.fillStyle = c(k + i * 2);
          ctx.beginPath();
          ctx.moveTo(cx - w / 2, 1001);
          ctx.lineTo(cx - w / 2, y + w / 2);
          ctx.arc(cx, y + w / 2, w / 2, Math.PI, 0, false);
          ctx.lineTo(cx + w / 2, 1001);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case 'vagues': {
      const a = entre(50, 105);
      const l = entre(420, 700);
      const y0 = entre(330, 430);
      const phase = entre(0, l);
      if (h() < 0.7) rond(entre(250, 750), entre(200, 290), entre(110, 160), 3);
      for (let k = 0; k < 7; k++) {
        const y = y0 + k * 96;
        ctx.fillStyle = c(k + 4);
        ctx.beginPath();
        ctx.moveTo(-10, 1010);
        for (let x = -10; x <= 1010; x += 10) ctx.lineTo(x, y + a * (1 - k * 0.08) * Math.sin(((x + phase + k * l * 0.17) / l) * TOUR));
        ctx.lineTo(1010, 1010);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'disque': {
      const x = parmi([500, entre(620, 760)]);
      const y = parmi([500, entre(560, 700)]);
      const r = x === 500 && y === 500 ? entre(400, 440) : entre(480, 620);
      for (let k = 0; k < 7; k++) rond(x, y, r * (1 - k * 0.125), k);
      rond(x, y, r * 0.05, null);
      break;
    }
    case 'rayons': {
      const x = entre(300, 700);
      const y = parmi([entre(420, 560), 1000]);
      const n = parmi([14, 21, 28]);
      const debut = entre(0, 1);
      for (let k = 0; k < n; k++) {
        if (n === 28 && k % 2) continue;
        ctx.fillStyle = c(k % 14 < 7 ? k % 7 : 6 - (k % 7));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, 1600, ((k + debut) / n) * TOUR, ((k + debut + (n === 14 ? 0.62 : 1)) / n) * TOUR + 0.002);
        ctx.closePath();
        ctx.fill();
      }
      const r = entre(150, 210);
      rond(x, y, r + 34, null);
      for (let k = 0; k < 4; k++) rond(x, y, r * (1 - k * 0.25), k);
      break;
    }
    case 'collines': {
      const r = entre(150, 210);
      const x = entre(250, 750);
      const y = entre(270, 350);
      for (let k = 0; k < 4; k++) rond(x, y, r * (1 - k * 0.24), k);
      for (let k = 0; k < 5; k++) {
        const cx = entre(60, 940);
        const l = entre(620, 900);
        const haut = 470 + k * 108;
        ctx.fillStyle = c(k + 4 > 6 ? k - 3 : k + 4);
        ctx.beginPath();
        ctx.ellipse(cx, haut + 420, l, 420, 0, 0, TOUR);
        ctx.fill();
        ctx.fillRect(0, haut + 260, 1000, 800);
      }
      break;
    }
    case 'fleur': {
      const n = parmi([6, 8, 10, 12]);
      const tour = entre(0, 1);
      const etages = parmi([3, 4]);
      for (let k = 0; k < etages; k++) {
        const loin = 270 - k * 62;
        const long = 200 - k * 34;
        const large = ((TOUR * loin) / n) * (n > 9 ? 0.5 : 0.44);
        ctx.fillStyle = c(k);
        for (let i = 0; i < n; i++) {
          const a = ((i + tour + (k % 2) / 2) / n) * TOUR;
          ctx.beginPath();
          ctx.ellipse(500 + Math.cos(a) * loin, 500 + Math.sin(a) * loin, long, large, a, 0, TOUR);
          ctx.fill();
        }
      }
      rond(500, 500, 118, etages);
      rond(500, 500, 70, etages + 1);
      break;
    }
    case 'colonnes': {
      const n = parmi([5, 7, 9]);
      const l = 1000 / n;
      for (let i = 0; i < n; i++) {
        const haut = entre(140, 700);
        const m = 3;
        for (let k = 0; k < m; k++) {
          const y = haut + k * entre(80, 150);
          ctx.fillStyle = c(i + k * 2);
          ctx.beginPath();
          ctx.moveTo(i * l + 5, 1001);
          ctx.lineTo(i * l + 5, y + l / 2);
          ctx.arc(i * l + l / 2, y + l / 2, l / 2 - 5, Math.PI, 0, false);
          ctx.lineTo((i + 1) * l - 5, 1001);
          ctx.closePath();
          ctx.fill();
        }
      }
      break;
    }
    case 'tunnel': {
      const n = 13;
      const tourne = entre(0.06, 0.17) * parmi([-1, 1]);
      const cotes = parmi([3, 4, 5, 6]);
      const x = entre(420, 580);
      const y = entre(420, 580);
      for (let k = 0; k < n; k++) {
        const r = 1000 * Math.pow(0.79, k);
        ctx.fillStyle = k === n - 1 ? fond : c(k);
        ctx.beginPath();
        for (let i = 0; i < cotes; i++) {
          const a = k * tourne + ((i + 0.5) / cotes) * TOUR;
          ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case 'globe': {
      const r = entre(350, 400);
      ctx.save();
      ctx.translate(500, 500);
      ctx.rotate(entre(-0.6, 0.6));
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = c(k);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * (1 - k * 0.147), r, 0, 0, TOUR);
        ctx.fill();
      }
      ctx.fillStyle = fond;
      for (const y of [-0.56, -0.2, 0.2, 0.56]) ctx.fillRect(-r - 20, y * r - 6, 2 * r + 40, 12);
      ctx.restore();
      break;
    }
    case 'virages': {
      const n = 5;
      const e = entre(36, 44);
      const r = 166;
      const y0 = entre(150, 210);
      for (let k = 0; k < n; k++) {
        const d = (k - (n - 1) / 2) * e;
        bande(k, e, () => {
          ctx.moveTo(-60, y0 + d);
          let y = y0;
          let droite = true;
          for (let i = 0; i < 3; i++) {
            const x = droite ? 720 : 280;
            const rr = droite ? r - d : r + d;
            const s = droite ? 1 : -1;
            ctx.lineTo(x, y + s * d);
            ctx.arc(x, y + r, rr, -Math.PI / 2, Math.PI / 2, !droite);
            y += 2 * r;
            droite = !droite;
          }
          ctx.lineTo(-60, y - d);
        });
      }
      break;
    }
  }
  ctx.restore();
}

/* LE TITRE, SUR UNE BANDE PLEINE EN BAS : une lettre posee sur sept couleurs
   ne se lit pas. La police est celle des titres du site. */
//ms comment : Font of the title
const POLICE_TITRE = "Caprasimo, 'Sonaa Titre Ext', Georgia, serif";
//ms comment : Font of the artist
const POLICE_NOTE = "'Google Sans', 'Google Sans Ext', system-ui, sans-serif";

/** La pochette entiere : le dessin, et le titre s'il y en a un. */
//ms comment : Draws the whole cover, with its title
export function composer(ctx: C, p: Pochette, cote: number, titre: string, artiste: string): void {
  if (!titre.trim()) return dessiner(ctx, p, cote);
  const { fond, encre } = FONDS[p.fond];
  const marge = cote * 0.06;
  const large = cote - 2 * marge;
  /* la taille qui tient en deux lignes au plus */
  let taille = cote * 0.115;
  let lignes: string[] = [];
  for (; taille > cote * 0.045; taille *= 0.93) {
    ctx.font = `400 ${taille}px ${POLICE_TITRE}`;
    lignes = [];
    let courante = '';
    for (const mot of titre.trim().split(/\s+/)) {
      const essai = courante ? `${courante} ${mot}` : mot;
      if (courante && ctx.measureText(essai).width > large) {
        lignes.push(courante);
        courante = mot;
      } else courante = essai;
    }
    if (courante) lignes.push(courante);
    if (lignes.length <= 2 && lignes.every((l) => ctx.measureText(l).width <= large)) break;
  }
  lignes = lignes.slice(0, 2);
  const pas = taille * 1.02;
  const note = artiste.trim() ? cote * 0.04 : 0;
  const haut = marge * 1.5 + lignes.length * pas + (note ? note * 1.5 : 0);
  dessiner(ctx, p, cote, haut / cote);
  ctx.fillStyle = fond;
  ctx.fillRect(0, cote - haut, cote, haut);
  ctx.fillStyle = encre;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `400 ${taille}px ${POLICE_TITRE}`;
  lignes.forEach((l, i) => ctx.fillText(l, marge, cote - haut + marge * 0.62 + pas * (i + 0.82), large));
  if (note) {
    ctx.font = `500 ${note}px ${POLICE_NOTE}`;
    ctx.fillText(artiste.trim(), marge, cote - marge * 0.78, large);
  }
}

/** La pochette en fichier, prete a deposer : 1200 px, WebP. */
//ms comment : Makes the picture file of a cover
export async function fabriquer(p: Pochette, titre: string, artiste: string): Promise<File> {
  const cote = 1200;
  const toile = document.createElement('canvas');
  toile.width = cote;
  toile.height = cote;
  const ctx = toile.getContext('2d');
  if (!ctx) throw new Error('image illisible');
  if (titre.trim()) await policesPretes();
  composer(ctx, p, cote, titre, artiste);
  const blob = await new Promise<Blob | null>((res) => toile.toBlob(res, 'image/webp', 0.9));
  if (!blob) throw new Error('compression impossible');
  /* Safari ne sait pas ecrire du WebP et rend un PNG : compresserPochette ne
     ferait pas mieux, on garde le type reel. */
  return new File([blob], blob.type === 'image/webp' ? 'cover.webp' : 'cover.png', { type: blob.type });
}

//ms comment : Waits until the fonts are loaded
export async function policesPretes(): Promise<void> {
  try {
    await Promise.all([document.fonts.load(`400 40px Caprasimo`), document.fonts.load(`500 20px 'Google Sans'`)]);
  } catch {
    /* sans les polices, le titre s'ecrit dans celle du systeme */
  }
}
