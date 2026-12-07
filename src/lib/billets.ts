/* CE QUE LES PAGES DE LA BILLETTERIE DEMANDENT A LA PASSERELLE. Voir
 * worker/src/billetterie.ts et docs/adr/ADR-129-billetterie.md. */

import type { BilletDeLaListe, StatutEvenement } from './billetterie.ts';
import { supabase } from './supabase.ts';

const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev/api/billetterie';

export interface TypePublic {
  readonly id: string;
  readonly nom: string;
  readonly prix: number;
  readonly restant: number;
}

export interface EvenementPublic {
  readonly id: string;
  readonly soiree_id: string | null;
  readonly titre: string;
  readonly ville: string;
  readonly lieu: string;
  readonly adresse: string | null;
  readonly debut: string;
  readonly description: string | null;
  readonly organisateur: string;
  readonly taxes: boolean;
  readonly types: readonly TypePublic[];
}

export interface BilletPublic {
  readonly code: string;
  readonly evenement: string;
  readonly type: string;
  readonly prix: number;
  readonly nom: string;
  readonly statut: 'valide' | 'annule';
  readonly scanne: string | null;
  readonly titre: string;
  readonly lieu: string;
  readonly adresse: string | null;
  readonly debut: string;
  readonly ville: string;
  readonly organisateur: string;
  readonly tps: string | null;
  readonly tvq: string | null;
}

export interface TypeOrganisateur {
  readonly id: string;
  readonly nom: string;
  readonly prix: number;
  readonly quantite: number;
  readonly vendus: number;
  readonly fin_vente: string | null;
  readonly actif: boolean;
}

export interface EvenementOrganisateur {
  readonly id: string;
  readonly soiree_id: string | null;
  readonly titre: string;
  readonly ville: string;
  readonly lieu: string;
  readonly adresse: string | null;
  readonly debut: string;
  readonly description: string | null;
  readonly statut: StatutEvenement;
  readonly cle_scan: string;
  readonly types: readonly TypeOrganisateur[];
  readonly vendus: number;
  readonly entres: number;
  readonly brut: number;
  readonly commission: number;
}

export interface EtatOrganisateur {
  readonly organisateur: { nom: string; courriel: string; branche: boolean; pret: boolean; tps: string | null; tvq: string | null } | null;
  readonly evenements: readonly EvenementOrganisateur[];
  readonly paiement: boolean;
}

export class ErreurBillets extends Error {
  constructor(
    readonly code: string,
    readonly statut: number
  ) {
    super(code);
  }
}

async function lire<T>(r: Response): Promise<T> {
  const j = (await r.json().catch(() => null)) as (T & { erreur?: string }) | null;
  if (!r.ok || !j) throw new ErreurBillets(j?.erreur ?? String(r.status), r.status);
  return j;
}

async function connecte(): Promise<Record<string, string>> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (!session) throw new ErreurBillets('connexion requise', 401);
  return { Authorization: `Bearer ${session.access_token}`, 'Content-Type': 'application/json' };
}

const poster = (route: string, corps: unknown, h: Record<string, string> = { 'Content-Type': 'application/json' }) =>
  fetch(`${PASSERELLE}/${route}`, { method: 'POST', headers: h, body: JSON.stringify(corps) });

export const evenementPublic = async (q: { id: string } | { soiree: string }): Promise<{ evenement: EvenementPublic | null; paiement: boolean }> =>
  lire(await fetch(`${PASSERELLE}/evenement?${new URLSearchParams(q).toString()}`));

export const commander = async (c: unknown): Promise<{ url?: string; gratuit?: boolean; billets?: { code: string; type: string }[] }> => lire(await poster('commander', c));

export const confirmer = async (session: string, compte: string): Promise<{ payee: boolean }> => lire(await poster('confirmer', { session, compte }));

export const billetPublic = async (code: string): Promise<{ billet: BilletPublic }> => lire(await fetch(`${PASSERELLE}/billet?code=${encodeURIComponent(code)}`));

export const etatOrganisateur = async (): Promise<EtatOrganisateur> => lire(await fetch(`${PASSERELLE}/organisateur`, { headers: await connecte() }));

export const enregistrerOrganisateur = async (o: { nom: string; courriel: string; tps: string; tvq: string }): Promise<void> => {
  await lire(await poster('organisateur', o, await connecte()));
};

export const brancherStripe = async (): Promise<{ url: string }> => lire(await poster('organisateur/connecter', {}, await connecte()));

export const enregistrerEvenement = async (e: unknown): Promise<{ id: string }> => lire(await poster('evenement', e, await connecte()));

export const nouvelleCle = async (evenement: string): Promise<{ cle: string }> => lire(await poster('evenement/cle', { evenement }, await connecte()));

/** Le CSV, telecharge par le navigateur. */
export async function exporter(evenement: string, nom: string): Promise<void> {
  const r = await fetch(`${PASSERELLE}/export?evenement=${evenement}`, { headers: await connecte() });
  if (!r.ok) throw new ErreurBillets(String(r.status), r.status);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(await r.blob());
  a.download = `${nom.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}-billets.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export interface ListePorte {
  readonly titre: string;
  readonly lieu: string;
  readonly debut: string;
  readonly billets: readonly BilletDeLaListe[];
}

export const listePorte = async (evenement: string, cle: string): Promise<ListePorte> =>
  lire(await fetch(`${PASSERELLE}/scan/liste?${new URLSearchParams({ evenement, cle }).toString()}`));

export const scannerEnLigne = async (s: { evenement: string; cle: string; code: string; portier: string; quand: string }): Promise<{ resultat: 'entre' | 'deja' | 'annule' | 'inconnu'; type: string | null; nom: string | null; scanne: string | null; par: string | null }> =>
  lire(await poster('scan', s));

/* LA PORTE GARDEE DANS LE TELEPHONE : la cle, le nom du portier, la liste et
   les entrees pas encore envoyees. Sans stockage (navigation privee), la
   porte marche en ligne seulement. */
export interface PorteGardee {
  readonly evenement: string;
  readonly cle: string;
  readonly portier: string;
  readonly liste: ListePorte | null;
  readonly majA: string | null;
  readonly enAttente: readonly { code: string; quand: string }[];
}

const CLE_PORTE = 'sonaa-porte';

export function porteGardee(): PorteGardee | null {
  try {
    const brut = localStorage.getItem(CLE_PORTE);
    return brut ? (JSON.parse(brut) as PorteGardee) : null;
  } catch {
    return null;
  }
}

export function garderPorte(p: PorteGardee): void {
  try {
    localStorage.setItem(CLE_PORTE, JSON.stringify(p));
  } catch {
    /* rien a faire : la porte marche en ligne */
  }
}
