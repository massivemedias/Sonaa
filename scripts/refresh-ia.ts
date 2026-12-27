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
 * LE COUT (9 decembre 2026). Mika : « ca va me couter vraiment trop cher ».
 * Une passe coutait ~750 000 jetons Opus, ~4,30 $. Maintenant :
 *   - les dates de festival se lisent d'abord SANS CLAUDE, dans le JSON-LD du
 *     site officiel (scripts/lib/dates-festival.ts) ;
 *   - un festival cherche sans resultat n'est pas recherche avant 21 jours
 *     (scripts/donnees/refresh-deja-cherche.json, garde par le cache d'Actions) ;
 *   - le reste part a Claude Haiku 5.5 (40 fois moins cher qu'Opus), effort
 *     bas, recherches web plafonnees ;
 *   - un plafond (--budget, 0,50 $ par defaut) arrete les etapes suivantes ;
 *   - --ia=non (la passe automatique) ne depense aucun jeton.
 *
 * Usage : npm run refresh:ia -- [--parties=festivals,styles,lieux] [--combien=30] [--ia=non] [--budget=0.5]
 * Attend ANTHROPIC_API_KEY pour le volet Claude. Sans elle, seule la lecture
 * gratuite des sites tourne. */

import Anthropic from '@anthropic-ai/sdk';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { TOUS_LIEUX_ET_FESTIVALS } from '../src/data/lieux-et-festivals.ts';
import { lireDatesJsonLd } from './lib/dates-festival.ts';
import { editionValable, poserProchaineEdition, type ProchaineEdition } from './lib/prochaine-edition.ts';

//ms comment : Root folder of the project
const RACINE = fileURLToPath(new URL('..', import.meta.url));
//ms comment : File of the venues and festivals
const FICHIER_LIEUX = `${RACINE}src/data/lieux-et-festivals.ts`;
/* Haiku 5.5 : 0,10 $ le million lus, 0,50 $ le million ecrits. */
//ms comment : Claude model used for the searches
const MODELE = 'claude-haiku-5-5';
//ms comment : File of the festivals already searched
const FICHIER_DEJA = `${RACINE}scripts/donnees/refresh-deja-cherche.json`;

//ms comment : Value of an option of the command line
const arg = (nom: string): string | null => process.argv.find((a) => a.startsWith(`--${nom}=`))?.slice(nom.length + 3) ?? null;
//ms comment : Parts to do: festivals, styles, venues
const PARTIES = new Set((arg('parties') ?? 'festivals,styles,lieux').split(',').map((p) => p.trim()).filter(Boolean));
//ms comment : How many festivals to look at, 80 at most
const COMBIEN = Math.max(1, Math.min(80, Number(arg('combien') ?? '30') || 30));
//ms comment : Date of today
const AUJOURDHUI = new Date().toISOString().slice(0, 10);
//ms comment : Whether Claude is used
const AVEC_IA = arg('ia') !== 'non' && Boolean(process.env['ANTHROPIC_API_KEY']);
//ms comment : Most dollars this run may spend
const BUDGET = Math.max(0, Number(arg('budget') ?? '0.5') || 0.5);
/* Au plus dix festivals par recherche Claude : au-dela, la recherche
   s'allonge et chaque tour relit tout. */
//ms comment : Festivals asked in one search
const LOT_IA = 10;

/* Les festivals deja cherches par Claude sans resultat, et quand. */
//ms comment : Festivals already searched without result, and when
const deja: Record<string, string> = existsSync(FICHIER_DEJA) ? (JSON.parse(readFileSync(FICHIER_DEJA, 'utf-8')) as Record<string, string>) : {};
//ms comment : Date that many days ago
const ilYa = (jours: number): string => new Date(Date.now() - jours * 86_400_000).toISOString().slice(0, 10);

/* LA REPONSE ATTENDUE : un bloc JSON, valide ici. Ce que zod refuse est
   ecarte, pas corrige. */
//ms comment : Shape of the answer expected for the dates
const Editions = z.object({
  editions: z.array(z.object({ id: z.string(), debut: z.string(), fin: z.string(), source: z.string() })),
});
//ms comment : Shape of the answer expected for the new names
const Propositions = z.object({
  propositions: z.array(
    z.object({ nom: z.string(), ville: z.string().optional(), pays: z.string().optional(), pourquoi: z.string(), source: z.string() }),
  ),
});

//ms comment : Link to Claude, null when it is off
const client = AVEC_IA ? new Anthropic() : null;

/* CE QUE LA PASSE A COUTE (2 decembre 2026). Mika : « specifie le nombre de
   token que ca va me prendre ». L'estimation affichee avant le bouton
   Accepter vit dans src/lib/refresh.ts ; le compte reel est ecrit ici, dans
   le rapport, pour la corriger. Tarifs Claude Haiku 5.5 : 0,10 $US le
   million de jetons lus, 0,50 $US le million ecrits, 0,01 $US par recherche
   web. */
//ms comment : What this run has used: words read, words written, searches
const conso = { entree: 0, sortie: 0, recherches: 0 };
//ms comment : Dollars spent so far
const dollars = (): number => (conso.entree * 0.1 + conso.sortie * 0.5) / 1e6 + conso.recherches * 0.01;

/** Une question, la recherche web, et le dernier bloc JSON de la reponse. */
//ms comment : Asks one question with a web search and reads the answer
async function demander(consigne: string): Promise<unknown> {
  if (!client) throw new Error('volet Claude coupe');
  if (dollars() >= BUDGET) throw new Error(`plafond de ${BUDGET.toFixed(2)} $ atteint`);
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: consigne }];
  /* pause_turn : la recherche a pris trop de tours, on la laisse reprendre
     ou elle en etait, cinq fois au plus. */
  for (let tour = 0; tour < 3; tour += 1) {
    const reponse = await client.beta.messages
      .stream({
        model: MODELE,
        max_tokens: 8000,
        output_config: { effort: 'low' },
        system:
          'Tu fais de la veille pour sonaa.ca, un atlas de la musique electronique. Tu ne rapportes que ce que tu as lu sur une page web, avec son adresse exacte. Si tu ne trouves pas, tu ne mets rien. Ta reponse finale est un seul bloc ```json, sans texte apres.',
        tools: [
          /* Les pages lues sont ce qui coute le plus : chaque tour les relit.
             Peu de recherches, des pages tronquees. */
          { type: 'web_search_20260209', name: 'web_search', max_uses: 6 },
          { type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 4, max_content_tokens: 4000 },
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
  throw new Error('recherche interrompue apres trois reprises');
}

/** Une source qui ne repond plus ne vaut rien. Un site qui refuse les robots
    (403) n'est pas une preuve contraire : on le garde. */
//ms comment : Whether a source still answers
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
//ms comment : Kind of thing proposed
type Categorie = 'festival' | 'lieu' | 'style';
//ms comment : Something new proposed to Mika, who accepts it in the admin
interface Proposition {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Category
  readonly categorie: Categorie;
  //ms comment : Name
  readonly nom: string;
  //ms comment : City
  readonly ville: string | null;
  //ms comment : Country
  readonly pays: string | null;
  //ms comment : The reason why
  readonly pourquoi: string;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : True accepted, false refused, null not decided
  readonly garde: boolean | null;
}
//ms comment : Every proposal of this run
const propositions: Proposition[] = [];
//ms comment : Identifier of a proposal
const ident = (categorie: Categorie, nom: string): string =>
  `${categorie}-${nom.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

//ms comment : Lines of the report
const rapport: string[] = [`# Refresh du ${AUJOURDHUI}`, '', 'Produit par `scripts/refresh-ia.ts`. Les dates de festivals sont posées dans les données ; le reste est à cocher avant tout ajout.', ''];

/** La page d'accueil d'un festival, ou null. */
//ms comment : Home page of a festival, null when it fails
async function lirePage(adresse: string): Promise<string | null> {
  try {
    const r = await fetch(adresse, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (sonaa.ca refresh)' } });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}

//ms comment : Looks for the next dates of the festivals
async function festivals(): Promise<void> {
  const festivals = TOUS_LIEUX_ET_FESTIVALS.filter((l) => l.type === 'festival' && !l.inactif);
  /* LE LOT : ceux qui n'ont pas de prochaine edition, ou une edition finie,
     les plus gros d'abord. */
  const lot = festivals
    .filter((f) => !f.prochaineEdition || f.prochaineEdition.fin < AUJOURDHUI)
    .sort((a, b) => b.capacite - a.capacite)
    .slice(0, COMBIEN);
  rapport.push('## Prochaines éditions des festivals', '');
  if (lot.length === 0) {
    rapport.push('Tous les festivals actifs ont déjà une prochaine édition à venir.', '');
    return;
  }
  let texte = readFileSync(FICHIER_LIEUX, 'utf-8');
  const poses: (ProchaineEdition & { par: string })[] = [];
  const ecartes: string[] = [];

  /* 1. GRATUIT : le JSON-LD du site officiel. */
  const restants: typeof lot = [];
  for (const f of lot) {
    const html = f.site?.startsWith('https://') ? await lirePage(f.site) : null;
    const lu = html ? lireDatesJsonLd(html, AUJOURDHUI) : null;
    const e = lu ? { id: f.id, ...lu, source: f.site } : null;
    if (e && editionValable(e, AUJOURDHUI)) {
      const r = poserProchaineEdition(texte, e);
      if (r.pose) {
        texte = r.texte;
        poses.push({ ...e, par: 'site' });
        continue;
      }
    }
    restants.push(f);
  }

  /* 2. CLAUDE, pour ce qui reste, sauf ce qu'il a deja cherche en vain
     depuis trois semaines. */
  const aChercher = restants.filter((f) => !deja[f.id] || deja[f.id]! < ilYa(21)).slice(0, LOT_IA);
  if (AVEC_IA && aChercher.length > 0) {
    const liste = aChercher.map((f) => `- ${f.id} : ${f.nom}, ${f.ville.fr} (${f.paysCode}), site ${f.site}`).join('\n');
    try {
      const lu = Editions.safeParse(
        await demander(
          `Aujourd'hui : ${AUJOURDHUI}. Pour chacun de ces festivals, trouve les dates de la PROCHAINE edition annoncee officiellement (pas une edition passee, pas une estimation). Source preferee : le site du festival, puis la billetterie, puis la presse. Fais le moins de recherches possible.\n\n${liste}\n\nReponds par {"editions": [{"id": "...", "debut": "AAAA-MM-JJ", "fin": "AAAA-MM-JJ", "source": "https://..."}]}. Un festival sans date annoncee n'apparait pas.`,
        ),
      );
      const ids = new Set(aChercher.map((f) => f.id));
      const trouves = new Set<string>();
      for (const e of lu.success ? lu.data.editions : []) {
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
          poses.push({ ...e, par: 'Claude' });
          trouves.add(e.id);
        }
      }
      for (const f of aChercher) if (!trouves.has(f.id)) deja[f.id] = AUJOURDHUI;
    } catch (e) {
      ecartes.push(`recherche Claude : ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  writeFileSync(FICHIER_LIEUX, texte);
  const nom = new Map(lot.map((f) => [f.id, f.nom]));
  const parSite = poses.filter((p) => p.par === 'site').length;
  rapport.push(`${lot.length} festivals vérifiés, ${poses.length} dates posées (${parSite} lues gratuitement sur le site, ${poses.length - parSite} par Claude).`, '');
  for (const e of poses) rapport.push(`- **${nom.get(e.id)}** : du ${e.debut} au ${e.fin}, [source](${e.source})`);
  if (ecartes.length) rapport.push('', 'Écartés :', ...ecartes.map((x) => `- ${x}`));
  rapport.push('');
}

//ms comment : Asks Claude for new names of one kind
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

/* LES CARTES (OpenStreetMap, Google Places) ne passent plus par ici depuis
   le 13 decembre 2026 : leurs salles vont directement sur la carte par
   scripts/moissonner-lieux.ts (Mika : « Ajout direct, fiches legeres »). */

//ms comment : Does the whole job of this script
async function principal(): Promise<void> {
  if (!AVEC_IA) console.log('Volet Claude coupe : seules les dates lues sur les sites sont posees (0 jeton).');
  //ms comment : Names already in the atlas, so that they are not proposed
  const noms = (type: 'club' | 'festival'): string =>
    TOUS_LIEUX_ET_FESTIVALS.filter((l) => l.type === type).map((l) => l.nom).join(' ; ');

  const etapes: [string, () => Promise<void>][] = [];
  if (PARTIES.has('festivals')) {
    etapes.push(['festivals', festivals]);
    if (AVEC_IA) etapes.push([
      'nouveaux festivals',
      () =>
        proposer(
          'festival',
          'Festivals électroniques absents de l\'atlas',
          `Aujourd'hui : ${AUJOURDHUI}. Voici les festivals deja dans l'atlas : ${noms('festival')}.\n\nTrouve jusqu'a 15 festivals de musique electronique ACTIFS (une edition annoncee ou tenue depuis un an) qui n'y sont pas, de preference nouveaux ou en forte croissance. Reponds par {"propositions": [{"nom": "...", "ville": "...", "pays": "...", "pourquoi": "une phrase en francais", "source": "https://..."}]}.`,
        ),
    ]);
  }
  if (PARTIES.has('lieux') && AVEC_IA) {
    etapes.push([
      'lieux',
      () =>
        proposer(
          'lieu',
          'Clubs et espaces de Montréal absents de l\'atlas',
          `Aujourd'hui : ${AUJOURDHUI}. Voici les clubs deja dans l'atlas : ${noms('club')}.\n\nTrouve jusqu'a 10 clubs, bars ou espaces (lofts, entrepots, galeries loues pour des soirees) de Montreal ou de Quebec qui accueillent des soirees electroniques en ce moment, ou des discotheques qui font danser (commerciales, retro, latines, rue Crescent, Saint-Laurent), et qui n'y sont pas, ou qui ont ouvert recemment. Signale aussi un lieu de la liste qui a ferme. Reponds par {"propositions": [{"nom": "...", "ville": "...", "pays": "Canada", "pourquoi": "une phrase en francais (ouverture, fermeture, type de lieu)", "source": "https://..."}]}.`,
        ),
    ]);
  }
  if (PARTIES.has('styles') && AVEC_IA) {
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
  mkdirSync(`${RACINE}scripts/donnees`, { recursive: true });
  writeFileSync(FICHIER_DEJA, `${JSON.stringify(deja, null, 2)}\n`);
  console.log(bilan);
  if (process.env['GITHUB_STEP_SUMMARY']) appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `### ${bilan}\n`);
  mkdirSync(`${RACINE}docs/refresh`, { recursive: true });
  writeFileSync(`${RACINE}docs/refresh/${AUJOURDHUI}.md`, `${rapport.join('\n')}\n`);
  writeFileSync(`${RACINE}docs/refresh/${AUJOURDHUI}.json`, `${JSON.stringify({ date: AUJOURDHUI, consommation: { ...conso, dollars: Number(dollars().toFixed(2)) }, propositions }, null, 2)}\n`);
  console.log(`Rapport : docs/refresh/${AUJOURDHUI}.md (${propositions.length} propositions)`);
}

await principal();
