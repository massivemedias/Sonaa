/* SONAA STUDIO SUR L'ACCUEIL, sous l'ouverture qui porte son nom : une image,
 * et rien a lire.
 *
 * Mika, le 26 decembre 2026 : « sur la page d'accueil ya trop d'informations
 * sur Sonaa Studio, il faut un bouton en savoir plus et a ce moment la on tombe
 * sur la page de presentation de l'app ». Ses ecrans, ses 46 plugins et ses
 * affiches ne vivent donc que sur #/studio (ADR-141).
 *
 * UNE VRAIE CAPTURE : la meme session dans les quatre themes Retro du logiciel,
 * coupee en quatre (scripts/captures-studio.ts). */

import { langue, t } from '../langue/langue.ts';
import './annonce-studio.css';

export function AnnonceStudio() {
  return (
    <a className="as" href="#/studio">
      <img
        src={`${import.meta.env.BASE_URL}studio/affiches/themes-${langue}.webp`}
        alt={t.studioPage.habits.image}
        width={2200}
        height={1375}
        loading="lazy"
        decoding="async"
      />
    </a>
  );
}
