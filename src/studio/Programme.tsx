/* LE PROGRAMME DE SONAA STUDIO : ses sept familles de plugins, et la rangee
 * d'appareils du logiciel, chaque plugin a sa vraie taille. Choisir un nom y
 * amene le sien, et faire defiler la rangee change le nom allume.
 *
 * LES DEUX MOITIES SONT A PART : la colonne des noms, puis la rangee d'un bord a
 * l'autre (ADR-136) ; `useProgramme` tient le plugin choisi pour les deux. */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { langue, t } from '../langue/langue.ts';
import { NomsEnCourbe, useBandes, type GestesDuNom } from './NomsEnCourbe.tsx';
import { captureDe, FAMILLES_STUDIO, mesureDe, nomDuPlugin, PLUGINS, type FamilleStudio, type SlugPlugin } from './plugins.ts';
import catalogue from './rtfm/donnees/catalogue.json';
import { aSaPage } from './rtfm/guides.ts';
import { familleDuPlugin } from './seo-guides.ts';
import './studio.css';

//ms comment : Maps plugin slugs whose entry in catalogue.json uses a different slug
const SLUG_CATALOGUE: Partial<Record<SlugPlugin, string>> = { filter: 'filter-eq' };
//ms comment : Returns the "what it is" and "what it is for" copy for a plugin
const ficheCatalogue = (slug: SlugPlugin): readonly [quoi: string, sert: string] => {
  const cle = SLUG_CATALOGUE[slug] ?? slug;
  const entree = catalogue.find((c) => c.slug === cle);
  if (entree) {
    const textes = langue === 'en' ? entree.en : entree.fr;
    return [textes[0] ?? t.studioPage.plugins[slug], textes[1] ?? ''];
  }
  return [t.studioPage.plugins[slug], ''];
};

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

//ms comment : What the single plugin showcase and the names share
interface Programme {
  //ms comment : What is chosen
  readonly choisi: SlugPlugin;
  //ms comment : Chooses a plugin
  readonly choisir: (slug: SlugPlugin, montrer?: boolean) => void;
  //ms comment : Goes to the next or the previous one
  readonly pas: (n: number) => void;
  //ms comment : Showcase panel element
  readonly panneau: RefObject<HTMLDivElement | null>;
}

//ms comment : Prepares the single plugin showcase and its names
export function useProgramme(): Programme {
  //ms comment : Plugin chosen
  const [choisi, setChoisi] = useState<SlugPlugin>('limbo');
  //ms comment : The showcase panel
  const panneau = useRef<HTMLDivElement>(null);

  //ms comment : Chooses a plugin immediately without scrolling a carousel
  const choisir = useCallback((slug: SlugPlugin, montrer = false) => {
    setChoisi(slug);
    if (montrer) panneau.current?.scrollIntoView({ block: 'nearest', behavior: sansMouvement() ? 'auto' : 'smooth' });
  }, []);

  const rang = PLUGINS.findIndex(([slug]) => slug === choisi);
  //ms comment : Goes to the next or the previous plugin
  const pas = (n: number): void => {
    const suivant = PLUGINS[(rang + n + PLUGINS.length) % PLUGINS.length];
    if (suivant) choisir(suivant[0]);
  };

  return { choisi, choisir, pas, panneau };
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

/** La fiche du plugin choisi : un seul appareil affiche avec ce qu'il est et a quoi il sert. */
//ms comment : The single selected plugin showcase
export function RangeeDAppareils({ programme }: { readonly programme: Programme }) {
  const { choisi, pas, panneau } = programme;
  const nom = nomDuPlugin(choisi);
  const famille = familleDuPlugin(choisi);
  const [quoi, sert] = ficheCatalogue(choisi);
  return (
    <div className="stu-rangee" ref={panneau} aria-label={t.studioPage.rangee}>
      <div className="stu-large stu-apercu">
        <div className="stu-legende">
          <div className="stu-apercu-tete">
            <span className="stu-apercu-famille">{t.studioPage.familles[famille]}</span>
            <h3 className="stu-apercu-nom" aria-live="polite">
              {nom}
            </h3>
          </div>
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
        <div className="stu-apercu-details">
          <div className="stu-apercu-col">
            <span className="stu-apercu-etiquette">{t.studioPage.fiche.quoi}</span>
            <p>{quoi}</p>
          </div>
          {sert && (
            <div className="stu-apercu-col">
              <span className="stu-apercu-etiquette">{t.studioPage.fiche.sert}</span>
              <p>{sert}</p>
            </div>
          )}
          <div className="stu-apercu-liens">
            <a href={`#/studio/plugin/${choisi}`}>{t.studioPage.fiche.voirFiche}</a>
            {aSaPage(choisi) && <a href={`#/studio/rtfm/${choisi}`}>{t.studioPage.fiche.voirManuel}</a>}
          </div>
        </div>
        <div className="stu-apercu-visuel">
          <img
            key={choisi}
            src={captureDe(choisi)}
            alt={`${nom}. ${quoi}`}
            {...mesureDe(choisi)}
            loading="eager"
            decoding="async"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
