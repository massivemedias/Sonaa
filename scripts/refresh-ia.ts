/* LE VOLET RECHERCHE DU BOUTON REFRESH (28 novembre 2026).
 *
 * Mika : « un bouton REFRESH qui permet d'aller chercher toutes les nouvelles
 * choses, que ce soit dans atlas, dans label, dans style ». Les labels ont
 * leurs moissons gratuites (Discogs, Bandcamp). Les festivals, les lieux et
 * les styles n'ont aucune source unique : on demande a Claude, avec la
 * recherche web, et on ne garde que ce qui porte une source.
 *
 * CE QUI EST ECRIT DIRECTEMENT : la prochaine edition (debut, fin, source)
 * d'un lot de festivals connus, ligne par ligne (scripts/lib/prochaine-
 * edition.ts). Rien d'autre n'est touche dans les donnees.
 *
 * CE QUI EST SEULEMENT PROPOSE, dans docs/refresh/AAAA-MM-JJ.md et .json : les
 * festivals absents de l'atlas, les styles absents, les clubs et espaces de
 * Montreal absents. Un style demande des cours, des motifs et cinq morceaux
 * verifies, un festival une capacite et une description bilingue : ce n'est
 * pas a une recherche automatique de les inventer. Mika coche dans l'onglet
 * Nouveautes de l'admin ; ce qu'il garde est la liste de travail de la
 * session suivante.
 *
 * Usage : npm run refresh:ia -- [--parties=festivals,styles,lieux] [--combien=30]
 * Attend ANTHROPIC_API_KEY. Sans elle, le script le dit et sort sans erreur,
 * pour que le reste du refresh passe quand meme. */

import Anthropic from '@anthropic-ai/sdk';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { TOUS_LIEUX_ET_FESTIVALS } from '../src/data/lieux-et-festivals.ts';
import { editionValable, poserProchaineEdition, type ProchaineEdition } from './lib/prochaine-edition.ts';

const RACINE = fileURLToPath(new URL('..', import.meta.url));
const FICHIER_LIEUX = `${RACINE}src/data/lieux-et-festivals.ts`;
const MODELE = 'claude-opus-5-5';

const arg = (nom: string): string | null => process.argv.find((a) => a.startsWith(`--${nom}=`))?.slice(nom.length + 3) ?? null;
const PARTIES = new Set((arg('parties') ?? 'festivals,styles,lieux').split(',').map((p) => p.trim()).filter(Boolean));
const COMBIEN = Math.max(1, Math.min(80, Number(arg('combien') ?? '30') || 30));
const AUJOURDHUI = new Date().toISOString().slice(0, 10);

/* LA REPONSE ATTENDUE : un bloc JSON, valide ici. Ce que zod refuse est
   ecarte, pas corrige. */
const Editions = z.object({
  editions: z.array(z.object({ id: z.string(), debut: z.string(), fin: z.string(), source: z.string() })),
});
const Propositions = z.object({
  propositions: z.array(
    z.object({ nom: z.string(), ville: z.string().optional(), pays: z.string().optional(), pourquoi: z.string(), source: z.string() }),
  ),
});

const client = new Anthropic();

/* CE QUE LA PASSE A COUTE (2 decembre 2026). Mika : « specifie le nombre de
   token que ca va me prendre ». L'estimation affichee avant le bouton
   Accepter vit dans src/lib/refresh.ts ; le compte reel est ecrit ici, dans
   le rapport, pour la corriger. Tarifs Claude Opus 5.5 : 4 $US le million
   de jetons lus, 20 $US le million ecrits, 0,01 $US par recherche web. */
const conso = { entree: 0, sortie: 0, recherches: 0 };
const dollars = (): number => (conso.entree * 4 + conso.sortie * 20) / 1e6 + conso.recherches * 0.01;

/** Une question, la recherche web, et le dernier bloc JSON de la reponse. */
async function demander(consigne: string): Promise<unknown> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: consigne }];
  /* pause_turn : la recherche a pris trop de tours, on la laisse reprendre
     ou elle en etait, cinq fois au plus. */
  for (let tour = 0; tour < 5; tour += 1) {
    const reponse = await client.beta.messages
      .stream({
        model: MODELE,
        max_tokens: 32000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'high' },
        system:
          'Tu fais de la veille pour sonaa.ca, un atlas de la musique electronique. Tu ne rapportes que ce que tu as lu sur une page web, avec son adresse exacte. Si tu ne trouves pas, tu ne mets rien. Ta reponse finale est un seul bloc ```json, sans texte apres.',
        tools: [
          { type: 'web_search_20260209', name: 'web_search', max_uses: 25 },
          { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 25 },
        ],
        messages,
      })
      .finalMessage();
    const u = reponse.usage;
    conso.entree += (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    conso.sortie += u.output_tokens ?? 0;
    conso.recherches += u.server_tool_use?.web_search_requests ?? 0;
    if (reponse.stop_reason === 'refusal') throw new Error('demande refusee par le modele');
    if (reponse.stop_reason === 'pause_turn') {
      messages.push({ role: 'assistant', content: reponse.content });
      continue;
    }
    const texte = reponse.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n');
    const blocs = [...texte.matchAll(/```json\s*([\s\S]*?)```/g)];
    const brut = blocs.at(-1)?.[1] ?? texte;
    return JSON.parse(brut);
  }
  throw new Error('recherche interrompue apres cinq reprises');
}

/** Une source qui ne repond plus ne vaut rien. Un site qui refuse les robots
    (403) n'est pas une preuve contraire : on le garde. */
async function sourceVivante(adresse: string): Promise<boolean> {
  try {
    const r = await fetch(adresse, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (sonaa.ca refresh)' } });
    return r.status < 400 || r.status === 403;
  } catch {
    return false;
  }
}

/* LES PROPOSITIONS, LUES ET COCHEES DANS L'ONGLET NOUVEAUTES DE L'ADMIN
   (src/atlas/NouveautesAdmin.tsx). garde vaut null tant que Mika n'a pas
   tranche ; le Worker ne reecrit que ce champ. */
type Categorie = 'festival' | 'lieu' | 'style';
interface Proposition {
  readonly id: string;
  readonly categorie: Categorie;
  readonly nom: string;
  readonly ville: string | null;
  readonly pays: string | null;
  readonly pourquoi: string;
  readonly source: string;
  readonly garde: boolean | null;
}
const propositions: Proposition[] = [];
const ident = (categorie: Categorie, nom: string): string =>
  `${categorie}-${nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

const rapport: string[] = [`# Refresh du ${AUJOURDHUI}`, '', 'Produit par `scripts/refresh-ia.ts`. Les dates de festivals sont posées dans les données ; le reste est à cocher avant tout ajout.', ''];

async function festivals(): Promise<void> {
  const festivals = TOUS_LIEUX_ET_FESTIVALS.filter((l) => l.type === 'festival' && !l.inactif);
  /* LE LOT : ceux qui n'ont pas de prochaine edition, ou une edition finie,
     les plus gros d'abord. Trente par passe tient dans une seule recherche. */
  const lot = festivals
    .filter((f) => !f.prochaineEdition || f.prochaineEdition.fin < AUJOURDHUI)
    .sort((a, b) => b.capacite - a.capacite)
    .slice(0, COMBIEN);
  rapport.push('## Prochaines éditions des festivals', '');
  if (lot.length === 0) {
    rapport.push('Tous les festivals actifs ont déjà une prochaine édition à venir.', '');
    return;
  }
  const liste = lot.map((f) => `- ${f.id} : ${f.nom}, ${f.ville.fr} (${f.paysCode}), site ${f.site}`).join('\n');
  const brut = await demander(
    `Aujourd'hui : ${AUJOURDHUI}. Pour chacun de ces festivals, trouve les dates de la PROCHAINE edition annoncee officiellement (pas une edition passee, pas une estimation). Source preferee : le site du festival, puis la billetterie, puis la presse.\n\n${liste}\n\nReponds par {"editions": [{"id": "...", "debut": "AAAA-MM-JJ", "fin": "AAAA-MM-JJ", "source": "https://..."}]}. Un festival sans date annoncee n'apparait pas.`,
  );
  const lu = Editions.safeParse(brut);
  if (!lu.success) {
    rapport.push('Réponse illisible, aucune date posée.', '');
    return;
  }
  const ids = new Set(lot.map((f) => f.id));
  let texte = readFileSync(FICHIER_LIEUX, 'utf-8');
  const poses: ProchaineEdition[] = [];
  const ecartes: string[] = [];
  for (const e of lu.data.editions) {
    if (!ids.has(e.id) || !editionValable(e, AUJOURDHUI)) {
      ecartes.push(`${e.id} (dates ou source refusées)`);
      continue;
    }
    if (!(await sourceVivante(e.source))) {
      ecartes.push(`${e.id} (source injoignable : ${e.source})`);
      continue;
    }
    const r = poserProchaineEdition(texte, e);
    if (r.pose) {
      texte = r.texte;
      poses.push(e);
    }
  }
  writeFileSync(FICHIER_LIEUX, texte);
  const nom = new Map(lot.map((f) => [f.id, f.nom]));
  rapport.push(`${lot.length} festivals cherchés, ${poses.length} dates posées.`, '');
  for (const e of poses) rapport.push(`- **${nom.get(e.id)}** : du ${e.debut} au ${e.fin}, [source](${e.source})`);
  if (ecartes.length) rapport.push('', 'Écartés :', ...ecartes.map((x) => `- ${x}`));
  rapport.push('');
}

async function proposer(categorie: Categorie, titre: string, consigne: string): Promise<void> {
  rapport.push(`## ${titre}`, '');
  const lu = Propositions.safeParse(await demander(consigne));
  if (!lu.success || lu.data.propositions.length === 0) {
    rapport.push('Rien de neuf trouvé.', '');
    return;
  }
  for (const p of lu.data.propositions) {
    if (!/^https:\/\//.test(p.source)) continue;
    const ou = [p.ville, p.pays].filter(Boolean).join(', ');
    rapport.push(`- [ ] **${p.nom}**${ou ? ` (${ou})` : ''} : ${p.pourquoi} [source](${p.source})`);
    const id = ident(categorie, p.nom);
    if (!propositions.some((x) => x.id === id)) {
      propositions.push({ id, categorie, nom: p.nom, ville: p.ville ?? null, pays: p.pays ?? null, pourquoi: p.pourquoi, source: p.source, garde: null });
    }
  }
  rapport.push('');
}

async function principal(): Promise<void> {
  if (!process.env['ANTHROPIC_API_KEY']) {
    console.log('ANTHROPIC_API_KEY absente : volet recherche saute (festivals, styles, lieux).');
    return;
  }
  const noms = (type: 'club' | 'festival'): string =>
    TOUS_LIEUX_ET_FESTIVALS.filter((l) => l.type === type).map((l) => l.nom).join(' ; ');

  const etapes: [string, () => Promise<void>][] = [];
  if (PARTIES.has('festivals')) {
    etapes.push(['festivals', festivals]);
    etapes.push([
      'nouveaux festivals',
      () =>
        proposer(
          'festival',
          'Festivals électroniques absents de l\'atlas',
          `Aujourd'hui : ${AUJOURDHUI}. Voici les festivals deja dans l'atlas : ${noms('festival')}.\n\nTrouve jusqu'a 15 festivals de musique electronique ACTIFS (une edition annoncee ou tenue depuis un an) qui n'y sont pas, de preference nouveaux ou en forte croissance. Reponds par {"propositions": [{"nom": "...", "ville": "...", "pays": "...", "pourquoi": "une phrase en francais", "source": "https://..."}]}.`,
        ),
    ]);
  }
  if (PARTIES.has('lieux')) {
    etapes.push([
      'lieux',
      () =>
        proposer(
          'lieu',
          'Clubs et espaces de Montréal absents de l\'atlas',
          `Aujourd'hui : ${AUJOURDHUI}. Voici les clubs deja dans l'atlas : ${noms('club')}.\n\nTrouve jusqu'a 10 clubs, bars ou espaces (lofts, entrepots, galeries loues pour des soirees) de Montreal ou de Quebec qui accueillent des soirees electroniques en ce moment et qui n'y sont pas, ou qui ont ouvert recemment. Signale aussi un lieu de la liste qui a ferme. Reponds par {"propositions": [{"nom": "...", "ville": "...", "pays": "Canada", "pourquoi": "une phrase en francais (ouverture, fermeture, type de lieu)", "source": "https://..."}]}.`,
        ),
    ]);
  }
  if (PARTIES.has('styles')) {
    const corpus = JSON.parse(readFileSync(`${RACINE}src/data/corpus.json`, 'utf-8')) as { genres: { label: string }[] };
    etapes.push([
      'styles',
      () =>
        proposer(
          'style',
          'Styles absents de l\'atlas',
          `Aujourd'hui : ${AUJOURDHUI}. L'atlas compte ces styles de musique electronique : ${corpus.genres.map((g) => g.label).join(' ; ')}.\n\nTrouve jusqu'a 8 styles ou micro-genres electroniques reels, nommes par la presse ou les plateformes (Beatport, Bandcamp, Resident Advisor, Discogs), qui n'y sont pas. Pas de synonyme d'un style deja present. Reponds par {"propositions": [{"nom": "...", "pourquoi": "une phrase en francais : d'ou il vient, son tempo, un artiste cle", "source": "https://..."}]}.`,
        ),
    ]);
  }

  /* CHAQUE ETAPE DANS SON PROPRE ESSAI : une recherche qui echoue n'efface
     pas les autres. */
  for (const [nom, etape] of etapes) {
    try {
      console.log(`Recherche : ${nom}`);
      await etape();
    } catch (e) {
      rapport.push(`## ${nom}`, '', `Échec : ${e instanceof Error ? e.message : String(e)}`, '');
    }
  }
  const bilan = `Consommation : ${(conso.entree + conso.sortie).toLocaleString('fr-CA')} jetons (${conso.entree.toLocaleString('fr-CA')} lus, ${conso.sortie.toLocaleString('fr-CA')} écrits), ${conso.recherches} recherches web, environ ${dollars().toFixed(2)} $US.`;
  rapport.splice(2, 0, bilan, '');
  console.log(bilan);
  if (process.env['GITHUB_STEP_SUMMARY']) appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `### ${bilan}\n`);
  mkdirSync(`${RACINE}docs/refresh`, { recursive: true });
  writeFileSync(`${RACINE}docs/refresh/${AUJOURDHUI}.md`, `${rapport.join('\n')}\n`);
  writeFileSync(`${RACINE}docs/refresh/${AUJOURDHUI}.json`, `${JSON.stringify({ date: AUJOURDHUI, consommation: { ...conso, dollars: Number(dollars().toFixed(2)) }, propositions }, null, 2)}\n`);
  console.log(`Rapport : docs/refresh/${AUJOURDHUI}.md (${propositions.length} propositions)`);
}

await principal();
