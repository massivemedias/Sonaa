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
import { lireDatesFestival } from './lib/dates-festival.ts';
import { editionValable, poserProchaineEdition } from './lib/prochaine-edition.ts';

//ms comment : Path of lieux-et-festivals.ts
const FICHIER_LIEUX = fileURLToPath(new URL('../src/data/lieux-et-festivals.ts', import.meta.url));
//ms comment : Scan every candidate when --tous is passed
const TOUS = process.argv.includes('--tous');
//ms comment : Number of festivals checked per nightly run
const COMBIEN = Math.max(
  1,
  Math.min(100, Number(process.argv.find((a) => a.startsWith('--combien='))?.slice(10) ?? '80') || 80)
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
  const lot: typeof candidats = [];
  if (TOUS) {
    lot.push(...candidats);
  } else {
    const debut = (jourDeLAnnee * COMBIEN) % candidats.length;
    for (let i = 0; i < Math.min(COMBIEN, candidats.length); i += 1) {
      lot.push(candidats[(debut + i) % candidats.length]!);
    }
  }
  console.log(`Dates festivals (JSON-LD + texte officiel) : ${lot.length}/${candidats.length} festivals sans date a venir verifies.`);

  const editions: { id: string; nom: string; debut: string; fin: string; source: string }[] = [];
  const CONCURRENCE = 12;
  for (let i = 0; i < lot.length; i += CONCURRENCE) {
    const tranche = lot.slice(i, i + CONCURRENCE);
    const trouvees = await Promise.all(
      tranche.map(async (f) => {
        try {
          const r = await fetch(f.site, {
            redirect: 'follow',
            signal: AbortSignal.timeout(8_000),
            headers: { 'User-Agent': 'SonaaAtlas/1.0 (https://sonaa.ca; massivemedias@gmail.com)' },
          });
          if (!r.ok) return null;
          const dates = lireDatesFestival(await r.text(), AUJOURDHUI);
          if (!dates) return null;
          const edition = { id: f.id, nom: f.nom, debut: dates.debut, fin: dates.fin, source: f.site };
          return editionValable(edition, AUJOURDHUI) ? edition : null;
        } catch {
          return null;
        }
      })
    );
    for (const e of trouvees) if (e) editions.push(e);
  }

  let texte = readFileSync(FICHIER_LIEUX, 'utf8');
  let maj = 0;
  for (const e of editions) {
    const res = poserProchaineEdition(texte, { id: e.id, debut: e.debut, fin: e.fin, source: e.source });
    if (res.pose && res.texte !== texte) {
      texte = res.texte;
      maj += 1;
      console.log(`  + ${e.nom} : ${e.debut} -> ${e.fin}`);
    }
  }

  if (maj > 0) {
    writeFileSync(FICHIER_LIEUX, texte, 'utf8');
    console.log(`\n${maj} festival(s) mis a jour dans src/data/lieux-et-festivals.ts.`);
  } else {
    console.log('\nAucune nouvelle date officielle detectee dans ce lot.');
  }
}

main().catch((e: unknown) => {
  console.error((e as Error).message);
  process.exit(1);
});
