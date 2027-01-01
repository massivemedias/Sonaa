/* LES STATISTIQUES, LUES DANS LA BASE. Voir lib/mesure.ts pour ce qui est
 * mesure, et supabase/migrations/20261027120000_mesure.sql pour les deux
 * fonctions : `stats_site` (moderation seulement) et `stats_mes_mixtapes`
 * (un artiste, sur ses seules mixtapes). Un « visiteur » ou un « auditeur »
 * est une personne d'un jour : l'identifiant change chaque jour. */

import { supabase } from './supabase.ts';

//ms comment : Numbers of the site
export interface StatsSite {
  //ms comment : Number of visitors
  readonly visiteurs: number;
  //ms comment : Visitors of the period before
  readonly visiteurs_avant: number;
  //ms comment : Number of views
  readonly vues: number;
  //ms comment : Pages of the period before
  readonly vues_avant: number;
  //ms comment : Number of visits
  readonly sessions: number;
  //ms comment : Numbers, day by day
  readonly par_jour: readonly { jour: string; visiteurs: number; vues: number }[];
  //ms comment : Number of pages, or the pages
  readonly pages: readonly { chemin: string; vues: number; visiteurs: number }[];
  //ms comment : Where the visits come from
  readonly referents: readonly { referent: string; sessions: number }[];
  //ms comment : Country
  readonly pays: readonly { pays: string; visiteurs: number }[];
  //ms comment : Cities
  readonly villes: readonly { ville: string; pays: string; visiteurs: number }[];
  //ms comment : Visitors, by kind of device
  readonly appareils: readonly { appareil: string; visiteurs: number }[];
  //ms comment : Languages of the visitors
  readonly langues: readonly { langue: string; visiteurs: number }[];
  //ms comment : Pages seen by hour of the day
  readonly heures: readonly { heure: number; vues: number }[];
  //ms comment : Mixtapes
  readonly mixtapes: readonly { id: string; titre: string; auditeurs: number; minutes: number }[];
}

//ms comment : Numbers of an artist
export interface StatsArtiste {
  //ms comment : Plays since the start
  readonly ecoutes_total: number;
  //ms comment : Number of listeners
  readonly auditeurs: number;
  //ms comment : Minutes listened
  readonly minutes: number;
  //ms comment : Average listening time in seconds
  readonly moyenne_s: number;
  //ms comment : Number of mixes heard to the end
  readonly completes: number;
  //ms comment : Number of pages seen
  readonly vues_pages: number;
  //ms comment : Number of visitors on those pages
  readonly visiteurs_pages: number;
  //ms comment : Number of likes
  readonly likes: number;
  //ms comment : Comments, or their number
  readonly commentaires: number;
  //ms comment : Numbers, day by day
  readonly par_jour: readonly { jour: string; auditeurs: number; minutes: number }[];
  //ms comment : Country
  readonly pays: readonly { pays: string; auditeurs: number; minutes: number }[];
  //ms comment : Cities
  readonly villes: readonly { ville: string; pays: string; auditeurs: number }[];
  //ms comment : Sources used
  readonly sources: readonly { source: string; auditeurs: number }[];
  //ms comment : Visitors, by kind of device
  readonly appareils: readonly { appareil: string; auditeurs: number }[];
  //ms comment : Mixtapes
  readonly mixtapes: readonly {
    id: string;
    titre: string;
    duree_s: number | null;
    ecoutes: number;
    auditeurs: number;
    minutes: number;
    moyenne_s: number;
    likes: number;
    commentaires: number;
  }[];
}

//ms comment : Reads the numbers of the site
export async function statsSite(jours: number): Promise<StatsSite> {
  if (!supabase) throw new Error('base indisponible');
  const { data, error } = await supabase.rpc('stats_site', { jours });
  if (error) throw new Error(error.message);
  return data as StatsSite;
}

//ms comment : Reads the numbers of the person signed in
export async function statsMesMixtapes(jours: number): Promise<StatsArtiste> {
  if (!supabase) throw new Error('base indisponible');
  const { data, error } = await supabase.rpc('stats_mes_mixtapes', { jours });
  if (error) throw new Error(error.message);
  return data as StatsArtiste;
}

/* D'OU VIENT UNE VISITE, EN CLAIR. Les adresses de renvoi sont des noms
   d'hote (l.facebook.com, m.facebook.com, www.google.ca...) : on les range
   sous le nom du service, et on additionne. */
//ms comment : Known names for the sites that send visitors
const SERVICES: readonly [RegExp, string][] = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'X'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)reddit\.com$/, 'Reddit'],
  [/(^|\.)soundcloud\.com$/, 'SoundCloud'],
  [/(^|\.)linktr\.ee$/, 'Linktree'],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, 'WhatsApp'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, 'ChatGPT'],
  [/(^|\.)claude\.ai$/, 'Claude'],
  [/(^|\.)perplexity\.ai$/, 'Perplexity'],
  [/(^|\.)copilot\.microsoft\.com$/, 'Copilot'],
  [/(^|\.)gemini\.google\.com$/, 'Gemini'],
  [/(^|\.)ecosia\.org$/, 'Ecosia'],
  [/(^|\.)qwant\.com$/, 'Qwant'],
];

//ms comment : Name to show for a site that sends visitors
export function nomDeSource(referent: string, direct: string): string {
  if (!referent) return direct;
  for (const [motif, nom] of SERVICES) if (motif.test(referent)) return nom;
  return referent;
}

/** Les lignes regroupees sous un meme nom, additionnees, de la plus forte a
    la plus faible. */
//ms comment : Adds up the lines that have the same name
export function regrouper<T>(lignes: readonly T[], nom: (x: T) => string, valeur: (x: T) => number): { nom: string; valeur: number }[] {
  const m = new Map<string, number>();
  for (const x of lignes) m.set(nom(x), (m.get(nom(x)) ?? 0) + valeur(x));
  return [...m.entries()].map(([n, v]) => ({ nom: n, valeur: v })).sort((a, b) => b.valeur - a.valeur);
}
