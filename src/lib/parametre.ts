/* UN REGLAGE LU DANS L'ADRESSE. Les sous-menus de la barre du haut menent a
 * une page deja reglee : #/clubs?type=festival, #/news?rayon=djing,
 * #/calendrier?quand=weekend. Le site route sur l'ancre, donc le parametre vit
 * APRES le croisillon, comme la ville (voir villes.ts).
 *
 * LA PAGE PEUT DEJA ETRE OUVERTE : elle ecoute donc l'adresse, et une valeur
 * absente ou inconnue ne touche a rien. Le visiteur qui a change le reglage a
 * la main garde le sien tant qu'il ne repasse pas par le menu. */

import { useEffect, useRef } from 'react';

//ms comment : Cuts an anchor into the page and its settings
const separer = (ancre: string): readonly [base: string, reglages: URLSearchParams] => {
  const i = ancre.indexOf('?');
  return i < 0 ? [ancre, new URLSearchParams()] : [ancre.slice(0, i), new URLSearchParams(ancre.slice(i + 1))];
};

//ms comment : Reads a setting in the address
export function parametreDuLien<T extends string>(nom: string, permis: readonly T[]): T | null {
  const v = separer(window.location.hash)[1].get(nom);
  return permis.find((p) => p === v) ?? null;
}

/** Appelle `suivre` quand l'adresse demande un reglage, et avec null quand on
    revient a la meme page sans lui : « News », apres « DJing », remontre tout.
    La valeur de depart se lit au montage avec `parametreDuLien`. */
//ms comment : Follows a setting of the address
export function useParametreDuLien<T extends string>(nom: string, permis: readonly T[], suivre: (v: T | null) => void): void {
  //ms comment : The latest values, read by the listener
  const dernier = useRef({ permis, suivre });
  dernier.current = { permis, suivre };
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
    const lire = (e: HashChangeEvent): void => {
      const v = parametreDuLien(nom, dernier.current.permis);
      if (v) {
        dernier.current.suivre(v);
        return;
      }
      const [base] = separer(window.location.hash);
      const [baseAvant, avant] = separer(e.oldURL.slice(e.oldURL.indexOf('#')));
      if (base === baseAvant && avant.has(nom)) dernier.current.suivre(null);
    };
    window.addEventListener('hashchange', lire);
    return () => window.removeEventListener('hashchange', lire);
  }, [nom]);
}
