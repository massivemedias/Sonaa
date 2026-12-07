import { describe, expect, it } from 'vitest';
import {
  annulerHorsReseau,
  billetsDeLaCommande,
  chercherDansListe,
  codeLu,
  compteParType,
  fusionnerListe,
  icsDeLaSoiree,
  lireCodePromo,
  lireInvites,
  rabaisSur,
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
    expect(lireCommande(base)).toEqual({ evenement: EV, lignes: [{ type: TY, quantite: 2 }], nom: 'Ana', courriel: 'ana@exemple.ca', langue: 'fr', code: null });
  });
  it('refuse plus de dix billets', () => {
    expect(lireCommande({ ...base, lignes: [{ type: TY, quantite: 11 }] })).toBeNull();
  });
  it('refuse un courriel faux', () => {
    expect(lireCommande({ ...base, courriel: 'ana' })).toBeNull();
  });
  it('lit le code promo et le prix libre', () => {
    const c = lireCommande({ ...base, code: ' moitie ', lignes: [{ type: TY, quantite: 1, prix: 2550.4 }] });
    expect(c?.code).toBe('MOITIE');
    expect(c?.lignes[0]).toEqual({ type: TY, quantite: 1, prix: 2550 });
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
  it('lit paliers, places, fenetres et codes', () => {
    const e = lireEvenement({
      ...base,
      capacite: 150,
      types: [
        { nom: 'Prevente 1', prix: 1500, quantite: 50 },
        { nom: 'Prevente 2', prix: 2000, quantite: 100, apres: 0, places: 2, min: 2, max: 4, debut_vente: '2027-01-01T00:00:00Z', fin_vente: '2027-01-10T00:00:00Z' },
      ],
      codes: [{ code: 'amis', rabais_pc: 20, types: [1, 7] }, { code: 'VIP', debloque: true }],
    });
    expect(e).toMatchObject({ capacite: 150, liste_attente: true, vente_porte: false, types: [{ apres: null, places: 1 }, { apres: 0, places: 2, min: 2, max: 4 }] });
    expect(typeof e === 'object' && e.codes).toEqual([
      { code: 'AMIS', rabais_pc: 20, rabais_fixe: 0, max: null, fin: null, types: [1], debloque: false },
      { code: 'VIP', rabais_pc: 0, rabais_fixe: 0, max: null, fin: null, types: null, debloque: true },
    ]);
  });
  it('refuse un palier sur lui-meme, un min plus grand que le max, des dates a l envers, un code vide', () => {
    expect(lireEvenement({ ...base, types: [{ nom: 'A', prix: 0, quantite: 1, apres: 0 }] })).toBe('palier');
    expect(lireEvenement({ ...base, types: [{ nom: 'A', prix: 0, quantite: 1, min: 5, max: 2 }] })).toBe('quantites');
    expect(lireEvenement({ ...base, types: [{ nom: 'A', prix: 0, quantite: 1, debut_vente: '2027-02-01', fin_vente: '2027-01-01' }] })).toBe('dates');
    expect(lireEvenement({ ...base, codes: [{ code: 'RIEN' }] })).toBe('codes');
    expect(lireEvenement({ ...base, codes: [{ code: 'X', rabais_pc: 10 }] })).toBe('codes');
    expect(lireEvenement({ ...base, codes: [{ code: 'DEUX', rabais_pc: 10, rabais_fixe: 100 }] })).toBe('codes');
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

describe('codes promo', () => {
  it('normalise un code', () => {
    expect(lireCodePromo(' ami-2027 ')).toBe('AMI-2027');
    expect(lireCodePromo('a b')).toBeNull();
  });
  it('rabais en pourcentage ou en dollars, jamais plus que le prix', () => {
    expect(rabaisSur(2500, { rabais_pc: 50, rabais_fixe: 0 })).toBe(1250);
    expect(rabaisSur(300, { rabais_pc: 0, rabais_fixe: 500 })).toBe(300);
    expect(rabaisSur(0, { rabais_pc: 50, rabais_fixe: 0 })).toBe(0);
  });
});

describe('lireInvites', () => {
  it('lit nom, courriel et places, dans n importe quel ordre', () => {
    expect(lireInvites('DJ Truc, dj@x.ca, 2\nSans Courriel\n\nAmie; +3\nFaux, pas-un-courriel')).toEqual([
      { nom: 'DJ Truc', courriel: 'dj@x.ca', places: 2 },
      { nom: 'Sans Courriel', courriel: null, places: 1 },
      { nom: 'Amie', courriel: null, places: 3 },
      { nom: 'Faux', courriel: null, places: 1 },
    ]);
  });
});

describe('la porte, liste partagee', () => {
  const C = 'c0000000-0000-4000-8000-000000000001';
  const liste: BilletDeLaListe[] = [
    { code: 'a'.repeat(24), type: 'Prevente', nom: 'Éloïse Tremblay', statut: 'valide', scanne: null, commande: C },
    { code: 'b'.repeat(24), type: 'Prevente', nom: 'Éloïse Tremblay', statut: 'valide', scanne: null, commande: C },
    { code: 'c'.repeat(23) + '1', type: 'Invité', nom: 'Marc Gagnon', statut: 'annule', scanne: null },
  ];
  it('cherche sans accent, par mots, ou par la fin du code', () => {
    expect(chercherDansListe(liste, 'eloise trem').map((b) => b.code)).toEqual(['a'.repeat(24), 'b'.repeat(24)]);
    expect(chercherDansListe(liste, 'ccc1').map((b) => b.nom)).toEqual(['Marc Gagnon']);
    expect(chercherDansListe(liste, '  ')).toEqual([]);
  });
  it('trouve les autres billets de la commande', () => {
    expect(billetsDeLaCommande(liste, 'a'.repeat(24)).map((b) => b.code)).toEqual(['b'.repeat(24)]);
  });
  it('annule une entree et compte par type', () => {
    const entre = scannerHorsReseau(liste, 'a'.repeat(24), 'P', '2027-01-01T23:00:00Z').liste;
    expect(compteParType(entre)).toEqual([{ type: 'Prevente', entres: 1, total: 2 }]);
    expect(compteParType(annulerHorsReseau(entre, 'a'.repeat(24)))).toEqual([{ type: 'Prevente', entres: 0, total: 2 }]);
  });
  it('fusionne les changements de la base sans perdre une entree pas encore envoyee', () => {
    const changes: BilletDeLaListe[] = [
      { code: 'b'.repeat(24), type: 'Prevente', nom: 'Éloïse Tremblay', statut: 'valide', scanne: '2027-01-01T23:01:00Z', par: 'Porte B', commande: C },
      { code: 'd'.repeat(24), type: 'Porte', nom: 'Porte', statut: 'valide', scanne: '2027-01-01T23:02:00Z' },
    ];
    const f = fusionnerListe(liste, changes, [{ code: 'a'.repeat(24), quand: '2027-01-01T23:00:00Z' }]);
    expect(f).toHaveLength(4);
    expect(f.find((b) => b.code === 'a'.repeat(24))?.scanne).toBe('2027-01-01T23:00:00Z');
    expect(f.find((b) => b.code === 'b'.repeat(24))?.par).toBe('Porte B');
    const g = fusionnerListe(f, [], [{ code: 'b'.repeat(24), quand: 'x', action: 'annule' }]);
    expect(g.find((b) => b.code === 'b'.repeat(24))?.scanne).toBeNull();
  });
});

describe('agenda', () => {
  it('ecrit un .ics de six heures, avec les virgules echappees', () => {
    const ics = icsDeLaSoiree({ titre: 'Nuit, longue', lieu: 'Newspeak', adresse: '1403 rue Sainte-Elisabeth', debut: '2027-01-10T03:00:00Z', lien: 'https://sonaa.ca/#/billet/x', uid: 'x' }, 0);
    expect(ics).toContain('DTSTART:20270110T030000Z');
    expect(ics).toContain('DTEND:20270110T090000Z');
    expect(ics).toContain('SUMMARY:Nuit\\, longue');
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR');
  });
});
