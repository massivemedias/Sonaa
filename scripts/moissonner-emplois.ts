/* LA MOISSON DES OFFRES D'EMPLOI DE LA NUIT ET DE LA SCENE, AU QUEBEC.
 *
 * Usage : npm run moissonner:emplois            (ecrit public/emplois-externes.json)
 *         npm run moissonner:emplois -- --lire  (montre, n'ecrit rien)
 *
 * Tourne seule toutes les six heures (.github/workflows/emplois.yml), et a la
 * demande depuis l'onglet Refresh de l'admin, case Emplois. Gratuite : aucune
 * cle, aucune API payante, aucun jeton. Voir scripts/lib/emplois-externes.ts
 * pour les sources et le tri, et ADR-131.
 *
 * Une source en panne est ECRITE dans le fichier (`pannes`) ; les offres
 * deja connues restent jusqu'a leur date d'expiration.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { lireFlux } from './lib/flux-rss.ts';
import { GUICHET, depuisCitt, fusionner, lireGuichet, retenir, type Brut, type OffreExterne } from './lib/emplois-externes.ts';

const SORTIE = fileURLToPath(new URL('../public/emplois-externes.json', import.meta.url));
const AGENT = 'SonaaAtlas/1.0 (+https://sonaa.ca ; offres d emploi lues quatre fois par jour)';
/** Le robots.txt du Guichet-Emplois demande cinq secondes. */
const PAUSE_GUICHET_MS = 5_500;
const DELAI_MS = 20_000;

/* LES RECHERCHES, toutes au Quebec, les plus recentes d'abord. Des mots
   pour la scene et la nuit, et deux codes CNP 2021 : 52119 (personnel
   technique des arts de la scene) et 52113 (techniciens en enregistrement
   audio et video). Le tri (lib/emplois-externes.ts) ecarte ensuite ce qui
   n'est ni de la nuit, ni du son, ni de la scene. */
const MOTS = [
  'technicien de scène',
  'technicien son',
  'sonorisation',
  'éclairagiste',
  'machiniste de scène',
  'régisseur',
  'gréeur',
  'technicien audiovisuel',
  'DJ',
  'barman',
  'barmaid',
  'portier',
  'festival',
  'salle de spectacle',
  'événementiel',
  'billetterie',
];
const CODES_CNP = ['52119', '52113', '64301'];

export function adressesGuichet(): string[] {
  const base = `${GUICHET}/jobsearch/rechercheemplois`;
  return [
    ...MOTS.map((m) => `${base}?searchstring=${encodeURIComponent(m)}&fprov=QC&sort=D`),
    ...CODES_CNP.map((c) => `${base}?fn21=${c}&fprov=QC&sort=D`),
  ];
}

const CITT_RSS = 'https://www.citt.org/_Modules/Zine/40/index.rss';

async function lire(url: string): Promise<string> {
  const ctrl = new AbortController();
  const minuteur = setTimeout(() => ctrl.abort(), DELAI_MS);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: { 'user-agent': AGENT, 'accept-language': 'fr-CA,fr;q=0.9' },
      redirect: 'follow',
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.text();
  } finally {
    clearTimeout(minuteur);
  }
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface Livre {
  readonly fait: string;
  readonly offres: readonly OffreExterne[];
  readonly sources: Readonly<Record<string, number>>;
  readonly pannes: readonly { source: string; raison: string }[];
}

async function main(): Promise<void> {
  const seulementLire = process.argv.includes('--lire');
  const aujourdhui = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
  const bruts: Brut[] = [];
  const pannes: { source: string; raison: string }[] = [];
  const sources: Record<string, number> = {};

  for (const url of adressesGuichet()) {
    try {
      const trouves = lireGuichet(await lire(url));
      bruts.push(...trouves);
      console.log(`Guichet-Emplois ${decodeURIComponent(url.replace(/^.*\?/, ''))} : ${trouves.length}`);
    } catch (e) {
      pannes.push({ source: `guichet:${url.replace(/^.*\?/, '')}`, raison: e instanceof Error ? e.message : String(e) });
    }
    await pause(PAUSE_GUICHET_MS);
  }

  try {
    const articles = lireFlux(await lire(CITT_RSS), 'CITT');
    for (const a of articles) {
      const b = depuisCitt(a);
      if (b) bruts.push(b);
    }
    console.log(`CITT : ${articles.length} articles lus`);
  } catch (e) {
    pannes.push({ source: 'citt', raison: e instanceof Error ? e.message : String(e) });
  }

  const nouvelles = new Map<string, OffreExterne>();
  for (const b of bruts) {
    const o = retenir(b, aujourdhui);
    if (o && !nouvelles.has(o.id)) nouvelles.set(o.id, o);
  }
  for (const o of nouvelles.values()) sources[o.source] = (sources[o.source] ?? 0) + 1;

  const anciennes: OffreExterne[] = existsSync(SORTIE)
    ? ((JSON.parse(readFileSync(SORTIE, 'utf8')) as Partial<Livre>).offres ?? []) as OffreExterne[]
    : [];
  const offres = fusionner(anciennes, [...nouvelles.values()], aujourdhui);

  console.log(`\n${bruts.length} offres lues, ${nouvelles.size} retenues aujourd'hui, ${offres.length} dans le fichier.`);
  for (const p of pannes) console.log(`PANNE ${p.source} : ${p.raison}`);
  if (seulementLire) {
    for (const o of [...nouvelles.values()].slice(0, 40)) console.log(`  [${o.categorie}] ${o.poste} · ${o.organisation} · ${o.ville} · ${o.publie}`);
    return;
  }
  /* Toutes les sources en panne et rien de neuf : on garde le fichier tel
     quel plutot que d'effacer la page. */
  if (nouvelles.size === 0 && pannes.length > 0 && anciennes.length > 0) {
    console.log('Aucune source lue : le fichier reste tel quel.');
    return;
  }
  const livre: Livre = { fait: new Date().toISOString(), offres, sources, pannes };
  writeFileSync(SORTIE, `${JSON.stringify(livre, null, 1)}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  void main().catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  });
}
