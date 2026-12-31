/* @vitest-environment jsdom */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '../langue/langue.ts';
import { googlePossible, memoriserBeta, reprendreBeta } from './beta-studio.ts';

//ms comment : Stand-in for the call that adds an email to the list
const inscrire = vi.fn();
//ms comment : Stand-in for the call that creates an account
const creer = vi.fn();
//ms comment : Stand-in for the call that signs in
const entrer = vi.fn();
//ms comment : Stand-in for the call that asks for the download links
const demanderLien = vi.fn();
vi.mock('./supabase.ts', () => ({
  supabase: { rpc: (...a: unknown[]) => inscrire(...a) as unknown, functions: { invoke: (...a: unknown[]) => demanderLien(...a) as unknown } },
}));
vi.mock('./auth.ts', () => ({
  creerCompte: (...a: unknown[]) => creer(...a) as unknown,
  connexionMotDePasse: (...a: unknown[]) => entrer(...a) as unknown,
}));

//ms comment : Checks the sign-up kept while Google opens
describe('beta mise de cote', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('se relit une fois puis disparait', () => {
    expect(reprendreBeta()).toBe(false);
    memoriserBeta();
    expect(reprendreBeta()).toBe(true);
    expect(reprendreBeta()).toBe(false);
  });

  it('ne se rejoue plus au-dela d une heure', () => {
    memoriserBeta();
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 61 * 60 * 1000);
    expect(reprendreBeta()).toBe(false);
  });
});

it('cache Google dans le navigateur interne de Facebook et d’Instagram', () => {
  expect(googlePossible('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Mobile/15E148 [FBAN/FBIOS;FBAV/500.0]')).toBe(false);
  expect(googlePossible('Mozilla/5.0 (Linux; Android 16; wv) Chrome/143 Mobile Instagram 400.0')).toBe(false);
  expect(googlePossible('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Version/19.0 Mobile/15E148 Safari/604.1')).toBe(true);
});

//ms comment : Checks that signing up for the beta makes an account and joins the list
describe('inscrireALaBeta', () => {
  beforeEach(() => {
    inscrire.mockReset().mockResolvedValue({ error: null });
    creer.mockReset().mockResolvedValue({ ok: true });
    entrer.mockReset().mockResolvedValue({ ok: true });
  });

  it('met sur la liste et cree le compte', async () => {
    const { inscrireALaBeta } = await import('./prevenir.ts');
    expect(await inscrireALaBeta('a@b.ca', 'motdepasse', 'fr')).toEqual({ etat: 'fait', compte: 'cree' });
    expect(inscrire).toHaveBeenCalledWith('prevenir_studio', expect.objectContaining({ adresse: 'a@b.ca', la_langue: 'fr' }));
    expect(creer).toHaveBeenCalledWith('a@b.ca', 'motdepasse');
  });

  it('reste une reussite pour qui a deja un compte, bon mot de passe ou non', async () => {
    const { inscrireALaBeta } = await import('./prevenir.ts');
    creer.mockResolvedValue({ ok: false, limiteAtteinte: false, message: t.compteExiste });
    entrer.mockResolvedValue({ ok: false, limiteAtteinte: false, message: t.identifiantsFaux });
    expect(await inscrireALaBeta('a@b.ca', 'motdepasse', 'fr')).toEqual({ etat: 'fait', compte: 'deja' });
    expect(entrer).toHaveBeenCalledWith('a@b.ca', 'motdepasse');
  });

  it('dit pourquoi quand le compte ne se cree pas', async () => {
    const { inscrireALaBeta } = await import('./prevenir.ts');
    creer.mockResolvedValue({ ok: false, limiteAtteinte: false, message: 'trop de demandes' });
    expect(await inscrireALaBeta('a@b.ca', 'motdepasse', 'fr')).toEqual({ etat: 'echec', message: 'trop de demandes' });
  });

  it('ne cree pas de compte pour une adresse que la liste refuse', async () => {
    const { inscrireALaBeta } = await import('./prevenir.ts');
    inscrire.mockResolvedValue({ error: { code: '23514' } });
    expect(await inscrireALaBeta('a@b', 'motdepasse', 'fr')).toEqual({ etat: 'adresse' });
    expect(creer).not.toHaveBeenCalled();
  });
});

//ms comment : Checks what is said of the email with the links (ADR-160)
describe('envoyerLeLien', () => {
  it('lit la reponse, et prend toute panne pour un envoi rate', async () => {
    const { envoyerLeLien } = await import('./prevenir.ts');
    demanderLien.mockResolvedValue({ data: { lien: 'parti' }, error: null });
    expect(await envoyerLeLien('a@b.ca')).toBe('parti');
    expect(demanderLien).toHaveBeenCalledWith('studio-lien', { body: { adresse: 'a@b.ca' } });
    demanderLien.mockResolvedValue({ data: { lien: 'ferme' }, error: null });
    expect(await envoyerLeLien('a@b.ca')).toBe('ferme');
    demanderLien.mockResolvedValue({ data: null, error: new Error('502') });
    expect(await envoyerLeLien('a@b.ca')).toBe('rate');
  });
});
