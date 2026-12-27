/* LE BOUTON REFRESH DE L'ADMIN (28 novembre 2026).
 *
 * Le navigateur ne parle jamais a GitHub : il demande a la passerelle
 * (api/refresh), qui verifie la moderation avec le jeton du compte et garde
 * pour elle le jeton GitHub. Voir worker/src/index.ts et
 * .github/workflows/refresh.yml. */

import { supabase } from './supabase.ts';

//ms comment : Address of our Cloudflare worker
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

//ms comment : Parts of the site that can be updated
export const PARTIES_REFRESH = ['labels', 'artistes', 'calendrier', 'festivals', 'lieux', 'styles'] as const;
//ms comment : One of those parts
export type PartieRefresh = (typeof PARTIES_REFRESH)[number];

/* CE QU'UNE PASSE VA COUTER, AFFICHE AVANT LE BOUTON ACCEPTER (2 decembre
   2026). Seules les parties qui passent par Claude coutent des jetons :
   labels, artistes et calendrier lisent des sources gratuites. Les chiffres
   sont une estimation par le haut (recherche web comprise, Claude Haiku 5.5
   depuis le 9 decembre 2026 ; avant, Opus 5.5 coutait ~4,30 $ la passe) ;
   le compte reel de chaque passe est ecrit dans le rapport de sa PR, et c'est
   lui qui doit corriger ces valeurs. */
//ms comment : What each part costs
const COUT: Readonly<Record<PartieRefresh, { readonly jetons: number; readonly dollars: number }>> = {
  labels: { jetons: 0, dollars: 0 },
  artistes: { jetons: 0, dollars: 0 },
  calendrier: { jetons: 0, dollars: 0 },
  festivals: { jetons: 250_000, dollars: 0.15 },
  lieux: { jetons: 120_000, dollars: 0.08 },
  styles: { jetons: 120_000, dollars: 0.08 },
};

//ms comment : Adds up what an update will cost
export function estimerRefresh(parties: Iterable<PartieRefresh>): { jetons: number; dollars: number } {
  let jetons = 0;
  let dollars = 0;
  for (const p of parties) {
    jetons += COUT[p].jetons;
    dollars += COUT[p].dollars;
  }
  return { jetons, dollars };
}

//ms comment : One run of the update
export interface PasseRefresh {
  //ms comment : Unique identifier
  readonly id: number;
  /** queued, in_progress, completed */
  //ms comment : Whether it waits, runs or is over
  readonly etat: string;
  /** success, failure, cancelled... ou null tant que la passe tourne. */
  //ms comment : How it ended
  readonly issue: string | null;
  //ms comment : Start
  readonly debut: string;
  //ms comment : End
  readonly fin: string;
  //ms comment : Address
  readonly adresse: string;
}

//ms comment : State of the updates
export interface EtatRefresh {
  //ms comment : Latest runs
  readonly passes: readonly PasseRefresh[];
  //ms comment : Changes ready to be checked
  readonly prs: readonly { readonly numero: number; readonly titre: string; readonly adresse: string; readonly branche: string }[];
}

//ms comment : Headers that prove who is signed in
async function entetes(): Promise<Record<string, string>> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) throw new Error('session absente');
  return { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' };
}

//ms comment : Reads an error of the server
async function lireErreur(r: Response): Promise<Error> {
  try {
    const j = (await r.json()) as { erreur?: string; message?: string };
    return new Error(j.erreur ?? j.message ?? String(r.status));
  } catch {
    return new Error(String(r.status));
  }
}

//ms comment : Reads the state of the updates
export async function etatRefresh(): Promise<EtatRefresh> {
  const r = await fetch(`${PASSERELLE}/api/refresh`, { headers: await entetes() });
  if (!r.ok) throw await lireErreur(r);
  return (await r.json()) as EtatRefresh;
}

//ms comment : Starts an update
export async function lancerRefresh(parties: readonly PartieRefresh[]): Promise<void> {
  const r = await fetch(`${PASSERELLE}/api/refresh`, { method: 'POST', headers: await entetes(), body: JSON.stringify({ parties }) });
  if (!r.ok) throw await lireErreur(r);
}

/* L'ONGLET NOUVEAUTES : les propositions de la recherche (festivals, lieux,
   styles) d'une PR de refresh, et ce que Mika en garde. Voir
   scripts/refresh-ia.ts pour leur forme. */
//ms comment : Something new found by an update
export interface Proposition {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Category
  readonly categorie: 'festival' | 'lieu' | 'style';
  //ms comment : Name
  readonly nom: string;
  //ms comment : City
  readonly ville: string | null;
  //ms comment : Country
  readonly pays: string | null;
  //ms comment : The reason why
  readonly pourquoi: string;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Kept, refused, or not decided yet
  readonly garde: boolean | null;
}

//ms comment : Everything new found by an update
export interface Propositions {
  //ms comment : Branch the proposal came from
  readonly branche: string;
  //ms comment : Path of the page or file
  readonly chemin: string | null;
  //ms comment : Proposals of the visitors
  readonly propositions: readonly Proposition[];
}

//ms comment : Reads what an update found
export async function lirePropositions(branche: string): Promise<Propositions> {
  const r = await fetch(`${PASSERELLE}/api/refresh/propositions?branche=${encodeURIComponent(branche)}`, { headers: await entetes() });
  if (!r.ok) throw await lireErreur(r);
  return (await r.json()) as Propositions;
}

//ms comment : Saves what is kept and what is refused
export async function garderPropositions(branche: string, chemin: string, garde: Readonly<Record<string, boolean | null>>): Promise<number> {
  const r = await fetch(`${PASSERELLE}/api/refresh/propositions`, {
    method: 'POST',
    headers: await entetes(),
    body: JSON.stringify({ branche, chemin, garde }),
  });
  if (!r.ok) throw await lireErreur(r);
  return ((await r.json()) as { gardees: number }).gardees;
}
