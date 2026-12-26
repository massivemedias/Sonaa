/* LES DEMOS POUR LES LABELS, dans la page des labels. Mika, le 25 novembre
   2026 : « que les gens puissent poster leur tracks et qu'elles soient
   disponibles pour que les labels aillent la chercher selon le style ».

   Trois onglets sous #/labels : deposer une demo (#/labels/demos), suivre
   les siennes (#/labels/demos/miennes) et le radar des labels
   (#/labels/radar, dans RadarLabels.tsx). Aucun slug de l'annuaire ne
   s'appelle demos ni radar ; LabelPage les intercepte avant de chercher une
   fiche. Voir docs/adr/ADR-134-demos-pour-les-labels.md. */

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { t } from '../langue/langue.ts';
import { supabase } from '../lib/supabase.ts';
import { useSession } from '../lib/useSession.ts';
import { calculerOnde, estAudioAccepte, estSansPerteIllisible, FORMATS_AUDIO, lireOnde, mesurerDuree, monArtiste, urlAudio } from '../lib/sets.ts';
import {
  DEMO_TAILLE_MAX,
  deposerDemo,
  envoyerDemo,
  labelsOuverts,
  mesDemos,
  STYLES_DEMO_MAX,
  supprimerDemo,
  TONALITES,
  type Demo,
  type LabelOuvert,
  type MesDemos,
} from '../lib/demos.ts';
import { ChoixStyles, LABEL_DE_GENRE } from './ChoixStyles.tsx';
import { DemandeConnexion, jourDemo, messageErreur, nomsDeStyles } from './DemosCommun.tsx';
import { ZoneDepot } from './ZoneDepot.tsx';
import { DemoLecteur } from './DemoLecteur.tsx';
import { RadarLabels } from './RadarLabels.tsx';
import './annoncer.css';
import './demos-structure.css';
import './demos.css';

export type VueDemos = 'deposer' | 'miennes' | 'radar';

const ONGLETS: readonly { id: VueDemos; href: string; label: () => string }[] = [
  { id: 'deposer', href: '#/labels/demos', label: () => t.demos.ongletDeposer },
  { id: 'miennes', href: '#/labels/demos/miennes', label: () => t.demos.ongletMiennes },
  { id: 'radar', href: '#/labels/radar', label: () => t.demos.ongletRadar },
];

export function DemosPage({ vue }: { vue: VueDemos }) {
  useEffect(() => {
    document.title = `${t.demos.titre} · SONAA`;
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className="lb lbg dm">
      <header className="lb-tete lbg-tete tete-affiche" data-fond="sapin" data-titre="long">
          <AfficheDePage de="labels" />
        <p className="lb-surtitre">
          <a href="#/labels">{t.lesLabels}</a>
        </p>
        <h1 className="lb-nom">{t.demos.titre}</h1>
        <p className="lb-faits">{t.demos.lede}</p>
      </header>
      <nav className="em-onglets" aria-label={t.demos.titre}>
        {ONGLETS.map((o) => (
          <a key={o.id} className="em-onglet" href={o.href} aria-current={vue === o.id ? 'page' : undefined}>
            {o.label()}
          </a>
        ))}
      </nav>
      <div className="em-corps">
        {!supabase ? (
          <p className="em-vide">{t.demos.baseIndisponible}</p>
        ) : vue === 'radar' ? (
          <RadarLabels />
        ) : vue === 'miennes' ? (
          <Miennes />
        ) : (
          <Deposer />
        )}
      </div>
    </section>
  );
}

/* ═══ DEPOSER ═══ */

interface Fichier {
  readonly f: File;
  readonly url: string;
  readonly duree: number | null;
  readonly onde: string | null;
}

type Etat = 'saisie' | 'envoi' | 'envoyee' | 'erreur';

function Deposer() {
  const { session, chargement } = useSession();
  const [ouverts, setOuverts] = useState<readonly LabelOuvert[]>([]);
  const [fichier, setFichier] = useState<Fichier | null>(null);
  const [probleme, setProbleme] = useState<string | null>(null);
  const [extrait, setExtrait] = useState(0);
  const [styles, setStyles] = useState<string[]>([]);
  const [radar, setRadar] = useState(true);
  const [prives, setPrives] = useState<string[]>(() => {
    const voulu = /[?&]label=([a-z0-9-]+)/.exec(window.location.hash)?.[1];
    return voulu ? [voulu] : [];
  });
  const [artiste, setArtiste] = useState('');
  const [etat, setEtat] = useState<Etat>('saisie');
  const [pourcent, setPourcent] = useState(0);
  const [refuses, setRefuses] = useState<readonly string[]>([]);

  useEffect(() => {
    void labelsOuverts().then(setOuverts);
  }, []);

  /* LE NOM D'ARTISTE VIENT DU PROFIL quand il existe : la plupart des gens
     qui deposent une demo ont deja une page de mixtapes. */
  useEffect(() => {
    if (!session) return;
    void monArtiste().then((a) => {
      if (a?.nom) setArtiste((x) => x || a.nom);
    });
  }, [session]);

  /* L'objet local se libere quand on change de fichier ou qu'on quitte. */
  useEffect(() => () => {
    if (fichier) URL.revokeObjectURL(fichier.url);
  }, [fichier]);

  const ondeLue = useMemo(() => lireOnde(fichier?.onde), [fichier]);

  if (chargement) return <p className="em-vide">{t.demos.chargement}</p>;
  if (!session) {
    return (
      <>
        <ol className="dm-etapes">
          {t.demos.commentCaMarche.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        <DemandeConnexion texte={t.demos.connexionArtiste} />
      </>
    );
  }

  const choisir = async (f: File): Promise<void> => {
    setProbleme(null);
    if (!estAudioAccepte(f.name) || estSansPerteIllisible(f.name)) {
      setProbleme(t.demos.formatRefuse);
      return;
    }
    if (f.size > DEMO_TAILLE_MAX) {
      setProbleme(t.demos.tropLourd);
      return;
    }
    const [duree, onde] = await Promise.all([mesurerDuree(f), calculerOnde(f)]);
    /* L'EXTRAIT COMMENCE AU TIERS PAR DEFAUT. Les vingt premieres secondes
       d'un morceau de club sont une intro de kick nu : c'est la pire porte
       d'entree, et beaucoup n'iront pas la deplacer. */
    setExtrait(duree ? Math.max(0, Math.floor(Math.min(duree / 3, duree - 20))) : 0);
    setFichier({ f, url: URL.createObjectURL(f), duree, onde });
    setEtat('saisie');
  };

  const basculerPrive = (slug: string): void =>
    setPrives((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]));

  const envoyer = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!fichier) return setProbleme(t.demos.choisirFichier);
    if (styles.length === 0) return setProbleme(t.demos.choisirStyle);
    const labels = prives.filter((s) => ouverts.some((o) => o.label_slug === s));
    if (!radar && labels.length === 0) return setProbleme(t.demos.choisirDestination);
    setProbleme(null);
    const d = new FormData(e.currentTarget);
    const texte = (cle: string): string | null => {
      const v = String(d.get(cle) ?? '').trim();
      return v === '' ? null : v;
    };
    const bpm = Number(d.get('bpm'));
    const message = texte('message');
    setEtat('envoi');
    setPourcent(0);
    void deposerDemo(
      fichier.f,
      {
        titre: texte('titre') ?? fichier.f.name,
        artiste: texte('artiste') ?? artiste,
        styles,
        bpm: Number.isFinite(bpm) && bpm >= 40 && bpm <= 300 ? Math.round(bpm) : null,
        tonalite: texte('tonalite'),
        description: texte('description'),
        contact: texte('contact'),
        duree_s: fichier.duree ? Math.round(fichier.duree) : null,
        onde: fichier.onde,
        extrait_s: extrait,
      },
      { radar, labels: labels.map((slug) => ({ slug, message })) },
      (a) => setPourcent(Math.round((a.envoye / a.total) * 100)),
    ).then(
      (r) => {
        setRefuses(r.refuses.map((s) => (s === 'radar' ? t.demos.radar : (ouverts.find((o) => o.label_slug === s)?.label_nom ?? s))));
        setFichier(null);
        setStyles([]);
        setEtat('envoyee');
      },
      (err: unknown) => {
        setProbleme(messageErreur(err));
        setEtat('erreur');
      },
    );
  };

  if (etat === 'envoyee') {
    return (
      <div className="em-vide">
        <p className="an-merci" role="status">
          {t.demos.envoyee}
        </p>
        {refuses.length > 0 && <p className="an-erreur">{t.demos.refuses(refuses.join(', '))}</p>}
        <p className="em-portes">
          <a className="an-envoyer em-porte" href="#/labels/demos/miennes">
            {t.demos.voirMiennes}
          </a>
          <button type="button" className="em-lien" onClick={() => setEtat('saisie')}>
            {t.demos.deposerUne}
          </button>
        </p>
      </div>
    );
  }

  return (
    <>
      <ol className="dm-etapes">
        {t.demos.commentCaMarche.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ol>
      <form className="an-form dm-form" onSubmit={envoyer}>
        <div className="an-large">
          {fichier ? (
            <div className="dm-fichier">
              <p className="dm-fichier-nom">
                <span>{fichier.f.name}</span>
                <span className="em-date">{`${(fichier.f.size / 1048576).toFixed(1)} ${t.uniteMo}`}</span>
                <button type="button" className="em-lien" onClick={() => setFichier(null)} disabled={etat === 'envoi'}>
                  {t.demos.changerFichier}
                </button>
              </p>
              <DemoLecteur src={fichier.url} onde={ondeLue} duree={fichier.duree ?? 0} extrait={extrait} onPlacer={setExtrait} />
              <p className="em-aide">{t.demos.extraitAide}</p>
            </div>
          ) : (
            <ZoneDepot accept={FORMATS_AUDIO} onFichier={(f) => void choisir(f)} className="dm-zone">
              <span className="dm-zone-texte">{t.demos.zone}</span>
              <span className="em-aide">{t.demos.zoneFormats}</span>
            </ZoneDepot>
          )}
        </div>
        <label className="an-champ">
          <span>{t.demos.champTitre}</span>
          <input name="titre" required maxLength={120} defaultValue="" />
        </label>
        <label className="an-champ">
          <span>{t.demos.champArtiste}</span>
          <input name="artiste" required maxLength={80} value={artiste} onChange={(e) => setArtiste(e.target.value)} />
        </label>
        <div className="an-champ an-large">
          <ChoixStyles choisis={styles} onChange={setStyles} max={STYLES_DEMO_MAX} titre={t.demos.champStyles} />
        </div>
        <label className="an-champ">
          <span>{t.demos.champBpm}</span>
          <input name="bpm" type="number" inputMode="numeric" min={40} max={300} step={1} />
        </label>
        <label className="an-champ">
          <span>{t.demos.champTonalite}</span>
          <select name="tonalite" defaultValue="">
            <option value="">{t.demos.tonaliteInconnue}</option>
            {TONALITES.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
          <small className="em-aide">{t.demos.aideTonalite}</small>
        </label>
        <label className="an-champ an-large">
          <span>{t.demos.champDescription}</span>
          <textarea name="description" maxLength={1500} rows={4} />
          <small className="em-aide">{t.demos.aideDescription}</small>
        </label>
        <label className="an-champ an-large">
          <span>{t.demos.champContact}</span>
          <input name="contact" required minLength={3} maxLength={300} defaultValue={session.user.email ?? ''} />
          <small className="em-aide">{t.demos.aideContact}</small>
        </label>
        <fieldset className="em-groupe an-large an-champ dm-destinations">
          <legend>{t.demos.destinations}</legend>
          <label className="em-case">
            <input type="checkbox" checked={radar} onChange={(e) => setRadar(e.target.checked)} />
            <span>
              <strong>{t.demos.auRadar}</strong> <span className="em-aide">{t.demos.auRadarAide}</span>
            </span>
          </label>
          <p className="dm-sous-titre">{t.demos.enPrive}</p>
          {ouverts.length === 0 ? (
            <p className="em-aide">{t.demos.aucunLabelOuvert}</p>
          ) : (
            ouverts.map((o) => (
              <label key={o.label_slug} className="em-case">
                <input type="checkbox" checked={prives.includes(o.label_slug)} onChange={() => basculerPrive(o.label_slug)} />
                <span>
                  <strong>{o.label_nom}</strong>
                  {o.styles.length > 0 && <span className="em-aide"> {nomsDeStyles(o.styles)}</span>}
                </span>
              </label>
            ))
          )}
          {prives.length > 0 && (
            <label className="an-champ">
              <span>{t.demos.champMessage}</span>
              <textarea name="message" maxLength={600} rows={2} />
            </label>
          )}
        </fieldset>
        <label className="em-case an-large">
          <input type="checkbox" required />
          <span>{t.demos.droits}</span>
        </label>
        <p className="an-actions">
          <button type="submit" className="an-envoyer" disabled={etat === 'envoi'}>
            {etat === 'envoi' ? t.demos.envoi(pourcent) : t.demos.envoyer}
          </button>
          {probleme && (
            <span className="an-erreur" role="alert">
              {probleme}
            </span>
          )}
        </p>
      </form>
    </>
  );
}

/* ═══ MES DEMOS ═══ */

function Miennes() {
  const { session, chargement } = useSession();
  const [donnees, setDonnees] = useState<MesDemos | null>(null);
  const [ouverts, setOuverts] = useState<readonly LabelOuvert[]>([]);
  const [erreur, setErreur] = useState(false);
  const [tour, setTour] = useState(0);

  useEffect(() => {
    if (!session) return;
    let vivant = true;
    setErreur(false);
    void Promise.all([mesDemos(), labelsOuverts()]).then(
      ([d, o]) => {
        if (!vivant) return;
        setDonnees(d);
        setOuverts(o);
      },
      () => vivant && setErreur(true),
    );
    return () => {
      vivant = false;
    };
  }, [session, tour]);

  if (chargement) return <p className="em-vide">{t.demos.chargement}</p>;
  if (!session) return <DemandeConnexion texte={t.demos.connexionArtiste} />;
  if (erreur) return <p className="em-vide">{t.demos.erreurLecture}</p>;
  if (!donnees) return <p className="em-vide">{t.demos.chargement}</p>;
  if (donnees.demos.length === 0) {
    return (
      <div className="em-vide">
        <p>{t.demos.aucuneDemo}</p>
        <p>
          <a className="an-envoyer em-porte" href="#/labels/demos">
            {t.demos.deposerUne}
          </a>
        </p>
      </div>
    );
  }

  return (
    <ul className="em-liste">
      {donnees.demos.map((d) => (
        <MaDemo key={d.id} demo={d} donnees={donnees} ouverts={ouverts} recharger={() => setTour((x) => x + 1)} />
      ))}
    </ul>
  );
}

function MaDemo({ demo, donnees, ouverts, recharger }: { demo: Demo; donnees: MesDemos; ouverts: readonly LabelOuvert[]; recharger: () => void }) {
  const [probleme, setProbleme] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const onde = useMemo(() => lireOnde(demo.onde), [demo.onde]);
  const envois = donnees.envois.filter((e) => e.demo_id === demo.id);
  const suivi = donnees.suivi.filter((s) => s.demo_id === demo.id);
  const nomDuLabel = (slug: string): string => ouverts.find((o) => o.label_slug === slug)?.label_nom ?? suivi.find((s) => s.label_slug === slug)?.label_nom ?? slug;
  const auRadar = envois.some((e) => e.label_slug === null);
  const possibles = [
    ...(auRadar ? [] : [{ slug: '', nom: t.demos.auRadar }]),
    ...ouverts.filter((o) => !envois.some((e) => e.label_slug === o.label_slug)).map((o) => ({ slug: o.label_slug, nom: o.label_nom })),
  ];

  const ajouter = (slug: string): void => {
    setOccupe(true);
    setProbleme(null);
    void envoyerDemo(demo.id, slug === '' ? null : slug, null).then(
      () => {
        setOccupe(false);
        recharger();
      },
      (e: unknown) => {
        setOccupe(false);
        setProbleme(messageErreur(e));
      },
    );
  };

  const retirer = (): void => {
    if (!window.confirm(t.demos.confirmerSuppression)) return;
    setOccupe(true);
    void supprimerDemo(demo.id, demo.audio_path).then(recharger, (e: unknown) => {
      setOccupe(false);
      setProbleme(messageErreur(e));
    });
  };

  return (
    <li className="em-ligne">
      <div className="em-entete">
        <h2 className="em-poste">{demo.titre}</h2>
        <p className="em-meta">
          <span className="em-org">{demo.artiste}</span>
          {demo.styles.length > 0 && <span>{demo.styles.map((s) => LABEL_DE_GENRE[s] ?? s).join(', ')}</span>}
          {demo.bpm && <span>{`${demo.bpm} BPM`}</span>}
          {demo.tonalite && <span>{demo.tonalite}</span>}
          <span>{t.demos.deposeeLe(jourDemo(demo.created_at))}</span>
        </p>
      </div>
      <DemoLecteur src={urlAudio(demo.audio_path)} onde={onde} duree={demo.duree_s ?? 0} extrait={demo.extrait_s} />
      <p className="em-aide">
        {t.demos.envoyeeA} {envois.map((e) => (e.label_slug === null ? t.demos.radar : nomDuLabel(e.label_slug))).join(', ')}
      </p>
      {suivi.length === 0 ? (
        <p className="em-aide">{t.demos.personneEncore}</p>
      ) : (
        <ul className="dm-suivi">
          {suivi.map((s) => (
            <li key={s.label_slug} className={s.decision === 'retenu' || s.decision === 'signe' ? 'dm-suivi-bon' : undefined}>
              <span className="em-org">{s.label_nom}</span> {t.demos.decisionArtiste[s.decision]}
              {s.message && <span className="dm-mot">{s.message}</span>}
            </li>
          ))}
        </ul>
      )}
      <p className="em-pied">
        {possibles.length > 0 && (
          <label className="dm-ajout">
            <span>{t.demos.envoyerAussi}</span>
            <select
              value="-"
              disabled={occupe}
              onChange={(e) => {
                if (e.target.value !== '-') ajouter(e.target.value);
              }}
            >
              <option value="-">{t.demos.envoyerAussiChoisir}</option>
              {possibles.map((p) => (
                <option key={p.slug || 'radar'} value={p.slug}>
                  {p.nom}
                </option>
              ))}
            </select>
          </label>
        )}
        <button type="button" className="em-lien em-moderer" onClick={retirer} disabled={occupe}>
          {t.demos.supprimer}
        </button>
        {probleme && (
          <span className="an-erreur" role="alert">
            {probleme}
          </span>
        )}
      </p>
    </li>
  );
}
