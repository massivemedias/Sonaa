import { describe, expect, it } from 'vitest';
import {
  filtrerSuivi,
  formaterDuree,
  resumerSuivi,
  trierSuivi,
  type UtilisateurSuiviStudio,
} from './suivi-studio-admin.ts';

//ms comment : Sample user rows for unit testing telemetry helpers
const EXEMPLES: readonly UtilisateurSuiviStudio[] = [
  {
    user_id: 'u1',
    courriel: 'alice@example.com',
    nom: 'Alice',
    nom_complet: 'Alice Tremblay',
    nb_appareils: 1,
    nb_sessions: 4,
    duree_totale_s: 3600,
    duree_moyenne_s: 900,
    nb_plantages: 0,
    total_xruns: 2,
    total_exports: 3,
    total_publications: 1,
    derniere_version: '1.2.1520',
    dernier_os: 'Mac OSX 15.2',
    dernier_modele: 'MacBookPro18,1',
    dernier_audio: 'CoreAudio, 48000 Hz, 256',
    premiere_vue_le: '2027-01-01T10:00:00Z',
    derniere_vue_le: '2027-01-02T12:00:00Z',
    retours: 1,
  },
  {
    user_id: 'u2',
    courriel: 'bob@example.com',
    nom: null,
    nom_complet: 'Bob Gagnon',
    nb_appareils: 2,
    nb_sessions: 12,
    duree_totale_s: 14400,
    duree_moyenne_s: 1200,
    nb_plantages: 3,
    total_xruns: 15,
    total_exports: 5,
    total_publications: 2,
    derniere_version: '1.2.1521',
    dernier_os: 'Windows 11',
    dernier_modele: 'Desktop PC',
    dernier_audio: 'Windows Audio, 44100 Hz, 512',
    premiere_vue_le: '2026-12-30T10:00:00Z',
    derniere_vue_le: '2027-01-02T09:00:00Z',
    retours: 0,
  },
];

describe('suivi studio admin', () => {
  it('formate les durees en francais et en anglais', () => {
    expect(formaterDuree(42, 'fr')).toBe('42\u00a0s');
    expect(formaterDuree(720, 'fr')).toBe('12\u00a0min');
    expect(formaterDuree(7200, 'fr')).toBe('2\u00a0h');
    expect(formaterDuree(12300, 'fr')).toBe('3\u00a0h\u00a025');
    expect(formaterDuree(12300, 'en')).toBe('3\u00a0h\u00a025\u00a0m');
    expect(formaterDuree(-10, 'fr')).toBe('0\u00a0s');
  });

  it('filtre par courriel, artiste, OS, modele, version ou audio', () => {
    expect(filtrerSuivi(EXEMPLES, '')).toHaveLength(2);
    expect(filtrerSuivi(EXEMPLES, 'alice').map((u) => u.user_id)).toEqual(['u1']);
    expect(filtrerSuivi(EXEMPLES, 'gagnon').map((u) => u.user_id)).toEqual(['u2']);
    expect(filtrerSuivi(EXEMPLES, 'windows 11').map((u) => u.user_id)).toEqual(['u2']);
    expect(filtrerSuivi(EXEMPLES, '1.2.1521').map((u) => u.user_id)).toEqual(['u2']);
    expect(filtrerSuivi(EXEMPLES, 'coreaudio').map((u) => u.user_id)).toEqual(['u1']);
  });

  it('trie selon la colonne demandee', () => {
    expect(trierSuivi(EXEMPLES, 'activite').map((u) => u.user_id)).toEqual(['u1', 'u2']);
    expect(trierSuivi(EXEMPLES, 'duree').map((u) => u.user_id)).toEqual(['u2', 'u1']);
    expect(trierSuivi(EXEMPLES, 'sessions').map((u) => u.user_id)).toEqual(['u2', 'u1']);
    expect(trierSuivi(EXEMPLES, 'plantages').map((u) => u.user_id)).toEqual(['u2', 'u1']);
  });

  it('calcule les totaux de resume', () => {
    expect(resumerSuivi(EXEMPLES)).toEqual({
      utilisateurs: 2,
      sessions: 16,
      dureeTotaleS: 18000,
      plantages: 3,
      xruns: 17,
      exports: 8,
      publications: 3,
    });
  });
});
