/* LES ONGLETS LABELS ET DEMOS DE L'ADMIN (12 decembre 2026, ADR-134).

   LABELS : les demandes de compte label. C'est la seule porte du radar, et
   elle se tient a la main : Mika lit la preuve (un courriel au domaine du
   label, une page qui nomme la personne) et verifie ou refuse. Un compte
   verifie ouvre le radar et inscrit le label parmi ceux qui ecoutent.

   DEMOS : tout ce qui a ete depose, avec l'auteur, pour retirer ce qui n'a
   rien a faire la. La suppression efface aussi le fichier : la passerelle
   laisse la moderation effacer celui d'un autre. */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { urlAudio } from '../lib/sets.ts';
import { adminComptesLabels, adminDemos, statuerCompteLabel, supprimerDemo, type CompteLabelAdmin, type DemoAdmin, type StatutLabel } from '../lib/demos.ts';
import { LABEL_DE_GENRE, LABEL_DE_STYLE } from './ChoixStyles.tsx';

//ms comment : Writes a date
const date = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

//ms comment : Order of the list: the requests first
const ORDRE: Record<StatutLabel, number> = { demande: 0, verifie: 1, refuse: 2 };

//ms comment : The label accounts, in the admin
export function LabelsAdmin() {
  //ms comment : The accounts, null while they load
  const [comptes, setComptes] = useState<CompteLabelAdmin[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Raised by one to load the data again
  const [tour, setTour] = useState(0);

  //ms comment : Reads the accounts
  useEffect(() => {
    void adminComptesLabels().then(
      (c) => setComptes([...c].sort((a, b) => ORDRE[a.statut] - ORDRE[b.statut] || b.created_at.localeCompare(a.created_at))),
      (e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible),
    );
  }, [tour]);

  //ms comment : Accepts or refuses an account
  const statuer = (c: CompteLabelAdmin, statut: StatutLabel): void => {
    void statuerCompteLabel(c.user_id, c.label_slug, statut).then(
      () => setTour((x) => x + 1),
      (e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible),
    );
  };

  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!comptes) return <p className="sp-aide">{t.chargement}</p>;

  return (
    <section className="sets-bloc">
      <h2>{t.demos.admin.ongletLabels}</h2>
      <p className="sp-aide">{t.demos.admin.introLabels}</p>
      {comptes.length === 0 ? (
        <p className="sp-aide">{t.demos.admin.aucuneDemande}</p>
      ) : (
        <div className="admin-defile">
          <table className="admin-table admin-table-texte">
            <tbody>
              {comptes.map((c) => (
                <tr key={`${c.user_id}:${c.label_slug}`}>
                  <td>
                    {t.demos.admin.demandeeLe(date(c.created_at))}
                    <br />
                    <strong>{t.demos.statut[c.statut]}</strong>
                  </td>
                  <td>
                    <a href={`#/labels/${c.label_slug}`}>
                      <strong>{c.label_nom}</strong>
                    </a>
                    {c.role ? `, ${c.role}` : ''}
                    <br />
                    {t.demos.admin.courriel} : {c.courriel ?? ''}
                    <br />
                    {t.demos.admin.preuve} : {c.preuve}
                    {c.styles.length > 0 && (
                      <>
                        <br />
                        {t.demos.admin.styles} : {c.styles.map((s) => LABEL_DE_STYLE[s] ?? s).join(', ')}
                      </>
                    )}
                  </td>
                  <td>
                    {c.statut !== 'verifie' && (
                      <button type="button" className="admin-lien" onClick={() => statuer(c, 'verifie')}>
                        {t.demos.admin.verifier}
                      </button>
                    )}{' '}
                    {c.statut !== 'refuse' && (
                      <button type="button" className="admin-lien" onClick={() => statuer(c, 'refuse')}>
                        {t.demos.admin.refuser}
                      </button>
                    )}{' '}
                    {c.statut !== 'demande' && (
                      <button type="button" className="admin-lien" onClick={() => statuer(c, 'demande')}>
                        {t.demos.admin.remettre}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

//ms comment : The demos, in the admin
export function DemosAdmin() {
  //ms comment : The demos, null while they load
  const [demos, setDemos] = useState<DemoAdmin[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Raised by one to load the data again
  const [tour, setTour] = useState(0);

  //ms comment : Reads the demos
  useEffect(() => {
    void adminDemos().then(setDemos, (e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
  }, [tour]);

  //ms comment : Deletes a demo, after a question
  const supprimer = (d: DemoAdmin): void => {
    if (!window.confirm(t.demos.admin.confirmer)) return;
    void supprimerDemo(d.id, d.audio_path).then(
      () => setTour((x) => x + 1),
      (e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible),
    );
  };

  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!demos) return <p className="sp-aide">{t.chargement}</p>;

  return (
    <section className="sets-bloc">
      <h2>{t.demos.admin.ongletDemos}</h2>
      <p className="sp-aide">{t.demos.admin.introDemos}</p>
      {demos.length === 0 ? (
        <p className="sp-aide">{t.demos.admin.aucuneDemo}</p>
      ) : (
        <div className="admin-defile">
          <table className="admin-table admin-table-texte">
            <tbody>
              {demos.map((d) => (
                <tr key={d.id}>
                  <td>{date(d.created_at)}</td>
                  <td>
                    <strong>{d.titre}</strong>, {d.artiste}
                    <br />
                    {d.styles.map((s) => LABEL_DE_GENRE[s] ?? s).join(', ')}
                    <br />
                    {d.courriel ?? ''}
                    <br />
                    {t.demos.admin.envois(d.n_envois, d.au_radar)}
                    {d.n_retenues > 0 ? `, ${t.demos.admin.retenues(d.n_retenues)}` : ''}
                    <br />
                    <audio controls preload="none" src={urlAudio(d.audio_path)} />
                  </td>
                  <td>
                    <button type="button" className="admin-lien" onClick={() => supprimer(d)}>
                      {t.demos.admin.supprimer}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
