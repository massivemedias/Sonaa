/* The contact form: a button, and the small window it opens. The message goes
 * to the gateway (worker, api/contact), which emails it to the owner. Same
 * window as the beta sign-up (prevenir.css), without its poster. */

import { useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { t } from '../langue/langue.ts';
import '../studio/prevenir.css';
import './contact.css';

//ms comment : Address of the gateway that sends the email
const ENVOI = 'https://sonaa-sets.massivemedias.workers.dev/api/contact';
//ms comment : Shape of an email
const ADRESSE = /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/;

//ms comment : The small window with the form
function FenetreContact({ onFermer }: { readonly onFermer: () => void }) {
  const mots = t.contact;
  const champ = useId();
  //ms comment : The element of the window
  const boite = useRef<HTMLDialogElement | null>(null);
  //ms comment : Text typed
  const [message, setMessage] = useState('');
  //ms comment : Email typed
  const [courriel, setCourriel] = useState('');
  //ms comment : Hidden field that only robots fill
  const [piege, setPiege] = useState('');
  //ms comment : Step of the form
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fait'>('saisie');
  //ms comment : What went wrong, in words
  const [faute, setFaute] = useState<string | null>(null);

  //ms comment : Opens the window as soon as it exists
  const ouvrir = (el: HTMLDialogElement | null): void => {
    boite.current = el;
    if (el && !el.open) el.showModal();
  };
  //ms comment : A click outside closes the window
  const aCote = (e: MouseEvent): void => {
    if (e.target === boite.current) boite.current?.close();
  };
  //ms comment : Sends the message
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (message.trim().length < 3) return setFaute(mots.vide);
    if (courriel.trim() && !ADRESSE.test(courriel.trim())) return setFaute(mots.mauvaiseAdresse);
    setFaute(null);
    setEtat('envoi');
    const code = await fetch(ENVOI, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message, courriel, piege, page: window.location.pathname + window.location.hash.split('?')[0] }),
    }).then((r) => r.status, () => 0);
    if (code === 200) return setEtat('fait');
    setFaute(code === 429 ? mots.tropSouvent : mots.echec);
    setEtat('saisie');
  };

  return createPortal(
    <dialog ref={ouvrir} className="prv ct" aria-label={mots.titre} onClose={onFermer} onMouseDown={aCote}>
      <div className="prv-mots">
        <h2>{etat === 'fait' ? mots.fait : mots.titre}</h2>
        {etat === 'fait' ? (
          <p role="status">{mots.faitTexte}</p>
        ) : (
          <>
            <p>{mots.texte}</p>
            <form onSubmit={(e) => void envoyer(e)} noValidate>
              <label htmlFor={champ}>{mots.message}</label>
              <textarea id={champ} className="ct-champ" rows={6} maxLength={4000} autoFocus value={message} onChange={(e) => setMessage(e.target.value)} />
              <label htmlFor={`${champ}-courriel`}>{mots.adresse}</label>
              <input id={`${champ}-courriel`} className="ct-champ" type="email" autoComplete="email" maxLength={254} value={courriel} onChange={(e) => setCourriel(e.target.value)} />
              <input className="prv-piege" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" value={piege} onChange={(e) => setPiege(e.target.value)} />
              <div className="prv-gestes">
                <button type="submit" className="prv-envoyer" disabled={etat === 'envoi'}>
                  {etat === 'envoi' ? mots.envoi : mots.envoyer}
                </button>
              </div>
              <p className="prv-faute" role="alert">
                {faute}
              </p>
              <p className="prv-accord">
                {mots.accord} <a href="#/confidentialite" onClick={() => boite.current?.close()}>{t.confidentialiteTitre}</a>
              </p>
            </form>
          </>
        )}
      </div>
      <button type="button" className="prv-fermer" onClick={() => boite.current?.close()} aria-label={mots.fermer}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 3 17 17M17 3 3 17" />
        </svg>
      </button>
    </dialog>,
    document.body
  );
}

//ms comment : A button that opens the contact form
export function BoutonContact({ className, children }: { readonly className?: string; readonly children: ReactNode }) {
  //ms comment : True while the window is open
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOuvert(true)}>
        {children}
      </button>
      {ouvert && <FenetreContact onFermer={() => setOuvert(false)} />}
    </>
  );
}
