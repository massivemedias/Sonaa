/* QUI ATTEND SONAA STUDIO, dans l'admin. Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md.
 *
 * LE FICHIER PORTE LE LIEN DE DESABONNEMENT DE CHACUN : un envoi sans lui
 * serait contraire a la loi canadienne contre le pourriel. */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { lienDesabonnement, listerAttenteStudio, type Attente } from '../lib/prevenir.ts';

/* UN TABLEUR LIT = + - @ EN TETE DE CASE COMME UNE FORMULE : une apostrophe
   devant, et une adresse ecrite pour pieger n'est plus que du texte. */
//ms comment : Protects a value for a spreadsheet, so that it is never read as a formula
const caseCsv = (v: string): string => `"${(/^[=+\-@]/.test(v) ? `'${v}` : v).replaceAll('"', '""')}"`;

//ms comment : The waiting list as a spreadsheet file
const enCsv = (liste: readonly Attente[]): string =>
  [
    ['courriel', 'langue', 'inscrit_le', 'lien_desabonnement'],
    ...liste.map((a) => [a.courriel, a.langue, a.inscrit_le, lienDesabonnement(a.jeton)]),
  ]
    .map((ligne) => ligne.map(caseCsv).join(','))
    .join('\r\n');

//ms comment : Saves the file on the computer
const telecharger = (liste: readonly Attente[]): void => {
  /* la marque d'ordre des octets : sans elle, Excel lit les accents de travers */
  const url = URL.createObjectURL(new Blob(['\ufeff', enCsv(liste)], { type: 'text/csv;charset=utf-8' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = 'sonaa-studio-liste.csv';
  lien.click();
  URL.revokeObjectURL(url);
};

//ms comment : Writes a date
const jour = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

//ms comment : The waiting list of Sonaa Studio, in the admin
export function AttenteStudioAdmin() {
  const mots = t.studioPage.attente;
  //ms comment : People waiting, null while they load
  const [liste, setListe] = useState<Attente[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : True just after the addresses were copied
  const [copie, setCopie] = useState(false);
  //ms comment : Reads the list
  useEffect(() => {
    listerAttenteStudio().then(setListe).catch((e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
  }, []);
  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!liste) return <p className="sp-aide">{t.chargement}</p>;
  if (liste.length === 0) return <p className="sp-aide">{mots.vide}</p>;
  return (
    <section className="sets-bloc">
      <h2>{mots.compte(liste.length)}</h2>
      <p className="sp-aide">{mots.regle}</p>
      <div className="sp-item-actions">
        <button type="button" onClick={() => void navigator.clipboard.writeText(liste.map((a) => a.courriel).join(', ')).then(() => setCopie(true))}>
          {copie ? mots.copie : mots.copier}
        </button>
        <button type="button" onClick={() => telecharger(liste)}>
          {mots.csv}
        </button>
      </div>
      <div className="admin-defile">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t.tonAdresse}</th>
              <th>{mots.langue}</th>
              <th>{t.adminInscritLe}</th>
            </tr>
          </thead>
          <tbody>
            {liste.map((a) => (
              <tr key={a.jeton}>
                <td>{a.courriel}</td>
                <td>{a.langue}</td>
                <td>{jour(a.inscrit_le)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
