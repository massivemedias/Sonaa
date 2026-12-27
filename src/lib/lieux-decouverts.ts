/* LES SALLES DECOUVERTES SUR LES CARTES (13 decembre 2026).
 *
 * Ecrites par scripts/moissonner-lieux.ts dans public/lieux-decouverts.json,
 * chargees a la demande par la page Atlas : ~2 000 fiches legeres (nom,
 * adresse, lien Google Maps ou OpenStreetMap), sans styles ni capacite.
 */

import { VILLES_CLUBS, type LieuOuFestival } from '../data/lieux-et-festivals.ts';
import { t } from '../langue/langue.ts';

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
