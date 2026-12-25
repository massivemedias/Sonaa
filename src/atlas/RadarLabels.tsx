/* LE RADAR DES LABELS (#/labels/radar).

   Un compte label se demande ici et se verifie a la main par Mika, depuis
   l'administration : sans cette porte, n'importe qui se dirait A&R de Kompakt
   et ramasserait les contacts des artistes. Verifie, le compte ouvre son
   radar : les demos envoyees a tous et celles envoyees a ce label, filtrees
   par famille de styles, BPM, tonalite et etat.

   L'extrait d'abord, comme sur LabelRadar : le label entend les vingt
   secondes choisies par l'artiste. Retenir debloque le morceau entier et
   rend le contact. Le premier son envoie « ecoute » a l'artiste, qui voit
   ainsi que sa demo a ete entendue. */

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { t } from '../langue/langue.ts';
import { useSession } from '../lib/useSession.ts';
import { lireOnde, urlAudio } from '../lib/sets.ts';
import { cleDeLabel, type EntreeLabel } from '../lib/labels.ts';
import { slug as slugDe } from '../lib/chemins.ts';
import {
  changerStylesDuLabel,
  DECISIONS,
  deciderDemo,
  demanderCompteLabel,
  mesComptesLabels,
  radarDemos,
  retirerCompteLabel,
  STYLES_LABEL_MAX,
  TONALITES,
  type CompteLabel,
  type Decision,
  type DemoRadar,
} from '../lib/demos.ts';
import { FAMILIES, STRUCTURES } from './structures.ts';
import { ChoixStyles, LABEL_DE_GENRE } from './ChoixStyles.tsx';
import { DemoLecteur } from './DemoLecteur.tsx';
import { DemandeConnexion, jourDemo, messageErreur, nomsDeStyles } from './DemosCommun.tsx';
import INDEX from '../data/labels-index.json';

const ENTREES = INDEX as readonly EntreeLabel[];

/* LA FAMILLE DE CHAQUE GENRE. L'artiste etiquette finement (dub techno), le
   label ecoute large (techno) : le radar compare les familles. */
const FAMILLE_DE: ReadonlyMap<string, string> = new Map(
  FAMILIES.flatMap((f, i) => [[f.id, f.id] as const, ...(STRUCTURES[i]?.genres ?? []).map((g) => [g.id, f.id] as const)]),
);

type EtatFiltre = 'nouvelles' | 'retenues' | 'signees' | 'passees' | 'toutes';
const ETATS: readonly EtatFiltre[] = ['nouvelles', 'retenues', 'signees', 'passees', 'toutes'];

const correspondEtat = (d: Decision | null, e: EtatFiltre): boolean =>
  e === 'toutes' ||
  (e === 'nouvelles' && (d === null || d === 'ecoute')) ||
  (e === 'retenues' && d === 'retenu') ||
  (e === 'signees' && d === 'signe') ||
  (e === 'passees' && d === 'passe');

export function RadarLabels() {
  const { session, chargement } = useSession();
  const [comptes, setComptes] = useState<readonly CompteLabel[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [tour, setTour] = useState(0);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [demandeOuverte, setDemandeOuverte] = useState(false);

  useEffect(() => {
    if (!session) return;
    let vivant = true;
    setErreur(false);
    void mesComptesLabels().then(
      (c) => vivant && setComptes(c),
      () => vivant && setErreur(true),
    );
    return () => {
      vivant = false;
    };
  }, [session, tour]);

  const intro = (
    <div className="dm-intro">
      {t.demos.radarIntro.map((p) => (
        <p key={p} className="em-note">
          {p}
        </p>
      ))}
    </div>
  );

  if (chargement) return <p className="em-vide">{t.demos.chargement}</p>;
  if (!session) {
    return (
      <>
        {intro}
        <DemandeConnexion texte={t.demos.connexionLabel} />
      </>
    );
  }
  if (erreur) return <p className="em-vide">{t.demos.erreurLecture}</p>;
  if (!comptes) return <p className="em-vide">{t.demos.chargement}</p>;

  const verifies = comptes.filter((c) => c.statut === 'verifie');
  const courant = verifies.find((c) => c.label_slug === choisi) ?? verifies[0] ?? null;
  const recharger = (): void => setTour((x) => x + 1);

  return (
    <>
      {!courant && intro}
      {verifies.length > 1 && (
        <div className="em-categories" role="group" aria-label={t.demos.mesLabels}>
          {verifies.map((c) => (
            <button key={c.label_slug} type="button" className="em-cat" aria-pressed={c === courant} onClick={() => setChoisi(c.label_slug)}>
              {c.label_nom}
            </button>
          ))}
        </div>
      )}
      {courant && <Radar key={courant.label_slug} compte={courant} recharger={recharger} />}

      {comptes.length > 0 && (
        <section className="em-miennes">
          <h2>{t.demos.mesLabels}</h2>
          <ul className="em-liste">
            {comptes.map((c) => (
              <li key={c.label_slug} className="em-ligne em-ligne-courte">
                <span>
                  <span className="em-org">{c.label_nom}</span>{' '}
                  <span className={c.statut === 'verifie' ? 'em-benevole' : 'em-etat'}>{t.demos.statut[c.statut]}</span>
                </span>
                {c.statut !== 'verifie' && (
                  <button type="button" className="em-lien" onClick={() => void retirerCompteLabel(c.label_slug).then(recharger, () => undefined)}>
                    {t.demos.retirerDemande}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {comptes.length === 0 || demandeOuverte ? (
        <Demande deja={comptes} recharger={recharger} />
      ) : (
        <p>
          <button type="button" className="em-lien" onClick={() => setDemandeOuverte(true)}>
            {t.demos.autreLabel}
          </button>
        </p>
      )}
    </>
  );
}

/* ═══ LE RADAR D'UN LABEL VERIFIE ═══ */

function Radar({ compte, recharger }: { compte: CompteLabel; recharger: () => void }) {
  const [demos, setDemos] = useState<readonly DemoRadar[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [familles, setFamilles] = useState<readonly string[]>(compte.styles);
  const [bpmMin, setBpmMin] = useState('');
  const [bpmMax, setBpmMax] = useState('');
  const [tonalite, setTonalite] = useState('');
  const [etat, setEtat] = useState<EtatFiltre>('nouvelles');
  const [privees, setPrivees] = useState(false);
  const [styles, setStyles] = useState<string[]>([...compte.styles]);
  const [reglage, setReglage] = useState<'repos' | 'ouvert' | 'enregistre'>('repos');

  useEffect(() => {
    let vivant = true;
    void radarDemos(compte.label_slug).then(
      (d) => vivant && setDemos(d),
      () => vivant && setErreur(true),
    );
    return () => {
      vivant = false;
    };
  }, [compte.label_slug]);

  const visibles = useMemo(() => {
    if (!demos) return [];
    const min = Number(bpmMin) || 0;
    const max = Number(bpmMax) || 0;
    return demos.filter((d) => {
      if (familles.length > 0 && !d.styles.some((s) => familles.includes(FAMILLE_DE.get(s) ?? s))) return false;
      if (min && (d.bpm === null || d.bpm < min)) return false;
      if (max && (d.bpm === null || d.bpm > max)) return false;
      if (tonalite && d.tonalite !== tonalite) return false;
      if (privees && !d.prive) return false;
      return correspondEtat(d.decision, etat);
    });
  }, [demos, familles, bpmMin, bpmMax, tonalite, etat, privees]);

  const basculerFamille = (id: string): void =>
    setFamilles((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const enregistrerStyles = (): void => {
    void changerStylesDuLabel(compte.label_slug, styles).then(() => {
      setReglage('enregistre');
      setFamilles(styles);
      recharger();
    }, () => undefined);
  };

  if (erreur) return <p className="em-vide">{t.demos.erreurLecture}</p>;
  if (!demos) return <p className="em-vide">{t.demos.chargement}</p>;

  return (
    <>
      <h2 className="dm-radar-titre">{t.demos.radarDe(compte.label_nom)}</h2>
      <div className="em-filtres">
        <div className="em-categories" role="group" aria-label={t.demos.filtreStyles}>
          <button type="button" className="em-cat" aria-pressed={familles.length === 0} onClick={() => setFamilles([])}>
            {t.demos.tousStyles}
          </button>
          {FAMILIES.map((f) => (
            <button key={f.id} type="button" className="em-cat" aria-pressed={familles.includes(f.id)} onClick={() => basculerFamille(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="em-recherche dm-filtres">
          <label className="an-champ">
            <span>{t.demos.filtreBpmMin}</span>
            <input type="number" inputMode="numeric" min={40} max={300} value={bpmMin} onChange={(e) => setBpmMin(e.target.value)} />
          </label>
          <label className="an-champ">
            <span>{t.demos.filtreBpmMax}</span>
            <input type="number" inputMode="numeric" min={40} max={300} value={bpmMax} onChange={(e) => setBpmMax(e.target.value)} />
          </label>
          <label className="an-champ">
            <span>{t.demos.filtreTonalite}</span>
            <select value={tonalite} onChange={(e) => setTonalite(e.target.value)}>
              <option value="">{t.demos.toutesTonalites}</option>
              {TONALITES.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <label className="em-case">
            <input type="checkbox" checked={privees} onChange={(e) => setPrivees(e.target.checked)} />
            <span>{t.demos.seulementPrivees}</span>
          </label>
        </div>
        <div className="em-categories" role="group" aria-label={t.demos.filtreEtat}>
          {ETATS.map((e) => (
            <button key={e} type="button" className="em-cat" aria-pressed={etat === e} onClick={() => setEtat(e)}>
              {t.demos.etats[e]}
            </button>
          ))}
        </div>
        <p className="em-total">{t.demos.nDemos(visibles.length)}</p>
      </div>

      {visibles.length === 0 ? (
        <p className="em-vide">{t.demos.aucuneRadar}</p>
      ) : (
        <ul className="em-liste">
          {visibles.map((d) => (
            <LigneRadar key={d.id} demo={d} compte={compte} />
          ))}
        </ul>
      )}

      <section className="em-miennes">
        <h2>{t.demos.vosStyles}</h2>
        <p className="em-note">{t.demos.vosStylesAide}</p>
        {reglage === 'repos' ? (
          <p>
            {compte.styles.length > 0 && <span className="em-meta">{nomsDeStyles(compte.styles)} </span>}
            <button type="button" className="em-lien" onClick={() => setReglage('ouvert')}>
              {t.demos.modifier}
            </button>
          </p>
        ) : (
          <div className="dm-reglage">
            <ChoixStyles choisis={styles} onChange={setStyles} max={STYLES_LABEL_MAX} famillesSeulement titre={t.demos.vosStyles} />
            <p className="an-actions">
              <button type="button" className="an-envoyer" onClick={enregistrerStyles}>
                {t.demos.enregistrer}
              </button>
              {reglage === 'enregistre' && (
                <span className="an-merci" role="status">
                  {t.demos.enregistre}
                </span>
              )}
            </p>
          </div>
        )}
      </section>
    </>
  );
}

const lienDuContact = (c: string): string | null => {
  const v = c.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `mailto:${v}`;
  if (/^https?:\/\/\S+$/i.test(v)) return v;
  return null;
};

function LigneRadar({ demo, compte }: { demo: DemoRadar; compte: CompteLabel }) {
  const [decision, setDecision] = useState<Decision | null>(demo.decision);
  const [contact, setContact] = useState<string | null>(demo.contact);
  const [message, setMessage] = useState(demo.decision_message ?? '');
  const [probleme, setProbleme] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const onde = useMemo(() => lireOnde(demo.onde), [demo.onde]);
  const debloquee = decision === 'retenu' || decision === 'signe';

  const ecoutee = (): void => {
    if (decision !== null) return;
    setDecision('ecoute');
    void deciderDemo(demo.id, compte.label_slug, 'ecoute', null).catch(() => undefined);
  };

  const decider = (d: Decision): void => {
    setOccupe(true);
    setProbleme(null);
    void deciderDemo(demo.id, compte.label_slug, d, message.trim() || null).then(
      (c) => {
        setDecision(d);
        if (c) setContact(c);
        setOccupe(false);
      },
      (e: unknown) => {
        setProbleme(messageErreur(e));
        setOccupe(false);
      },
    );
  };

  const lien = contact ? lienDuContact(contact) : null;

  return (
    <li className="em-ligne">
      <div className="em-entete">
        <h2 className="em-poste">{demo.titre}</h2>
        <p className="em-meta">
          <span className="em-org">{demo.artiste}</span>
          <span>{demo.styles.map((s) => LABEL_DE_GENRE[s] ?? s).join(', ')}</span>
          {demo.bpm !== null && <span>{`${demo.bpm} BPM`}</span>}
          {demo.tonalite && <span>{demo.tonalite}</span>}
          <span>{jourDemo(demo.created_at)}</span>
          {demo.prive && <span className="em-benevole">{t.demos.privee(compte.label_nom)}</span>}
          {decision && <span className="em-etat">{t.demos.decisionLabel[decision]}</span>}
        </p>
      </div>
      <DemoLecteur
        src={urlAudio(demo.audio_path)}
        onde={onde}
        duree={demo.duree_s ?? 0}
        extrait={demo.extrait_s}
        verrou={!debloquee}
        onPremiereEcoute={ecoutee}
      />
      {!debloquee && <p className="em-aide">{t.demos.extraitSeulement}</p>}
      {demo.description && <p className="em-texte">{demo.description}</p>}
      {demo.message_artiste && (
        <p className="em-texte">
          <span className="em-contact-mot">{t.demos.motArtiste}</span>
          <br />
          {demo.message_artiste}
        </p>
      )}
      {debloquee && (
        <p className="em-contact">
          <span className="em-contact-mot">{t.demos.contactArtiste}</span>
          <br />
          {contact ? lien ? <a href={lien} target={lien.startsWith('http') ? '_blank' : undefined} rel="noreferrer noopener">{contact}</a> : <strong>{contact}</strong> : t.demos.sansContact}
        </p>
      )}
      <label className="an-champ dm-message">
        <span>{t.demos.messagePourArtiste}</span>
        <input value={message} maxLength={1000} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <p className="em-pied">
        {DECISIONS.map((d) => (
          <button
            key={d}
            type="button"
            className={decision === d ? 'em-lien dm-choisie' : 'em-lien'}
            aria-pressed={decision === d}
            disabled={occupe}
            onClick={() => decider(d)}
          >
            {d === 'retenu' ? t.demos.retenir : d === 'signe' ? t.demos.signer : t.demos.passer}
          </button>
        ))}
        {probleme && (
          <span className="an-erreur" role="alert">
            {probleme}
          </span>
        )}
      </p>
    </li>
  );
}

/* ═══ LA DEMANDE DE COMPTE LABEL ═══ */

function Demande({ deja, recharger }: { deja: readonly CompteLabel[]; recharger: () => void }) {
  const [terme, setTerme] = useState('');
  const [label, setLabel] = useState<{ slug: string; nom: string } | null>(null);
  const [styles, setStyles] = useState<string[]>([]);
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoyee'>('saisie');
  const [probleme, setProbleme] = useState<string | null>(null);

  const suggestions = useMemo(() => {
    const q = cleDeLabel(terme);
    if (q.length < 2) return [];
    return ENTREES.filter((e) => e.k.some((k) => k.includes(q)) && !deja.some((c) => c.label_slug === e.s)).slice(0, 6);
  }, [terme, deja]);

  const libre = terme.trim();
  const slugLibre = slugDe(libre).slice(0, 100).replace(/-+$/, '');

  const envoyer = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!label) return setProbleme(t.demos.aideLabel);
    const d = new FormData(e.currentTarget);
    const role = String(d.get('role') ?? '').trim();
    setEtat('envoi');
    setProbleme(null);
    void demanderCompteLabel({
      label_slug: label.slug,
      label_nom: label.nom,
      role: role === '' ? null : role,
      preuve: String(d.get('preuve') ?? '').trim(),
      styles,
    }).then(
      () => {
        setEtat('envoyee');
        recharger();
      },
      (err: unknown) => {
        setProbleme(messageErreur(err));
        setEtat('saisie');
      },
    );
  };

  if (etat === 'envoyee') {
    return (
      <p className="an-merci" role="status">
        {t.demos.demandeEnvoyee}
      </p>
    );
  }

  return (
    <section className="em-miennes">
      <h2>{t.demos.demandeTitre}</h2>
      <p className="em-note">{t.demos.demandeIntro}</p>
      <form className="an-form" onSubmit={envoyer}>
        <div className="an-champ an-large">
          {label ? (
            <p className="dm-fichier-nom">
              <span>{t.demos.champLabel}</span>
              <strong>{label.nom}</strong>
              <button type="button" className="em-lien" onClick={() => setLabel(null)}>
                {t.demos.changerLabel}
              </button>
            </p>
          ) : (
            <>
              <label className="an-champ">
                <span>{t.demos.champLabel}</span>
                <input value={terme} onChange={(e) => setTerme(e.target.value)} maxLength={120} autoComplete="organization" />
              </label>
              <small className="em-aide">{t.demos.aideLabel}</small>
              {(suggestions.length > 0 || slugLibre) && (
                <div className="em-categories dm-suggestions">
                  {suggestions.map((s) => (
                    <button key={s.s} type="button" className="em-cat" onClick={() => setLabel({ slug: s.s, nom: s.n })}>
                      {s.n}
                    </button>
                  ))}
                  {slugLibre && !suggestions.some((s) => cleDeLabel(s.n) === cleDeLabel(libre)) && (
                    <button type="button" className="em-cat" onClick={() => setLabel({ slug: slugLibre, nom: libre })}>
                      {t.demos.labelHorsAnnuaire(libre)}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        <label className="an-champ">
          <span>{t.demos.champRole}</span>
          <input name="role" maxLength={80} />
          <small className="em-aide">{t.demos.aideRole}</small>
        </label>
        <label className="an-champ an-large">
          <span>{t.demos.champPreuve}</span>
          <textarea name="preuve" required minLength={3} maxLength={600} rows={3} />
          <small className="em-aide">{t.demos.aidePreuve}</small>
        </label>
        <div className="an-champ an-large">
          <ChoixStyles choisis={styles} onChange={setStyles} max={STYLES_LABEL_MAX} famillesSeulement titre={t.demos.champStylesLabel} />
        </div>
        <p className="an-actions">
          <button type="submit" className="an-envoyer" disabled={etat === 'envoi'}>
            {t.demos.demander}
          </button>
          {probleme && (
            <span className="an-erreur" role="alert">
              {probleme}
            </span>
          )}
        </p>
      </form>
    </section>
  );
}
