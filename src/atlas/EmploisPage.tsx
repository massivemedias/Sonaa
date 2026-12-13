/* LA SECTION EMPLOIS. Voir docs/adr/ADR-130-emplois.md.
 *
 * Quatre onglets, quatre ancres :
 *   #/emplois             les offres, lisibles sans compte ;
 *   #/emplois/profils     la banque de profils, membres connectes seulement ;
 *   #/emplois/publier     publier une offre, et retrouver les siennes ;
 *   #/emplois/mon-profil  deposer ou corriger son profil.
 *
 * Une liste sous des filets, sans carte ni pilule (DESIGN.md section 10).
 * Le filtre se fait dans le navigateur sur ce qui est charge : quelques
 * centaines de fiches au plus, une requete par frappe ne vaudrait rien. */

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { supabase } from '../lib/supabase.ts';
import { useSession } from '../lib/useSession.ts';
import { suisJeModerateur } from '../lib/proposals.ts';
import {
  CATEGORIES,
  DUREES,
  FILTRE_VIDE,
  REMUNERATIONS,
  TYPES_ORG,
  enregistrerProfil,
  filtrerOffres,
  filtrerProfils,
  lienDeContact,
  liensDuProfil,
  listerOffres,
  lireMoisson,
  listerProfils,
  masquerOffre,
  masquerProfil,
  mesOffres,
  monProfil,
  publierOffre,
  retirerOffre,
  retirerProfil,
  type BrouillonOffre,
  type Categorie,
  type Filtre,
  type Offre,
  type ProfilEmploi,
  type Remuneration,
  type Metier,
  METIERS,
  LISTE_METIERS,
  categoriesDesMetiers,
  metiersValides,
  type TypeOrg,
} from '../lib/emplois.ts';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import './credits.css';
import './annoncer.css';
import './emplois.css';

type Onglet = 'offres' | 'profils' | 'publier' | 'mon-profil';

const lireOnglet = (): Onglet => {
  const h = window.location.hash;
  if (h.startsWith('#/emplois/profils')) return 'profils';
  if (h.startsWith('#/emplois/publier')) return 'publier';
  if (h.startsWith('#/emplois/mon-profil') || h.startsWith('#/emplois/mon-cv')) return 'mon-profil';
  return 'offres';
};

const ONGLETS: readonly { id: Onglet; href: string; label: () => string }[] = [
  { id: 'offres', href: '#/emplois', label: () => t.emplois.ongletOffres },
  { id: 'profils', href: '#/emplois/profils', label: () => t.emplois.ongletProfils },
  { id: 'publier', href: '#/emplois/publier', label: () => t.emplois.ongletPublier },
  { id: 'mon-profil', href: '#/emplois/mon-cv', label: () => t.emplois.ongletMonProfil },
];

const jour = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'en' ? 'en-CA' : 'fr-CA', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso),
  );

const ouvrirConnexion = (): void => {
  window.dispatchEvent(new Event('sonaa:connexion'));
};

function DemandeConnexion() {
  return (
    <div className="em-vide">
      <p>{t.emplois.connexionRequise}</p>
      <p>
        <button type="button" className="an-envoyer" onClick={ouvrirConnexion}>
          {t.emplois.seConnecter}
        </button>
      </p>
    </div>
  );
}

/* LES DEUX PORTES, en tete des listes : on vient chercher, mais on peut
   aussi venir offrir. Mika, le 8 decembre 2026 : « un truc simple a faire
   pour les chercheurs et les offreurs ». */
function Portes() {
  return (
    <p className="em-portes">
      <a className="an-envoyer em-porte" href="#/emplois/publier">
        {t.emplois.menuPublier}
      </a>
      <a className="em-lien" href="#/emplois/mon-cv">
        {t.emplois.menuCv}
      </a>
    </p>
  );
}

/* ═══ LES FILTRES ═══ */

function Filtres({ filtre, onChange, total }: { filtre: Filtre; onChange: (f: Filtre) => void; total: string }) {
  return (
    <div className="em-filtres">
      <div className="em-categories" role="group" aria-label={t.emplois.champCategorie}>
        <button
          type="button"
          className="em-cat"
          aria-pressed={filtre.categorie === ''}
          onClick={() => onChange({ ...filtre, categorie: '' })}
        >
          {t.emplois.toutes}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="em-cat"
            aria-pressed={filtre.categorie === c}
            onClick={() => onChange({ ...filtre, categorie: filtre.categorie === c ? '' : c })}
          >
            {t.emplois.categorie[c]}
          </button>
        ))}
      </div>
      <div className="em-recherche">
        <label className="an-champ">
          <span>{t.emplois.filtreMots}</span>
          <input type="search" value={filtre.texte} onChange={(e) => onChange({ ...filtre, texte: e.target.value })} />
        </label>
        <label className="an-champ">
          <span>{t.emplois.filtreVille}</span>
          <input type="search" value={filtre.ville} onChange={(e) => onChange({ ...filtre, ville: e.target.value })} />
        </label>
        <label className="em-case">
          <input type="checkbox" checked={filtre.benevole} onChange={(e) => onChange({ ...filtre, benevole: e.target.checked })} />
          <span>{t.emplois.filtreBenevole}</span>
        </label>
      </div>
      <p className="em-total" aria-live="polite">{total}</p>
    </div>
  );
}

function Contact({ contact, libelle }: { contact: string; libelle: string }) {
  const lien = lienDeContact(contact);
  return (
    <p className="em-contact">
      <span className="em-contact-mot">{libelle}</span>{' '}
      {lien ? (
        <a href={lien} target={lien.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer nofollow">
          {contact}
        </a>
      ) : (
        <span>{contact}</span>
      )}
    </p>
  );
}

/* ═══ LES OFFRES ═══ */

function LigneOffre({ o, moderateur, onMasquer }: { o: Offre; moderateur: boolean; onMasquer: () => void }) {
  const [ouverte, setOuverte] = useState(false);
  const meta = (
    <p className="em-meta">
      <span className="em-org">{o.organisation}</span>
      {!o.externe && <span>{t.emplois.typeOrg[o.type_org]}</span>}
      <span>{o.ville}</span>
      <span>{t.emplois.categorie[o.categorie]}</span>
      {(!o.externe || o.remuneration === 'benevole') && (
        <span className={o.remuneration === 'benevole' ? 'em-benevole' : undefined}>{t.emplois.remuneration[o.remuneration]}</span>
      )}
    </p>
  );
  if (o.externe) {
    return (
      <li className="em-ligne">
        <div className="em-entete">
          <h2 className="em-poste">{o.poste}</h2>
          {meta}
        </div>
        <p className="em-pied">
          <a className="em-lien" href={o.externe.lien} target="_blank" rel="noopener noreferrer nofollow">
            {t.emplois.voirOffre(o.externe.source)}
          </a>
          <span className="em-date">
            {t.emplois.publieeLe(jour(o.cree))}, {t.emplois.jusquAu(jour(o.expire))}
          </span>
        </p>
      </li>
    );
  }
  return (
    <li className="em-ligne">
      <div className="em-entete">
        <h2 className="em-poste">{o.poste}</h2>
        {meta}
      </div>
      <p className={ouverte ? 'em-texte' : 'em-texte em-texte-court'}>{o.description}</p>
      {ouverte && <Contact contact={o.contact} libelle={t.emplois.postuler} />}
      <p className="em-pied">
        <button type="button" className="em-lien" aria-expanded={ouverte} onClick={() => setOuverte(!ouverte)}>
          {ouverte ? t.emplois.voirMoins : `${t.emplois.voirPlus} · ${t.emplois.postuler}`}
        </button>
        <span className="em-date">
          {t.emplois.publieeLe(jour(o.cree))}, {t.emplois.jusquAu(jour(o.expire))}
        </span>
        {moderateur && (
          <button type="button" className="em-lien em-moderer" onClick={onMasquer}>
            {t.emplois.masquer}
          </button>
        )}
      </p>
    </li>
  );
}

/* LES OFFRES : celles des membres d'abord, puis celles repérées ailleurs.
   L'une ou l'autre peut manquer (pas de base, fichier pas encore servi) :
   on montre ce qui est arrive. */
function Offres({ moderateur }: { moderateur: boolean }) {
  const [membres, setMembres] = useState<Offre[] | null>(null);
  const [moisson, setMoisson] = useState<{ fait: string | null; offres: readonly Offre[] } | null>(null);
  const [erreur, setErreur] = useState(false);
  const [filtre, setFiltre] = useState<Filtre>(FILTRE_VIDE);
  useEffect(() => {
    void Promise.allSettled([supabase ? listerOffres() : Promise.resolve([]), lireMoisson()]).then(([a, b]) => {
      setMembres(a.status === 'fulfilled' ? a.value : []);
      setMoisson(b.status === 'fulfilled' ? b.value : { fait: null, offres: [], pannes: 0 });
      if (a.status === 'rejected' && b.status === 'rejected') setErreur(true);
    });
  }, []);
  const offres = useMemo(() => [...(membres ?? []), ...(moisson?.offres ?? [])], [membres, moisson]);
  const visibles = useMemo(() => filtrerOffres(offres, filtre), [offres, filtre]);
  if (erreur) return <p className="sp-aide">{t.emplois.erreurLecture}</p>;
  if (!membres || !moisson) return <p className="sp-aide attente-ecran">{t.emplois.chargement}</p>;
  const masquer = (id: string) => {
    void masquerOffre(id, true).then(() => setMembres((l) => (l ?? []).filter((o) => o.id !== id)));
  };
  return (
    <>
      <Portes />
      {moisson.offres.length > 0 && (
        <p className="em-note">{t.emplois.moissonNote(moisson.offres.length, moisson.fait ? jour(moisson.fait) : null)}</p>
      )}
      <Filtres filtre={filtre} onChange={setFiltre} total={t.emplois.nOffres(visibles.length)} />
      {visibles.length === 0 ? (
        <p className="em-vide">{t.emplois.aucuneOffre}</p>
      ) : (
        <ul className="em-liste">
          {visibles.map((o) => (
            <LigneOffre key={o.id} o={o} moderateur={moderateur} onMasquer={() => masquer(o.id)} />
          ))}
        </ul>
      )}
    </>
  );
}

/* ═══ LA BANQUE DE PROFILS ═══ */

function LigneProfil({ p, moderateur, onMasquer }: { p: ProfilEmploi; moderateur: boolean; onMasquer: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  const liens = liensDuProfil(p.liens);
  return (
    <li className="em-ligne">
      <div className="em-entete">
        <h2 className="em-poste">{p.nom}</h2>
        <p className="em-meta">
          <span>{p.ville}</span>
          {metiersValides(p.metiers).length > 0
            ? metiersValides(p.metiers).map((m) => <span key={m}>{t.emplois.metier[m]}</span>)
            : p.categories.map((c) => <span key={c}>{t.emplois.categorie[c]}</span>)}
          {p.benevole && <span className="em-benevole">{t.emplois.ouvertBenevolat}</span>}
        </p>
      </div>
      {p.accroche && <p className="em-accroche">{p.accroche}</p>}
      {ouvert && (
        <dl className="em-details">
          {p.disponibilites && (
            <div>
              <dt>{t.emplois.disponibilites}</dt>
              <dd>{p.disponibilites}</dd>
            </div>
          )}
          {p.experience && (
            <div>
              <dt>{t.emplois.experience}</dt>
              <dd className="em-texte">{p.experience}</dd>
            </div>
          )}
          {liens.length > 0 && (
            <div>
              <dt>{t.emplois.liens}</dt>
              <dd>
                {liens.map((l) => (
                  <a key={l} href={l} target="_blank" rel="noopener noreferrer nofollow" className="em-url">
                    {l.replace(/^https:\/\//, '')}
                  </a>
                ))}
              </dd>
            </div>
          )}
        </dl>
      )}
      {ouvert && <Contact contact={p.contact} libelle={t.emplois.contacter} />}
      <p className="em-pied">
        <button type="button" className="em-lien" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>
          {ouvert ? t.emplois.voirMoins : `${t.emplois.voirPlus} · ${t.emplois.contacter}`}
        </button>
        <span className="em-date">{t.emplois.mettreAJourLe(jour(p.modifie))}</span>
        {moderateur && (
          <button type="button" className="em-lien em-moderer" onClick={onMasquer}>
            {t.emplois.masquer}
          </button>
        )}
      </p>
    </li>
  );
}

function Profils({ moderateur }: { moderateur: boolean }) {
  const [profils, setProfils] = useState<ProfilEmploi[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [filtre, setFiltre] = useState<Filtre>(FILTRE_VIDE);
  useEffect(() => {
    listerProfils().then(setProfils, () => setErreur(true));
  }, []);
  const visibles = useMemo(() => (profils ? filtrerProfils(profils, filtre) : []), [profils, filtre]);
  if (erreur) return <p className="sp-aide">{t.emplois.erreurLecture}</p>;
  if (!profils) return <p className="sp-aide attente-ecran">{t.emplois.chargement}</p>;
  const masquer = (compte: string) => {
    void masquerProfil(compte, true).then(() => setProfils((l) => (l ?? []).filter((p) => p.compte !== compte)));
  };
  return (
    <>
      <Portes />
      <p className="em-note">{t.emplois.profilsPrives}</p>
      <Filtres filtre={filtre} onChange={setFiltre} total={t.emplois.nProfils(visibles.length)} />
      {visibles.length === 0 ? (
        <p className="em-vide">{t.emplois.aucunProfil}</p>
      ) : (
        <ul className="em-liste">
          {visibles.map((p) => (
            <LigneProfil key={p.compte} p={p} moderateur={moderateur} onMasquer={() => masquer(p.compte)} />
          ))}
        </ul>
      )}
    </>
  );
}

/* ═══ PUBLIER UNE OFFRE ═══ */

function Choix<T extends string>({ nom, label, valeurs, libelles, defaut }: { nom: string; label: string; valeurs: readonly T[]; libelles: Record<T, string>; defaut?: T }) {
  return (
    <label className="an-champ">
      <span>{label}</span>
      <select name={nom} defaultValue={defaut} required>
        {valeurs.map((v) => (
          <option key={v} value={v}>
            {libelles[v]}
          </option>
        ))}
      </select>
    </label>
  );
}

function Publier({ compte }: { compte: string }) {
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'publiee' | 'erreur'>('saisie');
  const [miennes, setMiennes] = useState<Offre[]>([]);
  const recharger = () => {
    mesOffres(compte).then(setMiennes, () => undefined);
  };
  useEffect(recharger, [compte]);
  const aujourdhui = new Date().toISOString().slice(0, 10);

  const envoyer = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const formulaire = ev.currentTarget;
    const f = new FormData(formulaire);
    const b: BrouillonOffre = {
      organisation: String(f.get('organisation') ?? ''),
      type_org: String(f.get('type_org')) as TypeOrg,
      poste: String(f.get('poste') ?? ''),
      categorie: String(f.get('categorie')) as Categorie,
      remuneration: String(f.get('remuneration')) as Remuneration,
      ville: String(f.get('ville') ?? ''),
      description: String(f.get('description') ?? ''),
      contact: String(f.get('contact') ?? ''),
      duree: Number(f.get('duree') ?? 30),
    };
    setEtat('envoi');
    publierOffre(b).then(
      () => {
        setEtat('publiee');
        formulaire.reset();
        recharger();
      },
      () => setEtat('erreur'),
    );
  };

  return (
    <>
      <p className="em-note">{t.emplois.offreIntro}</p>
      <form className="an-form" onSubmit={envoyer} onInput={() => etat !== 'envoi' && setEtat('saisie')}>
        <label className="an-champ">
          <span>{t.emplois.champOrganisation}</span>
          <input name="organisation" required maxLength={120} autoComplete="organization" />
        </label>
        <Choix nom="type_org" label={t.emplois.champTypeOrg} valeurs={TYPES_ORG} libelles={t.emplois.typeOrg} />
        <label className="an-champ">
          <span>{t.emplois.champPoste}</span>
          <input name="poste" required maxLength={120} />
        </label>
        <Choix nom="categorie" label={t.emplois.champCategorie} valeurs={CATEGORIES} libelles={t.emplois.categorie} />
        <Choix nom="remuneration" label={t.emplois.champRemuneration} valeurs={REMUNERATIONS} libelles={t.emplois.remuneration} />
        <label className="an-champ">
          <span>{t.emplois.champVille}</span>
          <input name="ville" required maxLength={80} autoComplete="address-level2" />
        </label>
        <label className="an-champ an-large">
          <span>{t.emplois.champDescription}</span>
          <textarea name="description" required maxLength={4000} rows={6} />
        </label>
        <label className="an-champ">
          <span>{t.emplois.champContact}</span>
          <input name="contact" required minLength={3} maxLength={200} />
          <small className="em-aide">{t.emplois.aideContact}</small>
        </label>
        <label className="an-champ">
          <span>{t.emplois.champDuree}</span>
          <select name="duree" defaultValue={30}>
            {DUREES.map((d) => (
              <option key={d} value={d}>
                {t.emplois.nJours(d)}
              </option>
            ))}
          </select>
        </label>
        <p className="an-actions">
          <button type="submit" className="an-envoyer" disabled={etat === 'envoi'}>
            {etat === 'envoi' ? t.emplois.publication : t.emplois.publier}
          </button>
          {etat === 'publiee' && <span className="an-merci" role="status">{t.emplois.offrePubliee}</span>}
          {etat === 'erreur' && <span className="an-erreur" role="alert">{t.emplois.erreurEcriture}</span>}
        </p>
      </form>
      {miennes.length > 0 && (
        <section className="em-miennes">
          <h2>{t.emplois.mesOffres}</h2>
          <ul className="em-liste">
            {miennes.map((o) => (
              <li key={o.id} className="em-ligne em-ligne-courte">
                <p className="em-meta">
                  <span className="em-org">{o.poste}</span>
                  <span>{o.organisation}</span>
                  <span>{t.emplois.jusquAu(jour(o.expire))}</span>
                  {o.expire < aujourdhui && <span className="em-etat">{t.emplois.expiree}</span>}
                  {o.masquee && <span className="em-etat">{t.emplois.masqueeParModeration}</span>}
                </p>
                <button type="button" className="em-lien" onClick={() => void retirerOffre(o.id).then(recharger)}>
                  {t.emplois.retirer}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/* ═══ MON PROFIL ═══ */

function MonProfil({ compte }: { compte: string }) {
  const [profil, setProfil] = useState<ProfilEmploi | null | undefined>(undefined);
  const [cats, setCats] = useState<Categorie[]>([]);
  const [mets, setMets] = useState<Metier[]>([]);
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'enregistre' | 'retire' | 'erreur' | 'categories'>('saisie');
  useEffect(() => {
    monProfil(compte).then(
      (p) => {
        setProfil(p);
        setCats(p ? [...p.categories] : []);
        setMets(metiersValides(p?.metiers));
      },
      () => setProfil(null),
    );
  }, [compte]);
  if (profil === undefined) return <p className="sp-aide attente-ecran">{t.emplois.chargement}</p>;

  const basculer = (m: Metier) => setMets((l) => (l.includes(m) ? l.filter((x) => x !== m) : [...l, m]));
  /* Un profil d'avant les metiers garde ses categories tant qu'aucun
     metier n'est coche. */
  const categories = mets.length > 0 ? categoriesDesMetiers(mets) : cats;

  const envoyer = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (categories.length === 0) {
      setEtat('categories');
      return;
    }
    const f = new FormData(ev.currentTarget);
    setEtat('envoi');
    enregistrerProfil(compte, {
      nom: String(f.get('nom') ?? ''),
      accroche: String(f.get('accroche') ?? ''),
      categories,
      metiers: mets,
      ville: String(f.get('ville') ?? ''),
      benevole: f.get('benevole') === 'on',
      disponibilites: String(f.get('disponibilites') ?? ''),
      experience: String(f.get('experience') ?? ''),
      liens: String(f.get('liens') ?? ''),
      contact: String(f.get('contact') ?? ''),
      visible: f.get('visible') === 'on',
    }).then(
      () => {
        setEtat('enregistre');
        void monProfil(compte).then(setProfil);
      },
      () => setEtat('erreur'),
    );
  };

  const retirer = () => {
    void retirerProfil(compte).then(() => {
      setProfil(null);
      setCats([]);
      setMets([]);
      setEtat('retire');
    });
  };

  return (
    <>
      <p className="em-note">{t.emplois.profilIntro}</p>
      {/* La cle force un formulaire neuf apres un retrait : ses champs sont
          non controles et garderaient sinon l'ancien texte. */}
      <form key={profil ? 'plein' : 'vide'} className="an-form" onSubmit={envoyer}>
        <label className="an-champ">
          <span>{t.emplois.champNom}</span>
          <input name="nom" required maxLength={80} defaultValue={profil?.nom ?? ''} autoComplete="name" />
          <small className="em-aide">{t.emplois.aideNom}</small>
        </label>
        <label className="an-champ">
          <span>{t.emplois.champVille}</span>
          <input name="ville" required maxLength={80} defaultValue={profil?.ville ?? ''} autoComplete="address-level2" />
        </label>
        <label className="an-champ an-large">
          <span>{t.emplois.champAccroche}</span>
          <input name="accroche" maxLength={120} defaultValue={profil?.accroche ?? ''} />
          <small className="em-aide">{t.emplois.aideAccroche}</small>
        </label>
        <fieldset className="an-champ an-large em-groupe">
          <legend>{t.emplois.champMetiers}</legend>
          <small className="em-aide">{t.emplois.aideMetiers}</small>
          {CATEGORIES.map((c) => (
            <div key={c} className="em-metiers">
              <span className="em-metiers-titre">{t.emplois.categorie[c]}</span>
              <div className="em-categories">
                {LISTE_METIERS.filter((m) => METIERS[m] === c).map((m) => (
                  <button key={m} type="button" className="em-cat" aria-pressed={mets.includes(m)} onClick={() => basculer(m)}>
                    {t.emplois.metier[m]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
        <label className="an-champ an-large">
          <span>{t.emplois.champDisponibilites}</span>
          <input name="disponibilites" maxLength={300} defaultValue={profil?.disponibilites ?? ''} />
        </label>
        <label className="an-champ an-large">
          <span>{t.emplois.champExperience}</span>
          <textarea name="experience" maxLength={6000} rows={8} defaultValue={profil?.experience ?? ''} />
          <small className="em-aide">{t.emplois.aideExperience}</small>
        </label>
        <label className="an-champ">
          <span>{t.emplois.champLiens}</span>
          <input name="liens" maxLength={500} defaultValue={profil?.liens ?? ''} />
          <small className="em-aide">{t.emplois.aideLiens}</small>
        </label>
        <label className="an-champ">
          <span>{t.emplois.champContact}</span>
          <input name="contact" required minLength={3} maxLength={200} defaultValue={profil?.contact ?? ''} />
          <small className="em-aide">{t.emplois.aideContactProfil}</small>
        </label>
        <label className="em-case">
          <input type="checkbox" name="benevole" defaultChecked={profil?.benevole ?? false} />
          <span>{t.emplois.champBenevole}</span>
        </label>
        <label className="em-case">
          <input type="checkbox" name="visible" defaultChecked={profil?.visible ?? true} />
          <span>{t.emplois.champVisible}</span>
        </label>
        <p className="an-actions">
          <button type="submit" className="an-envoyer" disabled={etat === 'envoi'}>
            {etat === 'envoi' ? t.emplois.enregistrement : t.emplois.enregistrer}
          </button>
          {profil && (
            <button type="button" className="em-lien" onClick={retirer}>
              {t.emplois.retirerProfil}
            </button>
          )}
          {etat === 'enregistre' && <span className="an-merci" role="status">{t.emplois.profilEnregistre}</span>}
          {etat === 'retire' && <span className="an-merci" role="status">{t.emplois.profilRetire}</span>}
          {etat === 'categories' && <span className="an-erreur" role="alert">{t.emplois.categoriesRequises}</span>}
          {etat === 'erreur' && <span className="an-erreur" role="alert">{t.emplois.erreurEcriture}</span>}
        </p>
      </form>
    </>
  );
}

/* ═══ LA PAGE ═══ */

export function EmploisPage() {
  const [onglet, setOnglet] = useState<Onglet>(lireOnglet);
  const { session, chargement } = useSession();
  const [moderateur, setModerateur] = useState(false);

  useEffect(() => {
    document.title = `${t.emplois.titre} · SONAA`;
    const suivre = (): void => setOnglet(lireOnglet());
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  useEffect(() => {
    if (session) void suisJeModerateur().then(setModerateur);
    else setModerateur(false);
  }, [session]);

  const compte = session?.user.id ?? null;
  const besoinDeCompte = onglet !== 'offres';

  return (
    <>
      <EnTeteSite />
      <main className="credits emplois">
        <header className="credits-head">
          <h1>{t.emplois.titre}</h1>
          <p className="credits-lede">{t.emplois.lede}</p>
        </header>
        <nav className="em-onglets" aria-label={t.emplois.titre}>
          {ONGLETS.map((o) => (
            <a key={o.id} href={o.href} className="em-onglet" aria-current={onglet === o.id ? 'page' : undefined}>
              {o.label()}
            </a>
          ))}
        </nav>
        <div className="em-corps">
          {!supabase && besoinDeCompte ? (
            <p className="em-vide">{t.emplois.baseIndisponible}</p>
          ) : besoinDeCompte && chargement ? (
            <p className="sp-aide attente-ecran">{t.emplois.chargement}</p>
          ) : besoinDeCompte && !compte ? (
            <DemandeConnexion />
          ) : onglet === 'offres' ? (
            <Offres moderateur={moderateur} />
          ) : onglet === 'profils' ? (
            <Profils moderateur={moderateur} />
          ) : onglet === 'publier' && compte ? (
            <Publier compte={compte} />
          ) : compte ? (
            <MonProfil compte={compte} />
          ) : null}
        </div>
        <PiedDePage />
      </main>
    </>
  );
}
