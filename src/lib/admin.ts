/* CE QUE L'ADMINISTRATION LIT, ET RIEN D'AUTRE.
 *
 * Trois lectures reservees a la moderation, toutes gardees COTE BASE par
 * is_moderator() dans des fonctions en security definer : un compte qui
 * n'est pas moderateur recoit zero ligne, pas une erreur, et rien ici ne
 * pourrait lui en montrer davantage. La page d'administration est une
 * commodite ; la serrure est en base. Voir la migration du 10 septembre
 * 2026, admin_et_sets_moderation. */

import { supabase } from './supabase.ts';

//ms comment : A member, as the admin sees them
export interface Membre {
  //ms comment : User who owns it
  readonly user_id: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : When the person signed up
  readonly inscrit_le: string;
  //ms comment : Last time they signed in
  readonly derniere_connexion: string | null;
  //ms comment : Services used to sign in
  readonly fournisseurs: string | null;
  //ms comment : Name of the artist
  readonly artiste_nom: string | null;
  //ms comment : Number of mixtapes
  readonly n_sets: number;
  //ms comment : Number of sounds online
  readonly n_sets_publies: number;
  //ms comment : Number of events added
  readonly n_soirees: number;
  //ms comment : True for a moderator
  readonly moderateur: boolean;
  /** La ville d'attache choisie par la personne (jamais devinee), ou null. */
  //ms comment : City
  readonly ville: string | null;
  /** Son pays, code ISO a deux lettres, ou null. */
  //ms comment : Country
  readonly pays: string | null;
  //ms comment : First name, if known
  readonly prenom: string | null;
  //ms comment : Last name, if known
  readonly nom_famille: string | null;
  //ms comment : Resolved full name, if known
  readonly nom_complet: string | null;
}

//ms comment : A sound, as the admin sees it
export interface SetAdmin {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Path of the audio file in the storage
  readonly audio_path: string;
  //ms comment : Path of the cover in the storage
  readonly cover_path: string | null;
  //ms comment : Duration in seconds
  readonly duree_s: number | null;
  //ms comment : Number of plays
  readonly ecoutes: number;
  //ms comment : When it was created
  readonly created_at: string;
  //ms comment : True when it is public
  readonly publie: boolean;
  //ms comment : Identifiers of the styles
  readonly genre_ids: string[] | null;
  //ms comment : User who owns it
  readonly user_id: string;
  //ms comment : Name of the artist
  readonly artiste_nom: string | null;
  //ms comment : Email address
  readonly courriel: string | null;
}

//ms comment : Reads the members
export async function listerMembres(): Promise<Membre[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_membres');
  if (error) throw new Error(error.message);
  return (data as Membre[] | null) ?? [];
}

//ms comment : Reads the sounds of every member
export async function listerTousLesSets(): Promise<SetAdmin[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_sets');
  if (error) throw new Error(error.message);
  return (data as SetAdmin[] | null) ?? [];
}

/** Les noms d'artistes cherches sur le site qu'aucune source ne connaissait.
    La passerelle les tient dans sa file ; la moisson de la nuit les
    redemande. Liste publique, sans secret. */
//ms comment : Reads the artists asked and not found
export async function artistesDemandes(): Promise<string[]> {
  const r = await fetch('https://sonaa-sets.massivemedias.workers.dev/api/artistes-demandes');
  if (!r.ok) throw new Error(String(r.status));
  const j = (await r.json()) as unknown;
  return Array.isArray(j) ? j.filter((x): x is string => typeof x === 'string') : [];
}
