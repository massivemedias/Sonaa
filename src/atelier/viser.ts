/* DE QUEL BLOC PARLE-T-ON : trouver celui qu'on clique, et l'ecrire en un
 * selecteur que Claude retrouve dans le code. */

const ETATS = /^(vu|visible|actif|active|ouvert|ouverte|courant|choisi|est|is)(-|$)/;

const classes = (el: Element): string[] => [...el.classList].filter((c) => !ETATS.test(c)).map((c) => CSS.escape(c));

const propre = (el: Element): string => el.localName + classes(el).map((c) => `.${c}`).join('');

const compte = (sel: string): number => document.querySelectorAll(sel).length;

/** Le bloc et tous ceux qui ont les memes classes. */
export function pareils(el: Element): string {
  if (el === document.body || !el.parentElement) return 'body';
  if (classes(el).length > 0) return propre(el);
  return `${pareils(el.parentElement)} > ${el.localName}`;
}

/** Le bloc, et lui seul. */
export function seul(el: Element): string {
  const large = pareils(el);
  if (compte(large) === 1 || !el.parentElement) return large;
  const rang = [...el.parentElement.children].indexOf(el) + 1;
  return `${seul(el.parentElement)} > ${propre(el)}:nth-child(${rang})`;
}

/** Un bloc qui ne peint rien laisse voir celui d'en dessous : les affiches
    ont des cadres vides poses sur leurs dessins. */
function peint(e: Element): boolean {
  /* Les noms en courbe : un cadre vide grand comme l'ouverture. */
  if (e.matches('.stu-courbe')) return false;
  if (e.closest('a, button, .stu-famille') || /^(img|video|canvas|input|path|circle|rect|ellipse|line|polygon|polyline|text)$/.test(e.localName)) return true;
  if ([...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())) return true;
  const s = getComputedStyle(e);
  return s.backgroundImage !== 'none' || enHexa(s.backgroundColor) !== null;
}

/** LA BANDE DU RUBAN sous la souris, virage compris. Elle est le bord droit et
    bas d'un `::before` grand comme l'ouverture (retro.css) : la page ne sait pas
    dire qu'on la touche, on le mesure. */
interface Trace {
  readonly li: Element;
  readonly gauche: number;
  readonly haut: number;
  readonly droite: number;
  readonly bas: number;
  readonly large: number;
  readonly rayon: number;
}

export function traceDe(li: Element): Trace | null {
  const e = li.matches('.ac-portes > li, .stu-familles > li') ? (li.matches('.stu-famille') ? li : li.querySelector('.ac-porte-lien')) : null;
  const cadre = e?.closest('.ac-hero, .stu-ouverture')?.getBoundingClientRect();
  if (!e || !cadre) return null;
  const s = getComputedStyle(e, '::before');
  if (s.borderRightStyle !== 'solid') return null;
  return {
    li,
    gauche: cadre.left,
    haut: cadre.top,
    droite: cadre.right - parseFloat(s.right),
    bas: cadre.bottom - parseFloat(s.bottom),
    large: parseFloat(s.borderRightWidth) || 0,
    rayon: parseFloat(s.borderBottomRightRadius) || 0,
  };
}

function bandeSous(x: number, y: number): Element | null {
  for (const li of document.querySelectorAll('.ac-portes > li, .stu-familles > li')) {
    const t = traceDe(li);
    if (!t || y < t.haut || x < t.gauche) continue;
    const dans = (retrait: number): boolean => {
      const [d, b, r] = [t.droite - retrait, t.bas - retrait, Math.max(0, t.rayon - retrait)];
      return x <= d && y <= b && (x <= d - r || y <= b - r || Math.hypot(x - d + r, y - b + r) <= r);
    };
    if (dans(0) && !dans(t.large)) return li;
  }
  return null;
}

/** Ce que la souris montre, dessins compris ; ni l'atelier, ni l'invisible. */
export function sousLaSouris(x: number, y: number): Element | null {
  const pile = document
    .elementsFromPoint(x, y)
    .filter(
      (e) =>
        !e.closest('.atelier') &&
        e !== document.documentElement &&
        (!('checkVisibility' in e) || e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
    );
  const bande = bandeSous(x, y);
  const dessus = pile.find(peint) ?? pile[0] ?? null;
  /* Un mot pose sur la bande passe avant elle ; l'ouverture, derriere, non. */
  if (bande && (!dessus || dessus.contains(bande) || dessus.matches('a, .stu-famille'))) return bande;
  return dessus;
}

export function mots(el: Element): string {
  const texte = (el instanceof HTMLElement ? el.innerText : (el.textContent ?? '')).replace(/\s+/g, ' ').trim() || el.getAttribute('aria-label') || '';
  const court = texte.length > 40 ? `${texte.slice(0, 40).trim()}...` : texte;
  return court || propre(el);
}

/** Qui porte la couleur de fond d'un bloc, et sous quel nom. Les bandes du
    ruban la recoivent de leur `li` ; un trace la porte lui-meme. */
export function porteur(el: Element): { el: Element; prop: string; forme: boolean } {
  const bande = el.closest('.ac-portes > li, .stu-familles > li');
  if (bande) return { el: bande, prop: '--cellule', forme: false };
  if (el instanceof SVGElement && el.localName !== 'svg') {
    const s = getComputedStyle(el);
    return { el, prop: s.fill === 'none' && s.stroke !== 'none' ? 'stroke' : 'fill', forme: true };
  }
  return { el, prop: 'background-color', forme: false };
}

let pinceau: CanvasRenderingContext2D | null = null;

/** N'importe quelle couleur du navigateur en #rrggbb ; null si elle est
    transparente ou illisible. */
export function enHexa(couleur: string): string | null {
  const c = couleur.trim();
  if (!c || c === 'none' || !CSS.supports('color', c)) return null;
  pinceau ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!pinceau) return null;
  pinceau.clearRect(0, 0, 1, 1);
  pinceau.fillStyle = c;
  pinceau.fillRect(0, 0, 1, 1);
  const [r = 0, v = 0, b = 0, a = 0] = pinceau.getImageData(0, 0, 1, 1).data;
  if (a < 8) return null;
  return `#${[r, v, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
}
