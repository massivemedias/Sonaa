/* Tonalité des tracks, relevée sur GetSongKey. JAMAIS déduite, JAMAIS
   inventée : une tonalité vient d'une base qui l'a mesurée, ou elle
   n'existe pas. L'interface n'affiche le champ que quand il existe, sans
   gabarit vide (mission tonalité, taux attendu sous 30 pour cent).

   L'API demande une clé (GETSONGKEY_KEY). Sans clé, le script le dit et
   s'arrête sans bloquer : chantier sauté, taux non mesurable.

   Correspondance exigeante : artiste ET titre normalisés doivent
   correspondre au résultat, même normalisation que le matcher YouTube.

   PROPRIÉTÉ DE CHAMP : relecture du corpus à l'écriture, seul le champ key
   des tracks visées est touché.

   Usage : GETSONGKEY_KEY=... npx tsx scripts/fetch-key.ts [--limit=N] */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { normalise, sleep } from './lib/match.ts';
import { patchTracks } from './lib/corpus-store.ts';

//ms comment : Path of the corpus file, with every style and track
const CORPUS = fileURLToPath(new URL('../src/data/corpus.json', import.meta.url));

/* Jeton depuis l'environnement OU un fichier .env à la racine (gitignoré).
   Sans dépendance : trois lignes de parseur suffisent, et le script marche
   que le jeton soit exporté dans le shell ou posé dans le fichier. */
//ms comment : Reads a key in the environment or in the .env file
const envToken = (name: string): string | undefined => {
  if (process.env[name]) return process.env[name];
  try {
    const env = readFileSync(fileURLToPath(new URL('../.env', import.meta.url)), 'utf8');
    const line = env.split('\n').find((l) => l.startsWith(`${name}=`));
    return line?.slice(name.length + 1).trim().replace(/^["']|["']$/g, '') || undefined;
  } catch {
    return undefined;
  }
};
//ms comment : Key of the service that gives musical keys
const KEY = envToken('GETSONGKEY_KEY');
//ms comment : Option --limit, as text
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
//ms comment : How many tracks to search at most
const LIMIT = limitArg ? Number.parseInt(limitArg.slice('--limit='.length), 10) : Infinity;

//ms comment : One track of the corpus
interface Track {
  //ms comment : YouTube video identifier
  youtubeId: string;
  //ms comment : Artist name
  artist: string;
  //ms comment : Title
  title: string;
  //ms comment : Musical key
  key?: string;
}
//ms comment : The corpus: every family, style and track
interface Corpus {
  //ms comment : Styles
  genres: { id: string; tracks: Track[] }[];
}

if (!KEY) {
  console.error(
    'GETSONGKEY_KEY absente : chantier tonalité SAUTÉ, taux non mesurable. ' +
      'Créer une clé sur getsongbpm.com/api puis relancer ce script, seul. ' +
      "L'interface n'affiche déjà la tonalité que quand elle existe."
  );
  process.exit(0);
}

/** Cherche la track et rend la tonalité SEULEMENT sur correspondance exacte. */
//ms comment : Musical key of a track, only when artist and title match exactly
const resolveKey = async (artist: string, title: string): Promise<string | null> => {
  const url =
    `https://api.getsong.co/search/?api_key=${encodeURIComponent(KEY)}` +
    `&type=both&lookup=${encodeURIComponent(`song:${title} artist:${artist}`)}`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      search?: { title?: string; artist?: { name?: string }; key_of?: string }[];
    };
    const wantedTitle = normalise(title);
    const wantedArtist = normalise(artist);
    for (const hit of data.search ?? []) {
      if (normalise(hit.title ?? '') !== wantedTitle) continue;
      if (normalise(hit.artist?.name ?? '') !== wantedArtist) continue;
      const key = hit.key_of?.trim();
      if (key) return key;
    }
    return null;
  } catch {
    return null;
  }
};

//ms comment : Keys found, by video
const remember = new Map<string, string>();
// Écriture par le SEUL module autorisé : champ key uniquement.
//ms comment : Writes the corpus on the disk
const writeCorpus = (): void => {
  const patches = new Map<string, { key?: unknown }>();
  for (const [videoId, key] of remember) patches.set(videoId, { key });
  patchTracks(['key'], patches);
};

//ms comment : The corpus, read from the disk
const corpus = JSON.parse(readFileSync(CORPUS, 'utf8')) as Corpus;
//ms comment : Tracks to work on
const queue: Track[] = [];
//ms comment : Videos already seen
const seen = new Set<string>();
for (const genre of corpus.genres) {
  for (const list of [genre.tracks]) {
    for (const track of list) {
      if (track.key || seen.has(track.youtubeId)) continue;
      seen.add(track.youtubeId);
      queue.push(track);
    }
  }
}

//ms comment : Tracks done
let done = 0;
//ms comment : Keys found
let found = 0;
for (const track of queue) {
  if (done >= LIMIT) break;
  done += 1;
  const key = await resolveKey(track.artist, track.title);
  await sleep(650);
  if (key) {
    remember.set(track.youtubeId, key);
    found += 1;
    console.log(`  ok    ${track.artist} - ${track.title} : ${key}`);
  }
  if (done % 50 === 0) {
    writeCorpus();
    console.log(`-- ${done}/${queue.length}, ${found} tonalités`);
  }
}

writeCorpus();
//ms comment : Success rate, in percent
const rate = done > 0 ? Math.round((found / done) * 100) : 0;
console.log(`\n${done} tracks interrogées : ${found} tonalités relevées (${rate} %).`);
if (rate < 30) {
  console.log(
    'Taux sous 30 % : le champ ne s\'affiche que quand il existe, sans gabarit vide. ' +
      "C'est déjà le comportement de l'interface."
  );
}
