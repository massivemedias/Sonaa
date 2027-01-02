import { describe, expect, it } from 'vitest';
import {
  dateFrVersIso,
  parserBikini,
  parserJsonLdSalle,
  parserLaMachine,
  parserLaRayonne,
  parserLeSucre,
  parserPetitBain,
  parserTribeSalle,
  parserTropisme,
} from './ingerer-salles-monde.ts';

const NOW = Date.parse('2026-12-29T18:00:00Z');

describe('ingerer-salles-monde', () => {
  it('convertit les dates francaises courtes avec passage d annee', () => {
    expect(dateFrVersIso('jeu. 31 déc.', 23, 0, new Date(NOW))).toBe('2026-12-31T23:00:00+01:00');
    expect(dateFrVersIso('sam. 2 janv.', 23, 0, new Date(NOW))).toBe('2027-01-02T23:00:00+01:00');
    expect(dateFrVersIso('ven. 15 mai', 22, 30, new Date(NOW))).toBe('2027-05-15T22:30:00+02:00');
  });

  it('extrait les soirees club du Bikini et ignore les navettes', () => {
    const html = `
      \\"events\\":[{\\"_id\\":\\"11111111-2222-3333-4444-555555555555\\",\\"slug\\":{\\"current\\":\\"nuit-techno\\"},\\"title\\":\\"Nuit Techno\\",\\"date\\":\\"2027-01-10T23:00:00.000Z\\",\\"end\\":\\"2027-01-11T05:00:00.000Z\\",\\"eventTypes\\":[{\\"slug\\":{\\"current\\":\\"club\\"}}],\\"style\\":\\"Techno / Acid\\",\\"prices\\":[\\"15€\\"],\\"place\\":{\\"name\\":\\"Le Bikini\\"}},{\\"_id\\":\\"aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee\\",\\"slug\\":{\\"current\\":\\"la-navette\\"},\\"title\\":\\"La navette club du Bikini\\",\\"date\\":\\"2027-01-10T22:30:00.000Z\\",\\"eventTypes\\":[{\\"slug\\":{\\"current\\":\\"club\\"}}],\\"style\\":\\"Navette\\"}]
    `;
    const res = parserBikini(html, NOW);
    expect(res).toHaveLength(1);
    expect(res[0]?.titre).toBe('Nuit Techno');
    expect(res[0]?.genres).toEqual(['Techno', 'Acid']);
    expect(res[0]?.prix).toBe('15€');
  });

  it('extrait les soirees club du Sucre avec styles et artistes', () => {
    const html = `<a class="event" type="club" href="https://le-sucre.eu/events/club-69/"><div class="top"><div class="date">sam. 2 janv.</div><div class="type">Club</div></div><div class="cover"><picture><img src="https://le-sucre.eu/img.jpg" /></picture><div class="styles"><div class="style">acid house</div></div><div class="desc"><h2>Club 69</h2><h3>Mezigue</h3><h3>Invitee (performance)</h3></div></div></a>`;
    const res = parserLeSucre(html, NOW);
    expect(res).toHaveLength(1);
    expect(res[0]?.debut).toBe('2027-01-02T23:00:00+01:00');
    expect(res[0]?.genres).toEqual(['acid house']);
    expect(res[0]?.artistes).toEqual(['Mezigue']);
  });

  it('extrait La Rayonne, La Machine, Petit Bain et Halle Tropisme', () => {
    const rayonne = `<div class="cco-card evenement-card"><div class="evenement-card-thumbnail" style="background-image:url(https://larayonne.org/a.jpg);"></div><a href="https://larayonne.org/evenement/nye-club/" class="cco-card-title evenement-card-title">[NIGHT CLUB] NYE Techno</a><div class="evenement-card-infos"><div class="evenement-card-date">jeu. 31 décembre</div><div class="evenement-card-horaire">22h > 10h</div></div></div>`;
    expect(parserLaRayonne(rayonne, NOW)).toHaveLength(1);

    const machine = `<article class="evenement-item typevt-club"><a href="https://www.lamachinedumoulinrouge.com/evenement/fete/"><img src="https://lamachinedumoulinrouge.com/a.jpg" /><time datetime="2026-12-31T23:00:00+00:00">Jeu 31/12</time><h2 class="titevtagenda">Viens La Fête</h2></a></article>`;
    expect(parserLaMachine(machine, NOW)[0]?.titre).toBe('Viens La Fête');

    const pb = `<a href="https://petitbain.org/evenement/reves-2027/"><img src="https://petitbain.org/wp-content/themes/petitbain/ims/picclub.png"><div id="ladatevtmin">jeu 31 décembre</div><div id="nomsoiree">Rêves 2027</div></a>`;
    expect(parserPetitBain(pb, NOW)).toHaveLength(1);

    const trop = `<div class="box-agenda date_1799000000"><div class="sub-date">ven. 8 janv. de 20h00 à 00h00</div><div class="sub-titre">Club Tropisme Techno</div><span class="sub-tag">#club</span><div class="sub-abstract"><p>Soiree DJ set house</p></div><a href="/agenda/club-tropisme-techno"></a></div>`;
    expect(parserTropisme(trop, NOW)).toHaveLength(1);
  });

  it('extrait les evenements JSON-LD et WordPress Tribe generiques', () => {
    const ldHtml = `<script type="application/ld+json">${JSON.stringify({
      '@graph': [
        { '@type': 'MusicEvent', name: 'Klubnacht Techno', description: 'House and techno all night', startDate: '2027-01-16T23:00:00+01:00', endDate: '2027-01-17T07:00:00+01:00', url: '/klubnacht', performer: [{ name: 'DJ Test' }], offers: { price: '20' } },
        { '@type': 'Event', name: 'Stand-up Comedy Night', startDate: '2027-01-18T20:00:00+01:00' },
      ],
    })}</script>`;
    const resLd = parserJsonLdSalle(ldHtml, { villeSlug: 'amsterdam-nl', idSalle: 'lofi', lieu: 'Lofi', adresse: 'Basisweg 63', urlBase: 'https://lofi.amsterdam', fuseauOffset: '+01:00', genresDefaut: ['House'], filtrerElectro: true }, NOW);
    expect(resLd).toHaveLength(1);
    expect(resLd[0]?.titre).toBe('Klubnacht Techno');
    expect(resLd[0]?.artistes).toEqual(['DJ Test']);
    expect(resLd[0]?.lien).toBe('https://lofi.amsterdam/klubnacht');

    const tribeJson = JSON.stringify({
      events: [
        { id: 42, title: 'Techno Showcase', start_date: '2027-01-20 23:00:00', end_date: '2027-01-21 05:00:00', url: 'https://vent-tokyo.net/ev/42', cost: '¥3000', categories: [{ name: 'Techno' }] },
      ],
    });
    const resTribe = parserTribeSalle(tribeJson, { villeSlug: 'tokyo-jp', idSalle: 'vent-tokyo', lieu: 'VENT', adresse: 'Tokyo', urlBase: 'https://vent-tokyo.net', fuseauOffset: '+09:00', genresDefaut: ['Techno'], filtrerElectro: false }, NOW);
    expect(resTribe).toHaveLength(1);
    expect(resTribe[0]?.debut).toBe('2027-01-20T23:00:00+09:00');
    expect(resTribe[0]?.prix).toBe('¥3000');
  });
});
