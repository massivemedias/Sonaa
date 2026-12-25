/* LE TUTO DES SONS D'UN STYLE. Voir lib/tuto-sons.ts pour le son et la
   provenance, ADR-132 pour la decision.

   IL VIT DANS « PRODUIRE CE STYLE » (Mika, le 25 decembre 2026 : « ce serait
   bien de merge les deux »). Le cours lui donne ses textes sur la rythmique,
   la basse et les sons : chacun se lit sous les etapes du son dont il parle.

   Une ligne de mots choisit le son, le dernier les joue tous. A gauche les
   etapes, a droite ce qu'elles changent : les notes, posees entre les kicks,
   et la place du son dans le spectre. Les deux dessins suivent l'etape
   choisie et restent a l'ecran pendant qu'on lit. Sur telephone, ils passent
   devant, et chaque etape garde son bouton d'ecoute. */

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLecteurPartage } from '../lecture/LecteurContexte.tsx';
import { t } from '../langue/langue.ts';
import {
  ENSEMBLE,
  dit,
  fichiersDe,
  melangeDe,
  motifFinal,
  ouvrirMelangeur,
  rangees,
  tutoDuStyle,
  valeurEcrite,
  type Frappe,
  type Melangeur,
  type MesuresDuSon,
  type MesuresDuStyle,
  type Rangee,
  type SonDeTuto,
  type TutoDeStyle,
  type Vue,
} from '../lib/tuto-sons.ts';
import './tuto-sons.css';

const PAS_PAR_MESURE = 16;

/** Ce que le cours dit de ces sons. */
interface TextesDuCours {
  readonly rythme: string;
  readonly basse: string;
  readonly sons: string;
}

/* La rythmique se lit avec la batterie, la basse avec la basse. Le texte des
   sons parle aussi des voix et des guitares, que la boucle n'a pas : il se lit
   avec l'ensemble. */
const texteDuCours = (textes: TextesDuCours, machine: string | undefined): string | undefined =>
  machine === undefined ? textes.sons : machine === 'batterie' ? textes.rythme : machine === 'basse' ? textes.basse : undefined;

/* ═══ LES NOTES ═══ Une rangee par voix ou par hauteur jouee, le kick
   dessous. La longueur d'un trait est la duree de la note, sa force est sa
   velocite. */
function Partition({ lignes, kick, longueur, tete }: { lignes: readonly Rangee[]; kick: Rangee | undefined; longueur: number; tete: number }) {
  const mesures = Array.from({ length: longueur / PAS_PAR_MESURE }, (_, m) => m);
  /* Une note tenue par-dessus la barre de mesure se voit des deux cotes. */
  const dans = (f: Frappe, m: number): boolean => f.debut < (m + 1) * PAS_PAR_MESURE && f.debut + f.duree > m * PAS_PAR_MESURE;
  return (
    <div className="ts-partition" data-dense={lignes.length > 6}>
      {mesures.map((m) => (
        <div className="ts-mesure" key={m} role="img" aria-label={`${t.coursMesure(m + 1)} : ${lignes.filter((l) => l.frappes.some((f) => dans(f, m))).map((l) => l.nom).join(', ')}`}>
          <div className="ts-rangee ts-temps">
            <span className="ts-nom">{t.coursMesure(m + 1)}</span>
            <span className="ts-piste">
              {[1, 2, 3, 4].map((x) => (
                <span key={x} style={{ left: `${(x - 1) * 25}%` }}>
                  {x}
                </span>
              ))}
            </span>
          </div>
          {[...lignes, ...(kick ? [kick] : [])].map((l) => (
            <div className="ts-rangee" key={l.cle} data-kick={l === kick}>
              <span className="ts-nom">
                {l.nom} {l.hz !== undefined && <small>{l.hz} Hz</small>}
              </span>
              <span className="ts-piste">
                {l.frappes
                  .filter((f) => dans(f, m))
                  .map(({ debut, duree, force }) => {
                    const a = Math.max(0, debut / PAS_PAR_MESURE - m);
                    const b = Math.min(1, (debut + duree) / PAS_PAR_MESURE - m);
                    return (
                      <span
                        key={debut}
                        className="ts-note"
                        data-joue={tete >= debut && tete < debut + Math.ceil(duree)}
                        style={{ left: `${a * 100}%`, width: `${(b - a) * 100}%`, opacity: force }}
                      />
                    );
                  })}
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ═══ L'ENSEMBLE ═══ Un son par bande, toute la boucle d'un trait. Le nom
   coupe et remet. */
function Voies({ tuto, muets, tete, couper }: { tuto: TutoDeStyle; muets: readonly string[]; tete: number; couper: (id: string) => void }) {
  return (
    <div className="ts-voies">
      {tuto.sons.map((s) => {
        const lignes = rangees(motifFinal(s), tuto.pas);
        return (
          <div className="ts-voie" key={s.id} data-muet={muets.includes(s.id)}>
            <button type="button" aria-pressed={!muets.includes(s.id)} onClick={() => couper(s.id)}>
              {dit(s.nom)}
            </button>
            <span className="ts-piste" aria-hidden="true">
              {lignes.flatMap((l, i) =>
                l.frappes.map(({ debut, duree, force }) => (
                  <span
                    key={`${l.cle}-${debut}`}
                    className="ts-note"
                    data-joue={tete >= debut && tete < debut + Math.ceil(duree)}
                    style={{ left: `${(debut / tuto.pas) * 100}%`, width: `${(duree / tuto.pas) * 100}%`, top: `${((i + 0.5) / lignes.length) * 100}%`, opacity: force }}
                  />
                ))
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ═══ LE SPECTRE ═══ Les courbes sont celles des fichiers qu'on entend,
   mesurees par scripts/sons/tutos.py : rien n'est dessine a la main. */
const L = 480;
const H = 190;
const BAS = 168;
const PLANCHER = -48;
const REPERES: readonly (readonly [number, string])[] = [
  [50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1 k'], [2000, '2 k'], [5000, '5 k'], [10000, '10 k'],
];

function Spectre({ hz, courbes, etape, nom, avecLeReste }: { hz: readonly number[]; courbes: MesuresDuSon; etape: number; nom: string; avecLeReste: boolean }) {
  const min = Math.log(hz[0] ?? 30);
  const max = Math.log(hz[hz.length - 1] ?? 15000);
  const x = (f: number): number => ((Math.log(f) - min) / (max - min)) * L;
  const y = (db: number): number => 6 + (Math.min(0, Math.max(db, PLANCHER)) / PLANCHER) * (BAS - 6);
  const ligne = (v: readonly number[]): string => v.map((db, i) => `${i ? 'L' : 'M'}${x(hz[i] ?? 30).toFixed(1)} ${y(db).toFixed(1)}`).join('');
  const avant = courbes.etapes[etape - 1];
  const reste = avecLeReste ? courbes.reste : null;
  return (
    <figure className="ts-spectre">
      <figcaption>
        <strong>{t.tutoSpectre}</strong>
        <span className="ts-legende">
          <span data-courbe="son">{nom}</span>
          {reste && <span data-courbe="reste">{t.tutoLeReste}</span>}
          {avant && <span data-courbe="avant">{t.tutoCourbeAvant}</span>}
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`${t.tutoSpectre}. ${t.tutoSpectreAide}`}>
        {REPERES.map(([f, texte]) => (
          <g key={f}>
            <line className="ts-filet" x1={x(f)} x2={x(f)} y1={0} y2={BAS} />
            <text x={x(f)} y={H - 4} textAnchor="middle">
              {texte}
            </text>
          </g>
        ))}
        {reste && <path className="ts-courbe-reste" d={`${ligne(reste)}L${L} ${BAS}L0 ${BAS}Z`} />}
        {avant && <path className="ts-courbe-avant" d={ligne(avant)} />}
        <path className="ts-courbe-son" d={ligne(courbes.etapes[etape] ?? [])} />
        <line className="ts-sol" x1={0} x2={L} y1={BAS} y2={BAS} />
        <text x={L} y={H - 4} textAnchor="end">
          Hz
        </text>
      </svg>
      <p className="ts-aide">{t.tutoSpectreAide}</p>
    </figure>
  );
}

/* ═══ LES ETAPES D'UN SON ═══ */
function Etapes({ son, etape, actif, choisir, arreter }: { son: SonDeTuto; etape: number; actif: boolean; choisir: (n: number) => void; arreter: () => void }) {
  return (
    <>
      <p className="ts-intro">{dit(son.intro)}</p>
      <ol className="ts-etapes">
        {son.etapes.map((e, i) => (
          <li key={e.titre.fr} data-choisie={i === etape}>
            <h4>
              <span aria-hidden="true">{i + 1}</span>
              {dit(e.titre)}
            </h4>
            <p>{dit(e.geste)}</p>
            <dl>
              {e.reglages.map((r, j) => (
                <div key={`${r.nom.fr}-${j}`}>
                  <dt>{dit(r.nom)}</dt>
                  <dd>{valeurEcrite(r)}</dd>
                </div>
              ))}
            </dl>
            <p className="ts-oreille">
              <strong>{t.tutoALOreille}</strong> {dit(e.ecoute)}
            </p>
            <button type="button" aria-pressed={actif && i === etape} onClick={() => (actif && i === etape ? arreter() : choisir(i))}>
              {actif && i === etape ? t.coursArreterMotif : t.tutoEcouterEtape(i + 1)}
            </button>
          </li>
        ))}
      </ol>
      <section className="ts-verifier">
        <h4>{t.tutoVerifier}</h4>
        <ul>
          {son.verifier.map((v) => (
            <li key={v.fr}>{dit(v)}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

interface Props {
  readonly genreId: string;
  /** Le titre de la rubrique, avec son numero dans le cours. */
  readonly titre: ReactNode;
  readonly textes?: TextesDuCours | undefined;
}

export function TutoSons({ genreId, titre, textes }: Props) {
  const [donnees, setDonnees] = useState<{ tuto: TutoDeStyle; mesures: MesuresDuStyle } | null>(null);
  const [vue, setVue] = useState<Vue>({ son: '', etapes: {}, avecLeReste: true, muets: [] });
  const [lecteur, setLecteur] = useState<'arret' | 'charge' | 'joue'>('arret');
  const [erreur, setErreur] = useState(false);
  const [tete, setTete] = useState(-1);
  const melangeur = useRef<Melangeur | null>(null);
  const haut = useRef<HTMLElement>(null);
  const { lecture, basculer } = useLecteurPartage();

  const arreter = useCallback(() => {
    melangeur.current?.fermer();
    melangeur.current = null;
    setLecteur('arret');
    setTete(-1);
  }, []);

  useEffect(() => {
    let vivant = true;
    void tutoDuStyle(genreId).then((d) => {
      if (!vivant || !d) return;
      setVue({ son: d.tuto.sons[0]?.id ?? ENSEMBLE, etapes: {}, avecLeReste: true, muets: [] });
      setDonnees(d);
    });
    return () => {
      vivant = false;
      arreter();
    };
  }, [genreId, arreter]);

  /* CE QUI JOUE SUIT CE QUI EST CHOISI, sans jamais s'arreter. */
  const actif = lecteur !== 'arret';
  useEffect(() => {
    const m = melangeur.current;
    if (!actif || !m || !donnees) return;
    m.regler(melangeDe(donnees.tuto, donnees.mesures, vue)).then(
      () => {
        if (m !== melangeur.current) return;
        setErreur(false);
        setLecteur('joue');
        m.prechauffer(fichiersDe(donnees.tuto, vue.son));
      },
      () => {
        if (m !== melangeur.current) return;
        arreter();
        setErreur(true);
      }
    );
  }, [actif, donnees, vue, arreter]);

  /* LA TETE DE LECTURE se lit sur l'horloge du son, a chaque image. */
  const bpm = donnees?.tuto.bpm ?? 120;
  useEffect(() => {
    if (lecteur !== 'joue') return;
    let image = 0;
    const suivre = (): void => {
      if (melangeur.current) setTete(Math.floor((melangeur.current.position() * bpm) / 15));
      image = requestAnimationFrame(suivre);
    };
    suivre();
    return () => cancelAnimationFrame(image);
  }, [lecteur, bpm]);

  /* UN SEUL SON A LA FOIS : un morceau lance sur la page arrete la boucle. */
  const morceauJoue = lecture.etat === 'joue' || lecture.etat === 'chargement';
  useEffect(() => {
    if (morceauJoue) arreter();
  }, [morceauJoue, arreter]);

  if (!donnees) return <p className="pv-cours-note">{t.chargement}</p>;
  const { tuto, mesures } = donnees;
  const rang = tuto.sons.findIndex((s) => s.id === vue.son);
  const son = tuto.sons[rang];
  const suivant = tuto.sons[rang + 1];
  const etape = vue.etapes[vue.son] ?? 0;
  const courbes = mesures.sons[vue.son];
  const premier = tuto.sons[0];
  const duCours = textes && texteDuCours(textes, son?.machine);

  const jouer = (): void => {
    if (actif) return;
    if (morceauJoue) basculer();
    melangeur.current = ouvrirMelangeur(genreId, (tuto.pas * 15) / tuto.bpm);
    setErreur(false);
    setLecteur('charge');
  };
  const choisirSon = (id: string): void => setVue((v) => ({ ...v, son: id }));
  const choisirEtape = (n: number): void => {
    setVue((v) => ({ ...v, etapes: { ...v.etapes, [v.son]: n } }));
    jouer();
  };
  const couper = (id: string): void => setVue((v) => ({ ...v, muets: v.muets.includes(id) ? v.muets.filter((x) => x !== id) : [...v.muets, id] }));

  return (
    <section className="ts" ref={haut} data-ensemble={!son}>
      <header className="ts-tete">
        {titre}
        <p>{dit(tuto.intro)}</p>
        <p className="ts-aide">{t.tutoSonsMode}</p>
        <nav className="ts-choix ts-sons" aria-label={t.tutoSonsTitre}>
          {tuto.sons.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === vue.son} onClick={() => choisirSon(s.id)}>
              {dit(s.nom)}
            </button>
          ))}
          <button type="button" aria-pressed={!son} onClick={() => choisirSon(ENSEMBLE)}>
            {t.tutoEnsemble}
          </button>
        </nav>
      </header>

      <aside className="ts-planche">
        <div className="ts-commandes">
          <button type="button" className="ts-jouer" onClick={() => (actif ? arreter() : jouer())}>
            {lecteur === 'charge' ? t.chargement : actif ? t.coursArreterMotif : t.coursEcouterMotif(tuto.bpm)}
          </button>
          {rang > 0 && (
            <span className="ts-choix">
              <button type="button" aria-pressed={vue.avecLeReste} onClick={() => setVue((v) => ({ ...v, avecLeReste: true }))}>
                {t.tutoAvecLeReste}
              </button>
              <button type="button" aria-pressed={!vue.avecLeReste} onClick={() => setVue((v) => ({ ...v, avecLeReste: false }))}>
                {t.tutoSeul}
              </button>
            </span>
          )}
          {!son && <span className="ts-aide">{t.tutoEnsembleAide}</span>}
        </div>
        {erreur && (
          <p className="ts-erreur" role="status">
            {t.tutoErreur}
          </p>
        )}
        {son ? (
          <>
            <Partition
              lignes={rangees(son.motifs[son.etapes[etape]?.motif ?? ''] ?? [], tuto.pas)}
              kick={rang > 0 && premier ? rangees(motifFinal(premier), tuto.pas)[0] : undefined}
              longueur={tuto.pas}
              tete={tete}
            />
            {courbes && <Spectre hz={mesures.hz} courbes={courbes} etape={etape} nom={dit(son.nom)} avecLeReste={vue.avecLeReste} />}
          </>
        ) : (
          <Voies tuto={tuto} muets={vue.muets} tete={tete} couper={couper} />
        )}
      </aside>

      <div className="ts-texte">
        {son ? <Etapes son={son} etape={etape} actif={actif} choisir={choisirEtape} arreter={arreter} /> : <p className="ts-intro">{dit(tuto.ensemble)}</p>}
        {duCours && (
          <section className="ts-verifier">
            <h4>{t.tutoAllerPlusLoin}</h4>
            <p>{duCours}</p>
          </section>
        )}
        {son && (
          <button
            type="button"
            className="ts-suivant"
            onClick={() => {
              choisirSon(suivant?.id ?? ENSEMBLE);
              haut.current?.scrollIntoView({ block: 'start' });
            }}
          >
            {suivant ? t.tutoSuivant(dit(suivant.nom)) : t.tutoToutEnsemble}
          </button>
        )}
        <p className="ts-aide">
          {t.tutoProvenance} {t.coursSources} : {tuto.sources.join(' · ')}
        </p>
      </div>
    </section>
  );
}
