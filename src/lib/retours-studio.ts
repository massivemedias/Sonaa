/* LES RETOURS DE SONAA STUDIO : ce que les gens envoient depuis le logiciel,
 * menu Aide. Voir docs/adr/ADR-147-signaler-un-bogue.md et la migration
 * 20261227000000_signaler_studio.sql. La base ne rend rien a qui n'est pas de
 * la moderation. */

import { supabase } from './supabase.ts';

export interface Retour {
  readonly id: string;
  readonly genre: 'bogue' | 'changement';
  readonly texte: string;
  readonly version: string;
  readonly systeme: string;
  readonly langue: string;
  readonly recu_le: string;
  readonly regle_le: string | null;
  readonly courriel: string;
  readonly nom: string | null;
}

export async function listerRetoursStudio(): Promise<Retour[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_studio_retours');
  if (error) throw new Error(error.message);
  return (data as Retour[] | null) ?? [];
}

export async function reglerRetourStudio(id: string, regle: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc('admin_studio_regler', { le_id: id, regle });
  if (error) throw new Error(error.message);
}
