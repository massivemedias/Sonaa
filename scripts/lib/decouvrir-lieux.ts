/* LA DECOUVERTE DES LIEUX PAR LES CARTES (13 decembre 2026).
 *
 * Mika, devant la fiche Google de Club Electric Avenue (1476 rue Crescent) :
 * « on devrait voir cette salle, et on doit chercher partout ». L'atlas
 * n'avait qu'une source de lieux nouveaux : dix propositions par Claude,
 * cadrees sur les soirees electroniques underground. Une discotheque
 * commerciale ou retro n'y sortait jamais.
 *
 * Ici, on balaie les cartes autour de chacune des 20 villes :
 *   - OpenStreetMap (Overpass), gratuit et sans cle : amenity=nightclub,
 *     music_venue, events_venue, concert_hall, bars a live_music, leisure=dance ;
 *   - Google Places (Text Search, API New), si GOOGLE_PLACES_API_KEY est
 *     posee : type night_club, trie par nombre d'avis.
 * Chaque lieu absent de l'atlas devient une proposition de l'onglet
 * Nouveautes. Rien n'est pose dans les donnees sans le choix de Mika.
 */

import { aplatirNom } from './fusion-noms.ts';

//ms comment : A venue found on a map
export interface LieuCarte {
  //ms comment : Name
  readonly nom: string;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Website
  readonly site: string | null;
  /** Nombre d'avis Google, 0 pour OpenStreetMap. Sert au tri. */
  //ms comment : Number of reviews
  readonly avis: number;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Where it was found: Google or OpenStreetMap
  readonly origine: 'google' | 'osm';
}

//ms comment : A venue we already know
export interface LieuConnu {
  //ms comment : Name
  readonly nom: string;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
}

/* LES MOTS QUI NE DISENT PAS QUEL LIEU C'EST : « Club Electric Avenue » et
   « Electric Avenue » sont le meme. */
/* PAS DE \b : pour lui une lettre accentuee n'est pas une lettre, et « ĒLA »
   perdait son « LA ». Le club de Chicago etait donc la deux fois. */
//ms comment : Words that do not tell venues apart
const MOTS_VIDES = /(?<![\p{L}\p{N}])(club|nightclub|night club|discotheque|discothèque|disco bar|bar|the|le|la|les|de|du|des|montreal|montréal|mtl|lounge|salle)(?![\p{L}\p{N}])/giu;

/** Le nom sans ses mots vides, aplati. */
//ms comment : Name reduced to compare two venues
export const cleDeNom = (nom: string): string => {
  const sans = aplatirNom(nom.replace(MOTS_VIDES, ' '));
  return sans || aplatirNom(nom);
};

/** Distance en metres entre deux points (haversine). */
//ms comment : Distance in metres between two points
export function distance(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const r = 6_371_000;
  //ms comment : Degrees to radians
  const rad = (d: number): number => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}

/** Vrai si le lieu de la carte est deja dans l'atlas : meme nom (sans mots
    vides), ou un nom qui contient l'autre a moins de 300 m. Deux lieux voisins
    aux noms differents (Stereo et StereoBar, a 15 m) restent distincts. */
//ms comment : Whether the venue is already in the atlas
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

/** Vrai si le lieu de la carte est un espace a louer de l'atlas
    (src/data/espaces-a-louer.ts) : meme nom, ou un nom qui commence par le
    sien (« La Nesra - Studio Evenementiel »), a moins de 1 500 m. Plus strict
    que dejaConnu expres : Arena Club, dans les murs d'Arena Berlin, et La
    Carpa, dans le Poble Espanyol, sont d'autres lieux et restent. */
//ms comment : Whether the venue is one of the places to rent
export function dejaEspace(lieu: LieuConnu, espaces: readonly LieuConnu[]): boolean {
  const cle = cleDeNom(lieu.nom);
  return espaces.some((e) => cle.startsWith(cleDeNom(e.nom)) && distance(lieu, e) < 1500);
}

/** Fusionne Google et OSM (un meme lieu vu deux fois garde la fiche Google),
    retire ce que l'atlas connait, trie par avis. */
/* CE QUI N'EST PAS UN LIEU A SOIREES : noms generiques, karaokes, clubs de
   danseuses, tournees de bars, evenements ponctuels (releve de Montreal,
   13 decembre 2026). */
//ms comment : Names that are not a venue: pub crawl, karaoke, festival
const PAS_UN_LIEU = /^(boite de nuit|boîte de nuit|night ?club|club|bar|disco)$|karaok|pub crawl|bar crawl|festival|new year|nouvel an|studio rental|strip|danseuses|gentlemen|cabaret erotique|escort|sexy|\bsex\b|sexclub|party events|dj service|\bdj &|\brp\b|\||club ?list|\bguide\b|\btickets?\b|\bpromot(er|ion)s?\b|wedding|mariage|banquet|salle de r[ée]ception|reception hall|conf[ée]rence|congr[eè]s|\bchurch\b|[ée]glise|golf/i;
//ms comment : Whether a name looks like a venue
export const estUnLieu = (nom: string): boolean => !PAS_UN_LIEU.test(nom.trim());

//ms comment : Joins both sources and keeps only the new venues
export function nouveauxLieux(trouves: readonly LieuCarte[], connus: readonly LieuConnu[]): LieuCarte[] {
  const retenus: LieuCarte[] = [];
  const tries = [...trouves].sort((a, b) => (a.origine === b.origine ? b.avis - a.avis : a.origine === 'google' ? -1 : 1));
  for (const l of tries) {
    if (!l.nom.trim() || !estUnLieu(l.nom) || dejaConnu(l, connus)) continue;
    if (dejaConnu(l, retenus)) continue;
    retenus.push(l);
  }
  return retenus.sort((a, b) => b.avis - a.avis);
}

//ms comment : Name we give to the maps
const AGENT = 'sonaa.ca/decouverte-lieux (+https://sonaa.ca)';
//ms comment : OpenStreetMap servers, tried in turn
const SERVEURS_OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

/** OpenStreetMap : les boites de nuit et salles de musique a moins de 15 km. */
//ms comment : Clubs and music halls around a point; rayon: distance in metres
export async function lieuxOsm(latitude: number, longitude: number, rayon = 15_000): Promise<LieuCarte[]> {
  /* 15 decembre 2026 : Entrepots Dominion (amenity=events_venue) manquait.
     On prend aussi les salles d'evenements, les salles de concert et les bars
     a musique live. */
  const autour = `(around:${rayon},${latitude},${longitude})`;
  const q = `[out:json][timeout:90];(nwr["amenity"~"^(nightclub|music_venue|events_venue|concert_hall)$"]${autour};nwr["amenity"~"^(bar|pub)$"]["live_music"="yes"]${autour};nwr["leisure"="dance"]${autour};);out center tags;`;
  /* LE SERVEUR PRINCIPAL REND SOUVENT 502 OU 429 (test du 13 decembre 2026 :
     7 villes sur 20) : trois serveurs, deux essais chacun, avec une pause. */
  let r: Response | null = null;
  let json: {
    elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[];
  } | null = null;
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
        /* Un serveur surcharge repond parfois 200 avec une erreur en XML, et
           les miroirs n'annoncent pas toujours du JSON : on essaie de le lire. */
        const texte = rep.ok ? await rep.text() : '';
        try {
          if (rep.ok) json = JSON.parse(texte) as typeof json;
        } catch {
          /* pas du JSON */
        }
        if (json) r = rep;
        else erreurs.push(`${new URL(serveur).host} ${rep.status}`);
      } catch (e) {
        erreurs.push(`${new URL(serveur).host} ${e instanceof Error ? e.message : String(e)}`);
      }
      if (!r) await new Promise((ok) => setTimeout(ok, 5000 * (essai + 1)));
    }
    if (r) break;
  }
  const lu = json as { elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] } | null;
  if (!r || !lu) throw new Error(`Overpass : ${erreurs.join(', ')}`);
  return lu.elements.flatMap((e) => {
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

/* LES RECHERCHES GOOGLE PAR VILLE : une seule (« nightclub ») plafonnait a
   60 resultats, trop peu pour New York ou Londres. Chacune rend jusqu'a 60
   lieux (trois pages de 20), les doublons sont fusionnes ensuite.
   COUT : seulement des champs Pro (pas de site ni de nombre d'avis, qui
   passent en Enterprise). 4 recherches x 3 pages x 20 villes = 240 appels par
   passe, 3 600 par mois au rythme du cron, sous le palier gratuit.
   15 DECEMBRE 2026 : Entrepots Dominion (type event_venue) et d'autres salles
   n'etaient pas des night_club. Trois recherches de plus : 7 x 3 x 20 = 420
   appels par passe, environ 1 800 par mois au rythme hebdomadaire, toujours
   sous les 5 000 gratuits des champs Pro. */
//ms comment : Searches made on Google for each city
export const RECHERCHES_GOOGLE: readonly { readonly texte: string; readonly type?: string }[] = [
  { texte: 'nightclub', type: 'night_club' },
  { texte: 'dance club DJ', type: 'night_club' },
  { texte: 'techno house club' },
  { texte: 'discotheque' },
  { texte: 'warehouse event venue party', type: 'event_venue' },
  { texte: 'concert venue live music', type: 'concert_hall' },
  { texte: 'live music bar venue' },
];

/** Google Places (Text Search, API New) : une recherche, jusqu'a trois pages
    de 20. Le rang (ordre de pertinence Google) tient lieu de nombre d'avis. */
//ms comment : Reads one Google search, up to three pages
export async function lieuxGoogle(cle: string, ville: string, latitude: number, longitude: number, recherche = RECHERCHES_GOOGLE[0]!): Promise<LieuCarte[]> {
  const sortie: LieuCarte[] = [];
  let page: string | undefined;
  for (let i = 0; i < 3; i += 1) {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Goog-Api-Key': cle,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.googleMapsUri,places.businessStatus,places.types,nextPageToken',
      },
      body: JSON.stringify({
        textQuery: `${recherche.texte} ${ville}`,
        ...(recherche.type ? { includedType: recherche.type } : {}),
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
        googleMapsUri?: string;
        businessStatus?: string;
        types?: string[];
      }[];
      nextPageToken?: string;
    };
    for (const p of json.places ?? []) {
      if (!p.displayName?.text || !p.location || p.businessStatus === 'CLOSED_PERMANENTLY') continue;
      /* Sans type impose, on ecarte ce qui n'est ni club, ni bar, ni salle. */
      const types = p.types ?? [];
      if (types.some((t) => /adult_entertainment|karaoke|strip_club/.test(t))) continue;
      if (!recherche.type && !types.some((t) => /night_club|bar|event_venue|concert_hall|live_music|dance_hall|performing_arts/.test(t))) continue;
      /* La recherche deborde : on ne garde que le rayon de la ville. */
      if (distance(p.location, { latitude, longitude }) > 25_000) continue;
      sortie.push({
        nom: p.displayName.text,
        latitude: p.location.latitude,
        longitude: p.location.longitude,
        adresse: p.formattedAddress ?? null,
        site: null,
        /* Plus haut = plus pertinent pour Google. */
        avis: 1000 - (sortie.length + i * 20),
        source: p.googleMapsUri ?? '',
        origine: 'google',
      });
    }
    page = json.nextPageToken;
    if (!page) break;
  }
  return sortie;
}
