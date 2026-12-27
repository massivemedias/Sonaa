/* L'état de connexion, partagé par tous les écrans de contribution.

   Un seul abonnement à onAuthStateChange pour toute l'application : chaque
   composant qui s'abonnerait de son côté rejouerait la même requête réseau
   au montage, et la fiche de genre se monte à chaque clic sur une sphère. */

import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase.ts';
import { nettoyerUrlDeRetour } from './auth.ts';

//ms comment : Who is signed in
export interface EtatSession {
  /** null quand personne n'est connecté. */
  //ms comment : Login or payment session
  readonly session: Session | null;
  /** Vrai tant qu'on ne sait pas encore : évite de faire clignoter les boutons. */
  //ms comment : True while loading
  readonly chargement: boolean;
}

//ms comment : The session shared by the whole site
let sessionPartagee: Session | null = null;
//ms comment : True once it has been read
let chargee = false;
//ms comment : Parts of the site that follow it
const abonnes = new Set<(e: EtatSession) => void>();

//ms comment : Tells everybody that it changed
function diffuser(): void {
  const etat: EtatSession = { session: sessionPartagee, chargement: !chargee };
  for (const a of abonnes) a(etat);
}

if (supabase) {
  void supabase.auth.getSession().then(({ data }) => {
    sessionPartagee = data.session;
    chargee = true;
    /* Le retour du lien magique laisse un `?code=` dans l'adresse. Il a été
       consommé par supabase-js juste au-dessus ; on l'efface maintenant pour
       qu'un rechargement ne tente pas de le rejouer. */
    nettoyerUrlDeRetour();
    diffuser();
  });

  supabase.auth.onAuthStateChange((_evenement, session) => {
    sessionPartagee = session;
    chargee = true;
    diffuser();
  });
}

//ms comment : Who is signed in, for a component
export function useSession(): EtatSession {
  //ms comment : The current session
  const [etat, setEtat] = useState<EtatSession>({
    session: sessionPartagee,
    chargement: supabase !== null && !chargee,
  });

  //ms comment : Follows the changes
  useEffect(() => {
    abonnes.add(setEtat);
    /* Une session peut être arrivée entre le premier rendu et cet effet. */
    setEtat({ session: sessionPartagee, chargement: supabase !== null && !chargee });
    return () => {
      abonnes.delete(setEtat);
    };
  }, []);

  return etat;
}

/** La session telle qu'on la connait A CET INSTANT, sans attendre. Pour ce
    qui doit decider dans un geste, comme lancer un son : une promesse
    arriverait apres le geste, et le navigateur refuserait alors le son. */
//ms comment : The session right now, without waiting
export function sessionActuelle(): Session | null {
  return sessionPartagee;
}
