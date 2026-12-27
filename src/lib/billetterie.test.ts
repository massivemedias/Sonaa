import { describe, expect, it } from 'vitest';
import {
  annulerHorsReseau,
  billetsDeLaCommande,
  chercherDansListe,
  codeAutorisationValide,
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
  datesDeSerie,
  etatSigne,
  lienDePaiement,
  lienStripeExistant,
  lireEtatSigne,
  RETOUR_STRIPE_EXISTANT,
  lienDeSuivi,
  lireCodeLien,
  lireCommande,
  lireEvenement,
  scannerHorsReseau,
  signatureStripeValide,
  taxesIncluses,
  type BilletDeLaListe,
} from './billetterie.ts';

//ms comment : Identifier of an event for the tests
const EV = '11111111-2222-4333-8444-555555555555';
//ms comment : Identifier of a kind of ticket for the tests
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
    expect(lireCommande(base)).toEqual({
      evenement: EV,
      lignes: [{ type: TY, quantite: 2 }],
      nom: 'Ana',
      courriel: 'ana@exemple.ca',
      langue: 'fr',
      code: null,
      lien: null,
      reponses: [],
      infolettre: false,
      accepte: false,
    });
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
  it('lit le lien de suivi, les reponses, l infolettre, les conditions et les noms', () => {
    const c = lireCommande({
      ...base,
      lien: ' Radio-CISM ',
      reponses: [' oui ', 42, 'x'.repeat(600)],
      infolettre: true,
      accepte: true,
      lignes: [{ type: TY, quantite: 2, noms: [' Ana  B ', 7] }],
    });
    expect(c).toMatchObject({ lien: 'radio-cism', infolettre: true, accepte: true, lignes: [{ noms: ['Ana B', ''] }] });
    expect(c?.reponses).toEqual(['oui', '', 'x'.repeat(500)]);
  });
  it('refuse une ligne de plus de dix, mais accepte dix billets et un don', () => {
    expect(lireCommande({ ...base, lignes: [{ type: TY, quantite: 10 }, { type: EV, quantite: 1, prix: 500 }] })).not.toBeNull();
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

describe('lireEvenement, ce qui ressemble a Ticket Tailor', () => {
  const base = { titre: 'Soiree', ville: 'montreal', lieu: 'Newspeak', debut: '2027-01-10T22:00:00-05:00', types: [{ nom: 'Prevente', prix: 2000, quantite: 100 }] };
  it('lit extras, dons, questions, liens et reglages d achat', () => {
    const e = lireEvenement({
      ...base,
      capacite: 200,
      retenues: 20,
      statut: 'brouillon',
      publier_le: '2027-01-01T12:00:00Z',
      frais_acheteur: true,
      noms_par_billet: true,
      infolettre: true,
      conditions: '  18 ans et plus  ',
      message_achat: 'A samedi',
      types: [
        { nom: 'Prevente', prix: 2000, quantite: 100 },
        { nom: 'Vestiaire', prix: 300, quantite: 150, genre: 'extra' },
        { nom: 'Don au lieu', prix: 100, quantite: 1000, genre: 'don', places: 4, max: 6 },
      ],
      questions: [
        { libelle: 'Taille', genre: 'choix', choix: ['S', 'M', 'M', ''], obligatoire: true },
        { libelle: 'Allergies', genre: 'texte' },
      ],
      liens: [{ code: 'CISM', nom: 'Radio CISM' }],
    });
    expect(e).toMatchObject({
      retenues: 20,
      publier_le: '2027-01-01T12:00:00Z',
      frais_acheteur: true,
      noms_par_billet: true,
      infolettre: true,
      conditions: '18 ans et plus',
      message_achat: 'A samedi',
      types: [{ genre: 'billet' }, { genre: 'extra' }, { genre: 'don', prix_libre: true, places: 1, min: 1, max: 1 }],
      questions: [
        { libelle: 'Taille', genre: 'choix', choix: ['S', 'M'], obligatoire: true },
        { libelle: 'Allergies', genre: 'texte', choix: [], obligatoire: false },
      ],
      liens: [{ code: 'cism', nom: 'Radio CISM' }],
    });
  });
  it('ne programme la mise en vente que d un brouillon', () => {
    expect(lireEvenement({ ...base, statut: 'en_vente', publier_le: '2027-01-01T12:00:00Z' })).toMatchObject({ publier_le: null });
  });
  it('refuse un choix a une seule option, deux liens au meme code, trop de places retenues, un don seul', () => {
    expect(lireEvenement({ ...base, questions: [{ libelle: 'Taille', genre: 'choix', choix: ['S'] }] })).toBe('questions');
    expect(lireEvenement({ ...base, questions: Array.from({ length: 9 }, () => ({ libelle: 'Q' })) })).toBe('questions');
    expect(lireEvenement({ ...base, liens: [{ code: 'a1', nom: 'A' }, { code: 'A1', nom: 'B' }] })).toBe('liens');
    expect(lireEvenement({ ...base, liens: [{ code: 'x', nom: 'A' }] })).toBe('liens');
    expect(lireEvenement({ ...base, capacite: 50, retenues: 50 })).toBe('retenues');
    expect(lireEvenement({ ...base, publier_le: 'demain' })).toBe('publication');
    expect(lireEvenement({ ...base, types: [{ nom: 'Don', prix: 0, quantite: 10, genre: 'don' }] })).toBe('types');
  });
});

describe('liens de la billetterie', () => {
  const id = '11111111-2222-4333-8444-555555555555';
  it('le lien de paiement a la porte tient dans un code QR de version 4', () => {
    const l = lienDePaiement(id);
    expect(l).toBe('https://sonaa.ca/#/billets/p/11111111222243338444555555555555');
    expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(62);
  });
  it('le lien de suivi porte le code du promoteur', () => {
    expect(lienDeSuivi(id, 'cism')).toBe('https://sonaa.ca/#/billets/11111111222243338444555555555555?ref=cism');
    expect(lireCodeLien(' CISM ')).toBe('cism');
    expect(lireCodeLien('a')).toBeNull();
    expect(lireCodeLien('pas bon')).toBeNull();
  });
});

describe('datesDeSerie', () => {
  it('garde 22 h a Montreal quand l heure change', () => {
    /* 25 octobre 2026, 22 h a Montreal (heure d'ete, UTC-4) ; le 1er
       novembre, c'est l'heure normale (UTC-5). */
    const d = datesDeSerie('2026-10-26T02:00:00.000Z', 2, 7);
    expect(d).toEqual(['2026-11-02T03:00:00.000Z', '2026-11-09T03:00:00.000Z']);
  });
  it('rien pour une date illisible, au plus 52 dates', () => {
    expect(datesDeSerie('demain', 3, 7)).toEqual([]);
    expect(datesDeSerie('2027-01-10T03:00:00Z', 80, 1)).toHaveLength(52);
  });
});

describe('corpsSessionBillets', () => {
  it('sans courriel (vente a la porte) : Stripe le demande, et l abandon revient a la page de paiement', () => {
    const p = corpsSessionBillets({
      id: 'c2',
      evenement: EV,
      titre: 'Soiree',
      lignes: [{ nom: 'Porte', prix: 2500, quantite: 1 }],
      commission: 98,
      courriel: null,
      langue: 'en',
      compte: 'acct_123456',
      retour: 'https://sonaa.ca/#/billets/p/abc',
    });
    expect(p.has('customer_email')).toBe(false);
    expect(p.get('cancel_url')).toBe('https://sonaa.ca/#/billets/p/abc');
    expect(p.get('locale')).toBe('en');
  });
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
  it('ecrit genre, lien, infolettre, reponses et note', () => {
    const csv = csvExport([
      {
        code: 'c',
        type: 'Vestiaire',
        genre: 'extra',
        prix: 300,
        nom: 'Ana',
        courriel: 'a@b.ca',
        lien: 'cism',
        achete: null,
        statut: 'valide',
        scanne: null,
        scanne_par: null,
        infolettre: true,
        reponses: 'Taille: M',
        note: 'paye, dit "merci"',
      },
    ]);
    const [tete, ligne] = csv.trim().split('\n');
    expect(tete).toBe('code,type,genre,prix,acheteur,detenteur,courriel,source,code_promo,lien,achete,statut,scanne,scanne_par,infolettre,reponses,note');
    expect(ligne).toBe('c,Vestiaire,extra,3.00,Ana,Ana,a@b.ca,en_ligne,,cism,,valide,,,oui,Taille: M,"paye, dit ""merci"""');
  });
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
  it('laisse les extras hors du groupe : ils se remettent en main propre', () => {
    const avecExtra: BilletDeLaListe[] = [...liste, { code: 'e'.repeat(24), type: 'Vestiaire', nom: 'Éloïse Tremblay', statut: 'valide', scanne: null, commande: C, genre: 'extra' }];
    expect(billetsDeLaCommande(avecExtra, 'a'.repeat(24)).map((b) => b.code)).toEqual(['b'.repeat(24)]);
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

describe('un compte Stripe qui existe deja (OAuth)', () => {
  const membre = '0b8f2c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b';
  const maintenant = Date.UTC(2026, 11, 8, 19, 0, 0);

  it("l'adresse d'autorisation porte la plateforme, l'etat, le retour et le courriel", () => {
    const u = new URL(lienStripeExistant('ca_TEST123', 'etat-x', 'label@exemple.ca'));
    expect(u.origin + u.pathname).toBe('https://connect.stripe.com/oauth/authorize');
    expect(u.searchParams.get('response_type')).toBe('code');
    expect(u.searchParams.get('client_id')).toBe('ca_TEST123');
    expect(u.searchParams.get('scope')).toBe('read_write');
    expect(u.searchParams.get('state')).toBe('etat-x');
    expect(u.searchParams.get('redirect_uri')).toBe(RETOUR_STRIPE_EXISTANT);
    expect(u.searchParams.get('stripe_user[email]')).toBe('label@exemple.ca');
    expect(new URL(lienStripeExistant('ca_TEST123', 'e', null)).searchParams.has('stripe_user[email]')).toBe(false);
  });

  it("l'etat signe rend le membre, et seulement lui", async () => {
    const etat = await etatSigne(membre, 'secret-a', maintenant);
    expect(await lireEtatSigne(etat, 'secret-a', maintenant + 60_000)).toBe(membre);
    expect(await lireEtatSigne(etat, 'secret-b', maintenant)).toBeNull();
    const autre = etat.replace(membre, '1b8f2c1e-3a4d-4e5f-8a6b-7c8d9e0f1a2b');
    expect(await lireEtatSigne(autre, 'secret-a', maintenant)).toBeNull();
    const [m, exp, sig] = etat.split('.');
    expect(await lireEtatSigne(`${m}.${Number(exp) + 3600}.${sig}`, 'secret-a', maintenant)).toBeNull();
  });

  it("l'etat perime au bout de quinze minutes", async () => {
    const etat = await etatSigne(membre, 'secret-a', maintenant);
    expect(await lireEtatSigne(etat, 'secret-a', maintenant + 14 * 60_000)).toBe(membre);
    expect(await lireEtatSigne(etat, 'secret-a', maintenant + 16 * 60_000)).toBeNull();
  });

  it('refuse un etat absent ou mal forme', async () => {
    expect(await lireEtatSigne(null, 'secret-a', maintenant)).toBeNull();
    expect(await lireEtatSigne('', 'secret-a', maintenant)).toBeNull();
    expect(await lireEtatSigne('pas-un-etat', 'secret-a', maintenant)).toBeNull();
    expect(await lireEtatSigne(await etatSigne(membre, 'secret-a', maintenant), '', maintenant)).toBeNull();
  });

  it("reconnait un code d'autorisation de Stripe", () => {
    expect(codeAutorisationValide('ac_Ab12Cd34Ef56Gh78')).toBe(true);
    expect(codeAutorisationValide('ac_court')).toBe(false);
    expect(codeAutorisationValide('acct_Ab12Cd34Ef56Gh78')).toBe(false);
    expect(codeAutorisationValide(null)).toBe(false);
  });
});
