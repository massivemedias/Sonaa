/* L'ONGLET EMPLOIS DE L'ADMIN (8 decembre 2026). Voir ADR-130 et ADR-131.
 *
 * Mika : « le tout bien notifie dans mon panneau admin ». En tete, ce qui
 * est arrive depuis la derniere visite de l'onglet (retenu sur cette
 * machine) ; puis les offres des membres et les CV, les plus recents
 * d'abord, chacun masquable ; enfin l'etat de la moisson automatique. Un
 * courriel part aussi a chaque depot (migration 20261208210000). */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import {
  lireMoisson,
  masquerOffre,
  masquerProfil,
  nouveautes,
  tousLesProfils,
  toutesLesOffres,
  type Moisson,
  type Offre,
  type ProfilEmploi,
} from '../lib/emplois.ts';

const CLE_VISITE = 'sonaa.admin.emplois.vu';

const date = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

type Cv = ProfilEmploi & { readonly cree: string };

export function EmploisAdmin() {
  const [offres, setOffres] = useState<Offre[] | null>(null);
  const [cvs, setCvs] = useState<Cv[] | null>(null);
  const [moisson, setMoisson] = useState<Moisson | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  /* La visite precedente, lue une fois : la marque « nouveau » reste pendant
     toute la visite, et la prochaine partira d'ici. */
  const [visite] = useState<string | null>(() => localStorage.getItem(CLE_VISITE));

  useEffect(() => {
    const echec = (e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible);
    toutesLesOffres().then(setOffres).catch(echec);
    tousLesProfils().then(setCvs).catch(echec);
    lireMoisson().then(setMoisson, () => setMoisson({ fait: null, offres: [], pannes: 0 }));
    localStorage.setItem(CLE_VISITE, new Date().toISOString());
  }, []);

  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!offres || !cvs) return <p className="sp-aide">{t.chargement}</p>;

  const aujourdhui = new Date().toISOString().slice(0, 10);
  const nOffres = nouveautes(offres.map((o) => o.cree), visite);
  const nCv = nouveautes(cvs.map((c) => c.cree), visite);
  const neuf = (iso: string) => !visite || iso > visite;

  const basculerOffre = (o: Offre) => {
    void masquerOffre(o.id, !o.masquee).then(() =>
      setOffres((l) => (l ?? []).map((x) => (x.id === o.id ? { ...x, masquee: !o.masquee } : x))),
    );
  };
  const basculerCv = (c: Cv) => {
    void masquerProfil(c.compte, !c.masque).then(() =>
      setCvs((l) => (l ?? []).map((x) => (x.compte === c.compte ? { ...x, masque: !c.masque } : x))),
    );
  };

  return (
    <>
      <section className="sets-bloc">
        <h2>{nOffres + nCv > 0 ? t.emplois.admin.resume(nOffres, nCv) : t.emplois.admin.rienDeNeuf}</h2>
        <p className="sp-aide">{t.emplois.admin.courriel}</p>
      </section>

      <section className="sets-bloc">
        <h2>{t.emplois.admin.offresTitre(offres.length)}</h2>
        {offres.length === 0 ? (
          <p className="sp-aide">{t.emplois.admin.aucune}</p>
        ) : (
          <div className="admin-defile">
            <table className="admin-table">
              <tbody>
                {offres.map((o) => (
                  <tr key={o.id}>
                    <td>
                      {date(o.cree)}
                      {neuf(o.cree) && <strong className="em-etat"> {t.emplois.admin.nouveau}</strong>}
                    </td>
                    <td>
                      <strong>{o.poste}</strong>
                      <br />
                      {o.organisation}, {o.ville}, {t.emplois.categorie[o.categorie]}
                      <br />
                      {o.contact}
                    </td>
                    <td>
                      {o.masquee ? t.emplois.admin.masquee : o.expire < aujourdhui ? t.emplois.admin.expiree : ''}
                    </td>
                    <td>
                      <button type="button" className="admin-lien" onClick={() => basculerOffre(o)}>
                        {o.masquee ? t.emplois.retablir : t.emplois.masquer}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="sets-bloc">
        <h2>{t.emplois.admin.cvTitre(cvs.length)}</h2>
        {cvs.length === 0 ? (
          <p className="sp-aide">{t.emplois.admin.aucune}</p>
        ) : (
          <div className="admin-defile">
            <table className="admin-table">
              <tbody>
                {cvs.map((c) => (
                  <tr key={c.compte}>
                    <td>
                      {date(c.cree)}
                      {neuf(c.cree) && <strong className="em-etat"> {t.emplois.admin.nouveau}</strong>}
                    </td>
                    <td>
                      <strong>{c.nom}</strong>
                      {c.accroche ? `, ${c.accroche}` : ''}
                      <br />
                      {c.ville}, {c.categories.map((x) => t.emplois.categorie[x]).join(', ')}
                      <br />
                      {c.contact}
                    </td>
                    <td>{c.masque ? t.emplois.admin.masquee : !c.visible ? t.emplois.admin.cache : ''}</td>
                    <td>
                      <button type="button" className="admin-lien" onClick={() => basculerCv(c)}>
                        {c.masque ? t.emplois.retablir : t.emplois.masquer}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {moisson && (
        <section className="sets-bloc">
          <h2>{t.emplois.admin.moissonTitre}</h2>
          <p>{t.emplois.admin.moissonEtat(moisson.offres.length, moisson.fait ? date(moisson.fait) : null)}</p>
          {moisson.pannes > 0 && <p className="sp-aide">{t.emplois.admin.moissonPannes(moisson.pannes)}</p>}
          <p className="sp-aide">{t.emplois.admin.moissonAide}</p>
        </section>
      )}
    </>
  );
}
