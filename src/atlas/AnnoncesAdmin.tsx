/* L'ONGLET ANNONCES DE L'ADMIN : ce que chaque encart a fait sur trente
 * jours, et les demandes deposees sur la page « Annoncez sur SONAA ». C'est
 * de quoi Mika tire le rapport mensuel d'un annonceur. Voir ADR-128. */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { listerDemandes, statsEncarts, type DemandeAnnonce, type LigneEncart } from '../lib/annonces.ts';

//ms comment : Writes a date
const date = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));

//ms comment : The adverts, in the admin
export function AnnoncesAdmin() {
  //ms comment : Adverts online, null while they load
  const [lignes, setLignes] = useState<LigneEncart[] | null>(null);
  //ms comment : Requests received, null while they load
  const [demandes, setDemandes] = useState<DemandeAnnonce[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Reads both lists
  useEffect(() => {
    //ms comment : Shows why a reading failed
    const echec = (e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible);
    statsEncarts(30).then(setLignes).catch(echec);
    listerDemandes().then(setDemandes).catch(echec);
  }, []);
  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!lignes || !demandes) return <p className="sp-aide">{t.chargement}</p>;
  const [cEncart, cPlace, cAff, cClics, cTaux] = t.adminEncartsColonnes;
  return (
    <>
      <section className="sets-bloc">
        <h2>{t.adminEncartsTitre}</h2>
        {lignes.length === 0 ? (
          <p className="sp-aide">{t.adminEncartsVide}</p>
        ) : (
          <div className="admin-defile">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{cEncart}</th>
                  <th>{cPlace}</th>
                  <th>{cAff}</th>
                  <th>{cClics}</th>
                  <th>{cTaux}</th>
                </tr>
              </thead>
              <tbody>
                {lignes.map((l) => (
                  <tr key={`${l.encart}/${l.emplacement}`}>
                    <td>{l.encart}</td>
                    <td>{t.annoncerEmplacementNom[l.emplacement as 'accueil'] ?? l.emplacement}</td>
                    <td>{l.affichages}</td>
                    <td>{l.clics}</td>
                    <td>{l.affichages > 0 ? `${((100 * l.clics) / l.affichages).toFixed(1)} %` : '·'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="sets-bloc">
        <h2>{t.adminDemandesTitre(demandes.length)}</h2>
        {demandes.length === 0 ? (
          <p className="sp-aide">{t.adminDemandesVide}</p>
        ) : (
          <div className="admin-defile">
            <table className="admin-table">
              <tbody>
                {demandes.map((d) => (
                  <tr key={d.id}>
                    <td>{date(d.cree)}</td>
                    <td>
                      {d.nom}
                      {d.entreprise ? `, ${d.entreprise}` : ''}
                      <br />
                      <a href={`mailto:${d.courriel}`}>{d.courriel}</a>
                    </td>
                    <td>{d.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
