/*ms comment : Admin SEO tab aggregating traffic sources, page kinds, Studio conversions, signups, and probable bots (ADR-165) */
import { useEffect, useMemo, useState } from 'react';
import { statsEncarts, type LigneEncart } from '../lib/annonces.ts';
import { listerAttenteStudio, type Attente } from '../lib/prevenir.ts';
import {
  analyserEntonnoirStudio,
  analyserRobotsProbables,
  regrouperParSorteDePage,
  type SortePageSeo,
} from '../lib/seo-admin.ts';
import { nomDeSource, regrouper, statsSite, type StatsSite } from '../lib/statistiques.ts';
import { langue, t } from '../langue/langue.ts';
import './stats.css';

//ms comment : Available reporting windows in days
const PERIODES = [7, 30, 90] as const;
//ms comment : Locale number formatter
const NOMBRE = new Intl.NumberFormat(langue === 'fr' ? 'fr-CA' : 'en-CA');

//ms comment : Displays a horizontal bar ranking reusing stats.css styles
function ClassementSeo({
  titre,
  lignes,
  vide,
}: {
  titre: string;
  lignes: readonly { nom: string; valeur: number; detail?: string }[];
  vide: string;
}) {
  const max = Math.max(1, ...lignes.map((l) => l.valeur));
  return (
    <section className="st-classement" aria-label={titre}>
      <h3 className="st-titre">{titre}</h3>
      {lignes.length === 0 ? (
        <p className="st-vide">{vide}</p>
      ) : (
        <ol>
          {lignes.map((l) => (
            <li key={l.nom}>
              <span className="st-ligne-nom">{l.nom}</span>
              <span className="st-ligne-valeur">
                {NOMBRE.format(l.valeur)}
                {l.detail ? <span className="st-ligne-detail"> {l.detail}</span> : null}
              </span>
              <span className="st-ligne-barre" aria-hidden="true">
                <span style={{ width: `${(l.valeur / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

//ms comment : Admin SEO overview tab powered exclusively by existing backend endpoints
export function SeoAdmin() {
  const m = t.seoAdmin;
  //ms comment : Active reporting window in days
  const [jours, setJours] = useState<number>(30);
  //ms comment : Site traffic statistics
  const [stats, setStats] = useState<StatsSite | null>(null);
  //ms comment : Inline Studio strip and ad impressions/clicks
  const [encarts, setEncarts] = useState<LigneEncart[] | null>(null);
  //ms comment : Studio beta waiting list signups
  const [attente, setAttente] = useState<Attente[] | null>(null);
  //ms comment : Loading error message if any request fails
  const [erreur, setErreur] = useState<string | null>(null);

  //ms comment : Loads stats, strip conversions, and beta signups in parallel
  useEffect(() => {
    let vivant = true;
    setStats(null);
    setEncarts(null);
    setAttente(null);
    setErreur(null);
    Promise.all([statsSite(jours), statsEncarts(jours), listerAttenteStudio()])
      .then(([s, e, a]) => {
        if (!vivant) return;
        setStats(s);
        setEncarts(e);
        setAttente(a);
      })
      .catch((err: unknown) => {
        if (!vivant) return;
        setErreur(err instanceof Error ? err.message : t.adminLectureImpossible);
      });
    return () => {
      vivant = false;
    };
  }, [jours]);

  //ms comment : Sources grouped by known service names
  const sources = useMemo(
    () =>
      stats
        ? regrouper(
            stats.referents,
            (r) => nomDeSource(r.referent, t.statsDirect),
            (r) => r.sessions
          ).slice(0, 12)
        : [],
    [stats]
  );

  //ms comment : Views grouped by content page kind
  const sortesPages = useMemo(
    () =>
      stats
        ? regrouperParSorteDePage(stats.pages).map((p) => ({
            nom: m.sortes[p.sorte as SortePageSeo] ?? p.sorte,
            valeur: p.vues,
            detail: m.visiteursDetail(p.visiteurs),
          }))
        : [],
    [stats, m]
  );

  //ms comment : Probable datacenter/bot traffic isolated from human estimates
  const robots = useMemo(() => (stats ? analyserRobotsProbables(stats) : null), [stats]);

  //ms comment : Studio funnel numbers (pages, strip clicks, signups)
  const entonnoir = useMemo(
    () => (stats && encarts && attente ? analyserEntonnoirStudio(stats, encarts, attente, jours) : null),
    [stats, encarts, attente, jours]
  );

  return (
    <section className="sets-bloc">
      <div className="st-tete">
        <div>
          <h2 className="st-grand-titre">{m.titre}</h2>
          <p className="st-note">{m.note}</p>
        </div>
        <div className="st-periode" role="tablist" aria-label={t.statsPeriode}>
          {PERIODES.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={jours === p}
              className="st-periode-choix"
              onClick={() => setJours(p)}
            >
              {t.statsNJours(p)}
            </button>
          ))}
        </div>
      </div>

      {erreur && <p className="sp-aide">{erreur}</p>}
      {!erreur && (!stats || !robots || !entonnoir) && <p className="sp-aide">{t.chargement}</p>}

      {stats && robots && entonnoir && (
        <>
          <div className="st-tuiles">
            <div className="st-tuile">
              <span className="st-tuile-libelle">{m.humains}</span>
              <span className="st-tuile-valeur">{NOMBRE.format(robots.visiteursHumainsEstimes)}</span>
              <span className="st-tuile-ecart">{m.humainsNote(stats.visiteurs)}</span>
            </div>
            <div className="st-tuile">
              <span className="st-tuile-libelle">{m.robots}</span>
              <span className="st-tuile-valeur">{NOMBRE.format(robots.visiteursRobots)}</span>
              <span className="st-tuile-ecart">{`${robots.partRobotsPct} %`}</span>
            </div>
            <div className="st-tuile">
              <span className="st-tuile-libelle">{m.visitesStudio}</span>
              <span className="st-tuile-valeur">{NOMBRE.format(entonnoir.visiteursStudio)}</span>
              <span className="st-tuile-ecart">{m.vuesDetail(entonnoir.vuesStudio)}</span>
            </div>
            <div className="st-tuile">
              <span className="st-tuile-libelle">{m.clicsBandes}</span>
              <span className="st-tuile-valeur">{NOMBRE.format(entonnoir.clicsBandes)}</span>
              <span className="st-tuile-ecart">{`${entonnoir.tauxBandesPct.toFixed(1)} % (${NOMBRE.format(entonnoir.affichagesBandes)})`}</span>
            </div>
            <div className="st-tuile">
              <span className="st-tuile-libelle">{m.inscriptions}</span>
              <span className="st-tuile-valeur">{NOMBRE.format(entonnoir.inscriptionsPeriode)}</span>
              <span className="st-tuile-ecart">{m.inscriptionsTotal(entonnoir.inscriptionsTotal)}</span>
            </div>
          </div>

          <div className="st-grille">
            <ClassementSeo titre={m.parSource} lignes={sources} vide={t.statsRienEncore} />
            <ClassementSeo titre={m.parSortePage} lignes={sortesPages} vide={t.statsRienEncore} />
          </div>

          <section className="sets-bloc">
            <h3 className="st-titre">{m.bandesTitre}</h3>
            {entonnoir.bandes.length === 0 ? (
              <p className="sp-aide">{m.bandesVide}</p>
            ) : (
              <div className="admin-defile">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{m.colPage}</th>
                      <th>{m.colAff}</th>
                      <th>{m.colClics}</th>
                      <th>{m.colTaux}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entonnoir.bandes.map((b) => (
                      <tr key={b.sorte}>
                        <td>{m.sortes[b.sorte as SortePageSeo] ?? b.sorte}</td>
                        <td>{NOMBRE.format(b.affichages)}</td>
                        <td>{NOMBRE.format(b.clics)}</td>
                        <td>{b.affichages > 0 ? `${b.tauxPct.toFixed(1)} %` : '0 %'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="sets-bloc">
            <h3 className="st-titre">{m.robotsTitre}</h3>
            <p className="sp-aide">{m.robotsNote(robots.sessionsDirectes)}</p>
            {robots.villesRobots.length === 0 ? (
              <p className="sp-aide">{m.robotsVide}</p>
            ) : (
              <div className="admin-defile">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{m.colVille}</th>
                      <th>{m.colPays}</th>
                      <th>{m.colVisiteurs}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {robots.villesRobots.map((v) => (
                      <tr key={`${v.ville}-${v.pays}`}>
                        <td>{v.ville}</td>
                        <td>{v.pays}</td>
                        <td>{NOMBRE.format(v.visiteurs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </section>
  );
}
