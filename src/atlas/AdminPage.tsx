/* L'ADMINISTRATION : #/admin.
 *
 * Mika, le 10 septembre 2026 : « je veux une interface admin quand je me log
 * avec mauditemachine@gmail.com ». Ce compte est moderateur, et c'est le
 * statut de moderateur, verifie en base, qui ouvre cette page : le menu du
 * compte la propose aux moderateurs, et la base ne rend ses lignes qu'a eux.
 * Un autre compte qui tape l'adresse voit la phrase de reserve, et rien.
 *
 * CINQ ONGLETS, PAR CE QU'ON VIENT Y FAIRE. Les membres (qui s'est inscrit,
 * quand, par quel moyen, avec quel set), les sets (tous, publies ou non,
 * avec de quoi en retirer un), les soirees (le panneau qui vivait dans le
 * profil), les commentaires signales, et les artistes que la recherche n'a
 * pas su resoudre. Chaque onglet reutilise ce qui existait quand ca
 * existait : SoireesAdmin et CommentsModeration ne sont pas reecrits. */

import { Suspense, lazy, useEffect, useState } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { SoireesAdmin } from './SoireesAdmin.tsx';
import { MisesAdmin } from './MisesAdmin.tsx';
import { AnnoncesAdmin } from './AnnoncesAdmin.tsx';
import { DemosAdmin, LabelsAdmin } from './DemosAdmin.tsx';
import { RefreshAdmin } from './RefreshAdmin.tsx';
import { AttenteStudioAdmin } from './AttenteStudioAdmin.tsx';
import { BetaStudioAdmin } from './BetaStudioAdmin.tsx';
import { SuiviStudioAdmin } from './SuiviStudioAdmin.tsx';
import { MessagesAdmin } from './MessagesAdmin.tsx';
import { NouveautesAdmin } from './NouveautesAdmin.tsx';
import { CommentsModeration } from './CommentsModeration.tsx';
import { useSession } from '../lib/useSession.ts';
import { suisJeModerateur } from '../lib/proposals.ts';
import { artistesDemandes, listerMembres, listerTousLesSets, type Membre, type SetAdmin } from '../lib/admin.ts';
import { basculerPublication, mmss, supprimerSet, urlPochette } from '../lib/sets.ts';
import { toutesLesSoireesManuelles } from '../lib/soirees-manuelles.ts';
import { toutesLesVilles } from '../lib/villes.ts';
import { langue, t } from '../langue/langue.ts';
import { StatsSite } from './Statistiques.tsx';
import { SeoAdmin } from './SeoAdmin.tsx';
import './credits.css';
import './sets.css';
import './admin.css';

/* LE REEL DU JEUDI (ADR-115) se charge a part : il amene le synthetiseur
   des affiches de rythme et l'index des labels. */
//ms comment : The weekly reel, loaded only when opened
const ReelDuJeudi = lazy(() => import('./ReelDuJeudi.tsx').then((m) => ({ default: m.ReelDuJeudi })));

//ms comment : The tabs of the admin
type Onglet = 'studio' | 'beta' | 'suivi' | 'retours' | 'stats' | 'seo' | 'membres' | 'sets' | 'soirees' | 'mises' | 'reel' | 'commentaires' | 'artistes' | 'refresh' | 'nouveautes' | 'annonces' | 'labels' | 'demos';

//ms comment : Tab asked by the address
const lireOnglet = (): Onglet => {
  const h = window.location.hash;
  if (h.startsWith('#/admin/sets')) return 'sets';
  if (h.startsWith('#/admin/soirees')) return 'soirees';
  if (h.startsWith('#/admin/mises')) return 'mises';
  if (h.startsWith('#/admin/reel')) return 'reel';
  if (h.startsWith('#/admin/commentaires')) return 'commentaires';
  if (h.startsWith('#/admin/artistes')) return 'artistes';
  if (h.startsWith('#/admin/studio')) return 'studio';
  if (h.startsWith('#/admin/beta')) return 'beta';
  if (h.startsWith('#/admin/suivi')) return 'suivi';
  if (h.startsWith('#/admin/retours')) return 'retours';
  if (h.startsWith('#/admin/stats')) return 'stats';
  if (h.startsWith('#/admin/seo')) return 'seo';
  if (h.startsWith('#/admin/refresh')) return 'refresh';
  if (h.startsWith('#/admin/nouveautes')) return 'nouveautes';
  if (h.startsWith('#/admin/annonces')) return 'annonces';
  if (h.startsWith('#/admin/labels')) return 'labels';
  if (h.startsWith('#/admin/demos')) return 'demos';
  return 'membres';
};

//ms comment : The tabs, in order, with their names
const ONGLETS: readonly { id: Onglet; label: () => string }[] = [
  { id: 'membres', label: () => t.adminMembres },
  /* QUI ATTEND SONAA STUDIO, depuis le 26 decembre 2026 (ADR-141). */
  { id: 'studio', label: () => t.studioPage.attente.onglet },
  /* LA FIN DE LA BETA ET SON INTERRUPTEUR (ADR-150). */
  { id: 'beta', label: () => t.studioPage.beta.onglet },
  /* LE SUIVI TECHNIQUE ET D'UTILISATION par utilisateur (ADR-167). */
  { id: 'suivi', label: () => t.studioPage.suivi.onglet },
  /* CE QUE LES GENS SIGNALENT depuis le logiciel (ADR-147). */
  { id: 'retours', label: () => t.contact.admin.onglet },
  /* LE BOUTON REFRESH, depuis le 28 novembre 2026 : voir RefreshAdmin.tsx. */
  { id: 'refresh', label: () => t.adminRefresh },
  { id: 'nouveautes', label: () => t.adminNouveautes },
  /* LES DEMOS POUR LES LABELS, depuis le 12 decembre 2026 : la
     verification des comptes label et les demos deposees. Voir
     DemosAdmin.tsx et ADR-134. */
  { id: 'labels', label: () => t.demos.admin.ongletLabels },
  { id: 'demos', label: () => t.demos.admin.ongletDemos },
  /* LES STATISTIQUES DU SITE, depuis le 27 octobre 2026 : voir
     Statistiques.tsx et lib/mesure.ts. */
  { id: 'stats', label: () => t.adminStats },
  { id: 'seo', label: () => t.adminSeo },
  { id: 'sets', label: () => t.adminMixtapes },
  { id: 'soirees', label: () => t.adminSoirees },
  /* LES MISES EN AVANT PAYANTES, depuis le 27 octobre 2026 : voir
     MisesAdmin.tsx. */
  { id: 'mises', label: () => t.adminMises },
  /* LES ENCARTS VENDUS EN DIRECT, depuis le 30 novembre 2026 : voir
     AnnoncesAdmin.tsx. */
  { id: 'annonces', label: () => t.adminAnnonces },
  /* LE REEL DU JEUDI, depuis le 31 octobre 2026 : voir ReelDuJeudi.tsx. */
  { id: 'reel', label: () => t.adminReel },
  { id: 'commentaires', label: () => t.adminCommentaires },
  { id: 'artistes', label: () => t.adminArtistes },
];

//ms comment : Writes a date, or "never"
const quand = (iso: string | null): string => {
  if (!iso) return t.adminJamais;
  return new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
};

//ms comment : The admin page
export function AdminPage() {
  const { session, chargement } = useSession();
  //ms comment : Whether the visitor may use it, null while unknown
  const [moderateur, setModerateur] = useState<boolean | null>(null);
  //ms comment : Tab shown
  const [onglet, setOnglet] = useState<Onglet>(lireOnglet);

  //ms comment : Sets the title and follows the address
  useEffect(() => {
    document.title = `${t.adminTitre} · SONAA`;
    //ms comment : Shows the tab of the address
    const suivre = (): void => setOnglet(lireOnglet());
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  //ms comment : Asks the server whether the visitor may use it
  useEffect(() => {
    if (chargement) return;
    if (!session) {
      setModerateur(false);
      return;
    }
    void suisJeModerateur().then(setModerateur);
  }, [session, chargement]);

  return (
    <>
      <EnTeteSite />
      <main className="credits sets-page admin">
        <header className="tete-affiche" data-titre="long">
          <AfficheDePage de="ruban" />
          <h1>{t.adminTitre}</h1>
        </header>
        {moderateur === null ? (
          <p className="sp-aide">{t.chargement}</p>
        ) : !moderateur ? (
          <p className="sp-aide">
            {t.adminReserve}{' '}
            {!session && (
              <button type="button" className="admin-lien" onClick={() => window.dispatchEvent(new Event('sonaa:connexion'))}>
                {t.seConnecter}
              </button>
            )}
          </p>
        ) : (
          <div className="admin-corps">
            <nav className="pf-menu admin-menu" aria-label={t.adminTitre}>
              {ONGLETS.map((o) => (
                <a
                  key={o.id}
                  href={o.id === 'membres' ? '#/admin' : `#/admin/${o.id}`}
                  className="pf-onglet"
                  aria-current={onglet === o.id ? 'page' : undefined}
                >
                  {o.label()}
                </a>
              ))}
            </nav>
            <div className="admin-contenu">
              {onglet === 'membres' && <Membres />}
              {onglet === 'studio' && <AttenteStudioAdmin />}
              {onglet === 'beta' && <BetaStudioAdmin />}
              {onglet === 'suivi' && <SuiviStudioAdmin />}
              {onglet === 'retours' && <MessagesAdmin />}
              {onglet === 'stats' && <StatsSite />}
              {onglet === 'seo' && <SeoAdmin />}
              {onglet === 'refresh' && <RefreshAdmin />}
              {onglet === 'nouveautes' && <NouveautesAdmin />}
              {onglet === 'sets' && <Sets />}
              {onglet === 'soirees' && <SoireesAdmin />}
              {onglet === 'mises' && <MisesAdmin />}
              {onglet === 'annonces' && <AnnoncesAdmin />}
              {onglet === 'labels' && <LabelsAdmin />}
              {onglet === 'demos' && <DemosAdmin />}
              {onglet === 'reel' && (
                <Suspense fallback={<p className="sp-aide">{t.chargement}</p>}>
                  <ReelDuJeudi />
                </Suspense>
              )}
              {onglet === 'commentaires' && <CommentsModeration />}
              {onglet === 'artistes' && <Artistes />}
            </div>
          </div>
        )}
        <PiedDePage />
      </main>
    </>
  );
}

//ms comment : The list of members
function Membres() {
  //ms comment : Members, null while they load
  const [membres, setMembres] = useState<Membre[] | null>(null);
  //ms comment : City of the events of each member
  const [villesSoirees, setVillesSoirees] = useState<ReadonlyMap<string, string>>(new Map());
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Reads the members and their cities
  useEffect(() => {
    listerMembres().then(setMembres).catch((e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
    void Promise.all([toutesLesSoireesManuelles(null), toutesLesVilles()])
      .then(([soirees, villes]) => {
        const parId = new Map(villes.map((v) => [v.id, `${v.name}${v.country_code ? `, ${v.country_code}` : ''}`]));
        const parMembre = new Map<string, string>();
        for (const s of soirees) {
          if (!s.ajoutee_par || parMembre.has(s.ajoutee_par)) continue;
          const nom = parId.get(s.ville_id);
          if (nom) parMembre.set(s.ajoutee_par, nom);
        }
        setVillesSoirees(parMembre);
      })
      .catch(() => undefined);
  }, []);
  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!membres) return <p className="sp-aide">{t.chargement}</p>;
  return (
    <section className="sets-bloc">
      <h2>{t.adminComptes(membres.length)}</h2>
      <div className="admin-defile">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t.tonAdresse}</th>
              <th>{t.adminNomComplet}</th>
              <th>{t.adminArtiste}</th>
              <th>{t.villeLibelle}</th>
              <th>{t.adminInscritLe}</th>
              <th>{t.adminDerniereConnexion}</th>
              <th>{t.adminMoyen}</th>
              <th>{t.adminMixtapes}</th>
              <th>{t.adminSoirees}</th>
            </tr>
          </thead>
          <tbody>
            {membres.map((m) => (
              <tr key={m.user_id}>
                <td>
                  {m.courriel}
                  {m.moderateur && <span className="admin-etiquette">{t.moderationMenu}</span>}
                </td>
                <td>{m.nom_complet ?? '·'}</td>
                <td>{m.artiste_nom ? <a href={`#/mixtapes/a/${m.user_id}`}>{m.artiste_nom}</a> : '·'}</td>
                {/* La ville choisie dans la liste ou le profil, ou celle d'une soiree que la personne a deposee */}
                <td>{m.ville ? `${m.ville}${m.pays ? `, ${m.pays}` : ''}` : (villesSoirees.get(m.user_id) ?? '·')}</td>
                <td>{quand(m.inscrit_le)}</td>
                <td>{quand(m.derniere_connexion)}</td>
                <td>{m.fournisseurs ?? '·'}</td>
                <td>{m.n_sets > 0 ? t.adminNMixtapes(m.n_sets, m.n_sets_publies) : '·'}</td>
                <td>{m.n_soirees > 0 ? t.adminNSoirees(m.n_soirees) : '·'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

//ms comment : The list of mixes and tracks of the members
function Sets() {
  //ms comment : Mixes, null while they load
  const [sets, setSets] = useState<SetAdmin[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Reads the list again
  const recharger = (): void => {
    listerTousLesSets().then(setSets).catch((e: unknown) => setErreur(e instanceof Error ? e.message : t.adminLectureImpossible));
  };
  //ms comment : Reads the list at the start
  useEffect(recharger, []);
  if (erreur) return <p className="sp-aide">{erreur}</p>;
  if (!sets) return <p className="sp-aide">{t.chargement}</p>;
  return (
    <section className="sets-bloc">
      <h2>{t.adminMixtapes}</h2>
      <p className="sp-aide">{t.adminToutesLesMixtapes}</p>
      {sets.length === 0 ? (
        <p className="sp-aide">{t.adminAucuneMixtape}</p>
      ) : (
        <ul className="sp-liste">
          {sets.map((s) => (
            <li key={s.id} className="sp-item">
              <div className="sp-item-tete">
                <div className="sp-item-titre">
                  {urlPochette(s.cover_path) && <img className="sp-pochette" src={urlPochette(s.cover_path) ?? ''} alt="" />}
                  <div>
                    <h3>
                      <a href={`#/mixtapes/${s.id}`}>{s.titre}</a>
                    </h3>
                    <p className="sp-aide">
                      {t.adminDeposePar} {s.artiste_nom ?? t.artisteSansNom}
                      {s.courriel ? ` (${s.courriel})` : ''}
                      {' · '}
                      {quand(s.created_at)}
                      {' · '}
                      {s.duree_s ? mmss(s.duree_s) : t.dureeInconnue}
                      {' · '}
                      {s.publie ? t.publie : t.brouillon}
                      {s.publie ? ` · ${t.nEcoutes(s.ecoutes)}` : ''}
                    </p>
                  </div>
                </div>
                <div className="sp-item-actions">
                  <button type="button" onClick={() => void basculerPublication(s.id, !s.publie).then(recharger)}>
                    {s.publie ? t.depublier : t.publier}
                  </button>
                  <button
                    type="button"
                    className="sp-danger"
                    onClick={() => {
                      if (!window.confirm(t.adminConfirmerRetrait(s.titre))) return;
                      void supprimerSet(s.id, s.audio_path).then(recharger);
                    }}
                  >
                    {t.supprimer}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

//ms comment : The artists asked by the members
function Artistes() {
  //ms comment : Names asked, null while they load
  const [noms, setNoms] = useState<string[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Reads the names
  useEffect(() => {
    artistesDemandes().then(setNoms).catch(() => setErreur(t.adminLectureImpossible));
  }, []);
  return (
    <section className="sets-bloc">
      <h2>{t.adminArtistes}</h2>
      <p className="sp-aide">{t.adminDemandesIntro}</p>
      {erreur && <p className="sp-aide">{erreur}</p>}
      {!erreur && !noms && <p className="sp-aide">{t.chargement}</p>}
      {noms && noms.length === 0 && <p className="sp-aide">{t.adminAucuneDemande}</p>}
      {noms && noms.length > 0 && (
        <ul className="admin-noms">
          {noms.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
