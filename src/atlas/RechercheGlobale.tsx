/* LA RECHERCHE, LA MEME PARTOUT, OUVERTE PAR LA LOUPE DU COIN HAUT DROIT.

   Elle vivait dans l'atlas, puis Parcourir avait la sienne, dans son
   en-tete, et les autres pages n'en avaient pas. Mika, le 9 septembre
   2026 : « le bouton Recherche du header doit se retrouver partout sur le
   site, toujours au meme endroit ». La loupe est donc dans la boite du
   coin (AuthButton), presente sur toutes les pages, et c'est cette couche,
   rendue hors des routes dans App, qui ouvre la recherche.

   Un genre choisi mene a sa fiche dans Parcourir, d'ou qu'on vienne. */

import { lazy, Suspense, useEffect, useState } from 'react';

//ms comment : The search window, loaded only when opened
const SearchOverlay = lazy(() =>
  import('./SearchOverlay.tsx').then((m) => ({ default: m.SearchOverlay }))
);

//ms comment : Signal that opens the search
export const EVENEMENT_RECHERCHE = 'sonaa:recherche';

//ms comment : The search, on every page
export function RechercheGlobale() {
  //ms comment : True when the search is open
  const [ouverte, setOuverte] = useState(false);
  //ms comment : Listens to the signal
  useEffect(() => {
    //ms comment : Opens the search
    const ouvrir = (): void => setOuverte(true);
    window.addEventListener(EVENEMENT_RECHERCHE, ouvrir);
    return () => window.removeEventListener(EVENEMENT_RECHERCHE, ouvrir);
  }, []);
  if (!ouverte) return null;
  //ms comment : Goes to a style
  const versGenre = (fi: number, gl: number): void => {
    window.location.hash = `#/parcourir/${fi}/${gl}`;
    setOuverte(false);
  };
  //ms comment : Goes to a family
  const versFamille = (fi: number): void => {
    window.location.hash = `#/parcourir/${fi}`;
    setOuverte(false);
  };
  return (
    <Suspense fallback={null}>
      <SearchOverlay
        onPick={versGenre}
        onListen={versGenre}
        onFamille={versFamille}
        onClose={() => setOuverte(false)}
      />
    </Suspense>
  );
}
