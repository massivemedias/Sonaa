/* LES RETOURS DE SONAA STUDIO : ce que les gens envoient depuis le logiciel,
 * page Message des Preferences. Voir docs/adr/ADR-147-signaler-un-bogue.md et la migration
 * 20261227000000_signaler_studio.sql. La base ne rend rien a qui n'est pas de
 * la moderation. */

import { supabase } from './supabase.ts';

//ms comment : A message about Sonaa Studio
export interface Retour {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Style (identifier or full entry)
  readonly genre: 'bogue' | 'changement';
  //ms comment : Text
  readonly texte: string;
  //ms comment : Version number
  readonly version: string;
  //ms comment : System of the computer
  readonly systeme: string;
  //ms comment : Language of the text
  readonly langue: string;
  //ms comment : Date it was received
  readonly recu_le: string;
  //ms comment : Date it was settled, null when it is not
  readonly regle_le: string | null;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Name
  readonly nom: string | null;
}

//ms comment : Reads the messages, for the admin
export async function listerRetoursStudio(): Promise<Retour[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_studio_retours');
  if (error) throw new Error(error.message);
  return (data as Retour[] | null) ?? [];
}

//ms comment : Marks a message as settled or not
export async function reglerRetourStudio(id: string, regle: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc('admin_studio_regler', { le_id: id, regle });
  if (error) throw new Error(error.message);
}

//ms comment : Ids of the messages that have a picture; none when the database does not know pictures yet
export async function listerCapturesStudio(): Promise<ReadonlySet<string>> {
  if (!supabase) return new Set();
  const { data, error } = await supabase.rpc('admin_studio_captures');
  return new Set(error ? [] : ((data as string[] | null) ?? []));
}

//ms comment : Reads the picture of a message, as an address an image can show
export async function lireCaptureStudio(id: string): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('admin_studio_capture', { le_id: id });
  if (error) throw new Error(error.message);
  return data ? `data:image/jpeg;base64,${data as string}` : null;
}
