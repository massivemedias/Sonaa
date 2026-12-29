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
//ms comment : Version of the sentence of agreement
const ACCORD = '2026-12-29';

//ms comment : What an answer can be
export type Reponse = 'fait' | 'adresse' | 'echec';

//ms comment : Adds an email to the waiting list of Sonaa Studio
export async function inscrireAuStudio(adresse: string, langue: 'fr' | 'en'): Promise<Reponse> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('prevenir_studio', { adresse, la_langue: langue, l_accord: ACCORD });
  if (!error) return 'fait';
  /* 23514 : la base refuse la forme de l'adresse */
  return error.code === '23514' ? 'adresse' : 'echec';
}

//ms comment : Removes an email from the list
export async function desabonnerDuStudio(jeton: string): Promise<Reponse> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('arreter_studio', { le_jeton: jeton });
  return error ? 'echec' : 'fait';
}

//ms comment : One person on the list
export interface Attente {
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Language of the text
  readonly langue: 'fr' | 'en';
  //ms comment : When the person signed up
  readonly inscrit_le: string;
  //ms comment : Secret token
  readonly jeton: string;
}

/** Pour la moderation seulement : la base ne rend rien aux autres. */
//ms comment : Reads the list, for the admin
export async function listerAttenteStudio(): Promise<Attente[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_studio_attente');
  if (error) throw new Error(error.message);
  return (data as Attente[] | null) ?? [];
}

/** Le lien de desabonnement, a mettre dans chaque envoi. */
//ms comment : Link to leave the list
export const lienDesabonnement = (jeton: string): string => `https://sonaa.ca/#/studio/stop/${jeton}`;
