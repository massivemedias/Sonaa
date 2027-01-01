/* LE DECOMPTE DE LA BETA, sur la page de commande. Voir
 * docs/adr/ADR-164-la-commande-et-le-decompte.md.
 *
 * La fin vient de la base, celle que l'onglet Beta de l'admin regle et que le
 * logiciel lit : repousser la beta la repousse partout. La question part SANS
 * le compte du visiteur : avec lui, la base le compterait comme quelqu'un qui a
 * ouvert le logiciel. */

import { useEffect, useState } from 'react';

//ms comment : Address of the database
const url = import.meta.env.VITE_SUPABASE_URL ?? '';
//ms comment : Public key of the database
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
//ms comment : One day, in milliseconds
const JOUR = 86_400_000;
//ms comment : First day of the beta, midnight in Montreal
const DEBUT = Date.parse('2027-01-02T05:00:00Z');
//ms comment : End used until the database answers: midnight in Montreal after January 29
export const FIN_PREVUE = Date.parse('2027-01-30T05:00:00Z');

/** Les jours d'acces qui restent, aujourd'hui compris ; zero une fois finie.
    Avant l'ouverture, la duree entiere : rien ne s'use tant que rien n'est la. */
//ms comment : Days of beta left; fin = end and maintenant = now, both in milliseconds
export const joursDeBeta = (fin: number, maintenant: number): number => Math.max(0, Math.ceil((fin - Math.max(maintenant, DEBUT)) / JOUR));

//ms comment : Reads the answer of the database; null when it makes no sense. A beta switched off ends now
export function lireFin(x: unknown, maintenant: number): number | null {
  const r = x as { fermee?: unknown; fin?: unknown } | null;
  if (!r || typeof r.fin !== 'number' || !(r.fin > 0)) return null;
  return r.fermee === true ? Math.min(r.fin, maintenant) : r.fin;
}

//ms comment : End of the beta in milliseconds, for a page
export function useFinBeta(): number {
  //ms comment : End known so far
  const [fin, setFin] = useState(FIN_PREVUE);
  //ms comment : Asks once; a failure keeps the planned end
  useEffect(() => {
    if (!url || !key) return;
    let la = true;
    void fetch(`${url}/rest/v1/rpc/etat_beta_studio`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ la_version: 1_000_000, la_langue: 'fr' }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((x) => {
        const f = lireFin(x, Date.now());
        if (la && f !== null) setFin(f);
      })
      .catch(() => undefined);
    return () => {
      la = false;
    };
  }, []);
  return fin;
}
