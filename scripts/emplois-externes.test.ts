import { describe, expect, it } from 'vitest';
import { classer, depuisCitt, fusionner, lieuCanadien, lireDate, lireGuichet, retenir, villeDuQuebec, villeSonaaDe, type OffreExterne } from './lib/emplois-externes.ts';
import { adressesGuichet } from './moissonner-emplois.ts';

/* La forme d'un resultat du Guichet-Emplois, telle que la page la sert. */
const PAGE = `
<article id="article-50884453" class="action-buttons">
  <a href="/rechercheemplois/offredemploi/50884453;jsessionid=ABC.jobsearch77?source=searchresults" class="resultJobItem">
    <h3 class="title">
      <span class="flag"><span class="new">Nouveau</span></span>
      <span class="noctitle"> technicien/technicienne de scène </span>
    </h3>
    <ul class="list-unstyled">
      <li class="date">08 décembre 2026</li>
      <li class="business">Théâtre Petit Champlain</li>
      <li class="location"><span class="wb-inv">Emplacement</span> Québec (QC)</li>
      <li class="salary">25,00 $ de l'heure</li>
    </ul>
  </a>
</article>
<article>
  <a href="/rechercheemplois/offredemploi/50884454?source=searchresults" class="resultJobItem">
    <h3><span>barman/barmaid</span></h3>
    <ul><li>07 décembre 2026</li><li>Bar Le Ritz PDB</li><li>Emplacement Montréal (QC)</li></ul>
  </a>
</article>
<a href="/rechercheemplois/offredemploi/50884455" class="resultJobItem">
  <span class="noctitle">technicien/technicienne en informatique</span>
  <li class="date">06 décembre 2026</li><li class="business">Banque X</li><li class="location">Laval (QC)</li>
</a>`;

describe('emplois externes', () => {
  it('lit une page du Guichet-Emplois, par les classes et par le texte', () => {
    const b = lireGuichet(PAGE);
    expect(b.map((x) => x.id)).toEqual(['guichet-50884453', 'guichet-50884454', 'guichet-50884455']);
    expect(b[0]).toMatchObject({
      poste: 'technicien/technicienne de scène',
      organisation: 'Théâtre Petit Champlain',
      lieu: 'Québec (QC)',
      publie: '2026-12-08',
      lien: 'https://www.guichetemplois.gc.ca/rechercheemplois/offredemploi/50884453',
    });
    expect(b[1]).toMatchObject({ poste: 'barman/barmaid', organisation: 'Bar Le Ritz PDB', lieu: 'Montréal (QC)', publie: '2026-12-07' });
  });

  it('garde la scene, le son et la nuit, ecarte le reste', () => {
    const r = lireGuichet(PAGE).map((b) => retenir(b, '2026-12-08'));
    expect(r[0]).toMatchObject({ poste: 'Technicien/technicienne de scène', categorie: 'technique', ville: 'Québec', expire: '2027-01-07' });
    expect(r[1]).toMatchObject({ categorie: 'bar', ville: 'Montréal' });
    expect(r[2]).toBeNull();
  });

  it('classe un poste', () => {
    expect(classer('DJ résident', 'Club Unity')).toBe('dj');
    expect(classer('Chef éclairagiste', 'Salle Jean-Marc-Dion')).toBe('technique');
    expect(classer('Portier', 'Bar Le Ritz')).toBe('securite');
    expect(classer('Agent de sécurité', 'Centre commercial')).toBeNull();
    expect(classer('Préposé à la billetterie', 'Festival d’été de Québec')).toBe('service');
    expect(classer('Directeur de production', 'Festival Igloofest')).toBe('production');
    expect(classer('Directeur de production', 'Usine de plastique')).toBeNull();
    expect(classer('Commis comptable', 'Bar X')).toBeNull();
  });

  it('ne garde que le Quebec', () => {
    expect(villeDuQuebec('Montréal (QC)')).toBe('Montréal');
    expect(villeDuQuebec('Toronto (ON)')).toBeNull();
    expect(villeDuQuebec('Gatineau, QC')).toBe('Gatineau');
  });

  it('lit les villes du Canada et les rattache a une ville de SONAA', () => {
    expect(lieuCanadien('Toronto (ON)')).toEqual({ ville: 'Toronto', province: 'ON' });
    expect(lieuCanadien('Paris, France')).toBeNull();
    expect(villeSonaaDe('Laval', 'QC')).toBe('montreal-ca');
    expect(villeSonaaDe('Montréal', 'QC')).toBe('montreal-ca');
    expect(villeSonaaDe('Lévis', 'QC')).toBe('quebec-ca');
    expect(villeSonaaDe('Gatineau', 'QC')).toBeNull();
    expect(villeSonaaDe('Burnaby', 'BC')).toBe('vancouver-ca');
    expect(villeSonaaDe('Sherbrooke', 'QC')).toBeNull();
  });

  it('lit les dates', () => {
    expect(lireDate('1er janvier 2027')).toBe('2027-01-01');
    expect(lireDate('Dec 8, 2026')).toBe('2026-12-08');
    expect(lireDate('2026-11-30T10:00:00Z')).toBe('2026-11-30');
    expect(lireDate('demain')).toBeNull();
  });

  it('lit un article du babillard CITT au Quebec', () => {
    expect(
      depuisCitt({
        titre: 'Head of Sound - Théâtre du Nouveau Monde',
        lien: 'https://www.citt.org/cgi/page.cgi/citt_newsFr.html/Job_Board/Head_of_Sound_-_TNM',
        date: '2026-12-01T00:00:00Z',
        resume: 'Montréal, Québec. Full time.',
      }),
    ).toMatchObject({ poste: 'Head of Sound', organisation: 'Théâtre du Nouveau Monde', lieu: 'Montréal (QC)', publie: '2026-12-01' });
    expect(depuisCitt({ titre: 'AV Technician - Lumin-ART', lien: 'https://x.org/a', date: null, resume: 'Toronto, Ontario' })).toBeNull();
  });

  it('fusionne avec la moisson precedente et retire les expirees', () => {
    const o = (id: string, publie: string, expire: string): OffreExterne => ({
      id, source: 's', lien: 'https://x', poste: 'p', organisation: 'o', ville: 'Montréal', categorie: 'bar', benevole: false, publie, expire,
    });
    const r = fusionner([o('a', '2026-11-01', '2026-12-01'), o('b', '2026-12-01', '2026-12-31')], [o('c', '2026-12-08', '2027-01-07')], '2026-12-08');
    expect(r.map((x) => x.id)).toEqual(['c', 'b']);
  });

  it('cherche au Quebec, par date', () => {
    const a = adressesGuichet();
    expect(a.length).toBeGreaterThan(10);
    expect(a.every((u) => u.includes('sort=D'))).toBe(true);
    expect(a.some((u) => u.includes('fprov=QC'))).toBe(true);
    expect(a.some((u) => u.includes('locationstring=Montr%C3%A9al') && u.includes('page=2'))).toBe(true);
    expect(a.some((u) => u.includes('locationstring=Toronto'))).toBe(true);
    /* Onze secondes par page, mesure du 13 decembre : la passe doit tenir dans le delai du workflow (35 min). */
    expect(a.length * 11).toBeLessThan(28 * 60);
  });
});
