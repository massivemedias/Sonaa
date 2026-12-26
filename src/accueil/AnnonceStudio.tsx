/* SONAA STUDIO SUR L'ACCUEIL, juste sous l'ouverture qui porte son nom.
 *
 * Mika, le 25 decembre 2026 : « prepare sonaa.ca, je veux l'annonce en page
 * d'accueil, avec Sonaa Studio », puis, le lendemain : « je veux que tu mettes
 * en premiere page et premier lien toutes les infos de Sonaa Studio ». Voir
 * ADR-135 et ADR-139.
 *
 * LE LOGICIEL TEL QU'IL EST : de vraies captures, pas une maquette, pas un
 * ordinateur dessine autour. Les cinq onglets sont poses sur l'ecran et
 * changent la capture. En Retro, le ruban entre en haut a droite, passe
 * derriere la fenetre, et ses sept bandes portent dessous les sept familles de
 * plugins ; il remplace un aplat jaune que Mika a refuse.
 *
 * L'ECRAN SUIT LE THEME ET LA LANGUE du visiteur, puisque le logiciel a les
 * memes : en Retro sur le site, on voit le Studio en Retro. Seule la capture
 * choisie se charge ; les autres partent quand la souris approche.
 *
 * LE RESTE EST CELUI DE SA PAGE (#/studio), pas une copie : Programme.tsx et
 * Chapitres.tsx. */

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Apparition } from '../design/mouvement.tsx';
import { langue, t } from '../langue/langue.ts';
import { MENTION_VST, NOM_STUDIO } from '../lib/studio.ts';
import { useTheme, type Theme } from '../lib/theme.ts';
import { ChapitresDuStudio } from '../studio/Chapitres.tsx';
import { Familles, RangeeDAppareils, useProgramme } from '../studio/Programme.tsx';
import { Ruban } from '../studio/Ruban.tsx';
import './annonce-studio.css';

const ECRANS = ['live', 'track', 'clips', 'decks', 'plugins'] as const;
type Ecran = (typeof ECRANS)[number];

const capture = (ecran: Ecran, theme: Theme, telephone = false): string =>
  `${import.meta.env.BASE_URL}studio/${ecran}-${theme}-${langue}${telephone ? '-tel' : ''}.webp`;

export function AnnonceStudio() {
  const theme = useTheme();
  const [ecran, setEcran] = useState<Ecran>('live');
  const programme = useProgramme();
  const onglets = useRef(new Map<Ecran, HTMLButtonElement>());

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
    <section className="as stu" aria-label={NOM_STUDIO}>
      <div className="as-scene">
        <Ruban />
        <div className="as-colonne">
          <Apparition className="as-tete">
            <h2 className="stu-chapitre-titre">{t.studioPage.vues.titre}</h2>
            <p>{t.studioPage.vues.texte}</p>
          </Apparition>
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
        <div className="as-colonne">
          <Familles programme={programme} />
        </div>
      </div>
      <RangeeDAppareils programme={programme} />
      <ChapitresDuStudio />
      <p className="stu-large stu-mention" lang="en">
        {MENTION_VST}
      </p>
    </section>
  );
}
