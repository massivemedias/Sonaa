/* LA PAGE DE SONAA STUDIO. Voir docs/adr/ADR-136-page-sonaa-studio.md.
 *
 * Mika, le 25 decembre 2026 : « bientot disponible sur Mac et Windows, et mets
 * tous les plugins interessants la-dedans, fais une belle page attirante ».
 * Puis, devant une affiche sur aplat jaune : « pourquoi tu continues pas dans
 * un trip de l'image 1 », l'accueil en Retro et son ruban.
 *
 * ELLE OUVRE DONC COMME L'ACCUEIL : le nom sur la nuit, puis les sept familles
 * de plugins, qui sont en Retro les sept bandes du meme ruban. Dessous passe la
 * rangee d'appareils du logiciel, chaque plugin a sa vraie taille : choisir un
 * nom y amene le sien, et faire defiler la rangee change le nom allume.
 *
 * RIEN N'EST REDESSINE : toutes les images sortent du logiciel, dans le theme
 * et la langue du visiteur. Ni prix, ni date (src/lib/studio.ts). */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { lienPrevenir, MENTION_VST, TELECHARGEMENT_STUDIO } from '../lib/studio.ts';
import { useTheme } from '../lib/theme.ts';
import { captureDe, FAMILLES_STUDIO, mesureDe, nomDuPlugin, PLUGINS, type NomDeCapture, type SlugPlugin } from './plugins.ts';
import { Ruban } from './Ruban.tsx';
import { TitreStudio } from './TitreStudio.tsx';
import './studio.css';

/* AU TELEPHONE LES NOMS SE LISENT, ILS NE SE TOUCHENT PAS : ils sont trop serres
   pour le doigt, et la rangee est juste dessous, a glisser. */
const GRAND = '(min-width: 900px)';
const ecouterLaLargeur = (suite: () => void): (() => void) => {
  const m = window.matchMedia(GRAND);
  m.addEventListener('change', suite);
  return () => m.removeEventListener('change', suite);
};
const useGrandEcran = (): boolean => useSyncExternalStore(ecouterLaLargeur, () => window.matchMedia(GRAND).matches);
const sansMouvement = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Geste() {
  return TELECHARGEMENT_STUDIO ? (
    <a className="stu-geste" href={TELECHARGEMENT_STUDIO.url}>
      {t.studioTelecharger(TELECHARGEMENT_STUDIO.version)}
    </a>
  ) : (
    <a className="stu-geste" href={lienPrevenir(t.studioPrevenirSujet)}>
      {t.studioPrevenir}
    </a>
  );
}

function Affiche() {
  const theme = useTheme();
  const grand = useGrandEcran();
  const [choisi, setChoisi] = useState<SlugPlugin>('limbo');
  const chaine = useRef<HTMLUListElement>(null);
  const cases = useRef(new Map<SlugPlugin, HTMLLIElement>());
  /* Pendant qu'elle va chercher un plugin, la rangee en croise d'autres : ils
     n'allument pas leur nom. D'un bout a l'autre, le trajet prend le temps que
     le navigateur veut : c'est l'arrivee qui y met fin, ou la main du visiteur,
     ou quatre secondes. */
  const enRoute = useRef(0);
  const cible = useRef(0);
  const survol = useRef(0);
  /* Un clic fait remonter la page : un autre nom arrive sous la souris sans
     qu'elle ait bouge, il ne compte pas. */
  const clic = useRef(0);

  const choisir = useCallback((slug: SlugPlugin, montrer = false) => {
    setChoisi(slug);
    const liste = chaine.current;
    const place = cases.current.get(slug);
    if (!liste || !place) return;
    const premiere = cases.current.get(PLUGINS[0]?.[0] ?? 'limbo');
    cible.current = Math.min(place.offsetLeft - (premiere?.offsetLeft ?? 0), liste.scrollWidth - liste.clientWidth);
    enRoute.current = Date.now() + 4000;
    liste.scrollTo({ left: cible.current, behavior: sansMouvement() ? 'auto' : 'smooth' });
    if (montrer) liste.scrollIntoView({ block: 'nearest', behavior: sansMouvement() ? 'auto' : 'smooth' });
  }, []);

  /* LE NOM ALLUME SUIT LA RANGEE. Le repere va du bord gauche, au depart, au
     bord droit, au bout : chaque plugin a son tour, meme les derniers. */
  const suivre = (): void => {
    const liste = chaine.current;
    if (!liste) return;
    if (Date.now() < enRoute.current) {
      if (Math.abs(liste.scrollLeft - cible.current) < 2) enRoute.current = Date.now() + 150;
      return;
    }
    const course = liste.scrollWidth - liste.clientWidth;
    const repere = liste.scrollLeft + liste.clientWidth * (course > 0 ? liste.scrollLeft / course : 0);
    let trouve: SlugPlugin = 'limbo';
    for (const [slug] of PLUGINS) {
      const place = cases.current.get(slug);
      if (place && place.offsetLeft <= repere) trouve = slug;
    }
    setChoisi(trouve);
  };

  const lacher = (): void => {
    enRoute.current = 0;
  };

  useEffect(() => () => window.clearTimeout(survol.current), []);
  const rang = PLUGINS.findIndex(([slug]) => slug === choisi);
  const pas = (n: number): void => {
    const suivant = PLUGINS[(rang + n + PLUGINS.length) % PLUGINS.length];
    if (suivant) choisir(suivant[0]);
  };

  return (
    <section className="stu-affiche">
      <div className="stu-ouverture">
        <div className="stu-colonne">
          <div className="stu-tete">
            <TitreStudio niveau={1} />
            <div className="stu-mots">
              <p className="stu-phrase">{t.studioPage.phrase}</p>
              <Geste />
            </div>
          </div>
          <ul className="stu-familles" aria-label={t.studioPage.programme}>
            {FAMILLES_STUDIO.map(([famille, noms], rangFamille) => (
              <li key={famille} className="stu-famille" style={{ '--rang': rangFamille } as CSSProperties}>
                <span className="stu-famille-nom">{t.studioPage.familles[famille]}</span>
                <span className="stu-famille-plugins">
                  {noms.map(([slug, nom]) =>
                    grand ? (
                      <button
                        key={slug}
                        type="button"
                        className="stu-nom"
                        aria-pressed={slug === choisi}
                        onClick={() => {
                          clic.current = Date.now();
                          window.clearTimeout(survol.current);
                          choisir(slug, true);
                        }}
                        onPointerEnter={(e) => {
                          if (e.pointerType !== 'mouse') return;
                          window.clearTimeout(survol.current);
                          if (Date.now() - clic.current < 1200) return;
                          survol.current = window.setTimeout(() => choisir(slug), 130);
                        }}
                        onPointerLeave={() => window.clearTimeout(survol.current)}
                      >
                        {nom}
                      </button>
                    ) : (
                      <span key={slug} className="stu-nom" data-choisi={slug === choisi || undefined}>
                        {nom}
                      </span>
                    )
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="stu-rangee">
        <div className="stu-large stu-legende">
          <p aria-live="polite">
            <strong>{nomDuPlugin(choisi)}</strong> {t.studioPage.plugins[choisi]}
          </p>
          <div className="stu-fleches">
            <button type="button" aria-label={t.studioPage.precedent} onClick={() => pas(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5 8 12l7 7" />
              </svg>
            </button>
            <button type="button" aria-label={t.studioPage.suivant} onClick={() => pas(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
        <ul
          className="stu-chaine"
          ref={chaine}
          onScroll={suivre}
          onWheel={lacher}
          onPointerDown={lacher}
          tabIndex={0}
          aria-label={t.studioPage.rangee}
        >
          {PLUGINS.map(([slug, nom], i) => (
            <li
              key={slug}
              ref={(n) => {
                if (n) cases.current.set(slug, n);
                else cases.current.delete(slug);
              }}
            >
              <img src={captureDe(slug, theme)} alt={`${nom}. ${t.studioPage.plugins[slug]}`} {...mesureDe(slug)} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Une rangee de captures de meme hauteur : chacune prend une part de la
    largeur a la mesure de sa forme. */
function Rangee({ noms, muette = false }: { readonly noms: readonly NomDeCapture[]; readonly muette?: boolean }) {
  const theme = useTheme();
  return (
    <div className={muette ? 'stu-mur stu-mur-serre' : 'stu-mur'}>
      {noms.map((nom) => {
        const slug = nom.replace(/-grand$/, '') as SlugPlugin;
        const m = mesureDe(nom);
        return (
          <figure key={nom} className={nom.endsWith('-grand') ? 'stu-vue' : 'stu-vue stu-vue-piste'} style={{ flexGrow: m.width / m.height }}>
            <img src={captureDe(nom, theme)} alt={`${nomDuPlugin(slug)}. ${t.studioPage.plugins[slug]}`} {...m} loading="lazy" decoding="async" />
            {!muette && (
              <figcaption>
                <strong>{nomDuPlugin(slug)}</strong> {t.studioPage.plugins[slug]}
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}

function Chapitre({ cle, children }: { readonly cle: 'vues' | 'synthes' | 'batteries' | 'platines' | 'effets'; readonly children: ReactNode }) {
  const mots = t.studioPage[cle];
  return (
    <section className="stu-chapitre stu-large" aria-labelledby={`stu-${cle}`}>
      <div className="stu-chapitre-tete">
        <h2 className="stu-chapitre-titre" id={`stu-${cle}`}>
          {mots.titre}
        </h2>
        <p>{mots.texte}</p>
      </div>
      {children}
    </section>
  );
}

function Vues({ ecrans }: { readonly ecrans: readonly ('live' | 'track' | 'clips')[] }) {
  const theme = useTheme();
  const fichier = (ecran: string, bout = ''): string => `${import.meta.env.BASE_URL}studio/${ecran}-${theme}-${langue}${bout}.webp`;
  return (
    <div className="stu-mur">
      {ecrans.map((ecran) => (
        <figure key={ecran} className="stu-vue">
          <picture>
            <source media="(max-width: 720px)" srcSet={fichier(ecran, '-tel')} width={1080} height={1200} />
            <img src={fichier(ecran)} alt={t.studioEcrans[ecran].image} width={2160} height={1350} loading="lazy" decoding="async" />
          </picture>
          <figcaption>
            <strong>{t.studioEcrans[ecran].nom}</strong> {t.studioEcrans[ecran].detail}.
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function StudioPage() {
  useEffect(() => {
    document.title = `${t.studioPage.onglet} · SONAA`;
  }, []);
  return (
    <>
      <EnTeteSite />
      <main className="stu">
        <Affiche />
        <Chapitre cle="vues">
          <Vues ecrans={['live']} />
          <Vues ecrans={['track', 'clips']} />
        </Chapitre>
        <Chapitre cle="synthes">
          <Rangee noms={['limbo-grand']} />
          <Rangee noms={['wave-grand', 'touch-grand']} />
          <Rangee noms={['bass']} />
          <Rangee noms={['arp-grand', 'patch-grand']} />
          <Rangee noms={['tandem-grand']} />
        </Chapitre>
        <Chapitre cle="batteries">
          <Rangee noms={['drum-box-grand']} />
          <Rangee noms={['kick', 'snare', 'hat', 'clap']} muette />
          <Rangee noms={['tom', 'cymbal', 'bell', 'perc']} muette />
        </Chapitre>
        <Chapitre cle="platines">
          <Rangee noms={['decks-grand']} />
          <Rangee noms={['sampler-grand', 'editor-grand']} />
        </Chapitre>
        <Chapitre cle="effets">
          <Rangee noms={['filter-grand', 'disto-grand']} />
          <Rangee noms={['reverb-grand', 'multiband-grand']} />
          <Rangee noms={['comp-grand', 'hell-grand']} />
        </Chapitre>
        <section className="stu-chapitre stu-large" aria-labelledby="stu-boite">
          <h2 className="stu-chapitre-titre" id="stu-boite">
            {t.studioPage.boiteTitre}
          </h2>
          <dl className="stu-boite">
            {t.studioPage.boite.map(([mot, valeur]) => (
              <div key={mot}>
                <dt>{mot}</dt>
                <dd>{valeur}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="stu-fin">
          <Ruban />
          <div className="stu-large">
            <div className="stu-tete">
              <TitreStudio niveau={2} />
              <Geste />
            </div>
          </div>
        </div>
        <p className="stu-large stu-mention" lang="en">
          {MENTION_VST}
        </p>
        <PiedDePage />
      </main>
    </>
  );
}
