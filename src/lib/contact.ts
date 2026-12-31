/* ECRIRE A SONAA : le bouton Contact du pied de page, et la liste dans l'admin.
 * Voir docs/adr/ADR-153-ecrire-a-sonaa.md et la migration
 * 20261231090000_messages_site.sql.
 *
 * SANS COMPTE. La base borne le nombre de messages pour tout le site, et ne
 * rend la liste qu'a la moderation. */

import { supabase } from './supabase.ts';

//ms comment : Subjects about the site
export const SUJETS_SITE = ['commentaire', 'panne', 'erreur', 'autre'] as const;
//ms comment : Subjects about Sonaa Studio
export const SUJETS_STUDIO = ['studio-bogue', 'studio-idee', 'studio-question', 'studio-compte'] as const;
//ms comment : What a message can be about
export type SujetDeMessage = (typeof SUJETS_SITE)[number] | (typeof SUJETS_STUDIO)[number];

//ms comment : Shortest message that says something
export const MESSAGE_MIN = 3;
//ms comment : Longest message the database takes
export const MESSAGE_MAX = 4000;

/** Le sujet propose en premier, selon la page d'ou l'on ecrit. */
//ms comment : First subject offered; ancre = anchor of the open page
export const sujetDepart = (ancre: string): SujetDeMessage => (ancre.startsWith('#/studio') ? 'studio-question' : 'commentaire');

//ms comment : What sending a message can answer
export type ReponseContact = 'fait' | 'court' | 'adresse' | 'trop' | 'echec';

/** Ce que veut dire une erreur de la base. */
//ms comment : Reads an error of the database; contrainte = its words, which name the rule that refused
export const lireRefus = (code: string | undefined, contrainte: string): ReponseContact => {
  if (code === 'PT429' || code === '429') return 'trop';
  if (code !== '23514') return 'echec';
  return contrainte.includes('courriel') ? 'adresse' : 'court';
};

//ms comment : A message ready to be sent
export interface Envoi {
  //ms comment : Unique number, the same when the message is sent again
  readonly id: string;
  //ms comment : What it is about
  readonly sujet: SujetDeMessage;
  //ms comment : Text
  readonly texte: string;
  //ms comment : Email to answer to, empty for none
  readonly courriel: string;
  //ms comment : Page where it was written
  readonly page: string;
  //ms comment : Language of the site
  readonly langue: 'fr' | 'en';
}

//ms comment : Sends a message to SONAA
export async function ecrireASonaa(m: Envoi): Promise<ReponseContact> {
  if (!supabase) return 'echec';
  const { error } = await supabase.rpc('ecrire_a_sonaa', {
    le_id: m.id,
    le_sujet: m.sujet,
    le_texte: m.texte,
    le_courriel: m.courriel,
    la_page: m.page,
    le_navigateur: navigator.userAgent,
    la_langue: m.langue,
  });
  return error ? lireRefus(error.code, error.message) : 'fait';
}

/** Le message deja ecrit, dans la boite courriel de la personne. */
//ms comment : Address that opens the mail app with the message in it; texte = text written by the person
export const courrielDeSecours = (texte: string): string => `mailto:bonjour@sonaa.ca?subject=SONAA&body=${encodeURIComponent(texte)}`;

//ms comment : A message received from the site
export interface MessageRecu {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : What it is about
  readonly sujet: SujetDeMessage;
  //ms comment : Text
  readonly texte: string;
  //ms comment : Email to answer to, null when none was left
  readonly courriel: string | null;
  //ms comment : Page where it was written
  readonly page: string;
  //ms comment : Browser
  readonly navigateur: string;
  //ms comment : Date it was received
  readonly recu_le: string;
  //ms comment : Date it was settled, null when it is not
  readonly regle_le: string | null;
}

/** Pour la moderation seulement : la base ne rend rien aux autres. */
//ms comment : Reads the messages, for the admin
export async function listerMessages(): Promise<MessageRecu[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('admin_messages');
  if (error) throw new Error(error.message);
  return (data as MessageRecu[] | null) ?? [];
}

//ms comment : Marks a message as settled or not
export async function reglerMessage(id: string, regle: boolean): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.rpc('admin_message_regler', { le_id: id, regle });
  if (error) throw new Error(error.message);
}
