import { describe, expect, it } from 'vitest';
import {
  LIEUX_ET_FESTIVALS,
  PAYS_LIEUX,
  TOUS_LIEUX_ET_FESTIVALS,
  TOUS_PAYS_LIEUX,
  VILLES_CLUBS,
} from './lieux-et-festivals.ts';
import { soireesPourLieu } from '../atlas/soirees-du-lieu.ts';
import type { Soiree } from '../lib/agenda.ts';

//ms comment : Checks the list of clubs and festivals
describe('Atlas des clubs et festivals', () => {
  it('couvre les 20 villes du calendrier SONAA (ADR-118), 400 salles et clubs, dont 38 à Montréal, 30 à Barcelone, 22 à Montpellier', () => {
    const clubs = LIEUX_ET_FESTIVALS.filter((l) => l.type === 'club');
    expect(VILLES_CLUBS.length).toBe(20);
    expect(VILLES_CLUBS.every((v) => v.aCalendrier)).toBe(true);
    expect(clubs.length).toBeGreaterThanOrEqual(400);
    /* aucun club hors des vingt villes */
    const slugs = new Set(VILLES_CLUBS.map((v) => v.slug));
    expect(clubs.filter((c) => !c.villeSlug || !slugs.has(c.villeSlug))).toEqual([]);

    const montpellierClubs = clubs.filter((c) => c.villeSlug === 'montpellier-fr');
    expect(montpellierClubs.length).toBeGreaterThanOrEqual(22);
    expect(montpellierClubs.map((c) => c.nom)).toContain('PZ City Club');
    expect(montpellierClubs.map((c) => c.nom)).toContain('Halle Tropisme (Club Tropisme)');
    expect(montpellierClubs.map((c) => c.nom)).toContain('Zénith Sud Montpellier');
    expect(montpellierClubs.map((c) => c.nom)).toContain('Secret Place');

    const barceloneClubs = clubs.filter((c) => c.villeSlug === 'barcelone-es');
    expect(barceloneClubs.length).toBeGreaterThanOrEqual(30);
    expect(barceloneClubs.map((c) => c.nom)).toContain('LAUT');
    expect(barceloneClubs.map((c) => c.nom)).toContain('La Terrrazza');
    expect(barceloneClubs.map((c) => c.nom)).toContain('Sant Jordi Club');
    expect(barceloneClubs.map((c) => c.nom)).toContain('Paral·lel 62');

    const montreal = clubs.filter((c) => c.villeSlug === 'montreal-ca');
    expect(montreal.length).toBeGreaterThanOrEqual(38);
    const nomsMtl = montreal.map((c) => c.nom);
    expect(nomsMtl).toContain('Stereo');
    expect(nomsMtl).toContain('StereoBar');
    expect(nomsMtl).toContain('Bar Datcha');
    expect(nomsMtl).toContain('Système');
    expect(nomsMtl).toContain('Le Belmont');
    expect(nomsMtl).toContain('Le Red Room');
    expect(nomsMtl).toContain('New City Gas');
    expect(nomsMtl).toContain('MTELUS');
    expect(nomsMtl).toContain('Théâtre Beanfield');
    expect(nomsMtl).toContain('L’Olympia de Montréal');
    expect(nomsMtl).toContain('La Sala Rossa');

    const salles = clubs.filter((c) => c.estSalle);
    expect(salles.length).toBeGreaterThanOrEqual(90);
    for (const s of salles) {
      expect(s.styles).toEqual([]);
    }

    const clubsDediesMtl = montreal.filter((c) => !c.estSalle);
    expect(clubsDediesMtl.length).toBeGreaterThanOrEqual(15);

    for (const v of VILLES_CLUBS) {
      const deLaVille = clubs.filter((c) => c.villeSlug === v.slug);
      expect(deLaVille.length).toBeGreaterThanOrEqual(7);
    }
    /* La densification du 12 novembre 2026 : vingt lieux au moins dans les
       grandes capitales de la nuit. */
    for (const slug of ['newyork-us', 'londres-gb', 'berlin-de', 'amsterdam-nl', 'madrid-es', 'tokyo-jp', 'toronto-ca']) {
      expect(clubs.filter((c) => c.villeSlug === slug).length).toBeGreaterThanOrEqual(20);
    }
  });

  it('recense au moins 670 festivals électroniques actifs dans 75 pays et masque tous les festivals disparus (Eclipse, Valhalla, MEG, etc.)', () => {
    const festivals = LIEUX_ET_FESTIVALS.filter((l) => l.type === 'festival');
    expect(PAYS_LIEUX.length).toBeGreaterThanOrEqual(75);
    expect(TOUS_PAYS_LIEUX.length).toBeGreaterThanOrEqual(PAYS_LIEUX.length);
    expect(festivals.length).toBeGreaterThanOrEqual(670);
    expect(festivals.filter((f) => f.capacite >= 2000).length).toBeGreaterThanOrEqual(650);

    /* Aucun festival disparu ne doit apparaitre dans LIEUX_ET_FESTIVALS, mais ils
       restent conserves en archive dans TOUS_LIEUX_ET_FESTIVALS (drapeau reversible). */
    expect(LIEUX_ET_FESTIVALS.some((l) => l.inactif)).toBe(false);
    const archives = TOUS_LIEUX_ET_FESTIVALS.filter((l) => l.inactif);
    expect(archives.length).toBeGreaterThanOrEqual(65);
    for (const idDisparu of [
      'eclipse-festival-quebec',
      'valhalla-sound-circus-quebec',
      'meg-montreal-canada',
      'aim-electronic-music-festival-montreal',
      'openmind-festival-quebec',
      'monstercat-compound-vancouver-canada',
      'bomfest-edmonton',
      'woodstower-lyon',
      'electrobeach-barcares',
      'saga-festival-bucarest-roumanie',
      'labyrinth-japon',
      'time-warp-buenos-aires-argentine',
    ]) {
      expect(LIEUX_ET_FESTIVALS.find((f) => f.id === idDisparu)).toBeUndefined();
      expect(TOUS_LIEUX_ET_FESTIVALS.find((f) => f.id === idDisparu)?.inactif).toBe(true);
    }

    /* Canada : couverture exhaustive d'un ocean a l'autre (65 festivals actifs). */
    const canadaFestivals = festivals.filter((f) => f.paysCode === 'CA');
    expect(canadaFestivals.length).toBeGreaterThanOrEqual(65);
    const nomsCanada = canadaFestivals.map((f) => f.nom);
    expect(nomsCanada).toContain('Palomosa');
    expect(nomsCanada).toContain('Unity Electro Fest');
    expect(nomsCanada).toContain('Soul Rise Festival');
    expect(nomsCanada).toContain('Dooms Night');
    expect(nomsCanada).toContain('Igloofest Edmonton');
    expect(nomsCanada).toContain('DSTRKT Festival');
    expect(nomsCanada).toContain('BCKYRD Festival');
    expect(nomsCanada).toContain('MEME (Manitoba Electronic Music Exhibition)');
    expect(nomsCanada).toContain('Emotion Arts & Music Festival');
    expect(nomsCanada).toContain('Vibrancy Festival');
    expect(nomsCanada).toContain('Magnetic World Music Festival');

    /* Aucun pays actif sans lieu ni festival actif. */
    for (const p of PAYS_LIEUX) {
      expect(LIEUX_ET_FESTIVALS.some((l) => l.paysCode === p.code)).toBe(true);
    }

    const ids = new Set<string>();
    for (const lieu of TOUS_LIEUX_ET_FESTIVALS) {
      expect(ids.has(lieu.id)).toBe(false);
      ids.add(lieu.id);
    }

    const codesPays = new Set(PAYS_LIEUX.map((p) => p.code));
    for (const f of festivals) {
      expect(codesPays.has(f.paysCode)).toBe(true);
    }

    /* Garbicz reclasse en Pologne (PL), Hibernation reclasse en Andorre (AD). */
    expect(festivals.find((f) => f.id === 'garbicz-festival-allemagne')?.paysCode).toBe('PL');
    expect(festivals.find((f) => f.id === 'hibernation-festival-pyrenees-france')?.paysCode).toBe('AD');

    const suti = festivals.find((f) => f.id === 'suti-festival-portugal');
    expect(suti).toBeDefined();
    expect(suti?.nom).toBe('Suti Festival');
    expect(suti?.paysCode).toBe('PT');

    const timeless = festivals.find((f) => f.id === 'timeless-festival-quebec');
    expect(timeless).toBeDefined();
    expect(timeless?.nom).toBe('Timeless Festival');

    const futureForest = festivals.find((f) => f.id === 'future-forest-canada');
    expect(futureForest).toBeDefined();
    expect(futureForest?.nom).toBe('Future Forest');

    const grooveBass = festivals.find((f) => f.id === 'groove-and-bass-festival-quebec');
    expect(grooveBass).toBeDefined();
    expect(grooveBass?.nom).toBe('Groove & Bass Festival');

    const ilo = festivals.find((f) => f.id === 'ilo-festival-mexique');
    expect(ilo).toBeDefined();
    expect(ilo?.nom).toBe('Iló Festival');
    expect(ilo?.paysCode).toBe('MX');

    const kupuri = festivals.find((f) => f.id === 'kupuri-festival-mexique');
    expect(kupuri).toBeDefined();
    expect(kupuri?.nom).toBe('Kupuri Festival');
    expect(kupuri?.paysCode).toBe('MX');

    const hydrophonic = festivals.find((f) => f.id === 'hydrophonic-festival-usa');
    expect(hydrophonic).toBeDefined();
    expect(hydrophonic?.nom).toBe('Hydrophonic Festival');
    expect(hydrophonic?.paysCode).toBe('US');

    const friendzy = festivals.find((f) => f.id === 'friendzy-fest-alberta');
    expect(friendzy).toBeDefined();
    expect(friendzy?.nom).toBe('Friendzy Fest');
    expect(friendzy?.paysCode).toBe('CA');

    const yambak = LIEUX_ET_FESTIVALS.find((l) => l.id === 'yambak-puerto-vallarta');
    expect(yambak).toBeDefined();
    expect(yambak?.nom).toBe('Yambak Puerto Vallarta');

    for (const f of festivals) {
      expect(f.capacite).toBeGreaterThanOrEqual(1000);
      expect(f.latitude).toBeGreaterThanOrEqual(-45);
      expect(f.latitude).toBeLessThanOrEqual(71);
      expect(f.longitude).toBeGreaterThanOrEqual(-130);
      expect(f.longitude).toBeLessThanOrEqual(180);
    }
  });

  it('associe les prochaines soirées aux clubs, bars musicaux et salles (Newspeak, Stereo, StereoBar, Salon Daomé, SAT, MTELUS)', () => {
    const newspeak = LIEUX_ET_FESTIVALS.find((l) => l.id === 'newspeak-montreal');
    const stereo = LIEUX_ET_FESTIVALS.find((l) => l.id === 'stereo-montreal');
    const stereobar = LIEUX_ET_FESTIVALS.find((l) => l.id === 'stereobar-montreal');
    const daome = LIEUX_ET_FESTIVALS.find((l) => l.id === 'salon-daome-montreal');
    const sat = LIEUX_ET_FESTIVALS.find((l) => l.id === 'sat-montreal');
    expect(newspeak).toBeDefined();
    expect(stereo).toBeDefined();
    expect(stereobar).toBeDefined();
    expect(daome).toBeDefined();
    expect(sat).toBeDefined();

    const echantillon: Soiree[] = [
      {
        id: 'ra-1',
        titre: 'Nuit Techno Newspeak',
        date: '2026-11-14T22:00:00.000',
        debut: '2026-11-14T22:00:00.000',
        lieu: 'Newspeak',
        artistes: ['Dasha Rush', 'Priori'],
        genres: ['Techno'],
        affiche: null,
        lien: 'https://ra.co/events/1',
        interesses: 120,
      },
      {
        id: 'ra-2',
        titre: 'Afterhours Stereo',
        date: '2026-11-15T02:00:00.000',
        debut: '2026-11-15T02:00:00.000',
        lieu: 'Stereo',
        artistes: ['Hernan Cattaneo'],
        genres: ['Progressive House'],
        affiche: null,
        lien: 'https://ra.co/events/2',
        interesses: 340,
      },
      {
        id: 'ra-3',
        titre: 'StereoBar Intimate Night',
        date: '2026-11-15T22:00:00.000',
        debut: '2026-11-15T22:00:00.000',
        lieu: 'StereoBar',
        artistes: [' Ostrich'],
        genres: ['House'],
        affiche: null,
        lien: 'https://ra.co/events/3',
        interesses: 85,
      },
      {
        id: 'ra-4',
        titre: 'Vendredi au Daomé',
        date: '2026-11-13T22:00:00.000',
        debut: '2026-11-13T22:00:00.000',
        lieu: 'Salon Daomé',
        artistes: ['Gene Tellem'],
        genres: ['House'],
        affiche: null,
        lien: 'https://ra.co/events/4',
        interesses: 64,
      },
      {
        id: 'ra-5',
        titre: 'Dôme immersif SAT',
        date: '2026-11-20T21:00:00.000',
        debut: '2026-11-20T21:00:00.000',
        lieu: 'Société des arts technologiques',
        artistes: ['Max Cooper'],
        genres: ['IDM'],
        affiche: null,
        lien: 'https://ra.co/events/5',
        interesses: 210,
      },
    ];

    expect(soireesPourLieu(newspeak!, echantillon, '2026-11-06').map((s) => s.id)).toEqual(['ra-1']);
    expect(soireesPourLieu(stereo!, echantillon, '2026-11-06').map((s) => s.id)).toEqual(['ra-2']);
    expect(soireesPourLieu(stereobar!, echantillon, '2026-11-06').map((s) => s.id)).toEqual(['ra-3']);
    expect(soireesPourLieu(daome!, echantillon, '2026-11-06').map((s) => s.id)).toEqual(['ra-4']);
    expect(soireesPourLieu(sat!, echantillon, '2026-11-06').map((s) => s.id)).toEqual(['ra-5']);
  });
  it('donne des prochaines editions bien formees, avec leur source (28 novembre 2026)', () => {
    const avecEdition = TOUS_LIEUX_ET_FESTIVALS.filter((f) => f.prochaineEdition);
    expect(avecEdition.length).toBeGreaterThanOrEqual(135);
    for (const f of avecEdition) {
      const e = f.prochaineEdition!;
      expect(e.debut).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.fin).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.fin >= e.debut).toBe(true);
      expect(e.source).toMatch(/^https:\/\//);
    }
    for (const id of [
      'rainbow-spirit-australie',
      'field-maneuvers-royaume-uni',
      'meakusma-belgique',
      'memori-festival-france',
      'tomorrowland-thailande',
      'hide-and-seek-festival-uk',
      'beat-herder-festival-uk',
      'origin-festival-uk',
      'tropikali-festival-amsterdam',
      'zouav-fest-normandie-france',
      'microasis-festival-hongrie',
      'luminosity-beach-festival-pays-bas',
      '7-chakras-festival-italie',
      'the-jungle-festival-serbie',
      'okami-festival-france',
    ]) {
      expect(LIEUX_ET_FESTIVALS.find((f) => f.id === id)).toBeDefined();
    }
    for (const idArchive of [
      'axe-ceremonia-mexico-mexique',
      'cabourg-mon-amour-france',
      'isle-of-light-saint-domingue-republique-dominicaine',
      'sw4-londres-royaume-uni',
      'delta-festival-marseille',
      'defected-croatia-tisno',
    ]) {
      expect(LIEUX_ET_FESTIVALS.find((f) => f.id === idArchive)).toBeUndefined();
      expect(TOUS_LIEUX_ET_FESTIVALS.find((f) => f.id === idArchive)?.inactif).toBe(true);
    }
  });
});
