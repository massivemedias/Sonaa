/* SUIVI TECHNIQUE ET D'UTILISATION DE SONAA STUDIO, VUE DE L'ADMIN.
 * Voir docs/adr/ADR-167-suivi-diagnostic-studio.md et la migration
 * 20270102120000_suivi_studio.sql. La base ne rend rien a qui n'est pas
 * de la moderation. */

import { supabase } from './supabase.ts';

//ms comment : Per-user aggregated telemetry row returned by admin_studio_suivi
export interface UtilisateurSuiviStudio {
  //ms comment : Account identifier
  readonly user_id: string;
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Artist name, if set
  readonly nom: string | null;
  //ms comment : Resolved full name, if known
  readonly nom_complet: string | null;
  //ms comment : Number of distinct devices seen
  readonly nb_appareils: number;
  //ms comment : Total number of launches
  readonly nb_sessions: number;
  //ms comment : Cumulative usage duration in seconds
  readonly duree_totale_s: number;
  //ms comment : Average session duration in seconds
  readonly duree_moyenne_s: number;
  //ms comment : Count of sessions marked as crashed
  readonly nb_plantages: number;
  //ms comment : Sum of audio dropouts across sessions
  readonly total_xruns: number;
  //ms comment : Sum of completed exports across sessions
  readonly total_exports: number;
  //ms comment : Sum of completed publications across sessions
  readonly total_publications: number;
  //ms comment : Latest app version reported
  readonly derniere_version: string;
  //ms comment : Latest operating system reported
  readonly dernier_os: string;
  //ms comment : Latest computer model reported
  readonly dernier_modele: string;
  //ms comment : Latest formatted audio settings
  readonly dernier_audio: string;
  //ms comment : First recorded activity timestamp
  readonly premiere_vue_le: string | null;
  //ms comment : Latest recorded activity timestamp
  readonly derniere_vue_le: string | null;
  //ms comment : Count of bug reports or change requests sent
  readonly retours: number;
}

//ms comment : Hardware and audio profile for one device of a user
export interface AppareilStudio {
  //ms comment : Hashed device identifier
  readonly poste: string;
  //ms comment : Operating system name and version
  readonly os: string;
  //ms comment : CPU architecture
  readonly arch: string;
  //ms comment : Computer model description
  readonly modele: string;
  //ms comment : Processor model and core count
  readonly cpu: string;
  //ms comment : Installed memory in gigabytes
  readonly ram_go: number;
  //ms comment : Primary display dimensions and scale
  readonly ecran: string;
  //ms comment : Audio driver type
  readonly audio_pilote: string;
  //ms comment : Audio sample rate in hertz
  readonly audio_hz: number;
  //ms comment : Audio buffer size in samples
  readonly audio_tampon: number;
  //ms comment : Latest app version on this device
  readonly version: string;
  //ms comment : UI language code
  readonly langue: string;
  //ms comment : Selected visual theme
  readonly theme: string;
  //ms comment : Count of third-party plugins found
  readonly plugins_tiers: number;
  //ms comment : First check-in timestamp
  readonly premiere_vue_le: string;
  //ms comment : Latest check-in timestamp
  readonly derniere_vue_le: string;
}

//ms comment : One launch session of a user
export interface SessionStudio {
  //ms comment : Session identifier
  readonly id: string;
  //ms comment : Hashed device identifier
  readonly poste: string;
  //ms comment : Session start timestamp
  readonly debut_le: string;
  //ms comment : Latest heartbeat or close timestamp
  readonly fin_le: string;
  //ms comment : Elapsed duration in seconds
  readonly duree_s: number;
  //ms comment : App version used
  readonly version: string;
  //ms comment : Operating system used
  readonly os: string;
  //ms comment : Audio driver type used
  readonly audio_pilote: string;
  //ms comment : Audio sample rate in hertz
  readonly audio_hz: number;
  //ms comment : Audio buffer size in samples
  readonly audio_tampon: number;
  //ms comment : Audio dropout count
  readonly xruns: number;
  //ms comment : Completed exports count
  readonly exports: number;
  //ms comment : Completed publications count
  readonly publications: number;
  //ms comment : True when the session crashed
  readonly plantage: boolean;
  //ms comment : True when the session closed cleanly or crashed
  readonly fermee: boolean;
}

//ms comment : Devices and latest sessions of one user
export interface DetailSuiviStudio {
  //ms comment : All devices linked to this account
  readonly appareils: readonly AppareilStudio[];
  //ms comment : Up to 100 latest sessions
  readonly sessions: readonly SessionStudio[];
}

//ms comment : Supported sort orders for the admin telemetry table
export type TriSuiviStudio = 'activite' | 'duree' | 'sessions' | 'plantages';

//ms comment : Totals computed across the displayed telemetry rows
export interface ResumeSuiviStudio {
  //ms comment : Number of users
  readonly utilisateurs: number;
  //ms comment : Total launches
  readonly sessions: number;
  //ms comment : Total usage duration in seconds
  readonly dureeTotaleS: number;
  //ms comment : Total crashed sessions
  readonly plantages: number;
  //ms comment : Total audio dropouts
  readonly xruns: number;
  //ms comment : Total completed exports
  readonly exports: number;
  //ms comment : Total completed publications
  readonly publications: number;
}

//ms comment : Formats a duration in seconds as short readable text
export function formaterDuree(secondes: number, langue: 'fr' | 'en'): string {
  const s = Math.max(0, Math.round(secondes));
  if (s < 60) return `${s}\u00a0s`;
  const totalMin = Math.round(s / 60);
  if (totalMin < 60) return `${totalMin}\u00a0min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (m === 0) return `${h}\u00a0h`;
  return langue === 'fr' ? `${h}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${h}\u00a0h\u00a0${m}\u00a0m`;
}

//ms comment : Filters telemetry rows by email, artist name, OS, model, version, or audio settings
export function filtrerSuivi(liste: readonly UtilisateurSuiviStudio[], recherche: string): UtilisateurSuiviStudio[] {
  const q = recherche.trim().toLowerCase();
  if (!q) return [...liste];
  return liste.filter((u) =>
    [u.courriel, u.nom_complet ?? '', u.nom ?? '', u.dernier_os, u.dernier_modele, u.derniere_version, u.dernier_audio]
      .some((v) => v.toLowerCase().includes(q)),
  );
}

//ms comment : Sorts telemetry rows according to the chosen metric
export function trierSuivi(liste: readonly UtilisateurSuiviStudio[], tri: TriSuiviStudio): UtilisateurSuiviStudio[] {
  const copie = [...liste];
  copie.sort((a, b) => {
    if (tri === 'duree') return b.duree_totale_s - a.duree_totale_s;
    if (tri === 'sessions') return b.nb_sessions - a.nb_sessions;
    if (tri === 'plantages') return b.nb_plantages - a.nb_plantages || b.total_xruns - a.total_xruns;
    const ta = a.derniere_vue_le ? Date.parse(a.derniere_vue_le) : 0;
    const tb = b.derniere_vue_le ? Date.parse(b.derniere_vue_le) : 0;
    return tb - ta;
  });
  return copie;
}

//ms comment : Computes aggregate counters over a list of telemetry rows
export function resumerSuivi(liste: readonly UtilisateurSuiviStudio[]): ResumeSuiviStudio {
  let sessions = 0;
  let dureeTotaleS = 0;
  let plantages = 0;
  let xruns = 0;
  let exports = 0;
  let publications = 0;
  for (const u of liste) {
    sessions += Number(u.nb_sessions) || 0;
    dureeTotaleS += Number(u.duree_totale_s) || 0;
    plantages += Number(u.nb_plantages) || 0;
    xruns += Number(u.total_xruns) || 0;
    exports += Number(u.total_exports) || 0;
    publications += Number(u.total_publications) || 0;
  }
  return { utilisateurs: liste.length, sessions, dureeTotaleS, plantages, xruns, exports, publications };
}

//ms comment : Loads the per-user telemetry summary for moderators
export async function listerSuiviStudio(): Promise<UtilisateurSuiviStudio[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_studio_suivi');
  if (error) throw new Error(error.message);
  return (data as UtilisateurSuiviStudio[] | null) ?? [];
}

//ms comment : Loads devices and latest sessions for one user
export async function lireDetailSuiviStudio(userId: string): Promise<DetailSuiviStudio | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('admin_studio_suivi_utilisateur', { la_personne: userId });
  if (error) throw new Error(error.message);
  return (data as DetailSuiviStudio | null) ?? null;
}
