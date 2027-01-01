/* SONAA STUDIO EST-IL SORTI ? Le site le demande a la base, il ne le sait plus
 * tout seul : le bouton « Activer la beta » de l'admin ouvre les liens sans
 * republier le site. Voir docs/adr/ADR-152-activer-la-beta.md. */

import { useEffect, useSyncExternalStore } from 'react';
import { type Telechargement } from './studio.ts';
import { supabase } from './supabase.ts';

//ms comment : The files to download, null before the release or while the answer is awaited
let paquets: Telechargement | null = null;
//ms comment : Last time the question was asked, in milliseconds
let demandeA = 0;
//ms comment : Who wants to know when the answer changes
const oreilles = new Set<() => void>();
//ms comment : Shortest time between two questions, in milliseconds
const REPOS = 30_000;

//ms comment : Reads an answer of the database; anything odd means not released
export function lireSortie(x: unknown): Telechargement | null {
  const p = x as Partial<Telechargement> | null;
  const lien = (l: unknown): l is string => typeof l === 'string' && l.startsWith('https://');
  return p && typeof p.version === 'string' && lien(p.mac) && lien(p.windows) ? { version: p.version, mac: p.mac, windows: p.windows } : null;
}
//ms comment : Asks the database; a failure keeps the last answer
export async function demanderLaSortie(): Promise<void> {
  if (!supabase || Date.now() - demandeA < REPOS) return;
  demandeA = Date.now();
  const { data, error } = await supabase.rpc('sortie_studio');
  if (error) return;
  const neuf = lireSortie(data);
  if (neuf?.version === paquets?.version && neuf?.mac === paquets?.mac && neuf?.windows === paquets?.windows) return;
  paquets = neuf;
  for (const o of oreilles) o();
}
//ms comment : Starts listening, and gives back how to stop
const ecouter = (o: () => void): (() => void) => {
  oreilles.add(o);
  return () => oreilles.delete(o);
};
//ms comment : The files to download, null before the release; asks again when the visitor comes back to the page
export function useSortieStudio(): Telechargement | null {
  //ms comment : Asks now, then each time the page is looked at again
  useEffect(() => {
    //ms comment : Asks without waiting
    const encore = (): void => void demanderLaSortie();
    encore();
    window.addEventListener('focus', encore);
    return () => window.removeEventListener('focus', encore);
  }, []);
  return useSyncExternalStore(ecouter, () => paquets, () => null);
}
