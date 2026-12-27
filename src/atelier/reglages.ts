/* CE QUE L'ATELIER DE DESIGN RETIENT, la feuille de style qu'il en tire et le
 * prompt qu'il exporte. Rien ici ne touche a la page : voir Atelier.tsx. */

export interface Regle {
  readonly sel: string;
  /** L'adresse ou Mika a fait le changement, et les premiers mots du bloc. */
  readonly page: string;
  readonly mots: string;
  readonly avant: Readonly<Record<string, string>>;
  readonly apres: Readonly<Record<string, string>>;
}

export interface Reglages {
  /** Les variables du site : couleurs du ruban, fond, encres, polices. */
  readonly site: { readonly avant: Readonly<Record<string, string>>; readonly apres: Readonly<Record<string, string>> };
  readonly regles: readonly Regle[];
}

export const VIDE: Reglages = { site: { avant: {}, apres: {} }, regles: [] };

/* Une variable qui en entraine d'autres : le site ecrit l'encre claire sous
   plusieurs noms. */
const SUIVENT: Record<string, readonly string[]> = {
  '--encre-vive': ['--encre-vive-2', '--encre-vive-3', '--encre', '--encre-2', '--encre-3', '--encre-4', '--encre-5'],
  '--police': ['--police-mono'],
};

const lignes = (o: Readonly<Record<string, string>>): string =>
  Object.entries(o)
    .flatMap(([p, v]) => [p, ...(SUIVENT[p] ?? [])].map((nom) => `${nom}:${v} !important;`))
    .join('');

export function feuille(r: Reglages): string {
  const site = lignes(r.site.apres);
  return [
    ...(site ? [`:root[data-theme]{${site}}`] : []),
    ...r.regles.map((x) => `html:root ${x.sel}{${lignes(x.apres)}}`),
  ].join('\n');
}

function sans(o: Readonly<Record<string, string>>, cle: string): Record<string, string> {
  return Object.fromEntries(Object.entries(o).filter(([k]) => k !== cle));
}

/** `valeur` a null : le reglage s'en va, et la regle avec lui si elle est vide. */
export function regler(
  r: Reglages,
  ou: { sel: string; page: string; mots: string },
  prop: string,
  avant: string,
  valeur: string | null
): Reglages {
  const deja = r.regles.find((x) => x.sel === ou.sel);
  if (valeur === null) {
    if (!deja) return r;
    const reste = { ...deja, avant: sans(deja.avant, prop), apres: sans(deja.apres, prop) };
    return {
      ...r,
      regles: r.regles.flatMap((x) => (x !== deja ? [x] : Object.keys(reste.apres).length > 0 ? [reste] : [])),
    };
  }
  const base: Regle = deja ?? { ...ou, avant: {}, apres: {} };
  const neuve: Regle = {
    ...base,
    avant: prop in base.avant ? base.avant : { ...base.avant, [prop]: avant },
    apres: { ...base.apres, [prop]: valeur },
  };
  return { ...r, regles: deja ? r.regles.map((x) => (x === deja ? neuve : x)) : [...r.regles, neuve] };
}

export function reglerLeSite(r: Reglages, cle: string, avant: string, valeur: string | null): Reglages {
  if (valeur === null) return { ...r, site: { avant: sans(r.site.avant, cle), apres: sans(r.site.apres, cle) } };
  return {
    ...r,
    site: {
      avant: cle in r.site.avant ? r.site.avant : { ...r.site.avant, [cle]: avant },
      apres: { ...r.site.apres, [cle]: valeur },
    },
  };
}

/** Le meme bloc, vise autrement : lui seul, ou tous ses pareils. */
export function deplacer(r: Reglages, de: string, vers: string): Reglages {
  const depart = r.regles.find((x) => x.sel === de);
  if (!depart || de === vers) return r;
  const arrivee = r.regles.find((x) => x.sel === vers);
  const fusion: Regle = {
    ...depart,
    sel: vers,
    avant: { ...depart.avant, ...arrivee?.avant },
    apres: { ...arrivee?.apres, ...depart.apres },
  };
  return { ...r, regles: [...r.regles.filter((x) => x !== depart && x !== arrivee), fusion] };
}

export function nombre(r: Reglages): number {
  return Object.keys(r.site.apres).length + r.regles.reduce((n, x) => n + Object.keys(x.apres).length, 0);
}

export function prompt(r: Reglages, fenetre: string): string {
  const changements = (o: { avant: Readonly<Record<string, string>>; apres: Readonly<Record<string, string>> }): string[] =>
    Object.entries(o.apres).map(([p, v]) => `- ${p} : ${o.avant[p] ?? '?'} devient ${v}`);
  const site = changements(r.site);
  return [
    'Applique ces réglages de design sur sonaa.ca, dans le vrai code du site.',
    `Je les ai faits dans l'atelier de design, fenêtre de ${fenetre}. Les tailles en px valent pour cette largeur : garde-les proportionnelles au téléphone.`,
    ...(site.length > 0 ? ['', 'TOUT LE SITE (variables de src/design/retro.css)', ...site] : []),
    ...r.regles.flatMap((x, i) => [
      '',
      `BLOC ${i + 1} : « ${x.mots} », page ${x.page}`,
      `Sélecteur : ${x.sel}`,
      ...changements(x),
    ]),
  ].join('\n');
}

/* Un reste garde par le navigateur de Mika : #bb8368 sur les plugins de
   Dynamique, 1,04 de contraste sur le petrole. Il cachait l'encre publiee. */
const ILLISIBLE = '#bb8368';

export function sansRestes(r: Reglages): Reglages {
  return r.regles
    .filter((x) => x.sel.includes('stu-'))
    .flatMap((x) => Object.entries(x.apres).filter(([, v]) => v.toLowerCase() === ILLISIBLE).map(([p]) => ({ x, p })))
    .reduce((reste, { x, p }) => regler(reste, x, p, '', null), r);
}

const CLE = 'sonaa-atelier';

export function lire(): Reglages {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Reglages | null;
    return brut && brut.site && Array.isArray(brut.regles) ? sansRestes(brut) : VIDE;
  } catch {
    return VIDE;
  }
}

export function ranger(r: Reglages): void {
  try {
    if (nombre(r) === 0) localStorage.removeItem(CLE);
    else localStorage.setItem(CLE, JSON.stringify(r));
  } catch {
    /* Stockage refuse : les reglages vivent le temps de la page. */
  }
}
