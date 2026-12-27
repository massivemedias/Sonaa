/* LE RUBAN QUI SERPENTE : les sept bandes de l'accueil entrent par la gauche,
 * montent derriere une fenetre, et sortent par la droite. Voir ruban.css.
 *
 * Mika, le 25 decembre 2026, devant l'accueil en Retro puis l'annonce de Sonaa
 * Studio sur un aplat jaune : « pourquoi tu continues pas dans un trip de
 * l'image 1 ». */

import type { CSSProperties } from 'react';
import './ruban.css';

//ms comment : The ribbon of seven bands
export function Ruban() {
  return (
    <div className="ruban" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <i key={n} style={{ '--n': n } as CSSProperties} />
      ))}
    </div>
  );
}
