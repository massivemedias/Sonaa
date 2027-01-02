/*ms comment : Dedicated editorial page listing verified 2027 electronic festivals by country or month (ADR-162) */
import { useEffect, useMemo } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { Encart } from './Encart.tsx';
import { cheminDansLangue } from '../lib/chemins.ts';
import { moisFestivals2027, paysFestivals2027 } from '../lib/festivals-2027.ts';
import { cheminFestival2027, type FiltreFestivals2027 } from '../lib/festivals-2027-chemins.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { langue, t } from '../langue/langue.ts';
import './credits.css';
import './fiche-lieu.css';

//ms comment : Locale formatting helper matching active interface language
const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';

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

//ms comment : Props received by the 2027 festivals landing page
interface Props {
  //ms comment : Active country or month filter
  readonly filtre: FiltreFestivals2027;
}

//ms comment : Renders a dedicated page for 2027 electronic festivals filtered by country or month
export function Festivals2027Page({ filtre }: Props) {
  //ms comment : Precomputed verified country groups (>= 5 festivals)
  const pays = useMemo(() => paysFestivals2027(), []);
  //ms comment : Precomputed verified month groups (>= 5 festivals)
  const mois = useMemo(() => moisFestivals2027(), []);

  const groupePays = filtre.genre === 'pays' ? pays.find((p) => p.def.code === filtre.code) : undefined;
  const groupeMois = filtre.genre === 'mois' ? mois.find((m) => m.def.mois === filtre.mois) : undefined;
  const nom = groupePays
    ? langue === 'en'
      ? groupePays.def.nomEn
      : groupePays.def.nomFr
    : groupeMois
      ? langue === 'en'
        ? groupeMois.def.nomEn
        : groupeMois.def.nomFr
      : '';
  const verifies = groupePays?.datesVerifiees ?? groupeMois?.datesVerifiees ?? [];
  const aVenir = groupePays?.datesAVenir ?? [];
  const h1 = filtre.genre === 'pays' ? t.festivals2027H1Pays(nom) : t.festivals2027H1Mois(nom);
  const titreSeo =
    filtre.genre === 'pays'
      ? t.festivals2027TitrePays(nom, verifies.length)
      : t.festivals2027TitreMois(nom, verifies.length);
  const lienIndexFestivals = cheminDansLangue('/festivals/', langue);

  //ms comment : Syncs document.title with pre-rendered HTML and resets scroll
  useEffect(() => {
    poserTitrePage(titreSeo);
    window.scrollTo(0, 0);
  }, [titreSeo]);

  return (
    <div className="page-fiche-lieu">
      <EnTeteSite />
      <main className="fl-main">
        <header className="fl-tete tete-affiche" data-fond="sapin">
          <AfficheDePage de="atlas" />
          <nav className="fl-fil" aria-label="Breadcrumb">
            <a href={cheminDansLangue('/', langue)}>SONAA</a>
            <span aria-hidden="true">/</span>
            <a href={lienIndexFestivals}>{t.festivalsIndexTitre}</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{nom}</span>
          </nav>
          <p className="fl-nature">{t.festivals2027DatesVerifiees}</p>
          <h1 className="fl-titre">{h1}</h1>
          <p className="fl-faits">{verifies.length} festivals</p>
        </header>

        <div className="fl-corps">
          <section className="fl-section" aria-labelledby="f27-verifies">
            <h2 id="f27-verifies" className="fl-sous-titre">
              {t.festivals2027DatesVerifiees}
            </h2>
            <ol className="fl-voisins">
              {verifies.map((f) => {
                const e = f.prochaineEdition;
                const dates = e
                  ? e.debut === e.fin
                    ? jourLisible(e.debut)
                    : `${jourLisible(e.debut)} - ${jourLisible(e.fin)}`
                  : t.dateAVenir;
                return (
                  <li key={f.id}>
                    <a className="fl-lien-texte" href={cheminDansLangue(`/festivals/${f.id}/`, langue)}>
                      {f.nom}
                    </a>{' '}
                    <span>
                      ({dates}, {f.ville[langue]})
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          {aVenir.length > 0 && (
            <section className="fl-section" aria-labelledby="f27-attente">
              <h2 id="f27-attente" className="fl-sous-titre">
                {t.festivals2027AutresPays}
              </h2>
              <ul className="fl-voisins">
                {aVenir.map((f) => (
                  <li key={f.id}>
                    <a className="fl-lien-texte" href={cheminDansLangue(`/festivals/${f.id}/`, langue)}>
                      {f.nom}
                    </a>{' '}
                    <span>
                      ({f.ville[langue]}, {t.dateAVenir})
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="fl-section" aria-labelledby="f27-pays">
            <h2 id="f27-pays" className="fl-sous-titre">
              {t.festivals2027ParPays}
            </h2>
            <p className="fl-styles">
              {pays.map((p, idx) => (
                <span key={p.def.code}>
                  {idx > 0 ? ' · ' : null}
                  <a className="fl-lien-texte" href={cheminFestival2027({ genre: 'pays', code: p.def.code }, langue)}>
                    {langue === 'en' ? p.def.nomEn : p.def.nomFr} ({p.datesVerifiees.length})
                  </a>
                </span>
              ))}
            </p>
          </section>

          <section className="fl-section" aria-labelledby="f27-mois">
            <h2 id="f27-mois" className="fl-sous-titre">
              {t.festivals2027ParMois}
            </h2>
            <p className="fl-styles">
              {mois.map((m, idx) => (
                <span key={m.def.mois}>
                  {idx > 0 ? ' · ' : null}
                  <a className="fl-lien-texte" href={cheminFestival2027({ genre: 'mois', mois: m.def.mois }, langue)}>
                    {langue === 'en' ? m.def.nomEn : m.def.nomFr} ({m.datesVerifiees.length})
                  </a>
                </span>
              ))}
            </p>
          </section>

          <BandeStudio sorte="festival" sujet={nom} />
          <Encart emplacement="calendrier" contexte={{ page: 'festival' }} />
        </div>
      </main>
      <PiedDePage />
    </div>
  );
}
