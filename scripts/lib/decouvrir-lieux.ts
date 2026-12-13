/* LA DECOUVERTE DES LIEUX PAR LES CARTES (13 decembre 2026).
 *
 * Mika, devant la fiche Google de Club Electric Avenue (1476 rue Crescent) :
 * « on devrait voir cette salle, et on doit chercher partout ». L'atlas
 * n'avait qu'une source de lieux nouveaux : dix propositions par Claude,
 * cadrees sur les soirees electroniques underground. Une discotheque
 * commerciale ou retro n'y sortait jamais.
 *
 * Ici, on balaie les cartes autour de chacune des 20 villes :
 *   - OpenStreetMap (Overpass), gratuit et sans cle : amenity=nightclub et
 *     amenity=music_venue ;
 *   - Google Places (Text Search, API New), si GOOGLE_PLACES_API_KEY est
 *     posee : type night_club, trie par nombre d'avis.
 * Chaque lieu absent de l'atlas devient une proposition de l'onglet
 * Nouveautes. Rien n'est pose dans les donnees sans le choix de Mika.
 */

import { aplatirNom } from './fusion-noms.ts';

export interface LieuCarte {
  readonly nom: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly adresse: string | null;
  readonly site: string | null;
  /** Nombre d'avis Google, 0 pour OpenStreetMap. Sert au tri. */
  readonly avis: number;
  readonly source: string;
  readonly origine: 'google' | 'osm';
}

export interface LieuConnu {
  readonly nom: string;
  readonly latitude: number;
  readonly longitude: number;
}

/* LES MOTS QUI NE DISENT PAS QUEL LIEU C'EST : « Club Electric Avenue » et
   « Electric Avenue » sont le meme. */
const MOTS_VIDES = /\b(club|nightclub|night club|discotheque|discothèque|disco bar|bar|the|le|la|les|de|du|des|montreal|montréal|mtl|lounge|salle)\b/gi;

/** Le nom sans ses mots vides, aplati. */
export const cleDeNom = (nom: string): string => {
  const sans = aplatirNom(nom.replace(MOTS_VIDES, ' '));
  return sans || aplatirNom(nom);
};

/** Distance en metres entre deux points (haversine). */
export function distance(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const r = 6_371_000;
  const rad = (d: number): number => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}

/** Vrai si le lieu de la carte est deja dans l'atlas : meme nom (sans mots
    vides), ou un nom qui contient l'autre a moins de 300 m. Deux lieux voisins
    aux noms differents (Stereo et StereoBar, a 15 m) restent distincts. */
export function dejaConnu(lieu: LieuCarte, connus: readonly LieuConnu[]): boolean {
  const cle = cleDeNom(lieu.nom);
  return connus.some((c) => {
    const autre = cleDeNom(c.nom);
    if (autre === cle) return true;
    const court = cle.length < autre.length ? cle : autre;
    const long = court === cle ? autre : cle;
    return court.length >= 4 && long.includes(court) && distance(lieu, c) < 300;
  });
}

/** Fusionne Google et OSM (un meme lieu vu deux fois garde la fiche Google),
    retire ce que l'atlas connait, trie par avis. */
export function nouveauxLieux(trouves: readonly LieuCarte[], connus: readonly LieuConnu[]): LieuCarte[] {
  const retenus: LieuCarte[] = [];
  const tries = [...trouves].sort((a, b) => (a.origine === b.origine ? b.avis - a.avis : a.origine === 'google' ? -1 : 1));
  for (const l of tries) {
    if (!l.nom.trim() || dejaConnu(l, connus)) continue;
    if (dejaConnu(l, retenus)) continue;
    retenus.push(l);
  }
  return retenus.sort((a, b) => b.avis - a.avis);
}

const AGENT = 'sonaa.ca/decouverte-lieux (+https://sonaa.ca)';
const SERVEURS_OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

/** OpenStreetMap : les boites de nuit et salles de musique a moins de 15 km. */
export async function lieuxOsm(latitude: number, longitude: number, rayon = 15_000): Promise<LieuCarte[]> {
  const q = `[out:json][timeout:60];(nwr["amenity"~"^(nightclub|music_venue)$"](around:${rayon},${latitude},${longitude}););out center tags;`;
  /* LE SERVEUR PRINCIPAL REND SOUVENT 502 OU 429 (test du 13 decembre 2026 :
     7 villes sur 20) : trois serveurs, deux essais chacun, avec une pause. */
  let r: Response | null = null;
  const erreurs: string[] = [];
  for (const serveur of SERVEURS_OVERPASS) {
    for (let essai = 0; essai < 2 && !r; essai += 1) {
      try {
        const rep = await fetch(serveur, {
          method: 'POST',
          headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': AGENT },
          body: `data=${encodeURIComponent(q)}`,
          signal: AbortSignal.timeout(90_000),
        });
        /* Un serveur surcharge repond parfois 200 avec une erreur en XML. */
        if (rep.ok && (rep.headers.get('content-type') ?? '').includes('json')) r = rep;
        else erreurs.push(`${new URL(serveur).host} ${rep.status}`);
      } catch (e) {
        erreurs.push(`${new URL(serveur).host} ${e instanceof Error ? e.message : String(e)}`);
      }
      if (!r) await new Promise((ok) => setTimeout(ok, 5000 * (essai + 1)));
    }
    if (r) break;
  }
  if (!r) throw new Error(`Overpass : ${erreurs.join(', ')}`);
  const json = (await r.json()) as {
    elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[];
  };
  return json.elements.flatMap((e) => {
    const t = e.tags ?? {};
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (!t['name'] || lat === undefined || lon === undefined) return [];
    if (t['disused:amenity'] || t['opening_hours'] === 'closed') return [];
    const rue = [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ');
    return [
      {
        nom: t['name'],
        latitude: lat,
        longitude: lon,
        adresse: rue || null,
        site: t['website'] ?? t['contact:website'] ?? null,
        avis: 0,
        source: `https://www.openstreetmap.org/${e.type}/${e.id}`,
        origine: 'osm' as const,
      },
    ];
  });
}

/** Google Places (Text Search, API New) : jusqu'a 60 boites de nuit par
    ville, trois pages de 20. Un appel Pro par page. */
export async function lieuxGoogle(cle: string, ville: string, latitude: number, longitude: number): Promise<LieuCarte[]> {
  const sortie: LieuCarte[] = [];
  let page: string | undefined;
  for (let i = 0; i < 3; i += 1) {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Goog-Api-Key': cle,
        'X-Goog-FieldMask':
          'places.displayName,places.formattedAddress,places.location,places.websiteUri,places.userRatingCount,places.googleMapsUri,places.businessStatus,nextPageToken',
      },
      body: JSON.stringify({
        textQuery: `nightclub ${ville}`,
        includedType: 'night_club',
        pageSize: 20,
        locationBias: { circle: { center: { latitude, longitude }, radius: 20_000 } },
        ...(page ? { pageToken: page } : {}),
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!r.ok) throw new Error(`Google Places ${r.status} : ${(await r.text()).slice(0, 200)}`);
    const json = (await r.json()) as {
      places?: {
        displayName?: { text: string };
        formattedAddress?: string;
        location?: { latitude: number; longitude: number };
        websiteUri?: string;
        userRatingCount?: number;
        googleMapsUri?: string;
        businessStatus?: string;
      }[];
      nextPageToken?: string;
    };
    for (const p of json.places ?? []) {
      if (!p.displayName?.text || !p.location || p.businessStatus === 'CLOSED_PERMANENTLY') continue;
      /* La recherche deborde : on ne garde que le rayon de la ville. */
      if (distance(p.location, { latitude, longitude }) > 25_000) continue;
      sortie.push({
        nom: p.displayName.text,
        latitude: p.location.latitude,
        longitude: p.location.longitude,
        adresse: p.formattedAddress ?? null,
        site: p.websiteUri ?? null,
        avis: p.userRatingCount ?? 0,
        source: p.googleMapsUri ?? p.websiteUri ?? '',
        origine: 'google',
      });
    }
    page = json.nextPageToken;
    if (!page) break;
  }
  return sortie;
}
