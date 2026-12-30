import { webcrypto } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { finDe, nouvelleCle, SANS_INTERNET, signer } from '../../supabase/functions/studio-licence/signature.ts';
import { corpsDAchat, lireAchat } from './achat-studio.ts';
import { prixEcrit, prixTape, sessionDuRetour } from './licence-studio.ts';

//ms comment : A payment number for the tests
const SESSION = 'cs_test_a1B2c3D4e5F6g7';

describe('acheter Sonaa Studio', () => {
  it('demande a Stripe le prix de la base, dans sa monnaie', () => {
    const p = corpsDAchat({ id: 'x', prix_cents: 2501, devise: 'usd' }, 'a@x.ca', 'en');
    expect(p.get('line_items[0][price_data][unit_amount]')).toBe('2501');
    expect(p.get('line_items[0][price_data][currency]')).toBe('usd');
    expect(p.get('success_url')).toBe('https://sonaa.ca/en/studio/?session={CHECKOUT_SESSION_ID}#/studio/licence');
  });
  it('ne prend pour un achat que ce qui en est un, paye', () => {
    const bon = { id: SESSION, payment_status: 'paid', currency: 'usd', amount_total: 2501, metadata: { achat_studio: 'x' }, customer_details: { email: 'a@x.ca' } };
    expect(lireAchat(bon)).toEqual({ session: SESSION, payee: true, montant: 2501, devise: 'usd', courriel: 'a@x.ca' });
    expect(lireAchat({ ...bon, payment_status: 'unpaid' })?.payee).toBe(false);
    /* une mise en avant payee n'est pas un achat du logiciel */
    expect(lireAchat({ ...bon, metadata: { mise_id: 'x' } })).toBeNull();
    expect(lireAchat({ ...bon, id: 'x' })).toBeNull();
    expect(lireAchat(null)).toBeNull();
  });
  it('lit le retour et les prix', () => {
    expect(sessionDuRetour(`?session=${SESSION}`)).toBe(SESSION);
    expect(sessionDuRetour('?session=cs_test_a/../b')).toBeNull();
    expect([prixTape('20'), prixTape('19,50'), prixTape(' '), prixTape('abc'), prixTape('0,5')]).toEqual([2000, 1950, null, undefined, undefined]);
    expect(prixEcrit(2501, 'usd', 'fr')).toBe('25,01\u00a0$\u00a0US');
    expect(prixEcrit(2000, 'cad', 'en')).toBe('CA$20');
  });
});

describe('la signature des licences', () => {
  it('se verifie avec la moitie publique, et pas une fois changee', async () => {
    const cle = await nouvelleCle();
    const texte = await signer(cle, { c: 'moi', p: 'poste', g: 'achat', e: 1, f: 2 });
    const [contenu = '', signature = ''] = texte.split('.');
    const forme = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const k = await webcrypto.subtle.importKey('jwk', { kty: 'RSA', e: 'AQAB', n: cle.publique }, forme, false, ['verify']);
    const verifie = (c: string): Promise<boolean> => webcrypto.subtle.verify(forme.name, k, Buffer.from(signature, 'base64url'), Buffer.from(c));
    expect(JSON.parse(Buffer.from(contenu, 'base64url').toString())).toEqual({ c: 'moi', p: 'poste', g: 'achat', e: 1, f: 2 });
    expect(await verifie(contenu)).toBe(true);
    expect(await verifie(`${contenu}A`)).toBe(false);
  });
  it('un essai finit a son jour, un achat tient 35 jours sans Internet', () => {
    expect(finDe('essai', 1000, 5000)).toBe(5000);
    expect(finDe('achat', 1000)).toBe(1000 + SANS_INTERNET * 86_400_000);
  });
});
