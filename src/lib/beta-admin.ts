/* LA BETA DE SONAA STUDIO, VUE DE L'ADMIN : sa fin, son interrupteur, et qui
 * l'a ouverte. Voir docs/adr/ADR-150-eteindre-la-beta.md et la migration
 * 20261230060000_beta_studio.sql. La base ne rend rien a qui n'est pas de la
 * moderation. */

import { supabase } from './supabase.ts';

//ms comment : The rules of the beta
export interface ReglesBeta {
  //ms comment : When it ends
  readonly fin: string;
  //ms comment : True when it is off for everybody
  readonly eteinte: boolean;
  //ms comment : Oldest build number allowed, 0 for all
  readonly version_min: number;
  //ms comment : Message of the end screen, in French
  readonly message_fr: string;
  //ms comment : Message of the end screen, in English
  readonly message_en: string;
  //ms comment : Word on its button, in French
  readonly bouton_fr: string;
  //ms comment : Word on its button, in English
  readonly bouton_en: string;
  //ms comment : Page the button opens
  readonly lien: string;
}
//ms comment : A person who opened the beta
export interface TesteurBeta {
  //ms comment : Account identifier
  readonly user_id: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Resolved full name, if known
  readonly nom_complet?: string | null;
  //ms comment : Last build number used
  readonly version: number;
  //ms comment : Last time the app was open
  readonly vu_le: string;
  //ms comment : When the beta was turned off for this person, null when it is on
  readonly coupe_le: string | null;
  //ms comment : Number of bugs and wishes sent
  readonly retours: number;
}

//ms comment : The day and hour in Montreal, as numbers
const aMontreal = (d: Date): { jour: string; heure: number } => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return { jour: `${p.year}-${p.month}-${p.day}`, heure: Number(p.hour) };
};
//ms comment : Last full day of the beta in Montreal, from its end
export const dernierJour = (fin: string): string => aMontreal(new Date(new Date(fin).getTime() - 1000)).jour;
//ms comment : End of the beta, midnight in Montreal after its last day; null when the day is not a date
export function finApres(jour: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) return null;
  const base = new Date(`${jour}T00:00:00Z`).getTime() + 86_400_000;
  if (Number.isNaN(base)) return null;
  /* minuit a Montreal tombe a 4 h ou 5 h, heure universelle */
  const minuit = [4, 5].map((h) => new Date(base + h * 3_600_000)).find((d) => aMontreal(d).heure === 0);
  return minuit ? minuit.toISOString() : null;
}
//ms comment : True when the beta is over for everybody at the given time
export const betaFinie = (r: ReglesBeta, maintenant: number): boolean => r.eteinte || new Date(r.fin).getTime() <= maintenant;

//ms comment : Reads the rules, null when there is no access
export async function lireBeta(): Promise<ReglesBeta | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('admin_beta_studio');
  if (error) throw new Error(error.message);
  return (data as ReglesBeta[] | null)?.[0] ?? null;
}
//ms comment : Reads who opened the beta
export async function listerTesteurs(): Promise<TesteurBeta[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_beta_studio_gens');
  if (error) throw new Error(error.message);
  return (data as TesteurBeta[] | null) ?? [];
}
//ms comment : Saves the rules
export async function reglerBeta(r: ReglesBeta): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc('admin_beta_studio_regler', {
    la_fin: r.fin,
    est_eteinte: r.eteinte,
    la_version_min: r.version_min,
    le_message_fr: r.message_fr,
    le_message_en: r.message_en,
    le_bouton_fr: r.bouton_fr,
    le_bouton_en: r.bouton_en,
    le_lien: r.lien,
  });
  if (error) throw new Error(error.message);
}
//ms comment : Turns the beta off or on for one person
export async function couperTesteur(id: string, coupee: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc('admin_beta_studio_couper', { la_personne: id, coupee });
  if (error) throw new Error(error.message);
}
