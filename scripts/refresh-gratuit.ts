/* LE VOLET DECOUVERTE 100 % GRATUIT DU BOUTON REFRESH (1er janvier 2027).
 *
 * Remplace scripts/refresh-ia.ts (Claude / Anthropic) par des sources
 * publiques gratuites :
 *   - dates des prochains festivals : JSON-LD et texte HTML des sites
 *     officiels (scripts/lib/dates-festival.ts) ;
 *   - nouveaux festivals : Wikidata SPARQL + verification du site officiel ;
 *   - nouveaux lieux de Montreal / Quebec : Wikidata + lieux-decouverts.json ;
 *   - nouveaux styles : Wikidata SPARQL + Wikipedia.
 *
 * Zero jeton IA, zero cle payante. Les dates de festivals verifiees sont
 * posees ligne par ligne dans src/data/lieux-et-festivals.ts ; le reste est
 * ecrit dans docs/refresh/AAAA-MM-JJ.md et .json pour validation dans l'onglet
 * Nouveautes de l'admin.
 *
 * Usage : npm run refresh:gratuit -- [--parties=festivals,lieux,styles] [--combien=80] [--tous] [--lire] */

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESPACES_A_LOUER } from '../src/data/espaces-a-louer.ts';
import { TOUS_LIEUX_ET_FESTIVALS } from '../src/data/lieux-et-festivals.ts';
import { lireDatesFestival } from './lib/dates-festival.ts';
import { editionValable, poserProchaineEdition, type ProchaineEdition } from './lib/prochaine-edition.ts';
import {
  executerSparql,
  extraireLienDatesFestival,
  extrairePropositionsFestivals,
  extrairePropositionsLieux,
  extrairePropositionsStyles,
  nettoyerTexte,
  requeteClubsQuebecWikidata,
  requeteFestivalsWikidata,
  requeteStylesWikidata,
  verifierSite,
  type GenreExistant,
  type LieuDecouvertEntree,
  type LigneWikidata,
  type PropositionGratuite,
} from './lib/refresh-gratuit.ts';

//ms comment : Root folder of the project
const RACINE = fileURLToPath(new URL('..', import.meta.url));
//ms comment : File holding curated venues and festivals
const FICHIER_LIEUX = `${RACINE}src/data/lieux-et-festivals.ts`;
//ms comment : Cache of festivals already checked without finding a date
const FICHIER_DEJA = `${RACINE}scripts/donnees/refresh-deja-cherche.json`;
//ms comment : File of public map discovered venues
const FICHIER_DECOUVERTS = `${RACINE}public/lieux-decouverts.json`;
//ms comment : Reads a CLI flag formatted as --name=value
const arg = (nom: string): string | null => process.argv.find((a) => a.startsWith(`--${nom}=`))?.slice(nom.length + 3) ?? null;
//ms comment : Requested refresh parts
const PARTIES = new Set(
  (arg('parties') ?? 'festivals,lieux,styles')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
);
//ms comment : Maximum number of festivals checked for upcoming dates
const COMBIEN = Math.max(1, Math.min(800, Number(arg('combien') ?? '80') || 80));
//ms comment : Whether to ignore the 14-day cache and scan all candidates
const TOUS = process.argv.includes('--tous');
//ms comment : Dry-run mode that logs results without writing files
const LIRE = process.argv.includes('--lire');
//ms comment : Today's ISO date (YYYY-MM-DD)
const AUJOURDHUI = new Date().toISOString().slice(0, 10);
//ms comment : ISO date corresponding to N days ago
const ilYa = (jours: number): string => new Date(Date.now() - jours * 86_400_000).toISOString().slice(0, 10);

//ms comment : Festivals already checked recently without finding an upcoming date
const deja: Record<string, string> = existsSync(FICHIER_DEJA)
  ? (JSON.parse(readFileSync(FICHIER_DEJA, 'utf-8')) as Record<string, string>)
  : {};
//ms comment : All free proposals collected during this run
const propositions: PropositionGratuite[] = [];
//ms comment : Markdown lines of the refresh report
const rapport: string[] = [
  `# Refresh gratuit du ${AUJOURDHUI}`,
  '',
  '100 % gratuit (0 jeton IA, 0 $). Produit par `scripts/refresh-gratuit.ts` depuis les sites officiels, Wikidata, Wikipedia et les cartes publiques.',
  '',
];
//ms comment : Source counters included in the JSON report
const sources = {
  festivalsVerifies: 0,
  datesPosees: 0,
  nouveauxFestivals: 0,
  nouveauxLieux: 0,
  nouveauxStyles: 0,
};

//ms comment : Adds a proposal if its id is not already listed
function ajouterProposition(p: PropositionGratuite): void {
  if (!/^https:\/\//i.test(p.source)) return;
  if (propositions.some((x) => x.id === p.id)) return;
  propositions.push({
    ...p,
    nom: nettoyerTexte(p.nom),
    ville: p.ville ? nettoyerTexte(p.ville) : null,
    pays: p.pays ? nettoyerTexte(p.pays) : null,
    pourquoi: nettoyerTexte(p.pourquoi),
  });
}

//ms comment : Runs async tasks in bounded concurrent batches
async function parLots<T, R>(items: readonly T[], taille: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const sorties: R[] = [];
  for (let i = 0; i < items.length; i += taille) {
    const tranche = items.slice(i, i + taille);
    sorties.push(...(await Promise.all(tranche.map(fn))));
  }
  return sorties;
}

//ms comment : Checks official festival sites for next edition dates at zero AI cost
async function majDatesFestivals(): Promise<void> {
  const actifs = TOUS_LIEUX_ET_FESTIVALS.filter(
    (l) =>
      l.type === 'festival' &&
      !l.inactif &&
      Boolean(l.site?.startsWith('http')) &&
      (!l.prochaineEdition || l.prochaineEdition.fin < AUJOURDHUI)
  );
  const limiteCache = ilYa(14);
  const eligibles = TOUS ? actifs : actifs.filter((f) => !deja[f.id] || deja[f.id]! < limiteCache);
  const lot = eligibles.sort((a, b) => b.capacite - a.capacite).slice(0, COMBIEN);
  sources.festivalsVerifies = lot.length;

  rapport.push('## Prochaines editions des festivals', '');
  if (lot.length === 0) {
    rapport.push('Aucun festival a verifier dans ce lot (tous deja dates ou verifies depuis moins de 14 jours).', '');
    return;
  }

  const verifs = await parLots(lot, 10, async (f) => {
    const res = await verifierSite(f.site, 10_000);
    let lu = res.html ? lireDatesFestival(res.html, AUJOURDHUI) : null;
    let source = res.urlFinale.startsWith('https://') ? res.urlFinale : f.site;
    if (!lu && res.html) {
      const sousPage = extraireLienDatesFestival(res.html, res.urlFinale);
      if (sousPage) {
        const sub = await verifierSite(sousPage, 8_000);
        const luSub = sub.html ? lireDatesFestival(sub.html, AUJOURDHUI) : null;
        if (luSub) {
          lu = luSub;
          source = sub.urlFinale.startsWith('https://') ? sub.urlFinale : sousPage;
        }
      }
    }
    const edition: ProchaineEdition | null = lu && source.startsWith('https://') ? { id: f.id, ...lu, source } : null;
    return { f, edition: edition && editionValable(edition, AUJOURDHUI) ? edition : null };
  });

  let texte = readFileSync(FICHIER_LIEUX, 'utf-8');
  const poses: { nom: string; edition: ProchaineEdition }[] = [];
  for (const { f, edition } of verifs) {
    if (!edition) {
      deja[f.id] = AUJOURDHUI;
      continue;
    }
    const r = poserProchaineEdition(texte, edition);
    if (r.pose && r.texte !== texte) {
      texte = r.texte;
      poses.push({ nom: f.nom, edition });
      delete deja[f.id];
    } else if (!r.pose) {
      deja[f.id] = AUJOURDHUI;
    }
  }

  sources.datesPosees = poses.length;
  if (poses.length > 0 && !LIRE) {
    writeFileSync(FICHIER_LIEUX, texte, 'utf-8');
  }
  rapport.push(`${lot.length} festival(s) verifie(s) gratuitement, ${poses.length} prochaine(s) edition(s) trouvee(s).`, '');
  for (const p of poses) {
    rapport.push(`- **${nettoyerTexte(p.nom)}** : du ${p.edition.debut} au ${p.edition.fin}, [source](${p.edition.source})`);
  }
  rapport.push('');
}

//ms comment : Finds missing electronic music festivals from Wikidata and checks their websites
async function proposerFestivals(): Promise<void> {
  rapport.push('## Festivals electroniques absents de l\'atlas (Wikidata)', '');
  const rows = await executerSparql(requeteFestivalsWikidata());
  const candidats = extrairePropositionsFestivals(rows, TOUS_LIEUX_ET_FESTIVALS, 35);
  const verifies = await parLots(candidats, 6, async (p) => {
    const site = await verifierSite(p.source, 8_000);
    if (!site.ok) return null;
    const dates = site.html ? lireDatesFestival(site.html, AUJOURDHUI) : null;
    const pourquoi = dates
      ? `${p.pourquoi} Prochaine date lue : du ${dates.debut} au ${dates.fin}.`
      : p.pourquoi;
    return { ...p, source: site.urlFinale, pourquoi };
  });

  const retenus = verifies.filter((x): x is PropositionGratuite => x !== null).slice(0, 15);
  sources.nouveauxFestivals = retenus.length;
  if (retenus.length === 0) {
    rapport.push('Aucun nouveau festival verifie dans ce lot.', '');
    return;
  }
  for (const p of retenus) {
    ajouterProposition(p);
    const ou = [p.ville, p.pays].filter(Boolean).join(', ');
    rapport.push(`- [ ] **${p.nom}**${ou ? ` (${ou})` : ''} : ${p.pourquoi} [source](${p.source})`);
  }
  rapport.push('');
}

//ms comment : Finds missing Montreal and Quebec venues from Wikidata and public maps
async function proposerLieux(): Promise<void> {
  rapport.push('## Clubs et espaces absents de l\'atlas (Wikidata + cartes publiques)', '');
  let decouverts: LieuDecouvertEntree[] = [];
  if (existsSync(FICHIER_DECOUVERTS)) {
    const brut = JSON.parse(readFileSync(FICHIER_DECOUVERTS, 'utf-8')) as { lieux?: LieuDecouvertEntree[] };
    decouverts = brut.lieux ?? [];
  }
  let wdRows: LigneWikidata[] = [];
  try {
    wdRows = await executerSparql(requeteClubsQuebecWikidata());
  } catch (e) {
    rapport.push(`Wikidata lieux indisponible : ${nettoyerTexte(e instanceof Error ? e.message : String(e))}.`, '');
  }

  const candidats = extrairePropositionsLieux(decouverts, wdRows, TOUS_LIEUX_ET_FESTIVALS, ESPACES_A_LOUER, 18);
  const retenus: PropositionGratuite[] = [];
  const verifies = await parLots(candidats, 6, async (p) => {
    if (p.source.includes('maps.google.com') || p.source.includes('openstreetmap.org')) return p;
    const site = await verifierSite(p.source, 8_000);
    return site.ok ? { ...p, source: site.urlFinale } : null;
  });
  for (const p of verifies) {
    if (!p) continue;
    retenus.push(p);
    if (retenus.length >= 10) break;
  }

  sources.nouveauxLieux = retenus.length;
  if (retenus.length === 0) {
    rapport.push('Aucun nouveau lieu retenu dans ce lot.', '');
    return;
  }
  for (const p of retenus) {
    ajouterProposition(p);
    const ou = [p.ville, p.pays].filter(Boolean).join(', ');
    rapport.push(`- [ ] **${p.nom}**${ou ? ` (${ou})` : ''} : ${p.pourquoi} [source](${p.source})`);
  }
  rapport.push('');
}

//ms comment : Finds missing electronic music subgenres from Wikidata and Wikipedia
async function proposerStyles(): Promise<void> {
  rapport.push('## Styles absents de l\'atlas (Wikidata + Wikipedia)', '');
  const corpus = JSON.parse(readFileSync(`${RACINE}src/data/corpus.json`, 'utf-8')) as { genres: GenreExistant[] };
  const rows = await executerSparql(requeteStylesWikidata());
  const retenus = extrairePropositionsStyles(rows, corpus.genres, 10);
  sources.nouveauxStyles = retenus.length;
  if (retenus.length === 0) {
    rapport.push('Aucun nouveau style detecte.', '');
    return;
  }
  for (const p of retenus) {
    ajouterProposition(p);
    rapport.push(`- [ ] **${p.nom}** : ${p.pourquoi} [source](${p.source})`);
  }
  rapport.push('');
}

//ms comment : Runs all requested free discovery steps and writes the report
async function principal(): Promise<void> {
  const etapes: [string, () => Promise<void>][] = [];
  if (PARTIES.has('festivals')) {
    etapes.push(['dates des festivals', majDatesFestivals]);
    etapes.push(['nouveaux festivals', proposerFestivals]);
  }
  if (PARTIES.has('lieux')) {
    etapes.push(['nouveaux lieux', proposerLieux]);
  }
  if (PARTIES.has('styles')) {
    etapes.push(['nouveaux styles', proposerStyles]);
  }

  for (const [nom, etape] of etapes) {
    try {
      console.log(`Recherche gratuite : ${nom}`);
      await etape();
    } catch (e) {
      const msg = nettoyerTexte(e instanceof Error ? e.message : String(e));
      console.log(`Echec (${nom}) : ${msg}`);
      rapport.push(`## ${nom}`, '', `Echec : ${msg}`, '');
    }
  }

  const bilan = `Gratuit (0 jeton IA, 0 $) : ${sources.festivalsVerifies} festivals verifies (${sources.datesPosees} dates posees), ${sources.nouveauxFestivals} nouveaux festivals, ${sources.nouveauxLieux} lieux, ${sources.nouveauxStyles} styles.`;
  rapport.splice(2, 0, bilan, '');
  console.log(bilan);

  if (LIRE) {
    console.log(`Mode --lire : aucun fichier ecrit (${propositions.length} proposition(s)).`);
    for (const p of propositions) console.log(`  [${p.categorie}] ${p.nom} -> ${p.source}`);
    return;
  }

  mkdirSync(`${RACINE}scripts/donnees`, { recursive: true });
  writeFileSync(FICHIER_DEJA, `${JSON.stringify(deja, null, 2)}\n`, 'utf-8');
  if (process.env['GITHUB_STEP_SUMMARY']) {
    appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `### ${bilan}\n`);
  }
  mkdirSync(`${RACINE}docs/refresh`, { recursive: true });
  writeFileSync(`${RACINE}docs/refresh/${AUJOURDHUI}.md`, `${rapport.join('\n')}\n`, 'utf-8');
  writeFileSync(
    `${RACINE}docs/refresh/${AUJOURDHUI}.json`,
    `${JSON.stringify({ date: AUJOURDHUI, gratuit: true, sources, propositions }, null, 2)}\n`,
    'utf-8'
  );
  console.log(`Rapport : docs/refresh/${AUJOURDHUI}.md (${propositions.length} propositions)`);
}

await principal();
