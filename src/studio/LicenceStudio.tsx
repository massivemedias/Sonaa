/* SA LICENCE DE SONAA STUDIO : #/studio/licence. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * LE RECU DE LA COMMANDE A 0 $, AVEC UN PRIX (Mika, 2 janvier 2027 :
 * « dailleurs faudrait faire l'interface de paiement »). Meme papier que
 * ObtenirStudio.tsx ; la carte se tape chez Stripe, jamais ici. Paye, le recu
 * devient les telechargements.
 *
 * Une seule page pour acheter, voir ce qu'on a et liberer un ordinateur. Le
 * logiciel l'ouvre quand l'essai est fini ou qu'il y a trop d'ordinateurs.
 *
 * UN PAIEMENT NE SE PERD PAS : si l'onglet de Stripe a ete ferme avant le
 * retour, la page reprend ici les paiements en attente. */

import { useCallback, useEffect, useState } from 'react';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { confirmerAchat, lireMaLicence, lireMonnaie, ouvrirAchat, prixEcrit, retirerPoste, sessionDuRetour, type MaLicence, type Poste } from '../lib/licence-studio.ts';
import { DEVISES, deviseValide, type Devise } from '../lib/achat-studio.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import { MENTION_VST, systemeDe, type Systeme } from '../lib/studio.ts';
import { useSession } from '../lib/useSession.ts';
import { EnTeteStudio } from './BarreStudio.tsx';
import { FilAriane } from './StudioPagesSeo.tsx';
import './aide-studio.css';
import './licence-studio.css';

//ms comment : Writes a day
const jour = (iso: string): string => new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

//ms comment : Opens the window to sign in
const seConnecter = (): void => void window.dispatchEvent(new Event('sonaa:connexion'));

//ms comment : The two files to download, the one of this computer first
function Fichiers() {
  const paquets = useSortieStudio();
  if (!paquets) return null;
  const ordre: readonly Systeme[] = systemeDe(navigator.userAgent, navigator.maxTouchPoints) === 'windows' ? ['windows', 'mac'] : ['mac', 'windows'];
  return (
    <div className="lic-fichiers">
      {ordre.map((s) => (
        <a key={s} className="stu-geste" href={paquets[s]}>
          {t.studioTelecharger[s]}
        </a>
      ))}
    </div>
  );
}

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
  const rabais = prix !== null && normal !== null && prix < normal ? normal - prix : 0;
  const titre = ma?.genre ? mots.titre : mots.acheter;
  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche" data-fond="nuit" data-titre="long">
            <AfficheDePage de="mixtapes" />
            <FilAriane items={[{ nom: 'SONAA', href: '#/' }, { nom: 'Sonaa Studio', href: '#/studio' }, { nom: titre }]} />
            <h1>{titre}</h1>
            <p>{phrase}</p>
          </header>
        </div>
        <section className="stu-large stu-seo-corps cmd">
          <div className="cmd-recu" aria-labelledby="lic-recu" role="group">
            <div className="cmd-bandes" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <i key={n} />
              ))}
            </div>
            <h2 id="lic-recu">{ma?.genre ? mots.aToi : t.contact.commande.recu}</h2>
            {mot && (
              <p className="lic-mot" role="status">
                {mot}
              </p>
            )}
            <dl>
              <div className="cmd-produit">
                <dt>Sonaa Studio</dt>
                <dd>{normal !== null && prix !== null && devise ? prixEcrit(normal, devise, langue) : ''}</dd>
              </div>
              {rabais > 0 && devise && (
                <div className="lic-rabais">
                  <dt>{mots.rabais}</dt>
                  <dd>{`\u2212\u00a0${prixEcrit(rabais, devise, langue)}`}</dd>
                </div>
              )}
              {mots.lignes(ma?.postes_max ?? 3).map(([quoi, combien]) => (
                <div key={quoi}>
                  <dt>{quoi}</dt>
                  <dd>{combien}</dd>
                </div>
              ))}
              {session && (
                <div>
                  <dt>{t.contact.commande.compte}</dt>
                  <dd className="cmd-compte">{session.user.email}</dd>
                </div>
              )}
              {prix !== null && devise && (
                <>
                  <div>
                    <dt>
                      <label htmlFor="lic-devise">{t.studioPage.vente.devise}</label>
                    </dt>
                    <dd>
                      <select id="lic-devise" className="lic-devise" value={devise} onChange={(e) => deviseValide(e.target.value) && setDevise(e.target.value)}>
                        {DEVISES.map((d) => (
                          <option key={d} value={d}>
                            {t.studioPage.vente[d]}
                          </option>
                        ))}
                      </select>
                    </dd>
                  </div>
                  <div className="cmd-total lic-total">
                    <dt>{t.contact.commande.total}</dt>
                    <dd>{prixEcrit(prix, devise, langue)}</dd>
                  </div>
                </>
              )}
            </dl>
            {ma?.genre ? (
              <Fichiers />
            ) : session && prix !== null ? (
              <button type="button" className="stu-geste" disabled={occupe} onClick={() => void acheter()}>
                {occupe ? mots.ouverture : mots.payer}
              </button>
            ) : (
              !session &&
              !chargement && (
                <button type="button" className="stu-geste" onClick={seConnecter}>
                  {prix !== null ? mots.connecter : t.seConnecter}
                </button>
              )
            )}
            {prix !== null && <p className="cmd-note">{session ? mots.chezStripe : mots.pourquoiCompte}</p>}
          </div>
          <div className="cmd-suite">
            <h2>{ma?.genre ? mots.ouvrirTitre : t.contact.commande.suiteTitre}</h2>
            <ol className="aid-etapes">
              {(ma?.genre ? mots.etapesOuvrir : mots.etapesAchat).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ol>
            {ma?.genre ? (
              <>
                <h2 className="cmd-questions">{mots.postes(ma.postes.length, ma.postes_max)}</h2>
                <ul className="lic-postes">
                  {ma.postes.map((p) => (
                    <li key={p.poste}>
                      <strong>{p.nom || mots.ordinateur}</strong>
                      <span>{jour(p.vu_le)}</span>
                      <button type="button" onClick={() => void retirer(p)}>
                        {mots.retirer}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="lic-aide">{mots.postesAide}</p>
              </>
            ) : (
              <>
                <h2 className="cmd-questions">{t.contact.commande.questionsTitre}</h2>
                <dl className="stu-boite">
                  {mots.questions.map(([q, r]) => (
                    <div key={q}>
                      <dt>{q}</dt>
                      <dd>{r}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            <p className="stu-seo-liens-rangee">
              <a href="#/studio/morceau">{t.premierMorceau.menu}</a>
              <a href="#/studio/aide">{t.contact.aide.menu}</a>
              <a href="#/studio">{t.studioSeo.retourStudio}</a>
            </p>
          </div>
        </section>
        <p className="stu-large stu-mention" lang="en">
          {MENTION_VST}
        </p>
        <PiedDePage />
      </main>
    </>
  );
}
