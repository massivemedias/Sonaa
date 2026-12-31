/* LA PETITE FENETRE DU SITE, une demi-affiche et une moitie creme pour ecrire :
 * s'inscrire a la beta (Prevenir.tsx) et ecrire a SONAA (Contact.tsx).
 *
 * UN VRAI <dialog> : le navigateur garde lui-meme le clavier dedans, ferme sur
 * Echap et rend le foyer au bouton. Un clic a cote ferme aussi. */

import { useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../langue/langue.ts';
import { Motif, type NomDeMotif } from './Motifs.tsx';
import './affiches.css';
import './prevenir.css';

//ms comment : Shape of an email
export const ADRESSE = /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/;

//ms comment : A small window over the page; motif = drawing of the poster, affiche = words on the poster
export function Fenetre({ titre, motif, affiche, onFermer, children }: { readonly titre: string; readonly motif: NomDeMotif; readonly affiche: ReactNode; readonly onFermer: () => void; readonly children: ReactNode }) {
  //ms comment : The element of the window
  const boite = useRef<HTMLDialogElement>(null);
  //ms comment : Opens the window and holds the page still
  useEffect(() => {
    boite.current?.showModal();
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = avant;
    };
  }, []);
  /* le fond du dialogue lui appartient : un clic sur lui est un clic a cote */
  //ms comment : A click outside closes the window
  const aCote = (e: MouseEvent): void => {
    if (e.target === boite.current) boite.current?.close();
  };
  return createPortal(
    <dialog ref={boite} className="affiches prv" aria-label={titre} onClose={onFermer} onMouseDown={aCote}>
      <div className="prv-feuille">
        <div className="aff prv-affiche" data-fond="nuit" data-vue="true" style={{ '--lettres': 5 } as CSSProperties}>
          <Motif nom={motif} haut />
          {affiche}
        </div>
        <div className="prv-mots">
          <h2>{titre}</h2>
          {children}
        </div>
        <button type="button" className="prv-fermer" onClick={() => boite.current?.close()} aria-label={t.studioPage.fenetre.fermer}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 3 17 17M17 3 3 17" />
          </svg>
        </button>
      </div>
    </dialog>,
    document.body
  );
}
