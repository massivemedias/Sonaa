/* L'ONGLET NOUVEAUTES DE L'ADMIN (28 novembre 2026).
 *
 * Ce que la recherche du refresh a trouve sans l'ecrire dans les donnees :
 * festivals, clubs et espaces, styles absents de l'atlas. Mika garde ou
 * ecarte chaque proposition ; ses choix sont ecrits dans la PR du refresh
 * (docs/refresh/AAAA-MM-JJ.json), et ce qui est garde devient la liste de
 * travail de la session suivante, qui monte les fiches completes. */

import { useEffect, useState } from 'react';
import { etatRefresh, garderPropositions, lirePropositions, type Proposition, type Propositions } from '../lib/refresh.ts';
import { t } from '../langue/langue.ts';

//ms comment : The kinds of proposals, in order
const CATEGORIES = ['festival', 'lieu', 'style'] as const;

//ms comment : The new things found by Claude, to accept or refuse
export function NouveautesAdmin() {
  //ms comment : The lists waiting
  const [prs, setPrs] = useState<readonly { numero: number; titre: string; adresse: string; branche: string }[] | null>(null);
  //ms comment : List chosen
  const [branche, setBranche] = useState<string | null>(null);
  //ms comment : Proposals of that list
  const [lot, setLot] = useState<Propositions | null>(null);
  //ms comment : Answer given to each proposal
  const [choix, setChoix] = useState<Record<string, boolean | null>>({});
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Number of answers saved
  const [enregistre, setEnregistre] = useState<number | null>(null);

  //ms comment : Reads the lists waiting
  useEffect(() => {
    etatRefresh()
      .then((e) => {
        setPrs(e.prs);
        setBranche(e.prs[0]?.branche ?? null);
      })
      .catch((e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
  }, []);

  //ms comment : Reads the proposals of the chosen list
  useEffect(() => {
    if (!branche) return;
    setLot(null);
    setEnregistre(null);
    lirePropositions(branche)
      .then((l) => {
        setLot(l);
        setChoix(Object.fromEntries(l.propositions.map((p) => [p.id, p.garde])));
      })
      .catch((e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
  }, [branche]);

  //ms comment : Saves the form
  const enregistrer = async (): Promise<void> => {
    if (!lot?.chemin) return;
    setEnvoi(true);
    try {
      setEnregistre(await garderPropositions(lot.branche, lot.chemin, choix));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : t.adminLectureImpossible);
    } finally {
      setEnvoi(false);
    }
  };

  if (erreur) return <p className="sp-aide">{t.refreshErreur(erreur)}</p>;
  if (!prs) return <p className="sp-aide">{t.chargement}</p>;

  return (
    <section className="sets-bloc admin-nouveautes">
      <h2>{t.nouveautesTitre}</h2>
      <p className="sp-aide">{t.nouveautesExplication}</p>
      {prs.length === 0 ? (
        <p className="sp-aide">{t.nouveautesAucunePr}</p>
      ) : (
        <>
          {prs.length > 1 && (
            <label className="admin-nouveautes-pr">
              <span>{t.nouveautesQuellePr}</span>
              <select value={branche ?? ''} onChange={(e) => setBranche(e.target.value)}>
                {prs.map((pr) => (
                  <option key={pr.numero} value={pr.branche}>
                    #{pr.numero} {pr.titre}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!lot ? (
            <p className="sp-aide">{t.chargement}</p>
          ) : lot.propositions.length === 0 ? (
            <p className="sp-aide">{t.nouveautesRien}</p>
          ) : (
            <>
              {CATEGORIES.map((c) => {
                const liste = lot.propositions.filter((p) => p.categorie === c);
                if (liste.length === 0) return null;
                return (
                  <div key={c}>
                    <h3>{t.nouveautesCategorie(c, liste.length)}</h3>
                    <div className="admin-defile">
                      <table className="admin-table">
                        <tbody>
                          {liste.map((p) => (
                            <Ligne key={p.id} p={p} valeur={choix[p.id] ?? null} changer={(v) => setChoix((avant) => ({ ...avant, [p.id]: v }))} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
              <button type="button" className="sp-action admin-refresh-bouton" disabled={envoi} onClick={() => void enregistrer()}>
                {t.nouveautesEnregistrer}
              </button>
              {enregistre !== null && <p className="sp-aide">{t.nouveautesEnregistre(enregistre)}</p>}
            </>
          )}
        </>
      )}
    </section>
  );
}

//ms comment : One proposal with its two buttons
function Ligne({ p, valeur, changer }: { p: Proposition; valeur: boolean | null; changer: (v: boolean | null) => void }) {
  const ou = [p.ville, p.pays].filter(Boolean).join(', ');
  return (
    <tr>
      <td>
        <strong>{p.nom}</strong>
        {ou && <span className="sp-aide"> {ou}</span>}
        <br />
        <span className="sp-aide">{p.pourquoi}</span>{' '}
        <a href={p.source} target="_blank" rel="noreferrer">
          {t.nouveautesSource}
        </a>
      </td>
      <td className="admin-nouveautes-choix">
        <label>
          <input type="radio" name={p.id} checked={valeur === true} onChange={() => changer(true)} />
          <span>{t.nouveautesGarder}</span>
        </label>
        <label>
          <input type="radio" name={p.id} checked={valeur === false} onChange={() => changer(false)} />
          <span>{t.nouveautesEcarter}</span>
        </label>
      </td>
    </tr>
  );
}
