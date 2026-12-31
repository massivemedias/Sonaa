/* LA BETA DE SONAA STUDIO ET SON INTERRUPTEUR, dans l'admin. Voir
 * docs/adr/ADR-150-eteindre-la-beta.md.
 *
 * Rien ne s'arrete chez quelqu'un qui joue : le logiciel n'obeit qu'a son
 * lancement suivant. */

import { useEffect, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { donnerLicence } from '../lib/licence-studio.ts';
import { betaFinie, couperTesteur, dernierJour, finApres, lireBeta, listerTesteurs, reglerBeta, type ReglesBeta, type TesteurBeta } from '../lib/beta-admin.ts';
import { SortieStudioAdmin } from './SortieStudioAdmin.tsx';
import { VenteStudioAdmin } from './VenteStudioAdmin.tsx';

//ms comment : Writes a date and time
const moment = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
//ms comment : Writes a day of the calendar, given as year-month-day
const jourEcrit = (jour: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${jour}T12:00:00Z`));
//ms comment : Reads an error as a sentence
const lireErreur = (e: unknown): string => (e instanceof Error ? e.message : t.adminLectureImpossible);

//ms comment : The beta of Sonaa Studio, in the admin
export function BetaStudioAdmin() {
  const mots = t.studioPage.beta;
  //ms comment : Rules saved on the site, null while they load
  const [regles, setRegles] = useState<ReglesBeta | null>(null);
  //ms comment : Rules being typed
  const [brouillon, setBrouillon] = useState<ReglesBeta | null>(null);
  //ms comment : Last day being typed
  const [jour, setJour] = useState('');
  //ms comment : People who opened the beta
  const [gens, setGens] = useState<TesteurBeta[]>([]);
  //ms comment : Sentence shown after an action
  const [mot, setMot] = useState<string | null>(null);
  //ms comment : Counts the gifts, so that the list of owners is read again
  const [tour, setTour] = useState(0);
  //ms comment : Shows saved rules in the form
  const montrer = (r: ReglesBeta): void => {
    setRegles(r);
    setBrouillon(r);
    setJour(dernierJour(r.fin));
  };
  //ms comment : Reads everything
  useEffect(() => {
    Promise.all([lireBeta(), listerTesteurs()])
      .then(([r, g]) => {
        if (r) montrer(r);
        else setMot(t.adminLectureImpossible);
        setGens(g);
      })
      .catch((e: unknown) => setMot(lireErreur(e)));
  }, []);
  if (!regles || !brouillon) return <p className="sp-aide">{mot ?? t.chargement}</p>;

  //ms comment : Saves rules, then says so
  const garder = async (r: ReglesBeta): Promise<void> => {
    try {
      await reglerBeta(r);
      montrer(r);
      setMot(mots.garde);
    } catch (e) {
      setMot(lireErreur(e));
    }
  };
  //ms comment : Turns the beta off or on for everybody; the text being typed is left alone
  const basculer = (): void => {
    if (!regles.eteinte && !window.confirm(mots.confirmer)) return;
    void garder({ ...regles, eteinte: !regles.eteinte });
  };
  //ms comment : Saves the form
  const envoyer = (e: FormEvent): void => {
    e.preventDefault();
    const fin = finApres(jour);
    if (!fin) {
      setMot(mots.dateFausse);
      return;
    }
    void garder({ ...brouillon, fin });
  };
  //ms comment : Turns the beta off or on for one person
  const couper = async (g: TesteurBeta): Promise<void> => {
    const coupee = g.coupe_le === null;
    try {
      await couperTesteur(g.user_id, coupee);
      setGens((avant) => avant.map((x) => (x.user_id === g.user_id ? { ...x, coupe_le: coupee ? new Date().toISOString() : null } : x)));
      setMot(null);
    } catch (e) {
      setMot(lireErreur(e));
    }
  };
  //ms comment : Gives the app for life to one person
  const offrir = async (g: TesteurBeta): Promise<void> => {
    if (!window.confirm(t.studioPage.vente.offrirSur(g.courriel))) return;
    try {
      await donnerLicence(g.user_id, true);
      setMot(t.studioPage.vente.offert(g.courriel));
      setTour((n) => n + 1);
    } catch (e) {
      setMot(lireErreur(e));
    }
  };
  //ms comment : One text field of the form
  const champ = (nom: 'message_fr' | 'message_en' | 'bouton_fr' | 'bouton_en' | 'lien', libelle: string, max: number, exemple: string) => (
    <label className="sp-label">
      {libelle}
      <input type="text" maxLength={max} placeholder={exemple} value={brouillon[nom]} onChange={(e) => setBrouillon({ ...brouillon, [nom]: e.target.value })} />
    </label>
  );
  const finie = betaFinie(regles, Date.now());

  return (
    <>
      <SortieStudioAdmin />
      <section className="sets-bloc">
        <h2>{regles.eteinte ? mots.eteinte : finie ? mots.finie(jourEcrit(dernierJour(regles.fin))) : mots.ouverte(jourEcrit(dernierJour(regles.fin)))}</h2>
        <div className="sp-champs">
          <p className="sp-aide">{mots.regle}</p>
          <div className="sp-item-actions">
            <button type="button" onClick={basculer}>
              {regles.eteinte ? mots.rallumer : mots.eteindre}
            </button>
          </div>
          {mot && (
            <p className="sp-aide" role="status">
              {mot}
            </p>
          )}
          <form className="sp-champs" style={{ width: '100%' }} onSubmit={envoyer}>
            <label className="sp-label">
              {mots.dernierJour}
              <input type="date" required value={jour} onChange={(e) => setJour(e.target.value)} />
            </label>
            <label className="sp-label">
              {mots.versionMin}
              <input type="text" inputMode="numeric" pattern="[0-9]{1,6}" required value={String(brouillon.version_min)} onChange={(e) => setBrouillon({ ...brouillon, version_min: Number(e.target.value.replace(/\D/g, '').slice(0, 6)) })} />
            </label>
            {champ('message_fr', mots.messageFr, 90, 'Merci, la bêta est finie.')}
            {champ('message_en', mots.messageEn, 90, 'Thank you, the beta is over.')}
            {champ('bouton_fr', mots.boutonFr, 30, 'Voir la nouvelle version')}
            {champ('bouton_en', mots.boutonEn, 30, 'See the new version')}
            {champ('lien', mots.lien, 300, 'https://sonaa.ca/studio/')}
            <button type="submit" className="sp-action">
              {mots.enregistrer}
            </button>
          </form>
        </div>
      </section>
      <section className="sets-bloc">
        <h2>{mots.compte(gens.length)}</h2>
        {gens.length > 0 && (
          <div className="admin-defile">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.tonAdresse}</th>
                  <th>{mots.version}</th>
                  <th>{mots.vu}</th>
                  <th>{mots.retours}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {gens.map((g) => (
                  <tr key={g.user_id} className={g.coupe_le ? 'admin-regle' : undefined}>
                    <td>{g.courriel}</td>
                    <td>1.2.{g.version}</td>
                    <td>{moment(g.vu_le)}</td>
                    <td>{g.retours}</td>
                    <td>
                      <button type="button" onClick={() => void couper(g)}>
                        {g.coupe_le ? mots.rallumer : mots.couper}
                      </button>{' '}
                      <button type="button" onClick={() => void offrir(g)}>
                        {t.studioPage.vente.offrir}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <VenteStudioAdmin tour={tour} />
    </>
  );
}
