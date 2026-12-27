/* LA PETITE FENETRE « ME PREVENIR ». Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md.
 *
 * Mika, le 26 decembre 2026 : « ca ouvre une petite fenetre a l'interieur et
 * les gens peuvent mettre leur adresse courriel ».
 *
 * UN VRAI <dialog> : le navigateur garde lui-meme le clavier dedans, ferme sur
 * Echap et rend le foyer au bouton. Un clic a cote ferme aussi.
 *
 * ELLE SERT DEUX FOIS : s'inscrire, et s'en aller (#/studio/stop/<jeton>, le
 * lien de chaque envoi). S'en aller demande un clic : des messageries ouvrent
 * les liens toutes seules pour les verifier. */

import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { langue, t } from '../langue/langue.ts';
import { joursAvantLaSortie } from '../lib/studio.ts';
import type { Reponse } from '../lib/prevenir.ts';
import { Motif } from './Motifs.tsx';
import './affiches.css';
import './prevenir.css';

//ms comment : Shape of an email
const ADRESSE = /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/;

//ms comment : A small window over the page
function Fenetre({ titre, onFermer, children }: { readonly titre: string; readonly onFermer: () => void; readonly children: ReactNode }) {
  //ms comment : The element of the window
  const boite = useRef<HTMLDialogElement>(null);
  const mots = t.studioPage.fenetre;
  const jours = joursAvantLaSortie(new Date());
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
          <Motif nom="limbo" haut />
          {jours > 0 ? (
            <p>
              <strong>{jours}</strong> <span>{mots.jours(jours)}</span>
            </p>
          ) : (
            <p>
              <span>Sonaa Studio</span>
            </p>
          )}
        </div>
        <div className="prv-mots">
          <h2>{titre}</h2>
          {children}
        </div>
        <button type="button" className="prv-fermer" onClick={() => boite.current?.close()} aria-label={mots.fermer}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 3 17 17M17 3 3 17" />
          </svg>
        </button>
      </div>
    </dialog>,
    document.body
  );
}

//ms comment : Where the form is
type Etat = 'saisie' | 'envoi' | 'fait' | 'adresse' | 'echec';

//ms comment : The window to be told of the release
export function FenetrePrevenir({ onFermer }: { readonly onFermer: () => void }) {
  const mots = t.studioPage.fenetre;
  //ms comment : Email typed
  const [adresse, setAdresse] = useState('');
  //ms comment : Hidden field that only robots fill
  const [piege, setPiege] = useState('');
  //ms comment : Step of the form
  const [etat, setEtat] = useState<Etat>('saisie');
  const champ = useId();
  //ms comment : Sends the form
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const propre = adresse.trim();
    if (!ADRESSE.test(propre)) return setEtat('adresse');
    /* UN CHAMP QUE PERSONNE NE VOIT : seul un robot le remplit. */
    if (piege) return setEtat('fait');
    setEtat('envoi');
    const reponse: Reponse = await import('../lib/prevenir.ts').then((m) => m.inscrireAuStudio(propre, langue)).catch(() => 'echec' as const);
    setEtat(reponse);
  };
  if (etat === 'fait') {
    return (
      <Fenetre titre={mots.merciTitre} onFermer={onFermer}>
        <p role="status">{mots.merciTexte(adresse.trim())}</p>
      </Fenetre>
    );
  }
  const faute = etat === 'adresse' ? mots.erreurAdresse : etat === 'echec' ? mots.erreurReseau : null;
  return (
    <Fenetre titre={mots.titre} onFermer={onFermer}>
      <p>{mots.texte}</p>
      <form onSubmit={(e) => void envoyer(e)} noValidate>
        <label htmlFor={champ}>{mots.adresse}</label>
        <div className="prv-ligne">
          <input
            id={champ}
            className="prv-champ"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            autoFocus
            maxLength={254}
            value={adresse}
            aria-invalid={etat === 'adresse' || undefined}
            aria-describedby={`${champ}-faute ${champ}-accord`}
            onChange={(e) => {
              setAdresse(e.target.value);
              if (faute) setEtat('saisie');
            }}
          />
          <button type="submit" className="prv-envoyer" disabled={etat === 'envoi'}>
            {etat === 'envoi' ? mots.envoi : mots.bouton}
          </button>
        </div>
        <input className="prv-piege" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" value={piege} onChange={(e) => setPiege(e.target.value)} />
        <p id={`${champ}-faute`} className="prv-faute" role="alert">
          {faute}
        </p>
        <p id={`${champ}-accord`} className="prv-accord">
          {mots.accord} <a href="#/confidentialite">{t.confidentialiteTitre}</a>
        </p>
      </form>
    </Fenetre>
  );
}

/** Ce qu'ouvre le lien de chaque envoi. */
//ms comment : The window to leave the list
export function FenetreStop({ jeton, onFermer }: { readonly jeton: string; readonly onFermer: () => void }) {
  const mots = t.studioPage.fenetre;
  //ms comment : Step of the form
  const [etat, setEtat] = useState<Etat>('saisie');
  //ms comment : Leaves the list
  const partir = (): void => {
    setEtat('envoi');
    void import('../lib/prevenir.ts')
      .then((m) => m.desabonnerDuStudio(jeton))
      .catch(() => 'echec' as const)
      .then(setEtat);
  };
  return (
    <Fenetre titre={etat === 'fait' ? mots.stopFait : mots.stopTitre} onFermer={onFermer}>
      <p role="status">{etat === 'fait' ? mots.stopFaitTexte : etat === 'echec' ? mots.erreurReseau : mots.stopTexte}</p>
      {etat !== 'fait' && (
        <button type="button" className="prv-envoyer" disabled={etat === 'envoi'} onClick={partir}>
          {etat === 'envoi' ? mots.envoi : mots.stopBouton}
        </button>
      )}
    </Fenetre>
  );
}
