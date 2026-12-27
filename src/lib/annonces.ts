/* CE QUE LA BASE SAIT DES ENCARTS ET DES ANNONCEURS. Voir
 * supabase/migrations/20261130120000_encarts.sql et lib/encarts.ts. */

import { supabase } from './supabase.ts';

/** Les chiffres de la page « Annoncez sur SONAA », sur trente jours. */
//ms comment : Numbers of the site over thirty days, for the advertisers
export interface StatsPubliques {
  //ms comment : Number of visitors
  readonly visiteurs: number;
  //ms comment : Number of views
  readonly vues: number;
  //ms comment : Share of visitors from Canada
  readonly part_canada: number | null;
  //ms comment : Share of visitors on a phone
  readonly part_mobile: number | null;
}

//ms comment : Reads those numbers
export async function statsPubliques(): Promise<StatsPubliques | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('stats_publiques_site');
  if (error || !data) return null;
  return data as StatsPubliques;
}

//ms comment : Numbers of an advertising space
export interface LigneEncart {
  //ms comment : Name of the space
  readonly encart: string;
  //ms comment : Where the advert is placed
  readonly emplacement: string;
  //ms comment : Number of times it was shown
  readonly affichages: number;
  //ms comment : Number of clicks
  readonly clics: number;
}

//ms comment : Reads the numbers of every space, for the admin
export async function statsEncarts(jours = 30): Promise<LigneEncart[]> {
  if (!supabase) throw new Error('base indisponible');
  const { data, error } = await supabase.rpc('stats_encarts', { jours });
  if (error) throw new Error(error.message);
  return (data ?? []) as LigneEncart[];
}

//ms comment : A request from an advertiser
export interface DemandeAnnonce {
  //ms comment : Unique identifier
  readonly id: number;
  //ms comment : When it was created
  readonly cree: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Company, null when not given
  readonly entreprise: string | null;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Message shown or sent
  readonly message: string;
}

//ms comment : Sends the request of an advertiser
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

//ms comment : Reads the requests, for the admin
export async function listerDemandes(): Promise<DemandeAnnonce[]> {
  if (!supabase) throw new Error('base indisponible');
  const { data, error } = await supabase.from('demandes_annonce').select('*').order('cree', { ascending: false }).limit(200);
  if (error) throw new Error(error.message);
  return (data ?? []) as DemandeAnnonce[];
}
