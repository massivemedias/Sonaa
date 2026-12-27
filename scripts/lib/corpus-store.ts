/* LE SEUL CHEMIN D'ÉCRITURE DU CORPUS (ADR-044).

   fetch-covers a écrasé des données concurrentes DEUX FOIS en réécrivant
   l'instantané qu'il avait chargé au démarrage. Ce n'est plus un bug à
   corriger, c'est une classe d'erreur à interdire structurellement :

   1. AUCUN script n'appelle writeFileSync sur corpus.json. Un contrôle CI
      (check-corpus-writes) échoue si un script le fait.
   2. Ce module RELIT LE DISQUE à chaque écriture. La fenêtre entre lecture
      et écriture est de l'ordre de la milliseconde, pas de l'heure : un
      import qui a tourné pendant la passe de pochettes survit.
   3. `patchTracks` n'applique QUE les champs déclarés par le script
      appelant, track par track, identifiée par son identifiant vidéo.
      Impossible d'écraser un champ qu'on ne possède pas.
   4. `transaction` est réservée aux écritures structurelles (ajout ou
      retrait de tracks) : elle passe le corpus FRAIS du disque à la
      fonction de l'appelant, qui rejoue ses décisions dessus. Il n'existe
      AUCUNE API qui accepte un objet corpus complet à écrire. */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

//ms comment : Path of the corpus file
const CORPUS = fileURLToPath(new URL('../../src/data/corpus.json', import.meta.url));

/* Champs de track qu'un script peut posséder. La liste est fermée exprès :
   un nouveau champ s'ajoute ici, avec son propriétaire en commentaire. */
//ms comment : Fields that a script may own
export type TrackField =
  | 'cover' // fetch-covers
  | 'album' // fetch-covers (iTunes), retiré par fetch-release-data
  | 'release' // fetch-release-data
  | 'key'; // fetch-key

//ms comment : A track, whatever its fields
interface AnyTrack {
  //ms comment : YouTube video identifier
  youtubeId: string;
  [k: string]: unknown;
}
//ms comment : A style, whatever its fields
interface AnyGenre {
  //ms comment : Unique identifier
  id: string;
  //ms comment : Tracks
  tracks: AnyTrack[];
  [k: string]: unknown;
}
//ms comment : The corpus, whatever its fields
export interface AnyCorpus {
  //ms comment : Styles
  genres: AnyGenre[];
  [k: string]: unknown;
}

//ms comment : Reads the corpus from the disk
const readCorpus = (): AnyCorpus =>
  JSON.parse(readFileSync(CORPUS, 'utf8')) as AnyCorpus;

//ms comment : Writes the corpus on the disk
const write = (corpus: AnyCorpus): void => {
  writeFileSync(CORPUS, `${JSON.stringify(corpus, null, 1)}\n`, 'utf8');
};

/* Écriture par champs possédés. `patches` associe un identifiant vidéo aux
   valeurs des champs déclarés ; `undefined` supprime le champ (un cover
   retiré, un album remplacé par release). Toute copie de la track, dans
   tous les genres qui la tiennent, reçoit la même valeur : une charnière
   partage sa pochette. */
/** Applique les correctifs et rend le compte de ce qui a VRAIMENT été
    touché. Le retour n'est pas décoratif : un patch dont la track a été
    retirée du corpus entre-temps ne trouve aucune cible, et l'ancienne
    version l'ignorait sans rien dire. Un script pouvait annoncer « 50
    pochettes posées » en n'en ayant écrit que vingt.

    Les orphelins ne sont pas une erreur en soi : le corpus bouge, c'est
    même la raison d'être de ce module. Ils doivent seulement être VUS. */
//ms comment : Changes only the given fields, on a fresh copy of the corpus
export const patchTracks = (
  fields: readonly TrackField[],
  patches: ReadonlyMap<string, Partial<Record<TrackField, unknown>>>
): { appliques: number; orphelins: string[] } => {
  const disk = readCorpus();
  const touches = new Set<string>();
  for (const genre of disk.genres) {
    for (const track of genre.tracks) {
      const patch = patches.get(track.youtubeId);
      if (!patch) continue;
      let modifie = false;
      for (const field of fields) {
        if (!(field in patch)) continue;
        const value = patch[field];
        if (value === undefined) delete track[field];
        else track[field] = value;
        modifie = true;
      }
      if (modifie) touches.add(track.youtubeId);
    }
  }
  write(disk);

  const orphelins = [...patches.keys()].filter((id) => !touches.has(id));
  if (orphelins.length > 0) {
    console.warn(
      `corpus-store : ${orphelins.length} correctif(s) sans cible dans le corpus, ` +
        `ignoré(s) : ${orphelins.slice(0, 5).join(', ')}${orphelins.length > 5 ? '…' : ''}`
    );
  }
  return { appliques: touches.size, orphelins };
};

/* Écriture STRUCTURELLE : la fonction reçoit le corpus frais du disque et
   le modifie en place. C'est le seul endroit où ajouter ou retirer des
   tracks. La fonction doit être REJOUABLE sur un état plus récent que
   celui que le script a étudié : vérifier ses préconditions dedans. */
//ms comment : Changes the structure of the corpus, on a fresh copy
export const transaction = (mutate: (fresh: AnyCorpus) => void): void => {
  const disk = readCorpus();
  mutate(disk);
  write(disk);
};
