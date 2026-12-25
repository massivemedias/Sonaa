/* LE TUTO DE LA BASSE D'UN STYLE. Voir lib/tuto-basse.ts pour le son et la
   provenance, ADR-132 pour la decision.

   A gauche les etapes, a droite ce qu'elles changent : les notes, posees
   entre les kicks, et la place de la basse dans le spectre. Les deux dessins
   suivent l'etape choisie et restent a l'ecran pendant qu'on lit. Sur
   telephone, ils passent devant, et chaque etape garde son bouton d'ecoute. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLecteurPartage } from '../lecture/LecteurContexte.tsx';
import { t } from '../langue/langue.ts';
import {
  dit,
  hertz,
  lancerBoucles,
  nomDeNote,
  tutoDeBasse,
  valeurEcrite,
  type Boucles,
  type Note,
  type Spectres,
  type TutoDeBasse,
} from '../lib/tuto-basse.ts';
import './tuto-basse.css';

const PAS_PAR_MESURE = 16;

/* ═══ LES NOTES ═══ Une rangee par hauteur jouee, le kick dessous. La
   longueur d'un trait est la duree de la note, sa force est sa velocite. */
function Partition({ notes, kick, tete }: { notes: readonly Note[]; kick: string; tete: number }) {
  const hauteurs = [...new Set(notes.map((n) => n[2]))].sort((a, b) => b - a);
  const mesures = Array.from({ length: kick.length / PAS_PAR_MESURE }, (_, m) => m);
  return (
    <div className="tb-partition">
      {mesures.map((m) => (
        <div className="tb-mesure" key={m} role="img" aria-label={`${t.coursMesure(m + 1)} : ${notes.filter((n) => Math.floor(n[0] / PAS_PAR_MESURE) === m).map((n) => nomDeNote(n[2])).join(' ')}`}>
          <div className="tb-rangee tb-temps">
            <span className="tb-nom">{t.coursMesure(m + 1)}</span>
            <span className="tb-piste">
              {[1, 2, 3, 4].map((x) => (
                <span key={x} style={{ left: `${(x - 1) * 25}%` }}>
                  {x}
                </span>
              ))}
            </span>
          </div>
          {hauteurs.map((h) => (
            <div className="tb-rangee" key={h}>
              <span className="tb-nom">
                {nomDeNote(h)} <small>{hertz(h)} Hz</small>
              </span>
              <span className="tb-piste">
                {notes
                  .filter((n) => n[2] === h && Math.floor(n[0] / PAS_PAR_MESURE) === m)
                  .map(([debut, duree, , velocite]) => (
                    <span
                      key={debut}
                      className="tb-note"
                      data-joue={tete >= debut && tete < debut + Math.ceil(duree)}
                      style={{ left: `${((debut % PAS_PAR_MESURE) / PAS_PAR_MESURE) * 100}%`, width: `${(duree / PAS_PAR_MESURE) * 100}%`, opacity: velocite / 127 }}
                    />
                  ))}
              </span>
            </div>
          ))}
          <div className="tb-rangee">
            <span className="tb-nom">{t.instrKick}</span>
            <span className="tb-piste">
              {Array.from(kick.slice(m * PAS_PAR_MESURE, (m + 1) * PAS_PAR_MESURE)).map((c, i) =>
                c === '-' ? null : (
                  <span key={i} className="tb-kick" data-joue={tete === m * PAS_PAR_MESURE + i} style={{ left: `${(i / PAS_PAR_MESURE) * 100}%` }} />
                )
              )}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ═══ LE SPECTRE ═══ Les courbes sont celles des fichiers qu'on entend,
   mesurees par scripts/sons/basses.py : rien n'est dessine a la main. */
const L = 480;
const H = 190;
const BAS = 168;
const PLANCHER = -48;
const REPERES: readonly (readonly [number, string])[] = [
  [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1 k'], [2000, '2 k'], [5000, '5 k'],
];

function Spectre({ spectres, etape }: { spectres: Spectres; etape: number }) {
  const { hz } = spectres;
  const min = Math.log(hz[0] ?? 30);
  const max = Math.log(hz[hz.length - 1] ?? 8000);
  const x = (f: number): number => ((Math.log(f) - min) / (max - min)) * L;
  const y = (db: number): number => 6 + (Math.min(0, Math.max(db, PLANCHER)) / PLANCHER) * (BAS - 6);
  const ligne = (v: readonly number[]): string => v.map((db, i) => `${i ? 'L' : 'M'}${x(hz[i] ?? 30).toFixed(1)} ${y(db).toFixed(1)}`).join('');
  const avant = spectres.etapes[etape - 1];
  return (
    <figure className="tb-spectre">
      <figcaption>
        <strong>{t.tutoSpectre}</strong>
        <span className="tb-legende">
          <span data-courbe="basse">{t.tutoCourbeBasse}</span>
          <span data-courbe="kick">{t.instrKick}</span>
          {avant && <span data-courbe="avant">{t.tutoCourbeAvant}</span>}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`${t.tutoSpectre}. ${t.tutoSpectreAide}`}>
        {REPERES.map(([f, nom]) => (
          <g key={f}>
            <line className="tb-filet" x1={x(f)} x2={x(f)} y1={0} y2={BAS} />
            <text x={x(f)} y={H - 4} textAnchor="middle">
              {nom}
            </text>
          </g>
        ))}
        <path className="tb-courbe-kick" d={`${ligne(spectres.kick)}L${L} ${BAS}L0 ${BAS}Z`} />
        {avant && <path className="tb-courbe-avant" d={ligne(avant)} />}
        <path className="tb-courbe-basse" d={ligne(spectres.etapes[etape] ?? [])} />
        <line className="tb-sol" x1={0} x2={L} y1={BAS} y2={BAS} />
        <text x={L} y={H - 4} textAnchor="end">
          Hz
        </text>
      </svg>
      <p className="tb-aide">{t.tutoSpectreAide}</p>
    </figure>
  );
}

export function TutoBasse({ genreId }: { genreId: string }) {
  const [donnees, setDonnees] = useState<{ tuto: TutoDeBasse; spectres: Spectres } | null>(null);
  const [etape, setEtape] = useState(0);
  const [avecBatterie, setAvecBatterie] = useState(true);
  const [son, setSon] = useState<'arret' | 'charge' | 'joue' | 'erreur'>('arret');
  const [tete, setTete] = useState(-1);
  const boucles = useRef<Boucles | null>(null);
  /* UN NUMERO PAR LANCEMENT : arreter pendant le chargement, ou changer de
     style, ne doit pas laisser partir un son que personne n'attend plus. */
  const lancement = useRef(0);
  const choix = useRef({ etape: 0, avecBatterie: true });
  const { lecture, basculer } = useLecteurPartage();

  const arreter = useCallback(() => {
    lancement.current += 1;
    boucles.current?.fermer();
    boucles.current = null;
    setSon('arret');
    setTete(-1);
  }, []);

  useEffect(() => {
    let vivant = true;
    void tutoDeBasse(genreId).then((d) => {
      if (vivant) setDonnees(d);
    });
    return () => {
      vivant = false;
      arreter();
    };
  }, [genreId, arreter]);

  /* LA TETE DE LECTURE se lit sur l'horloge du son, a chaque image. */
  const bpm = donnees?.tuto.bpm ?? 120;
  useEffect(() => {
    if (son !== 'joue') return;
    let image = 0;
    const suivre = (): void => {
      if (boucles.current) setTete(Math.floor((boucles.current.position() * bpm) / 15));
      image = requestAnimationFrame(suivre);
    };
    suivre();
    return () => cancelAnimationFrame(image);
  }, [son, bpm]);

  /* UN SEUL SON A LA FOIS : un morceau lance sur la page arrete la boucle. */
  const morceauJoue = lecture.etat === 'joue' || lecture.etat === 'chargement';
  useEffect(() => {
    if (morceauJoue) arreter();
  }, [morceauJoue, arreter]);

  if (!donnees) return <p className="pv-cours-note">{t.chargement}</p>;
  const { tuto, spectres } = donnees;
  const actif = son === 'joue' || son === 'charge';

  const lancer = (n: number): void => {
    choix.current.etape = n;
    setEtape(n);
    if (actif) {
      boucles.current?.choisir(n);
      return;
    }
    if (morceauJoue) basculer();
    const numero = (lancement.current += 1);
    setSon('charge');
    lancerBoucles(genreId, tuto.etapes.length, n, avecBatterie).then(
      (b) => {
        if (numero !== lancement.current) return b.fermer();
        /* Ce qui a ete choisi pendant le chargement compte. */
        b.choisir(choix.current.etape);
        b.batterie(choix.current.avecBatterie);
        boucles.current = b;
        setSon('joue');
      },
      () => {
        if (numero === lancement.current) setSon('erreur');
      }
    );
  };
  const mettreLaBatterie = (avec: boolean): void => {
    choix.current.avecBatterie = avec;
    setAvecBatterie(avec);
    boucles.current?.batterie(avec);
  };
  const notes = tuto.motifs[tuto.etapes[etape]?.motif ?? ''] ?? [];

  return (
    <article className="tb">
      <header className="tb-tete">
        <h3 className="pv-titre-liste">{t.tutoBasseTitre}</h3>
        <p>{dit(tuto.intro)}</p>
        <p className="tb-aide">{t.tutoBasseMode}</p>
      </header>

      <aside className="tb-planche">
        <div className="tb-commandes">
          <button type="button" className="tb-jouer" onClick={() => (actif ? arreter() : lancer(etape))}>
            {son === 'charge' ? t.chargement : actif ? t.coursArreterMotif : t.coursEcouterMotif(tuto.bpm)}
          </button>
          <span className="tb-melange">
            <button type="button" aria-pressed={avecBatterie} onClick={() => mettreLaBatterie(true)}>
              {t.tutoAvecBatterie}
            </button>
            <button type="button" aria-pressed={!avecBatterie} onClick={() => mettreLaBatterie(false)}>
              {t.tutoBasseSeule}
            </button>
          </span>
        </div>
        {son === 'erreur' && (
          <p className="tb-erreur" role="status">
            {t.tutoErreur}
          </p>
        )}
        <Partition notes={notes} kick={tuto.kick} tete={tete} />
        <Spectre spectres={spectres} etape={etape} />
      </aside>

      <div className="tb-texte">
        <ol className="tb-etapes">
          {tuto.etapes.map((e, i) => (
            <li key={i} data-choisie={i === etape}>
              <h4>
                <span aria-hidden="true">{i + 1}</span>
                {dit(e.titre)}
              </h4>
              <p>{dit(e.geste)}</p>
              <dl>
                {e.reglages.map((r) => (
                  <div key={r.nom.fr}>
                    <dt>{dit(r.nom)}</dt>
                    <dd>{valeurEcrite(r)}</dd>
                  </div>
                ))}
              </dl>
              <p className="tb-oreille">
                <strong>{t.tutoALOreille}</strong> {dit(e.ecoute)}
              </p>
              <button type="button" aria-pressed={actif && i === etape} onClick={() => (actif && i === etape ? arreter() : lancer(i))}>
                {actif && i === etape ? t.coursArreterMotif : t.tutoEcouterEtape(i + 1)}
              </button>
            </li>
          ))}
        </ol>
        <section className="tb-verifier">
          <h4>{t.tutoVerifier}</h4>
          <ul>
            {tuto.verifier.map((v) => (
              <li key={v.fr}>{dit(v)}</li>
            ))}
          </ul>
        </section>
        <p className="tb-aide">
          {t.tutoProvenance} {t.coursSources} : {tuto.sources.join(' · ')}
        </p>
      </div>
    </article>
  );
}
