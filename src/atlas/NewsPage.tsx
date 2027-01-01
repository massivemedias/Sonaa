/* NEWS : CE QUI SE DIT EN CE MOMENT DANS LA MUSIQUE ELECTRONIQUE.
 *
 * ═══ POURQUOI CET ONGLET ═══
 *
 * Mika, le 7 septembre 2026 : « un onglet pour tout ce qui concerne les news
 * ... surtout pour la composition musicale, le monde du djing ... je veux
 * que les gens passent du temps sur le site ». Quelqu'un qui vient lire le
 * calendrier ou ecouter un set trouve ici, sans changer de site, ce que
 * vingt magazines publient aujourd'hui : les machines qui sortent, les
 * techniques, les DJs, la scene.
 *
 * ═══ D'OU VIENNENT LES ARTICLES ═══
 *
 * D'un fichier, public/news.json, refait deux fois par jour par une tache
 * planifiee (scripts/moissonner-news.ts). Chaque article renvoie a son
 * site : SONAA ne reprend que le titre, la date, une image et un resume, et
 * dit d'ou ca vient. Les sources qui n'offrent plus de flux gardent leur
 * case, en bas : une porte vers le site, sans articles.
 *
 * ═══ UNE UNE DE JOURNAL, PAS UNE GRILLE ═══
 *
 * Mika, le 14 septembre 2026 : « quelque chose de plus precis et plus
 * interessant visuellement, affiche comme un magazine, des images, des
 * textes, des fois des textes plus gros », en montrant la une du Monde. La
 * premiere version posait 160 cartes identiques : tout au meme rang, donc
 * rien a lire en premier. Une une fait le contraire : elle HIERARCHISE.
 *
 * Le rythme, du haut vers le bas :
 *   1. LA UNE, un seul article, grande image, gros titre, resume.
 *   2. EN BREF, a sa droite : quatre titres nus, sans image. C'est le texte
 *      qui fait la colonne, pas l'image.
 *   3. LES RUBRIQUES, Production, DJing, Scene, chacune ouverte par un
 *      article en grand (image a gauche, titre a droite), puis trois cartes,
 *      puis des breves en deux colonnes.
 * Le meme article n'apparait qu'une fois : chaque bloc PREND dans la pile,
 * il ne la relit pas. La pile est triee par date, la plus recente en tete :
 * ce qui est en haut est ce qui vient de sortir, comme sur un journal.
 *
 * Sur telephone, tout passe en une colonne, dans le meme ordre : la une
 * reste la une.
 */

import { Suspense, createContext, lazy, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { Apparition } from '../design/mouvement.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { ColonneLecture, type ArticleVoisin } from './ColonneLecture.tsx';
import { lireVueMarques, MarquesNews, VuesNews } from './MarquesNews.tsx';

//ms comment : Article reader loaded lazily so brand/machine pages stay light on mobile
const LectureArticle = lazy(() =>
  import('./LectureArticle.tsx').then((module) => ({ default: module.LectureArticle }))
);
import { SOURCES, type Categorie } from '../data/news-sources.ts';
import { parametreDuLien, useParametreDuLien } from '../lib/parametre.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { langue, t } from '../langue/langue.ts';
import './credits.css';
import './news.css';

//ms comment : One article
interface Article {
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Date
  readonly date: string | null;
  //ms comment : Picture
  readonly image: string | null;
  //ms comment : Short summary
  readonly resume: string;
  /** Le flux porte l'article entier. Absent dans un fichier d'avant le
      2 octobre 2026, ou l'article est alors tenu pour lisible. */
  //ms comment : True when the whole text is there
  readonly integral?: boolean;
}

/* ═══ LE TITRE DANS LA LANGUE DU MAGAZINE ═══ Il etait traduit en francais
   par Claude du 17 septembre au 3 octobre 2026 ; Mika a coupe la traduction
   avec le resume SONAA (voir ADR-095). Chaque article se lit tel que son
   magazine l'a ecrit. */
//ms comment : Title of an article, in the language of the magazine
const titreDe = (a: Article): string => a.titre;
//ms comment : Summary of an article
const resumeDe = (a: Article): string => a.resume;

//ms comment : What the script writes at the end
interface Livre {
  //ms comment : The fact, or when it was made
  readonly fait: string;
  //ms comment : Articles
  readonly articles: readonly Article[];
  //ms comment : Sources that failed
  readonly pannes: readonly { id: string; raison: string }[];
}

//ms comment : Section shown, or all
type Filtre = 'tout' | Categorie;

//ms comment : Magazines by identifier
const PAR_SOURCE = new Map(SOURCES.map((s) => [s.id, s]));

/* ═══ CE QUE LA COLONNE DE DROITE MONTRE SOUS « A LIRE AUSSI » ═══

   Quatre articles, choisis dans le fichier deja charge : aucune requete de
   plus. Ceux qui ONT UNE IMAGE passent devant, parce qu'une vignette sans
   image dans une colonne etroite n'est qu'une ligne de texte de plus, et
   qu'on en a deja une pleine page a cote.

   L'article qu'on lit est exclu, evidemment ; sa source ne l'est pas. Lire
   deux papiers du meme magazine a la suite est frequent et legitime. */
/* HUIT CANDIDATS POUR QUATRE PLACES : la colonne retire un voisin dont
   l'image casse, et le suivant prend sa place. Voir ColonneLecture.tsx. */
//ms comment : Number of articles given to the column beside
const VOISINS_CANDIDATS = 8;

//ms comment : Articles shown beside the one that is read
function voisins(articles: readonly Article[], lu: string): ArticleVoisin[] {
  const autres = articles.filter((a) => a.lien !== lu);
  const rangs = [...autres.filter((a) => a.image), ...autres.filter((a) => !a.image)];
  return rangs.slice(0, VOISINS_CANDIDATS).map((a) => ({
    lien: a.lien,
    titre: titreDe(a),
    source: PAR_SOURCE.get(a.source)?.nom ?? a.source,
    image: a.image,
  }));
}
//ms comment : The sections
const RUBRIQUES: readonly Categorie[] = ['production', 'djing', 'scene'];

/** « il y a 3 h », « hier », « il y a 4 jours » : le temps qu'on lit sur
    une une, pas une date qu'on calcule. */
//ms comment : Says how long ago an article came out
function ilYa(iso: string | null, maintenant: number): string {
  if (!iso) return '';
  const d = new Date(iso).getTime();
  if (Number.isNaN(d)) return '';
  const min = Math.max(0, Math.round((maintenant - d) / 60000));
  if (min < 60) return t.ilYaMinutes(min);
  const h = Math.round(min / 60);
  if (h < 24) return t.ilYaHeures(h);
  const j = Math.round(h / 24);
  if (j === 1) return t.hier;
  if (j < 14) return t.ilYaJours(j);
  return new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short' }).format(new Date(iso));
}

//ms comment : Name of each section
const NOM_DE_CATEGORIE: Record<Filtre, () => string> = {
  tout: () => t.newsTout,
  production: () => t.newsProduction,
  djing: () => t.newsDjing,
  scene: () => t.newsScene,
};

/** La date de l'edition, en toutes lettres : ce qu'un journal met sous
    son titre. */
//ms comment : Date written under the title
function dateDeLEdition(): string {
  return new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

/* ═══ LA REPARTITION ═══ Une pile triee, des blocs qui y prennent. */

//ms comment : One section on the page
interface Rubrique {
  //ms comment : Which section
  readonly cat: Categorie;
  //ms comment : Its large article
  readonly grand: Article;
  //ms comment : Articles shown as cards
  readonly cartes: readonly Article[];
  //ms comment : Articles shown as short lines
  readonly breves: readonly Article[];
}

//ms comment : The page, laid out like a newspaper
interface Edition {
  //ms comment : Main article
  readonly une: Article | null;
  //ms comment : Short news
  readonly enBref: readonly Article[];
  //ms comment : The sections
  readonly rubriques: readonly Rubrique[];
  /** Quand un seul rayon est demande : ce qui reste apres la une, en cartes
      puis en breves, sans rubrique. */
  //ms comment : Articles shown as cards
  readonly cartes: readonly Article[];
  //ms comment : Articles shown as short lines
  readonly breves: readonly Article[];
}

//ms comment : Takes some articles from the pile
function prendre(pile: Article[], combien: number, ok: (a: Article) => boolean = () => true): Article[] {
  const pris: Article[] = [];
  for (let i = 0; i < pile.length && pris.length < combien; ) {
    const a = pile[i];
    if (a && ok(a)) {
      pris.push(a);
      pile.splice(i, 1);
    } else i += 1;
  }
  return pris;
}

//ms comment : Shares the articles over the page
function repartir(articles: readonly Article[], filtre: Filtre, parSource: boolean): Edition {
  const pile = [...articles];
  /* LA UNE VEUT UN RESUME : un titre seul, en grand, laisse la moitie de
     la place vide. Le premier article recent qui en a un la prend. */
  const une = prendre(pile, 1, (a) => a.resume.length >= 90)[0] ?? prendre(pile, 1)[0] ?? null;
  const enBref = prendre(pile, 4);
  if (filtre !== 'tout' || parSource) {
    return { une, enBref, rubriques: [], cartes: prendre(pile, 6), breves: pile };
  }
  const rubriques: Rubrique[] = [];
  for (const cat of RUBRIQUES) {
    //ms comment : Whether an article belongs to a section
    const de = (a: Article): boolean => PAR_SOURCE.get(a.source)?.categorie === cat;
    const grand = prendre(pile, 1, de)[0];
    if (!grand) continue;
    rubriques.push({ cat, grand, cartes: prendre(pile, 3, de), breves: prendre(pile, 6, de) });
  }
  return { une, enBref, rubriques, cartes: [], breves: [] };
}

/* ═══ LES CARTES DU MAGAZINE, HORS DE LA PAGE ═══
 *
 * Elles vivaient dans NewsPage, redefinies a chaque rendu. Le fil sans fin
 * (plus bas) les emploie aussi, sous un article ouvert, et un composant qui
 * garde un etat ne peut pas etre redefini a chaque rendu de son parent : il
 * repartirait de zero. Elles sortent donc ici ; ce qu'elles partageaient
 * avec la page, l'heure de reference et le geste qui retire une tuile dont
 * l'image casse, passe par un contexte. */
//ms comment : What the cards need from the page
interface ContexteNews {
  //ms comment : Current time
  readonly maintenant: number;
  //ms comment : Removes an article whose picture does not load
  readonly casser: (a: Article) => void;
}
//ms comment : Carries it down to the cards
const NewsContexte = createContext<ContexteNews>({ maintenant: 0, casser: () => {} });

/* LES QUATRE FACONS DE POSER UN ARTICLE. Une seule donnee, quatre tailles.
   La source et l'age sont le « surtitre », en petites capitales, comme la
   rubrique au-dessus d'un titre de journal. */
//ms comment : Magazine and age, above a title
function Surtitre({ a }: { a: Article }) {
  const { maintenant } = useContext(NewsContexte);
  return (
    <span className="news-sur">
      <span className="news-source">{PAR_SOURCE.get(a.source)?.nom}</span>
      {a.date && <span className="news-quand">{ilYa(a.date, maintenant)}</span>}
    </span>
  );
}

/* UNE IMAGE QUI CASSE RETIRE SA TUILE : la page n'affiche jamais un cadre
   vide. La moisson ecarte deja les images qui ne se chargent pas ; ceci
   couvre celles qui tombent entre deux moissons. */
//ms comment : Picture of an article
function Image({ a }: { a: Article }) {
  const { casser } = useContext(NewsContexte);
  return (
    <img className="news-image" src={a.image ?? ''} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => casser(a)} />
  );
}

/* LE TITRE OUVRE L'ARTICLE ICI, pas chez le magazine : #/news/lire?u=…
   (voir LectureArticle.tsx). Le bouton du milieu et le clic droit font
   toujours ce qu'ils font, c'est l'ancre qui change. */
//ms comment : Link to an article, read on our site
function Lien({ a, className, children }: { a: Article; className: string; children: ReactNode }) {
  return (
    <a href={`#/news/lire?u=${encodeURIComponent(a.lien)}`} className={className}>
      {children}
    </a>
  );
}

//ms comment : A large article
function Grand({ a, une: estLaUne }: { a: Article; une?: boolean }) {
  return (
    <article className={estLaUne ? 'news-une' : 'news-grand'}>
      <Lien a={a} className="news-lien">
        <Image a={a} />
        <span className="news-corps">
          <Surtitre a={a} />
          <span className="news-titre">{titreDe(a)}</span>
          {resumeDe(a) && <span className="news-resume">{resumeDe(a)}</span>}
        </span>
      </Lien>
    </article>
  );
}

//ms comment : A card
function Carte({ a }: { a: Article }) {
  return (
    <Apparition as="article" className="news-carte">
      <Lien a={a} className="news-lien">
        <Image a={a} />
        <span className="news-corps">
          <Surtitre a={a} />
          <span className="news-titre">{titreDe(a)}</span>
        </span>
      </Lien>
    </Apparition>
  );
}

//ms comment : A short news
function Breve({ a }: { a: Article }) {
  return (
    <li className="news-breve">
      <Lien a={a} className="news-lien">
        <Surtitre a={a} />
        <span className="news-titre">{titreDe(a)}</span>
      </Lien>
    </li>
  );
}

/* ═══ LE FIL SANS FIN ═══
 *
 * Mika, le 30 septembre 2026 : « je veux toujours avoir la possibilite de
 * scroller pour tomber sur d'autres articles, meme quand j'en ouvre un ; je
 * dois voir en style magazine quand je finis de lire un article ; ca doit
 * etre infini ». La page des news s'arretait apres ses rubriques, et un
 * article ouvert s'arretait a son dernier paragraphe.
 *
 * Le fil pose les articles par pages de sept, dans la grammaire du
 * magazine : un grand, trois cartes, trois breves. Une sentinelle sous la
 * derniere page en ajoute une des qu'elle approche de l'ecran, deux ecrans
 * et demi a l'avance, pour que la suite soit deja la quand on y arrive. Il
 * s'arrete quand tous les articles du fichier sont passes, et le dit : un
 * fil qui inventerait des articles mentirait. */
//ms comment : Number of articles added at a time
const PAGE_DU_FIL = 7;

//ms comment : The rest of the articles, without end
function FilMagazine({ articles, titre, fin }: { articles: readonly Article[]; titre: string | null; fin: ReactNode }) {
  //ms comment : Number of articles shown
  const [combien, setCombien] = useState(PAGE_DU_FIL);
  //ms comment : Mark at the bottom of the list
  const sentinelle = useRef<HTMLDivElement | null>(null);
  const reste = combien < articles.length;

  /* AU DEFILEMENT, ET NON PAR UN OBSERVATEUR D'INTERSECTION. Mesure le 30
     septembre 2026 : un lancer rapide au doigt, ou la touche Fin, fait
     passer la sentinelle de « sous l'ecran » a « au-dessus » entre deux
     images, sans qu'elle soit jamais vue ; l'observateur ne se declenchait
     pas, et le fil restait a sa premiere page. Ici on regarde ou elle est :
     a moins de deux ecrans et demi, ou deja depassee, une page de plus. Le
     controle se refait apres chaque page ajoutee, jusqu'a ce que la suite
     soit de nouveau devant. */
  //ms comment : Adds articles when the bottom comes near
  useEffect(() => {
    if (!reste) return;
    //ms comment : Checks whether the bottom is near
    const verifier = (): void => {
      const el = sentinelle.current;
      if (el && el.getBoundingClientRect().top < window.innerHeight * 2.5) setCombien((c) => c + PAGE_DU_FIL);
    };
    let attente = 0;
    //ms comment : Checks once for each image of the screen
    const auDefilement = (): void => {
      if (attente) return;
      attente = requestAnimationFrame(() => {
        attente = 0;
        verifier();
      });
    };
    window.addEventListener('scroll', auDefilement, { passive: true });
    window.addEventListener('resize', auDefilement);
    verifier();
    return () => {
      window.removeEventListener('scroll', auDefilement);
      window.removeEventListener('resize', auDefilement);
      cancelAnimationFrame(attente);
    };
  }, [reste, combien]);

  if (articles.length === 0) return null;
  const pages: Article[][] = [];
  for (let i = 0; i < Math.min(combien, articles.length); i += PAGE_DU_FIL) pages.push(articles.slice(i, i + PAGE_DU_FIL));
  return (
    <section className="news-fil" aria-label={titre ?? undefined}>
      {titre && <h2 className="news-rubrique-titre">{titre}</h2>}
      {pages.map((page) => {
        const [grand, ...suite] = page;
        const cartes = suite.slice(0, 3);
        const breves = suite.slice(3);
        return (
          <div key={page[0]?.lien} className="news-rubrique">
            {grand && <Grand a={grand} />}
            {cartes.length > 0 && (
              <div className="news-cartes">
                {cartes.map((a) => (
                  <Carte key={a.lien} a={a} />
                ))}
              </div>
            )}
            {breves.length > 0 && (
              <ul className="news-breves">
                {breves.map((a) => (
                  <Breve key={a.lien} a={a} />
                ))}
              </ul>
            )}
          </div>
        );
      })}
      {reste ? <div ref={sentinelle} className="news-fil-sentinelle" aria-hidden="true" /> : <p className="news-note">{fin}</p>}
    </section>
  );
}

//ms comment : The page of the news
export function NewsPage() {
  //ms comment : The file of news, null while it loads
  const [livre, setLivre] = useState<Livre | null>(null);
  //ms comment : True when the file could not be read
  const [panne, setPanne] = useState(false);
  //ms comment : Section chosen
  const [filtre, setFiltre] = useState<Filtre>(() => parametreDuLien('rayon', RUBRIQUES) ?? 'tout');
  //ms comment : Magazine chosen
  const [sourceChoisie, setSourceChoisie] = useState<string | null>(null);
  /* Le sous-menu de la barre ouvre un rayon : #/news?rayon=djing. */
  useParametreDuLien('rayon', RUBRIQUES, (r) => {
    setFiltre(r ?? 'tout');
    setSourceChoisie(null);
  });
  /* UNE IMAGE QUI NE SE CHARGE PAS EMPORTE SA TUILE. La moisson a verifie
     l'adresse, pas le droit de l'afficher ici : un site peut refuser qu'on
     montre son image ailleurs que chez lui. La regle est la meme qu'a la
     moisson : pas d'image, pas de tuile. */
  //ms comment : Articles whose picture did not load
  const [cassees, setCassees] = useState<ReadonlySet<string>>(new Set());
  //ms comment : Time of the visit
  const maintenant = useMemo(() => Date.now(), []);
  /* L'ARTICLE EN LECTURE, lu dans l'ancre. La page reste la meme route pour
     main.tsx (#/news…), elle ecoute donc elle-meme les changements. */
  //ms comment : Address of the page
  const [ancre, setAncre] = useState(() => window.location.hash);
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
    const suivre = () => setAncre(window.location.hash);
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);
  const urlEnLecture = ancre.startsWith('#/news/lire?') ? new URLSearchParams(ancre.slice('#/news/lire?'.length)).get('u') : null;
  /* LES NEWS PAR MARQUE (#/news/marques, #/news/suivis) : voir
     MarquesNews.tsx. Elles partagent la manchette et les onglets du fil. */
  const vueMarques = lireVueMarques(ancre);
  /* Les vues des marques posent leur propre titre ; le fil reprend le sien
     quand on y revient. */
  const surLeFil = vueMarques === null;
  //ms comment : Sets the title of the tab
  useEffect(() => {
    if (surLeFil) poserTitrePage(`${t.leNews} · SONAA`);
  }, [surLeFil]);

  //ms comment : Reads the file of news
  useEffect(() => {
    /* Le fichier est a cote du site, refait par la moisson : une requete,
       jamais vers un tiers. */
    fetch(`${import.meta.env.BASE_URL}news.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? (r.json() as Promise<Livre>) : Promise.reject(new Error(String(r.status)))))
      .then(setLivre)
      .catch(() => setPanne(true));
  }, []);

  //ms comment : Articles left after the filters
  const articles = useMemo(() => {
    if (!livre) return [];
    return livre.articles
      .filter((a) => {
        const s = PAR_SOURCE.get(a.source);
        if (!s || !a.image || cassees.has(a.lien)) return false;
        /* Un extrait ne se lirait pas ici. La moisson ne l'ecrit plus ;
           ceci garde la regle si un fichier ancien revient. */
        if (a.integral === false) return false;
        if (sourceChoisie) return a.source === sourceChoisie;
        return filtre === 'tout' || s.categorie === filtre;
      })
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  }, [livre, filtre, sourceChoisie, cassees]);

  //ms comment : The page laid out
  const edition = useMemo(() => repartir(articles, filtre, sourceChoisie !== null), [articles, filtre, sourceChoisie]);

  const sourcesVisibles = SOURCES.filter((s) => filtre === 'tout' || s.categorie === filtre);

  //ms comment : What the cards need
  const contexte = useMemo<ContexteNews>(
    () => ({ maintenant, casser: (a: Article) => setCassees((c) => new Set(c).add(a.lien)) }),
    [maintenant]
  );

  /* CE QUE L'EDITION N'A PAS POSE continue dans le fil, sous les rubriques :
     la page ne s'arrete plus apres ses trois rubriques. */
  //ms comment : Articles not yet on the page
  const resteDuFil = useMemo(() => {
    const poses = new Set<string>();
    //ms comment : Notes that an article is on the page
    const poser = (a: Article | null) => a && poses.add(a.lien);
    poser(edition.une);
    edition.enBref.forEach(poser);
    edition.rubriques.forEach((r) => [r.grand, ...r.cartes, ...r.breves].forEach(poser));
    edition.cartes.forEach(poser);
    edition.breves.forEach(poser);
    return articles.filter((a) => !poses.has(a.lien));
  }, [articles, edition]);
  return (
    <NewsContexte.Provider value={contexte}>
      <EnTeteSite />
      <main className="credits news">
        {urlEnLecture && (() => {
          const a = livre?.articles.find((x) => x.lien === urlEnLecture) ?? null;
          return (
            <>
              {/* ═══ L'ARTICLE ET SA COLONNE ═══
                  La colonne de lecture fait 72 signes et laissait trois cents
                  pixels vides de chaque cote sur une page de 1240. La colonne
                  de droite les occupe, et elle passe sous l'article sur
                  telephone. Voir ColonneLecture.tsx et news.css. */}
              <div className="lecture-grille">
                <Suspense fallback={null}>
                  <LectureArticle
                    url={urlEnLecture}
                    titre={a ? titreDe(a) : null}
                    source={a ? (PAR_SOURCE.get(a.source)?.nom ?? null) : null}
                    image={a?.image ?? null}
                    idSource={a?.source ?? null}
                  />
                </Suspense>
                <ColonneLecture voisins={voisins(livre?.articles ?? [], urlEnLecture)} />
              </div>
              {/* LA LECTURE NE S'ARRETE PAS AU DERNIER PARAGRAPHE : le
                  magazine continue dessous, sans fin. Voir FilMagazine. */}
              <FilMagazine
                key={urlEnLecture}
                titre={t.newsALireEnsuite}
                articles={articles.filter((x) => x.lien !== urlEnLecture)}
                fin={t.newsToutLu}
              />
              <PiedDePage />
            </>
          );
        })()}
        {!urlEnLecture && vueMarques && (
          <>
            <header className="news-manchette mq-manchette tete-affiche" data-fond="nuit">
          <AfficheDePage de="news" />
              {vueMarques.k === 'marque' ? (
                <p className="news-manchette-titre">{t.leNews}</p>
              ) : (
                <h1>{t.leNews}</h1>
              )}
            </header>
            <VuesNews actif={vueMarques.k === 'suivis' ? 'suivis' : 'marques'} />
            <MarquesNews vue={vueMarques} />
            <PiedDePage />
          </>
        )}
        {!urlEnLecture && !vueMarques && <>
        {/* LA MANCHETTE : le titre, la date de l'edition, et une ligne qui
            dit ce que c'est. Comme en haut d'un journal. */}
        <header className="news-manchette tete-affiche" data-fond="nuit">
          <AfficheDePage de="news" />
          <h1>{t.leNews}</h1>
          <p className="news-edition">{dateDeLEdition()}</p>
          <p className="news-lede intro-page">{t.ledeNews}</p>
        </header>
        {/* VIEWS AND FILTERS SHARE ONE LINE, see retro.css */}
        <div className="news-tete-choix">
        <VuesNews actif="fil" />

        <div className="news-filtres" role="tablist" aria-label={t.newsRayons}>
          {(['tout', 'production', 'djing', 'scene'] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filtre === f && !sourceChoisie}
              className={`news-filtre${filtre === f && !sourceChoisie ? ' news-filtre-actif' : ''}`}
              onClick={() => {
                setFiltre(f);
                setSourceChoisie(null);
              }}
            >
              {NOM_DE_CATEGORIE[f]()}
            </button>
          ))}
          {sourceChoisie && (
            <button
              type="button"
              className="news-filtre news-filtre-actif"
              onClick={() => setSourceChoisie(null)}
              aria-label={t.toutesLesSources}
            >
              {PAR_SOURCE.get(sourceChoisie)?.nom} ×
            </button>
          )}
        </div>
        </div>

        {panne && <p className="news-note">{t.newsIndisponibles}</p>}
        {/* la place d'un ecran est gardee pendant la lecture : les sources,
            plus bas, s'affichaient puis filaient a l'arrivee du fil */}
        {!panne && !livre && <p className="news-note attente-ecran">{t.lectureEnCours}</p>}
        {livre && articles.length === 0 && <p className="news-note">{t.aucunArticle}</p>}

        {edition.une && (
          <section className="news-tete" aria-label={t.newsALaUne}>
            <Grand a={edition.une} une />
            {edition.enBref.length > 0 && (
              <aside className="news-enbref">
                <h2 className="news-rubrique-titre">{t.newsEnBref}</h2>
                <ul className="news-breves news-breves-colonne">
                  {edition.enBref.map((a) => (
                    <Breve key={a.lien} a={a} />
                  ))}
                </ul>
              </aside>
            )}
          </section>
        )}

        {edition.rubriques.map((r) => (
          <section key={r.cat} className="news-rubrique" aria-label={NOM_DE_CATEGORIE[r.cat]()}>
            <h2 className="news-rubrique-titre">
              <button type="button" className="news-rubrique-bouton" onClick={() => setFiltre(r.cat)}>
                {NOM_DE_CATEGORIE[r.cat]()}
              </button>
            </h2>
            <Grand a={r.grand} />
            {r.cartes.length > 0 && (
              <div className="news-cartes">
                {r.cartes.map((a) => (
                  <Carte key={a.lien} a={a} />
                ))}
              </div>
            )}
            {r.breves.length > 0 && (
              <ul className="news-breves">
                {r.breves.map((a) => (
                  <Breve key={a.lien} a={a} />
                ))}
              </ul>
            )}
          </section>
        ))}

        {(edition.cartes.length > 0 || edition.breves.length > 0) && (
          <section className="news-rubrique" aria-label={t.newsEtAussi}>
            <h2 className="news-rubrique-titre">{t.newsEtAussi}</h2>
            {edition.cartes.length > 0 && (
              <div className="news-cartes">
                {edition.cartes.map((a) => (
                  <Carte key={a.lien} a={a} />
                ))}
              </div>
            )}
            {edition.breves.length > 0 && (
              <ul className="news-breves">
                {edition.breves.map((a) => (
                  <Breve key={a.lien} a={a} />
                ))}
              </ul>
            )}
          </section>
        )}

        <FilMagazine titre={null} articles={resteDuFil} fin={t.newsToutLu} />
        {livre && <p className="news-note">{t.newsMisesAJour(ilYa(livre.fait, maintenant))}</p>}

        <BandeStudio sorte="news" />

        <section className="news-sources" aria-labelledby="news-sources-titre">
          <h2 id="news-sources-titre">{t.lesSources}</h2>
          <p className="news-note">{t.sourcesIntro}</p>
          <ul className="news-sources-liste">
            {sourcesVisibles.map((s) => (
              <li key={s.id} className="news-source-carte">
                <a href={s.site} target="_blank" rel="noreferrer noopener" className="news-source-nom">
                  {s.nom}
                </a>
                <span className="news-source-quoi">{s.quoi}</span>
                <span className="news-source-pied">
                  <span className="news-source-cat">{NOM_DE_CATEGORIE[s.categorie]()}</span>
                  {s.flux ? (
                    <button type="button" className="news-source-filtrer" onClick={() => setSourceChoisie(s.id)}>
                      {t.voirSesArticles}
                    </button>
                  ) : (
                    <span className="news-source-sansflux">{t.pasDeFlux}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <PiedDePage />
        </>}
      </main>
    </NewsContexte.Provider>
  );
}
