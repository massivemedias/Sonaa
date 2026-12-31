import { describe, expect, it } from 'vitest';
import { envoyer, numeroDe, type Appel, type Traces } from '../../supabase/functions/studio-sortie/envoi.ts';
import { lireSortie } from './sortie-studio.ts';

//ms comment : A fake Resend that remembers what it was asked; panne = path that fails once
function faux(contacts: { email: string; unsubscribed: boolean }[], panne = '') {
  const appels: string[] = [];
  let etat = 'draft';
  let rate = panne;
  const appel: Appel = async (m, c) => {
    appels.push(`${m} ${c}`);
    if (rate && `${m} ${c}` === rate) {
      rate = '';
      return { statut: 500, corps: {} };
    }
    if (c.startsWith('/contacts?')) {
      const i = contacts.findIndex((_, n) => c.endsWith(`after=c${n}`)) + 1;
      return { statut: 200, corps: { has_more: i + 2 < contacts.length, data: contacts.slice(i, i + 2).map((x, n) => ({ id: `c${i + n}`, ...x })) } };
    }
    if (c.endsWith('/send')) etat = 'sent';
    return { statut: 200, corps: { id: c === '/segments' ? 'seg' : 'let', status: etat } };
  };
  return { appel, appels };
}
//ms comment : Does not wait
const vite = async (): Promise<void> => {};
//ms comment : The email of the tests
const LETTRE = { sujet: 's', html: 'h' };

describe('la sortie de Sonaa Studio', () => {
  it('ne montre des liens que si tout y est', () => {
    expect(lireSortie(null)).toBeNull();
    expect(lireSortie({ version: '1.2.1400', mac: '', windows: 'https://x/e' })).toBeNull();
    expect(lireSortie({ version: '1.2.1400', mac: 'https://x/p', windows: 'https://x/e' })?.version).toBe('1.2.1400');
  });
  it('lit le numero d’une version', () => {
    expect(numeroDe('1.2.1372')).toBe(1372);
    expect(numeroDe('')).toBe(0);
    expect(numeroDe(undefined)).toBe(0);
  });
  it('envoie une fois, sans les desabonnes ni rien reecrire', async () => {
    const f = faux([{ email: 'A@x.ca', unsubscribed: false }, { email: 'b@x.ca', unsubscribed: true }, { email: 'c@x.ca', unsubscribed: false }]);
    let traces: Traces = { segment_id: null, envoi_id: null };
    const noter = async (t: Partial<Traces>): Promise<void> => void (traces = { ...traces, ...t });
    expect(await envoyer(f.appel, ['a@x.ca', 'b@x.ca', 'c@x.ca', 'd@x.ca'], LETTRE, traces, noter, vite)).toBe(3);
    expect(f.appels.filter((x) => x.startsWith('POST /contacts'))).toEqual(['POST /contacts/a%40x.ca/segments/seg', 'POST /contacts/c%40x.ca/segments/seg', 'POST /contacts']);
    /* le deuxieme clic retrouve la lettre partie */
    await envoyer(f.appel, ['a@x.ca'], LETTRE, traces, noter, vite);
    expect(f.appels.filter((x) => x.endsWith('/send'))).toHaveLength(1);
  });
  it('reprend la meme lettre quand l’envoi a rate', async () => {
    const f = faux([], 'POST /broadcasts/let/send');
    let traces: Traces = { segment_id: null, envoi_id: null };
    const noter = async (t: Partial<Traces>): Promise<void> => void (traces = { ...traces, ...t });
    await expect(envoyer(f.appel, ['a@x.ca'], LETTRE, traces, noter, vite)).rejects.toThrow('envoi 500');
    await envoyer(f.appel, ['a@x.ca'], LETTRE, traces, noter, vite);
    expect(f.appels.filter((x) => x === 'POST /broadcasts')).toHaveLength(1);
    expect(f.appels.filter((x) => x === 'POST /segments')).toHaveLength(1);
  });
});
