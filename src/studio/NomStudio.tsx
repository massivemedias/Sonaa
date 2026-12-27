/* LE NOM DE SONAA STUDIO, avec son logo : la calligraphie de la barre et de
 * l'icone du logiciel, puis « Studio » dans la police des titres. Mika, le
 * 25 decembre 2026 : « et met le logo originale Sonaa Studio », puis, le meme
 * soir, ce logo epaissi partout (ADR-137).
 *
 * LE LOGO N'EST JAMAIS REDESSINE NI RECADRE : c'est public/brand/sonaa-logo.png,
 * en masque, donc a l'encre de ce qui l'entoure, noir sur l'aplat, creme sur la
 * nuit. Voir nom-studio.css. */

import './nom-studio.css';

//ms comment : The name of the app, with its ribbon
export function NomStudio() {
  return (
    <span className="nst">
      <span className="nst-lu">Sonaa </span>
      <span className="nst-logo" aria-hidden="true" />
      <span className="nst-mot">Studio</span>
    </span>
  );
}
