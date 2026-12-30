/* L'INSCRIPTION A LA BETA PAR GOOGLE, MISE DE COTE LE TEMPS DE L'ALLER-RETOUR.
 * Voir docs/adr/ADR-149-la-beta-cree-le-compte.md.
 *
 * Google fait quitter la page. Ce qui dit « cette personne s'inscrivait a la
 * beta » s'ecrit donc avant le depart, et se lit une seule fois au retour.
 *
 * Ce module ne tire pas Supabase : le bouton de la page le lit au montage. */

//ms comment : Where the unfinished sign-up is kept in the browser
const CLE_BETA = 'sonaa-beta-studio';
//ms comment : After this time it is forgotten, in milliseconds
const DUREE_BETA = 60 * 60 * 1000;

//ms comment : Remembers that the visitor is signing up for the beta
export function memoriserBeta(): void {
  try {
    localStorage.setItem(CLE_BETA, String(Date.now()));
  } catch {
    /* navigation privee : le compte se cree quand meme, il restera un clic */
  }
}

//ms comment : Reads the unfinished sign-up once, and erases it
export function reprendreBeta(): boolean {
  try {
    const quand = Number(localStorage.getItem(CLE_BETA));
    localStorage.removeItem(CLE_BETA);
    return quand > 0 && Date.now() - quand < DUREE_BETA;
  } catch {
    return false;
  }
}

/* GOOGLE REFUSE DE CONNECTER DANS LE NAVIGATEUR INTERNE DE FACEBOOK ET
   D'INSTAGRAM (« disallowed_useragent »). La publicite du Studio y vit : le
   bouton Google y menerait a une page d'erreur, il ne s'y montre donc pas. */
//ms comment : Whether Google accepts to sign in from this browser
export const googlePossible = (agent: string): boolean => !/FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(agent);
