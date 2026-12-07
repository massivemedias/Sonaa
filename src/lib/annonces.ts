/* CE QUE LA BASE SAIT DES ENCARTS ET DES ANNONCEURS. Voir
 * supabase/migrations/20261130120000_encarts.sql et lib/encarts.ts. */

import { supabase } from './supabase.ts';

/** Les chiffres de la page « Annoncez sur SONAA », sur trente jours. */
export interface StatsPubliques {
  readonly visiteurs: number;
  readonly vues: number;
  readonly part_canada: number | null;
  readonly part_mobile: number | null;
}

export async function statsPubliques(): Promise<StatsPubliques | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('stats_publiques_site');
  if (error || !data) return null;
  return data as StatsPubliques;
}

export interface LigneEncart {
  readonly encart: string;
  readonly emplacement: string;
  readonly affichages: number;
  readonly clics: number;
}

export async function statsEncarts(jours = 30): Promise<LigneEncart[]> {
  if (!supabase) throw new Error('base indisponible');
  const { data, error } = await supabase.rpc('stats_encarts', { jours });
  if (error) throw new Error(error.message);
  return (data ?? []) as LigneEncart[];
}

export interface DemandeAnnonce {
  readonly id: number;
  readonly cree: string;
  readonly nom: string;
  readonly entreprise: string | null;
  readonly courriel: string;
  readonly message: string;
}

export async function deposerDemande(d: { nom: string; entreprise: string; courriel: string; message: string }): Promise<void> {
  if (!supabase) throw new Error('base indisponible');
  const { error } = await supabase.from('demandes_annonce').insert({
    nom: d.nom.trim().slice(0, 120),
    entreprise: d.entreprise.trim().slice(0, 120) || null,
    courriel: d.courriel.trim().slice(0, 200),
    message: d.message.trim().slice(0, 2000),
  });
  if (error) throw new Error(error.message);
}

export async function listerDemandes(): Promise<DemandeAnnonce[]> {
  if (!supabase) throw new Error('base indisponible');
  const { data, error } = await supabase.from('demandes_annonce').select('*').order('cree', { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  return (data ?? []) as DemandeAnnonce[];
}
