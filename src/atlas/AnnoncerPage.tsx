/* LA PAGE « ANNONCEZ SUR SONAA », celle que Mika envoie aux magasins. Voir
 * docs/adr/ADR-128-encarts-vendus-en-direct.md.
 *
 * ELLE DIT CE QU'UN ANNONCEUR DEMANDE, DANS L'ORDRE OU IL LE DEMANDE : qui
 * lit le site, combien, ou va l'encart, quel fichier fournir, ce qui est
 * mesure, combien ca coute, et comment ecrire. Les chiffres sont lus en
 * direct dans la base ; sans base, la section se tait au lieu d'afficher
 * des zeros.
 *
 * LE FORMULAIRE ECRIT DANS LA BASE (table demandes_annonce), lue dans
 * l'onglet Annonces de l'admin. Aucune adresse de courriel n'est publiee. */

import { useEffect, useState, type FormEvent } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { EMPLACEMENTS } from '../lib/encarts.ts';
import { deposerDemande, statsPubliques, type StatsPubliques } from '../lib/annonces.ts';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import './credits.css';
import './annoncer.css';

//ms comment : Writes a number in the language of the page
const nombre = (n: number) => new Intl.NumberFormat(langue === 'en' ? 'en-CA' : 'fr-CA').format(n);

//ms comment : The public numbers of the site
function Chiffres() {
  //ms comment : The numbers, null while they load
  const [stats, setStats] = useState<StatsPubliques | null>(null);
  //ms comment : Reads the numbers
  useEffect(() => {
    void statsPubliques().then(setStats);
  }, []);
  if (!stats || stats.visiteurs === 0) return null;
  const cases: [string, string][] = [
    [nombre(stats.visiteurs), t.annoncerVisiteurs],
    [nombre(stats.vues), t.annoncerVues],
  ];
  if (stats.part_canada !== null) cases.push([`${stats.part_canada} %`, t.annoncerCanada]);
  if (stats.part_mobile !== null) cases.push([`${stats.part_mobile} %`, t.annoncerMobile]);
  return (
    <section>
      <h2>{t.annoncerChiffresTitre}</h2>
      <dl className="an-chiffres">
        {cases.map(([valeur, mot]) => (
          <div key={mot} className="an-chiffre">
            <dt>{mot}</dt>
            <dd>{valeur}</dd>
          </div>
        ))}
      </dl>
      <p className="an-note">{t.annoncerChiffresNote}</p>
    </section>
  );
}

//ms comment : The form to ask for an advert
function Formulaire() {
  //ms comment : Where the form is: typing, sending, sent or failed
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoye' | 'erreur'>('saisie');
  //ms comment : Sends the form
  const envoyer = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    /* Le champ piege : invisible pour une personne, rempli par un robot. */
    if (String(f.get('site') ?? '') !== '') {
      setEtat('envoye');
      return;
    }
    setEtat('envoi');
    deposerDemande({
      nom: String(f.get('nom') ?? ''),
      entreprise: String(f.get('entreprise') ?? ''),
      courriel: String(f.get('courriel') ?? ''),
      message: String(f.get('message') ?? ''),
    }).then(
      () => setEtat('envoye'),
      () => setEtat('erreur'),
    );
  };
  if (etat === 'envoye') return <p className="an-merci" role="status">{t.annoncerEnvoye}</p>;
  return (
    <form className="an-form" onSubmit={envoyer}>
      <label className="an-champ">
        <span>{t.annoncerNom}</span>
        <input name="nom" required maxLength={120} autoComplete="name" />
      </label>
      <label className="an-champ">
        <span>{t.annoncerEntreprise}</span>
        <input name="entreprise" maxLength={120} autoComplete="organization" />
      </label>
      <label className="an-champ">
        <span>{t.annoncerCourriel}</span>
        <input name="courriel" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label className="an-champ an-large">
        <span>{t.annoncerMessage}</span>
        <textarea name="message" required maxLength={2000} rows={4} />
      </label>
      <input className="an-piege" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p className="an-actions">
        <button type="submit" className="an-envoyer" disabled={etat === 'envoi'}>
          {etat === 'envoi' ? t.annoncerEnvoi : t.annoncerEnvoyer}
        </button>
        {etat === 'erreur' && <span className="an-erreur" role="alert">{t.annoncerErreur}</span>}
      </p>
    </form>
  );
}

//ms comment : The page for advertisers
export function AnnoncerPage() {
  //ms comment : Sets the title of the tab
  useEffect(() => {
    document.title = `${t.annoncerTitre} · SONAA`;
  }, []);
  return (
    <>
      <EnTeteSite />
      <main className="credits annoncer">
        <header className="credits-head tete-affiche" data-fond="nuit" data-titre="long">
          <AfficheDePage de="news" />
          <h1>{t.annoncerTitre}</h1>
          <p className="credits-lede">{t.annoncerLede}</p>
        </header>
        <div className="credits-body">
          <section>
            <h2>{t.annoncerPublicTitre}</h2>
            <p>{t.annoncerPublicCorps}</p>
          </section>
          <Chiffres />
          <section>
            <h2>{t.annoncerEmplacementsTitre}</h2>
            <dl className="an-emplacements">
              {EMPLACEMENTS.map((e) => (
                <div key={e} className="an-emplacement">
                  <dt>{t.annoncerEmplacementNom[e]}</dt>
                  <dd>{t.annoncerEmplacementCorps[e]}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h2>{t.annoncerFormatTitre}</h2>
            <p>{t.annoncerFormatCorps}</p>
          </section>
          <section>
            <h2>{t.annoncerPisteTitre}</h2>
            <p>{t.annoncerPisteCorps}</p>
          </section>
          <section>
            <h2>{t.annoncerRapportTitre}</h2>
            <p>{t.annoncerRapportCorps}</p>
          </section>
          <section>
            <h2>{t.annoncerTarifTitre}</h2>
            <p>{t.annoncerTarifCorps}</p>
          </section>
          <section id="annoncer-ecrire">
            <h2>{t.annoncerFormTitre}</h2>
            <Formulaire />
          </section>
        </div>
        <PiedDePage />
      </main>
    </>
  );
}
