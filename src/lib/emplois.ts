/* LES EMPLOIS : les offres des salles, festivals et collectifs, et la banque
 * de profils des gens qui cherchent. Voir docs/adr/ADR-130-emplois.md et
 * supabase/migrations/20261207180000_emplois.sql.
 *
 * Ce qui protege les donnees, ce sont les politiques RLS en base : une offre
 * se lit sans compte, un profil jamais. Ce fichier ne fait que les appeler,
 * et filtrer cote client ce qui est deja charge. */

import { supabase } from './supabase.ts';

export const CATEGORIES = ['bar', 'dj', 'technique', 'service', 'securite', 'production', 'communication', 'autre'] as const;
export type Categorie = (typeof CATEGORIES)[number];

/* LES METIERS DE L'EVENEMENTIEL (13 decembre 2026). Mika : « pas forcement
   artiste mais aussi tous les gens qui travaillent dans l'evenementiel ».
   Chaque metier appartient a une categorie : la personne coche ses metiers,
   les categories (filtre, base) s'en deduisent. L'ordre est celui de
   l'affichage, groupe par categorie. */
export const METIERS = {
  barman: 'bar',
  barback: 'bar',
  serveur: 'bar',
  dj: 'dj',
  musicien: 'dj',
  vj: 'dj',
  son: 'technique',
  lumiere: 'technique',
  video: 'technique',
  regie: 'technique',
  backline: 'technique',
  greeur: 'technique',
  scene: 'technique',
  accueil: 'service',
  billetterie: 'service',
  vestiaire: 'service',
  placier: 'service',
  plonge: 'service',
  portier: 'securite',
  securite: 'securite',
  secours: 'securite',
  production: 'production',
  regieGenerale: 'production',
  booking: 'production',
  logistique: 'production',
  tournee: 'production',
  decor: 'production',
  coordBenevoles: 'production',
  photo: 'communication',
  captation: 'communication',
  graphisme: 'communication',
  reseaux: 'communication',
  promotion: 'communication',
  montage: 'autre',
  runner: 'autre',
  cuisine: 'autre',
  entretien: 'autre',
  benevole: 'autre',
} as const satisfies Record<string, Categorie>;
export type Metier = keyof typeof METIERS;
export const LISTE_METIERS = Object.keys(METIERS) as Metier[];

/** Les categories des metiers choisis, dans l'ordre de CATEGORIES. */
export function categoriesDesMetiers(metiers: readonly string[]): Categorie[] {
  const vues = new Set<Categorie>();
  for (const m of metiers) if (m in METIERS) vues.add(METIERS[m as Metier]);
  return CATEGORIES.filter((c) => vues.has(c));
}

/** Ne garde que les metiers connus, sans doublon. */
export function metiersValides(l: readonly string[] | null | undefined): Metier[] {
  return [...new Set((l ?? []).filter((m): m is Metier => m in METIERS))];
}

export const TYPES_ORG = ['club', 'salle', 'festival', 'bar', 'collectif', 'autre'] as const;
export type TypeOrg = (typeof TYPES_ORG)[number];

export const REMUNERATIONS = ['paye', 'cachet', 'benevole'] as const;
export type Remuneration = (typeof REMUNERATIONS)[number];

/** Duree de vie d'une offre, en jours, au choix de qui publie. */
export const DUREES = [14, 30, 60, 90] as const;

export interface Offre {
  readonly id: string;
  readonly cree: string;
  readonly auteur: string;
  readonly organisation: string;
  readonly type_org: TypeOrg;
  readonly poste: string;
  readonly categorie: Categorie;
  readonly remuneration: Remuneration;
  readonly ville: string;
  readonly description: string;
  readonly contact: string;
  readonly expire: string;
  readonly masquee: boolean;
  /** Une offre moissonnee ailleurs (scripts/moissonner-emplois.ts) : on
      postule sur la source, par ce lien. */
  readonly externe?: { readonly source: string; readonly lien: string };
}

export interface BrouillonOffre {
  organisation: string;
  type_org: TypeOrg;
  poste: string;
  categorie: Categorie;
  remuneration: Remuneration;
  ville: string;
  description: string;
  contact: string;
  duree: number;
}

export interface ProfilEmploi {
  readonly compte: string;
  readonly modifie: string;
  readonly nom: string;
  readonly accroche: string | null;
  readonly categories: readonly Categorie[];
  /** Absent tant que la migration 20261213020000 n'est pas passee. */
  readonly metiers?: readonly string[] | null;
  readonly ville: string;
  readonly benevole: boolean;
  readonly disponibilites: string | null;
  readonly experience: string | null;
  readonly liens: string | null;
  readonly contact: string;
  readonly visible: boolean;
  readonly masque: boolean;
}

export interface BrouillonProfil {
  nom: string;
  accroche: string;
  categories: Categorie[];
  metiers: Metier[];
  ville: string;
  benevole: boolean;
  disponibilites: string;
  experience: string;
  liens: string;
  contact: string;
  visible: boolean;
}

/* ═══ LES FILTRES, PURS ET TESTES ═══ */

export interface Filtre {
  /** Vide : toutes les categories. */
  readonly categorie: Categorie | '';
  /** Mots libres, cherches dans tout le texte de la fiche. */
  readonly texte: string;
  /** Une ville, ou un morceau de ville. */
  readonly ville: string;
  /** Vrai : seulement le benevolat. */
  readonly benevole: boolean;
}

export const FILTRE_VIDE: Filtre = { categorie: '', texte: '', ville: '', benevole: false };

/** Minuscules sans accents : « Montréal » et « montreal » se trouvent. */
export function plier(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function contientTousLesMots(botte: string, aiguille: string): boolean {
  const b = plier(botte);
  return plier(aiguille).split(/\s+/).filter(Boolean).every((mot) => b.includes(mot));
}

export function filtrerOffres(offres: readonly Offre[], f: Filtre): Offre[] {
  return offres.filter(
    (o) =>
      (f.categorie === '' || o.categorie === f.categorie) &&
      (!f.benevole || o.remuneration === 'benevole') &&
      (f.ville === '' || plier(o.ville).includes(plier(f.ville))) &&
      (f.texte === '' || contientTousLesMots(`${o.poste} ${o.organisation} ${o.description}`, f.texte)),
  );
}

export function filtrerProfils(profils: readonly ProfilEmploi[], f: Filtre): ProfilEmploi[] {
  return profils.filter(
    (p) =>
      (f.categorie === '' || p.categories.includes(f.categorie)) &&
      (!f.benevole || p.benevole) &&
      (f.ville === '' || plier(p.ville).includes(plier(f.ville))) &&
      (f.texte === '' ||
        contientTousLesMots(`${p.nom} ${p.accroche ?? ''} ${p.experience ?? ''} ${p.disponibilites ?? ''}`, f.texte)),
  );
}

/** Le contact d'une fiche, rendu cliquable quand on sait le faire. */
export function lienDeContact(contact: string): string | null {
  const c = contact.trim();
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c)) return `mailto:${c}`;
  if (/^https?:\/\/\S+$/i.test(c)) return c;
  if (/^@[A-Za-z0-9._]{1,30}$/.test(c)) return `https://instagram.com/${c.slice(1)}`;
  const chiffres = c.replace(/[\s().-]/g, '');
  if (/^\+?\d{10,15}$/.test(chiffres)) return `tel:${chiffres}`;
  return null;
}

/** Les liens d'un profil, un par ligne ou separes par des espaces. Seuls
    les https sont rendus cliquables. */
export function liensDuProfil(liens: string | null): string[] {
  if (!liens) return [];
  return liens.split(/\s+/).filter((l) => /^https:\/\/\S+$/i.test(l)).slice(0, 6);
}

/** La date d'expiration d'une offre publiee aujourd'hui pour `jours` jours. */
export function dateDExpiration(jours: number, maintenant = new Date()): string {
  const d = new Date(Date.UTC(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + jours));
  return d.toISOString().slice(0, 10);
}

/* ═══ LA BASE ═══ */

function base() {
  if (!supabase) throw new Error('base indisponible');
  return supabase;
}

const nul = (s: string, max: number): string | null => s.trim().slice(0, max) || null;

export async function listerOffres(): Promise<Offre[]> {
  const { data, error } = await base()
    .from('offres_emploi')
    .select('*')
    .eq('masquee', false)
    .gte('expire', new Date().toISOString().slice(0, 10))
    .order('cree', { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as Offre[];
}

/* ═══ LES OFFRES MOISSONNEES ═══ Un fichier refait toutes les six heures,
   public/emplois-externes.json, comme les news. Lisible sans base. */

interface OffreMoissonnee {
  readonly id: string;
  readonly source: string;
  readonly lien: string;
  readonly poste: string;
  readonly organisation: string;
  readonly ville: string;
  readonly province?: string;
  readonly villeSonaa?: string | null;
  readonly categorie: Categorie;
  readonly benevole: boolean;
  readonly publie: string;
  readonly expire: string;
}

export interface Moisson {
  readonly fait: string | null;
  readonly offres: readonly Offre[];
  /** Les sources qui n'ont pas repondu a la derniere moisson. */
  readonly pannes: number;
}

function depuisMoisson(m: OffreMoissonnee): Offre {
  return {
    id: m.id,
    cree: `${m.publie}T12:00:00Z`,
    auteur: '',
    organisation: m.organisation,
    type_org: 'autre',
    poste: m.poste,
    categorie: (CATEGORIES as readonly string[]).includes(m.categorie) ? m.categorie : 'autre',
    remuneration: m.benevole ? 'benevole' : 'paye',
    ville: m.ville,
    description: '',
    contact: '',
    expire: m.expire,
    masquee: false,
    externe: { source: m.source, lien: m.lien },
  };
}

export async function lireMoisson(): Promise<Moisson> {
  const r = await fetch(`${import.meta.env.BASE_URL}emplois-externes.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const brut = (await r.json()) as { fait?: string | null; offres?: OffreMoissonnee[]; pannes?: unknown[] };
  const aujourdhui = new Date().toISOString().slice(0, 10);
  return {
    fait: brut.fait ?? null,
    pannes: Array.isArray(brut.pannes) ? brut.pannes.length : 0,
    /* LE QUEBEC SEULEMENT A L'ECRAN pour l'instant : la page ne s'annonce
       qu'a Montreal (lib/emplois-ville.ts). Le fichier garde aussi les
       autres villes de SONAA au Canada, a jour, pour le jour ou elles
       ouvriront. */
    offres: (brut.offres ?? [])
      .filter((o) => o.expire >= aujourdhui && /^https:\/\//.test(o.lien) && (o.province ?? 'QC') === 'QC')
      .map(depuisMoisson),
  };
}

export async function mesOffres(compte: string): Promise<Offre[]> {
  const { data, error } = await base()
    .from('offres_emploi')
    .select('*')
    .eq('auteur', compte)
    .order('cree', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Offre[];
}

export async function publierOffre(b: BrouillonOffre): Promise<void> {
  const { error } = await base()
    .from('offres_emploi')
    .insert({
      organisation: b.organisation.trim().slice(0, 120),
      type_org: b.type_org,
      poste: b.poste.trim().slice(0, 120),
      categorie: b.categorie,
      remuneration: b.remuneration,
      ville: b.ville.trim().slice(0, 80),
      description: b.description.trim().slice(0, 4000),
      contact: b.contact.trim().slice(0, 200),
      expire: dateDExpiration(b.duree),
    });
  if (error) throw new Error(error.message);
}

export async function retirerOffre(id: string): Promise<void> {
  const { error } = await base().from('offres_emploi').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function masquerOffre(id: string, masquee: boolean): Promise<void> {
  const { error } = await base().from('offres_emploi').update({ masquee }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function listerProfils(): Promise<ProfilEmploi[]> {
  const { data, error } = await base()
    .from('profils_emploi')
    .select('*')
    .eq('visible', true)
    .eq('masque', false)
    .order('modifie', { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return (data ?? []) as ProfilEmploi[];
}

export async function monProfil(compte: string): Promise<ProfilEmploi | null> {
  const { data, error } = await base().from('profils_emploi').select('*').eq('compte', compte).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as ProfilEmploi | null) ?? null;
}

export async function enregistrerProfil(compte: string, b: BrouillonProfil): Promise<void> {
  const ligne = {
      compte,
      nom: b.nom.trim().slice(0, 80),
      accroche: nul(b.accroche, 120),
      categories: b.categories.slice(0, 8),
      ville: b.ville.trim().slice(0, 80),
      benevole: b.benevole,
      disponibilites: nul(b.disponibilites, 300),
      experience: nul(b.experience, 6000),
      liens: nul(b.liens, 500),
      contact: b.contact.trim().slice(0, 200),
      visible: b.visible,
    };
  const metiers = metiersValides(b.metiers).slice(0, 20);
  const { error } = await base().from('profils_emploi').upsert({ ...ligne, metiers });
  if (!error) return;
  /* La colonne metiers n'existe pas encore (migration pas passee) : on
     enregistre sans, les categories portent l'essentiel. */
  if (/metiers/.test(error.message)) {
    const r = await base().from('profils_emploi').upsert(ligne);
    if (r.error) throw new Error(r.error.message);
    return;
  }
  throw new Error(error.message);
}

/* ═══ L'ADMIN ═══ La moderation lit tout, masque compris (RLS : is_moderator). */

export async function toutesLesOffres(): Promise<Offre[]> {
  const { data, error } = await base().from('offres_emploi').select('*').order('cree', { ascending: false }).limit(300);
  if (error) throw new Error(error.message);
  return (data ?? []) as Offre[];
}

export async function tousLesProfils(): Promise<(ProfilEmploi & { readonly cree: string })[]> {
  const { data, error } = await base().from('profils_emploi').select('*').order('cree', { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as (ProfilEmploi & { readonly cree: string })[];
}

/** Ce qui est arrive depuis la derniere visite de l'onglet, sur cette machine. */
export function nouveautes(dates: readonly string[], derniereVisite: string | null): number {
  if (!derniereVisite) return dates.length;
  return dates.filter((d) => d > derniereVisite).length;
}

export async function retirerProfil(compte: string): Promise<void> {
  const { error } = await base().from('profils_emploi').delete().eq('compte', compte);
  if (error) throw new Error(error.message);
}

export async function masquerProfil(compte: string, masque: boolean): Promise<void> {
  const { error } = await base().from('profils_emploi').update({ masque }).eq('compte', compte);
  if (error) throw new Error(error.message);
}
