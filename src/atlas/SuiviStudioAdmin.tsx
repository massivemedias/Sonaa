/* SUIVI TECHNIQUE ET D'UTILISATION DE SONAA STUDIO, dans l'admin.
 * Voir docs/adr/ADR-167-suivi-diagnostic-studio.md. */

import { Fragment, useEffect, useMemo, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import {
  filtrerSuivi,
  formaterDuree,
  lireDetailSuiviStudio,
  listerSuiviStudio,
  resumerSuivi,
  trierSuivi,
  type AppareilStudio,
  type DetailSuiviStudio,
  type SessionStudio,
  type TriSuiviStudio,
  type UtilisateurSuiviStudio,
} from '../lib/suivi-studio-admin.ts';

//ms comment : Formats a timestamp for the admin table
const moment = (iso: string | null): string => {
  if (!iso) return '·';
  return new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
};

//ms comment : Formats audio driver, sample rate, and buffer size
const decrireAudio = (pilote: string, hz: number, tampon: number): string => {
  const parts: string[] = [];
  if (pilote) parts.push(pilote);
  if (hz > 0) parts.push(`${hz} Hz`);
  if (tampon > 0) parts.push(String(tampon));
  return parts.length > 0 ? parts.join(', ') : '·';
};

//ms comment : Renders an error as a short readable string
const lireErreur = (e: unknown): string => (e instanceof Error ? e.message : t.adminLectureImpossible);

//ms comment : Per-user Sonaa Studio telemetry view inside the admin dashboard
export function SuiviStudioAdmin() {
  const mots = t.studioPage.suivi;
  //ms comment : Aggregated rows loaded from Supabase, null while loading
  const [lignes, setLignes] = useState<UtilisateurSuiviStudio[] | null>(null);
  //ms comment : Search text entered by the moderator
  const [recherche, setRecherche] = useState('');
  //ms comment : Active sort order
  const [tri, setTri] = useState<TriSuiviStudio>('activite');
  //ms comment : Expanded user identifier
  const [ouvert, setOuvert] = useState<string | null>(null);
  //ms comment : Cached per-user detail payloads
  const [details, setDetails] = useState<Record<string, DetailSuiviStudio>>({});
  //ms comment : User currently loading detail data
  const [enCours, setEnCours] = useState<string | null>(null);
  //ms comment : Error shown when a query fails
  const [erreur, setErreur] = useState<string | null>(null);

  //ms comment : Loads the per-user telemetry summary on mount
  useEffect(() => {
    listerSuiviStudio()
      .then(setLignes)
      .catch((e: unknown) => setErreur(lireErreur(e)));
  }, []);

  //ms comment : Filtered and sorted rows
  const affichees = useMemo(
    () => (lignes ? trierSuivi(filtrerSuivi(lignes, recherche), tri) : []),
    [lignes, recherche, tri],
  );
  //ms comment : Summary totals for the visible rows
  const resume = useMemo(() => resumerSuivi(affichees), [affichees]);

  //ms comment : Expands or collapses a user's device and session history
  const basculer = async (userId: string): Promise<void> => {
    if (ouvert === userId) {
      setOuvert(null);
      return;
    }
    setOuvert(userId);
    if (details[userId]) return;
    setEnCours(userId);
    try {
      const detail = await lireDetailSuiviStudio(userId);
      if (detail) setDetails((avant) => ({ ...avant, [userId]: detail }));
    } catch (e) {
      setErreur(lireErreur(e));
    } finally {
      setEnCours((courant) => (courant === userId ? null : courant));
    }
  };

  if (erreur && !lignes) return <p className="sp-aide">{erreur}</p>;
  if (!lignes) return <p className="sp-aide">{t.chargement}</p>;

  return (
    <section className="sets-bloc">
      <h2>{mots.titre}</h2>
      <p className="sp-aide">{mots.intro}</p>
      {erreur && (
        <p className="sp-aide" role="status">
          {erreur}
        </p>
      )}
      <dl className="admin-suivi-resume">
        <div>
          <dt>{mots.resume.utilisateurs}</dt>
          <dd>{resume.utilisateurs}</dd>
        </div>
        <div>
          <dt>{mots.resume.sessions}</dt>
          <dd>{resume.sessions}</dd>
        </div>
        <div>
          <dt>{mots.resume.duree}</dt>
          <dd>{formaterDuree(resume.dureeTotaleS, langue)}</dd>
        </div>
        <div>
          <dt>{mots.resume.plantages}</dt>
          <dd className={resume.plantages > 0 ? 'admin-suivi-alerte' : undefined}>{resume.plantages}</dd>
        </div>
        <div>
          <dt>{mots.resume.xruns}</dt>
          <dd>{resume.xruns}</dd>
        </div>
        <div>
          <dt>{mots.resume.exports}</dt>
          <dd>{resume.exports}</dd>
        </div>
        <div>
          <dt>{mots.resume.publications}</dt>
          <dd>{resume.publications}</dd>
        </div>
      </dl>

      <div className="admin-suivi-outils">
        <input
          type="search"
          aria-label={mots.recherche}
          placeholder={mots.recherche}
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <label className="admin-suivi-tri">
          <span>{mots.trierPar}</span>
          <select value={tri} onChange={(e) => setTri(e.target.value as TriSuiviStudio)}>
            <option value="activite">{mots.tris.activite}</option>
            <option value="duree">{mots.tris.duree}</option>
            <option value="sessions">{mots.tris.sessions}</option>
            <option value="plantages">{mots.tris.plantages}</option>
          </select>
        </label>
      </div>

      {affichees.length === 0 ? (
        <p className="sp-aide">{mots.vide}</p>
      ) : (
        <div className="admin-defile">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{mots.colonnes.utilisateur}</th>
                <th>{mots.colonnes.appareil}</th>
                <th>{mots.colonnes.version}</th>
                <th>{mots.colonnes.sessions}</th>
                <th>{mots.colonnes.duree}</th>
                <th>{mots.colonnes.stabilite}</th>
                <th>{mots.colonnes.vu}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {affichees.map((u) => {
                const estOuvert = ouvert === u.user_id;
                const detail = details[u.user_id];
                return (
                  <Fragment key={u.user_id}>
                    <tr>
                      <td>
                        <div>{u.nom_complet || u.courriel}</div>
                        <small className="admin-suivi-sub">
                          {[u.nom_complet ? u.courriel : '', u.nom ?? '', mots.retours(u.retours)].filter(Boolean).join(' · ')}
                        </small>
                      </td>
                      <td>
                        <div>{u.dernier_modele || u.dernier_os || '·'}</div>
                        <small className="admin-suivi-sub">
                          {[u.dernier_os, u.nb_appareils > 1 ? mots.appareils(u.nb_appareils) : ''].filter(Boolean).join(' · ') || '·'}
                        </small>
                      </td>
                      <td>{u.derniere_version || '·'}</td>
                      <td>{u.nb_sessions}</td>
                      <td>
                        <div>{formaterDuree(u.duree_totale_s, langue)}</div>
                        <small className="admin-suivi-sub">{mots.moyenne(formaterDuree(u.duree_moyenne_s, langue))}</small>
                      </td>
                      <td>
                        <div className={u.nb_plantages > 0 ? 'admin-suivi-alerte' : undefined}>
                          {mots.plantages(u.nb_plantages)}
                        </div>
                        <small className="admin-suivi-sub">{mots.xruns(u.total_xruns)}</small>
                      </td>
                      <td>{moment(u.derniere_vue_le)}</td>
                      <td>
                        <button type="button" className="admin-lien" aria-expanded={estOuvert} onClick={() => void basculer(u.user_id)}>
                          {estOuvert ? mots.fermer : mots.details}
                        </button>
                      </td>
                    </tr>
                    {estOuvert && (
                      <tr className="admin-suivi-detail-ligne">
                        <td colSpan={8}>
                          {enCours === u.user_id && !detail ? (
                            <p className="sp-aide">{t.chargement}</p>
                          ) : detail ? (
                            <DetailUtilisateur detail={detail} />
                          ) : (
                            <p className="sp-aide">{t.adminLectureImpossible}</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

//ms comment : Renders the devices and sessions detail tables for one selected user
function DetailUtilisateur({ detail }: { detail: DetailSuiviStudio }) {
  const mots = t.studioPage.suivi;
  return (
    <div className="admin-suivi-detail">
      <h3>{mots.detail.appareils}</h3>
      {detail.appareils.length === 0 ? (
        <p className="sp-aide">{mots.vide}</p>
      ) : (
        <div className="admin-defile">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{mots.detail.modele}</th>
                <th>{mots.detail.os}</th>
                <th>{mots.detail.cpu}</th>
                <th>{mots.detail.ecran}</th>
                <th>{mots.detail.audio}</th>
                <th>{mots.detail.plugins}</th>
                <th>{mots.detail.version}</th>
                <th>{mots.detail.langue}</th>
                <th>{mots.detail.vu}</th>
              </tr>
            </thead>
            <tbody>
              {detail.appareils.map((a: AppareilStudio) => (
                <tr key={a.poste}>
                  <td>{a.modele || '·'}</td>
                  <td>{[a.os, a.arch].filter(Boolean).join(' · ') || '·'}</td>
                  <td>{[a.cpu, a.ram_go > 0 ? `${a.ram_go} Go` : ''].filter(Boolean).join(' · ') || '·'}</td>
                  <td>{a.ecran || '·'}</td>
                  <td>{decrireAudio(a.audio_pilote, a.audio_hz, a.audio_tampon)}</td>
                  <td>{a.plugins_tiers}</td>
                  <td>{a.version || '·'}</td>
                  <td>{[a.langue, a.theme].filter(Boolean).join(' · ') || '·'}</td>
                  <td>{moment(a.derniere_vue_le)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h3>{mots.detail.sessions}</h3>
      {detail.sessions.length === 0 ? (
        <p className="sp-aide">{mots.vide}</p>
      ) : (
        <div className="admin-defile">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{mots.detail.debut}</th>
                <th>{mots.detail.duree}</th>
                <th>{mots.detail.version}</th>
                <th>{mots.detail.os}</th>
                <th>{mots.detail.audio}</th>
                <th>{mots.detail.xruns}</th>
                <th>{mots.detail.activite}</th>
                <th>{mots.detail.etat}</th>
              </tr>
            </thead>
            <tbody>
              {detail.sessions.map((s: SessionStudio) => (
                <tr key={s.id} className={!s.plantage && s.fermee ? 'admin-regle' : undefined}>
                  <td>{moment(s.debut_le)}</td>
                  <td>{formaterDuree(s.duree_s, langue)}</td>
                  <td>{s.version || '·'}</td>
                  <td>{s.os || '·'}</td>
                  <td>{decrireAudio(s.audio_pilote, s.audio_hz, s.audio_tampon)}</td>
                  <td>{s.xruns}</td>
                  <td>{`${s.exports} / ${s.publications}`}</td>
                  <td className={s.plantage ? 'admin-suivi-alerte' : undefined}>
                    {s.plantage ? mots.etats.plantage : s.fermee ? mots.etats.normale : mots.etats.enCours}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
