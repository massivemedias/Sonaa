/* SONAA STUDIO SUR L'ACCUEIL, sous l'ouverture qui porte son nom : une image,
 * et rien a lire.
 *
 * Mika, le 26 decembre 2026 : « sur la page d'accueil ya trop d'informations
 * sur Sonaa Studio, il faut un bouton en savoir plus et a ce moment la on tombe
 * sur la page de presentation de l'app ». Ses ecrans, ses 46 plugins et ses
 * affiches ne vivent donc que sur #/studio (ADR-141).
 *
 * UN SEUL THEME, LA FENETRE TELLE QU'ELLE EST : la meme session coupee en
 * biais dans quatre themes etait jolie, mais on croyait que le logiciel
 * ressemblait a ca (Mika, le meme jour : « ca induit en erreur »). */

import { Ecran } from '../studio/Ecran.tsx';
import './annonce-studio.css';

//ms comment : The banner that leads to Sonaa Studio
export function AnnonceStudio() {
  return (
    <a className="as" href="#/studio">
      <Ecran ecran="live" />
    </a>
  );
}
