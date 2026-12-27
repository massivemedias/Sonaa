/* LE PROGRAMME DE SONAA STUDIO : ses sept familles de plugins, et la rangee
 * d'appareils du logiciel, chaque plugin a sa vraie taille. Choisir un nom y
 * amene le sien, et faire defiler la rangee change le nom allume.
 *
 * LES DEUX MOITIES SONT A PART : la colonne des noms, puis la rangee d'un bord a
 * l'autre (ADR-136) ; `useProgramme` tient le plugin choisi pour les deux. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { t } from '../langue/langue.ts';
import { NomsEnCourbe, useBandes, type GestesDuNom } from './NomsEnCourbe.tsx';
import { captureDe, FAMILLES_STUDIO, mesureDe, nomDuPlugin, PLUGINS, type FamilleStudio, type SlugPlugin } from './plugins.ts';
import './studio.css';

/* AU TELEPHONE LE RUBAN RESTE UN RUBAN : sept bandes minces, un nom chacune. Un
   appui en ouvre une sur ses plugins et referme l'autre (Mika, le 26 decembre
   2026 : « quelque chose de mieux et moins large pour la vue mobile »). */
//ms comment : Width from which the ribbon is fully shown
const GRAND = '(min-width: 900px)';
//ms comment : Follows the width of the window
const ecouterLaLargeur = (suite: () => void): (() => void) => {
  const m = window.matchMedia(GRAND);
  m.addEventListener('change', suite);
  return () => m.removeEventListener('change', suite);
};
//ms comment : Whether the window is wide
const useGrandEcran = (): boolean => useSyncExternalStore(ecouterLaLargeur, () => window.matchMedia(GRAND).matches);
//ms comment : Whether the visitor asked for no movement
const sansMouvement = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

//ms comment : What the row of plugins and the names share
interface Programme {
  //ms comment : What is chosen
  readonly choisi: SlugPlugin;
  //ms comment : Chooses a plugin
  readonly choisir: (slug: SlugPlugin, montrer?: boolean) => void;
  //ms comment : Goes to the next or the previous one
  readonly pas: (n: number) => void;
  //ms comment : Follows the row while it moves
  readonly suivre: () => void;
  //ms comment : Called when a finger touches the row
  readonly lacher: () => void;
  //ms comment : Channel
  readonly chaine: RefObject<HTMLUListElement | null>;
  //ms comment : Element of each plugin
  readonly cases: RefObject<Map<SlugPlugin, HTMLLIElement>>;
}

//ms comment : Prepares the row and its names
export function useProgramme(): Programme {
  //ms comment : Plugin chosen
  const [choisi, setChoisi] = useState<SlugPlugin>('limbo');
  //ms comment : The row
  const chaine = useRef<HTMLUListElement>(null);
  //ms comment : Element of each plugin
  const cases = useRef(new Map<SlugPlugin, HTMLLIElement>());
  /* Pendant qu'elle va chercher un plugin, la rangee en croise d'autres : ils
     n'allument pas leur nom. D'un bout a l'autre, le trajet prend le temps que
     le navigateur veut : c'est l'arrivee qui y met fin, ou la main du visiteur,
     ou quatre secondes. */
  //ms comment : Time until which the row moves by itself
  const enRoute = useRef(0);
  //ms comment : Place where it is going
  const cible = useRef(0);

  //ms comment : Chooses a plugin and brings it into view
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
  //ms comment : Lights the name of the plugin that is in view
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

  //ms comment : The visitor takes control of the row
  const lacher = (): void => {
    enRoute.current = 0;
  };

  const rang = PLUGINS.findIndex(([slug]) => slug === choisi);
  //ms comment : Goes to the next or the previous plugin
  const pas = (n: number): void => {
    const suivant = PLUGINS[(rang + n + PLUGINS.length) % PLUGINS.length];
    if (suivant) choisir(suivant[0]);
  };

  return { choisi, choisir, pas, suivre, lacher, chaine, cases };
}

/** Les sept familles : en Retro, les sept bandes d'un ruban. Les plugins d'une
 * famille se montrent quand la souris vient sur elle (Mika, le 26 decembre
 * 2026) ; au doigt, un appui l'ouvre. */
//ms comment : The seven families, as seven bands
export function Familles({ programme: { choisi, choisir } }: { readonly programme: Programme }) {
  const enRuban = useGrandEcran();
  //ms comment : The list of families
  const liste = useRef<HTMLUListElement>(null);
  const bandes = useBandes(liste, enRuban);
  //ms comment : Family open on a phone
  const [ouverte, setOuverte] = useState<FamilleStudio | null>(null);
  //ms comment : Clock before a name is shown
  const survol = useRef(0);
  /* Un clic fait remonter la page : un autre nom arrive sous la souris sans
     qu'elle ait bouge, il ne compte pas. */
  //ms comment : Time of the last click
  const clic = useRef(0);
  //ms comment : Stops that clock when leaving
  useEffect(() => () => window.clearTimeout(survol.current), []);

  //ms comment : What the mouse does on a name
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
              if (enRuban && e.pointerType === 'mouse') setOuverte(famille);
            }}
            onPointerLeave={(e) => {
              if (enRuban && e.pointerType === 'mouse') setOuverte(null);
            }}
            onClick={enRuban ? () => setOuverte(famille) : undefined}
          >
            {enRuban ? (
              <>
                <span className="stu-famille-nom">{t.studioPage.familles[famille]}</span>
                {bande && <NomsEnCourbe id={famille} noms={noms} bande={bande} choisi={choisi} gestes={gestes} />}
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="stu-famille-ouvrir"
                  aria-expanded={ouverte === famille}
                  aria-controls={`stu-plugins-${famille}`}
                  onClick={() => setOuverte(ouverte === famille ? null : famille)}
                >
                  <span className="stu-famille-nom">{t.studioPage.familles[famille]}</span>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4 7l6 6 6-6" />
                  </svg>
                </button>
                <div className="stu-famille-pli" id={`stu-plugins-${famille}`}>
                  <div className="stu-famille-plugins">
                    {noms.map(([slug, nom]) => (
                      <button key={slug} type="button" className="stu-nom" aria-pressed={slug === choisi} onClick={() => choisir(slug, true)}>
                        {nom}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** La rangee d'appareils : elle se voit des l'ouverture de la page. */
//ms comment : The row of plugins
export function RangeeDAppareils({ programme }: { readonly programme: Programme }) {
  const { choisi, pas, suivre, lacher, chaine, cases } = programme;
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
            <img src={captureDe(slug)} alt={`${nom}. ${t.studioPage.plugins[slug]}`} {...mesureDe(slug)} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
          </li>
        ))}
      </ul>
    </div>
  );
}
