/* LA TRADUCTION CHEMIN VERS ANCRE, ET SURTOUT CE QU'ELLE NE DOIT PLUS TIRER.
 *
 * Ce test existe pour une raison mesuree le 21 septembre 2026 : `chemins.ts`
 * importait le corpus, et comme `main.tsx` l'appelle au demarrage, 1254 Ko
 * entraient dans le bundle d'entree de chaque page. La table est desormais
 * generee au build. Le test verifie que la traduction est juste ET que les
 * anciennes adresses continuent de repondre. */

import { describe, expect, it } from 'vitest';
import {
  ancreDe,
  ancreSuperflue,
  cheminAligne,
  cheminDansLangue,
  cheminDuHash,
  hashDuChemin,
  langueDeLAdresse,
  langueDuChemin,
  slug,
} from './chemins.ts';

//ms comment : Checks how the addresses of the pages are made
describe('slug', () => {
  it('met en minuscules, retire les accents et joint par un tiret', () => {
    expect(slug('Dub Techno')).toBe('dub-techno');
    expect(slug('Électro')).toBe('electro');
    expect(slug('Drum & Bass')).toBe('drum-et-bass');
  });
});

describe('hashDuChemin', () => {
  it('traduit un genre et une famille', () => {
    expect(hashDuChemin('/styles/techno/dub-techno/')).toMatch(/^#\/parcourir\/\d+\/\d+$/);
    expect(hashDuChemin('/styles/techno/')).toMatch(/^#\/parcourir\/\d+$/);
    expect(hashDuChemin('/styles/')).toBe('#/parcourir');
  });

  it('accepte un chemin sans barre finale', () => {
    expect(hashDuChemin('/styles/techno/dub-techno')).toBe(hashDuChemin('/styles/techno/dub-techno/'));
  });

  it('traduit les soirees, avec ou sans ville et sans identifiant', () => {
    expect(hashDuChemin('/soirees/montreal-ca/')).toBe('#/calendrier?city=montreal-ca');
    expect(hashDuChemin('/clubs/berlin-de/')).toBe('#/clubs?city=berlin-de');
    expect(hashDuChemin('/en/clubs/berlin-de/')).toBe('#/clubs?city=berlin-de');
    expect(hashDuChemin('/festivals/2027/pays-bas/')).toBe('#/clubs?type=festival&pays2027=NL');
    expect(hashDuChemin('/en/festivals/2027/july/')).toBe('#/clubs?type=festival&mois2027=2027-07');
    expect(cheminDansLangue('/festivals/2027/pays-bas/', 'en')).toBe('/en/festivals/2027/netherlands/');
    expect(cheminDansLangue('/en/festivals/2027/july/', 'fr')).toBe('/festivals/2027/juillet/');
    expect(cheminDuHash('#/clubs?type=festival&pays2027=NL', 'en')).toBe('/en/festivals/2027/netherlands/');
    expect(cheminDuHash('#/clubs?type=festival&mois2027=2027-07', 'fr')).toBe('/festivals/2027/juillet/');
    expect(hashDuChemin('/soirees/montreal-ca/techno/')).toBe('#/calendrier?city=montreal-ca&famille=techno');
    expect(hashDuChemin('/soirees/')).toBe('#/calendrier');
    expect(hashDuChemin('/emplois/montreal-ca/')).toBe('#/');
    expect(hashDuChemin('/en/emplois/montreal-ca/')).toBe('#/');
  });

  /* LES ANCIENNES ADRESSES SONT DANS DES LIENS PARTAGES ET DANS L'INDEX DE
     GOOGLE : elles doivent repondre tant que ces liens existent. */
  it('traduit la liste des labels et la page d un label', () => {
    expect(hashDuChemin('/labels/')).toBe('#/labels');
    expect(hashDuChemin('/labels/f-communications/')).toBe('#/labels/f-communications');
    expect(hashDuChemin('/labels/f-communications')).toBe('#/labels/f-communications');
  });

  it('ouvre Tracks par ses trois noms, et garde les adresses des mixtapes', () => {
    for (const nom of ['/tracks/', '/mixtapes/', '/sons/']) expect(hashDuChemin(nom)).toBe('#/tracks');
    const id = '221c6aaa-b5e8-4879-bcb6-b638086ebcaa';
    expect(hashDuChemin(`/sons/${id}/`)).toBe(`#/mixtapes/${id}`);
    expect(hashDuChemin(`/mixtapes/${id}/`)).toBe(`#/mixtapes/${id}`);
    expect(hashDuChemin(`/tracks/${id}/`)).toBe(`#/tracks/${id}`);
  });

  it('traduit les pages ouvertes depuis', () => {
    expect(hashDuChemin('/tracks/')).toBe('#/tracks');
    expect(hashDuChemin('/panier/')).toBe('#/panier');
    expect(hashDuChemin('/conditions/')).toBe('#/conditions');
    expect(hashDuChemin('/news/')).toBe('#/news');
    expect(hashDuChemin('/news/marques/')).toBe('#/news/marques');
    expect(hashDuChemin('/news/marques/elektron/')).toBe('#/news/marques/elektron');
    expect(hashDuChemin('/news/marques/elektron/analog-rytm/')).toBe('#/news/marques/elektron/analog-rytm');
    expect(hashDuChemin('/news/marques/elektron/analog-rytm')).toBe('#/news/marques/elektron/analog-rytm');
  });

  it('rend null pour un chemin qui n est pas du site', () => {
    expect(hashDuChemin('/rien/du/tout/')).toBeNull();
    expect(hashDuChemin('/')).toBeNull();
  });

  it('lit la langue dans le prefixe et traduit quand meme', () => {
    expect(langueDuChemin('/en/styles/techno/')).toBe('en');
    expect(langueDuChemin('/styles/techno/')).toBe('fr');
    expect(hashDuChemin('/en/styles/techno/dub-techno/')).toBe(hashDuChemin('/styles/techno/dub-techno/'));
  });
});

/* LE LIEN COPIE DANS LA BARRE EST CELUI QU'ON COLLE SUR FACEBOOK, qui ne lit
   pas l'ancre. Le 27 octobre 2026, sonaa.ca/#/mixtapes/<id> y montrait
   l'accueil au lieu de la mixtape. */
describe('cheminDuHash', () => {
  const id = '0fc7a483-fbd6-4662-8086-90f609574969';

  it('donne la page d une mixtape, meme par l ancienne ancre', () => {
    expect(cheminDuHash(`#/mixtapes/${id}`)).toBe(`/mixtapes/${id}/`);
    expect(cheminDuHash(`#/mixtapes/${id}?t=120`)).toBe(`/mixtapes/${id}/`);
    expect(cheminDuHash(`#/sets/${id}`)).toBe(`/mixtapes/${id}/`);
    expect(cheminDuHash(`#/tracks/${id}`)).toBe(`/tracks/${id}/`);
    for (const nom of ['#/tracks', '#/tracks?type=morceaux', '#/mixtapes', '#/sets']) expect(cheminDuHash(nom)).toBe('/tracks/');
  });

  it('donne la page publique d un artiste', () => {
    const compte = '9b2f6c1e-3d4a-4f5b-8c7d-1e2f3a4b5c6d';
    expect(cheminDuHash(`#/mixtapes/a/${compte}`)).toBe(`/artistes/${compte}/`);
    expect(hashDuChemin(`/artistes/${compte}/`)).toBe(`#/mixtapes/a/${compte}`);
  });

  it('refait le chemin d un style a partir de son ancre', () => {
    const genre = hashDuChemin('/styles/techno/dub-techno/') ?? '';
    const famille = hashDuChemin('/styles/techno/') ?? '';
    expect(cheminDuHash(genre)).toBe('/styles/techno/dub-techno/');
    expect(cheminDuHash(famille)).toBe('/styles/techno/');
    expect(cheminDuHash('#/parcourir')).toBe('/styles/');
  });

  it('fait l aller retour avec hashDuChemin', () => {
    for (const chemin of [
      '/festivals/',
      '/festivals/igloofest/',
      '/clubs/berlin-de/berghain-berlin/',
      '/labels/',
      '/labels/f-communications/',
      '/news/',
      '/news/marques/elektron/analog-rytm/',
      '/tracks/',
      '/mentions/',
      '/annoncer/',
      '/studio/',
      '/studio/daw-gratuit-mac-windows/',
      '/studio/famille/synthes/',
      '/studio/plugin/drum-box/',
    ]) {
      expect(cheminDuHash(hashDuChemin(chemin) ?? '')).toBe(chemin);
    }
  });

  it('traduit les pages SEO Sonaa Studio en francais et en anglais', () => {
    expect(hashDuChemin('/en/studio/free-daw-mac-windows/')).toBe('#/studio/guide/daw-gratuit');
    expect(hashDuChemin('/studio/daw-gratuit-mac-windows/')).toBe('#/studio/guide/daw-gratuit');
    expect(hashDuChemin('/en/studio/famille/batteries/')).toBe('#/studio/famille/batteries');
    expect(hashDuChemin('/en/studio/plugin/drum-box/')).toBe('#/studio/plugin/drum-box');
    expect(hashDuChemin('/studio/aide/')).toBe('#/studio/aide');
    expect(hashDuChemin('/en/studio/help/')).toBe('#/studio/aide');
    expect(hashDuChemin('/en/studio/get/')).toBe('#/studio/obtenir');
    expect(hashDuChemin('/studio/premiere-track/')).toBe('#/studio/morceau');
    expect(hashDuChemin('/studio/premier-morceau/')).toBe('#/studio/morceau');
    expect(cheminDuHash('#/studio/morceau')).toBe('/studio/premiere-track/');
    expect(hashDuChemin('/en/studio/first-track/')).toBe('#/studio/morceau');
    expect(cheminDuHash('#/studio/morceau', 'en')).toBe('/en/studio/first-track/');
    expect(cheminDansLangue('/studio/premiere-track/', 'en')).toBe('/en/studio/first-track/');
    expect(cheminDansLangue('/studio/premier-morceau/', 'en')).toBe('/en/studio/first-track/');
    expect(cheminDuHash('#/studio/obtenir')).toBe('/studio/obtenir/');
    expect(cheminAligne('#/studio/aide', '/en/studio/help/')).toBe('/en/studio/help/');
    expect(ancreSuperflue('#/studio/aide', '/en/studio/help/')).toBe(true);
    expect(cheminDuHash('#/studio/aide', 'en')).toBe('/en/studio/help/');
    expect(cheminDansLangue('/studio/obtenir/', 'en')).toBe('/en/studio/get/');
    expect(cheminDansLangue('/en/studio/help/', 'fr')).toBe('/studio/aide/');
    expect(hashDuChemin('/studio/famille/inexistante/')).toBeNull();
    expect(hashDuChemin('/studio/plugin/inexistant/')).toBeNull();
    expect(cheminDuHash('#/studio/guide/daw-gratuit')).toBe('/studio/daw-gratuit-mac-windows/');
    expect(cheminAligne('#/studio/guide/daw-gratuit', '/en/studio/free-daw-mac-windows/')).toBe('/en/studio/free-daw-mac-windows/');
  });

  it('rend la racine pour le calendrier et pour une ancre sans page', () => {
    expect(cheminDuHash('#/calendrier?city=montreal-ca')).toBe('/');
    expect(cheminDuHash('#/calendrier?city=montreal-ca&famille=techno')).toBe('/soirees/montreal-ca/techno/');
    expect(cheminDuHash('#/calendrier?city=montreal-ca&famille=techno', 'en')).toBe('/en/soirees/montreal-ca/techno/');
    expect(cheminDuHash('#/clubs?city=berlin-de')).toBe('/clubs/berlin-de/');
    expect(cheminDuHash('#/clubs')).toBe('/clubs/');
    expect(cheminDuHash('#/calendrier/')).toBe('/');
    expect(cheminDuHash('#/calendrier/?city=montreal-ca&famille=techno')).toBe('/soirees/montreal-ca/techno/');
    expect(cheminDuHash('#/calendrier/?city=berlin-de', 'en')).toBe('/en/soirees/berlin-de/');
    expect(cheminDuHash('#/clubs/')).toBe('/clubs/');
    expect(cheminDuHash('#/clubs/?city=berlin-de')).toBe('/clubs/berlin-de/');
    expect(cheminDuHash('#/clubs/?type=festival')).toBe('/festivals/');
    expect(cheminDuHash('#/profil/xyz')).toBe('/');
    expect(cheminDuHash('')).toBe('/');
  });
});

describe('cheminAligne', () => {
  const id = '0fc7a483-fbd6-4662-8086-90f609574969';

  it('met le chemin de la mixtape quand on y arrive depuis l accueil', () => {
    expect(cheminAligne(`#/mixtapes/${id}`, '/')).toBe(`/mixtapes/${id}/`);
    expect(cheminAligne(`#/mixtapes/${id}`, '/styles/techno/')).toBe(`/mixtapes/${id}/`);
  });

  it('garde un chemin qui mene deja a la meme page', () => {
    expect(cheminAligne(`#/mixtapes/${id}`, `/sons/${id}/`)).toBe(`/sons/${id}/`);
    const genre = hashDuChemin('/styles/techno/dub-techno/') ?? '';
    expect(cheminAligne(genre, '/en/styles/techno/dub-techno/')).toBe('/en/styles/techno/dub-techno/');
    expect(cheminAligne('#/calendrier?city=montreal-ca', '/soirees/montreal-ca/123/')).toBe('/soirees/montreal-ca/123/');
    expect(cheminAligne('', '/')).toBe('/');
    expect(cheminAligne('', '/page/inconnue/')).toBe('/page/inconnue/');
  });

  it('revient a la racine en quittant une page qui a un chemin', () => {
    expect(cheminAligne('#/calendrier', `/mixtapes/${id}/`)).toBe('/');
    expect(cheminAligne('#/profil/xyz', '/labels/')).toBe('/');
  });

  it('garde le prefixe /en/ pendant la navigation en anglais', () => {
    expect(cheminDuHash('#/studio/plugin/bass', 'en')).toBe('/en/studio/plugin/bass/');
    expect(cheminDuHash('#/studio/guide/daw-gratuit', 'en')).toBe('/en/studio/free-daw-mac-windows/');
    expect(cheminDuHash('#/calendrier?city=montreal-ca', 'en')).toBe('/en/soirees/montreal-ca/');
    expect(cheminDuHash('#/tracks', 'en')).toBe('/en/');
    expect(cheminAligne('#/studio/plugin/bass', '/en/studio/', 'en')).toBe('/en/studio/plugin/bass/');
    expect(cheminAligne('#/studio/guide/daw-gratuit', '/en/studio/plugin/bass/', 'en')).toBe('/en/studio/free-daw-mac-windows/');
    expect(cheminAligne('', '/', 'en')).toBe('/');
  });
});

//ms comment : Checks URL-imposed language and twin path conversion
describe('langueDeLAdresse et cheminDansLangue', () => {
  it('impose la langue des adresses de contenu et laisse la racine nue au navigateur', () => {
    expect(langueDeLAdresse('/', '')).toBeNull();
    expect(langueDeLAdresse('/', '#/')).toBeNull();
    expect(langueDeLAdresse('/', '#/accueil')).toBeNull();
    expect(langueDeLAdresse('/studio/plugin/bass/', '')).toBe('fr');
    expect(langueDeLAdresse('/styles/techno/dub-techno/', '')).toBe('fr');
    expect(langueDeLAdresse('/en/', '')).toBe('en');
    expect(langueDeLAdresse('/en/studio/plugin/bass/', '')).toBe('en');
    expect(langueDeLAdresse('/', '#/labels/warp-records')).toBe('fr');
  });

  it('calcule la page jumelle entre francais et anglais', () => {
    expect(cheminDansLangue('/studio/plugin/bass/', 'en')).toBe('/en/studio/plugin/bass/');
    expect(cheminDansLangue('/en/studio/plugin/bass/', 'fr')).toBe('/studio/plugin/bass/');
    expect(cheminDansLangue('/studio/daw-gratuit-mac-windows/', 'en')).toBe('/en/studio/free-daw-mac-windows/');
    expect(cheminDansLangue('/en/studio/free-daw-mac-windows/', 'fr')).toBe('/studio/daw-gratuit-mac-windows/');
    expect(cheminDansLangue('/tracks/', 'en')).toBe('/en/');
    expect(cheminDansLangue('/soirees/montreal-ca/12345678-1234-1234-1234-1234567890ab/', 'en')).toBe('/en/');
  });
});

describe('les pages de Sonaa Studio, sans ancre dans la barre', () => {
  it('retire l ancre que le chemin redonne, et seulement celle-la', () => {
    expect(ancreSuperflue('#/studio', '/studio/')).toBe(true);
    expect(ancreSuperflue('#/studio', '/en/studio/')).toBe(true);
    expect(ancreSuperflue('#/studio/plugin/drum-box', '/studio/plugin/drum-box/')).toBe(true);
    expect(ancreSuperflue('#/studio/synthes', '/studio/')).toBe(false);
    expect(ancreSuperflue('#/studio/stop/0fc7a483-fbd6-4662-8086-90f609574969', '/studio/')).toBe(false);
    expect(ancreSuperflue('#/studio/connexion?port=1', '/studio/')).toBe(false);
    expect(ancreSuperflue('#/labels', '/labels/')).toBe(false);
  });

  it('retrouve la page ouverte sans ancre', () => {
    expect(ancreDe('', '/studio/')).toBe('#/studio');
    expect(ancreDe('', '/en/studio/free-daw-mac-windows/')).toBe('#/studio/guide/daw-gratuit');
    expect(ancreDe('#/news', '/studio/')).toBe('#/news');
    expect(ancreDe('', '/labels/')).toBe('');
    expect(ancreDe('', '/')).toBe('');
  });
});
