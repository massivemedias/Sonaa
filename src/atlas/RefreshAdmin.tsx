/* L'ONGLET REFRESH DE L'ADMIN (28 novembre 2026, refonte gratuite 1er janvier 2027).
 *
 * Mika : « refait le bouton Refresh ! et je veux que ce soit gratuit ! donc code le tout ! »
 * Le bouton lance la tache refresh.yml en un seul clic, sans aucun jeton IA.
 * Ce qu'elle trouve arrive dans une PR, jamais en ligne directement. L'onglet
 * montre les cinq dernieres passes et les PR qui attendent, et se relit toutes
 * les vingt secondes tant qu'une passe tourne. */

import { useCallback, useEffect, useState } from 'react';
import { etatRefresh, lancerRefresh, PARTIES_REFRESH, type EtatRefresh, type PartieRefresh } from '../lib/refresh.ts';
import { langue, t } from '../langue/langue.ts';

//ms comment : Writes a date
const quand = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

//ms comment : The button that searches for new things for free
export function RefreshAdmin() {
  //ms comment : What the server says about the last search
  const [etat, setEtat] = useState<EtatRefresh | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Parts chosen
  const [choisies, setChoisies] = useState<ReadonlySet<PartieRefresh>>(new Set(PARTIES_REFRESH));
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : True just after the start
  const [lance, setLance] = useState(false);

  //ms comment : Asks the server where the search is
  const relire = useCallback(() => {
    etatRefresh()
      .then((e) => {
        setEtat(e);
        setErreur(null);
      })
      .catch((e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
  }, []);

  //ms comment : Asks at the start
  useEffect(relire, [relire]);

  const enCours = etat?.passes.some((p) => p.etat !== 'completed') ?? false;
  //ms comment : Asks again while the search runs
  useEffect(() => {
    if (!enCours && !lance) return;
    const minuterie = window.setInterval(relire, 20000);
    return () => window.clearInterval(minuterie);
  }, [enCours, lance, relire]);

  //ms comment : Adds or removes a part
  const basculer = (p: PartieRefresh): void => {
    setChoisies((avant) => {
      const apres = new Set(avant);
      if (apres.has(p)) apres.delete(p);
      else apres.add(p);
      return apres;
    });
  };

  //ms comment : Selects or clears all parts at once
  const basculerTout = (): void => {
    setChoisies((avant) => (avant.size === PARTIES_REFRESH.length ? new Set() : new Set(PARTIES_REFRESH)));
  };

  //ms comment : Starts the free search in one click
  const lancer = async (): Promise<void> => {
    setEnvoi(true);
    try {
      await lancerRefresh(PARTIES_REFRESH.filter((p) => choisies.has(p)));
      setLance(true);
      /* GitHub met quelques secondes a montrer la nouvelle passe. */
      window.setTimeout(relire, 4000);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : t.adminLectureImpossible);
    } finally {
      setEnvoi(false);
    }
  };

  const toutCoche = choisies.size === PARTIES_REFRESH.length;

  return (
    <section className="sets-bloc admin-refresh">
      <h2>{t.refreshTitre}</h2>
      <p className="sp-aide">{t.refreshExplication}</p>
      <fieldset className="admin-refresh-parties">
        <legend>
          <span>{t.refreshQuoi}</span>
          <button type="button" className="admin-lien admin-refresh-tout" onClick={basculerTout}>
            {toutCoche ? t.refreshToutDecocher : t.refreshToutCocher}
          </button>
        </legend>
        {PARTIES_REFRESH.map((p) => (
          <label key={p}>
            <input type="checkbox" checked={choisies.has(p)} onChange={() => basculer(p)} />
            <span>{t.refreshPartie(p)}</span>
          </label>
        ))}
      </fieldset>
      <div className="admin-refresh-barre">
        <button
          type="button"
          className="sp-action admin-refresh-bouton"
          disabled={envoi || enCours || choisies.size === 0}
          onClick={() => void lancer()}
        >
          {enCours ? t.refreshEnCours : t.refreshBouton}
        </button>
        <span className="admin-refresh-gratuit">{t.refreshGratuit}</span>
      </div>
      {lance && !enCours && <p className="sp-aide">{t.refreshLance}</p>}
      {erreur && <p className="sp-aide">{t.refreshErreur(erreur)}</p>}

      {etat && etat.prs.length > 0 && (
        <>
          <h3>{t.refreshAValider}</h3>
          <ul className="admin-refresh-liste">
            {etat.prs.map((pr) => (
              <li key={pr.numero}>
                <a href={pr.adresse} target="_blank" rel="noreferrer">
                  #{pr.numero} {pr.titre}
                </a>
              </li>
            ))}
          </ul>
          <p className="sp-aide">
            <a href="#/admin/nouveautes">{t.adminNouveautes}</a> · {t.refreshPublier}
          </p>
        </>
      )}

      {etat && etat.passes.length > 0 && (
        <>
          <h3>{t.refreshPasses}</h3>
          <div className="admin-defile">
            <table className="admin-table">
              <tbody>
                {etat.passes.map((p) => (
                  <tr key={p.id}>
                    <td>{quand(p.debut)}</td>
                    <td>{t.refreshStatut(p.etat, p.issue)}</td>
                    <td>
                      <a href={p.adresse} target="_blank" rel="noreferrer">
                        {t.refreshJournal}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
