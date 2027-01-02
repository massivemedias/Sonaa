/* LES AFFICHES DE SONAA STUDIO : un plugin, une affiche. Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md.
 *
 * Mika, le 26 decembre 2026, devant les captures qui se suivaient sur la nuit :
 * « on arrive pas a voir la difference, ca doit etre une grosse publicite pour
 * vendre, fais quelque chose de design ».
 *
 * CE QUI LES SEPARE D'UN COUP D'OEIL : une figure a chacun (Motifs.tsx), un fond
 * parmi les quatre des Retro du logiciel, et sa vraie face, coupee par le bord
 * de l'affiche pour rester a une taille qui se lit. Elles se touchent, bord a
 * bord, comme sur un mur : ni cadre, ni ombre, ni coin rond.
 *
 * ELLES SONT LES MEMES DANS LES DEUX THEMES du site : une affiche a ses
 * couleurs a elle, comme une pochette de disque. */

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { langue, t } from '../langue/langue.ts';
import { GesteStudio } from './GesteStudio.tsx';
import { Motif, type NomDeMotif } from './Motifs.tsx';
import { mesureDe, nomDuPlugin, type NomDeCapture } from './plugins.ts';
import './affiches.css';

//ms comment : Background of a poster
type Fond = 'brun' | 'nuit' | 'sapin' | 'creme';

//ms comment : Width from which two posters fit side by side
const LARGE = '(min-width: 900px)';
//ms comment : Follows the width of the window
const ecouter = (suite: () => void): (() => void) => {
  const m = window.matchMedia(LARGE);
  m.addEventListener('change', suite);
  return () => m.removeEventListener('change', suite);
};
/** Assez large pour deux affiches cote a cote. */
//ms comment : Whether two posters fit side by side
export const useMurLarge = (): boolean => useSyncExternalStore(ecouter, () => window.matchMedia(LARGE).matches);

//ms comment : What a poster needs
interface Affiche {
  //ms comment : Name
  readonly nom: NomDeMotif;
  //ms comment : Its background
  readonly fond: Fond;
  //ms comment : Picture
  readonly image: NomDeCapture;
  /** Seule sur sa ligne, elle prend tout l'ecran. */
  //ms comment : True when it fills the whole line
  readonly seule?: boolean;
  /** Une face large et basse : elle prend tout le bas de l'affiche. */
  //ms comment : True when the picture fills the bottom
  readonly socle?: boolean;
}

/* UNE AFFICHE NE S'ANIME QUE PRES DE L'ECRAN. Une animation liee au defilement
   garde chaque forme sur la carte graphique tant qu'elle existe : avec tout le
   mur a la fois, plus de deux cents couches, et la page tombait vers Decks
   (31 decembre 2026). Loin de l'ecran, le dessin est entier et ne coute rien.
   La marge est d'un demi-ecran : l'animation est en place avant qu'on la voie. */
//ms comment : Marks a poster while it is within half a screen of the window
export const guetterLaPresence = (el: HTMLElement): (() => void) => {
  const guet = new IntersectionObserver((liste) => {
    el.toggleAttribute('data-pres', liste[liste.length - 1]?.isIntersecting ?? false);
  }, { rootMargin: '50% 0px' });
  guet.observe(el);
  return () => guet.disconnect();
};

/** Une affiche : son dessin, son nom, ce qu'il fait, et sa face. */
//ms comment : The poster of a plugin
function Affiche({ nom, fond, image, seule = false, socle = false }: Affiche) {
  const mur = useMurLarge();
  //ms comment : The element of the poster
  const boite = useRef<HTMLElement>(null);
  //ms comment : True once it has been seen
  const [vue, setVue] = useState(false);
  //ms comment : Animates the poster only near the screen
  useEffect(() => (boite.current ? guetterLaPresence(boite.current) : undefined), []);
  //ms comment : Starts the drawing when the poster arrives on the screen
  useEffect(() => {
    const el = boite.current;
    if (!el || vue) return;
    const guet = new IntersectionObserver(([e]) => e?.isIntersecting && setVue(true), { rootMargin: '0px 0px -45% 0px' });
    guet.observe(el);
    return () => guet.disconnect();
  }, [vue]);
  const large = seule && mur;
  const mots = nomDuPlugin(nom);
  const dessin = <Motif nom={nom} haut={!large} />;
  const face = (
    <div className="aff-face">
      <img src={`${import.meta.env.BASE_URL}studio/affiches/${image}-${langue}.webp`} alt={`${mots}. ${t.studioPage.plugins[nom]}`} {...mesureDe(image)} loading="lazy" decoding="async" />
    </div>
  );
  return (
    <article
      ref={boite}
      className={large ? 'aff aff-large' : 'aff'}
      data-fond={fond}
      data-socle={(large && socle) || undefined}
      data-vue={vue || undefined}
      style={{ '--lettres': Math.max(...mots.split(' ').map((m) => m.length)) } as CSSProperties}
    >
      {large && dessin}
      <div className="aff-mots">
        <h3 className="aff-nom">{mots}</h3>
        <p className="aff-slogan">{t.studioPage.slogans[nom]}</p>
        <p className="aff-detail">{t.studioPage.plugins[nom]}</p>
      </div>
      {/* EN HAUTEUR, LE DESSIN COMMENCE SOUS LES MOTS : au telephone ils prennent
          deux lignes de plus, et le ruban passait dessus. */}
      {large ? face : (
        <div className="aff-scene">
          {dessin}
          {face}
        </div>
      )}
    </article>
  );
}

//ms comment : The eight drums
const PIECES = ['kick', 'snare', 'hat', 'clap', 'tom', 'cymbal', 'bell', 'perc'] as const;

/** Les huit batteries a l'unite, sur une seule affiche. */
//ms comment : The poster of the eight drums
function Pieces() {
  return (
    <article className="aff aff-pieces" data-fond="sapin" style={{ '--lettres': 7 } as CSSProperties}>
      <div className="aff-mots">
        <h3 className="aff-nom">{t.studioPage.pieces.titre}</h3>
        <p className="aff-slogan">{t.studioPage.pieces.texte}</p>
      </div>
      <ul>
        {PIECES.map((slug) => (
          <li key={slug} style={{ '--l': mesureDe(slug).width } as CSSProperties}>
            <img src={`${import.meta.env.BASE_URL}studio/affiches/${slug}-${langue}.webp`} alt={`${nomDuPlugin(slug)}. ${t.studioPage.plugins[slug]}`} {...mesureDe(slug)} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </article>
  );
}

/** Les quatre Retro du logiciel, une fenetre entiere chacun, avec son nom. Une
    seule image coupee en quatre faisait croire a une app a rayures (Mika). */
//ms comment : The four retro themes
const RETRO = ['ruban', 'retronuit', 'retrocreme', 'retro2'] as const;

//ms comment : The poster of the four themes
function Habits() {
  const mots = t.studioPage.habits;
  return (
    <article className="aff aff-habits" data-fond="brun" style={{ '--lettres': 7 } as CSSProperties}>
      <div className="aff-mots">
        <h3 className="aff-nom">{mots.titre}</h3>
        <p className="aff-slogan">{mots.texte}</p>
      </div>
      <ul>
        {RETRO.map((cle, i) => (
          <li key={cle}>
            <img src={`${import.meta.env.BASE_URL}studio/affiches/theme-${cle}-${langue}.webp`} alt={`Sonaa Studio, ${mots.noms[i]}`} width={1400} height={875} loading="lazy" decoding="async" />
            <span>{mots.noms[i]}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

//ms comment : Families that have posters
type CleDeFamille = 'synthes' | 'batteries' | 'platines' | 'effets';

/** Une famille : sa bande du ruban, qui reste en haut avec le geste, puis ses
    affiches. */
//ms comment : A family of plugins and its posters
function Famille({ cle, bande, children }: { readonly cle: CleDeFamille; readonly bande: number; readonly children: ReactNode }) {
  const mots = t.studioPage[cle];
  return (
    <section className="aff-famille" aria-labelledby={`stu-${cle}`} style={{ '--bande-couleur': `var(--ruban-${bande})` } as CSSProperties}>
      <header className="aff-bande" id={`stu-${cle}`}>
        <div className="stu-large">
          <h2>{mots.titre}</h2>
          <p>{mots.texte}</p>
          <GesteStudio />
        </div>
      </header>
      <div className="aff-mur">{children}</div>
    </section>
  );
}

//ms comment : All the posters
export function MurDAffiches() {
  return (
    <div className="affiches">
      <Famille cle="synthes" bande={1}>
        <Affiche nom="limbo" fond="nuit" image="limbo-grand" seule />
        <Affiche nom="wave" fond="creme" image="wave-grand" />
        <Affiche nom="tandem" fond="brun" image="tandem-grand" />
        <Affiche nom="bass" fond="brun" image="bass" seule socle />
        <Affiche nom="touch" fond="sapin" image="touch-grand" />
        <Affiche nom="vintage" fond="creme" image="vintage" />
        <Affiche nom="arp" fond="brun" image="arp-grand" />
        <Affiche nom="patch" fond="nuit" image="patch-grand" />
        <Affiche nom="backline" fond="creme" image="backline-grand" seule />
      </Famille>
      <Famille cle="batteries" bande={2}>
        <Affiche nom="drum-box" fond="brun" image="drum-box-grand" seule />
        <Affiche nom="cargo" fond="creme" image="cargo-grand" seule />
        <Pieces />
      </Famille>
      <Famille cle="platines" bande={3}>
        <Affiche nom="decks" fond="brun" image="decks-grand" seule />
        <Affiche nom="sampler" fond="nuit" image="sampler-grand" />
        <Affiche nom="editor" fond="creme" image="editor-grand" />
      </Famille>
      <Famille cle="effets" bande={6}>
        <Affiche nom="hydra" fond="creme" image="hydra-grand" seule />
        <Affiche nom="filter" fond="sapin" image="filter-grand" />
        <Affiche nom="disto" fond="brun" image="disto-grand" />
        <Affiche nom="reverb" fond="nuit" image="reverb-grand" seule />
        <Affiche nom="comp" fond="creme" image="comp-grand" />
        <Affiche nom="hell" fond="brun" image="hell-grand" />
        <Affiche nom="zenith" fond="sapin" image="zenith-grand" seule />
      </Famille>
      <Habits />
    </div>
  );
}
