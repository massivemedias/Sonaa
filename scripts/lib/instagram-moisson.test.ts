import { describe, expect, it } from 'vitest';
import { choisirIdentifiant, identifiantsDeLaPage, ressembleAuNom } from './instagram-moisson.ts';
import { identifiantDepuisAdresse, identifiantValable, instagramEnPlusDuSite, siteEstInstagram } from '../../src/lib/instagram-lieux.ts';

//ms comment : Checks how an Instagram account is read
describe('identifiantDepuisAdresse', () => {
  it('lit les formes courantes', () => {
    expect(identifiantDepuisAdresse('https://www.instagram.com/systeme.mtl/')).toBe('systeme.mtl');
    expect(identifiantDepuisAdresse('https://instagram.com/CabaretBerlinMTL')).toBe('cabaretberlinmtl');
    expect(identifiantDepuisAdresse('https://www.instagram.com/newcitygas/?hl=fr')).toBe('newcitygas');
    expect(identifiantDepuisAdresse('https://instagr.am/stereo_mtl')).toBe('stereo_mtl');
  });
  it('refuse ce qui n\'est pas un compte', () => {
    expect(identifiantDepuisAdresse('https://www.instagram.com/p/C1abc/')).toBeNull();
    expect(identifiantDepuisAdresse('https://www.instagram.com/explore/tags/techno/')).toBeNull();
    expect(identifiantDepuisAdresse('https://ra.co/clubs/1234')).toBeNull();
    expect(identifiantDepuisAdresse('javascript:alert(1)')).toBeNull();
  });
});

describe('identifiantValable', () => {
  it('suit les regles d\'Instagram', () => {
    expect(identifiantValable('bar_oriente')).toBe(true);
    expect(identifiantValable('fin.')).toBe(false);
    expect(identifiantValable('a..b')).toBe(false);
    expect(identifiantValable('reel')).toBe(false);
    expect(identifiantValable('x'.repeat(31))).toBe(false);
  });
});

describe('identifiantsDeLaPage', () => {
  it('compte les liens et ignore les publications', () => {
    const html = `
      <a href="https://www.instagram.com/stereo_mtl/">IG</a>
      <a href="https://instagram.com/stereo_mtl">IG</a>
      <a href="https://www.instagram.com/p/XYZ/">post</a>
      <a href="https://www.instagram.com/dj.invite">dj</a>
      <script>{"url":"https:\\/\\/www.instagram.com\\/stereo_mtl\\/"}</script>`;
    expect(identifiantsDeLaPage(html)).toEqual(['stereo_mtl', 'dj.invite']);
  });
});

describe('choisirIdentifiant', () => {
  it('prefere le compte qui ressemble au nom du lieu', () => {
    const html = 'instagram.com/artiste1 instagram.com/artiste1 instagram.com/artiste1 instagram.com/newcitygas';
    expect(choisirIdentifiant(html, 'New City Gas')).toBe('newcitygas');
  });
  it('prend le plus frequent a defaut', () => {
    expect(choisirIdentifiant('instagram.com/abc instagram.com/abc instagram.com/xyz', 'Le Lieu')).toBe('abc');
  });
  it('rend null sans lien', () => {
    expect(choisirIdentifiant('<html></html>', 'Rien')).toBeNull();
  });
});

describe('ressembleAuNom', () => {
  it('ignore les accents et les petits mots', () => {
    expect(ressembleAuNom('lentrepot.montpellier', 'L’Entrepôt')).toBe(true);
    expect(ressembleAuNom('societe_electrique', 'Le Bar')).toBe(false);
  });
});

describe('instagramEnPlusDuSite', () => {
  it('ne double pas un site qui est deja Instagram', () => {
    expect(instagramEnPlusDuSite({ id: 'x', site: 'https://www.instagram.com/systeme.mtl/' })).toBeNull();
    expect(siteEstInstagram('https://www.instagram.com/systeme.mtl/')).toBe(true);
    expect(siteEstInstagram('https://systeme.ca')).toBe(false);
  });
  it('rend null sans compte connu', () => {
    expect(instagramEnPlusDuSite({ id: 'inconnu-du-fichier', site: 'https://exemple.ca' })).toBeNull();
  });
});
