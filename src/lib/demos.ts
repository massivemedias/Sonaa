/* LES DEMOS POUR LES LABELS, facon LabelRadar. Voir
 * docs/adr/ADR-134-demos-pour-les-labels.md et
 * supabase/migrations/20261125120000_demos_pour_les_labels.sql.
 *
 * Un artiste depose un morceau, choisit un extrait de vingt secondes et
 * l'envoie au radar (tous les labels verifies) ou a un label qui ecoute ici.
 * Un label verifie par Mika parcourt son radar par style, retient, passe ou
 * signe ; retenir lui rend le contact de l'artiste.
 *
 * Ce qui protege les donnees, ce sont les politiques RLS et les fonctions en
 * base : la table des demos ne se lit que par son auteur et la moderation,
 * les labels passent par radar_demos(). Ce fichier ne fait que les appeler. */

import { supabase } from './supabase.ts';
import { deposerAudio, type Avancement } from './sets.ts';

//ms comment : Address of our Cloudflare worker
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

/** Le plafond d'un fichier de demo, le meme que la contrainte en base. */
//ms comment : Largest demo file allowed, in bytes
export const DEMO_TAILLE_MAX = 200 * 1024 * 1024;
/** La longueur de l'extrait qu'un label entend avant de retenir. */
//ms comment : Length of the extract a label hears first, in seconds
export const EXTRAIT_S = 20;
/** Trois styles au plus : au-dela, une demo n'est plus classee nulle part. */
//ms comment : Most styles for one demo
export const STYLES_DEMO_MAX = 3;
/** Les styles qu'un label declare ecouter. */
//ms comment : Most styles a label can say it listens to
export const STYLES_LABEL_MAX = 12;

/* LES TONALITES EN NOTATION CAMELOT, celle des DJ : 8A est la mineur, 8B do
   majeur. La base n'accepte que ces vingt-quatre valeurs. */
//ms comment : Musical keys written the way DJs do
export const TONALITES: readonly string[] = Array.from({ length: 12 }, (_, i) => [`${i + 1}A`, `${i + 1}B`]).flat();

//ms comment : What a label can decide
export const DECISIONS = ['retenu', 'passe', 'signe'] as const;
//ms comment : A decision, or only listened to
export type Decision = 'ecoute' | (typeof DECISIONS)[number];
//ms comment : State of the account of a label
export type StatutLabel = 'demande' | 'verifie' | 'refuse';

//ms comment : A demo
export interface Demo {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : User who owns it
  readonly user_id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Music styles
  readonly styles: readonly string[];
  //ms comment : Tempo in beats per minute
  readonly bpm: number | null;
  //ms comment : Musical key
  readonly tonalite: string | null;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Contact information
  readonly contact: string | null;
  //ms comment : Path of the audio file in the storage
  readonly audio_path: string;
  //ms comment : Duration in seconds
  readonly duree_s: number | null;
  //ms comment : Waveform, as levels
  readonly onde: string | null;
  //ms comment : Second where the preview starts
  readonly extrait_s: number;
  //ms comment : When it was created
  readonly created_at: string;
}

//ms comment : A demo sent somewhere
export interface Envoi {
  //ms comment : Identifier of the demo
  readonly demo_id: string;
  /** null : le radar, tous les labels verifies. */
  //ms comment : Short name of the label
  readonly label_slug: string | null;
}

//ms comment : What a label did with a demo
export interface Suivi {
  //ms comment : Identifier of the demo
  readonly demo_id: string;
  //ms comment : Short name of the label
  readonly label_slug: string;
  //ms comment : Name of the label
  readonly label_nom: string;
  //ms comment : Decision of the label
  readonly decision: Decision;
  //ms comment : Message shown or sent
  readonly message: string | null;
  //ms comment : When it last changed
  readonly updated_at: string;
}

//ms comment : A label that receives demos here
export interface LabelOuvert {
  //ms comment : Short name of the label
  readonly label_slug: string;
  //ms comment : Name of the label
  readonly label_nom: string;
  //ms comment : Music styles
  readonly styles: readonly string[];
}

//ms comment : The account of a label
export interface CompteLabel {
  //ms comment : Short name of the label
  readonly label_slug: string;
  //ms comment : Name of the label
  readonly label_nom: string;
  //ms comment : Role
  readonly role: string | null;
  //ms comment : Proof given by the person
  readonly preuve: string;
  //ms comment : Music styles
  readonly styles: readonly string[];
  //ms comment : Current status
  readonly statut: StatutLabel;
  //ms comment : When it was created
  readonly created_at: string;
}

//ms comment : A demo, as a label sees it
export interface DemoRadar {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Music styles
  readonly styles: readonly string[];
  //ms comment : Tempo in beats per minute
  readonly bpm: number | null;
  //ms comment : Musical key
  readonly tonalite: string | null;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Path of the audio file in the storage
  readonly audio_path: string;
  //ms comment : Duration in seconds
  readonly duree_s: number | null;
  //ms comment : Waveform, as levels
  readonly onde: string | null;
  //ms comment : Second where the preview starts
  readonly extrait_s: number;
  //ms comment : When it was created
  readonly created_at: string;
  /** Envoyee a ce label en particulier, et pas seulement au radar. */
  //ms comment : True when it was sent to this label only
  readonly prive: boolean;
  //ms comment : Message of the artist
  readonly message_artiste: string | null;
  //ms comment : Decision of the label
  readonly decision: Decision | null;
  //ms comment : Message sent with the decision
  readonly decision_message: string | null;
  /** Rendu seulement quand le label a retenu ou signe. */
  //ms comment : Contact information
  readonly contact: string | null;
}

//ms comment : The account of a label, as the admin sees it
export interface CompteLabelAdmin extends CompteLabel {
  //ms comment : User who owns it
  readonly user_id: string;
  //ms comment : Email address
  readonly courriel: string | null;
}

//ms comment : A demo, as the admin sees it
export interface DemoAdmin {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Music styles
  readonly styles: readonly string[];
  //ms comment : Path of the audio file in the storage
  readonly audio_path: string;
  //ms comment : When it was created
  readonly created_at: string;
  //ms comment : Email address
  readonly courriel: string | null;
  //ms comment : Number of times it was sent
  readonly n_envois: number;
  //ms comment : True when every label can see it
  readonly au_radar: boolean;
  //ms comment : Number of labels that kept it
  readonly n_retenues: number;
}

/* LES ERREURS DE LA BASE ONT DES NOMS. Les declencheurs levent des messages
   courts (demos_plafond, label_ferme...) que l'interface traduit ; tout le
   reste devient « erreur ». */
//ms comment : Names of the errors sent by the database
export type CodeErreur =
  | 'demos_plafond'
  | 'demos_semaine'
  | 'envois_mois'
  | 'label_ferme'
  | 'label_non_verifie'
  | 'deja_demande'
  | 'erreur';

//ms comment : An error about demos
export class ErreurDemos extends Error {
  //ms comment : Keeps the name of the error
  constructor(readonly code: CodeErreur, detail?: string) {
    super(detail ?? code);
  }
}

//ms comment : Every name of error, to recognize them
const CODES: readonly CodeErreur[] = ['demos_plafond', 'demos_semaine', 'envois_mois', 'label_ferme', 'label_non_verifie'];

//ms comment : Turns an error of the database into one of ours
function traduire(e: { message?: string; code?: string } | null): ErreurDemos {
  const m = e?.message ?? '';
  const code = CODES.find((c) => m.includes(c));
  if (code) return new ErreurDemos(code, m);
  if (e?.code === '23505') return new ErreurDemos('deja_demande', m);
  return new ErreurDemos('erreur', m || 'erreur');
}

//ms comment : The database, or an error when it is missing
function base() {
  if (!supabase) throw new ErreurDemos('erreur', 'base indisponible');
  return supabase;
}

//ms comment : Identifier of the person signed in
async function monId(): Promise<string> {
  const { data } = await base().auth.getSession();
  const id = data.session?.user?.id;
  if (!id) throw new ErreurDemos('erreur', 'non connecte');
  return id;
}

/* ═══ COTE ARTISTE ═══ */

/** Les labels verifies qui recoivent leurs demos ici. Lisible sans compte :
    la fiche d'un label s'en sert pour dire qu'il ecoute. */
//ms comment : Reads the labels that receive demos
export async function labelsOuverts(): Promise<LabelOuvert[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('labels_ouverts');
  if (error) return [];
  return (data ?? []) as LabelOuvert[];
}

//ms comment : The demos of an artist
export interface MesDemos {
  //ms comment : The demos
  readonly demos: readonly Demo[];
  //ms comment : Where they were sent
  readonly envois: readonly Envoi[];
  //ms comment : What the labels did with them
  readonly suivi: readonly Suivi[];
}

/** Mes demos, a qui elles sont parties, et ce que les labels en ont fait.

    LE FILTRE SUR MON IDENTIFIANT N'EST PAS DECORATIF. La moderation lit
    toutes les demos par sa propre politique : sans lui, Mika verrait celles
    de tout le monde dans « mes demos ». */
//ms comment : Reads the demos of the person signed in
export async function mesDemos(): Promise<MesDemos> {
  const db = base();
  const id = await monId();
  const { data: demos, error } = await db
    .from('demos')
    .select('id, user_id, titre, artiste, styles, bpm, tonalite, description, contact, audio_path, duree_s, onde, extrait_s, created_at')
    .eq('user_id', id)
    .order('created_at', { ascending: false });
  if (error) throw traduire(error);
  const liste = (demos ?? []) as Demo[];
  if (liste.length === 0) return { demos: [], envois: [], suivi: [] };
  const [envois, suivi] = await Promise.all([
    db.from('demo_envois').select('demo_id, label_slug').in('demo_id', liste.map((d) => d.id)),
    db.rpc('suivi_de_mes_demos'),
  ]);
  if (envois.error) throw traduire(envois.error);
  if (suivi.error) throw traduire(suivi.error);
  return { demos: liste, envois: (envois.data ?? []) as Envoi[], suivi: (suivi.data ?? []) as Suivi[] };
}

//ms comment : What the artist types about a demo
export interface ChampsDemo {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Music styles
  readonly styles: readonly string[];
  //ms comment : Tempo in beats per minute
  readonly bpm: number | null;
  //ms comment : Musical key
  readonly tonalite: string | null;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Contact information
  readonly contact: string | null;
  //ms comment : Duration in seconds
  readonly duree_s: number | null;
  //ms comment : Waveform, as levels
  readonly onde: string | null;
  //ms comment : Second where the preview starts
  readonly extrait_s: number;
}

//ms comment : Where to send a demo
export interface Destinations {
  /** Au radar : tous les labels verifies la voient. */
  //ms comment : True to show it to every label
  readonly radar: boolean;
  /** Et en prive a ces labels ouverts, avec un mot pour chacun. */
  //ms comment : Labels
  readonly labels: readonly { readonly slug: string; readonly message: string | null }[];
}

/** Envoie une demo deja deposee a une destination de plus. */
//ms comment : Sends a demo to one more place
export async function envoyerDemo(demoId: string, labelSlug: string | null, message: string | null): Promise<void> {
  const { error } = await base().from('demo_envois').insert({ demo_id: demoId, label_slug: labelSlug, message });
  /* Deja envoyee la : l'unicite en base le dit, et ce n'est pas une erreur
     pour qui clique deux fois. */
  if (error && error.code !== '23505') throw traduire(error);
}

/** Depose le fichier, cree la demo, puis l'envoie.

    L'ORDRE EST CELUI DE LA FACTURE. Le fichier part d'abord, parce qu'une
    ligne sans fichier serait une demo muette dans le radar. Si la ligne est
    refusee ensuite (plafond, semaine), on efface le fichier tout de suite :
    sinon il resterait sur R2, paye et invisible. */
//ms comment : Uploads a demo and sends it
export async function deposerDemo(
  fichier: File,
  champs: ChampsDemo,
  destinations: Destinations,
  surAvancement?: (a: Avancement) => void,
): Promise<{ readonly refuses: readonly string[] }> {
  const db = base();
  const id = await monId();
  if (fichier.size > DEMO_TAILLE_MAX) throw new ErreurDemos('erreur', 'fichier trop lourd');
  const chemin = await deposerAudio(fichier, surAvancement);
  const { data, error } = await db
    .from('demos')
    .insert({ ...champs, user_id: id, audio_path: chemin, taille_o: fichier.size })
    .select('id')
    .single();
  if (error || !data) {
    await effacerFichier(chemin);
    throw traduire(error);
  }
  const demoId = (data as { id: string }).id;
  /* LES ENVOIS UN PAR UN. Un label qui a ferme entre-temps, ou le plafond
     des envois prives, ne doit pas annuler les autres : on rend la liste de
     ceux qui n'ont pas pu partir, et la demo reste deposee. */
  const refuses: string[] = [];
  if (destinations.radar) {
    try {
      await envoyerDemo(demoId, null, null);
    } catch {
      refuses.push('radar');
    }
  }
  for (const l of destinations.labels) {
    try {
      await envoyerDemo(demoId, l.slug, l.message);
    } catch {
      refuses.push(l.slug);
    }
  }
  return { refuses };
}

//ms comment : Removes a file from the server
async function effacerFichier(chemin: string): Promise<void> {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const jeton = data.session?.access_token;
  if (!jeton) return;
  await fetch(`${PASSERELLE}/${chemin}`, { method: 'DELETE', headers: { Authorization: `Bearer ${jeton}` } }).catch(() => undefined);
}

/** Retire une demo : la ligne d'abord, puis le fichier. Sert a l'artiste et
    a la moderation, que la passerelle laisse effacer le fichier d'un autre.

    LA LIGNE D'ABORD, comme pour les sets : si l'effacement du fichier
    echouait, le pire cas est un fichier orphelin, pas une demo muette. */
//ms comment : Removes a demo and its file
export async function supprimerDemo(id: string, chemin: string): Promise<void> {
  const { error } = await base().from('demos').delete().eq('id', id);
  if (error) throw traduire(error);
  await effacerFichier(chemin);
}

/* ═══ COTE LABEL ═══ */

/** Mes demandes de compte label, quel que soit leur statut. Filtre sur moi
    pour la meme raison que mesDemos. */
//ms comment : Reads the label accounts of the person signed in
export async function mesComptesLabels(): Promise<CompteLabel[]> {
  const db = base();
  const id = await monId();
  const { data, error } = await db
    .from('labels_comptes')
    .select('label_slug, label_nom, role, preuve, styles, statut, created_at')
    .eq('user_id', id)
    .order('created_at', { ascending: true });
  if (error) throw traduire(error);
  return (data ?? []) as CompteLabel[];
}

/** Demande a representer un label. Le statut reste « demande » quoi qu'on
    envoie : un declencheur en base l'impose, et Mika recoit un courriel. */
//ms comment : Asks to speak for a label
export async function demanderCompteLabel(champs: {
  label_slug: string;
  label_nom: string;
  role: string | null;
  preuve: string;
  styles: readonly string[];
}): Promise<void> {
  const db = base();
  const id = await monId();
  const { error } = await db.from('labels_comptes').insert({ ...champs, user_id: id });
  if (error) throw traduire(error);
}

/** Les styles que mon label ecoute : la seule chose qu'un label verifie
    modifie lui-meme, le declencheur garde le reste. */
//ms comment : Changes the styles a label listens to
export async function changerStylesDuLabel(labelSlug: string, styles: readonly string[]): Promise<void> {
  const db = base();
  const id = await monId();
  const { error } = await db.from('labels_comptes').update({ styles }).eq('user_id', id).eq('label_slug', labelSlug);
  if (error) throw traduire(error);
}

//ms comment : Leaves the account of a label
export async function retirerCompteLabel(labelSlug: string): Promise<void> {
  const db = base();
  const id = await monId();
  const { error } = await db.from('labels_comptes').delete().eq('user_id', id).eq('label_slug', labelSlug);
  if (error) throw traduire(error);
}

/** Les demos que ce label peut ecouter : le radar et celles qu'on lui a
    envoyees. Vide si le compte n'est pas verifie pour ce label. */
//ms comment : Reads the demos a label can hear
export async function radarDemos(labelSlug: string): Promise<DemoRadar[]> {
  const { data, error } = await base().rpc('radar_demos', { p_label: labelSlug });
  if (error) throw traduire(error);
  return (data ?? []) as DemoRadar[];
}

/** Ecoute, retient, passe ou signe. Rend le contact de l'artiste quand le
    label retient ou signe, null sinon. */
//ms comment : Saves the decision of a label
export async function deciderDemo(
  demoId: string,
  labelSlug: string,
  decision: Decision,
  message: string | null,
): Promise<string | null> {
  const { data, error } = await base().rpc('decider_demo', {
    p_demo: demoId,
    p_label: labelSlug,
    p_decision: decision,
    p_message: message,
  });
  if (error) throw traduire(error);
  return (data as string | null) ?? null;
}

/* ═══ LA MODERATION ═══ */

//ms comment : Reads every label account, for the admin
export async function adminComptesLabels(): Promise<CompteLabelAdmin[]> {
  const { data, error } = await base().rpc('admin_labels_comptes');
  if (error) throw traduire(error);
  return (data ?? []) as CompteLabelAdmin[];
}

/** Verifie ou refuse une demande. Passe par la politique de moderation de
    la table ; le declencheur date la verification. */
//ms comment : Accepts or refuses a label account
export async function statuerCompteLabel(userId: string, labelSlug: string, statut: StatutLabel): Promise<void> {
  const { error } = await base().from('labels_comptes').update({ statut }).eq('user_id', userId).eq('label_slug', labelSlug);
  if (error) throw traduire(error);
}

//ms comment : Reads every demo, for the admin
export async function adminDemos(): Promise<DemoAdmin[]> {
  const { data, error } = await base().rpc('admin_demos');
  if (error) throw traduire(error);
  return (data ?? []) as DemoAdmin[];
}
