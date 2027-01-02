/*ms comment : Dedicated editorial page for a single club, concert venue or festival (ADR-157) */
import { useEffect, useMemo, useState } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { Encart } from './Encart.tsx';
import { ZONES_RA_PAR_VILLE, soireesPourLieu } from './soirees-du-lieu.ts';
import { PAYS_LIEUX, VILLES_CLUBS, type LieuOuFestival } from '../data/lieux-et-festivals.ts';
import { estEspaceALouer } from '../data/espaces-a-louer.ts';
import { agenda, type Soiree } from '../lib/agenda.ts';
import { cheminDansLangue, cheminsDesStyles, slug } from '../lib/chemins.ts';
import { quandEnLettres } from '../lib/date-soiree.ts';
import { fenetreDe } from '../lib/fenetre-agenda.ts';
import { instagramEnPlusDuSite, siteEstInstagram } from '../lib/instagram-lieux.ts';
import { sansDoublons } from '../lib/sans-doublons.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { soireesManuelles } from '../lib/soirees-manuelles.ts';
import { heureLocale, toutesLesVilles, type Ville } from '../lib/villes.ts';
import { langue, t } from '../langue/langue.ts';
import './credits.css';
import './fiche-lieu.css';

//ms comment : Locale matching the active interface language
const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';

//ms comment : Today in ISO date format to hide expired festival editions
const AUJOURDHUI_ISO = new Date().toISOString().slice(0, 10);

//ms comment : Style slug to style path lookup table built once from the pre-generated index
const STYLE_CHEMINS: ReadonlyMap<string, string> = (() => {
  const m = new Map<string, string>();
  for (const s of cheminsDesStyles()) {
    const bout = s.chemin.split('/').filter(Boolean).pop();
    if (bout && !m.has(bout)) m.set(bout, s.chemin);
  }
  return m;
})();

//ms comment : Country lookup map by ISO code
const PAYS_MAP = new Map(PAYS_LIEUX.map((p) => [p.code, p]));

//ms comment : Curated city lookup map by slug
const VILLES_MAP = new Map(VILLES_CLUBS.map((v) => [v.slug, v]));

//ms comment : Formats an ISO day string (YYYY-MM-DD) in the current language
function jourLisible(iso: string): string {
  const [a, m, j] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, j ?? 1)));
}

//ms comment : Formats the public path of a club or festival page in the active language
function cheminDeFiche(l: LieuOuFestival): string {
  if (l.type === 'festival') return cheminDansLangue(`/festivals/${l.id}/`, langue);
  return cheminDansLangue(`/clubs/${l.villeSlug ?? ''}/${l.id}/`, langue);
}

//ms comment : Props received by the dedicated venue and festival page
interface FicheLieuProps {
  //ms comment : Active venue or festival displayed by this page
  readonly lieu: LieuOuFestival;
  //ms comment : Curated catalog used to pick 5 to 10 neighboring venues or festivals
  readonly tousLieux: readonly LieuOuFestival[];
}

//ms comment : Renders a standalone page for one club, concert hall or festival without mounting the Atlas map
export function FicheLieuPage({ lieu, tousLieux }: FicheLieuProps) {
  //ms comment : Upcoming events loaded for this venue when its city has a calendar
  const [soirees, setSoirees] = useState<readonly Soiree[] | null>(null);
  //ms comment : Whether upcoming events are still loading
  const [chargementSoirees, setChargementSoirees] = useState(false);

  const estFestival = lieu.type === 'festival';
  const estEspace = estEspaceALouer(lieu);
  const pays = PAYS_MAP.get(lieu.paysCode);
  const villeClub = lieu.villeSlug ? VILLES_MAP.get(lieu.villeSlug) : undefined;
  const edition =
    estFestival && lieu.prochaineEdition && lieu.prochaineEdition.fin >= AUJOURDHUI_ISO
      ? lieu.prochaineEdition
      : null;
  const editionPassee =
    estFestival && lieu.prochaineEdition && lieu.prochaineEdition.fin < AUJOURDHUI_ISO
      ? lieu.prochaineEdition
      : null;

  const natureTexte = estFestival
    ? t.lieuTypeFestival
    : estEspace
      ? t.lieuTypeEspace
      : lieu.estSalle
        ? t.lieuTypeSalle
        : t.lieuTypeClub;

  //ms comment : Computes the document title matching scripts/prerender.ts and keeps scroll at the top
  useEffect(() => {
    const nomVille = villeClub?.nom[langue] ?? lieu.ville[langue];
    let titre: string;
    if (estFestival) {
      titre = edition
        ? t.ficheLieuTitreFestivalDate(lieu.nom, edition.debut.slice(0, 4), lieu.ville[langue])
        : t.ficheLieuTitreFestival(lieu.nom, lieu.ville[langue]);
    } else {
      const natureCourt = lieu.estSalle ? t.ficheLieuNatureSalle : t.ficheLieuNatureClub;
      titre = t.ficheLieuTitreClub(lieu.nom, natureCourt, nomVille);
    }
    poserTitrePage(titre);
    window.scrollTo(0, 0);
  }, [lieu, estFestival, edition, villeClub]);

  //ms comment : Loads upcoming calendar nights for a club or hall whose city is covered
  useEffect(() => {
    const slugVille = lieu.villeSlug ?? '';
    const config = slugVille ? ZONES_RA_PAR_VILLE[slugVille] : undefined;
    if (estFestival || !slugVille || !config) {
      setSoirees(null);
      setChargementSoirees(false);
      return;
    }

    let vivant = true;
    setChargementSoirees(true);
    setSoirees(null);

    const { du, au } = fenetreDe('suite', null, new Date());
    void (async () => {
      try {
        const villes: Ville[] = await toutesLesVilles();
        const villeObj = villes.find((v) => v.slug === slugVille);
        const [deRa, mains] = await Promise.all([
          agenda({ zone: config.zone, du, au, pages: 8 }),
          villeObj ? soireesManuelles(villeObj.id, du, au) : Promise.resolve([]),
        ]);
        if (!vivant) return;
        const ajoutees: Soiree[] = mains.map((m) => ({
          id: `main:${m.id}`,
          titre: m.titre,
          date: m.debut,
          debut: m.debut,
          lieu: m.lieu,
          artistes: m.artistes,
          genres: m.genres,
          affiche: m.affiche,
          lien: m.lien ?? '',
          interesses: 0,
          origine: 'main',
          description: m.description,
          fin: m.fin,
          adresse: m.adresse,
          prix: m.prix,
          organisateur: m.organisateur,
          auteur: m.ajoutee_par,
        }));
        const tout = sansDoublons([...(deRa?.soirees ?? []), ...ajoutees], config.fuseau);
        setSoirees(soireesPourLieu(lieu, tout));
      } catch {
        if (vivant) setSoirees([]);
      } finally {
        if (vivant) setChargementSoirees(false);
      }
    })();

    return () => {
      vivant = false;
    };
  }, [lieu, estFestival]);

  //ms comment : Picks 5 to 10 relevant neighboring venues and festivals
  const voisins = useMemo(() => {
    const actifs = tousLieux.filter((l) => !l.inactif && l.id !== lieu.id && !l.decouvert);
    if (estFestival) {
      const clubsVille = lieu.villeSlug
        ? actifs
            .filter((l) => l.type === 'club' && !estEspaceALouer(l) && l.villeSlug === lieu.villeSlug)
            .sort((a, b) => b.capacite - a.capacite)
            .slice(0, 3)
        : [];
      const maxFestivals = clubsVille.length > 0 ? 7 : 10;
      const autresFestivals = actifs
        .filter((l) => l.type === 'festival' && l.paysCode === lieu.paysCode)
        .sort((a, b) => b.capacite - a.capacite)
        .slice(0, maxFestivals);
      return { clubs: clubsVille, festivals: autresFestivals };
    }
    const festivalsVille = lieu.villeSlug
      ? actifs
          .filter((l) => l.type === 'festival' && l.villeSlug === lieu.villeSlug)
          .sort((a, b) => b.capacite - a.capacite)
          .slice(0, 3)
      : [];
    const maxClubs = festivalsVille.length > 0 ? 7 : 10;
    const autresClubs = lieu.villeSlug
      ? actifs
          .filter((l) => l.type === 'club' && !estEspaceALouer(l) && l.villeSlug === lieu.villeSlug)
          .sort((a, b) => b.capacite - a.capacite)
          .slice(0, maxClubs)
      : [];
    return { clubs: autresClubs, festivals: festivalsVille };
  }, [tousLieux, lieu, estFestival]);

  const instaPlus = instagramEnPlusDuSite(lieu);
  const fuseau = lieu.villeSlug ? ZONES_RA_PAR_VILLE[lieu.villeSlug]?.fuseau ?? 'UTC' : 'UTC';
  const villeAffichee = villeClub?.nom[langue] ?? lieu.ville[langue];

  const faits = [
    `${lieu.ville[langue]}${pays ? `, ${pays.nom[langue]}` : ''}`,
    lieu.capacite > 0
      ? estFestival
        ? t.lieuCapacitePersonnes(lieu.capacite)
        : t.lieuCapacite(lieu.capacite)
      : t.lieuCapaciteNonPubliee,
    lieu.annee ? t.lieuDepuis(lieu.annee) : null,
    edition
      ? t.lieuProchaineEdition(edition.debut, edition.fin)
      : lieu.mois
        ? t.ficheLieuChaqueAnnee(lieu.mois[langue])
        : null,
  ].filter(Boolean);

  const lienVilleClubs = villeClub ? cheminDansLangue(`/clubs/${villeClub.slug}/`, langue) : null;
  const lienIndexClubs = cheminDansLangue('/clubs/', langue);
  const lienIndexFestivals = cheminDansLangue('/festivals/', langue);
  const lienCalendrierVille =
    villeClub?.aCalendrier ? cheminDansLangue(`/soirees/${villeClub.slug}/`, langue) : null;

  return (
    <div className="page-credits page-fiche-lieu">
      <EnTeteSite />
      <main id="contenu-principal" className="fl-main">
        <header className="fl-tete tete-affiche" data-fond="nuit" data-titre="long">
          <AfficheDePage de="atlas" />
          <nav className="fl-fil" aria-label={t.chemin}>
            {estFestival ? (
              <a href={lienIndexFestivals}>{t.ficheLieuFilFestivals}</a>
            ) : (
              <>
                <a href={lienIndexClubs}>{t.ficheLieuFilClubs}</a>
                {lienVilleClubs && (
                  <>
                    <span aria-hidden="true"> / </span>
                    <a href={lienVilleClubs}>{villeAffichee}</a>
                  </>
                )}
              </>
            )}
          </nav>
          <p className="fl-nature">{natureTexte}</p>
          <h1 className="fl-titre">{lieu.nom}</h1>
          <p className="fl-faits">{faits.join(' · ')}</p>
        </header>

        <div className="fl-corps">
          <section className="fl-section fl-presentation">
            {estEspace && lieu.adresse && <p className="fl-adresse">{lieu.adresse}</p>}
            <p className="fl-desc">{lieu.description[langue]}</p>

            <div className="fl-actions">
              {lieu.site && (
                <a className="fl-action-principale" href={lieu.site} target="_blank" rel="noreferrer noopener">
                  {siteEstInstagram(lieu.site) ? t.lieuInstagram : t.lieuSiteOfficiel}
                </a>
              )}
              {instaPlus && (
                <a className="fl-action-lien" href={instaPlus} target="_blank" rel="noreferrer noopener">
                  {t.lieuInstagram}
                </a>
              )}
              {lienCalendrierVille && (
                <a className="fl-action-lien" href={lienCalendrierVille}>
                  {t.lieuVoirCalendrierVille(villeAffichee)}
                </a>
              )}
            </div>
          </section>

          {edition && (
            <section className="fl-section" aria-labelledby="fl-edition-titre">
              <h2 id="fl-edition-titre" className="fl-sous-titre">
                {t.ficheLieuProchaineEditionTitre}
              </h2>
              <p className="fl-texte">
                {t.ficheLieuProchaineEditionTexte(
                  lieu.nom,
                  edition.debut.slice(0, 4),
                  jourLisible(edition.debut),
                  jourLisible(edition.fin),
                  lieu.ville[langue]
                )}{' '}
                <a className="fl-lien-texte" href={edition.source} target="_blank" rel="noreferrer noopener">
                  {t.ficheLieuSourceAnnonce}
                </a>
              </p>
            </section>
          )}

          {editionPassee && (
            <section className="fl-section" aria-labelledby="fl-edition-passee-titre">
              <h2 id="fl-edition-passee-titre" className="fl-sous-titre">
                {t.ficheLieuEditionTermineeTitre}
              </h2>
              <p className="fl-texte">
                {t.ficheLieuEditionTermineeTexte(lieu.nom, editionPassee.debut.slice(0, 4))}{' '}
                {lienCalendrierVille && (
                  <a className="fl-lien-texte" href={lienCalendrierVille}>
                    {t.lieuVoirCalendrierVille(villeAffichee)}
                  </a>
                )}{' '}
                <a className="fl-lien-texte" href={lienIndexFestivals}>
                  {t.ficheLieuTousFestivals}
                </a>
              </p>
            </section>
          )}

          {estFestival && !edition && !editionPassee && (
            <section className="fl-section" aria-labelledby="fl-edition-tba-titre">
              <h2 id="fl-edition-tba-titre" className="fl-sous-titre">
                {t.ficheLieuProchaineEditionTitre}
              </h2>
              <p className="fl-texte">
                {lieu.nom}
                {langue === 'fr' ? ' : ' : ': '}
                {t.dateAVenir}
                {lieu.mois ? ` (${t.ficheLieuChaqueAnnee(lieu.mois[langue])})` : ''}.{' '}
                <a className="fl-lien-texte" href={lienIndexFestivals}>
                  {t.ficheLieuTousFestivals}
                </a>
              </p>
            </section>
          )}

          {lieu.styles.length > 0 && (
            <section className="fl-section" aria-labelledby="fl-styles-titre">
              <h2 id="fl-styles-titre" className="fl-sous-titre">
                {t.ficheLieuStylesTitre}
              </h2>
              <p className="fl-styles">
                {lieu.styles.map((st, idx) => {
                  const cheminStyle = STYLE_CHEMINS.get(slug(st));
                  return (
                    <span key={st}>
                      {idx > 0 ? ', ' : null}
                      {cheminStyle ? (
                        <a className="fl-lien-texte" href={cheminDansLangue(cheminStyle, langue)}>
                          {st}
                        </a>
                      ) : (
                        st
                      )}
                    </span>
                  );
                })}
              </p>
            </section>
          )}

          {!estFestival && lieu.villeSlug && ZONES_RA_PAR_VILLE[lieu.villeSlug] && (
            <section className="fl-section" aria-labelledby="fl-soirees-titre">
              <h2 id="fl-soirees-titre" className="fl-sous-titre">
                {t.ficheLieuProchainesSoireesAu(lieu.nom)}
              </h2>
              {chargementSoirees ? (
                <p className="fl-note">{t.lieuChargementSoirees}</p>
              ) : soirees && soirees.length > 0 ? (
                <ul className="fl-liste">
                  {soirees.slice(0, 10).map((s) => {
                    const h = s.debut ? heureLocale(s.debut, fuseau) : null;
                    return (
                      <li key={s.id} className="fl-ligne">
                        <span className="fl-ligne-quand">{quandEnLettres(s, h, fuseau, LOCALE, false)}</span>
                        <span className="fl-ligne-nom">
                          {s.lien ? (
                            <a href={s.lien} target="_blank" rel="noreferrer noopener">
                              {s.titre}
                            </a>
                          ) : (
                            s.titre
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="fl-note">{t.lieuAucuneSoireeAnnoncee}</p>
              )}
            </section>
          )}

          {estFestival && voisins.clubs.length > 0 && (
            <section className="fl-section" aria-labelledby="fl-clubs-ville-titre">
              <h2 id="fl-clubs-ville-titre" className="fl-sous-titre">
                {t.ficheLieuClubsVille(villeAffichee)}
              </h2>
              <ul className="fl-liste">
                {voisins.clubs.map((c) => (
                  <li key={c.id} className="fl-ligne">
                    <a className="fl-ligne-lien" href={cheminDeFiche(c)}>
                      <span className="fl-ligne-nom">{c.nom}</span>
                      <span className="fl-ligne-meta">{t.lieuCapacite(c.capacite)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!estFestival && voisins.clubs.length > 0 && (
            <section className="fl-section" aria-labelledby="fl-autres-clubs-titre">
              <h2 id="fl-autres-clubs-titre" className="fl-sous-titre">
                {t.ficheLieuAutresClubs(villeAffichee)}
              </h2>
              <ul className="fl-liste">
                {voisins.clubs.map((c) => (
                  <li key={c.id} className="fl-ligne">
                    <a className="fl-ligne-lien" href={cheminDeFiche(c)}>
                      <span className="fl-ligne-nom">{c.nom}</span>
                      <span className="fl-ligne-meta">{t.lieuCapacite(c.capacite)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {voisins.festivals.length > 0 && (
            <section className="fl-section" aria-labelledby="fl-autres-festivals-titre">
              <h2 id="fl-autres-festivals-titre" className="fl-sous-titre">
                {estFestival
                  ? t.ficheLieuAutresFestivals(pays?.nom[langue] ?? '')
                  : t.ficheLieuFestivalsVille(villeAffichee)}
              </h2>
              <ul className="fl-liste">
                {voisins.festivals.map((f) => (
                  <li key={f.id} className="fl-ligne">
                    <a className="fl-ligne-lien" href={cheminDeFiche(f)}>
                      <span className="fl-ligne-nom">{f.nom}</span>
                      <span className="fl-ligne-meta">{f.ville[langue]}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <BandeStudio sorte={estFestival ? 'festival' : 'club'} />
          <Encart emplacement="calendrier" contexte={{ page: estFestival ? 'festival' : 'club' }} />

          <nav className="fl-retour" aria-label={t.navigationDuSite}>
            {estFestival ? (
              <a className="fl-action-lien" href={lienIndexFestivals}>
                {t.ficheLieuTousFestivals}
              </a>
            ) : lienVilleClubs ? (
              <a className="fl-action-lien" href={lienVilleClubs}>
                {t.ficheLieuTousClubsVille(villeAffichee)}
              </a>
            ) : (
              <a className="fl-action-lien" href={lienIndexClubs}>
                {t.ficheLieuTousLesClubs}
              </a>
            )}
            <a className="fl-action-lien" href={lienIndexClubs}>
              {t.ficheLieuAtlasComplet}
            </a>
          </nav>
        </div>
      </main>
      <PiedDePage />
    </div>
  );
}
