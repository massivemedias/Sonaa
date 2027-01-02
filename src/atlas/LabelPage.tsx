/* LA PAGE D'UN LABEL : #/labels/<slug>, et la liste de tous : #/labels.
 *
 * Mika, le 1er octobre 2026 : en cherchant un label connu, « une page avec
 * le label et toutes les explications, ainsi que les tracks les mieux notees
 * et les plus connues ». Voir src/lib/labels.ts pour d'ou vient chaque
 * champ, et scripts/moissonner-labels.ts pour la moisson.
 *
 * TROIS BLOCS, dans l'ordre ou on les cherche :
 *
 * 1. QUI : le nom, le pays, l'annee, les fondateurs, et la presentation de
 *    Wikipedia, avec son lien et sa licence.
 * 2. CE QUI S'EN ECOUTE ICI : les morceaux du label que l'atlas contient,
 *    jouables dans le mini lecteur, chacun avec son style.
 * 3. CE QUI A COMPTE : ses sorties que le plus de collectionneurs possedent
 *    chez Discogs, en pochettes, chacune vers sa fiche.
 *
 * Les morceaux de l'atlas ne sont pas recopies dans la fiche : ils sont lus
 * dans le corpus au moment de l'affichage, par le nom du label. Un morceau
 * ajoute au corpus apparait donc ici sans nouvelle moisson. */

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { FAMILIES, STRUCTURES, type Track } from './structures.ts';
import { ProceduralCover } from './ProceduralCover.tsx';
import { LogoLabel } from './LogoLabel.tsx';
import { FaIcon } from './FaIcon.tsx';
import { faMagnifyingGlass, faPause, faPlay, faXmark } from '@fortawesome/free-solid-svg-icons';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { Encart } from './Encart.tsx';
import { useLecteurPartage } from '../lecture/LecteurContexte.tsx';
import { peutEcouter } from '../lib/porte-ecoute.ts';
import { actuSansReeditions, avecSortiesVerifiees, cleDeLabel, estMajor, lieuMaisonMere, nomDuPays, ordreDeNotoriete, type ActuDuLabel, type EntreeLabel, type FicheLabel, type SortiesVerifieesDuLabel } from '../lib/labels.ts';
import { CarteLabels } from './CarteLabels.tsx';
import { SOURCES } from '../data/news-sources.ts';
import { cheminDansLangue, slug } from '../lib/chemins.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import INDEX from '../data/labels-index.json';
import SORTIES_UNE from '../data/sorties-a-la-une.json';
import { langue, t } from '../langue/langue.ts';
import { labelsOuverts } from '../lib/demos.ts';
import type { VueDemos } from './DemosPage.tsx';
import './credits.css';
import './label.css';

//ms comment : Every label, in short
const ENTREES = INDEX as readonly EntreeLabel[];

/* LES DEMOS VIVENT SOUS #/labels (ADR-134) et ne se chargent qu'a la
   demande : le formulaire, le radar et le choix des styles n'ont rien a
   faire dans l'annuaire que la plupart des gens ouvrent pour lire. */
//ms comment : The demos, loaded only when opened
const DemosPage = lazy(() => import('./DemosPage.tsx').then((m) => ({ default: m.DemosPage })));

//ms comment : Tab of the demos asked by the address, or null
function vueDemos(hash: string): VueDemos | null {
  if (/^#\/labels\/radar(?:[/?#]|$)/.test(hash)) return 'radar';
  if (/^#\/labels\/demos\/miennes(?:[/?#]|$)/.test(hash)) return 'miennes';
  if (/^#\/labels\/demos(?:[/?#]|$)/.test(hash)) return 'deposer';
  return null;
}

/* LES LABELS QUI ECOUTENT LEURS DEMOS ICI, lus une fois par visite : la
   fiche d'un label le dit, et propose de lui en envoyer une. */
//ms comment : Labels that accept demos, read once a visit
let ouvertsEnCours: Promise<ReadonlySet<string>> | null = null;
//ms comment : Gives the labels that accept demos
const slugsOuverts = (): Promise<ReadonlySet<string>> =>
  (ouvertsEnCours ??= labelsOuverts().then((l) => new Set(l.map((x) => x.label_slug))));
//ms comment : Labels that have a card
const SLUGS_ENTREES = new Set(ENTREES.map((e) => e.s));
/* Les dernieres sorties des labels connus, voir scripts/lib/actu-labels.ts
   (sortiesALaUne) ; les memes que sur l'accueil, filtrees aux labels electroniques. */
//ms comment : Latest releases shown at the top
const UNE = (SORTIES_UNE as { sorties: readonly { titre: string; artiste: string; image: string | null; url: string; label: string; slug: string }[] }).sorties.filter(
  (s) => SLUGS_ENTREES.has(s.slug)
);
//ms comment : Writes a day
const FORMAT_JOUR = new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric' });
//ms comment : Number of cards added at a time
const PAQUET_GALERIE = 60;

/* LA FICHE D'UN LABEL, SEULE. Le pre-rendu ecrit /labels/<slug>/fiche.json
   a cote de chaque page : plus de mille fiches pesent plusieurs mega-octets,
   et une page n'en montre qu'une. Le fichier entier ne se charge qu'en
   developpement, ou le pre-rendu n'a pas tourne. */
//ms comment : Every full card, read once when needed
let toutes: Promise<readonly FicheLabel[]> | null = null;
//ms comment : Reads every full card
const chargerToutes = (): Promise<readonly FicheLabel[]> => {
  /* En developpement, l'actualite est fondue ici, comme le fait le
     pre-rendu pour la construction. */
  toutes ??= Promise.all([import('../data/labels.json'), import('../data/labels-actu.json'), import('../data/labels-sorties-verifiees.json')]).then(([m, a, v]) => {
    const fiches = (m.default ?? m) as unknown as readonly FicheLabel[];
    const actu = (a.default ?? a) as unknown as Record<string, ActuDuLabel>;
    const verifiees = (v.default ?? v) as unknown as Record<string, SortiesVerifieesDuLabel>;
    return fiches
      .filter((f) => !f.horsElectronique)
      .map((f) => ({ ...f, ...avecSortiesVerifiees(actuSansReeditions(actu[f.slug]), verifiees[f.slug]) }));
  });
  return toutes;
};
//ms comment : Reads the card of one label
async function chargerFiche(slugVoulu: string): Promise<FicheLabel | null> {
  try {
    const r = await fetch(`/labels/${encodeURIComponent(slugVoulu)}/fiche.json`);
    if (r.ok && (r.headers.get('content-type') ?? '').includes('json')) return (await r.json()) as FicheLabel;
  } catch {
    /* hors ligne : rien de plus a tenter */
  }
  /* En developpement, le pre-rendu n'a pas tourne : le fichier entier. Le
     test sur DEV le retire de la construction, ou ses 4,5 Mo depassaient la
     limite du cache hors ligne (vu le 1er octobre 2026). */
  if (import.meta.env.DEV) return (await chargerToutes()).find((f) => f.slug === slugVoulu || f.anciens?.includes(slugVoulu)) ?? null;
  return null;
}

//ms comment : A track of the corpus released on the label
interface PisteDuLabel {
  //ms comment : The track
  readonly track: Track;
  //ms comment : Style (identifier or full entry)
  readonly genre: string;
  //ms comment : Family of the style
  readonly famille: string;
  //ms comment : Path of the page or file
  readonly chemin: string;
  //ms comment : Colour, as a hue angle
  readonly hue: number;
  /** Tous les styles qui revendiquent ce morceau, par identifiant. */
  //ms comment : Music styles
  readonly styles: string[];
}

//ms comment : A style of the corpus and its place
interface StyleDeLatlas {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Path of the page or file
  readonly chemin: string;
}

/** Un style de l'atlas par son identifiant, celui que porte ?style= . */
//ms comment : Finds a style by its identifier
function styleParId(id: string): StyleDeLatlas | null {
  for (let fi = 0; fi < FAMILIES.length; fi += 1) {
    const f = FAMILIES[fi];
    const g = STRUCTURES[fi]?.genres.find((x) => x.id === id);
    if (f && g) return { id, nom: g.label, chemin: cheminDansLangue(`/styles/${slug(f.label)}/${slug(g.label)}/`, langue) };
  }
  return null;
}

/** Les morceaux de l'atlas sortis sur ce label, un par enregistrement : une
    charniere revendiquee par deux genres n'apparait qu'une fois, sous le
    premier, mais se retrouve en ouvrant l'un ou l'autre. */
//ms comment : Tracks of the corpus released on the label
function pistesDuLabel(cles: readonly string[]): readonly PisteDuLabel[] {
  const voulues = new Set(cles);
  const vues = new Map<string, PisteDuLabel>();
  FAMILIES.forEach((f, fi) => {
    STRUCTURES[fi]?.genres.forEach((g) => {
      for (const tr of g.tracks) {
        const l = tr.release?.label;
        if (!l || !voulues.has(cleDeLabel(l))) continue;
        const deja = vues.get(tr.youtubeId);
        if (deja) {
          if (!deja.styles.includes(g.id)) deja.styles.push(g.id);
          continue;
        }
        vues.set(tr.youtubeId, { track: tr, genre: g.label, famille: f.label, chemin: cheminDansLangue(`/styles/${slug(f.label)}/${slug(g.label)}/`, langue), hue: f.hue, styles: [g.id] });
      }
    });
  });
  return [...vues.values()].sort((a, b) => (a.track.release?.year ?? a.track.year ?? 9999) - (b.track.release?.year ?? b.track.year ?? 9999));
}

//ms comment : Picture of a track
function Pochette({ p }: { p: PisteDuLabel }) {
  if (p.track.cover) return <img className="lb-pochette" src={p.track.cover} alt="" loading="lazy" />;
  return (
    <span className="lb-pochette">
      <ProceduralCover artist={p.track.artist} title={p.track.title} hue={p.hue} />
    </span>
  );
}

//ms comment : The page of one label
function Fiche({ fiche, style }: { fiche: FicheLabel; style: string | null }) {
  const { lecture, jouer, basculer } = useLecteurPartage();
  //ms comment : Its tracks in the corpus
  const pistes = useMemo(() => pistesDuLabel(fiche.cles), [fiche]);

  /* LE STYLE OUVERT. Mika, le 1er octobre 2026 : « quand on clique sur les
     labels d'un style, on tombe sur la page du label avec le style ouvert ».
     Arrive de la fiche de l'IDM, Warp montre ses morceaux d'IDM, et un
     bouton rend les autres. Les pastilles de styles font la meme chose sur
     place. L'adresse suit (?style=), pour qu'on puisse la partager. */
  //ms comment : Style opened
  const [ouvert, setOuvert] = useState<string | null>(style);
  //ms comment : Follows the style of the address
  useEffect(() => setOuvert(style), [style, fiche.slug]);
  //ms comment : Opens a style and writes it in the address
  const ouvrir = (id: string | null): void => {
    setOuvert(id);
    window.history.replaceState(null, '', `#/labels/${fiche.slug}${id ? `?style=${id}` : ''}`);
  };

  /* SES STYLES : les genres de ses morceaux dans l'atlas, du plus present au
     moins present. Le style ouvert y est toujours. */
  //ms comment : Its styles, the most frequent first
  const styles = useMemo(() => {
    const n = new Map<string, { style: StyleDeLatlas; n: number }>();
    for (const p of pistes) {
      for (const id of p.styles) {
        const x = n.get(id) ?? (() => {
          const s = styleParId(id);
          return s ? { style: s, n: 0 } : null;
        })();
        if (!x) continue;
        x.n += 1;
        n.set(id, x);
      }
    }
    const tous = [...n.values()].sort((a, b) => b.n - a.n);
    const premiers = tous.slice(0, 8);
    const lui = ouvert ? tous.find((x) => x.style.id === ouvert) : undefined;
    return lui && !premiers.includes(lui) ? [...premiers, lui] : premiers;
  }, [pistes, ouvert]);

  const styleOuvert = ouvert ? styleParId(ouvert) : null;
  //ms comment : Its tracks in the open style
  const dansLeStyle = useMemo(() => (ouvert ? pistes.filter((p) => p.styles.includes(ouvert)) : []), [pistes, ouvert]);
  const visibles = styleOuvert && dansLeStyle.length > 0 ? dansLeStyle : pistes;
  //ms comment : Tracks shown, for the player
  const morceaux = useMemo(() => visibles.map((p) => p.track), [visibles]);
  const listeId = `label:${fiche.slug}:${styleOuvert && dansLeStyle.length > 0 ? styleOuvert.id : ''}`;

  //ms comment : Sets the title of the tab
  useEffect(() => {
    poserTitrePage(`${fiche.nom} · SONAA`);
  }, [fiche.nom]);

  //ms comment : True when the label accepts demos here
  const [ecoute, setEcoute] = useState(false);
  //ms comment : Asks whether it accepts demos
  useEffect(() => {
    let vivant = true;
    void slugsOuverts().then((s) => vivant && setEcoute(s.has(fiche.slug)));
    return () => {
      vivant = false;
    };
  }, [fiche.slug]);

  const resume = langue === 'en' ? (fiche.resume.en ?? fiche.resume.fr) : (fiche.resume.fr ?? fiche.resume.en);
  const langueDuResume = langue === 'en' ? (fiche.resume.en ? 'en' : 'fr') : fiche.resume.fr ? 'fr' : 'en';
  const wiki = langueDuResume === 'fr' ? (fiche.wiki.fr ?? fiche.wiki.en) : (fiche.wiki.en ?? fiche.wiki.fr);
  const lieu = lieuMaisonMere(fiche.ville, fiche.pays, fiche.quebec, langue);
  const faits = [lieu ? t.labelMaisonMere(lieu) : null, fiche.annee ? t.labelFonde(fiche.annee) : null, fiche.fondateurs.length > 0 ? t.labelPar(fiche.fondateurs) : null].filter(
    (x): x is string => Boolean(x)
  );

  return (
    <article className="lb">
      <header className="lb-tete lb-tete-fiche tete-affiche" data-fond="sapin" data-titre="long">
        {/* LE FOND DE LA TETE : ses pochettes les plus connues, floutees.
            Le label se reconnait a ses disques avant de se lire. */}
        {!fiche.sorties.some((s) => s.image) ? (
          <AfficheDePage de="labels" />
        ) : (
          <div className="lb-fond tete-pochettes" aria-hidden="true">
            {fiche.sorties
              .filter((s) => s.image)
              .slice(0, 4)
              .map((s) => (
                <img key={s.url} src={s.image ?? ''} alt="" loading="lazy" />
              ))}
          </div>
        )}
        <LogoLabel nom={fiche.nom} url={fiche.logo?.url} taille="grand" />
        <div className="lb-tete-texte">
        <p className="lb-surtitre">
          <a href="#/labels">{t.lesLabels}</a>
        </p>
        {/* `--mot` : le plus long mot tient toujours dans sa colonne */}
        <h1 className="lb-nom" style={{ '--mot': Math.max(...fiche.nom.split(/\s+/).map((m) => m.length)) } as React.CSSProperties}>
          {fiche.nom}
        </h1>
        {faits.length > 0 && <p className="lb-faits">{faits.join(' · ')}</p>}
        <p className="lb-liens">
          {fiche.site && (
            <a href={fiche.site} target="_blank" rel="noreferrer noopener">
              {t.labelSite}
            </a>
          )}
          {fiche.discogs && (
            <a href={fiche.discogs} target="_blank" rel="noreferrer noopener">
              {t.labelVoirDiscogs}
            </a>
          )}
          {fiche.latitude != null && fiche.longitude != null && (
            <a href={`#/labels?carte=${fiche.slug}`}>{t.labelVoirSurCarte}</a>
          )}
        </p>
        {ecoute && (
          <p className="lb-demos">
            {t.demos.ficheEcoute} <a href={`#/labels/demos?label=${fiche.slug}`}>{t.demos.ficheEnvoyer}</a>
          </p>
        )}
        {fiche.logo?.source === 'commons' && fiche.logo.credit && fiche.logo.page && (
          <a className="lb-credit-logo" href={fiche.logo.page} target="_blank" rel="noreferrer noopener">
            {t.labelLogoCredit(fiche.logo.credit)}
          </a>
        )}
        </div>
      </header>

      <div className="lb-colonnes">
        <div className="lb-principal">
          {(resume || fiche.profil) && (
            <section className="lb-bloc">
              <p className="lb-resume" lang={resume ? langueDuResume : 'en'}>
                {resume ?? fiche.profil}
              </p>
              {resume && wiki ? (
                <a className="lb-source" href={wiki} target="_blank" rel="noreferrer noopener">
                  {t.labelLireWikipedia}
                </a>
              ) : !resume && fiche.profil ? (
                <p className="lb-source">{t.labelSourceDiscogs}</p>
              ) : null}
            </section>
          )}

          {/* ═══ L'ACTUALITE DU LABEL ═══ Mika, le 8 octobre 2026 : « les
              cinq dernieres tracks de chaque label, et les quelques news ».
              Ses dernieres sorties chez Discogs, puis les articles des
              magazines qui le nomment. Voir scripts/lib/actu-labels.ts. */}
          {(fiche.recentes?.length ?? 0) > 0 && (
            <section className="lb-bloc">
              <h2 className="lb-titre">{t.labelDernieresSorties}</h2>
              <ul className="lb-recentes">
                {(fiche.recentes ?? []).map((s) => (
                  <li key={s.url} className="lb-recente">
                    <a href={s.url} target="_blank" rel="noreferrer noopener">
                      {s.image ? <img src={s.image} alt="" loading="lazy" /> : <span className="lb-sortie-vide" aria-hidden="true" />}
                      <span className="lb-recente-titre">{s.titre}</span>
                      <span className="lb-recente-artiste">{s.artiste}</span>
                      <span className="lb-recente-annee">{[s.annee, s.format].filter(Boolean).join(' · ')}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="lb-note">{t.labelDernieresSortiesAide}</p>
            </section>
          )}

          {(fiche.news?.length ?? 0) > 0 && (
            <section className="lb-bloc">
              <h2 className="lb-titre">{t.labelDansLesNews}</h2>
              <ul className="lb-news">
                {(fiche.news ?? []).map((n) => (
                  <li key={n.lien}>
                    <a href={n.lien} target="_blank" rel="noreferrer noopener">
                      {n.image && <img src={n.image} alt="" loading="lazy" />}
                      <span className="lb-news-texte">
                        <span className="lb-news-titre">{n.titre}</span>
                        <span className="lb-news-source">
                          {[SOURCES.find((x) => x.id === n.source)?.nom ?? n.source, n.date ? FORMAT_JOUR.format(new Date(n.date)) : null].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {styles.length > 0 && (
            <section className="lb-bloc">
              <h2 className="lb-titre">{t.labelStyles}</h2>
              <ul className="lb-styles">
                {styles.map((s) => (
                  <li key={s.style.id}>
                    <button type="button" aria-pressed={ouvert === s.style.id} onClick={() => ouvrir(ouvert === s.style.id ? null : s.style.id)}>
                      {s.style.nom}
                      <span className="lb-styles-n">{s.n}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="lb-bloc">
            {styleOuvert && dansLeStyle.length > 0 ? (
              <>
                <h2 className="lb-titre">{t.labelDansLeStyle(styleOuvert.nom, dansLeStyle.length)}</h2>
                <p className="lb-style-actions">
                  <button type="button" onClick={() => ouvrir(null)}>
                    {t.labelTousSesMorceaux(pistes.length)}
                  </button>
                  <a href={styleOuvert.chemin}>{t.labelVoirLeStyle(styleOuvert.nom)}</a>
                </p>
              </>
            ) : (
              <>
                <h2 className="lb-titre">{t.labelDansLAtlas(pistes.length)}</h2>
                {styleOuvert && pistes.length > 0 && <p className="lb-note">{t.labelRienDansCeStyle(styleOuvert.nom)}</p>}
              </>
            )}
            {pistes.length === 0 ? (
              <p className="lb-note">{t.labelAucunMorceau}</p>
            ) : (
              <ol className="lb-pistes">
                {visibles.map((p, i) => {
                  const active = lecture.listeId === listeId && lecture.index === i;
                  return (
                    <li key={p.track.youtubeId} className="lb-piste" data-active={active}>
                      <button
                        type="button"
                        className="lb-jouer"
                        aria-label={`${t.ecouter} : ${p.track.title}`}
                        onClick={() => {
                          if (!peutEcouter()) return;
                          if (active) basculer();
                          else jouer(morceaux, i, listeId);
                        }}
                      >
                        <Pochette p={p} />
                        <span className="lb-jouer-icone" aria-hidden="true">
                          <FaIcon icon={active && lecture.etat === 'joue' ? faPause : faPlay} />
                        </span>
                      </button>
                      <span className="lb-piste-texte">
                        <span className="lb-piste-titre">{p.track.title}</span>
                        <span className="lb-piste-artiste">
                          {p.track.artist}
                          {(p.track.release?.year ?? p.track.year) ? ` · ${p.track.release?.year ?? p.track.year}` : ''}
                        </span>
                      </span>
                      {/* Le style ouvert se lit sur chaque ligne, meme quand le
                          morceau est range d'abord sous un autre. */}
                      <a className="lb-piste-style" href={styleOuvert && p.styles.includes(styleOuvert.id) ? styleOuvert.chemin : p.chemin}>
                        {styleOuvert && p.styles.includes(styleOuvert.id) ? styleOuvert.nom : p.genre}
                      </a>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        {fiche.sorties.length > 0 && (
          <aside className="lb-bloc lb-sorties-bloc">
            <h2 className="lb-titre">{t.labelSortiesConnues}</h2>
            <ul className="lb-sorties">
              {fiche.sorties.map((s) => (
                <li key={s.url} className="lb-sortie">
                  <a href={s.url} target="_blank" rel="noreferrer noopener">
                    {s.image ? (
                      <img src={s.image} alt="" loading="lazy" />
                    ) : (
                      <span className="lb-sortie-vide" aria-hidden="true" />
                    )}
                    <span className="lb-sortie-titre">{s.titre}</span>
                    <span className="lb-sortie-artiste">
                      {s.artiste}
                      {s.annee ? ` · ${s.annee}` : ''}
                    </span>
                    <span className="lb-sortie-compte">{t.labelCollectionneurs(s.possedee)}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="lb-note">{t.labelSortiesAide}</p>
          </aside>
        )}
      </div>
      <BandeStudio sorte="label" sujet={fiche.nom} labelSlug={ecoute ? fiche.slug : undefined} />
      <Encart emplacement="accueil" contexte={{ page: 'label' }} />
    </article>
  );
}

/* ═══ LA GALERIE DE TOUS LES LABELS ═══

   Mika, le 1er octobre 2026 : « une belle page design, avec des logos de
   labels ». Les plus connus d'abord (le nombre de collectionneurs de leur
   disque le plus possede), en cartes a logo ; un champ pour chercher, un
   tri A a Z, un filtre par pays. En tete, les huit incontournables en
   grand. */
//ms comment : Every label, with a search
function Galerie() {
  //ms comment : Country asked by the address
  const lirePaysInitial = (): string => decodeURIComponent(/[?&]pays=([^&#]+)/.exec(window.location.hash)?.[1] ?? '');
  //ms comment : Label asked on the map by the address
  const lireCarteInitiale = (): string | null => /[?&]carte=([^&#]+)/.exec(window.location.hash)?.[1] ?? null;
  //ms comment : Words typed in the search
  const [terme, setTerme] = useState('');
  //ms comment : Best known first, or by letter
  const [tri, setTri] = useState<'connus' | 'alpha'>('connus');
  //ms comment : Country chosen
  const [pays, setPays] = useState(lirePaysInitial);
  //ms comment : Label to show on the map
  const [slugCible, setSlugCible] = useState<string | null>(lireCarteInitiale);
  //ms comment : Sets the title and follows the address
  useEffect(() => {
    poserTitrePage(`${t.lesLabels} · SONAA`);
    //ms comment : Follows the address
    const suivre = (): void => {
      setSlugCible(lireCarteInitiale());
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  //ms comment : Labels from Quebec
  const quebecLabels = useMemo(() => ENTREES.filter((e) => e.q === 1).sort(ordreDeNotoriete), []);

  //ms comment : Countries, with their number of labels
  const lesPays = useMemo(() => {
    const n = new Map<string, number>();
    for (const e of ENTREES) if (e.p) n.set(e.p, (n.get(e.p) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([p]) => p);
  }, []);

  //ms comment : Labels left after the search
  const liste = useMemo(() => {
    const q = cleDeLabel(terme);
    return ENTREES.filter((e) => {
      if (q && !e.k.some((k) => k.includes(q))) return false;
      if (!pays) return true;
      return pays === 'QC' ? e.q === 1 : e.p === pays;
    }).sort((a, b) => (tri === 'alpha' ? a.n.localeCompare(b.n) : ordreDeNotoriete(a, b)));
  }, [terme, tri, pays]);

  const uneVue = !terme && !pays && tri === 'connus';
  /* LES INCONTOURNABLES ONT DES MORCEAUX DANS L'ATLAS. Avec les petits
     labels, Sonet, Chrysalis ou Circa passaient en tete : Discogs compte a
     chaque label qui a presse Violator ou Mezzanine dans un pays tous les
     collectionneurs du disque. Trois morceaux au moins, comme le seuil des
     premieres pages, ecartent les licences d'un seul tube. */
  const aLaUne = uneVue ? liste.filter((e) => !estMajor(e) && e.c >= 3).slice(0, 8) : [];
  const reste = uneVue ? liste.filter((e) => !aLaUne.includes(e) && e.q !== 1) : liste;

  /* LA GRILLE SE DEROULE PAR PAQUETS. Mille trois cent soixante-dix cartes
     d'un coup faisaient une page de 174 000 px, lourde a construire sur un
     telephone pour un ecran qui en montre six. Soixante d'abord, puis
     soixante de plus chaque fois que le bas approche. */
  //ms comment : Number of cards shown
  const [combien, setCombien] = useState(PAQUET_GALERIE);
  //ms comment : Starts again from the top after a search
  useEffect(() => setCombien(PAQUET_GALERIE), [terme, tri, pays]);
  //ms comment : Bottom of the list
  const bas = useRef<HTMLDivElement | null>(null);
  //ms comment : Adds cards when the bottom comes into sight
  useEffect(() => {
    const el = bas.current;
    if (!el || combien >= reste.length) return;
    const o = new IntersectionObserver((entrees) => {
      if (entrees.some((x) => x.isIntersecting)) setCombien((c) => c + PAQUET_GALERIE);
    }, { rootMargin: '1200px 0px' });
    o.observe(el);
    return () => o.disconnect();
  }, [combien, reste.length]);

  //ms comment : The card of a label, with retro ribbon band index on featured cards
  const carte = (e: EntreeLabel, grande: boolean, rang = 0) => {
    const lieu = lieuMaisonMere(e.v, e.p, e.q === 1, langue);
    return (
      <li key={e.s} className={grande ? 'lbg-carte lbg-carte-une' : 'lbg-carte'} data-bande={grande ? String((rang % 7) + 1) : undefined}>
        <a href={`#/labels/${e.s}`}>
          <LogoLabel nom={e.n} url={e.l} />
          <span className="lbg-carte-pied">
            <span className="lbg-nom">{e.n}</span>
            <span className="lbg-faits">{[lieu, e.a].filter(Boolean).join(' · ')}</span>
            {e.c > 0 && <span className="lbg-compte">{t.labelResultat(e.c)}</span>}
          </span>
        </a>
      </li>
    );
  };

  return (
    <section className="lb lbg">
      <header className="lb-tete lbg-tete tete-affiche" data-fond="sapin">
          <AfficheDePage de="labels" />
        <h1 className="lb-nom">{t.lesLabels}</h1>
        <p className="lb-faits">{t.labelsChapeau(ENTREES.length)}</p>
        <p className="lb-demos">
          <a href="#/labels/demos">{t.demos.porteDeposer}</a>
          <a href="#/labels/radar">{t.demos.porteRadar}</a>
        </p>
      </header>
        <div className="lbg-outils">
          <div className="lbg-chercher-boite">
            <FaIcon icon={faMagnifyingGlass} className="lbg-chercher-icone" aria-hidden="true" />
            <input
              type="search"
              className="lbg-chercher"
              placeholder={t.labelsChercher}
              aria-label={t.labelsChercher}
              value={terme}
              onChange={(e) => setTerme(e.target.value)}
            />
            {terme && (
              <button type="button" className="lbg-chercher-effacer" aria-label={t.labelsEffacerRecherche} onClick={() => setTerme('')}>
                <FaIcon icon={faXmark} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="lbg-tri" role="group">
            <button type="button" aria-pressed={tri === 'connus'} onClick={() => setTri('connus')}>
              {t.labelsTriConnus}
            </button>
            <button type="button" aria-pressed={tri === 'alpha'} onClick={() => setTri('alpha')}>
              {t.labelsTriAlpha}
            </button>
          </div>
          {quebecLabels.length > 0 && (
            <button
              type="button"
              className="lbg-qc"
              aria-pressed={pays === 'QC'}
              onClick={() => setPays(pays === 'QC' ? '' : 'QC')}
            >
              {t.labelsFiltreQuebec(quebecLabels.length)}
            </button>
          )}
          <select className="lbg-pays" value={pays} onChange={(e) => setPays(e.target.value)} aria-label={t.labelsTousPays}>
            <option value="">{t.labelsTousPays}</option>
            {quebecLabels.length > 0 && <option value="QC">{t.labelsFiltreQuebec(quebecLabels.length)}</option>}
            {lesPays.map((p) => (
              <option key={p} value={p}>
                {nomDuPays(p, langue)}
              </option>
            ))}
          </select>
        </div>

      {(terme || pays) && (
        <div className="lbg-filtre-etat" aria-live="polite">
          <span>{t.labelsFiltreResultats(liste.length)}</span>
          <button
            type="button"
            className="lbg-filtre-reset"
            onClick={() => {
              setTerme('');
              setPays('');
            }}
          >
            {t.labelsReinitialiser}
          </button>
        </div>
      )}

      <CarteLabels toutes={ENTREES} entrees={liste} filtreActif={Boolean(terme || pays)} slugCible={slugCible} />

      <BandeStudio sorte="label" />

      {uneVue && UNE.length > 0 && (
        <div className="lbg-section">
          <h2 className="lb-titre">{t.accueilLabelsTitre}</h2>
          <ul className="lb-recentes lbg-recentes">
            {UNE.map((s) => (
              <li key={s.url} className="lb-recente">
                <a href={`#/labels/${s.slug}`}>
                  {s.image ? <img src={s.image} alt="" loading="lazy" /> : <span className="lb-sortie-vide" aria-hidden="true" />}
                  <span className="lb-recente-pied">
                    <span className="lb-recente-titre">{s.titre}</span>
                    <span className="lb-recente-artiste">{s.artiste}</span>
                    <span className="lb-recente-label">{s.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {aLaUne.length > 0 && (
        <div className="lbg-section">
          <h2 className="lb-titre">{t.labelsALaUne}</h2>
          <ul className="lbg-grille lbg-grille-une">{aLaUne.map((e, i) => carte(e, true, i))}</ul>
        </div>
      )}
      {uneVue && quebecLabels.length > 0 && (
        <div className="lbg-section">
          <h2 className="lb-titre">{t.labelsSceneQuebec(quebecLabels.length)}</h2>
          <ul className="lbg-grille">{quebecLabels.map((e) => carte(e, false))}</ul>
        </div>
      )}
      <div className="lbg-section">
        {uneVue && <h2 className="lb-titre">{t.labelsTous(ENTREES.length)}</h2>}
        {reste.length === 0 && aLaUne.length === 0 ? (
          <p className="lb-note">{t.labelsAucun}</p>
        ) : (
          <>
            <ul className="lbg-grille">{reste.slice(0, combien).map((e) => carte(e, false))}</ul>
            {combien < reste.length && <div ref={bas} aria-hidden="true" />}
          </>
        )}
      </div>
      <Encart emplacement="accueil" contexte={{ page: 'label' }} />
    </section>
  );
}

//ms comment : The labels: one of them, or all
export function LabelPage() {
  //ms comment : Label asked by the address
  const lireSlug = (): string | null => /^#\/labels\/([^/?#]+)/.exec(window.location.hash)?.[1] ?? null;
  //ms comment : Style asked by the address
  const lireStyle = (): string | null => /[?&]style=([^&#]+)/.exec(window.location.hash)?.[1] ?? null;
  //ms comment : Label shown
  const [slugCourant, setSlugCourant] = useState<string | null>(lireSlug);
  //ms comment : Style shown
  const [styleCourant, setStyleCourant] = useState<string | null>(lireStyle);
  //ms comment : Card of the label, null when there is none
  const [fiche, setFiche] = useState<FicheLabel | null | 'chargement'>('chargement');
  //ms comment : Tab of the demos, null when not shown
  const [vue, setVue] = useState<VueDemos | null>(() => vueDemos(window.location.hash));

  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
    const suivre = (): void => {
      setSlugCourant(lireSlug());
      setStyleCourant(lireStyle());
      setVue(vueDemos(window.location.hash));
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  //ms comment : Reads the card of the label
  useEffect(() => {
    let vivant = true;
    if (!slugCourant || vueDemos(window.location.hash)) {
      setFiche(null);
      return;
    }
    setFiche('chargement');
    void chargerFiche(slugCourant).then((f) => {
      if (vivant) setFiche(f);
    });
    window.scrollTo(0, 0);
    return () => {
      vivant = false;
    };
  }, [slugCourant]);

  return (
    <>
      <EnTeteSite />
      <main className="credits lb-page">
        {vue ? (
          <Suspense fallback={<p className="lb-note">{t.chargement}</p>}>
            <DemosPage vue={vue} />
          </Suspense>
        ) : !slugCourant ? (
          <Galerie />
        ) : fiche === 'chargement' ? (
          <p className="lb-note">{t.chargement}</p>
        ) : fiche ? (
          <Fiche fiche={fiche} style={styleCourant} />
        ) : (
          <section className="lb">
            <p className="lb-note">{t.labelIntrouvable}</p>
            <a href="#/labels">{t.labelTousLesLabels}</a>
          </section>
        )}
        <PiedDePage />
      </main>
    </>
  );
}
