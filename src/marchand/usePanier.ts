/* LE PANIER, VU PAR REACT. Le magasin (panier-store.ts) ne connait pas React
 * et se teste sans lui ; ce crochet est le seul point ou les deux se
 * rencontrent. Il relit le panier a chaque evenement, et rien d'autre ne doit
 * lire `localStorage` directement. */

import { useEffect, useState } from 'react';
import { EVENEMENT_PANIER, compterLePanier, lirePanier, type ArticlePanier } from './panier-store.ts';

//ms comment : The cart, for a component
export function usePanier(): readonly ArticlePanier[] {
  //ms comment : The lines of the cart
  const [articles, setArticles] = useState<readonly ArticlePanier[]>(() => lirePanier());
  //ms comment : Follows the changes of the cart
  useEffect(() => {
    //ms comment : Reads the cart again
    const relire = (): void => setArticles(lirePanier());
    window.addEventListener(EVENEMENT_PANIER, relire);
    /* UN AUTRE ONGLET COMPTE AUSSI. `storage` ne se declenche que dans les
       autres onglets, jamais dans celui qui ecrit : les deux ecoutes ne font
       donc pas double emploi. */
    window.addEventListener('storage', relire);
    return () => {
      window.removeEventListener(EVENEMENT_PANIER, relire);
      window.removeEventListener('storage', relire);
    };
  }, []);
  return articles;
}

/** Le nombre porte par le badge. Zero quand le panier est vide. */
//ms comment : Number of things in the cart, for a component
export function useCompteDuPanier(): number {
  return compterLePanier(usePanier());
}
