/* CE QUI ENTOURE UNE MIXTAPE : aimer, commenter, partager, l'artiste, et
 * d'autres mixtapes a ecouter ensuite.
 *
 * Mika, le 18 octobre 2026, devant la page d'une mixtape : « cette page
 * devrait etre plus jolie et proposer d'autres mixtapes. Proposer aux users
 * loggés de faire des likes et des commentaires ; s'ils ne sont pas log,
 * proposer l'enregistrement. Un bouton de partage pour les reseaux sociaux,
 * avec un reel d'une minute. Une colonne avec le profil de qui a pose la
 * mixtape ». Voir SetsPage.tsx (PageDUnSet) qui assemble ces pieces.
 *
 * QUI N'EST PAS CONNECTE VOIT TOUT, ET LE BOUTON LUI OUVRE L'INSCRIPTION.
 * Le compte des j'aime et les commentaires sont publics ; aimer ou ecrire
 * ouvre le panneau du compte, sur l'onglet « Creer un compte » pour qui n'est
 * jamais venu, avec la phrase qui dit pourquoi. */

import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { faHeart as faHeartPlein, faShareNodes, faLink, faFilm } from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartVide } from '@fortawesome/free-regular-svg-icons';
import { faFacebook, faWhatsapp, faXTwitter } from '@fortawesome/free-brands-svg-icons';
import { FaIcon } from './FaIcon.tsx';
import { useSession } from '../lib/useSession.ts';
import { EVENEMENT_CONNEXION } from '../lib/porte-ecoute.ts';
import {
  aimerLeSet,
  ancreDuSet,
  commentairesDuSet,
  commenterLeSet,
  jAimeCeSet,
  likesDesSets,
  lireTracklist,
  mmss,
  retirerCommentaireSet,
  statsPubliquesSet,
  setsPublics,
  unArtiste,
  urlAvatar,
  urlPochette,
  type ArtistePublic,
  type CommentaireSet,
  type SetDJ,
  type StatsPubliquesSet,
} from '../lib/sets.ts';
import { chercherDansLeSet, jouerLeSet, useLectureSet } from '../lib/lecture-set.ts';
import { adresseCourte, liensAffiches } from '../lib/reseaux.ts';
import { langue, t } from '../langue/langue.ts';
import '../design/formulaire-retro.css';
import './mixtape.css';

//ms comment : The window that makes a video, loaded only when opened
const GenerateurReel = lazy(() => import('./GenerateurReel.tsx').then((m) => ({ default: m.GenerateurReel })));

/** Demande le panneau du compte, avec la raison. */
//ms comment : Asks the visitor to sign in
function demanderCompte(): void {
  window.dispatchEvent(new CustomEvent(EVENEMENT_CONNEXION, { detail: t.compteRequisMixtape }));
}

//ms comment : Writes a time as: 3 days ago
const FORMAT_RELATIF = new Intl.RelativeTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { numeric: 'auto' });
//ms comment : Says how long ago something was written
function ilYA(iso: string): string {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  const pas: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unite, n] of pas) if (Math.abs(s) >= n) return FORMAT_RELATIF.format(Math.round(s / n), unite);
  return FORMAT_RELATIF.format(0, 'minute');
}

/* ═══ J'AIME ═══ */
//ms comment : The button to like a mix
export function BoutonJaime({ set }: { set: SetDJ }) {
  const { session } = useSession();
  //ms comment : Number of likes
  const [n, setN] = useState<number | null>(null);
  //ms comment : True when the visitor likes it
  const [aime, setAime] = useState(false);

  //ms comment : Reads the number of likes
  useEffect(() => {
    let vivant = true;
    void likesDesSets([set.id]).then((m) => vivant && setN(m.get(set.id) ?? 0));
    return () => {
      vivant = false;
    };
  }, [set.id]);
  //ms comment : Reads whether the visitor likes it
  useEffect(() => {
    let vivant = true;
    if (!session) {
      setAime(false);
      return;
    }
    void jAimeCeSet(set.id).then((x) => vivant && setAime(x));
    return () => {
      vivant = false;
    };
  }, [set.id, session]);

  //ms comment : Likes, or stops liking
  const basculer = async (): Promise<void> => {
    if (!session) return demanderCompte();
    const voulu = !aime;
    setAime(voulu);
    setN((x) => Math.max(0, (x ?? 0) + (voulu ? 1 : -1)));
    try {
      await aimerLeSet(set.id, voulu);
    } catch {
      setAime(!voulu);
      setN((x) => Math.max(0, (x ?? 0) + (voulu ? -1 : 1)));
    }
  };

  return (
    <button type="button" className={aime ? 'mx-action mx-action-aime' : 'mx-action'} aria-pressed={aime} onClick={() => void basculer()}>
      <FaIcon icon={aime ? faHeartPlein : faHeartVide} className="mx-action-icone" />
      <span>{n === null ? t.jAime : t.nJaime(n)}</span>
    </button>
  );
}

/* ═══ PARTAGER ═══ Les reseaux qui acceptent un lien, le lien lui-meme, le
   partage du systeme sur telephone, et, pour une mixtape, le reel pour
   Instagram. L'adresse partagee d'une mixtape est celle de la page
   pre-rendue (/mixtapes/<id>/), qui porte la pochette, le titre et la
   description pour l'apercu de Facebook. */
//ms comment : Public address of a mix or a track
export function adresseDuSet(set: SetDJ): string {
  return `https://sonaa.ca/${set.nature === 'morceau' ? 'tracks' : 'mixtapes'}/${set.id}/`;
}

//ms comment : The button to share
export function BoutonPartager({ url, titre, set }: { url: string; titre: string; set?: SetDJ }) {
  //ms comment : Whether it is open
  const [ouvert, setOuvert] = useState(false);
  //ms comment : True when the video window is open
  const [reel, setReel] = useState(false);
  //ms comment : True just after the link was copied
  const [copie, setCopie] = useState(false);
  const texte = `${titre} sur SONAA`;
  const natif = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  /* Le menu se ferme a un clic ailleurs et a Echap. */
  //ms comment : Closes the menu with a click elsewhere or Escape
  useEffect(() => {
    if (!ouvert) return;
    //ms comment : Closes the menu for a click outside
    const ailleurs = (e: PointerEvent): void => {
      if (!(e.target instanceof Element) || !e.target.closest('.mx-partage')) setOuvert(false);
    };
    //ms comment : Escape closes the window
    const echap = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOuvert(false);
    };
    document.addEventListener('pointerdown', ailleurs);
    document.addEventListener('keydown', echap);
    return () => {
      document.removeEventListener('pointerdown', ailleurs);
      document.removeEventListener('keydown', echap);
    };
  }, [ouvert]);

  //ms comment : Copies the link
  const copier = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2500);
    } catch {
      window.prompt(t.copierLeLien, url);
    }
  };

  return (
    <div className="mx-partage">
      <button type="button" className="mx-action" aria-expanded={ouvert} onClick={() => setOuvert((x) => !x)}>
        <FaIcon icon={faShareNodes} className="mx-action-icone" />
        <span>{t.partager}</span>
      </button>
      {ouvert && (
        <div className="mx-partage-menu" role="menu">
          <a role="menuitem" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer noopener">
            <FaIcon icon={faFacebook} className="mx-partage-icone" />
            Facebook
          </a>
          <a role="menuitem" href={`https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(texte)}`} target="_blank" rel="noreferrer noopener">
            <FaIcon icon={faXTwitter} className="mx-partage-icone" />X
          </a>
          <a role="menuitem" href={`https://wa.me/?text=${encodeURIComponent(`${texte} ${url}`)}`} target="_blank" rel="noreferrer noopener">
            <FaIcon icon={faWhatsapp} className="mx-partage-icone" />
            WhatsApp
          </a>
          <button role="menuitem" type="button" onClick={() => void copier()}>
            <FaIcon icon={faLink} className="mx-partage-icone" />
            {copie ? t.lienCopie : t.copierLeLien}
          </button>
          {natif && (
            <button role="menuitem" type="button" onClick={() => void navigator.share({ title: titre, text: texte, url }).catch(() => undefined)}>
              <FaIcon icon={faShareNodes} className="mx-partage-icone" />
              {t.partagerAilleurs}
            </button>
          )}
          {set && (
            <button
              role="menuitem"
              type="button"
              className="mx-partage-reel"
              onClick={() => {
                setOuvert(false);
                setReel(true);
              }}
            >
              <FaIcon icon={faFilm} className="mx-partage-icone" />
              {t.creerUnReel}
            </button>
          )}
        </div>
      )}
      {set && reel && (
        <Suspense fallback={null}>
          <GenerateurReel set={set} onFermer={() => setReel(false)} />
        </Suspense>
      )}
    </div>
  );
}

/* ═══ LES COMMENTAIRES ═══ Les plus recents d'abord. Pendant que la mixtape
   joue, on peut attacher le commentaire a l'instant ecoute, comme sur
   SoundCloud ; la pastille de temps ramene a cet instant. */
//ms comment : The comments of a mix
export function Commentaires({ set }: { set: SetDJ }) {
  const { session } = useSession();
  const lecture = useLectureSet();
  //ms comment : The comments, null while they load
  const [liste, setListe] = useState<CommentaireSet[] | null>(null);
  //ms comment : Text typed in the form
  const [texte, setTexte] = useState('');
  //ms comment : True to attach the comment to the moment that plays
  const [auMoment, setAuMoment] = useState(true);
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Message shown to the visitor
  const [message, setMessage] = useState<string | null>(null);

  //ms comment : Reads the comments
  const recharger = useCallback(async () => {
    setListe(await commentairesDuSet(set.id));
  }, [set.id]);
  //ms comment : Reads them at the start
  useEffect(() => {
    void recharger();
  }, [recharger]);

  const ici = lecture.set?.id === set.id;
  const position = ici ? Math.floor(lecture.position) : null;

  //ms comment : Sends the comment
  const envoyer = async (): Promise<void> => {
    if (!session) return demanderCompte();
    if (!texte.trim()) return;
    setEnvoi(true);
    setMessage(null);
    try {
      await commenterLeSet(set.id, texte, auMoment && position !== null ? position : null);
      setTexte('');
      await recharger();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setEnvoi(false);
    }
  };

  //ms comment : Goes to a moment of the mix
  const allerA = (s: number): void => {
    if (lecture.set?.id !== set.id) jouerLeSet(set);
    window.setTimeout(() => chercherDansLeSet(s), lecture.set?.id === set.id ? 0 : 400);
  };

  return (
    <section className="mx-bloc mx-commentaires" aria-labelledby="mx-commentaires-titre">
      <h2 id="mx-commentaires-titre" className="mx-bloc-titre">
        {t.commentairesMixtape(liste?.length ?? 0)}
      </h2>

      {session ? (
        <div className="fr-feuille fr-feuille-compacte">
          <div className="fr-corps">
            <form
              className="fr-champs"
              onSubmit={(e) => {
                e.preventDefault();
                void envoyer();
              }}
            >
              <div className="fr-champ fr-plein">
                <textarea
                  className="fr-entree"
                  value={texte}
                  onChange={(e) => setTexte(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder={t.ecrireUnCommentaire}
                  aria-label={t.ecrireUnCommentaire}
                />
              </div>
              <div className="fr-actions">
                <button type="submit" className="fr-soumettre" disabled={envoi || !texte.trim()}>
                  {t.publierCommentaire}
                </button>
                {position !== null ? (
                  <label className="fr-case">
                    <input type="checkbox" checked={auMoment} onChange={(e) => setAuMoment(e.target.checked)} />
                    <span>{t.aCetInstant(mmss(position))}</span>
                  </label>
                ) : (
                  <span className="fr-aide">{t.commentaireAstuceInstant}</span>
                )}
                {message && <span className="fr-erreur" role="alert">{message}</span>}
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="mx-invitation">
          <p>{t.compteRequisMixtape}</p>
          <button type="button" className="mx-envoyer" onClick={demanderCompte}>
            {t.creerUnCompte}
          </button>
        </div>
      )}

      {liste === null ? (
        <p className="mx-aide">{t.chargement}</p>
      ) : liste.length === 0 ? (
        <p className="mx-aide">{t.aucunCommentaireMixtape}</p>
      ) : (
        <ul className="mx-fil">
          {liste.map((c) => (
            <li key={c.id} className="mx-commentaire">
              <span className="mx-commentaire-portrait" aria-hidden="true">
                {urlAvatar(c.avatar_path) ? <img src={urlAvatar(c.avatar_path) ?? ''} alt="" loading="lazy" /> : (c.nom.trim()[0] ?? '?').toUpperCase()}
              </span>
              <div className="mx-commentaire-corps">
                <p className="mx-commentaire-tete">
                  {c.artiste_id ? <a href={`#/mixtapes/a/${c.artiste_id}`}>{c.nom}</a> : <strong>{c.nom}</strong>}
                  {c.position_s !== null && (
                    <button type="button" className="mx-instant" onClick={() => allerA(c.position_s ?? 0)}>
                      {mmss(c.position_s)}
                    </button>
                  )}
                  <time dateTime={c.created_at}>{ilYA(c.created_at)}</time>
                </p>
                <p className="mx-commentaire-texte">{c.texte}</p>
                {c.a_moi && (
                  <button
                    type="button"
                    className="mx-retirer"
                    onClick={() => void retirerCommentaireSet(c.id).then(recharger)}
                  >
                    {t.supprimer}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ═══ L'ARTISTE, EN COLONNE ═══ Sa banniere, son portrait, son lieu, ses
   chiffres, sa presentation et ses reseaux. */
//ms comment : The card of the artist, beside the mix
export function CarteArtiste({ compte, sets }: { compte: string; sets: readonly SetDJ[] }) {
  //ms comment : The artist
  const [a, setA] = useState<ArtistePublic | null>(null);
  //ms comment : Number of likes of all the mixes
  const [likes, setLikes] = useState(0);
  //ms comment : Reads the artist
  useEffect(() => {
    let vivant = true;
    void unArtiste(compte).then((x) => vivant && setA(x));
    return () => {
      vivant = false;
    };
  }, [compte]);
  //ms comment : Counts the likes
  useEffect(() => {
    let vivant = true;
    void likesDesSets(sets.map((s) => s.id)).then((m) => {
      if (vivant) setLikes([...m.values()].reduce((x, y) => x + y, 0));
    });
    return () => {
      vivant = false;
    };
  }, [sets]);
  if (!a) return null;
  const banniere = urlAvatar(a.banniere_path) ?? urlPochette(sets.find((s) => s.cover_path)?.cover_path);
  const liens = liensAffiches(a.liens);
  return (
    <aside className="mx-artiste">
      <a className="mx-artiste-tete" href={`#/mixtapes/a/${a.user_id}`}>
        <span className="mx-artiste-banniere" aria-hidden="true">
          {banniere && <img src={banniere} alt="" loading="lazy" />}
        </span>
        <span className="mx-artiste-portrait" aria-hidden="true">
          {urlAvatar(a.avatar_path) ? <img src={urlAvatar(a.avatar_path) ?? ''} alt="" /> : (a.nom.trim()[0] ?? '?').toUpperCase()}
        </span>
        <span className="mx-artiste-nom">{a.nom}</span>
        {a.lieu && <span className="mx-artiste-lieu">{a.lieu}</span>}
      </a>
      <dl className="mx-chiffres">
        <div>
          <dt>{t.lesTracks}</dt>
          <dd>{a.n_sets}</dd>
        </div>
        <div>
          <dt>{t.ecoutesMot}</dt>
          <dd>{a.ecoutes}</dd>
        </div>
        <div>
          <dt>{t.jAimeMot}</dt>
          <dd>{likes}</dd>
        </div>
      </dl>
      {a.bio && <p className="mx-artiste-bio">{a.bio}</p>}
      {liens.length > 0 && (
        <ul className="mx-liens">
          {liens.map((l) => (
            <li key={l.reseau.id}>
              <a href={l.url} target="_blank" rel="noreferrer noopener me">
                <FaIcon icon={l.reseau.icone} className="mx-lien-icone" />
                <span>{l.reseau.id === 'site' ? adresseCourte(l.url) : l.reseau.nom}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <a className="mx-artiste-voir" href={`#/mixtapes/a/${a.user_id}`}>
        {t.voirLeProfil}
      </a>
    </aside>
  );
}

/* ═══ D'AUTRES MIXTAPES ═══ Celles du meme artiste d'abord, puis les plus
   recentes des autres ; six en tout. */
//ms comment : Other mixes, the same artist first
export function AutresMixtapes({ set }: { set: SetDJ }) {
  //ms comment : Every public mix
  const [tous, setTous] = useState<SetDJ[] | null>(null);
  //ms comment : Reads the mixes
  useEffect(() => {
    let vivant = true;
    void setsPublics().then((x) => vivant && setTous(x));
    return () => {
      vivant = false;
    };
  }, []);
  //ms comment : The six mixes shown
  const choix = useMemo(() => {
    if (!tous) return [];
    const autres = tous.filter((s) => s.id !== set.id);
    return [...autres.filter((s) => s.user_id === set.user_id), ...autres.filter((s) => s.user_id !== set.user_id)].slice(0, 6);
  }, [tous, set.id, set.user_id]);
  if (choix.length === 0) return null;
  return (
    <section className="mx-bloc" aria-labelledby="mx-autres-titre">
      <h2 id="mx-autres-titre" className="mx-bloc-titre">
        {t.dAutresMixtapes}
      </h2>
      <ul className="mx-autres">
        {choix.map((s) => {
          const image = urlPochette(s.cover_path) ?? urlAvatar(s.artiste_avatar);
          return (
            <li key={s.id}>
              <a href={ancreDuSet(s)}>
                <span className="mx-autre-image">{image ? <img src={image} alt="" loading="lazy" /> : null}</span>
                <span className="mx-autre-titre">{s.titre}</span>
                <span className="mx-autre-artiste">
                  {s.artiste_nom ?? t.artisteSansNom}
                  {s.duree_s ? ` · ${mmss(s.duree_s)}` : ''}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ═══ LA FICHE D'UNE MIXTAPE ═══ Mika, le 27 octobre 2026 : « l'affichage
   est bon, mais il y a des infos en plus qu'il faudrait ». Ce qu'on sait
   d'un mix sans rien demander a personne : sa duree, sa date, la qualite du
   fichier depose, et comment il s'ecoute (combien de personnes, combien de
   minutes, dans combien de pays : voir stats_publiques_set). Rien n'y dit
   qui ecoute. */
//ms comment : Writes a date
const FORMAT_DE_DATE = new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric' });

//ms comment : Format of the file and its quality
function formatDuFichier(set: SetDJ): string {
  const ext = (set.audio_path.split('.').pop() ?? '').toLowerCase();
  const nom = ext === 'aif' || ext === 'aiff' ? 'AIFF' : ext.toUpperCase();
  return ['wav', 'flac', 'aif', 'aiff'].includes(ext) ? t.formatSansPerte(nom) : nom;
}

//ms comment : The facts about a mix
export function FicheMixtape({ set }: { set: SetDJ }) {
  //ms comment : Numbers of plays
  const [stats, setStats] = useState<StatsPubliquesSet | null>(null);
  //ms comment : Reads the numbers
  useEffect(() => {
    let vivant = true;
    void statsPubliquesSet(set.id).then((x) => vivant && setStats(x));
    return () => {
      vivant = false;
    };
  }, [set.id]);
  const faits: { nom: string; valeur: string }[] = [
    ...(set.duree_s ? [{ nom: t.ficheDuree, valeur: mmss(set.duree_s) }] : []),
    { nom: t.ficheMiseEnLigne, valeur: FORMAT_DE_DATE.format(new Date(set.created_at)) },
    { nom: t.ficheEcoutes, valeur: String(set.ecoutes) },
    ...(stats && stats.auditeurs > 0
      ? [
          { nom: t.ficheAuditeurs, valeur: String(stats.auditeurs) },
          { nom: t.ficheMinutes, valeur: String(stats.minutes) },
          { nom: t.fichePays, valeur: String(stats.pays) },
        ]
      : []),
    { nom: t.ficheFichier, valeur: formatDuFichier(set) },
    ...(set.audio_aac_path ? [{ nom: t.ficheEcoute, valeur: t.ficheAac }] : []),
  ];
  return (
    <section className="mx-bloc" aria-labelledby="mx-fiche-titre">
      <h2 id="mx-fiche-titre" className="mx-bloc-titre">
        {t.ficheMixtape}
      </h2>
      <dl className="mx-fiche">
        {faits.map((f) => (
          <div key={f.nom}>
            <dt>{f.nom}</dt>
            <dd>{f.valeur}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ═══ LA TRACKLIST ═══ Les temps en tete de ligne menent a l'instant, comme
   les commentaires datés. */
//ms comment : The list of the tracks of a mix
export function Tracklist({ set }: { set: SetDJ }) {
  const lecture = useLectureSet();
  //ms comment : The lines of the list, with their times
  const lignes = useMemo(() => lireTracklist(set.tracklist), [set.tracklist]);
  if (lignes.length === 0) return null;
  const ici = lecture.set?.id === set.id;
  //ms comment : Goes to a moment of the mix
  const allerA = (s: number): void => {
    if (!ici) jouerLeSet(set);
    window.setTimeout(() => chercherDansLeSet(s), ici ? 0 : 400);
  };
  /* Le morceau en cours : le dernier dont le temps est passe. */
  const enCours = ici
    ? lignes.reduce<number>((k, l, i) => (l.temps !== null && l.temps <= lecture.position ? i : k), -1)
    : -1;
  return (
    <section className="mx-bloc" aria-labelledby="mx-tracklist-titre">
      <h2 id="mx-tracklist-titre" className="mx-bloc-titre">
        {t.tracklistTitre}
      </h2>
      <ol className="mx-tracklist">
        {lignes.map((l, i) => (
          <li key={i} className={i === enCours ? 'mx-piste mx-piste-en-cours' : 'mx-piste'}>
            {l.temps !== null ? (
              <button type="button" className="mx-instant" onClick={() => allerA(l.temps ?? 0)}>
                {mmss(l.temps)}
              </button>
            ) : (
              <span className="mx-piste-num">{i + 1}</span>
            )}
            <span className="mx-piste-texte">{l.texte}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

