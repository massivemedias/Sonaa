/* LE BOUTON REFRESH DE L'ADMIN (28 novembre 2026).
 *
 * Le navigateur ne parle jamais a GitHub : il demande a la passerelle
 * (api/refresh), qui verifie la moderation avec le jeton du compte et garde
 * pour elle le jeton GitHub. Voir worker/src/index.ts et
 * .github/workflows/refresh.yml. */

import { supabase } from './supabase.ts';

const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

export const PARTIES_REFRESH = ['labels', 'artistes', 'calendrier', 'emplois', 'festivals', 'lieux', 'styles'] as const;
export type PartieRefresh = (typeof PARTIES_REFRESH)[number];

/* CE QU'UNE PASSE VA COUTER, AFFICHE AVANT LE BOUTON ACCEPTER (2 decembre
   2026). Seules les parties qui passent par Claude coutent des jetons :
   labels, artistes et calendrier lisent des sources gratuites. Les chiffres
   sont une estimation par le haut (recherche web comprise, Claude Haiku 5.5
   depuis le 9 decembre 2026 ; avant, Opus 5.5 coutait ~4,30 $ la passe) ;
   le compte reel de chaque passe est ecrit dans le rapport de sa PR, et c'est
   lui qui doit corriger ces valeurs. */
const COUT: Readonly<Record<PartieRefresh, { readonly jetons: number; readonly dollars: number }>> = {
  labels: { jetons: 0, dollars: 0 },
  artistes: { jetons: 0, dollars: 0 },
  calendrier: { jetons: 0, dollars: 0 },
  /* Les offres d'emploi au Quebec : Guichet-Emplois et CITT, gratuites. */
  emplois: { jetons: 0, dollars: 0 },
  festivals: { jetons: 250_000, dollars: 0.15 },
  lieux: { jetons: 120_000, dollars: 0.08 },
  styles: { jetons: 120_000, dollars: 0.08 },
};

export function estimerRefresh(parties: Iterable<PartieRefresh>): { jetons: number; dollars: number } {
  let jetons = 0;
  let dollars = 0;
  for (const p of parties) {
    jetons += COUT[p].jetons;
    dollars += COUT[p].dollars;
  }
  return { jetons, dollars };
}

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
  readonly prs: readonly { readonly numero: number; readonly titre: string; readonly adresse: string; readonly branche: string }[];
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

/* L'ONGLET NOUVEAUTES : les propositions de la recherche (festivals, lieux,
   styles) d'une PR de refresh, et ce que Mika en garde. Voir
   scripts/refresh-ia.ts pour leur forme. */
export interface Proposition {
  readonly id: string;
  readonly categorie: 'festival' | 'lieu' | 'style';
  readonly nom: string;
  readonly ville: string | null;
  readonly pays: string | null;
  readonly pourquoi: string;
  readonly source: string;
  readonly garde: boolean | null;
}

export interface Propositions {
  readonly branche: string;
  readonly chemin: string | null;
  readonly propositions: readonly Proposition[];
}

export async function lirePropositions(branche: string): Promise<Propositions> {
  const r = await fetch(`${PASSERELLE}/api/refresh/propositions?branche=${encodeURIComponent(branche)}`, { headers: await entetes() });
  if (!r.ok) throw await lireErreur(r);
  return (await r.json()) as Propositions;
}

export async function garderPropositions(branche: string, chemin: string, garde: Readonly<Record<string, boolean | null>>): Promise<number> {
  const r = await fetch(`${PASSERELLE}/api/refresh/propositions`, {
    method: 'POST',
    headers: await entetes(),
    body: JSON.stringify({ branche, chemin, garde }),
  });
  if (!r.ok) throw await lireErreur(r);
  return ((await r.json()) as { gardees: number }).gardees;
}
