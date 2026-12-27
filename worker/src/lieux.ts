/* LES SALLES SUR LA CARTE. Voir src/atlas/CarteDesSoirees.tsx.

   Resident Advisor donne la position de ses salles ; les soirees versees par
   Facebook, Shotgun, Eventbrite ou un membre n'ont qu'un nom et une adresse.
   Cette route les situe avec Nominatim, le geocodeur d'OpenStreetMap, et
   garde chaque reponse dans KV : une salle ne demenage pas.

   ═══ LA REGLE DE NOMINATIM, ET COMMENT ON LA TIENT ═══

   Une requete par seconde au plus, un agent qui se nomme, et un cache. La
   page n'attend donc jamais le geocodeur : la route rend tout de suite ce
   qu'elle connait, et cherche au plus HUIT inconnues en arriere-plan, une
   toutes les 1,1 s. Une salle absente apparait a la visite suivante.

   UNE CLE KV PAR VILLE, PAS PAR SALLE. Une carte ouverte coute une lecture,
   pas cinquante ; une passe de recherche coute une ecriture. Deux passes
   simultanees peuvent s'ecraser, et la salle perdue sera cherchee une fois
   de plus : c'est le prix d'une lecture unique, et il est faible. */

//ms comment : A venue to find on the map
export interface Lieu {
  //ms comment : Name
  readonly nom: string | null;
  //ms comment : Address
  readonly adresse: string | null;
}

//ms comment : A place: longitude, latitude
type Point = readonly [number, number];

/* Ce qui est garde : une position, ou la date d'un echec. Un echec se
   retente apres deux semaines, le temps qu'OpenStreetMap apprenne la salle
   ou que la source corrige l'adresse. */
//ms comment : What is kept: a place, or the date of a failure
type Garde = { readonly p: Point; readonly v?: number } | { readonly echec: number };

/* LE CODE POSTAL TRANCHE. Le 27 octobre 2026, Subterra, « 25 Rue
   Saint-Jacques, Montreal, QC H2Y 1M6 », etait place a Lachine : Nominatim
   ignore le code postal d'une recherche libre, et Montreal a deux rues
   Saint-Jacques. Une position trouvee sans verifier le code est refaite
   (version 2), et l'ancienne sert en attendant. */
//ms comment : Version of what is kept
const VERSION = 2;

/** Le code postal d'une adresse, sans espace et en majuscules : H2Y1M6 au
    Canada, 31000 en France. Ailleurs, rien : cinq chiffres a Montreal sont
    un numero de rue. */
//ms comment : Postal code of an address, or null
export function codePostal(adresse: string | null, pays: string): string | null {
  if (!adresse) return null;
  if (pays === 'CA') {
    const ca = adresse.match(/\b([A-Z]\d[A-Z])\s?(\d[A-Z]\d)\b/i);
    return ca ? `${ca[1]}${ca[2]}`.toUpperCase() : null;
  }
  if (pays === 'FR') return adresse.match(/\b(\d{5})\b(?!.*\b\d{5}\b)/)?.[1] ?? null;
  return null;
}

/** Le meme secteur : les trois premiers caracteres au Canada (le quartier),
    le code entier ailleurs. */
//ms comment : Whether two postal codes are in the same area
function memeSecteur(attendu: string, trouve: string | undefined): boolean {
  const t = (trouve ?? '').replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]/.test(attendu) ? t.slice(0, 3) === attendu.slice(0, 3) : t === attendu;
}
//ms comment : Everything that is kept
type Carnet = Record<string, Garde>;

//ms comment : Address of the map search
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
//ms comment : Name of our robot
const AGENT = 'SONAA/1.0 (carte des soirees; https://sonaa.ca)';
//ms comment : Most searches at once
const RECHERCHES_PAR_PASSE = 8;
//ms comment : Time between two searches, in milliseconds
const PAUSE_MS = 1100;
//ms comment : Time before a failure is tried again, in milliseconds
const RETENTE_MS = 14 * 24 * 3600 * 1000;
/* Au-dela, ce n'est plus la ville : une adresse ambigue a trouve son
   homonyme ailleurs. */
//ms comment : Further than this it is another city, in kilometres
const RAYON_KM = 60;

//ms comment : Text without accents nor capital letters
const sansAccent = (x: string): string =>
  x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

//ms comment : Key of a venue
function cleDuLieu(l: Lieu): string {
  return sansAccent(`${l.adresse ?? ''}|${l.nom ?? ''}`).slice(0, 300);
}

//ms comment : Distance between two places, in kilometres
function distanceKm(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** Les formulations a essayer, de la plus precise a la plus vague.
    Facebook ecrit souvent « Club Soda, 1225 boul. Saint-Laurent, Montreal » :
    le nom en tete fait echouer Nominatim, on le retire au second essai. */
//ms comment : Ways to write the search, the most exact first
function formulations(l: Lieu, pays: string): string[] {
  const essais: string[] = [];
  const a = l.adresse?.trim();
  if (a) {
    essais.push(a);
    const morceaux = a.split(',');
    if (morceaux.length > 1 && !/\d/.test(morceaux[0] ?? '')) essais.push(morceaux.slice(1).join(',').trim());
  }
  const n = l.nom?.trim();
  if (n) essais.push(n);
  /* En dernier, le code postal seul : au Canada, il situe un pate de
     maisons, assez pour un itineraire. */
  const code = codePostal(l.adresse, pays);
  if (code && /^[A-Z]/.test(code)) essais.push(`${code.slice(0, 3)} ${code.slice(3)}`);
  return [...new Set(essais)].filter((x) => x.length >= 3);
}

//ms comment : Waits, in milliseconds
const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

//ms comment : Searches a place on the map
async function nominatim(q: string, pays: string, centre: Point, code: string | null): Promise<Point | null> {
  /* La boite de recherche fait environ 45 km de cote autour du centre, et
     elle est STRICTE : « Newspeak » ne doit pas rendre une rue de l'Oregon. */
  const d = 0.4;
  const p = new URLSearchParams({
    q,
    format: 'jsonv2',
    limit: code ? '5' : '1',
    addressdetails: code ? '1' : '0',
    countrycodes: pays.toLowerCase(),
    viewbox: `${centre[1] - d},${centre[0] + d},${centre[1] + d},${centre[0] - d}`,
    bounded: '1',
  });
  try {
    const r = await fetch(`${NOMINATIM}?${p.toString()}`, { headers: { 'user-agent': AGENT, referer: 'https://sonaa.ca/' } });
    if (!r.ok) return null;
    const liste = (await r.json()) as { lat?: string; lon?: string; address?: { postcode?: string } }[];
    /* Avec un code postal, le premier resultat de son secteur ; sans, le
       premier tout court. */
    const choisi = code ? liste.find((x) => memeSecteur(code, x.address?.postcode)) : liste[0];
    const lat = Number(choisi?.lat);
    const lon = Number(choisi?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    const point: Point = [Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5];
    return distanceKm(point, centre) <= RAYON_KM ? point : null;
  } catch {
    return null;
  }
}

//ms comment : A request about venues
export interface DemandeLieux {
  //ms comment : City
  readonly ville: string;
  //ms comment : Country
  readonly pays: string;
  //ms comment : Centre of the city
  readonly centre: Point;
  //ms comment : Venues
  readonly lieux: readonly Lieu[];
}

/** La demande lue et bornee, ou null si elle ne tient pas debout. */
//ms comment : Reads and checks a request, or null
export function lireDemande(brut: unknown): DemandeLieux | null {
  if (!brut || typeof brut !== 'object') return null;
  const o = brut as Record<string, unknown>;
  const ville = typeof o['ville'] === 'string' ? o['ville'] : '';
  const pays = typeof o['pays'] === 'string' ? o['pays'].toUpperCase() : '';
  const c = Array.isArray(o['centre']) ? o['centre'].map(Number) : [];
  if (!/^[a-z0-9-]{2,40}$/.test(ville) || !/^[A-Z]{2}$/.test(pays)) return null;
  const [lat, lon] = c;
  if (lat === undefined || lon === undefined || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  //ms comment : Reads a text, or null
  const texte = (x: unknown): string | null => (typeof x === 'string' && x.trim() ? x.trim().slice(0, 200) : null);
  const lieux = (Array.isArray(o['lieux']) ? o['lieux'] : [])
    .slice(0, 150)
    .map((x): Lieu => {
      const l = (x ?? {}) as Record<string, unknown>;
      return { nom: texte(l['nom']), adresse: texte(l['adresse']) };
    });
  return { ville, pays, centre: [lat, lon], lieux };
}

/** Les positions connues, dans l'ordre de la demande (null : pas encore, ou
    introuvable), et la passe de recherche a lancer en arriere-plan pour les
    autres, s'il y en a. */
//ms comment : Gives the places that are known
export async function situer(
  d: DemandeLieux,
  kv: KVNamespace
): Promise<{ points: (Point | null)[]; ensuite: (() => Promise<void>) | null }> {
  const cleKv = `lieux:${d.ville}`;
  const carnet = ((await kv.get(cleKv, 'json').catch(() => null)) ?? {}) as Carnet;
  const maintenant = Date.now();
  const inconnus: Lieu[] = [];
  const points = d.lieux.map((l) => {
    const g = carnet[cleDuLieu(l)];
    if (g && 'p' in g) {
      /* Trouvee avant la verification du code postal : on la sert, et on la
         refait. */
      if (g.v !== VERSION && codePostal(l.adresse, d.pays) && !inconnus.some((x) => cleDuLieu(x) === cleDuLieu(l))) inconnus.push(l);
      return g.p;
    }
    if (!g || maintenant - g.echec > RETENTE_MS) {
      if (!inconnus.some((x) => cleDuLieu(x) === cleDuLieu(l)) && formulations(l, d.pays).length > 0) inconnus.push(l);
    }
    return null;
  });
  if (inconnus.length === 0) return { points, ensuite: null };

  //ms comment : Searches the others afterwards
  const ensuite = async (): Promise<void> => {
    let budget = RECHERCHES_PAR_PASSE;
    let ecrit = false;
    for (const l of inconnus) {
      if (budget <= 0) break;
      let trouve: Point | null = null;
      let essais = 0;
      const toutes = formulations(l, d.pays);
      const code = codePostal(l.adresse, d.pays);
      for (const q of toutes) {
        if (budget <= 0) break;
        budget -= 1;
        essais += 1;
        trouve = await nominatim(q, d.pays, d.centre, code);
        await dormir(PAUSE_MS);
        if (trouve) break;
      }
      /* Un echec ne s'ecrit que si toutes les formulations ont ete
         essayees : une salle coupee par le budget reste a chercher. */
      const avant = carnet[cleDuLieu(l)];
      if (trouve) carnet[cleDuLieu(l)] = { p: trouve, v: VERSION };
      /* Une ancienne position que la verification ne retrouve pas reste
         servie : mieux vaut une salle peut-etre mal placee qu'une salle
         absente. Elle est marquee pour ne pas etre recherchee a chaque
         visite. */
      else if (avant && 'p' in avant && essais === toutes.length) carnet[cleDuLieu(l)] = { p: avant.p, v: VERSION };
      else if (essais === toutes.length) carnet[cleDuLieu(l)] = { echec: Date.now() };
      else continue;
      ecrit = true;
    }
    if (ecrit) await kv.put(cleKv, JSON.stringify(carnet)).catch(() => undefined);
  };
  return { points, ensuite };
}
