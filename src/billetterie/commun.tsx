/* CE QUE LES PAGES DE LA BILLETTERIE PARTAGENT : les formats et le code QR. */

import { useMemo } from 'react';
import { langue, t } from '../langue/langue.ts';
import { dollars } from '../lib/billetterie.ts';
import { matriceQR } from '../lib/qr.ts';

//ms comment : Language used to write dates and prices
export const LOCALE = langue === 'en' ? 'en-CA' : 'fr-CA';
//ms comment : Writes a price
export const argent = (cents: number): string => dollars(cents, LOCALE);
//ms comment : Writes a full date
export const dateLongue = (iso: string): string =>
  new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Toronto' }).format(new Date(iso));
//ms comment : Writes a time
export const heure = (iso: string): string => new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

//ms comment : Turns a QR code into a drawing
const cheminQR = (m: boolean[][]): string => m.flatMap((ligne, y) => ligne.map((v, x) => (v ? `M${x + 4} ${y + 4}h1v1h-1z` : ''))).join('');

/** Le code QR en fichier SVG, pour l'affiche de l'organisateur. */
//ms comment : The QR code as an SVG file
export function svgDuQR(texte: string): string {
  const m = matriceQR(texte);
  const n = m.length + 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * 24}" height="${n * 24}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${cheminQR(m)}" fill="#000"/></svg>`;
}

/** Le code QR en SVG, noir sur blanc quel que soit le theme : un lecteur
    lit mal un code inverse. */
//ms comment : The QR code on the page, black on white
export function CodeQR({ texte }: { texte: string }) {
  //ms comment : The squares of the code
  const m = useMemo(() => matriceQR(texte), [texte]);
  const n = m.length + 8;
  const d = cheminQR(m);
  return (
    <svg className="bil-qr" viewBox={`0 0 ${n} ${n}`} role="img" aria-label={t.bil.billetQr} shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}
