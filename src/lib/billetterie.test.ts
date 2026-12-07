import { describe, expect, it } from 'vitest';
import {
  codeLu,
  commission,
  corpsSessionBillets,
  csvExport,
  lireCommande,
  lireEvenement,
  scannerHorsReseau,
  signatureStripeValide,
  taxesIncluses,
  type BilletDeLaListe,
} from './billetterie.ts';

const EV = '11111111-2222-4333-8444-555555555555';
const TY = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

describe('commission', () => {
  it('2,5 % + 0,35 $ sur un billet de 25 $', () => {
    expect(commission(2500)).toBe(98);
  });
  it('rien sur un billet gratuit', () => {
    expect(commission(0)).toBe(0);
  });
  it('plafonnee a 3 $', () => {
    expect(commission(20000)).toBe(300);
  });
  it('jamais plus de la moitie du prix', () => {
    expect(commission(50)).toBe(25);
  });
});

describe('taxes contenues', () => {
  it('un billet de 25 $ contient environ 1,09 $ de TPS et 2,17 $ de TVQ', () => {
    expect(taxesIncluses(2500)).toEqual({ tps: 109, tvq: 217 });
  });
});

describe('lireCommande', () => {
  const base = { evenement: EV, lignes: [{ type: TY, quantite: 2 }], nom: ' Ana ', courriel: 'ANA@exemple.ca' };
  it('lit une commande correcte', () => {
    expect(lireCommande(base)).toEqual({ evenement: EV, lignes: [{ type: TY, quantite: 2 }], nom: 'Ana', courriel: 'ana@exemple.ca', langue: 'fr' });
  });
  it('refuse plus de dix billets', () => {
    expect(lireCommande({ ...base, lignes: [{ type: TY, quantite: 11 }] })).toBeNull();
  });
  it('refuse un courriel faux', () => {
    expect(lireCommande({ ...base, courriel: 'ana' })).toBeNull();
  });
  it('ignore une ligne a zero', () => {
    expect(lireCommande({ ...base, lignes: [{ type: TY, quantite: 0 }] })).toBeNull();
  });
});

describe('lireEvenement', () => {
  const base = { titre: 'Soiree', ville: 'montreal', lieu: 'Newspeak', debut: '2027-01-10T22:00:00-05:00', types: [{ nom: 'Prevente', prix: 2000, quantite: 100 }] };
  it('lit un evenement correct, en brouillon par defaut', () => {
    const e = lireEvenement(base);
    expect(typeof e).toBe('object');
    expect(e).toMatchObject({ statut: 'brouillon', types: [{ id: null, prix: 2000 }] });
  });
  it('dit ce qui manque', () => {
    expect(lireEvenement({ ...base, ville: 'Montréal' })).toBe('ville');
    expect(lireEvenement({ ...base, types: [] })).toBe('types');
  });
});

describe('corpsSessionBillets', () => {
  it('charge directe avec la commission de SONAA', () => {
    const p = corpsSessionBillets(
      { id: 'c1', evenement: EV, titre: 'Soiree', lignes: [{ nom: 'Prevente', prix: 2500, quantite: 2 }], commission: 196, courriel: 'a@b.ca', langue: 'fr', compte: 'acct_123456' },
      1_000_000_000
    );
    expect(p.get('payment_intent_data[application_fee_amount]')).toBe('196');
    expect(p.get('line_items[0][price_data][unit_amount]')).toBe('2500');
    expect(p.get('line_items[0][quantity]')).toBe('2');
    expect(p.get('expires_at')).toBe(String(1_000_000 + 1800));
    expect(p.get('success_url')).toContain('compte=acct_123456');
  });
});

describe('signature Stripe', () => {
  it('accepte une signature juste et refuse le reste', async () => {
    const corps = '{"id":"evt_1"}';
    const t = 1_700_000_000;
    const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode('whsec_x'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = [...new Uint8Array(await crypto.subtle.sign('HMAC', cle, new TextEncoder().encode(`${t}.${corps}`)))].map((x) => x.toString(16).padStart(2, '0')).join('');
    expect(await signatureStripeValide(corps, `t=${t},v1=${sig}`, 'whsec_x', t * 1000)).toBe(true);
    expect(await signatureStripeValide(corps, `t=${t},v1=${sig}`, 'whsec_y', t * 1000)).toBe(false);
    expect(await signatureStripeValide(corps, `t=${t},v1=${sig}`, 'whsec_x', (t + 600) * 1000)).toBe(false);
    expect(await signatureStripeValide(`${corps} `, `t=${t},v1=${sig}`, 'whsec_x', t * 1000)).toBe(false);
  });
});

describe('la porte', () => {
  const code = '0123456789abcdef01234567';
  it('lit le code dans le lien du billet', () => {
    expect(codeLu(`https://sonaa.ca/#/billet/${code}`)).toBe(code);
    expect(codeLu('n importe quoi')).toBeNull();
  });
  it('fait entrer une fois, pas deux', () => {
    const liste: BilletDeLaListe[] = [{ code, type: 'Prevente', nom: 'Ana', statut: 'valide', scanne: null }];
    const un = scannerHorsReseau(liste, code, 'Porte A', '2027-01-10T23:00:00Z');
    expect(un.resultat).toBe('entre');
    expect(scannerHorsReseau(un.liste, code, 'Porte B', '2027-01-10T23:05:00Z').resultat).toBe('deja');
    expect(scannerHorsReseau(liste, 'ffffffffffffffffffffffff', '', '').resultat).toBe('inconnu');
  });
});

describe('export', () => {
  it('neutralise les formules', () => {
    const csv = csvExport([{ code: 'c', type: 'T', prix: 2500, nom: '=SOMME(A1)', courriel: 'a@b.ca', achete: null, statut: 'valide', scanne: null, scanne_par: null }]);
    expect(csv).toContain("'=SOMME(A1)");
    expect(csv).toContain('25.00');
  });
});
