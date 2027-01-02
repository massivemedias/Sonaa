/* LES POCHETTES DE L'ACCUEIL, TIREES DE L'ATLAS.
 *
 * Les 2 388 morceaux de l'atlas ont chacun leur pochette, servie par le site
 * (public/covers, 400 px). Les tuiles des familles en piochent : de vraies pochettes de vrais morceaux, pas des images
 * d'ambiance. */

import RESUME_STYLES from '../data/resume-styles.json';

/** La pochette qui represente une famille : celle de son genre majeur le
    plus ancien, ou de son premier genre a defaut. */
//ms comment : Cover that stands for a family
export function pochetteDeLaFamille(fi: number): string | null {
  const p = RESUME_STYLES.familles[fi]?.pochette;
  if (!p) return null;
  if (p.startsWith('/') || p.startsWith('http://') || p.startsWith('https://')) return p;
  const base = import.meta.env?.BASE_URL ?? '/';
  return `${base}${p}`;
}
