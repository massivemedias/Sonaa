/* LA LISTE D'ATTENTE DE SONAA STUDIO. Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md et la migration
 * 20261226060000_prevenir_studio.sql.
 *
 * Ce module tire le client Supabase : il ne se charge qu'au moment ou
 * quelqu'un envoie son adresse, jamais avec la page. */

import { supabase } from './supabase.ts';

/* LA VERSION DE LA PHRASE D'ACCORD (`fenetre.accord`, src/langue/studio-page.ts),
   gardee avec chaque adresse : la loi demande de savoir a quoi chacun a dit
   oui. Changer la phrase, c'est changer cette date. */
const ACCORD = '2026-12-26';

export type Reponse = 'fait' | 'adresse' | 'echec';

export async function inscrireAuStudio(adresse: string, langue: 'fr' | 'en'): Promise<Reponse> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('prevenir_studio', { adresse, la_langue: langue, l_accord: ACCORD });
  if (!error) return 'fait';
  /* 23514 : la base refuse la forme de l'adresse */
  return error.code === '23514' ? 'adresse' : 'echec';
}

export async function desabonnerDuStudio(jeton: string): Promise<Reponse> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('arreter_studio', { le_jeton: jeton });
  return error ? 'echec' : 'fait';
}

export interface Attente {
  readonly courriel: string;
  readonly langue: 'fr' | 'en';
  readonly inscrit_le: string;
  readonly jeton: string;
}

/** Pour la moderation seulement : la base ne rend rien aux autres. */
export async function listerAttenteStudio(): Promise<Attente[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_studio_attente');
  if (error) throw new Error(error.message);
  return (data as Attente[] | null) ?? [];
}

/** Le lien de desabonnement, a mettre dans chaque envoi. */
export const lienDesabonnement = (jeton: string): string => `https://sonaa.ca/#/studio/stop/${jeton}`;
