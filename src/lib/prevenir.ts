/* LA LISTE D'ATTENTE DE SONAA STUDIO. Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md et la migration
 * 20261226060000_prevenir_studio.sql.
 *
 * Ce module tire le client Supabase : il ne se charge qu'au moment ou
 * quelqu'un envoie son adresse, jamais avec la page. */

import { t } from '../langue/langue.ts';
import { connexionMotDePasse, creerCompte, enregistrerIdentite, type Identite } from './auth.ts';
import { supabase } from './supabase.ts';

/* LA VERSION DE LA PHRASE D'ACCORD (`fenetre.accord`, src/langue/studio-page.ts),
   gardee avec chaque adresse : la loi demande de savoir a quoi chacun a dit
   oui. Changer la phrase, c'est changer cette date. */
//ms comment : Version of the sentence of agreement
const ACCORD = '2026-12-30';

//ms comment : What an answer can be
export type Reponse = 'fait' | 'adresse' | 'echec';

//ms comment : Adds an email to the waiting list of Sonaa Studio
export async function inscrireAuStudio(adresse: string, langue: 'fr' | 'en'): Promise<Reponse> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('prevenir_studio', { adresse, la_langue: langue, l_accord: ACCORD });
  if (!error) return 'fait';
  /* 23514 : la base refuse la forme de l'adresse */
  return error.code === '23514' ? 'adresse' : 'echec';
}

/* APRES L'OUVERTURE, le lien part tout de suite (ADR-160). Avant, la fonction
   repond « ferme » et rien ne part : la lettre de sortie s'en charge. */
//ms comment : What became of the email with the download links
export type Lien = 'parti' | 'ferme' | 'rate';

//ms comment : Asks for the download links by email, for an address already on the list
export async function envoyerLeLien(adresse: string): Promise<Lien> {
  if (!supabase) return 'rate';
  const { data, error } = await supabase.functions.invoke<{ lien?: string }>('studio-lien', { body: { adresse } });
  const l = error ? '' : data?.lien;
  return l === 'parti' || l === 'ferme' ? l : 'rate';
}

//ms comment : What signing up for the beta can answer
export type Inscription =
  | { readonly etat: 'fait'; readonly compte: 'cree' | 'deja' }
  | { readonly etat: 'adresse' }
  | { readonly etat: 'echec'; readonly message?: string };

/* S'INSCRIRE A LA BETA, C'EST S'INSCRIRE SUR LE SITE (Mika, le 29 decembre
   2026, ADR-149). LA LISTE D'ABORD : si le compte rate, l'adresse est notee
   quand meme, et recommencer ne l'ecrit pas deux fois. Une adresse qui a deja
   son compte est une reussite, meme avec un autre mot de passe : la personne
   est sur la liste, et elle a le compte qu'il lui faut. */
//ms comment : Joins the waiting list and creates the account, in one go
export async function inscrireALaBeta(adresse: string, motDePasse: string, langue: 'fr' | 'en', identite?: Identite): Promise<Inscription> {
  const liste = await inscrireAuStudio(adresse, langue);
  if (liste !== 'fait') return { etat: liste };
  const compte = identite ? await creerCompte(adresse, motDePasse, identite) : await creerCompte(adresse, motDePasse);
  if (compte.ok) return { etat: 'fait', compte: 'cree' };
  if (compte.message !== t.compteExiste) return { etat: 'echec', message: compte.message };
  const entree = await connexionMotDePasse(adresse, motDePasse);
  if (entree.ok && identite?.prenom.trim() && identite?.nom.trim()) {
    await enregistrerIdentite(identite.prenom, identite.nom).catch(() => undefined);
  }
  return { etat: 'fait', compte: 'deja' };
}

//ms comment : Removes an email from the list
export async function desabonnerDuStudio(jeton: string): Promise<Reponse> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('arreter_studio', { le_jeton: jeton });
  return error ? 'echec' : 'fait';
}

//ms comment : One person on the list
export interface Attente {
  //ms comment : Email address
  readonly courriel: string;
  //ms comment : Language of the text
  readonly langue: 'fr' | 'en';
  //ms comment : When the person signed up
  readonly inscrit_le: string;
  //ms comment : Secret token
  readonly jeton: string;
}

/** Pour la moderation seulement : la base ne rend rien aux autres. */
//ms comment : Reads the list, for the admin
export async function listerAttenteStudio(): Promise<Attente[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_studio_attente');
  if (error) throw new Error(error.message);
  return (data as Attente[] | null) ?? [];
}

/** Le lien de desabonnement, a mettre dans chaque envoi. */
//ms comment : Link to leave the list
export const lienDesabonnement = (jeton: string): string => `https://sonaa.ca/#/studio/stop/${jeton}`;
