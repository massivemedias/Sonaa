//ms comment : Pure helpers powering the Admin SEO screen using existing analytics, strip, and waitlist data (ADR-165)
import type { LigneEncart } from './annonces.ts';
import type { Attente } from './prevenir.ts';
import type { StatsSite } from './statistiques.ts';

//ms comment : Content section buckets displayed in the Admin SEO screen
export type SortePageSeo =
  | 'accueil'
  | 'calendrier'
  | 'lieux'
  | 'styles'
  | 'labels'
  | 'machines'
  | 'studio'
  | 'tracks'
  | 'autres';

//ms comment : Known datacenter cities whose direct visits are predominantly automated traffic
const VILLES_ROBOTS = new Set([
  'singapore',
  'singapour',
  'ashburn',
  'boardman',
  'council bluffs',
  'boydton',
  'the dalles',
  'hillsboro',
  'prineville',
  'quincy',
  'des moines',
  'lanzhou',
  'hohhot',
  'ulanqab',
  'falkenstein',
  'gravelines',
  'roubaix',
  'eemshaven',
  'middenmeer',
  'st ghislain',
  'saint ghislain',
  'hamina',
  'santa clara',
  'mountain view',
  'north charleston',
]);

//ms comment : Normalizes a city label for comparison without accents or punctuation
function normaliserVille(ville: string): string {
  return ville
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-_.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

//ms comment : Classifies a hash or pathname route into a reporting page kind
export function sorteDePageSeo(chemin: string): SortePageSeo {
  const c = (chemin.split('?')[0] ?? '').replace(/^#/, '').trim();
  if (!c || c === '/') return 'accueil';
  const sansEn = c.replace(/^\/en(?=\/|$)/, '') || '/';
  if (sansEn === '/') return 'accueil';
  if (sansEn.startsWith('/calendrier') || sansEn.startsWith('/soirees')) return 'calendrier';
  if (sansEn.startsWith('/clubs') || sansEn.startsWith('/festivals')) return 'lieux';
  if (sansEn.startsWith('/parcourir') || sansEn.startsWith('/styles')) return 'styles';
  if (sansEn.startsWith('/labels')) return 'labels';
  if (sansEn.startsWith('/news')) return 'machines';
  if (sansEn.startsWith('/studio')) return 'studio';
  if (sansEn.startsWith('/tracks') || sansEn.startsWith('/mixtapes') || sansEn.startsWith('/artistes')) return 'tracks';
  return 'autres';
}

//ms comment : Groups page stats by section bucket sorted descending by views
export function regrouperParSorteDePage(
  pages: StatsSite['pages']
): readonly { sorte: SortePageSeo; vues: number; visiteurs: number }[] {
  const carte = new Map<SortePageSeo, { vues: number; visiteurs: number }>();
  for (const p of pages) {
    const sorte = sorteDePageSeo(p.chemin);
    const prev = carte.get(sorte) ?? { vues: 0, visiteurs: 0 };
    carte.set(sorte, { vues: prev.vues + p.vues, visiteurs: prev.visiteurs + p.visiteurs });
  }
  return [...carte.entries()]
    .map(([sorte, val]) => ({ sorte, vues: val.vues, visiteurs: val.visiteurs }))
    .sort((a, b) => b.vues - a.vues);
}

//ms comment : Returns true for Singapore or well-known datacenter cities
export function estVilleRobotProbable(ville: string, pays: string): boolean {
  if (pays.toUpperCase() === 'SG') return true;
  const norm = normaliserVille(ville);
  return VILLES_ROBOTS.has(norm);
}

//ms comment : Separates probable datacenter/bot traffic from estimated human visitors without double-counting SG
export function analyserRobotsProbables(stats: StatsSite): {
  readonly visiteursRobots: number;
  readonly partRobotsPct: number;
  readonly visiteursHumainsEstimes: number;
  readonly sessionsDirectes: number;
  readonly villesRobots: readonly { ville: string; pays: string; visiteurs: number }[];
} {
  const villesRobots: { ville: string; pays: string; visiteurs: number }[] = [];
  let sgVilles = 0;
  let autresVilles = 0;
  for (const v of stats.villes) {
    if (!estVilleRobotProbable(v.ville, v.pays)) continue;
    villesRobots.push({ ville: v.ville, pays: v.pays, visiteurs: v.visiteurs });
    if (v.pays.toUpperCase() === 'SG' || normaliserVille(v.ville) === 'singapore' || normaliserVille(v.ville) === 'singapour') {
      sgVilles += v.visiteurs;
    } else {
      autresVilles += v.visiteurs;
    }
  }
  const sgPays = stats.pays
    .filter((p) => p.pays.toUpperCase() === 'SG')
    .reduce((sum, p) => sum + p.visiteurs, 0);
  const visiteursRobots = Math.min(stats.visiteurs, autresVilles + Math.max(sgVilles, sgPays));
  const partRobotsPct = stats.visiteurs > 0 ? Math.round((visiteursRobots / stats.visiteurs) * 100) : 0;
  const visiteursHumainsEstimes = Math.max(0, stats.visiteurs - visiteursRobots);
  const sessionsDirectes = stats.referents
    .filter((r) => !r.referent)
    .reduce((sum, r) => sum + r.sessions, 0);

  return {
    visiteursRobots,
    partRobotsPct,
    visiteursHumainsEstimes,
    sessionsDirectes,
    villesRobots: [...villesRobots].sort((a, b) => b.visiteurs - a.visiteurs),
  };
}

//ms comment : Computes Studio views, inline strip clicks, and beta signups for the selected period
export function analyserEntonnoirStudio(
  stats: StatsSite,
  encarts: readonly LigneEncart[],
  attente: readonly Attente[],
  jours: number,
  maintenant = new Date()
): {
  readonly vuesStudio: number;
  readonly visiteursStudio: number;
  readonly affichagesBandes: number;
  readonly clicsBandes: number;
  readonly tauxBandesPct: number;
  readonly bandes: readonly { sorte: string; affichages: number; clics: number; tauxPct: number }[];
  readonly inscriptionsPeriode: number;
  readonly inscriptionsTotal: number;
} {
  let vuesStudio = 0;
  let visiteursStudio = 0;
  for (const p of stats.pages) {
    if (sorteDePageSeo(p.chemin) === 'studio') {
      vuesStudio += p.vues;
      visiteursStudio += p.visiteurs;
    }
  }

  const parSorte = new Map<string, { affichages: number; clics: number }>();
  for (const e of encarts) {
    if (!e.encart.startsWith('studio-')) continue;
    const sorte = e.encart.slice('studio-'.length);
    const prev = parSorte.get(sorte) ?? { affichages: 0, clics: 0 };
    parSorte.set(sorte, {
      affichages: prev.affichages + e.affichages,
      clics: prev.clics + e.clics,
    });
  }

  const bandes = [...parSorte.entries()]
    .map(([sorte, val]) => ({
      sorte,
      affichages: val.affichages,
      clics: val.clics,
      tauxPct: val.affichages > 0 ? Number(((100 * val.clics) / val.affichages).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.clics - a.clics || b.affichages - a.affichages);

  const affichagesBandes = bandes.reduce((s, b) => s + b.affichages, 0);
  const clicsBandes = bandes.reduce((s, b) => s + b.clics, 0);
  const tauxBandesPct = affichagesBandes > 0 ? Number(((100 * clicsBandes) / affichagesBandes).toFixed(1)) : 0;

  const seuilMs = maintenant.getTime() - jours * 86_400_000;
  const inscriptionsPeriode = attente.filter((a) => {
    const t = Date.parse(a.inscrit_le);
    return !Number.isNaN(t) && t >= seuilMs;
  }).length;

  return {
    vuesStudio,
    visiteursStudio,
    affichagesBandes,
    clicsBandes,
    tauxBandesPct,
    bandes,
    inscriptionsPeriode,
    inscriptionsTotal: attente.length,
  };
}
