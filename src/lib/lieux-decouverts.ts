/* LES SALLES DECOUVERTES SUR LES CARTES (13 decembre 2026).
 *
 * Ecrites par scripts/moissonner-lieux.ts dans public/lieux-decouverts.json,
 * chargees a la demande par la page Atlas : ~2 000 fiches legeres (nom,
 * adresse, lien Google Maps ou OpenStreetMap), sans styles ni capacite.
 */

import { LIEUX_ET_FESTIVALS, VILLES_CLUBS, type LieuOuFestival } from '../data/lieux-et-festivals.ts';
import { t } from '../langue/langue.ts';

//ms comment : Names of non-electronic places filtered out from raw public map dumps
const MOTIF_HORS_SUJET =
  /acad[eé]mie|ballet|biblioth[eè]que|\bspa\b|bowling|bar [aà] jeux|co-?working|seminars?|lyc[eé]e|\bschool\b|university|[eé]cole de danse|dance studio|dance center|conservatoire|chor[eé]graphique|\bgym\b|fitness|pole studio|\byoga\b/i;

//ms comment : Normalized text without accents or punctuation
const normaliserNom = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

//ms comment : Active curated places grouped by city for deduplicating raw map entries
const ACTIFS_PAR_VILLE: ReadonlyMap<string, readonly { nomNorm: string; mots: readonly string[]; lat: number; lng: number }[]> = (() => {
  const carte = new Map<string, { nomNorm: string; mots: string[]; lat: number; lng: number }[]>();
  for (const l of LIEUX_ET_FESTIVALS) {
    if (l.inactif || !l.villeSlug) continue;
    const nomNorm = normaliserNom(l.nom);
    const mots = nomNorm.split(' ').filter((m) => m.length >= 3);
    const liste = carte.get(l.villeSlug) ?? [];
    liste.push({ nomNorm, mots, lat: l.latitude, lng: l.longitude });
    carte.set(l.villeSlug, liste);
  }
  return carte;
})();

//ms comment : True when a discovered map entry duplicates a curated active venue in the same city
function estDoublonExistant(b: LieuDecouvertBrut): boolean {
  const liste = ACTIFS_PAR_VILLE.get(b.villeSlug);
  if (!liste) return false;
  const nomNorm = normaliserNom(b.nom);
  const mots = new Set(nomNorm.split(' ').filter((m) => m.length >= 3));
  for (const cur of liste) {
    if (cur.nomNorm === nomNorm) return true;
    const proche = Math.abs(cur.lat - b.latitude) < 0.0006 && Math.abs(cur.lng - b.longitude) < 0.0006;
    if (proche && cur.mots.some((m) => mots.has(m))) return true;
  }
  return false;
}

//ms comment : True when a raw map entry should be kept as a potential music venue
function estLieuDecouvertValide(b: LieuDecouvertBrut): boolean {
  if (!b.nom || MOTIF_HORS_SUJET.test(b.nom)) return false;
  if (estDoublonExistant(b)) return false;
  return true;
}

//ms comment : A venue as written in the file
interface LieuDecouvertBrut {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Short name of the city
  readonly villeSlug: string;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Map where it was found
  readonly origine: 'google' | 'osm';
}

/** Une ligne du fichier en fiche de l'atlas, ou null si la ville est inconnue. */
//ms comment : Turns a line of the file into a venue, or null
export function versLieu(b: LieuDecouvertBrut): LieuOuFestival | null {
  const ville = VILLES_CLUBS.find((v) => v.slug === b.villeSlug);
  if (!ville || !b.nom || !Number.isFinite(b.latitude) || !Number.isFinite(b.longitude)) return null;
  if (!estLieuDecouvertValide(b)) return null;
  return {
    id: b.id,
    nom: b.nom,
    type: 'club',
    decouvert: true,
    paysCode: ville.paysCode,
    villeSlug: ville.slug,
    ville: ville.nom,
    latitude: b.latitude,
    longitude: b.longitude,
    capacite: 0,
    styles: [],
    site: b.source,
    /* La phrase dans la langue du site : la page n'affiche que celle-la. */
    description: { fr: t.lieuDecouvertDesc(b.adresse), en: t.lieuDecouvertDesc(b.adresse) },
  };
}

//ms comment : The loading of the file, done once
let promesse: Promise<readonly LieuOuFestival[]> | null = null;

/** Les salles decouvertes, chargees une seule fois. Une panne rend une liste vide. */
//ms comment : Loads the venues found on public maps
export function chargerLieuxDecouverts(): Promise<readonly LieuOuFestival[]> {
  promesse ??= fetch(`${import.meta.env.BASE_URL}lieux-decouverts.json`)
    .then((r) => (r.ok ? (r.json() as Promise<{ lieux?: LieuDecouvertBrut[] }>) : { lieux: [] }))
    .then((j) => (j.lieux ?? []).flatMap((b) => versLieu(b) ?? []))
    .catch(() => []);
  return promesse;
}

/** Le libelle du lien d'une fiche legere, selon la carte d'ou elle vient. */
//ms comment : Text of the link of such a venue
export const lienDecouvert = (site: string): string =>
  site.includes('openstreetmap.org') ? t.lieuVoirOpenStreetMap : t.lieuVoirGoogleMaps;
