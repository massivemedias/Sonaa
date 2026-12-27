/* LA MOISSON DES SALLES DECOUVERTES (13 decembre 2026).
 *
 * Mika : « on devrait voir cette salle, et on doit chercher partout », puis,
 * devant ~2 200 salles trouvees : « Ajout direct, fiches legeres ». Les
 * boites de nuit et salles des 20 villes, vues sur OpenStreetMap et Google
 * Places et absentes de l'atlas fait main, vont dans public/lieux-decouverts.json.
 * La page Atlas le charge a la demande et les montre en fiches legeres (nom,
 * adresse, lien Google Maps, sans styles ni capacite).
 *
 * Usage : npm run moissonner:lieux            (ecrit public/lieux-decouverts.json)
 *         npm run moissonner:lieux -- --lire  (montre, n'ecrit rien)
 *
 * Tourne chaque semaine (.github/workflows/lieux.yml) et depuis la case Lieux
 * du bouton Refresh. Google seulement si GOOGLE_PLACES_API_KEY est posee.
 *
 * MEMOIRE : un lieu deja dans le fichier reste tant qu'il a ete vu dans les
 * 60 derniers jours (Google ne rend pas toujours les memes 60 resultats). Un
 * lieu monte en fiche complete dans lieux-et-festivals.ts en sort de lui-meme.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TOUS_LIEUX_ET_FESTIVALS, VILLES_CLUBS } from '../src/data/lieux-et-festivals.ts';
import { ESPACES_A_LOUER } from '../src/data/espaces-a-louer.ts';
import { dejaConnu, dejaEspace, estUnLieu, lieuxGoogle, lieuxOsm, nouveauxLieux, RECHERCHES_GOOGLE, type LieuCarte } from './lib/decouvrir-lieux.ts';

//ms comment : File written for the site
const SORTIE = fileURLToPath(new URL('../public/lieux-decouverts.json', import.meta.url));
//ms comment : With --lire, writes nothing
const LIRE = process.argv.includes('--lire');
//ms comment : Date of today
const AUJOURDHUI = new Date().toISOString().slice(0, 10);
//ms comment : A venue not seen for this many days is forgotten
const OUBLI_JOURS = 60;

//ms comment : A venue found and not yet in the atlas
export interface LieuDecouvert {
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
  /** Fiche Google Maps ou noeud OpenStreetMap. */
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Where it was found: Google or OpenStreetMap
  readonly origine: 'google' | 'osm';
  //ms comment : Last day it was seen
  readonly vu: string;
}

//ms comment : What the file holds
interface Fichier {
  //ms comment : The fact, or when it was made
  readonly fait: string;
  //ms comment : Sources used
  readonly sources: Record<string, string>;
  //ms comment : Venues
  readonly lieux: LieuDecouvert[];
}

/* Les noms et adresses des cartes portent parfois des tirets longs, que le
   site refuse partout (check:tirets) : trait d'union simple. */
//ms comment : Text without long dashes
const net = (s: string): string => s.replace(/\s*[\u2014\u2013]\s*/g, ' - ').replace(/\s+-\s*$/, '').replace(/\s+/g, ' ').trim();

//ms comment : Short name for the web address
const slug = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* Une cle mal collee ne doit jamais sortir dans un journal public. */
//ms comment : The Google key, as typed
const brute = (process.env['GOOGLE_PLACES_API_KEY'] ?? '').trim();
//ms comment : The same key, only if it has the right shape
const CLE = /^[A-Za-z0-9_-]{20,100}$/.test(brute) ? brute : '';
//ms comment : Text of an error, without the key
const message = (e: unknown): string => {
  const m = e instanceof Error ? e.message : String(e);
  return /header/i.test(m) ? 'cle invalide' : m.slice(0, 160);
};

//ms comment : Does the whole job of this script
async function principal(): Promise<void> {
  const avant: Fichier | null = existsSync(SORTIE) ? (JSON.parse(readFileSync(SORTIE, 'utf-8')) as Fichier) : null;
  const sources: Record<string, string> = {};
  const neufs: LieuDecouvert[] = [];

  for (const v of VILLES_CLUBS) {
    const trouves: LieuCarte[] = [];
    const etat: string[] = [];
    try {
      const osm = await lieuxOsm(v.latitude, v.longitude);
      trouves.push(...osm);
      etat.push(`osm ${osm.length}`);
    } catch (e) {
      etat.push(`osm en panne (${message(e)})`);
    }
    if (CLE) {
      let n = 0;
      for (const recherche of RECHERCHES_GOOGLE) {
        try {
          const g = await lieuxGoogle(CLE, v.nom.en, v.latitude, v.longitude, recherche);
          trouves.push(...g);
          n += g.length;
        } catch (e) {
          etat.push(`google en panne (${message(e)})`);
          break;
        }
      }
      etat.push(`google ${n}`);
    }
    const retenus = nouveauxLieux(trouves, TOUS_LIEUX_ET_FESTIVALS).filter((l) => l.source && !dejaEspace(l, ESPACES_A_LOUER));
    for (const l of retenus) {
      neufs.push({
        id: `d-${slug(l.nom)}-${v.slug}`,
        nom: net(l.nom),
        villeSlug: v.slug,
        latitude: Number(l.latitude.toFixed(5)),
        longitude: Number(l.longitude.toFixed(5)),
        adresse: l.adresse ? net(l.adresse) : null,
        source: l.source,
        origine: l.origine,
        vu: AUJOURDHUI,
      });
    }
    sources[v.slug] = `${retenus.length} retenus (${etat.join(', ')})`;
    console.log(`${v.nom.fr} : ${sources[v.slug]}`);
    /* Overpass demande de la retenue entre deux requetes. */
    await new Promise((r) => setTimeout(r, 2000));
  }

  /* LA FUSION : les neufs d'abord, puis les anciens encore frais, ni deja
     dans l'atlas, ni deja revus sous un autre nom. */
  const limite = new Date(Date.now() - OUBLI_JOURS * 86_400_000).toISOString().slice(0, 10);
  const lieux: LieuDecouvert[] = [...neufs];
  const ids = new Set(neufs.map((l) => l.id));
  for (const l of avant?.lieux ?? []) {
    if (ids.has(l.id) || l.vu < limite || !estUnLieu(l.nom)) continue;
    const carte: LieuCarte = { ...l, site: null, avis: 0 };
    if (dejaEspace(carte, ESPACES_A_LOUER)) continue;
    if (dejaConnu(carte, TOUS_LIEUX_ET_FESTIVALS) || dejaConnu(carte, lieux.filter((x) => x.villeSlug === l.villeSlug))) continue;
    lieux.push({ ...l, nom: net(l.nom), adresse: l.adresse ? net(l.adresse) : null });
    ids.add(l.id);
  }
  lieux.sort((a, b) => a.villeSlug.localeCompare(b.villeSlug) || a.nom.localeCompare(b.nom));

  const fichier: Fichier = { fait: new Date().toISOString(), sources, lieux };
  console.log(`Total : ${lieux.length} salles decouvertes (${neufs.length} vues aujourd'hui).`);
  if (LIRE) return;
  /* Toutes les sources en panne : on garde le fichier d'avant. */
  if (neufs.length === 0 && avant) {
    console.log('Aucune source n a repondu : fichier inchange.');
    return;
  }
  writeFileSync(SORTIE, `${JSON.stringify(fichier, null, 1)}\n`);
}

await principal();
