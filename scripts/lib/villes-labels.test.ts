/* LES LECTURES DE LIEU DE LA COMPLETION DES VILLES. Voir villes-labels.ts. */

import { describe, expect, it } from 'vitest';
import { choisirVille, lieuxDuContact, lieuxDuTexte, paysDuTexte, type Localite } from './villes-labels.ts';

//ms comment : Names of the candidates
const noms = (c: readonly { nom: string }[]): string[] => c.map((x) => x.nom);

//ms comment : Makes a town for the tests
const loc = (id: string, nom: string, pop: number, iso: string): Localite => ({ id, fr: nom, en: nom, lat: 0, lng: 0, pop, iso });

describe('les lieux d une adresse de contact', () => {
  it('trouve la ville a cote du code postal et ecarte les courriels', () => {
    const c = lieuxDuContact('Kompakt\r\nWerderstrasse 15-19\r\n50672 Köln\r\nGermany\r\ninfo@kompakt.fm');
    expect(noms(c)).toContain('Köln');
    expect(c.find((x) => x.nom === 'Köln')?.force).toBe(2);
    expect(noms(c).some((n) => n.includes('@'))).toBe(false);
  });

  it('ne prend pas un nom de rue pour une ville', () => {
    const c = noms(lieuxDuContact('12 London Road\nBrighton BN1 4JF\nUK'));
    expect(c).toContain('Brighton');
    expect(c).not.toContain('London');
    expect(noms(lieuxDuContact('15 rue de Lyon\n75012 Paris'))).not.toContain('Lyon');
  });

  it('reprend la casse d une ville en capitales et laisse tomber les sigles', () => {
    const c = noms(lieuxDuContact('PO BOX 123\nLONDON E8 2AA\nUK'));
    expect(c).toContain('London');
    expect(c).not.toContain('UK');
    expect(c).not.toContain('Box');
  });

  it('garde les liaisons d un nom compose', () => {
    expect(noms(lieuxDuContact('NE1 4XF Newcastle upon Tyne'))).toContain('Newcastle upon Tyne');
  });
});

describe('les lieux d une presentation', () => {
  it('lit « based in » et « -based », du nom le plus long au plus court', () => {
    expect(noms(lieuxDuTexte('Electronic label based in New York City, run by two DJs.'))).toEqual(['New York City', 'New York']);
    expect(noms(lieuxDuTexte('A Leeds-based imprint for broken beat.'))).toContain('Leeds');
  });

  it('lit les tournures francaises', () => {
    expect(noms(lieuxDuTexte('Sub Rosa est une maison de disques basée à Bruxelles, fondée en 1984.'))).toContain('Bruxelles');
  });

  it('ignore une ville citee au passage', () => {
    expect(lieuxDuTexte('Remixes by a Berlin producer and a Paris duo.')).toEqual([]);
  });
});

describe('les pieges des adresses', () => {
  const villes = new Map<string, Localite[]>([
    ['New York', [{ ...loc('5128581', 'New York', 8_800_000, 'US'), region: 'NY' }]],
    ['York', [loc('2633352', 'York', 156_000, 'GB'), { ...loc('4562407', 'York', 44_000, 'US'), region: 'PA' }]],
    [
      'Springfield',
      [
        { ...loc('4409896', 'Springfield', 170_000, 'US'), region: 'MO', lat: 37.2153, lng: -93.2982 },
        { ...loc('4525353', 'Springfield', 58_000, 'US'), region: 'OH', lat: 39.9242, lng: -83.8088 },
      ],
    ],
  ]);

  it('ne prend pas « York » dans « New York »', () => {
    const c = lieuxDuContact('161 West 54th Street Suite 401\nNew York NY 10019');
    expect(choisirVille(c, villes, 'GB')).toBeNull();
    expect(choisirVille(c, villes, 'US')?.localite.id).toBe('5128581');
  });

  it('departage les homonymes americains par l Etat ecrit sur la ligne', () => {
    const c = lieuxDuContact('Dungeons Deep Records\nPO Box 255\nSpringfield, Ohio 45501\nUSA');
    expect(choisirVille(c, villes, 'US')?.localite.id).toBe('4525353');
  });

  it('prend la premiere adresse d une fiche, pas la plus peuplee', () => {
    const villesBe = new Map<string, Localite[]>([
      ['Zoersel', [{ ...loc('2783310', 'Zoersel', 22_000, 'BE'), lat: 51.2683, lng: 4.7128 }]],
      ['Deurne', [{ ...loc('2802031', 'Deurne', 78_000, 'BE'), lat: 51.2193, lng: 4.4658 }]],
    ]);
    const c = lieuxDuContact('Byte Records\nSchriekbos 105\nB-2980 Zoersel\nBelgium\n\nPaulus Beyestraat 39\nB-2100 Deurne\nBelgium');
    expect(choisirVille(c, villesBe, 'BE')?.localite.id).toBe('2783310');
  });

  it('lit « Quebec » seul dans une adresse comme la province', () => {
    expect(noms(lieuxDuContact('1736, Dublin\nInverness, G0S 1K0\nQuebec, Canada'))).not.toContain('Quebec');
    expect(noms(lieuxDuTexte('Psychill label based in Quebec, Canada.'))).not.toContain('Quebec');
    expect(noms(lieuxDuTexte('Label based in Quebec City since 2001.'))).toContain('Quebec City');
  });
});

describe('les mots qui ne sont pas des villes', () => {
  it('ecarte un mois, un point cardinal seul et un immeuble', () => {
    expect(noms(lieuxDuContact('Current in March, 2009\nBIG LIFE MANAGEMENT'))).not.toContain('March');
    const rue = noms(lieuxDuContact('734 North Old World 3rd Street #59\nMilwaukee, WI 53203'));
    expect(rue).not.toContain('North');
    expect(rue).toContain('Milwaukee');
    expect(noms(lieuxDuContact('1F Sakura Bld.\n4-9-2 Minamisenba Chuoku\nOsaka'))).not.toContain('Sakura');
    expect(noms(lieuxDuContact('Unit 25 Shaftesbury Centre\n85 Barlby Road, London W10 6BN'))).not.toContain('Shaftesbury');
  });

  it('garde « New York » meme si « New » seul ne compte pas', () => {
    expect(noms(lieuxDuContact('New York NY 10019'))).toContain('New York');
    expect(noms(lieuxDuContact('New York NY 10019'))).not.toContain('New');
  });

  it('ne prend pas un Etat pour la ville du meme nom', () => {
    const villes = new Map<string, Localite[]>([['Oregon', [{ ...loc('5165418', 'Oregon', 20_000, 'US'), region: 'OH' }]]]);
    expect(choisirVille([{ nom: 'Oregon', rang: 2, force: 1 }], villes, 'US')).toBeNull();
  });

  it('rend un quartier a sa grande ville nommee dans la meme adresse', () => {
    const tokyo = { ...loc('1850147', 'Tokyo', 8_300_000, 'JP'), lat: 35.6895, lng: 139.6917 };
    const mejiro = { ...loc('10866030', 'Mejiro', 14_000, 'JP'), lat: 35.7206, lng: 139.7066 };
    const villes = new Map<string, Localite[]>([['Mejiro', [mejiro]], ['Tokyo', [tokyo]]]);
    const r = choisirVille(lieuxDuContact('Maison Mejiro 102\nShinjuku-ku, Tokyo 161-0033'), villes, 'JP');
    expect(r?.localite.id).toBe('1850147');
  });

  it('ne lit pas le nom du label comme un lieu', () => {
    const c = noms(lieuxDuContact('Orange Mountain Music\n2 Captains Walk\nEast Hampton\nNY 11937', 'Orange Mountain Music'));
    expect(c).not.toContain('Orange');
    expect(c).toContain('East Hampton');
  });

  it('prend l Etat ecrit seul sur la ligne suivante', () => {
    const c = lieuxDuContact('513b 36th Street\nUnion City\nNJ 07087\nUSA');
    expect(c.find((x) => x.nom === 'Union City')?.regions).toEqual(['NJ']);
  });

  it('lit la ville apres une rue anglaise et ecarte la calle abregee', () => {
    const lot49 = noms(lieuxDuContact('Unit 228 Kingspark Business Centre, 152-178 Kingston Road New Malden Surrey KT3 3ST'));
    expect(lot49).toContain('New Malden');
    expect(lot49).not.toContain('Kingston');
    expect(noms(lieuxDuContact('C/Cardona 32, Entlo 2a.\n08241 Manresa (Barcelona)'))).not.toContain('Cardona');
  });

  it('fait passer la ville avant la province entre parentheses', () => {
    const villes = new Map<string, Localite[]>([
      ['Manresa', [loc('3117533', 'Manresa', 76_000, 'ES')]],
      ['Barcelona', [{ ...loc('3128760', 'Barcelona', 1_600_000, 'ES'), lat: 41.38, lng: 2.17 }]],
    ]);
    const r = choisirVille(lieuxDuContact('Sadden Music S.L\nC/Cardona 32\n08241 Manresa (Barcelona)\nSpain'), villes, 'ES');
    expect(r?.localite.id).toBe('3117533');
  });
});

describe('les ambiguites', () => {
  it('ecarte un nom de pays et un intitule de formulaire', () => {
    const villes = new Map<string, Localite[]>([['Greece', [{ ...loc('5118226', 'Greece', 96_000, 'US'), region: 'NY' }]]]);
    expect(choisirVille([{ nom: 'Greece', rang: 2, force: 1 }], villes, 'US')).toBeNull();
    expect(noms(lieuxDuContact('Name: Jean\nB-5000 Namur'))).not.toContain('Name');
  });

  it('refuse une petite homonyme quand la grande ville est ailleurs', () => {
    const villes = new Map<string, Localite[]>([
      ['London', [loc('2643743', 'London', 8_900_000, 'GB'), { ...loc('4298960', 'London', 8_000, 'US'), region: 'KY' }]],
    ]);
    expect(choisirVille([{ nom: 'London', rang: 1, force: 2 }], villes, 'US')).toBeNull();
    expect(choisirVille([{ nom: 'London', rang: 1, force: 2, regions: ['KY'] }], villes, 'US')?.localite.id).toBe('4298960');
  });

  it('exige l Etat ecrit et prefere le nom principal a un ancien nom', () => {
    const villes = new Map<string, Localite[]>([
      ['Hollywood', [{ ...loc('4158928', 'Hollywood', 150_000, 'US'), region: 'FL' }]],
      [
        'Northampton',
        [
          { ...loc('5178127', 'Allentown', 120_000, 'US'), region: 'PA' },
          { ...loc('4945588', 'Northampton', 29_000, 'US'), region: 'MA', exact: true },
        ],
      ],
    ]);
    expect(choisirVille([{ nom: 'Hollywood', rang: 1, force: 2, regions: ['CA'] }], villes, 'US')).toBeNull();
    expect(choisirVille([{ nom: 'Northampton', rang: 2, force: 1 }], villes, 'US')?.localite.id).toBe('4945588');
  });
});

describe('un label sans pays', () => {
  it('prend le pays que son adresse ecrit', () => {
    expect(paysDuTexte('PO BOX 57090\nVancouver, British Columbia V5K 5G6\nCanada')).toBe('CA');
    expect(paysDuTexte('Plaistow Lane, Bromley\nKent, BR1 3TP, England')).toBe('GB');
    expect(paysDuTexte('info@label.com')).toBeNull();
  });

  it('refuse un nom porte par deux pays sans ecart net', () => {
    const villes = new Map<string, Localite[]>([
      ['Hanover', [loc('2910831', 'Hannover', 515_000, 'DE'), { ...loc('4357340', 'Hanover', 15_000, 'US'), exact: true }]],
      ['Vancouver', [loc('6173331', 'Vancouver', 600_000, 'CA'), loc('5814616', 'Vancouver', 190_000, 'US')]],
    ]);
    expect(choisirVille([{ nom: 'Hanover', rang: 1, force: 2 }], villes, null)).toBeNull();
    expect(choisirVille([{ nom: 'Vancouver', rang: 1, force: 2 }], villes, null)).toBeNull();
    expect(choisirVille([{ nom: 'Vancouver', rang: 1, force: 2 }], villes, 'CA')?.localite.id).toBe('6173331');
  });
});

describe('le choix de la ville', () => {
  const localites = new Map<string, Localite[]>([
    ['London', [loc('Q84', 'Londres', 8_800_000, 'GB'), loc('Q92561', 'London', 420_000, 'CA')]],
    ['Hackney', [loc('Q205679', 'Hackney', 280_000, 'GB')]],
    ['Box', [loc('Q2462', 'Box', 3_000, 'GB')]],
    ['Portland', [loc('Q6106', 'Portland', 650_000, 'US'), loc('Q49184', 'Portland', 68_000, 'US')]],
  ]);

  it('prend la plus peuplee dans le pays du label', () => {
    expect(choisirVille([{ nom: 'London', rang: 1, force: 2 }], localites, 'CA')?.localite.id).toBe('Q92561');
    expect(choisirVille([{ nom: 'Portland', rang: 3, force: 1 }], localites, 'US')?.localite.id).toBe('Q6106');
  });

  it('prefere la ligne au code postal, puis la ville a son quartier', () => {
    const r = choisirVille(
      [
        { nom: 'Hackney', rang: 1, force: 2 },
        { nom: 'London', rang: 1, force: 2 },
      ],
      localites,
      'GB'
    );
    expect(r?.localite.id).toBe('Q84');
  });

  it('ecarte un hameau et une ville d un autre pays', () => {
    expect(choisirVille([{ nom: 'Box', rang: 1, force: 2 }], localites, 'GB')).toBeNull();
    expect(choisirVille([{ nom: 'Portland', rang: 1, force: 2 }], localites, 'GB')).toBeNull();
  });

  it('une source plus sure passe devant une plus peuplee', () => {
    const r = choisirVille(
      [
        { nom: 'London', rang: 3, force: 1 },
        { nom: 'Hackney', rang: 1, force: 2 },
      ],
      localites,
      'GB'
    );
    expect(r?.localite.id).toBe('Q205679');
  });
});
