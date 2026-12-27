/* LES SOIREES AJOUTEES A LA MAIN.
 *
 * ═══ POURQUOI CETTE TABLE EXISTE ═══
 *
 * Resident Advisor ne couvre pas tout, et ce n'est pas une supposition : la
 * comparaison avec le Facebook de Mika, faite le 5 septembre 2026, a trouve
 * six soirees electroniques montrealaises absentes de RA, dont une date de
 * Nina Kraviz a l'Olympia. Une soiree fetish qui passe de la techno, une
 * salle qui n'est pas dans leur reseau, un promoteur qui ne poste que sur
 * Facebook : leur ligne editoriale a des bords, et ces bords sont pleins de
 * musique.
 *
 * Cette table est le premier adaptateur du pipeline a plusieurs sources : la
 * source manuelle. Elle vient AVANT les adaptateurs reseau, a dessein. Elle
 * prouve que la fusion marche, que l'affichage tient avec deux origines, et
 * que la deduplication a un endroit ou s'exercer, tout cela sans dependre
 * d'un site tiers qui peut changer de forme.
 *
 * ═══ CE QUI EST ECRIT, ET PAR QUI ═══
 *
 * Lecture publique des soirees publiees. Ecriture reservee aux moderateurs,
 * par la meme fonction `is_moderator()` que les propositions. Le calendrier
 * n'est pas un mur ouvert : une soiree fausse ou une publicite y ferait plus
 * de degats qu'une soiree manquante.
 *
 * `source` et `source_ref` portent d'ou vient l'entree. Pour une saisie a la
 * main, `main` et rien. Pour ce qui viendra d'un adaptateur, le nom de la
 * source et l'identifiant chez elle, avec un index unique dessus : c'est ce
 * qui empeche d'ajouter deux fois la meme soiree a deux synchronisations
 * d'ecart.
 */

import { supabase } from './supabase.ts';
import type { SoireeLue } from './lire-soiree.ts';

//ms comment : An event added by hand
export interface SoireeManuelle {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Identifier of the city
  readonly ville_id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Start
  readonly debut: string;
  //ms comment : Venue
  readonly lieu: string | null;
  //ms comment : Artists
  readonly artistes: string[];
  //ms comment : Styles
  readonly genres: string[];
  //ms comment : Web link
  readonly lien: string | null;
  //ms comment : Poster picture
  readonly affiche: string | null;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Link or note about the source
  readonly source_ref: string | null;
  //ms comment : Note
  readonly note: string | null;
  //ms comment : True when it is public
  readonly publiee: boolean;
  /* CE QUE LA SOURCE DIT, ET QU'ON GARDE MAINTENANT. Le calendrier n'avait
     que de quoi renvoyer ailleurs ; il a de quoi repondre sur place. */
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : End
  readonly fin: string | null;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Price
  readonly prix: string | null;
  //ms comment : Organizer
  readonly organisateur: string | null;
  /* QUI L'A DEPOSEE. Nul pour ce que les adaptateurs versent ; le compte
     pour ce qu'un membre ajoute. C'est ce qui decide qui peut la retirer et
     qui peut en tirer l'image pour Instagram. */
  //ms comment : Member who added it, null when it came by itself
  readonly ajoutee_par: string | null;
}

/** Ce qu'on envoie pour creer ou modifier. L'identifiant et la date de
    creation appartiennent a la base. */
//ms comment : An event being written
export interface Brouillon {
  //ms comment : Identifier of the city
  ville_id: string;
  //ms comment : Title
  titre: string;
  //ms comment : Start
  debut: string;
  //ms comment : Venue
  lieu?: string | null;
  //ms comment : Artists
  artistes?: string[];
  //ms comment : Styles
  genres?: string[];
  //ms comment : Web link
  lien?: string | null;
  //ms comment : Poster picture
  affiche?: string | null;
  //ms comment : Where this comes from
  source?: string;
  //ms comment : Link or note about the source
  source_ref?: string | null;
  //ms comment : Note
  note?: string | null;
  //ms comment : True when it is public
  publiee?: boolean;
  //ms comment : Description text
  description?: string | null;
  //ms comment : Address
  adresse?: string | null;
  //ms comment : Price
  prix?: string | null;
  //ms comment : Organizer
  organisateur?: string | null;
}

/* UNE SEULE CHAINE, SANS CONCATENATION. Coupee en deux avec un `+`, elle
   cesse d'etre un litteral, et le typage de supabase-js, qui lit la liste des
   colonnes DANS le texte, retombe sur un type d'erreur. Le compilateur l'a
   dit tout de suite ; la ligne est longue, et c'est le prix. */
//ms comment : Columns read in the database
const CHAMPS =
  'id, ville_id, titre, debut, lieu, artistes, genres, lien, affiche, source, source_ref, note, publiee, description, fin, adresse, prix, organisateur, ajoutee_par';

/** Les soirees d'une ville sur une tranche. Rend un tableau vide quand la
    base est indisponible : le calendrier doit continuer a montrer Resident
    Advisor meme si Supabase tombe, sinon une panne de notre base ferait
    disparaitre une source qui, elle, repond. */
//ms comment : Reads the events of a city between two dates
export async function soireesManuelles(
  villeId: string,
  du: Date,
  au: Date
): Promise<SoireeManuelle[]> {
  if (!supabase) return [];
  /* PUBLIEES SEULEMENT, ET C'EST DIT ICI, PAS SEULEMENT PAR LA BASE.

     DEFAUT VU PAR MIKA LE 7 SEPTEMBRE 2026 : trois cent trente-huit fiches
     Eventbrite mises de cote (un cirque, un hommage a Ginette Reno, un
     quartet de jazz) apparaissaient dans SON calendrier et pas dans celui
     du public. La regle de la base cache les fiches non publiees aux
     anonymes, mais un moderateur voit tout : sans cette clause, le
     calendrier d'un moderateur n'est pas le calendrier. La lecture
     administrative, en dessous, garde son acces a ce qui est mis de cote. */
  const { data, error } = await supabase
    .from('soirees_manuelles')
    .select(CHAMPS)
    .eq('ville_id', villeId)
    .eq('publiee', true)
    .gte('debut', du.toISOString())
    .lte('debut', au.toISOString())
    .order('debut', { ascending: true });
  if (error) return [];
  return (data ?? []) as SoireeManuelle[];
}

/** Toutes celles d'une ville (ou de toutes les villes si `villeId` est absent),
    publiees ou non. Pour le panneau d'administration, qui doit voir ce qu'il a
    mis de cote et ce que les membres ont depose partout. */
//ms comment : Reads all of them, for the admin
export async function toutesLesSoireesManuelles(villeId?: string | null): Promise<SoireeManuelle[]> {
  if (!supabase) return [];
  const requete = supabase
    .from('soirees_manuelles')
    .select(CHAMPS)
    .order('debut', { ascending: true });
  const { data, error } = villeId ? await requete.eq('ville_id', villeId) : await requete;
  if (error) throw new Error(error.message);
  return (data ?? []) as SoireeManuelle[];
}

/** Les soirees que le compte connecte a deposees, a venir d'abord. Vide
    sans session : la base refuserait de toute facon. */
//ms comment : Reads the events added by the person signed in
export async function mesSoirees(): Promise<SoireeManuelle[]> {
  if (!supabase) return [];
  const { data: session } = await supabase.auth.getUser();
  const id = session.user?.id;
  if (!id) return [];
  const { data, error } = await supabase
    .from('soirees_manuelles')
    .select(CHAMPS)
    .eq('ajoutee_par', id)
    .order('debut', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as SoireeManuelle[];
}

//ms comment : Adds an event
export async function ajouterSoiree(b: Brouillon): Promise<SoireeManuelle> {
  if (!supabase) throw new Error('base indisponible');
  const { data: session } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('soirees_manuelles')
    .insert({ ...b, ajoutee_par: session.user?.id ?? null })
    .select(CHAMPS)
    .single();
  if (error) throw new Error(error.message);
  return data as SoireeManuelle;
}

/* PAS DE `modifierSoiree` TANT QUE RIEN NE MODIFIE. Elle avait ete ecrite
   d'avance, avec sa signature et son message d'erreur, et le controle des
   exports l'a signalee : personne ne l'appelait. Une fonction exportee que
   rien n'appelle a l'air de servir, et c'est ainsi qu'on croit disposer
   d'une capacite qu'on n'a pas. Corriger une soiree se fait aujourd'hui en
   la retirant et en la reposant ; le jour ou un formulaire d'edition
   existera, elle reviendra avec lui. */

//ms comment : Removes an event
export async function supprimerSoiree(id: string): Promise<void> {
  if (!supabase) throw new Error('base indisponible');
  const { error } = await supabase.from('soirees_manuelles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/* ═══ LIRE UNE SOIREE PAR SON LIEN ═══

   La passerelle lit la page (Facebook, Eventbrite, Resident Advisor...) et
   rend ce qu'elle a compris, avec l'affiche en base64 pour qu'elle soit
   deposee comme une affiche choisie a la main. Voir src/lib/lire-soiree.ts
   et la route api/lire-soiree de la passerelle. Reserve aux comptes
   connectes : le jeton de la session accompagne la demande. */

//ms comment : Address of our Cloudflare worker
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

//ms comment : What was read from a link
export interface SoireeLueReponse extends SoireeLue {
  //ms comment : The poster, ready to be saved
  readonly afficheDonnees: { readonly type: string; readonly base64: string } | null;
  /** Vrai quand cette soiree est deja au calendrier. */
  //ms comment : True when the event is already in the calendar
  readonly deja: boolean;
  /** Faux quand la page n'a rien laisse lire : il ne reste que l'adresse. */
  //ms comment : False when the page could not be read
  readonly lisible?: boolean;
}

//ms comment : Reads an event from a link
export async function lireSoireeDuLien(lien: string): Promise<SoireeLueReponse> {
  if (!supabase) throw new Error('base indisponible');
  const { data } = await supabase.auth.getSession();
  const jeton = data.session?.access_token;
  if (!jeton) throw new Error('non connecte');
  const r = await fetch(`${PASSERELLE}/api/lire-soiree`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${jeton}`, 'content-type': 'application/json' },
    body: JSON.stringify({ lien }),
  });
  if (!r.ok) {
    const lu = (await r.json().catch(() => ({}))) as { erreur?: string };
    throw new Error(lu.erreur ?? `HTTP ${r.status}`);
  }
  return (await r.json()) as SoireeLueReponse;
}
