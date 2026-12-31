/* « ACTIVER LA BETA » : un clic ouvre les liens de telechargement et envoie le
 * courriel de sortie. Voir docs/adr/ADR-152-activer-la-beta.md. */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { demanderSortie, type EtatSortie, type GesteSortie } from '../lib/sortie-admin.ts';

//ms comment : Writes a date and time
const moment = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

//ms comment : The release of the beta, in the admin
export function SortieStudioAdmin() {
  const mots = t.studioPage.sortie;
  //ms comment : Where the release stands, null while it loads
  const [etat, setEtat] = useState<EtatSortie | null>(null);
  //ms comment : What is being asked, null when nothing is
  const [encours, setEncours] = useState<GesteSortie | null>('etat');
  //ms comment : Sentence shown after an action
  const [mot, setMot] = useState<string | null>(null);
  //ms comment : Asks for something, then shows the answer
  const faire = async (geste: GesteSortie, reussi: string | null): Promise<void> => {
    setEncours(geste);
    setMot(null);
    const r = await demanderSortie(geste);
    if (r.etat) setEtat(r.etat);
    setMot(r.erreur ? `${mots.erreurs[r.erreur] ?? mots.erreurs.panne}${r.detail ? ` (${r.detail})` : ''}` : reussi);
    setEncours(null);
  };
  //ms comment : Reads the state once
  useEffect(() => void faire('etat', null), []);

  if (!etat) {
    return (
      <section className="sets-bloc">
        <p className="sp-aide">{mot ?? t.chargement}</p>
      </section>
    );
  }
  const pret = etat.paquets && etat.cle;
  const partie = etat.lettre === 'partie';
  const occupe = encours !== null;
  return (
    <section className="sets-bloc">
      <h2>{etat.ouverte_le ? mots.ouverte(moment(etat.ouverte_le)) : mots.fermee}</h2>
      <div className="sp-champs">
        <p className="sp-aide">{etat.paquets ? mots.paquetsPrets(etat.mac, etat.windows) : mots.paquetsManquent(etat.mac || mots.aucun, etat.windows || mots.aucun, etat.minimum)}</p>
        <p className="sp-aide">
          {partie && etat.lettre_le ? mots.lettrePartie(etat.lettre_gens, moment(etat.lettre_le)) : !etat.cle ? mots.cleManque : etat.lettre === 'ratee' ? mots.lettreRatee : etat.lettre === 'en_cours' ? mots.lettreEnCours : mots.lettrePrete(etat.gens)}
        </p>
        <div className="sp-item-actions">
          {(!etat.ouverte_le || !partie) && (
            <button
              type="button"
              className="sp-action"
              disabled={!pret || occupe}
              onClick={() => {
                if (window.confirm(partie ? mots.confirmerLiens : mots.confirmer(etat.gens))) void faire('activer', mots.activee);
              }}
            >
              {encours === 'activer' ? mots.activation : !etat.ouverte_le ? mots.activer : mots.renvoyer}
            </button>
          )}
          <button type="button" disabled={!etat.cle || occupe} onClick={() => void faire('essai', mots.essaiParti)}>
            {mots.essai}
          </button>
          {etat.ouverte_le && (
            <button
              type="button"
              disabled={occupe}
              onClick={() => {
                if (window.confirm(mots.confirmerRefermer)) void faire('refermer', mots.refermee);
              }}
            >
              {mots.refermer}
            </button>
          )}
        </div>
        {mot && (
          <p className="sp-aide" role="status">
            {mot}
          </p>
        )}
      </div>
    </section>
  );
}
