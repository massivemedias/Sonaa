/* LES BOGUES ET LES DEMANDES ENVOYES DEPUIS SONAA STUDIO, dans l'admin.
 * Voir docs/adr/ADR-147-signaler-un-bogue.md.
 *
 * Ce qui reste a faire en haut, ce qui est regle dessous, pali. */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { listerRetoursStudio, reglerRetourStudio, type Retour } from '../lib/retours-studio.ts';

const jour = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

const lireErreur = (e: unknown): string => (e instanceof Error ? e.message : t.adminLectureImpossible);

export function RetoursStudioAdmin() {
  const mots = t.studioPage.retours;
  const [liste, setListe] = useState<Retour[] | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  useEffect(() => {
    listerRetoursStudio().then(setListe).catch((e: unknown) => setErreur(lireErreur(e)));
  }, []);
  if (erreur && !liste) return <p className="sp-aide">{erreur}</p>;
  if (!liste) return <p className="sp-aide">{t.chargement}</p>;
  if (liste.length === 0) return <p className="sp-aide">{mots.vide}</p>;

  const regler = async (r: Retour): Promise<void> => {
    const fait = r.regle_le === null;
    try {
      await reglerRetourStudio(r.id, fait);
      setErreur(null);
      setListe((avant) => avant?.map((x) => (x.id === r.id ? { ...x, regle_le: fait ? new Date().toISOString() : null } : x)) ?? null);
    } catch (e) {
      setErreur(lireErreur(e));
    }
  };

  return (
    <section className="sets-bloc">
      <h2>{mots.compte(liste.filter((r) => r.regle_le === null).length)}</h2>
      {erreur && <p className="sp-aide">{erreur}</p>}
      <div className="admin-defile">
        <table className="admin-table admin-table-texte">
          <thead>
            <tr>
              <th>{mots.message}</th>
              <th>{mots.version}</th>
              <th>{mots.auteur}</th>
              <th>{mots.recu}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {liste.map((r) => (
              <tr key={r.id} className={r.regle_le ? 'admin-regle' : undefined}>
                <td className="admin-message">
                  <strong>{mots.genres[r.genre]}</strong>
                  <p>{r.texte}</p>
                </td>
                <td className="admin-systeme">
                  {r.version}
                  <p>{r.systeme}</p>
                </td>
                <td>
                  <a href={`mailto:${r.courriel}?subject=${encodeURIComponent(mots.sujet)}`}>{r.courriel}</a>
                  {r.nom && <p>{r.nom}</p>}
                </td>
                <td>{jour(r.recu_le)}</td>
                <td>
                  <button type="button" onClick={() => void regler(r)}>
                    {r.regle_le ? mots.rouvrir : mots.regler}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
