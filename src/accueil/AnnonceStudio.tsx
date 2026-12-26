/* L'ANNONCE DE SONAA STUDIO, juste sous l'ouverture de l'accueil.
 *
 * Mika, le 25 decembre 2026 : « prepare sonaa.ca, je veux l'annonce en page
 * d'accueil, avec Sonaa Studio ». Voir docs/adr/ADR-135-annonce-sonaa-studio.md.
 *
 * LE NOM, PUIS LE LOGICIEL TEL QU'IL EST : une vraie capture, pas une maquette,
 * pas un ordinateur dessine autour. Les cinq onglets sont poses sur l'ecran et
 * changent la capture. En Retro, le ruban de l'ouverture continue et passe
 * derriere la fenetre ; il remplace un aplat jaune que Mika a refuse.
 *
 * L'ECRAN SUIT LE THEME ET LA LANGUE du visiteur, puisque le logiciel a les
 * memes : en Retro sur le site, on voit le Studio en Retro. Seule la capture
 * choisie se charge ; les autres partent quand la souris approche.
 *
 * LA SUITE EST SUR SA PAGE (#/studio, ADR-136) : tous les plugins en images.
 *
 * AUCUNE PROMESSE EN L'AIR : ni prix, ni date. L'etat (bientot, ou a
 * telecharger) vient de src/lib/studio.ts. */

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Apparition } from '../design/mouvement.tsx';
import { langue, t } from '../langue/langue.ts';
import { ANCRE_STUDIO, lienPrevenir, MENTION_VST, TELECHARGEMENT_STUDIO } from '../lib/studio.ts';
import { useTheme, type Theme } from '../lib/theme.ts';
import { Ruban } from '../studio/Ruban.tsx';
import { TitreStudio } from '../studio/TitreStudio.tsx';
import './annonce-studio.css';

const ECRANS = ['live', 'track', 'clips', 'decks', 'plugins'] as const;
type Ecran = (typeof ECRANS)[number];

const capture = (ecran: Ecran, theme: Theme, telephone = false): string =>
  `${import.meta.env.BASE_URL}studio/${ecran}-${theme}-${langue}${telephone ? '-tel' : ''}.webp`;

export function AnnonceStudio() {
  const theme = useTheme();
  const [ecran, setEcran] = useState<Ecran>('live');
  const racine = useRef<HTMLElement>(null);
  const onglets = useRef(new Map<Ecran, HTMLButtonElement>());

  /* sonaa.ca/#sonaa-studio : le navigateur cherche l'ancre avant que la page
     ne soit montee, et ne la trouve pas. On y va une fois montes. */
  useEffect(() => {
    if (window.location.hash === `#${ANCRE_STUDIO}`) racine.current?.scrollIntoView();
  }, []);

  const auClavier = (e: KeyboardEvent): void => {
    const pas = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!pas) return;
    e.preventDefault();
    const suivant = ECRANS[(ECRANS.indexOf(ecran) + pas + ECRANS.length) % ECRANS.length] ?? 'live';
    setEcran(suivant);
    onglets.current.get(suivant)?.focus();
  };
  /* La capture de l'onglet qu'on approche part avant le clic. */
  const preparer = (e: Ecran): void => {
    new Image().src = capture(e, theme, window.matchMedia('(max-width: 720px)').matches);
  };

  const mots = t.studioEcrans[ecran];
  return (
    <section className="as" id={ANCRE_STUDIO} ref={racine} aria-labelledby="as-titre">
      <div className="as-scene">
        <Ruban />
        <div className="as-colonne">
          <div className="as-tete">
          <TitreStudio niveau={2} id="as-titre" />
          <Apparition className="as-mots">
            <p className="as-phrase">{t.studioPhrase}</p>
            <div className="as-gestes">
              <a className="ac-geste ac-geste-plein" href="#/studio">
                {t.studioPage.voirPage}
              </a>
              {TELECHARGEMENT_STUDIO ? (
                <a className="ac-geste" href={TELECHARGEMENT_STUDIO.url}>
                  {t.studioTelecharger(TELECHARGEMENT_STUDIO.version)}
                </a>
              ) : (
                <a className="ac-geste" href={lienPrevenir(t.studioPrevenirSujet)}>
                  {t.studioPrevenir}
                </a>
              )}
            </div>
          </Apparition>
          </div>
          <div className="as-onglets" role="tablist" aria-label={t.studioOnglets} onKeyDown={auClavier}>
            {ECRANS.map((e, rang) => (
              <button
                key={e}
                ref={(n) => {
                  if (n) onglets.current.set(e, n);
                  else onglets.current.delete(e);
                }}
                type="button"
                role="tab"
                id={`as-onglet-${e}`}
                className="as-onglet"
                style={{ '--rang': rang } as CSSProperties}
                aria-selected={e === ecran}
                aria-controls="as-ecran"
                tabIndex={e === ecran ? 0 : -1}
                onClick={() => setEcran(e)}
                onPointerEnter={() => preparer(e)}
              >
                <span className="as-onglet-nom">{t.studioEcrans[e].nom}</span>
                <span className="as-onglet-detail">{t.studioEcrans[e].detail}</span>
              </button>
            ))}
          </div>
        </div>
        <figure className="as-colonne as-ecran" id="as-ecran" role="tabpanel" aria-labelledby={`as-onglet-${ecran}`}>
          <picture key={`${ecran}-${theme}`}>
            <source media="(max-width: 720px)" srcSet={capture(ecran, theme, true)} width={1080} height={1200} />
            <img src={capture(ecran, theme)} alt={mots.image} width={2160} height={1350} loading="lazy" decoding="async" />
          </picture>
          <figcaption className="as-legende">{mots.detail}</figcaption>
        </figure>
      </div>
      <ul className="as-colonne as-faits">
        {t.studioFaits.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <p className="as-colonne as-mention" lang="en">
        {MENTION_VST}
      </p>
    </section>
  );
}
