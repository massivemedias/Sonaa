/* LE PROGRAMME DE SONAA STUDIO : ses sept familles de plugins, et la rangee
 * d'appareils du logiciel, chaque plugin a sa vraie taille. Choisir un nom y
 * amene le sien, et faire defiler la rangee change le nom allume.
 *
 * LES DEUX MOITIES SONT A PART : la colonne des noms, puis la rangee d'un bord a
 * l'autre (ADR-136) ; `useProgramme` tient le plugin choisi pour les deux. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { t } from '../langue/langue.ts';
import { useTheme } from '../lib/theme.ts';
import { NomsEnCourbe, useBandes, type GestesDuNom } from './NomsEnCourbe.tsx';
import { captureDe, FAMILLES_STUDIO, mesureDe, nomDuPlugin, PLUGINS, type FamilleStudio, type SlugPlugin } from './plugins.ts';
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

interface Programme {
  readonly choisi: SlugPlugin;
  readonly choisir: (slug: SlugPlugin, montrer?: boolean) => void;
  readonly pas: (n: number) => void;
  readonly suivre: () => void;
  readonly lacher: () => void;
  readonly chaine: RefObject<HTMLUListElement | null>;
  readonly cases: RefObject<Map<SlugPlugin, HTMLLIElement>>;
}

export function useProgramme(): Programme {
  const [choisi, setChoisi] = useState<SlugPlugin>('limbo');
  const chaine = useRef<HTMLUListElement>(null);
  const cases = useRef(new Map<SlugPlugin, HTMLLIElement>());
  /* Pendant qu'elle va chercher un plugin, la rangee en croise d'autres : ils
     n'allument pas leur nom. D'un bout a l'autre, le trajet prend le temps que
     le navigateur veut : c'est l'arrivee qui y met fin, ou la main du visiteur,
     ou quatre secondes. */
  const enRoute = useRef(0);
  const cible = useRef(0);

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

  const rang = PLUGINS.findIndex(([slug]) => slug === choisi);
  const pas = (n: number): void => {
    const suivant = PLUGINS[(rang + n + PLUGINS.length) % PLUGINS.length];
    if (suivant) choisir(suivant[0]);
  };

  return { choisi, choisir, pas, suivre, lacher, chaine, cases };
}

/** Les sept familles : en Retro, les sept bandes d'un ruban. Les plugins d'une
 * famille se montrent quand la souris vient sur elle (Mika, le 26 decembre
 * 2026) ; au doigt, un appui l'ouvre ; au telephone, ils se lisent toujours. */
export function Familles({ programme: { choisi, choisir } }: { readonly programme: Programme }) {
  const grand = useGrandEcran();
  const enRuban = useTheme() === 'retro' && grand;
  const liste = useRef<HTMLUListElement>(null);
  const bandes = useBandes(liste, enRuban);
  const [ouverte, setOuverte] = useState<FamilleStudio | null>(null);
  const survol = useRef(0);
  /* Un clic fait remonter la page : un autre nom arrive sous la souris sans
     qu'elle ait bouge, il ne compte pas. */
  const clic = useRef(0);
  useEffect(() => () => window.clearTimeout(survol.current), []);

  const gestes = (slug: SlugPlugin): GestesDuNom => ({
    onClick: () => {
      clic.current = Date.now();
      window.clearTimeout(survol.current);
      choisir(slug, true);
    },
    onPointerEnter: (e) => {
      if (e.pointerType !== 'mouse') return;
      window.clearTimeout(survol.current);
      if (Date.now() - clic.current < 1200) return;
      survol.current = window.setTimeout(() => choisir(slug), 130);
    },
    onPointerLeave: () => window.clearTimeout(survol.current),
  });

  return (
    <ul ref={liste} className="stu-familles" aria-label={t.studioPage.programme}>
      {FAMILLES_STUDIO.map(([famille, noms], rangFamille) => {
        const bande = bandes?.[rangFamille];
        return (
          <li
            key={famille}
            className="stu-famille"
            data-ouverte={ouverte === famille || undefined}
            style={{ '--rang': rangFamille } as CSSProperties}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setOuverte(famille);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setOuverte(null);
            }}
            onClick={() => setOuverte(famille)}
          >
            <span className="stu-famille-nom">{t.studioPage.familles[famille]}</span>
            {enRuban ? (
              bande && <NomsEnCourbe id={famille} noms={noms} bande={bande} choisi={choisi} gestes={gestes} />
            ) : (
              <span className="stu-famille-plugins">
                {noms.map(([slug, nom]) =>
                  grand ? (
                    <button key={slug} type="button" className="stu-nom" aria-pressed={slug === choisi} {...gestes(slug)}>
                      {nom}
                    </button>
                  ) : (
                    <span key={slug} className="stu-nom" data-choisi={slug === choisi || undefined}>
                      {nom}
                    </span>
                  )
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** La rangee d'appareils : elle se voit des l'ouverture de la page. */
export function RangeeDAppareils({ programme }: { readonly programme: Programme }) {
  const { choisi, pas, suivre, lacher, chaine, cases } = programme;
  const theme = useTheme();
  return (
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
  );
}
