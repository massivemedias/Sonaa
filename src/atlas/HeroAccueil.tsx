/* LA BANNIERE D'ACCUEIL, EN TETE DU CALENDRIER.
 *
 * Mika, le 19 septembre 2026, capture a l'appui : « refais la page d'accueil,
 * je veux que ca ressemble a Bandsintown ». Ce qui fait leur page n'est pas
 * leur turquoise, c'est leur structure : une promesse en tres gros, une
 * action immediate, un collage d'images, et les filtres juste dessous.
 * C'est cette structure qui est reprise ici.
 *
 * LE COLLAGE EST FAIT DE VRAIES AFFICHES, ET C'EST LA TOUTE LA DIFFERENCE.
 * Bandsintown y met des portraits d'artistes choisis par eux, qui n'encodent
 * rien. Ici, ce sont les affiches des PROCHAINES soirees de la ville
 * regardee, dans l'ordre des dates, cliquables vers leur fiche. Elles
 * changent donc chaque jour, elles disent quelque chose de vrai, et la regle
 * de DESIGN.md tient : une image a l'ecran porte une donnee, ou n'existe pas.
 *
 * AUCUNE REQUETE DE PLUS. Les soirees sont deja chargees par la page du
 * calendrier ; la banniere ne fait que lire les cinq premieres qui ont une
 * affiche. Une banniere qui irait chercher ses propres images ferait attendre
 * la page pour de la decoration.
 *
 * LES DEUX BOUTONS SONT DES RACCOURCIS, PAS DES ORNEMENTS : ils portent le
 * nombre de soirees et posent la meme vue que la liste deroulante « quand »
 * de la barre. Un bouton qui annonce zero soiree reste affiche et le dit,
 * plutot que de disparaitre et de laisser croire a un oubli. */

import { t } from '../langue/langue.ts';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { Apparition } from '../design/mouvement.tsx';
import type { Soiree } from '../lib/agenda.ts';
import { ImageDeSoiree } from './AfficheGeneree.tsx';
import './hero.css';

/* UNE SOIREE, ET NON PLUS UNE ADRESSE D'IMAGE : faute d'affiche, la
   banniere dessine la sienne (voir AfficheGeneree.tsx et ADR-125). */
//ms comment : An event shown in the banner
export interface AfficheHero {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : The party
  readonly soiree: Soiree;
}

//ms comment : What this component receives
interface Props {
  //ms comment : City
  readonly ville: string | null;
  //ms comment : Number of events tonight
  readonly nCeSoir: number;
  //ms comment : Number of events this weekend
  readonly nWeekend: number;
  //ms comment : Posters
  readonly affiches: readonly AfficheHero[];
  /** Le fuseau de la ville, pour l'heure ecrite sur une affiche dessinee. */
  //ms comment : Time zone
  readonly fuseau: string;
  //ms comment : Shows the events of tonight
  readonly onCeSoir: () => void;
  //ms comment : Shows the events of the weekend
  readonly onWeekend: () => void;
  //ms comment : Called to choose a city
  readonly onVille: () => void;
  //ms comment : Called when a poster is clicked
  readonly onAffiche: (id: string) => void;
  /** Vrai tant que les soirees chargent : la rangee d'affiches garde sa
      place, vide, au lieu d'arriver plus tard en poussant la page. */
  //ms comment : True while something is waiting
  readonly enAttente?: boolean;
  //ms comment : Optional custom heading replacing the default banner title on city or family event pages
  readonly titre?: string | undefined;
  //ms comment : Optional one-sentence summary replacing the default banner paragraph
  readonly phrase?: string | undefined;
  //ms comment : Marks the paragraph as the city calendar summary for readers and crawlers
  readonly estResumeVille?: boolean | undefined;
}

/* CINQ AFFICHES, ET PAS UNE DE PLUS : c'est la largeur d'une rangee droite
   sur ordinateur. Elles ne sont plus inclinees depuis ADR-089. */
//ms comment : Number of posters
const N_AFFICHES = 5;

//ms comment : The banner of the calendar
export function HeroAccueil({
  ville,
  nCeSoir,
  nWeekend,
  affiches,
  fuseau,
  onCeSoir,
  onWeekend,
  onVille,
  onAffiche,
  enAttente = false,
  titre,
  phrase,
  estResumeVille = false,
}: Props) {
  const titreAffiche = titre ?? t.heroTitre;
  return (
    <section className="hero tete-affiche" data-titre="long" aria-label={titreAffiche}>
      <AfficheDePage de="calendrier" />
      <Apparition className="hero-mots">
        <h1 className="hero-titre">{titreAffiche}</h1>
        <p className="hero-phrase" data-resume-ville={estResumeVille ? '1' : undefined}>{phrase ?? t.heroPhrase}</p>

        {/* SANS VILLE, UNE SEULE ACTION, ET C'EST LA BONNE. Un visiteur dont
            la ville n'est pas couverte, ou qui arrive sans reglage, voyait
            une page nue : c'est pourtant lui que cette banniere vise. Les
            compteurs n'ont alors rien a compter, le collage rien a montrer,
            et il reste ce qu'il faut faire d'abord, choisir sa ville. */}
        <div className="hero-actions">
          {ville ? (
            <>
              <button type="button" className="hero-bouton hero-bouton-plein" onClick={onCeSoir}>
                {t.heroCeSoir(nCeSoir)}
              </button>
              <button type="button" className="hero-bouton" onClick={onWeekend}>
                {t.heroWeekend(nWeekend)}
              </button>
              <button type="button" className="hero-ville" onClick={onVille}>
                <span className="hero-ville-nom">{ville}</span>
                <span className="hero-ville-mot">{t.heroVilleAutre}</span>
              </button>
            </>
          ) : (
            <button type="button" className="hero-bouton hero-bouton-plein" onClick={onVille}>
              {t.heroChoisirVille}
            </button>
          )}
        </div>
      </Apparition>

      {/* LA PLACE DES AFFICHES EST GARDEE PENDANT LE CHARGEMENT. Elles
          arrivaient apres les soirees et poussaient tout le calendrier vers
          le bas (decalage de mise en page mesure a 0,46 le 10 novembre
          2026). */}
      {affiches.length === 0 && enAttente && (
        <div className="hero-collage" aria-hidden="true">
          {Array.from({ length: N_AFFICHES }, (_, i) => (
            <span key={i} className="hero-affiche hero-affiche-vide" />
          ))}
        </div>
      )}
      {affiches.length > 0 && (
        <Apparition i={1} className="hero-collage" aria-label={t.heroAffiches}>
          {affiches.slice(0, N_AFFICHES).map((a) => (
            <button key={a.id} type="button" className="hero-affiche" onClick={() => onAffiche(a.id)} title={a.titre}>
              <ImageDeSoiree soiree={a.soiree} fuseau={fuseau} variante="carte" className="hero-affiche-image" />
            </button>
          ))}
        </Apparition>
      )}
    </section>
  );
}
