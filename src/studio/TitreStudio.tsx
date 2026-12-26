/* LE TITRE DE SONAA STUDIO, le meme sur l'accueil et sur sa page : deux lignes
 * qui vont du premier au dernier pixel de leur colonne, le nom et l'etat. Voir titre-studio.css et ADR-136.
 *
 * CHAQUE LIGNE PORTE SA LARGEUR, en fois son corps, mesuree dans la police de
 * chaque theme le 25 decembre 2026 (sombre, puis Retro). La taille s'en deduit
 * en CSS, sans rien mesurer a l'ecran : le titre est juste des la premiere
 * peinture. Changer un de ces mots demande de le remesurer, au corps du
 * telephone, ou la police est un rien plus large.
 *
 * LA DATE ET LE PRIX sont de Mika, le 26 decembre 2026 : « release le 1er
 * janvier, gratuitement, version beta », puis « Mac le 1er, Windows plus tard ». */

import type { CSSProperties } from 'react';
import { langue } from '../langue/langue.ts';
import { TELECHARGEMENT_STUDIO } from '../lib/studio.ts';
import { NomStudio } from './NomStudio.tsx';
import './titre-studio.css';

type Largeurs = readonly [sombre: number, retro: number];
interface Etat {
  /** La ligne entiere, sur ordinateur. */
  readonly ligne: Largeurs;
  /** Au telephone, une ligne par morceau. */
  readonly morceaux: readonly (readonly [string, Largeurs])[];
}

const NOM: Largeurs = [6.92, 7.04];
const ETATS: Record<'bientot' | 'sorti', Record<'fr' | 'en', Etat>> = {
  bientot: {
    fr: { ligne: [21.6, 27.1], morceaux: [['Bêta gratuite le 1er janvier', [10.88, 13.68]], ['sur Mac, Windows bientôt', [10.52, 13.22]]] },
    en: { ligne: [18.86, 23.53], morceaux: [['Free beta on January 1', [8.92, 11.6]], ['for Mac, Windows soon', [9.75, 11.72]]] },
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
        <span className="stt-nom" style={largeurs(NOM)}>
          <NomStudio />
        </span>{' '}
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
