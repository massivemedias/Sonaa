/* LE BOUTON REFRESH DE L'ADMIN (28 novembre 2026).
 *
 * Le navigateur ne parle jamais a GitHub : il demande a la passerelle
 * (api/refresh), qui verifie la moderation avec le jeton du compte et garde
 * pour elle le jeton GitHub. Voir worker/src/index.ts et
 * .github/workflows/refresh.yml. */

import { supabase } from './supabase.ts';

const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

export const PARTIES_REFRESH = ['labels', 'artistes', 'festivals', 'lieux', 'styles'] as const;
export type PartieRefresh = (typeof PARTIES_REFRESH)[number];

export interface PasseRefresh {
  readonly id: number;
  /** queued, in_progress, completed */
  readonly etat: string;
  /** success, failure, cancelled... ou null tant que la passe tourne. */
  readonly issue: string | null;
  readonly debut: string;
  readonly fin: string;
  readonly adresse: string;
}

export interface EtatRefresh {
  readonly passes: readonly PasseRefresh[];
  readonly prs: readonly { readonly numero: number; readonly titre: string; readonly adresse: string }[];
}

async function entetes(): Promise<Record<string, string>> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) throw new Error('session absente');
  return { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' };
}

async function lireErreur(r: Response): Promise<Error> {
  try {
    const j = (await r.json()) as { erreur?: string; message?: string };
    return new Error(j.erreur ?? j.message ?? String(r.status));
  } catch {
    return new Error(String(r.status));
  }
}

export async function etatRefresh(): Promise<EtatRefresh> {
  const r = await fetch(`${PASSERELLE}/api/refresh`, { headers: await entetes() });
  if (!r.ok) throw await lireErreur(r);
  return (await r.json()) as EtatRefresh;
}

export async function lancerRefresh(parties: readonly PartieRefresh[]): Promise<void> {
  const r = await fetch(`${PASSERELLE}/api/refresh`, { method: 'POST', headers: await entetes(), body: JSON.stringify({ parties }) });
  if (!r.ok) throw await lireErreur(r);
}
