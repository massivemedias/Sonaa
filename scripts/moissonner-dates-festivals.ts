/* MOISSON GRATUITE DES DATES DE FESTIVALS (JSON-LD, 0 jeton IA).
 *
 * Tourne chaque nuit dans .github/workflows/moissons.yml sur une tranche
 * tournante de festivals actifs dont la prochaine edition manque ou est
 * passee. Reutilise lireDatesJsonLd (scripts/lib/dates-festival.ts) et
 * poserProchaineEdition (scripts/lib/prochaine-edition.ts).
 *
 * Usage : npm run moissonner:dates-festivals
 *         npx tsx scripts/moissonner-dates-festivals.ts --combien=40 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TOUS_LIEUX_ET_FESTIVALS } from '../src/data/lieux-et-festivals.ts';
import { lireDatesJsonLd } from './lib/dates-festival.ts';
import { editionValable, poserProchaineEdition } from './lib/prochaine-edition.ts';

//ms comment : Path of lieux-et-festivals.ts
const FICHIER_LIEUX = fileURLToPath(new URL('../src/data/lieux-et-festivals.ts', import.meta.url));
//ms comment : Number of festivals checked per nightly run
const COMBIEN = Math.max(
  1,
  Math.min(100, Number(process.argv.find((a) => a.startsWith('--combien='))?.slice(10) ?? '50') || 50)
);
//ms comment : Today in ISO format (YYYY-MM-DD)
const AUJOURDHUI = new Date().toISOString().slice(0, 10);

//ms comment : Day index used to rotate through all festivals automatically
const jourDeLAnnee = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 0)) / 86_400_000);

async function main(): Promise<void> {
  const candidats = TOUS_LIEUX_ET_FESTIVALS.filter(
    (l) =>
      l.type === 'festival' &&
      !l.inactif &&
      l.site &&
      l.site.startsWith('http') &&
      (!l.prochaineEdition || l.prochaineEdition.fin < AUJOURDHUI)
  );
  if (candidats.length === 0) {
    console.log('Tous les festivals actifs ont deja une prochaine edition a venir.');
    return;
  }
  const debut = (jourDeLAnnee * COMBIEN) % candidats.length;
  const lot: typeof candidats = [];
  for (let i = 0; i < Math.min(COMBIEN, candidats.length); i += 1) {
    lot.push(candidats[(debut + i) % candidats.length]!);
  }
  console.log(`Dates festivals (JSON-LD gratuit) : ${lot.length}/${candidats.length} festivals sans date a venir verifies.`);

  let texte = readFileSync(FICHIER_LIEUX, 'utf8');
  let maj = 0;

  for (const f of lot) {
    try {
      const r = await fetch(f.site, {
        redirect: 'follow',
        signal: AbortSignal.timeout(10_000),
        headers: { 'User-Agent': 'SonaaAtlas/1.0 (https://sonaa.ca; massivemedias@gmail.com)' },
      });
      if (!r.ok) continue;
      const dates = lireDatesJsonLd(await r.text(), AUJOURDHUI);
      if (!dates) continue;
      const edition = { id: f.id, debut: dates.debut, fin: dates.fin, source: f.site };
      if (!editionValable(edition, AUJOURDHUI)) continue;
      const res = poserProchaineEdition(texte, edition);
      if (res.pose && res.texte !== texte) {
        texte = res.texte;
        maj += 1;
        console.log(`  + ${f.nom} : ${edition.debut} -> ${edition.fin}`);
      }
    } catch {
      /* un site lent ou ferme ne bloque pas le lot */
    }
  }

  if (maj > 0) {
    writeFileSync(FICHIER_LIEUX, texte, 'utf8');
    console.log(`\n${maj} festival(s) mis a jour dans src/data/lieux-et-festivals.ts.`);
  } else {
    console.log('\nAucune nouvelle date JSON-LD detectee dans ce lot.');
  }
}

main().catch((e: unknown) => {
  console.error((e as Error).message);
  process.exit(1);
});
