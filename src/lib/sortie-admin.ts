/* LE BOUTON « ACTIVER LA BETA », COTE ADMIN : il parle a la fonction
 * studio-sortie, qui verifie la moderation. Voir ADR-152. */

import { supabase } from './supabase.ts';

//ms comment : Where the release stands
export interface EtatSortie {
  //ms comment : When the downloads opened, null while closed
  readonly ouverte_le: string | null;
  //ms comment : Where the release email stands
  readonly lettre: 'prete' | 'en_cours' | 'ratee' | 'partie';
  //ms comment : Last change of the email
  readonly lettre_le: string | null;
  //ms comment : People it was sent to
  readonly lettre_gens: number;
  //ms comment : People it goes to
  readonly gens: number;
  //ms comment : True when the email service can be used
  readonly cle: boolean;
  //ms comment : Mac version online, empty when there is none
  readonly mac: string;
  //ms comment : Windows version online, empty when there is none
  readonly windows: string;
  //ms comment : Oldest version that may be given
  readonly minimum: string;
  //ms comment : True when both files may be given
  readonly paquets: boolean;
}
//ms comment : What can be asked
export type GesteSortie = 'etat' | 'essai' | 'activer' | 'refermer';
//ms comment : An answer: the state when it is known, the error when there is one
export interface ReponseSortie {
  readonly etat?: EtatSortie;
  readonly erreur?: string;
  readonly detail?: string;
}

//ms comment : Asks the function, and reads its answer even when it is a refusal
export async function demanderSortie(action: GesteSortie): Promise<ReponseSortie> {
  if (!supabase) return { erreur: 'panne' };
  const { data, error } = await supabase.functions.invoke<ReponseSortie>('studio-sortie', { body: { action } });
  if (!error) return data ?? { erreur: 'panne' };
  const r = (error as { context?: unknown }).context;
  if (r instanceof Response) {
    try {
      return (await r.json()) as ReponseSortie;
    } catch {
      /* pas du JSON : la phrase d'en dessous suffit */
    }
  }
  return { erreur: 'panne', detail: error instanceof Error ? error.message : '' };
}
