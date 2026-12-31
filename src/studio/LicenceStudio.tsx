/* SA LICENCE DE SONAA STUDIO : #/studio/licence. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * Une seule page pour acheter, voir ce qu'on a et liberer un ordinateur. Le
 * logiciel l'ouvre quand l'essai est fini ou qu'il y a trop d'ordinateurs.
 *
 * UN PAIEMENT NE SE PERD PAS : si l'onglet de Stripe a ete ferme avant le
 * retour, la page reprend ici les paiements en attente. */

import { useCallback, useEffect, useState } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { confirmerAchat, lireMaLicence, lireMonnaie, ouvrirAchat, prixEcrit, retirerPoste, sessionDuRetour, type MaLicence, type Poste } from '../lib/licence-studio.ts';
import { DEVISES, deviseValide, type Devise } from '../lib/achat-studio.ts';
import { useSession } from '../lib/useSession.ts';
import '../atlas/credits.css';
import '../atlas/admin.css';
import '../atlas/sets.css';

//ms comment : Writes a day
const jour = (iso: string): string => new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

//ms comment : The page of the licence
export function LicenceStudio() {
  const mots = t.studioPage.licence;
  const { session, chargement } = useSession();
  const compte = session?.user.id;
  //ms comment : What the account may do, null while it loads
  const [ma, setMa] = useState<MaLicence | null>(null);
  //ms comment : Currency of the price, null until the country is known
  const [devise, setDevise] = useState<Devise | null>(null);
  //ms comment : Sentence shown after an action
  const [mot, setMot] = useState<string | null>(null);
  //ms comment : True while something is being asked
  const [occupe, setOccupe] = useState(false);

  //ms comment : Reads the licence again
  const relire = useCallback(async (): Promise<MaLicence | null> => {
    try {
      const m = await lireMaLicence();
      setMa(m);
      return m;
    } catch {
      setMot(mots.panne);
      return null;
    }
  }, [mots.panne]);
  //ms comment : Asks for the currency of the country, once there is something to buy
  const aVendre = ma?.ouverte === true && !ma.genre;
  useEffect(() => {
    if (aVendre) void lireMonnaie().then((d) => setDevise((choisie) => choisie ?? d));
  }, [aVendre]);
  //ms comment : Sets the title of the tab
  useEffect(() => {
    document.title = `${mots.titre} · SONAA`;
  }, [mots.titre]);
  //ms comment : Reads the licence, and finishes the payments left on the way
  useEffect(() => {
    if (chargement) return undefined;
    let la = true;
    void (async () => {
      const retour = sessionDuRetour(window.location.search);
      const m = await relire();
      const reste = [...new Set([...(retour ? [retour] : []), ...(m?.en_attente ?? [])])].slice(0, 5);
      const reponses = await Promise.all(reste.map(confirmerAchat));
      if (!la || reste.length === 0) return;
      /* merci seulement si la licence est vraiment la */
      if (reponses.includes(true)) setMot((await relire())?.genre ? mots.merci : mots.panne);
      else if (retour) setMot(reponses[0] === null ? mots.panne : mots.pasPaye);
    })();
    return () => {
      la = false;
    };
  }, [chargement, compte, relire, mots]);

  //ms comment : Goes to the payment page
  const acheter = async (): Promise<void> => {
    if (!devise) return;
    setOccupe(true);
    const url = await ouvrirAchat(langue, devise);
    if (url) {
      window.location.assign(url);
      return;
    }
    setOccupe(false);
    setMot(mots.panne);
  };
  //ms comment : Frees the place of a computer
  const retirer = async (p: Poste): Promise<void> => {
    if (!window.confirm(mots.retirerSur)) return;
    try {
      await retirerPoste(p.poste);
      await relire();
      setMot(null);
    } catch {
      setMot(mots.panne);
    }
  };

  const essai = ma?.essai_fin ?? null;
  const phrase = !ma
    ? t.chargement
    : ma.genre
      ? mots[ma.genre]
      : !ma.ouverte
        ? mots.fermee
        : essai
          ? new Date(essai).getTime() > Date.now()
            ? mots.essai(jour(essai))
            : mots.essaiFini
          : mots.sans(ma.essai_jours);
  const prix = aVendre && devise ? ((ma.mon_prix ?? ma.prix)?.[devise] ?? null) : null;
  const normal = (devise && ma?.prix?.[devise]) ?? null;
  return (
    <>
      <EnTeteSite />
      <main className="credits sets-page">
        <header className="tete-affiche" data-fond="nuit" data-titre="long">
          <AfficheDePage de="profil" />
          <h1>{mots.titre}</h1>
          <p>{phrase}</p>
        </header>
        {mot && (
          <p className="sp-aide" role="status">
            {mot}
          </p>
        )}
        {prix !== null && ma && devise && (
          <section className="sets-bloc">
            <h2>{prixEcrit(prix, devise, langue)}</h2>
            <div className="sp-champs">
            <p className="sp-aide">
              {normal !== null && prix < normal && `${mots.moitie(prixEcrit(normal, devise, langue))} `}
              {mots.comprend(ma.postes_max)}
            </p>
            <label className="sp-label">
              {t.studioPage.vente.devise}
              <select value={devise} onChange={(e) => deviseValide(e.target.value) && setDevise(e.target.value)}>
                {DEVISES.map((d) => (
                  <option key={d} value={d}>
                    {t.studioPage.vente[d]}
                  </option>
                ))}
              </select>
            </label>
            {session ? (
              <button type="button" className="sp-action" disabled={occupe} onClick={() => void acheter()}>
                {mots.acheter}
              </button>
            ) : (
              <button type="button" className="sp-action" onClick={() => window.dispatchEvent(new Event('sonaa:connexion'))}>
                {t.seConnecter}
              </button>
            )}
            </div>
          </section>
        )}
        {!session && !chargement && !aVendre && (
          <div className="sp-modif-actions">
            <button type="button" className="sp-action" onClick={() => window.dispatchEvent(new Event('sonaa:connexion'))}>
              {t.seConnecter}
            </button>
          </div>
        )}
        {ma?.genre && (
          <section className="sets-bloc">
            <h2>{mots.postes(ma.postes.length, ma.postes_max)}</h2>
            <p className="sp-aide">{mots.postesAide}</p>
            {ma.postes.length > 0 && (
              <div className="admin-defile">
                <table className="admin-table">
                  <tbody>
                    {ma.postes.map((p) => (
                      <tr key={p.poste}>
                        <td>{p.nom || mots.ordinateur}</td>
                        <td>{jour(p.vu_le)}</td>
                        <td>
                          <button type="button" onClick={() => void retirer(p)}>
                            {mots.retirer}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
        <PiedDePage />
      </main>
    </>
  );
}
