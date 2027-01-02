//ms comment : Unit tests for the Admin SEO screen pure calculation helpers
import { describe, expect, it } from 'vitest';
import {
  analyserEntonnoirStudio,
  analyserRobotsProbables,
  estVilleRobotProbable,
  regrouperParSorteDePage,
  sorteDePageSeo,
} from './seo-admin.ts';
import type { StatsSite } from './statistiques.ts';

const STATS_EXEMPLE: StatsSite = {
  visiteurs: 200,
  visiteurs_avant: 150,
  vues: 500,
  vues_avant: 400,
  sessions: 210,
  par_jour: [],
  pages: [
    { chemin: '#/calendrier', vues: 150, visiteurs: 80 },
    { chemin: '/en/soirees/montreal-ca/', vues: 50, visiteurs: 25 },
    { chemin: '#/studio/plugin/bass', vues: 40, visiteurs: 20 },
    { chemin: '/studio/', vues: 60, visiteurs: 35 },
    { chemin: '#/clubs', vues: 30, visiteurs: 18 },
    { chemin: '/labels/warp-records/', vues: 20, visiteurs: 12 },
    { chemin: '/', vues: 45, visiteurs: 30 },
  ],
  referents: [
    { referent: '', sessions: 120 },
    { referent: 'chatgpt.com', sessions: 60 },
    { referent: 'google.ca', sessions: 30 },
  ],
  pays: [
    { pays: 'CA', visiteurs: 90 },
    { pays: 'SG', visiteurs: 55 },
  ],
  villes: [
    { ville: 'Montréal', pays: 'CA', visiteurs: 70 },
    { ville: 'Singapore', pays: 'SG', visiteurs: 40 },
    { ville: 'Ashburn', pays: 'US', visiteurs: 15 },
    { ville: 'Gravelines', pays: 'FR', visiteurs: 5 },
  ],
  appareils: [],
  langues: [],
  heures: [],
  mixtapes: [],
};

describe('sorteDePageSeo', () => {
  it('classifies hash, French, and English routes into reporting buckets', () => {
    expect(sorteDePageSeo('/')).toBe('accueil');
    expect(sorteDePageSeo('#/')).toBe('accueil');
    expect(sorteDePageSeo('#/calendrier?city=montreal-ca')).toBe('calendrier');
    expect(sorteDePageSeo('/en/soirees/montreal-ca/')).toBe('calendrier');
    expect(sorteDePageSeo('/clubs/berlin-de/berghain-berlin/')).toBe('lieux');
    expect(sorteDePageSeo('/festivals/sonus-croatie/')).toBe('lieux');
    expect(sorteDePageSeo('#/parcourir/2/12')).toBe('styles');
    expect(sorteDePageSeo('/labels/warp-records/')).toBe('labels');
    expect(sorteDePageSeo('/news/marques/elektron/analog-rytm/')).toBe('machines');
    expect(sorteDePageSeo('/en/studio/plugin/bass/')).toBe('studio');
    expect(sorteDePageSeo('#/mixtapes/abc')).toBe('tracks');
    expect(sorteDePageSeo('/conditions/')).toBe('autres');
  });
});

describe('regrouperParSorteDePage', () => {
  it('sums views and visitors per bucket ordered by views desc', () => {
    const r = regrouperParSorteDePage(STATS_EXEMPLE.pages);
    expect(r[0]).toEqual({ sorte: 'calendrier', vues: 200, visiteurs: 105 });
    expect(r[1]).toEqual({ sorte: 'studio', vues: 100, visiteurs: 55 });
  });
});

describe('estVilleRobotProbable', () => {
  it('flags Singapore and datacenter cities while leaving real cities alone', () => {
    expect(estVilleRobotProbable('Singapore', 'SG')).toBe(true);
    expect(estVilleRobotProbable('Ashburn', 'US')).toBe(true);
    expect(estVilleRobotProbable('Gravelines', 'FR')).toBe(true);
    expect(estVilleRobotProbable('St-Ghislain', 'BE')).toBe(true);
    expect(estVilleRobotProbable('Montréal', 'CA')).toBe(false);
    expect(estVilleRobotProbable('Paris', 'FR')).toBe(false);
    expect(estVilleRobotProbable('Berlin', 'DE')).toBe(false);
  });
});

describe('analyserRobotsProbables', () => {
  it('separates probable bots without double counting Singapore', () => {
    const r = analyserRobotsProbables(STATS_EXEMPLE);
    // max(40 SG in cities, 55 SG in countries) + 15 Ashburn + 5 Gravelines = 75
    expect(r.visiteursRobots).toBe(75);
    expect(r.visiteursHumainsEstimes).toBe(125);
    expect(r.partRobotsPct).toBe(38);
    expect(r.sessionsDirectes).toBe(120);
    expect(r.villesRobots.map((v) => v.ville)).toEqual(['Singapore', 'Ashburn', 'Gravelines']);
  });
});

describe('analyserEntonnoirStudio', () => {
  it('aggregates Studio views, inline strip CTR, and period vs total signups', () => {
    const r = analyserEntonnoirStudio(
      STATS_EXEMPLE,
      [
        { encart: 'studio-calendrier', emplacement: 'calendrier', affichages: 200, clics: 12 },
        { encart: 'studio-style', emplacement: 'cours', affichages: 100, clics: 5 },
        { encart: 'autre-encart', emplacement: 'accueil', affichages: 500, clics: 50 },
      ],
      [
        { courriel: 'a@test.ca', langue: 'fr', inscrit_le: '2026-12-30T10:00:00Z', jeton: '1' },
        { courriel: 'b@test.ca', langue: 'en', inscrit_le: '2026-12-01T10:00:00Z', jeton: '2' },
      ],
      7,
      new Date('2027-01-01T12:00:00Z')
    );
    expect(r.vuesStudio).toBe(100);
    expect(r.visiteursStudio).toBe(55);
    expect(r.affichagesBandes).toBe(300);
    expect(r.clicsBandes).toBe(17);
    expect(r.tauxBandesPct).toBe(5.7);
    expect(r.bandes.map((b) => b.sorte)).toEqual(['calendrier', 'style']);
    expect(r.inscriptionsPeriode).toBe(1);
    expect(r.inscriptionsTotal).toBe(2);
  });
});
