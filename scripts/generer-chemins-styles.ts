/* LA TABLE DES CHEMINS DE STYLES, ECRITE AU BUILD.
 *
 * DEFAUT MESURE LE 21 SEPTEMBRE 2026, ET C'EN EST UN GROS. `chemins.ts`
 * importait `structures.ts` pour traduire /styles/techno/dub-techno/ en
 * ancre, et `main.tsx` importe `chemins.ts` au demarrage. Consequence : le
 * corpus entier, 1254 Ko minifies, entrait dans le bundle d'entree de CHAQUE
 * page du site, soit 72 pour cent de son poids, pour une fonction qui ne lit
 * que des noms de dossiers.
 *
 * Ce script sort la table une fois pour toutes : 234 lignes, une dizaine de
 * kilo-octets, et le corpus reste ou il doit etre, dans le morceau charge a
 * la demande par la page des styles.
 *
 * IL TOURNE AVANT CHAQUE BUILD, et c'est ce qui empeche la table de deriver :
 * elle ne se maintient pas a la main, elle se regenere. Si un genre change de
 * nom, la table suit sans que personne y pense. */

import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FAMILIES, STRUCTURES } from '../src/atlas/structures.ts';
import { slug } from '../src/lib/chemins.ts';

//ms comment : File written for the site
const SORTIE = fileURLToPath(new URL('../src/data/chemins-styles.json', import.meta.url));
//ms comment : Light summary of families and styles, for the home page and small player
const SORTIE_RESUME = fileURLToPath(new URL('../src/data/resume-styles.json', import.meta.url));

//ms comment : Hand-picked cover for each family, verified in public/covers
const POCHETTES_FAMILLES: Readonly<Record<string, string>> = {
  disco: 'covers/pG8TyIEAqps.jpg',
  house: 'covers/yKHGv6Es610.jpg',
  techno: 'covers/YT4qqZHN8no.jpg',
  minimal: 'covers/wu3dSwwlsGc.jpg',
  trance: 'covers/0csxphA17bY.jpg',
  psy: 'covers/iIsVzSMRw8E.jpg',
  industrial: 'covers/ao-Sahfy7Hg.jpg',
  roots: 'covers/-HBMvmJQzcY.jpg',
  breaks: 'covers/wmin5WkOuPw.jpg',
  bass: 'covers/8k_f2QK77ew.jpg',
  electro: 'covers/qvqDBXrk_N8.jpg',
  hardcore: 'covers/BL5xh-wt3Vc.jpg',
  ambient: 'covers/LKZ3fGR2SDY.jpg',
  downtempo: 'covers/N7m86aMNjlQ.jpg',
};

/** La pochette qui represente une famille : le choix editorial s'il existe
    sur disque, sinon celle de son genre majeur le plus ancien qui en a une,
    ou de son premier genre a defaut. */
//ms comment : Cover that stands for a family
function pochetteDeLaFamille(fi: number): string | null {
  const choisie = POCHETTES_FAMILLES[FAMILIES[fi]?.id ?? ''];
  if (choisie && existsSync(fileURLToPath(new URL(`../public/${choisie}`, import.meta.url)))) {
    return choisie;
  }
  const genres = STRUCTURES[fi]?.genres ?? [];
  const majeurs = genres.filter((g) => g.major);
  for (const g of [...majeurs, ...genres]) {
    const p = g.tracks.find((tr) => tr.cover)?.cover ?? null;
    if (p) return p;
  }
  return null;
}

//ms comment : Address of each style page
const table: Record<string, string> = {};
const familles: {
  id: string;
  label: string;
  hue: number;
  count: number;
  description: string | null;
  pochette: string | null;
}[] = [];
const genres: {
  id: string;
  label: string;
  fi: number;
  gl: number;
  hue: number;
  chemin: string;
}[] = [];

FAMILIES.forEach((f, fi) => {
  const cheminFamille = `/styles/${slug(f.label)}/`;
  table[cheminFamille] = `#/parcourir/${fi}`;
  familles.push({
    id: f.id,
    label: f.label,
    hue: f.hue,
    count: f.count,
    description: f.description,
    pochette: pochetteDeLaFamille(fi),
  });
  (STRUCTURES[fi]?.genres ?? []).forEach((g, gl) => {
    const cheminGenre = `/styles/${slug(f.label)}/${slug(g.label)}/`;
    table[cheminGenre] = `#/parcourir/${fi}/${gl}`;
    genres.push({
      id: g.id,
      label: g.label,
      fi,
      gl,
      hue: f.hue,
      chemin: cheminGenre,
    });
  });
});

writeFileSync(SORTIE, `${JSON.stringify(table, null, 0)}\n`, 'utf8');
writeFileSync(SORTIE_RESUME, `${JSON.stringify({ familles, genres }, null, 0)}\n`, 'utf8');
console.log(`Chemins de styles : ${Object.keys(table).length} adresses ecrites dans src/data/chemins-styles.json.`);
console.log(`Resume des styles : ${familles.length} familles et ${genres.length} genres ecrits dans src/data/resume-styles.json.`);
