/* LE TITRE DE SONAA STUDIO, le meme sur l'accueil et sur sa page : deux lignes
 * qui vont du premier au dernier pixel de leur colonne, le nom et l'etat. Voir titre-studio.css et ADR-136.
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

const NOM: Largeurs = [6.92, 7.04];
const ETATS: Record<'bientot' | 'sorti', Record<'fr' | 'en', Etat>> = {
  bientot: {
    fr: { ligne: [15.68, 19.85], morceaux: [['Bientôt disponible', [7.41, 9.39]], ['sur Mac et Windows', [8.11, 10.21]]] },
    en: { ligne: [14.02, 17.26], morceaux: [['Coming soon', [5.44, 6.53]], ['to Mac and Windows', [8.42, 10.49]]] },
  },
  sorti: {
    fr: { ligne: [7.68, 9.67], morceaux: [['Disponible sur Mac', [7.68, 9.67]]] },
    en: { ligne: [7.18, 8.82], morceaux: [['Available for Mac', [7.18, 8.82]]] },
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
