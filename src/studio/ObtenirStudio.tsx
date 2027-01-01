/* LA COMMANDE DE SONAA STUDIO, #/studio/obtenir. Voir
 * docs/adr/ADR-154-ecrire-a-sonaa.md.
 *
 * Mika, le 31 decembre 2026 : « il va falloir que je fasse une interface de
 * paiement.. pour le coup Sonaa Studio Beta est gratuit et ce sera 0$ ». Un
 * recu, donc, comme chez un disquaire : ce qu'on emporte, le prix, le total, et
 * le bouton. AUCUNE CARTE N'EST DEMANDEE, et aucun prix a venir n'est ecrit. Le
 * vrai paiement est celui de l'ADR-151.
 *
 * LE COMPTE ET LES JOURS QUI RESTENT depuis l'ADR-164 : « c'est relie au compte
 * donc quoiqu'il arrive il y a un decompte » (Mika, le meme soir). */

import { useEffect } from 'react';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { joursDeBeta, useFinBeta } from '../lib/fin-beta.ts';
import { MENTION_VST, systemeDe } from '../lib/studio.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import { useSession } from '../lib/useSession.ts';
import { EnTeteStudio } from './BarreStudio.tsx';
import { Decompte } from './Decompte.tsx';
import { GesteStudio } from './GesteStudio.tsx';
import { FilAriane } from './StudioPagesSeo.tsx';
import './aide-studio.css';

//ms comment : Last day of the beta, in words; fin = end in milliseconds
const dernierJour = (fin: number): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { timeZone: 'America/Toronto', day: 'numeric', month: 'long', year: 'numeric' }).format(fin - 1);

//ms comment : The order page of Sonaa Studio, free during the beta
export function ObtenirStudio() {
  const mots = t.contact.commande;
  const sorti = useSortieStudio() !== null;
  const { session } = useSession();
  const fin = useFinBeta();
  const jours = joursDeBeta(fin, Date.now());
  //ms comment : Sets the title and goes to the top
  useEffect(() => {
    document.title = mots.titreSeo;
    window.scrollTo(0, 0);
  }, [mots.titreSeo]);
  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche" data-fond="nuit" data-titre="long">
            <AfficheDePage de="mixtapes" />
            <FilAriane items={[{ nom: 'SONAA', href: '#/' }, { nom: 'Sonaa Studio', href: '#/studio' }, { nom: mots.titre }]} />
            <h1>{mots.titre}</h1>
            <p>{mots.chapeau}</p>
            <Decompte />
          </header>
        </div>
        <section className="stu-large stu-seo-corps cmd">
          <div className="cmd-recu" aria-labelledby="cmd-recu" role="group">
            <div className="cmd-bandes" aria-hidden="true">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <i key={n} />
              ))}
            </div>
            <h2 id="cmd-recu">{mots.recu}</h2>
            <dl>
              <div className="cmd-produit">
                <dt>{mots.produit}</dt>
                <dd>{mots.zero}</dd>
              </div>
              {mots.lignes.map(([quoi, combien]) => (
                <div key={quoi}>
                  <dt>{quoi}</dt>
                  <dd>{combien}</dd>
                </div>
              ))}
              <div>
                <dt>{mots.compte}</dt>
                <dd className="cmd-compte">{session?.user.email ?? mots.compteCree}</dd>
              </div>
              <div>
                <dt>{mots.acces}</dt>
                <dd>{mots.accesJusquau(dernierJour(fin))}</dd>
              </div>
              <div>
                <dt>{mots.taxes}</dt>
                <dd>{mots.zero}</dd>
              </div>
              <div className="cmd-total">
                <dt>{mots.total}</dt>
                <dd>{mots.zero}</dd>
              </div>
            </dl>
            {jours > 0 ? (
              <>
                <p className="cmd-jours">
                  <strong>{jours}</strong> <span>{mots.joursRestants(jours)}</span>
                </p>
                <GesteStudio commande={{ bouton: mots.bouton, fait: mots.commandee }} />
                <p className="cmd-note">{systemeDe(navigator.userAgent, navigator.maxTouchPoints) ? mots.sansCarte : `${mots.sansCarte} ${mots.surTelephone}`}</p>
              </>
            ) : (
              <div className="cmd-finie">
                <p>{mots.finieTitre}</p>
                <p className="cmd-note">{mots.finieTexte}</p>
              </div>
            )}
          </div>
          <div className="cmd-suite">
            <h2>{mots.suiteTitre}</h2>
            <ol className="aid-etapes">
              {(sorti ? mots.suiteApres : mots.suiteAvant).map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ol>
            <h2 className="cmd-questions">{mots.questionsTitre}</h2>
            <dl className="stu-boite">
              {mots.questions.map((q) => (
                <div key={q.q}>
                  <dt>{q.q}</dt>
                  <dd>{q.r}</dd>
                </div>
              ))}
            </dl>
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
