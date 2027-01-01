/*ms comment : Pure deterministic cross-link helpers connecting styles, labels, machines and clubs (ADR-163) */

//ms comment : Lightweight genre summary consumed by cross-linking helpers
export interface GenreMaillage {
  //ms comment : Genre identifier
  readonly id: string;
  //ms comment : Display label
  readonly label: string;
  //ms comment : Family identifier
  readonly family: string;
  //ms comment : Relative URL path (French root)
  readonly chemin: string;
  //ms comment : Machines named on the genre sheet
  readonly machines: readonly string[];
}

//ms comment : Minimal brand or product news page target existing in the built site
export interface MarqueMaillage {
  //ms comment : Brand slug under /news/marques/
  readonly marqueId: string;
  //ms comment : Brand display name
  readonly marqueNom: string;
  //ms comment : Optional product slug under /news/marques/<marqueId>/
  readonly produitId?: string;
  //ms comment : Optional product display name
  readonly produitNom?: string;
  //ms comment : Display label used in anchor text
  readonly label: string;
}

//ms comment : Minimal label summary used to pick relevant non-thin neighbor labels
export interface LabelMaillage {
  //ms comment : Non-empty label URL slug
  readonly slug: string;
  //ms comment : Label display name
  readonly nom: string;
  //ms comment : Optional country label
  readonly pays?: string | null;
  //ms comment : Normalized style tokens or genre IDs associated with this label
  readonly styles: readonly string[];
  //ms comment : Popularity or reference track count used for stable ordering
  readonly poids: number;
}

//ms comment : Normalizes text for case- and accent-insensitive token matching
const norm = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

//ms comment : Default fallback styles by gear brand category when a brand has fewer than 5 explicit mentions
const REPLI_PAR_GROUPE: Readonly<Record<string, readonly string[]>> = {
  synthes: ['detroittechno', 'acidhouse', 'ambientgenre', 'synthwave', 'dubtechno'],
  rythme: ['hardtechno', 'chicagohouse', 'drumandbass', 'electromodern', 'jungle'],
  dj: ['disco', 'usdeephouse', 'techhouse', 'nudisco', 'detroittechno'],
  daw: ['detroittechno', 'usdeephouse', 'drumandbass', 'ambientgenre', 'techhouse'],
  plugins: ['dubtechno', 'drumandbass', 'usdeephouse', 'minimaltechno', 'ambientgenre'],
  fx: ['dubtechno', 'industrialtechno', 'ambientgenre', 'triphop', 'acidhouse'],
};

//ms comment : Picks 5 to 8 styles referencing a hardware brand or product in machines or course tools
export function stylesPourMachine(
  marqueNom: string,
  produitNom: string | null,
  groupe: string,
  genres: readonly GenreMaillage[],
  coursOutilsParId: Readonly<Record<string, readonly string[]>>,
  limite = 7
): GenreMaillage[] {
  const tokens: string[] = [];
  if (produitNom) {
    const p = norm(produitNom);
    if (p.length >= 2) tokens.push(p);
  }
  const m = norm(marqueNom);
  if (m.length >= 2) tokens.push(m);

  const scores = new Map<string, number>();
  for (const g of genres) {
    const champ = norm([...g.machines, ...(coursOutilsParId[g.id] ?? [])].join(' '));
    let score = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i]!;
      if (champ.includes(tok)) score += i === 0 && produitNom ? 4 : 2;
    }
    if (score > 0) scores.set(g.id, score);
  }

  const tries = genres
    .filter((g) => (scores.get(g.id) ?? 0) > 0)
    .sort((a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0) || a.label.localeCompare(b.label));

  const resultat: GenreMaillage[] = [];
  const vus = new Set<string>();
  const ajouter = (g: GenreMaillage | undefined): void => {
    if (!g || vus.has(g.id) || resultat.length >= limite) return;
    vus.add(g.id);
    resultat.push(g);
  };
  for (const g of tries) ajouter(g);

  if (resultat.length < 5) {
    const ids = REPLI_PAR_GROUPE[groupe] ?? REPLI_PAR_GROUPE['synthes']!;
    for (const id of ids) {
      ajouter(genres.find((g) => g.id === id));
      if (resultat.length >= 5) break;
    }
  }
  return resultat;
}

//ms comment : Matches a style's cited hardware and tools to existing brand or machine news pages
export function machinesPourStyle(
  machines: readonly string[],
  outils: readonly string[],
  cibles: readonly MarqueMaillage[],
  limite = 6
): MarqueMaillage[] {
  const texte = norm([...machines, ...outils].join(' '));
  if (!texte) return [];
  const notes: { readonly cible: MarqueMaillage; readonly score: number }[] = [];
  for (const c of cibles) {
    const p = c.produitNom ? norm(c.produitNom) : '';
    const m = norm(c.marqueNom);
    let score = 0;
    if (p.length >= 3 && texte.includes(p)) score += 5;
    if (m.length >= 3 && texte.includes(m)) score += c.produitId ? 1 : 3;
    if (score > 0) notes.push({ cible: c, score });
  }
  notes.sort((a, b) => b.score - a.score || a.cible.label.localeCompare(b.cible.label));
  const resultat: MarqueMaillage[] = [];
  const vus = new Set<string>();
  for (const { cible } of notes) {
    const cle = `${cible.marqueId}:${cible.produitId ?? ''}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    resultat.push(cible);
    if (resultat.length >= limite) break;
  }
  return resultat;
}

//ms comment : Picks 5 to 8 non-thin neighbor labels sharing styles or country with the given label
export function labelsVoisins(
  cible: LabelMaillage,
  candidats: readonly LabelMaillage[],
  limite = 7
): LabelMaillage[] {
  const mesStyles = new Set(cible.styles.map(norm).filter(Boolean));
  const monPays = cible.pays ? norm(cible.pays) : '';
  const notes: { readonly label: LabelMaillage; readonly score: number }[] = [];
  for (const l of candidats) {
    if (!l.slug || l.slug === cible.slug) continue;
    let score = 0;
    for (const st of l.styles) {
      if (mesStyles.has(norm(st))) score += 3;
    }
    if (monPays && l.pays && norm(l.pays) === monPays) score += 2;
    notes.push({ label: l, score });
  }
  notes.sort((a, b) => b.score - a.score || b.label.poids - a.label.poids || a.label.nom.localeCompare(b.label.nom));
  return notes.slice(0, limite).map((n) => n.label);
}
