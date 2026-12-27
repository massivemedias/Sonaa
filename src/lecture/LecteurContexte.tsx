/* LE LECTEUR DES GENRES, MONTE UNE FOIS, HORS DES PAGES.
 *
 * Mika, le 23 septembre 2026 : « un seul element audio persistant, monte
 * hors de la page de genre, pour que la navigation interne ne coupe pas la
 * lecture ». Jusque-la, `useLecteur` vivait dans ParcourirView : quitter
 * /styles/ demontait la vue, donc l'iframe YouTube, donc le son. Mesure
 * avant la correction : un morceau lance sur Detroit Techno s'arretait au
 * premier clic vers les news.
 *
 * Le crochet vit ici, dans un fournisseur pose dans App, et la vue des
 * genres le lit par le contexte. L'iframe n'est construite qu'a la premiere
 * page de genre visitee (`demanderPrechargement`), jamais avant : quelqu'un
 * qui lit le calendrier ne charge pas l'API YouTube. Une fois construite,
 * elle ne se detruit qu'avec l'application.
 *
 * CE QUE LE CONTEXTE AJOUTE AU CROCHET : la liste en cours de lecture. Le
 * crochet ne connait que l'index ; la barre du bas, hors de la page, a
 * besoin du morceau lui-meme pour ecrire son titre et sa pochette. */

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Track } from '../atlas/structures.ts';
import { useLecteur } from './useLecteur.ts';

//ms comment : What the player gives
type Crochet = ReturnType<typeof useLecteur>;

//ms comment : The player shared by the whole site
export interface LecteurPartage extends Crochet {
  /** La liste passee au dernier `jouer`, et le morceau que l'index designe. */
  //ms comment : List that plays
  readonly liste: readonly Track[];
  //ms comment : Track that plays
  readonly pisteCourante: Track | null;
  /** A appeler en entrant sur une page de genre : construit l'iframe une fois. */
  //ms comment : Prepares the player before the first click
  readonly demanderPrechargement: () => void;
  /** Met en pause et retire la barre du bas. */
  //ms comment : Stops the sound
  readonly arreter: () => void;
}

//ms comment : Carries the player down to the pages
const Contexte = createContext<LecteurPartage | null>(null);

//ms comment : Gives the player to the whole site
export function LecteurProvider({ children }: { children: ReactNode }) {
  //ms comment : True when the player must be prepared
  const [precharger, setPrecharger] = useState(false);
  //ms comment : List that plays
  const [liste, setListe] = useState<readonly Track[]>([]);
  //ms comment : True when the player was closed
  const [retire, setRetire] = useState(false);
  const crochet = useLecteur({ precharger });

  //ms comment : Plays a list from a track
  const jouer = useCallback<Crochet['jouer']>(
    (tracks, index, listeId) => {
      setListe(tracks);
      setRetire(false);
      crochet.jouer(tracks, index, listeId);
    },
    [crochet.jouer]
  );

  //ms comment : Prepares the player
  const demanderPrechargement = useCallback(() => setPrecharger(true), []);

  //ms comment : Closes the player
  const arreter = useCallback(() => {
    if (crochet.lecture.etat === 'joue' || crochet.lecture.etat === 'chargement') crochet.basculer();
    setRetire(true);
  }, [crochet.lecture.etat, crochet.basculer]);

  //ms comment : What the pages receive
  const valeur = useMemo<LecteurPartage>(
    () => ({
      ...crochet,
      jouer,
      liste,
      pisteCourante: retire ? null : (liste[crochet.lecture.index] ?? null),
      demanderPrechargement,
      arreter,
    }),
    [crochet, jouer, liste, retire, demanderPrechargement, arreter]
  );

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

//ms comment : Gives the player to a page
export function useLecteurPartage(): LecteurPartage {
  const v = useContext(Contexte);
  if (!v) throw new Error('useLecteurPartage hors de LecteurProvider');
  return v;
}
