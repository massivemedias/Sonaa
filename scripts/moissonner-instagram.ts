/* LES COMPTES INSTAGRAM DES LIEUX DES 20 VILLES (5 decembre 2026).
 *
 * Mika : « faire un compte insta sonaa pour justement add tous les clubs
 * festivals salles des villes que nous utilisons dans sonaa ». Ce script lit
 * le site officiel de chaque club, salle et festival des 20 villes, y trouve
 * son compte Instagram (scripts/lib/instagram-moisson.ts) et ecrit :
 *
 *   - src/data/instagram-lieux.json : id du lieu -> identifiant, lu par les
 *     fiches de l'atlas (lien Instagram a cote du site officiel) ;
 *   - docs/instagram-a-suivre.md : la liste a suivre avec @sonaa.ca, ville
 *     par ville, Montreal d'abord.
 *
 * Les sites de lieux sont injoignables depuis le cloud : le script tourne sur
 * le Mac ou dans une tache GitHub. Un lieu deja connu n'est pas relu.
 *
 * Usage : npm run moissonner:instagram -- [--refaire] [--sans-moisson] */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LIEUX_ET_FESTIVALS, VILLES_CLUBS, type LieuOuFestival } from '../src/data/lieux-et-festivals.ts';
import { identifiantDepuisAdresse, identifiantDuLieu } from '../src/lib/instagram-lieux.ts';
import { choisirIdentifiant } from './lib/instagram-moisson.ts';

//ms comment : Instagram account of each venue
const JSON_LIEUX = fileURLToPath(new URL('../src/data/instagram-lieux.json', import.meta.url));
//ms comment : List to follow, written for Mika
const LISTE = fileURLToPath(new URL('../docs/instagram-a-suivre.md', import.meta.url));

//ms comment : Options typed after the command
const args = process.argv.slice(2);
//ms comment : With --refaire, reads every venue again
const REFAIRE = args.includes('--refaire');
//ms comment : With --sans-moisson, only writes the list
const SANS_MOISSON = args.includes('--sans-moisson');

//ms comment : Name of the browser we present
const NAVIGATEUR =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

/* Ces sites bloquent les robots ou ne parlent pas du lieu lui-meme. */
//ms comment : Sites that block robots or do not talk about the venue
const SANS_INTERET = /(^|\.)(ra\.co|residentadvisor\.net|facebook\.com|google\.[a-z.]+|wikipedia\.org)$/;

//ms comment : Venues and festivals with a city
const lieux = LIEUX_ET_FESTIVALS.filter((l) => l.villeSlug);
//ms comment : Accounts already known
const comptes: Record<string, string> = JSON.parse(readFileSync(JSON_LIEUX, 'utf8')) as Record<string, string>;

//ms comment : Reads the page of a venue, null when it fails
async function lirePage(adresse: string): Promise<string | null> {
  try {
    const hote = new URL(adresse).hostname;
    if (SANS_INTERET.test(hote)) return null;
    const r = await fetch(adresse, {
      headers: { 'User-Agent': NAVIGATEUR, Accept: 'text/html', 'Accept-Language': 'fr,en;q=0.8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) return null;
    return (await r.text()).slice(0, 2_000_000);
  } catch {
    return null;
  }
}

//ms comment : Reads the venues whose account is unknown
async function moissonner(): Promise<void> {
  const aLire = lieux.filter((l) => !identifiantDepuisAdresse(l.site) && (REFAIRE || !comptes[l.id]));
  console.log(`${aLire.length} sites a lire sur ${lieux.length} lieux des 20 villes.`);
  let trouves = 0;
  let suivant = 0;
  //ms comment : One worker, which takes the venues one after the other
  const ouvrier = async (): Promise<void> => {
    while (suivant < aLire.length) {
      const lieu = aLire[suivant++] as LieuOuFestival;
      const html = await lirePage(lieu.site);
      const h = html ? choisirIdentifiant(html, lieu.nom) : null;
      if (h) {
        comptes[lieu.id] = h;
        trouves++;
      }
      console.log(`${h ? 'oui' : ' - '} ${lieu.nom} ${h ? `@${h}` : `(${html ? 'aucun lien' : 'site injoignable'})`}`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, ouvrier));
  console.log(`${trouves} comptes trouves.`);
  const tries = Object.fromEntries(Object.entries(comptes).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(JSON_LIEUX, `${JSON.stringify(tries, null, 2)}\n`);
}

//ms comment : Kind of place: festival, hall or club
const GENRE = (l: LieuOuFestival): string => (l.type === 'festival' ? 'festival' : l.estSalle ? 'salle' : 'club');
//ms comment : Order of the kinds in the list
const ORDRE: Record<string, number> = { club: 0, festival: 1, salle: 2 };

//ms comment : Writes the list to follow
function ecrireListe(): void {
  const lignes: string[] = [];
  let total = 0;
  const parVille: string[] = [];
  for (const ville of VILLES_CLUBS) {
    const ici = lieux
      .filter((l) => l.villeSlug === ville.slug)
      .sort((a, b) => (ORDRE[GENRE(a)] ?? 0) - (ORDRE[GENRE(b)] ?? 0) || a.nom.localeCompare(b.nom, 'fr'));
    if (ici.length === 0) continue;
    const avec = ici.flatMap((l) => {
      const h = identifiantDuLieu({ id: l.id, site: l.site });
      return h ? [{ l, h }] : [];
    });
    const sans = ici.filter((l) => !identifiantDuLieu({ id: l.id, site: l.site }));
    total += avec.length;
    parVille.push(`## ${ville.nom.fr} (${avec.length} sur ${ici.length})`, '');
    for (const { l, h } of avec) parVille.push(`- [ ] [@${h}](https://www.instagram.com/${h}/) ${l.nom}, ${GENRE(l)}`);
    if (sans.length > 0) {
      if (avec.length > 0) parVille.push('');
      parVille.push(`Sans Instagram trouvé : ${sans.map((l) => l.nom).join(', ')}.`);
    }
    parVille.push('');
  }
  lignes.push(
    '# Comptes Instagram à suivre avec @sonaa.ca',
    '',
    `Généré le ${new Date().toISOString().slice(0, 10)} par \`npm run moissonner:instagram\`. ${total} comptes trouvés sur ${lieux.length} clubs, salles et festivals des 20 villes de SONAA.`,
    '',
    'Un compte neuf qui suit des centaines de comptes d\'un coup se fait bloquer par Instagram. Suivre une cinquantaine de comptes par jour, ville par ville, en commençant par Montréal.',
    '',
    ...parVille,
  );
  writeFileSync(LISTE, `${lignes.join('\n').trimEnd()}\n`);
  console.log(`Liste ecrite : docs/instagram-a-suivre.md (${total} comptes).`);
}

if (!SANS_MOISSON) await moissonner();
ecrireListe();
