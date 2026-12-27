/* LES NEWS PAR MARQUE, COTE PAGE : lire l'archive, et suivre.
 *
 * L'archive (table actu_marques) est remplie deux fois par jour par
 * scripts/moissonner-marques.ts ; la page la lit directement, sans passer
 * par un fichier : elle grossit sans fin, et on y cherche par marque, par
 * machine et par genre. Les suivis (table suivis_marques) sont ceux du
 * compte connecte : une marque entiere, ou une machine. */

import { supabase } from './supabase.ts';

//ms comment : Kinds of news
export type GenreActu = 'article' | 'video' | 'discussion';

//ms comment : A news about a brand
export interface ActuMarque {
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreActu;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Date
  readonly date: string | null;
  //ms comment : Picture
  readonly image: string | null;
  //ms comment : Short summary
  readonly resume: string;
  //ms comment : Brands
  readonly marques: readonly string[];
  //ms comment : Products
  readonly produits: readonly string[];
}

//ms comment : Numbers of news of a brand
export interface CompteMarque {
  //ms comment : Number of news
  readonly n: number;
  //ms comment : Number of news in the last 30 days
  readonly n30: number;
  //ms comment : Date of the latest one
  readonly dernier: string | null;
}

/** Ce qu'on suit : `produit` vide pour la marque entiere. */
//ms comment : A brand or a machine that is followed
export interface Suivi {
  //ms comment : Brand
  readonly marque: string;
  //ms comment : The product
  readonly produit: string;
}

//ms comment : Key of what is followed
export const cleDeSuivi = (s: Suivi): string => `${s.marque}:${s.produit}`;

//ms comment : Reads the numbers of every brand
export async function comptesDesMarques(): Promise<Map<string, CompteMarque>> {
  if (!supabase) return new Map();
  const { data } = await supabase.rpc('compte_actu_marques');
  return new Map(((data ?? []) as { marque: string; n: number; n30: number; dernier: string | null }[]).map((x) => [x.marque, { n: Number(x.n), n30: Number(x.n30), dernier: x.dernier }]));
}

//ms comment : What to read
export interface Filtre {
  //ms comment : Brand
  readonly marque?: string;
  /** Identifiant qualifie : « elektron:analog-rytm ». */
  //ms comment : The product
  readonly produit?: string;
  //ms comment : Style (identifier or full entry)
  readonly genre?: GenreActu;
  /** Pour « Mes machines » : la reunion de tout ce qu'on suit. */
  //ms comment : What the visitor follows
  readonly suivis?: readonly Suivi[];
  //ms comment : Number of news to skip
  readonly depuis?: number;
  //ms comment : Number of news to read
  readonly combien?: number;
}

/** Une page de l'archive, la plus recente d'abord. */
//ms comment : Reads a page of news, the latest first
export async function actus(f: Filtre): Promise<ActuMarque[]> {
  if (!supabase) return [];
  const depuis = f.depuis ?? 0;
  let q = supabase
    .from('actu_marques')
    .select('lien, genre, titre, source, date, image, resume, marques, produits')
    .order('date', { ascending: false, nullsFirst: false })
    .range(depuis, depuis + (f.combien ?? 24) - 1);
  if (f.marque) q = q.contains('marques', [f.marque]);
  if (f.produit) q = q.contains('produits', [f.produit]);
  if (f.genre) q = q.eq('genre', f.genre);
  if (f.suivis) {
    const marques = f.suivis.filter((s) => !s.produit).map((s) => s.marque);
    const produits = f.suivis.filter((s) => s.produit).map((s) => `"${s.marque}:${s.produit}"`);
    const ou = [
      ...(marques.length ? [`marques.ov.{${marques.join(',')}}`] : []),
      ...(produits.length ? [`produits.ov.{${produits.join(',')}}`] : []),
    ];
    if (ou.length === 0) return [];
    q = q.or(ou.join(','));
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []) as ActuMarque[];
}

//ms comment : Reads what the visitor follows
export async function mesSuivis(): Promise<Suivi[]> {
  if (!supabase) return [];
  const { data } = await supabase.from('suivis_marques').select('marque, produit').order('created_at');
  return (data ?? []) as Suivi[];
}

//ms comment : Follows something, or stops
export async function suivre(s: Suivi, oui: boolean): Promise<void> {
  if (!supabase) throw new Error('base indisponible');
  const { error } = oui
    ? await supabase.from('suivis_marques').insert({ marque: s.marque, produit: s.produit })
    : await supabase.from('suivis_marques').delete().eq('marque', s.marque).eq('produit', s.produit);
  /* Deja suivi (deux onglets, deux clics) : c'est le resultat voulu. */
  if (error && error.code !== '23505') throw new Error(error.message);
}

/** L'identifiant d'une video YouTube dans son adresse, pour la lire ici. */
//ms comment : Identifier of a YouTube video, or null
export function idVideo(lien: string): string | null {
  return lien.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/)?.[1] ?? null;
}
