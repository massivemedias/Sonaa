/* LE TITRE DE SONAA STUDIO, le meme sur l'accueil et sur sa page : son logo
 * (ADR-140), puis l'etat, qui va du premier au dernier pixel de sa colonne.
 * Voir titre-studio.css et ADR-136.
 *
 * CHAQUE LIGNE PORTE SA LARGEUR, en fois son corps, mesuree dans la police de
 * chaque theme le 25 decembre 2026 (sombre, puis Retro). La taille s'en deduit
 * en CSS, sans rien mesurer a l'ecran : le titre est juste des la premiere
 * peinture. Changer un de ces mots demande de le remesurer, au corps du
 * telephone, ou la police est un rien plus large.
 *
 * LA DATE ET LE PRIX sont de Mika, le 26 decembre 2026 : « release le 1er
 * janvier, gratuitement, version beta », puis « Mac le 1er, Windows plus tard »,
 * le meme jour, le 2 janvier : Drum Box se reconstruit, et l'attente sert ; puis
 * « Sur windows Aussi le 2!! ». */

import type { CSSProperties } from 'react';
import { langue } from '../langue/langue.ts';
import { NOM_STUDIO } from '../lib/studio.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import './nom-studio.css';
import './titre-studio.css';

//ms comment : Width of a text, in the dark theme then in the retro one
type Largeurs = readonly [sombre: number, retro: number];
//ms comment : The current state
interface Etat {
  /** La ligne entiere, sur ordinateur. */
  //ms comment : Line number
  readonly ligne: Largeurs;
  /** Au telephone, une ligne par morceau. */
  //ms comment : Number of pieces
  readonly morceaux: readonly (readonly [string, Largeurs])[];
}

//ms comment : The sentences of the title and their widths
const ETATS: Record<'bientot' | 'sorti', Record<'fr' | 'en', Etat>> = {
  bientot: {
    fr: { ligne: [18.43, 23.03], morceaux: [['Bêta gratuite le 2 janvier', [10.11, 12.6]], ['sur Mac et Windows', [8.15, 10.2]]] },
    en: { ligne: [18.17, 22.77], morceaux: [['Free beta on January 2', [9.03, 11.6]], ['for Mac and Windows', [8.96, 10.96]]] },
  },
  sorti: {
    fr: { ligne: [13.7, 17.14], morceaux: [['Bêta gratuite', [5.37, 6.73]], ['sur Mac et Windows', [8.15, 10.2]]] },
    en: { ligne: [12.9, 15.87], morceaux: [['Free beta', [3.83, 4.7]], ['for Mac and Windows', [8.96, 10.96]]] },
  },
};

//ms comment : Gives those widths to the style sheet
const largeurs = ([sombre, retro]: Largeurs): CSSProperties => ({ '--ts-l': sombre, '--ts-l-retro': retro }) as CSSProperties;

//ms comment : The big title
export function TitreStudio({ niveau, id }: { readonly niveau: 1 | 2; readonly id?: string }) {
  const Titre = niveau === 1 ? 'h1' : 'h2';
  const etat = ETATS[useSortieStudio() ? 'sorti' : 'bientot'][langue];
  return (
    <div className="stt">
      <Titre className="stt-titre" id={id}>
        <span className="nst-lu">{NOM_STUDIO}, </span>
        <span className="stt-logo" aria-hidden="true" />
        <span className="stt-etat" style={largeurs(etat.ligne)}>
          {etat.morceaux.map(([mots, l], i) => (
            <span key={mots}>
              {i > 0 && ' '}
              <span className="stt-morceau" style={largeurs(l)}>
                {mots}
              </span>
            </span>
          ))}
        </span>
      </Titre>
    </div>
  );
}
