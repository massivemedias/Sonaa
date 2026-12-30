/* LA PETITE FENETRE « S'INSCRIRE A LA BETA ». Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md et
 * docs/adr/ADR-149-la-beta-cree-le-compte.md.
 *
 * Mika, le 26 decembre 2026 : « ca ouvre une petite fenetre a l'interieur et
 * les gens peuvent mettre leur adresse courriel ». Puis le 29 : « le bouton
 * s'inscrire a la beta ca doit etre comme s'inscrire sur le site ». Elle cree
 * donc le compte ET met l'adresse sur la liste, d'un seul geste.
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
import { MOT_DE_PASSE_MIN, connexionGoogle } from '../lib/auth.ts';
import { googlePossible, memoriserBeta } from '../lib/beta-studio.ts';
import { ancreCourante } from '../lib/chemins.ts';
import type { Reponse } from '../lib/prevenir.ts';
import { useSession } from '../lib/useSession.ts';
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

//ms comment : The window to sign up for the beta; retour: back from Google, sign up at once
export function FenetrePrevenir({ onFermer, retour = false }: { readonly onFermer: () => void; readonly retour?: boolean }) {
  const mots = t.studioPage.fenetre;
  const { session } = useSession();
  //ms comment : Email typed
  const [adresse, setAdresse] = useState('');
  //ms comment : Password typed
  const [motDePasse, setMotDePasse] = useState('');
  //ms comment : Hidden field that only robots fill
  const [piege, setPiege] = useState('');
  //ms comment : Step of the form
  const [etat, setEtat] = useState<Etat>(retour ? 'envoi' : 'saisie');
  //ms comment : What went wrong, in words
  const [faute, setFaute] = useState<string | null>(null);
  //ms comment : Sentence shown once it is done
  const [merci, setMerci] = useState('');
  //ms comment : True once the form was sent, so the account just made does not change the form
  const parFormulaire = useRef(false);
  const champ = useId();
  const connecte = parFormulaire.current ? null : (session?.user.email ?? null);

  //ms comment : Shows what went wrong and gives the form back
  const rater = (mot: string): void => {
    setFaute(mot);
    setEtat('saisie');
  };
  //ms comment : Shows the last screen
  const finir = (mot: string): void => {
    setMerci(mot);
    setEtat('fait');
  };
  //ms comment : Signs up someone who already has an open account
  const inscrireLeCompte = async (courriel: string): Promise<void> => {
    setFaute(null);
    setEtat('envoi');
    const reponse: Reponse = await import('../lib/prevenir.ts').then((m) => m.inscrireAuStudio(courriel, langue)).catch(() => 'echec' as const);
    if (reponse === 'fait') finir(mots.merciTexte(courriel));
    else rater(reponse === 'adresse' ? mots.erreurAdresse : mots.erreurReseau);
  };
  /* LE RETOUR DE GOOGLE : l'accord a ete donne avant de partir, sous la meme
     phrase. Rien a redemander. */
  //ms comment : Back from Google, joins the list without another click
  useEffect(() => {
    if (retour && connecte) void inscrireLeCompte(connecte);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //ms comment : Sends the form
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const propre = adresse.trim();
    if (!ADRESSE.test(propre)) return rater(mots.erreurAdresse);
    if (motDePasse.length < MOT_DE_PASSE_MIN) return rater(t.motDePasseTropCourt(MOT_DE_PASSE_MIN));
    /* UN CHAMP QUE PERSONNE NE VOIT : seul un robot le remplit. */
    if (piege) return finir(mots.merciTexte(propre));
    parFormulaire.current = true;
    setFaute(null);
    setEtat('envoi');
    const r = await import('../lib/prevenir.ts').then((m) => m.inscrireALaBeta(propre, motDePasse, langue)).catch(() => ({ etat: 'echec' }) as const);
    if (r.etat === 'fait') return finir(r.compte === 'deja' ? mots.merciDeja(propre) : mots.merciTexte(propre));
    parFormulaire.current = false;
    rater(r.etat === 'adresse' ? mots.erreurAdresse : (('message' in r && r.message) || mots.erreurReseau));
  };
  //ms comment : Leaves for Google, and comes back to this same page
  const parGoogle = async (): Promise<void> => {
    setFaute(null);
    memoriserBeta();
    const r = await connexionGoogle({ route: ancreCourante() || '#/' });
    if (!r.ok) setFaute(r.message);
  };

  if (etat === 'fait') {
    return (
      <Fenetre titre={mots.merciTitre} onFermer={onFermer}>
        <p role="status">{merci}</p>
      </Fenetre>
    );
  }
  const occupe = etat === 'envoi';
  //ms comment : The sentence of agreement and the error, the same in both forms
  const bas = (
    <>
      <p id={`${champ}-faute`} className="prv-faute" role="alert">
        {faute}
      </p>
      <p id={`${champ}-accord`} className="prv-accord">
        {mots.accord} <a href="#/confidentialite">{t.confidentialiteTitre}</a>
      </p>
    </>
  );
  if (connecte) {
    return (
      <Fenetre titre={mots.titre} onFermer={onFermer}>
        <p>{mots.dejaConnecte(connecte)}</p>
        <button type="button" className="prv-envoyer" disabled={occupe} aria-describedby={`${champ}-accord`} onClick={() => void inscrireLeCompte(connecte)}>
          {occupe ? mots.envoi : mots.bouton}
        </button>
        {bas}
      </Fenetre>
    );
  }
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
            aria-describedby={`${champ}-faute ${champ}-accord`}
            onChange={(e) => {
              setAdresse(e.target.value);
              setFaute(null);
            }}
          />
        </div>
        <label htmlFor={`${champ}-mdp`}>{mots.motDePasse(MOT_DE_PASSE_MIN)}</label>
        <div className="prv-ligne">
          <input
            id={`${champ}-mdp`}
            className="prv-champ"
            type="password"
            name="password"
            autoComplete="new-password"
            value={motDePasse}
            aria-describedby={`${champ}-faute`}
            onChange={(e) => {
              setMotDePasse(e.target.value);
              setFaute(null);
            }}
          />
        </div>
        <input className="prv-piege" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" value={piege} onChange={(e) => setPiege(e.target.value)} />
        <div className="prv-gestes">
          <button type="submit" className="prv-envoyer" disabled={occupe}>
            {occupe ? mots.envoi : mots.bouton}
          </button>
          {googlePossible(navigator.userAgent) && (
            <button type="button" className="prv-autre" disabled={occupe} onClick={() => void parGoogle()}>
              {t.continuerGoogle}
            </button>
          )}
        </div>
        {bas}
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
