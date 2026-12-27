/* VOIR UNE POCHETTE EN GRAND.

   POURQUOI PAS UN NOUVEL ONGLET. Ouvrir l'image brute perd le contexte : on
   quitte la page, et sur telephone on revient par un bouton systeme qui
   recharge la liste et rejoue le defilement. Une couche par-dessus se ferme
   d'un geste et laisse la page exactement ou elle etait.

   TROIS FACONS DE FERMER, parce qu'on ne devine pas laquelle sera tentee :
   la touche d'echappement, un clic hors de l'image, et un bouton visible. Un
   panneau qu'on ne sait pas fermer est un panneau qui fait peur. */

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../langue/langue.ts';
/* SES STYLES VOYAGENT AVEC ELLE depuis qu'elle sert aussi au calendrier,
   qui ne charge pas sets.css. */
import './loupe.css';

//ms comment : What this component receives
interface Props {
  //ms comment : Web address
  readonly url: string;
  //ms comment : Caption
  readonly legende: string;
  //ms comment : Called when the window closes
  readonly onFermer: () => void;
}

//ms comment : A picture shown large, over the page
export function Loupe({ url, legende, onFermer }: Props) {
  //ms comment : Escape closes it, and it alone
  useEffect(() => {
    /* ECHAP NE FERME QU'ELLE. Ouverte par-dessus la fiche d'une soiree, qui
       ecoute aussi Echap, elle l'intercepte avant (phase de capture) : sans
       cela, une touche fermait l'affiche et la fiche d'un coup. */
    //ms comment : Reacts to a key of the keyboard
    const auClavier = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onFermer();
    };
    window.addEventListener('keydown', auClavier, true);
    /* LE FOND NE DEFILE PAS DERRIERE LA COUCHE. Sans cela, la molette fait
       glisser la liste sous l'image et on la retrouve ailleurs en fermant. */
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', auClavier, true);
      document.body.style.overflow = avant;
    };
  }, [onFermer]);

  /* PAR UN PORTAIL, SOUS BODY, DEPUIS ADR-089. La vignette vit dans une carte
     de mixtape, et la carte est en verre depoli : un parent qui porte un
     filtre d'arriere-plan devient le cadre de ses enfants fixes. Rendue sur
     place, la loupe se serait ouverte dans la carte et non sur l'ecran. */
  return createPortal(
    <div className="loupe" role="dialog" aria-modal="true" aria-label={legende} onClick={onFermer}>
      <button className="loupe-fermer" onClick={onFermer} aria-label={t.fermerLImage}>
        ×
      </button>
      {/* Le clic sur l'image elle-meme ne ferme pas : on veut pouvoir la
          regarder sans que le moindre geste la fasse disparaitre. */}
      <img src={url} alt={legende} onClick={(e) => e.stopPropagation()} />
    </div>,
    document.body
  );
}
