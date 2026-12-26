/* LE TITRE DE SONAA STUDIO, le meme sur l'accueil et sur sa page : deux lignes
 * qui vont du premier au dernier pixel de leur colonne, le nom au plus gras,
 * l'etat au plus maigre. Voir titre-studio.css et ADR-136.
 *
 * CHAQUE LIGNE PORTE SA LARGEUR, en fois son corps, mesuree dans la police de
 * chaque theme le 25 decembre 2026 (sombre, puis Retro). La taille s'en deduit
 * en CSS, sans rien mesurer a l'ecran : le titre est juste des la premiere
 * peinture. Changer un de ces mots demande de le remesurer, au corps du
 * telephone, ou la police est un rien plus large. */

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

const NOM: Largeurs = [6.92, 7.07];
const ETATS: Record<'bientot' | 'sorti', Record<'fr' | 'en', Etat>> = {
  bientot: {
    fr: { ligne: [15.68, 17.42], morceaux: [['Bientôt disponible', [7.41, 8.07]], ['sur Mac et Windows', [8.11, 9.13]]] },
    en: { ligne: [14.02, 15.71], morceaux: [['Coming soon', [5.44, 6.04]], ['to Mac and Windows', [8.42, 9.44]]] },
  },
  sorti: {
    fr: { ligne: [7.68, 8.55], morceaux: [['Disponible sur Mac', [7.68, 8.55]]] },
    en: { ligne: [7.18, 7.71], morceaux: [['Available for Mac', [7.18, 7.71]]] },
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
