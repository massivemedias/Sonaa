/* L'ADAPTATEUR TICKETMASTER : les grandes salles, par l'API et non par la page.
 *
 * Usage : npm run ingerer:ticketmaster -- --lire        (montre, n'ecrit rien)
 *         SUPABASE_SERVICE_ROLE_KEY=... npm run ingerer:ticketmaster
 *         npm run ingerer:ticketmaster -- --ville=montpellier-fr
 *         npm run ingerer:ticketmaster -- --toutes      (les vingt villes)
 *
 * ═══ POURQUOI C'EST LA SEULE SOURCE QU'ON LIT PAR UNE API ═══
 *
 * Shotgun exige un Chrome pilote, Eventbrite se lit en JSON-LD, Lepointdevente
 * se cherche par mot-cle. Ticketmaster est le seul des quatre a publier une
 * API documentee, Discovery v2, avec une cle gratuite : 5000 appels par jour,
 * cinq par seconde. Une ville tient en trois appels. C'est aussi la seule
 * source qui dit LE GENRE par un champ, et non par un mot dans un titre.
 *
 * La cle vient du portail developpeur, developer-account.ticketmaster.com,
 * qui est un compte SEPARE de la billetterie ticketmaster.ca : les
 * identifiants de l'un ne valent rien chez l'autre, et la mesure du 7
 * septembre 2026 lui a coute une soiree. Elle se pose dans .env sous
 * TICKETMASTER_API_KEY et ne s'ecrit nulle part ailleurs.
 *
 * ═══ MESURE DU 7 SEPTEMBRE 2026, QUI A DECIDE DU FILTRE ═══
 *
 * « Montreal, Music » : 416 fiches. Sur les 200 premieres, 27 sont
 * classees Dance/Electronic, par la fiche ou par un de ses artistes. Le reste
 * est du rock, du jazz, de la chanson : Ticketmaster est la billetterie des
 * salles moyennes et grandes, MTELUS, Beanfield, L'Olympia, et ces salles
 * font de tout.
 *
 * On garde une fiche si SON GENRE est Dance/Electronic, ou si celui d'un de
 * ses artistes l'est. Le champ de l'artiste rattrape « Kontravoid & Buzz
 * Kull », que la fiche range sous Rock.
 *
 * PAS DE CHEMIN PAR MOT, ET C'EST MESURE. La premiere version ajoutait le
 * vocabulaire d'Eventbrite en dernier recours : 28 fiches de plus sur 416,
 * et LES 28 ETAIENT FAUSSES. Vingt revues Motown et cabarets « Disco »,
 * « Jungle Rot » pris par jungle, « Uncle Acid » pris par acid. Eventbrite
 * n'a pas de champ de genre, le mot y est le seul indice ; Ticketmaster en a
 * un sur chaque fiche, et quand il dit R&B, c'est du R&B. Le mot ne doit pas
 * donner tort au champ.
 *
 * ═══ LE SOUS-GENRE N'EST PAS ECRIT, ET C'EST MESURE ═══
 *
 * Sur 22 fiches Dance/Electronic, 17 portent le sous-genre « Amapiano » :
 * Channel Tres, BUNT., Tinlicker, Virtual Riot, une soiree annees 80. Ce
 * n'est pas un fait, c'est la valeur par defaut que quelqu'un a laissee. On
 * n'ecrit donc AUCUN sous-genre : un style absent vaut mieux qu'un style
 * faux, et le calendrier sait afficher une soiree sans style.
 *
 * ═══ CE QU'ON LAISSE ═══
 *
 * Le promoteur, « EVENKO CO-PRO NON-LN / LOC / CANADA EAST », est un code
 * interne, pas un nom qu'on affiche. Le « pleaseNote » est un texte legal.
 * La description vient du champ « info », present sur une fiche sur six.
 * Le prix n'est publie que sur deux fiches sur deux cents ; on l'ecrit quand
 * il est la.
 *
 * ═══ IDEMPOTENT, COMME LES TROIS AUTRES ═══
 *
 * Upsert sur (source, source_ref), ou source_ref est l'identifiant Discovery
 * de la fiche. Relancer ne duplique rien.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* ── Les cles, lues dans .env et jamais ecrites ici ───────────────────── */

//ms comment : Reads the keys of the .env file
function lireEnv(): void {
  const chemin = fileURLToPath(new URL('../.env', import.meta.url));
  if (!existsSync(chemin)) return;
  for (const ligne of readFileSync(chemin, 'utf8').split('\n')) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(ligne.trim());
    if (m && m[1] && !process.env[m[1]]) process.env[m[1]] = (m[2] ?? '').replace(/^["']|["']$/g, '');
  }
}
lireEnv();

//ms comment : Ticketmaster key
const CLE_TICKETMASTER = process.env['TICKETMASTER_API_KEY'] ?? '';

/* ── Ce qu'on va chercher ─────────────────────────────────────────────── */

//ms comment : One city
interface Ville {
  //ms comment : Short name of the city on our site
  readonly sonaa: string;
  /** Les graphies de la ville chez Ticketmaster : chacune est lue. */
  //ms comment : Names
  readonly noms: readonly string[];
  //ms comment : Country
  readonly pays: string;
}

/* Le filtre « city » de Discovery prend « Montreal », « Montréal » et
   « Montreal  » avec une espace : les trois graphies existent chez eux.
   Une ville peut donc porter plusieurs noms, lus l'un apres l'autre, et les
   doublons tombent par l'identifiant de la fiche.

   LES VINGT VILLES DU CALENDRIER, depuis le 12 novembre 2026 (ADR-118).
   Tokyo n'y est pas : Ticketmaster ne vend pas au Japon. Sao Paulo y est a
   l'essai, la billetterie bresilienne n'etant pas toujours dans Discovery ;
   une ville vide ne coute que deux appels et n'ecrit rien. */
//ms comment : Cities read, with every spelling of their name
const VILLES: readonly Ville[] = [
  { sonaa: 'montreal-ca', noms: ['Montreal', 'Montréal'], pays: 'CA' },
  { sonaa: 'toronto-ca', noms: ['Toronto'], pays: 'CA' },
  { sonaa: 'newyork-us', noms: ['New York', 'Brooklyn'], pays: 'US' },
  { sonaa: 'losangeles-us', noms: ['Los Angeles'], pays: 'US' },
  { sonaa: 'chicago-us', noms: ['Chicago'], pays: 'US' },
  { sonaa: 'miami-us', noms: ['Miami', 'Miami Beach'], pays: 'US' },
  { sonaa: 'mexico-mx', noms: ['Ciudad de México', 'Mexico City'], pays: 'MX' },
  { sonaa: 'saopaulo-br', noms: ['São Paulo', 'Sao Paulo'], pays: 'BR' },
  { sonaa: 'londres-gb', noms: ['London'], pays: 'GB' },
  { sonaa: 'paris-fr', noms: ['Paris'], pays: 'FR' },
  { sonaa: 'lyon-fr', noms: ['Lyon'], pays: 'FR' },
  { sonaa: 'marseille-fr', noms: ['Marseille'], pays: 'FR' },
  { sonaa: 'toulouse-fr', noms: ['Toulouse'], pays: 'FR' },
  { sonaa: 'montpellier-fr', noms: ['Montpellier'], pays: 'FR' },
  { sonaa: 'berlin-de', noms: ['Berlin'], pays: 'DE' },
  { sonaa: 'amsterdam-nl', noms: ['Amsterdam'], pays: 'NL' },
  { sonaa: 'bruxelles-be', noms: ['Bruxelles', 'Brussels', 'Brussel'], pays: 'BE' },
  { sonaa: 'barcelone-es', noms: ['Barcelona'], pays: 'ES' },
  { sonaa: 'madrid-es', noms: ['Madrid'], pays: 'ES' },
];

/* L'identifiant du genre Dance/Electronic dans la classification de
   Discovery. Une seconde lecture filtree par lui va chercher les soirees
   electroniques au-dela des mille premieres fiches musicales, que les
   grandes villes depassent en quelques semaines. */
//ms comment : Number of the Dance/Electronic genre at Ticketmaster
const GENRE_ID_ELECTRONIQUE = 'KnvZfZ7vAvF';

//ms comment : Name of that genre
const GENRE_ELECTRONIQUE = 'Dance/Electronic';

/* ── La forme des reponses de Discovery, reduite a ce qu'on lit ────────── */

//ms comment : Kind of show given by Ticketmaster
interface Classification {
  //ms comment : Main family, such as music
  readonly segment?: { readonly name?: string };
  //ms comment : Style (identifier or full entry)
  readonly genre?: { readonly name?: string };
  //ms comment : More precise style
  readonly subGenre?: { readonly name?: string };
}

//ms comment : One picture of the event
interface Image {
  //ms comment : Shape of the picture, such as 16_9
  readonly ratio?: string;
  //ms comment : Web address
  readonly url?: string;
  //ms comment : Width
  readonly width?: number;
}

//ms comment : One event as sent by Ticketmaster
export interface Evenement {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly name: string;
  //ms comment : Web address
  readonly url?: string;
  //ms comment : True for a test event
  readonly test?: boolean;
  //ms comment : Information text
  readonly info?: string;
  //ms comment : Pictures
  readonly images?: readonly Image[];
  //ms comment : Dates
  readonly dates?: {
    readonly start?: { readonly dateTime?: string; readonly localDate?: string };
    readonly status?: { readonly code?: string };
  };
  //ms comment : Kinds of music given by the service
  readonly classifications?: readonly Classification[];
  //ms comment : Price ranges
  readonly priceRanges?: readonly { readonly min?: number; readonly max?: number; readonly currency?: string }[];
  //ms comment : Venue and artists
  readonly _embedded?: {
    readonly venues?: readonly {
      readonly name?: string;
      readonly address?: { readonly line1?: string };
    }[];
    readonly attractions?: readonly {
      readonly name?: string;
      readonly classifications?: readonly Classification[];
    }[];
  };
}

//ms comment : One page of the answer
interface Page {
  //ms comment : Events of the page
  readonly _embedded?: { readonly events?: readonly Evenement[] };
  //ms comment : Number of pages and of events
  readonly page?: { readonly totalPages?: number; readonly totalElements?: number };
}

//ms comment : What is known about one item
interface Fiche {
  //ms comment : Number of the event at Ticketmaster
  readonly ref: string;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Start
  readonly debut: string;
  //ms comment : Venue
  readonly lieu: string | null;
  //ms comment : Address
  readonly adresse: string | null;
  //ms comment : Artists
  readonly artistes: readonly string[];
  //ms comment : Poster picture
  readonly affiche: string | null;
  //ms comment : Description text
  readonly description: string | null;
  //ms comment : Price
  readonly prix: string | null;
}

/* ── La ligne de commande ─────────────────────────────────────────────── */

//ms comment : Options typed after the command
const args = process.argv.slice(2);
//ms comment : With --lire, only shows, writes nothing
const lire = args.includes('--lire');
//ms comment : Value of an option of the command line
const opt = (nom: string): string | null => {
  const t = args.find((a) => a.startsWith(`--${nom}=`));
  return t ? (t.split('=')[1] ?? null) : null;
};
//ms comment : City asked on the command line
const VILLE_DEMANDEE = opt('ville') ?? 'montreal-ca';
//ms comment : With --toutes, reads every city
const TOUTES = args.includes('--toutes');

/* Cinq appels par seconde autorises ; on en fait trois. */
//ms comment : Pause between two requests, in milliseconds
const PAUSE = 350;
/* DISCOVERY NE PAGINE PAS AU-DELA DE MILLE FICHES : `size * page` doit
   rester sous 1000, et la page suivante rend une erreur 400. Cinq pages de
   deux cents, donc, par lecture. */
//ms comment : Pages read at most, a limit of the service
const PAGES_MAX = 5;
//ms comment : Waits, in milliseconds
const dormir = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/* ── La decision : garder ou non ──────────────────────────────────────── */

//ms comment : A clean text, or null
const texte = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);

//ms comment : Whether the genre is Dance/Electronic
const estDanseElectronique = (cl: readonly Classification[] | undefined): boolean =>
  (cl ?? []).some((c) => c.genre?.name === GENRE_ELECTRONIQUE);

/** Pourquoi une fiche a sa place ici, ou null si elle ne l'a pas. Le champ
    de genre de la fiche d'abord, celui de ses artistes ensuite, et rien
    d'autre : voir l'en-tete pour l'absence du vocabulaire. */
//ms comment : Why an event is kept: its genre, its artist, or null
export function raisonDeGarder(e: Evenement): 'genre' | 'artiste' | null {
  if (e.test) return null;
  if (e.dates?.status?.code === 'cancelled') return null;
  if (estDanseElectronique(e.classifications)) return 'genre';
  const artistes = e._embedded?.attractions ?? [];
  return artistes.some((a) => estDanseElectronique(a.classifications)) ? 'artiste' : null;
}

/** L'image 16:9 la plus petite qui depasse mille pixels de large : assez
    pour une carte, sans le fichier source de deux mille quatre cents. */
//ms comment : Smallest wide picture that is big enough
export function afficheDe(images: readonly Image[] | undefined): string | null {
  const larges = (images ?? [])
    .filter((i) => i.ratio === '16_9' && typeof i.width === 'number' && i.width >= 1000 && i.url)
    .sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  return larges[0]?.url ?? null;
}

//ms comment : Price of an event as text
export function prixDe(gammes: Evenement['priceRanges']): string | null {
  const g = gammes?.[0];
  if (!g || typeof g.min !== 'number' || typeof g.max !== 'number') return null;
  const devise = g.currency ?? 'CAD';
  const s = devise === 'CAD' ? ' $' : devise === 'EUR' ? ' €' : ` ${devise}`;
  if (g.min === 0 && g.max === 0) return 'Gratuit';
  return g.min === g.max ? `${g.min}${s}` : `${g.min} a ${g.max}${s}`;
}

/** La fiche telle qu'on l'ecrit, ou null si la date n'est pas connue :
    une soiree sans heure s'afficherait a minuit, et ce serait un mensonge. */
//ms comment : The event as we save it, null when the date is unknown
export function ficheDe(e: Evenement): Fiche | null {
  const debut = texte(e.dates?.start?.dateTime);
  const titre = texte(e.name);
  const lien = texte(e.url);
  if (!debut || !titre || !lien) return null;
  const salle = e._embedded?.venues?.[0];
  return {
    ref: e.id,
    lien,
    titre,
    debut,
    lieu: texte(salle?.name),
    adresse: texte(salle?.address?.line1),
    artistes: (e._embedded?.attractions ?? [])
      .map((a) => texte(a.name))
      .filter((n): n is string => n !== null),
    affiche: afficheDe(e.images),
    description: texte(e.info),
    prix: prixDe(e.priceRanges),
  };
}

/* ── La lecture ───────────────────────────────────────────────────────── */

//ms comment : Result of one reading
interface Lecture {
  //ms comment : Name
  readonly nom: string;
  //ms comment : Country
  readonly pays: string;
  /** Vrai pour la lecture filtree par le genre electronique. */
  //ms comment : True for electronic music
  readonly electronique: boolean;
}

//ms comment : Reads one page
async function pageDe(l: Lecture, numero: number): Promise<Page> {
  const u = new URL('https://app.ticketmaster.com/discovery/v2/events.json');
  u.searchParams.set('apikey', CLE_TICKETMASTER);
  u.searchParams.set('city', l.nom);
  u.searchParams.set('countryCode', l.pays);
  if (l.electronique) u.searchParams.set('genreId', GENRE_ID_ELECTRONIQUE);
  else u.searchParams.set('classificationName', 'music');
  u.searchParams.set('size', '200');
  u.searchParams.set('sort', 'date,asc');
  /* SANS `locale=*`, LA FRANCE EST VIDE. Mesure du 7 septembre 2026 : la
     locale par defaut est en-us, et Montpellier rend 0 fiche, Toulouse 0.
     Avec l'etoile, 91 et 161, dont Paul Kalkbrenner et Cocoon. Montreal ne
     bouge pas : 416 dans les deux cas. */
  u.searchParams.set('locale', '*');
  u.searchParams.set('page', String(numero));
  const r = await fetch(u);
  if (r.status === 401) throw new Error('clé refusée : vérifiez TICKETMASTER_API_KEY dans .env');
  if (r.status === 429) throw new Error('quota Ticketmaster atteint, réessayez plus tard');
  if (!r.ok) throw new Error(`Discovery ${r.status} sur la page ${numero}`);
  return (await r.json()) as Page;
}

//ms comment : Reads every page of one search
async function lireUneFois(l: Lecture): Promise<readonly Evenement[]> {
  const tous: Evenement[] = [];
  let pages = 1;
  for (let n = 0; n < pages && n < PAGES_MAX; n += 1) {
    const p = await pageDe(l, n);
    pages = p.page?.totalPages ?? 1;
    if (n === 0) {
      const quoi = l.electronique ? 'électroniques' : 'musicales';
      console.log(`  « ${l.nom} » : ${p.page?.totalElements ?? 0} fiches ${quoi}, ${pages} page(s)`);
    }
    tous.push(...(p._embedded?.events ?? []));
    await dormir(PAUSE);
  }
  return tous;
}

/* Chaque graphie, deux fois : toute la musique (le genre d'un artiste
   rattrape la fiche mal classee), puis le seul genre electronique (pour
   aller plus loin que les mille premieres fiches). */
//ms comment : Reads a city under each of its names
async function lireLaVille(ville: Ville): Promise<readonly Evenement[]> {
  const parId = new Map<string, Evenement>();
  for (const nom of ville.noms) {
    for (const electronique of [false, true]) {
      for (const e of await lireUneFois({ nom, pays: ville.pays, electronique })) parId.set(e.id, e);
    }
  }
  return [...parId.values()];
}

/* ── L'ecriture ───────────────────────────────────────────────────────── */

//ms comment : Address of the database
const URL_BASE = process.env['VITE_SUPABASE_URL'] ?? 'https://pqgapyfqkjzvwkulxnhv.supabase.co';
//ms comment : Private key of the database, read from the environment
const CLE_SERVICE = process.env['SUPABASE_SERVICE_ROLE_KEY'] ?? '';

//ms comment : Identifier of a city in the database, from its short name
async function identifiantDeVille(slug: string): Promise<string | null> {
  const cle = process.env['VITE_SUPABASE_ANON_KEY'] ?? CLE_SERVICE;
  const r = await fetch(`${URL_BASE}/rest/v1/villes?slug=eq.${slug}&select=id`, {
    headers: { apikey: cle, Authorization: `Bearer ${cle}` },
  });
  if (!r.ok) return null;
  return ((await r.json()) as { id: string }[])[0]?.id ?? null;
}

//ms comment : Writes the parties of a city in the database; gives how many
async function verser(villeId: string, fiches: readonly Fiche[]): Promise<number> {
  const lignes = fiches.map((f) => ({
    ville_id: villeId, titre: f.titre, debut: f.debut, fin: null, lieu: f.lieu, adresse: f.adresse,
    artistes: f.artistes, genres: [], lien: f.lien, affiche: f.affiche,
    description: f.description, prix: f.prix, organisateur: null,
    source: 'ticketmaster', source_ref: f.ref, publiee: true,
  }));
  const r = await fetch(`${URL_BASE}/rest/v1/soirees_manuelles?on_conflict=source,source_ref`, {
    method: 'POST',
    headers: {
      apikey: CLE_SERVICE, Authorization: `Bearer ${CLE_SERVICE}`, 'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(lignes),
  });
  if (!r.ok) throw new Error(`ecriture refusee : ${r.status} ${await r.text()}`);
  return lignes.length;
}

/* ── Le parcours ──────────────────────────────────────────────────────── */

//ms comment : Does the whole job of this script
async function main(): Promise<void> {
  if (!CLE_TICKETMASTER) {
    throw new Error('TICKETMASTER_API_KEY absente de .env : la clé se lit sur developer-account.ticketmaster.com.');
  }
  if (TOUTES) {
    /* Une ville qui echoue n'arrete pas les autres : on le dit, on passe. */
    const ratees: string[] = [];
    for (const v of VILLES) {
      try {
        await moissonner(v);
      } catch (e) {
        ratees.push(v.sonaa);
        console.error(`  ${v.sonaa} : ${(e as Error).message}`);
      }
    }
    if (ratees.length === VILLES.length) throw new Error('aucune ville lue.');
    if (ratees.length > 0) console.log(`\nVilles sans moisson : ${ratees.join(', ')}.`);
    return;
  }
  const ville = VILLES.find((v) => v.sonaa === VILLE_DEMANDEE);
  if (!ville) throw new Error(`Ville inconnue : ${VILLE_DEMANDEE}. Connues : ${VILLES.map((v) => v.sonaa).join(', ')}`);
  await moissonner(ville);
}

//ms comment : Reads and saves a whole city
async function moissonner(ville: Ville): Promise<void> {
  console.log(`\n${ville.sonaa.toUpperCase()}, Ticketmaster`);
  const tous = await lireLaVille(ville);

  const fiches: Fiche[] = [];
  const raisons = { genre: 0, artiste: 0 };
  let sansDate = 0;
  for (const e of tous) {
    const raison = raisonDeGarder(e);
    if (!raison) continue;
    const f = ficheDe(e);
    if (!f) {
      sansDate += 1;
      continue;
    }
    raisons[raison] += 1;
    fiches.push(f);
  }
  console.log(
    `  ${fiches.length} soirées retenues : ${raisons.genre} par le genre de la fiche, ${raisons.artiste} par celui d’un artiste`
  );
  if (sansDate > 0) console.log(`  ${sansDate} écartée(s) faute d’heure annoncée`);

  const releve = { fait: new Date().toISOString(), [ville.sonaa]: fiches };
  if (lire || !CLE_SERVICE) {
    const chemin = `scripts/donnees/ticketmaster-releve-${ville.sonaa}.json`;
    writeFileSync(chemin, JSON.stringify(releve, null, 2), 'utf8');
    console.log(`\n${fiches.length} soirées écrites dans ${chemin}.`);
    if (!CLE_SERVICE && !lire) {
      console.log('Rien versé en base : posez SUPABASE_SERVICE_ROLE_KEY dans l’environnement pour écrire.');
    }
    return;
  }
  const id = await identifiantDeVille(ville.sonaa);
  if (!id) throw new Error(`${ville.sonaa} absente de la table villes.`);
  console.log(`\n${await verser(id, fiches)} soirées versées.`);
}

//ms comment : Tells whether this file was started directly
const pointDentree = process.argv[1] ? pathToFileURL(process.argv[1]).href : '';
if (pointDentree === import.meta.url) {
  main().catch((e: unknown) => {
    console.error((e as Error).message);
    process.exit(1);
  });
}
