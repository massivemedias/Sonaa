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
 * et le meme jour, le 2 janvier : Drum Box se reconstruit, et l'attente sert. */

import type { CSSProperties } from 'react';
import { langue } from '../langue/langue.ts';
import { NOM_STUDIO, TELECHARGEMENT_STUDIO } from '../lib/studio.ts';
import './nom-studio.css';
import './titre-studio.css';

type Largeurs = readonly [sombre: number, retro: number];
interface Etat {
  /** La ligne entiere, sur ordinateur. */
  readonly ligne: Largeurs;
  /** Au telephone, une ligne par morceau. */
  readonly morceaux: readonly (readonly [string, Largeurs])[];
}

const ETATS: Record<'bientot' | 'sorti', Record<'fr' | 'en', Etat>> = {
  bientot: {
    fr: { ligne: [20.8, 26.05], morceaux: [['Bêta gratuite le 2 janvier', [10.11, 12.6]], ['sur Mac, Windows bientôt', [10.52, 13.22]]] },
    en: { ligne: [18.96, 23.53], morceaux: [['Free beta on January 2', [9.03, 11.6]], ['for Mac, Windows soon', [9.75, 11.72]]] },
  },
  sorti: {
    fr: { ligne: [8.76, 10.9], morceaux: [['Bêta gratuite sur Mac', [8.76, 10.9]]] },
    en: { ligne: [7.15, 8.73], morceaux: [['Free beta for Mac', [7.15, 8.73]]] },
  },
};

const largeurs = ([sombre, retro]: Largeurs): CSSProperties => ({ '--ts-l': sombre, '--ts-l-retro': retro }) as CSSProperties;

export function TitreStudio({ niveau, id }: { readonly niveau: 1 | 2; readonly id?: string }) {
  const Titre = niveau === 1 ? 'h1' : 'h2';
  const etat = ETATS[TELECHARGEMENT_STUDIO ? 'sorti' : 'bientot'][langue];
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
