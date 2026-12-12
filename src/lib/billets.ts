/* CE QUE LES PAGES DE LA BILLETTERIE DEMANDENT A LA PASSERELLE. Voir
 * worker/src/billetterie.ts et docs/adr/ADR-129-billetterie.md. */

import type { ActionPorte, BilletDeLaListe, GenreType, Invite, QuestionSaisie, StatutEvenement } from './billetterie.ts';
import { supabase } from './supabase.ts';

const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev/api/billetterie';

export interface TypePublic {
  readonly id: string;
  readonly nom: string;
  readonly description: string | null;
  readonly genre: GenreType;
  /** Ce que paie l'acheteur, tout inclus. Pour un prix libre : le minimum. */
  readonly prix: number;
  /** La part de frais de service comprise dans le prix, quand
      l'organisateur les ajoute a son prix. */
  readonly frais: number;
  readonly prix_libre: boolean;
  readonly places: number;
  readonly min: number;
  readonly max: number;
  /** En vente a partir de cette date ; nul s'il l'est deja. */
  readonly bientot: string | null;
  /** Le rabais du code tape, par unite, en cents. */
  readonly rabais: number;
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
  readonly attente: boolean;
  readonly reporte_de: string | null;
  readonly questions: readonly QuestionSaisie[];
  readonly noms_par_billet: boolean;
  readonly conditions: string | null;
  readonly infolettre: boolean;
  readonly code: { code: string; valide: boolean } | null;
  readonly types: readonly TypePublic[];
  readonly autres_dates: readonly { id: string; debut: string }[];
}

export interface BilletPublic {
  readonly code: string;
  readonly evenement: string;
  readonly type: string;
  readonly genre: GenreType;
  readonly reporte_de: string | null;
  readonly statut_soiree: StatutEvenement;
  readonly prix: number;
  readonly nom: string;
  readonly statut: 'valide' | 'annule' | 'transfere';
  readonly scanne: string | null;
  readonly titre: string;
  readonly lieu: string;
  readonly adresse: string | null;
  readonly debut: string;
  readonly ville: string;
  readonly organisateur: string;
  readonly tps: string | null;
  readonly tvq: string | null;
  readonly transferable: boolean;
}

export interface TypeOrganisateur {
  readonly id: string;
  readonly nom: string;
  readonly description: string | null;
  readonly genre: GenreType;
  readonly prix: number;
  readonly prix_libre: boolean;
  readonly quantite: number;
  readonly vendus: number;
  readonly places: number;
  readonly debut_vente: string | null;
  readonly fin_vente: string | null;
  readonly min: number;
  readonly max: number;
  readonly cache: boolean;
  /** L'identifiant du palier precedent. */
  readonly apres: string | null;
  readonly actif: boolean;
}

export interface CodeOrganisateur {
  readonly code: string;
  readonly rabais_pc: number;
  readonly rabais_fixe: number;
  readonly max: number | null;
  readonly utilises: number;
  readonly fin: string | null;
  readonly types: readonly string[] | null;
  readonly debloque: boolean;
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
  readonly capacite: number | null;
  readonly liste_attente: boolean;
  readonly vente_porte: boolean;
  readonly rappel: boolean;
  readonly cle_scan: string;
  readonly questions: readonly QuestionSaisie[];
  readonly noms_par_billet: boolean;
  readonly conditions: string | null;
  readonly infolettre: boolean;
  readonly message_achat: string | null;
  readonly frais_acheteur: boolean;
  readonly retenues: number;
  readonly publier_le: string | null;
  readonly reporte_de: string | null;
  readonly serie: string | null;
  readonly types: readonly TypeOrganisateur[];
  readonly codes: readonly CodeOrganisateur[];
  readonly liens: readonly { code: string; nom: string; vues: number }[];
  readonly vendus: number;
  readonly invites: number;
  readonly porte: number;
  readonly manuel: number;
  readonly extras: number;
  readonly entres: number;
  readonly brut: number;
  readonly porte_montant: number;
  readonly manuel_montant: number;
  readonly dons: number;
  readonly commission: number;
  readonly attente: number;
  readonly attente_a_prevenir: number;
  readonly paniers: number;
}

export type Source = 'en_ligne' | 'invite' | 'porte' | 'manuel';

export interface BilletDeCommande {
  readonly code: string;
  readonly type: string;
  readonly genre: GenreType;
  readonly prix: number;
  readonly statut: 'valide' | 'annule' | 'transfere';
  readonly scanne: string | null;
  readonly detenteur: string;
}

export interface CommandeOrganisateur {
  readonly id: string;
  readonly cree: string;
  readonly payee: string | null;
  readonly nom: string;
  readonly courriel: string | null;
  readonly source: Source;
  readonly statut: 'payee' | 'remboursee';
  readonly montant: number;
  readonly rabais: number;
  readonly code_promo: string | null;
  readonly commission: number;
  readonly rembourse: number;
  readonly portier: string | null;
  /** Payee par Stripe : un remboursement passe par la carte. */
  readonly carte: boolean;
  readonly lien: string | null;
  readonly reponses: readonly { q: string; r: string }[] | null;
  readonly infolettre: boolean;
  readonly note: string | null;
  readonly dons: number;
  readonly billets: readonly BilletDeCommande[];
}

export interface Panier {
  readonly id: string;
  readonly cree: string;
  readonly nom: string;
  readonly courriel: string;
  readonly montant: number;
  readonly relance: string | null;
  readonly lignes: readonly { nom: string; quantite: number }[];
}

export interface Rapport {
  readonly types: readonly { nom: string; genre: GenreType; quantite: number; places: number; invites: boolean; billets: number; entres: number; montant: number }[];
  readonly liens: readonly { code: string; nom: string; vues: number; actif: boolean; commandes: number; billets: number; montant: number }[];
  readonly jours: readonly { jour: string; billets: number; montant: number }[];
  readonly entrees: readonly { quart: string; entrees: number }[];
  readonly sources: readonly { source: Source; billets: number; montant: number }[];
  readonly codes: readonly { code: string; utilises: number; max: number | null; rabais: number }[];
  readonly remboursements: number;
}

export interface EtatOrganisateur {
  readonly organisateur: { nom: string; courriel: string; branche: boolean; pret: boolean; tps: string | null; tvq: string | null; notifier: boolean } | null;
  readonly evenements: readonly EvenementOrganisateur[];
  readonly paiement: boolean;
  /** Vrai quand un compte Stripe existant peut etre branche (OAuth). */
  readonly existant?: boolean;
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

const poster = (route: string, corps: unknown, h: Record<string, string> = { 'Content-Type': 'application/json' }, signal?: AbortSignal) =>
  fetch(`${PASSERELLE}/${route}`, { method: 'POST', headers: h, body: JSON.stringify(corps), ...(signal ? { signal } : {}) });

export const evenementPublic = async (q: { id: string; code?: string; ref?: string } | { soiree: string }): Promise<{ evenement: EvenementPublic | null; paiement: boolean }> =>
  lire(await fetch(`${PASSERELLE}/evenement?${new URLSearchParams(q).toString()}`));

export const attendre = async (a: { evenement: string; nom: string; courriel: string; langue: string; motif: 'complet' | 'ouverture' }): Promise<void> => {
  await lire(await poster('attente', a));
};

/** Payer sur son telephone une vente composee par la porte. */
export const payerALaPorte = async (commande: string): Promise<{ url?: string; payee?: boolean }> => lire(await fetch(`${PASSERELLE}/payer?commande=${commande}`));

export const transferer = async (t: { code: string; nom: string; courriel: string; langue: string }): Promise<{ code: string }> => lire(await poster('billet/transferer', t));

export const retrouver = async (courriel: string, langue: string): Promise<void> => {
  await lire(await poster('retrouver', { courriel, langue }));
};

export const commander = async (c: unknown): Promise<{ url?: string; gratuit?: boolean; billets?: { code: string; type: string }[] }> => lire(await poster('commander', c));

export const confirmer = async (session: string, compte: string): Promise<{ payee: boolean }> => lire(await poster('confirmer', { session, compte }));

export const billetPublic = async (code: string): Promise<{ billet: BilletPublic }> => lire(await fetch(`${PASSERELLE}/billet?code=${encodeURIComponent(code)}`));

export const etatOrganisateur = async (): Promise<EtatOrganisateur> => lire(await fetch(`${PASSERELLE}/organisateur`, { headers: await connecte() }));

export const enregistrerOrganisateur = async (o: { nom: string; courriel: string; tps: string; tvq: string; notifier: boolean }): Promise<void> => {
  await lire(await poster('organisateur', o, await connecte()));
};

export const brancherStripe = async (): Promise<{ url: string }> => lire(await poster('organisateur/connecter', {}, await connecte()));
export const brancherStripeExistant = async (): Promise<{ url: string }> => lire(await poster('organisateur/existant', {}, await connecte()));

export const enregistrerEvenement = async (e: unknown): Promise<{ id: string }> => lire(await poster('evenement', e, await connecte()));

export const nouvelleCle = async (evenement: string): Promise<{ cle: string }> => lire(await poster('evenement/cle', { evenement }, await connecte()));

export const annulerSoiree = async (evenement: string): Promise<{ rembourses: number; restants: number }> => lire(await poster('evenement/annuler', { evenement }, await connecte()));

const lireOrg = async <T>(route: string, evenement: string): Promise<T> =>
  (await lire<{ donnees: T }>(await fetch(`${PASSERELLE}/${route}?evenement=${evenement}`, { headers: await connecte() }))).donnees;

export const commandes = (evenement: string): Promise<CommandeOrganisateur[]> => lireOrg('commandes', evenement);
export const listeAttente = (evenement: string): Promise<{ nom: string; courriel: string; cree: string; prevenu: string | null; motif: 'complet' | 'ouverture' }[]> =>
  lireOrg('attente', evenement);
export const rapport = (evenement: string): Promise<Rapport> => lireOrg('rapport', evenement);
export const paniers = (evenement: string): Promise<Panier[]> => lireOrg('paniers', evenement);

export const modifierCommande = async (commande: string, nom: string, courriel: string | null, note: string): Promise<void> => {
  await lire(await poster('commande/modifier', { commande, nom, courriel, note }, await connecte()));
};
export const commandeManuelle = async (c: { evenement: string; type: string; quantite: number; nom: string; courriel: string | null; montant: number; langue: string; envoyer: boolean }): Promise<{ billets: number }> =>
  lire(await poster('commande/manuelle', c, await connecte()));
export const relancer = async (commande: string): Promise<void> => {
  await lire(await poster('commande/relancer', { commande }, await connecte()));
};
export const reporter = async (evenement: string, debut: string): Promise<{ prevenus: number }> => lire(await poster('evenement/reporter', { evenement, debut }, await connecte()));
export const renvoyer = async (commande: string): Promise<void> => {
  await lire(await poster('commande/renvoyer', { commande }, await connecte()));
};
export const rembourser = async (evenement: string, commande: string, code: string | null): Promise<void> => {
  await lire(await poster('commande/rembourser', { evenement, commande, code }, await connecte()));
};
export const inviter = async (evenement: string, invites: readonly Invite[], langue: string, envoyer: boolean): Promise<{ ajoutes: number; billets: number }> =>
  lire(await poster('invites', { evenement, invites, langue, envoyer }, await connecte()));
export const prevenirAttente = async (evenement: string): Promise<{ prevenus: number }> => lire(await poster('attente/prevenir', { evenement }, await connecte()));
export const ecrireParticipants = async (m: { evenement: string; sujet: string; texte: string; type: string | null }): Promise<{ envoyes: number; coupes: number }> =>
  lire(await poster('message', m, await connecte()));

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

export interface TypePorte {
  readonly id: string;
  readonly nom: string;
  readonly genre?: GenreType;
  /** Le prix encaisse par la porte elle-meme. */
  readonly prix: number;
  /** Le prix paye par carte sur le telephone de l'acheteur (frais compris
      quand l'organisateur les ajoute). */
  readonly carte?: number;
  readonly places: number;
  readonly restant: number;
}

export interface ListePorte {
  readonly titre: string;
  readonly lieu: string;
  readonly debut: string;
  /** L'heure de la base : la prochaine liste ne demande que ce qui a change
      depuis. */
  readonly maintenant?: string;
  /** Faux : seulement ce qui a change depuis la liste precedente. */
  readonly complete?: boolean;
  readonly vente_porte?: boolean;
  /** La porte peut faire payer par carte sur le telephone de l'acheteur. */
  readonly carte?: boolean;
  readonly capacite?: number | null;
  readonly types?: readonly TypePorte[];
  readonly billets: readonly BilletDeLaListe[];
}

export async function listePorte(evenement: string, cle: string, depuis?: string | null): Promise<ListePorte> {
  const q = new URLSearchParams({ evenement, cle });
  if (depuis) q.set('depuis', depuis);
  return lire(await fetch(`${PASSERELLE}/scan/liste?${q.toString()}`));
}

/** `entree` : l'heure de l'entree qu'on annule. La base n'efface que
    celle-la : une autre porte a pu faire entrer le billet entre-temps. */
export const annulerEnLigne = async (s: { evenement: string; cle: string; code: string; portier: string; quand: string; entree?: string | null }): Promise<{ annule: boolean }> =>
  lire(await poster('scan/annuler', s));

export const vendreALaPorte = async (v: { evenement: string; cle: string; type: string; quantite: number; nom: string; portier: string }): Promise<{ montant: number; billets: number }> =>
  lire(await poster('scan/vente', v));

export const vendreParCarte = async (v: { evenement: string; cle: string; type: string; quantite: number; nom: string; portier: string }): Promise<{ commande: string; montant: number; lien: string }> =>
  lire(await poster('scan/carte', v));

export const etatVenteParCarte = async (evenement: string, cle: string, commande: string): Promise<{ statut: 'ouverte' | 'payee' | 'expiree' | 'remboursee'; montant: number; billets: number }> =>
  lire(await fetch(`${PASSERELLE}/scan/carte?${new URLSearchParams({ evenement, cle, commande }).toString()}`));

export interface ReponseScan {
  readonly resultat: 'entre' | 'deja' | 'annule' | 'inconnu';
  readonly type: string | null;
  readonly nom: string | null;
  readonly scanne: string | null;
  readonly par: string | null;
  readonly genre?: GenreType | null;
}

export const scannerEnLigne = async (s: { evenement: string; cle: string; code: string; portier: string; quand: string }, signal?: AbortSignal): Promise<ReponseScan> =>
  lire(await poster('scan', s, undefined, signal));

/* LA PORTE GARDEE DANS LE TELEPHONE : la cle, le nom du portier, la liste et
   les entrees pas encore envoyees. Sans stockage (navigation privee), la
   porte marche en ligne seulement. */
export interface PorteGardee {
  readonly evenement: string;
  readonly cle: string;
  readonly portier: string;
  readonly liste: ListePorte | null;
  readonly majA: string | null;
  readonly enAttente: readonly ActionPorte[];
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
