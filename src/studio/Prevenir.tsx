/* LA PETITE FENETRE « S'INSCRIRE A LA BETA ». Voir
 * docs/adr/ADR-141-affiches-et-liste-d-attente.md et
 * docs/adr/ADR-149-la-beta-cree-le-compte.md.
 *
 * Mika, le 26 decembre 2026 : « ca ouvre une petite fenetre a l'interieur et
 * les gens peuvent mettre leur adresse courriel ». Puis le 29 : « le bouton
 * s'inscrire a la beta ca doit etre comme s'inscrire sur le site ». Elle cree
 * donc le compte ET met l'adresse sur la liste, d'un seul geste.
 *
 * ELLE SERT DEUX FOIS : s'inscrire, et s'en aller (#/studio/stop/<jeton>, le
 * lien de chaque envoi). S'en aller demande un clic : des messageries ouvrent
 * les liens toutes seules pour les verifier. */

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { langue, t } from '../langue/langue.ts';
import { joursAvantLaSortie } from '../lib/studio.ts';
import { MOT_DE_PASSE_MIN, connexionGoogle } from '../lib/auth.ts';
import { googlePossible, memoriserBeta } from '../lib/beta-studio.ts';
import { ancreCourante } from '../lib/chemins.ts';
import type { Lien, Reponse } from '../lib/prevenir.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import { useSession } from '../lib/useSession.ts';
import { ADRESSE, Fenetre } from './Fenetre.tsx';

//ms comment : The window, with the days left before the release on its poster
function FenetreBeta({ titre, onFermer, children }: { readonly titre: string; readonly onFermer: () => void; readonly children: ReactNode }) {
  const jours = joursAvantLaSortie(new Date());
  return (
    <Fenetre
      titre={titre}
      motif="limbo"
      onFermer={onFermer}
      affiche={
        jours > 0 ? (
          <p>
            <strong>{jours}</strong> <span>{t.studioPage.fenetre.jours(jours)}</span>
          </p>
        ) : (
          <p>
            <span>Sonaa Studio</span>
          </p>
        )
      }
    >
      {children}
    </Fenetre>
  );
}

//ms comment : Where the form is
type Etat = 'saisie' | 'envoi' | 'fait' | 'adresse' | 'echec';

//ms comment : The window to sign up for the beta; onFait: called once signed up; retour: back from Google, sign up at once
export function FenetrePrevenir({ onFermer, onFait, retour = false }: { readonly onFermer: () => void; readonly onFait?: () => void; readonly retour?: boolean }) {
  const mots = t.studioPage.fenetre;
  const { session } = useSession();
  const sorti = useSortieStudio() !== null;
  //ms comment : Email typed
  const [adresse, setAdresse] = useState('');
  //ms comment : First name typed
  const [prenom, setPrenom] = useState('');
  //ms comment : Last name typed
  const [nom, setNom] = useState('');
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
    onFait?.();
  };
  /* LE LIEN PART TOUT DE SUITE quand la beta est ouverte (ADR-160). Une panne
     ici ne defait pas l'inscription : la page du Studio a les memes paquets. */
  //ms comment : Asks for the links, then says what happened; avant = sentence to show while the beta is not open
  const finirAvecLeLien = async (courriel: string, avant: string): Promise<void> => {
    const lien: Lien = await import('../lib/prevenir.ts').then((m) => m.envoyerLeLien(courriel)).catch(() => 'rate' as const);
    if (lien === 'parti') return finir(mots.lienParti(courriel));
    finir(lien === 'rate' && sorti ? mots.lienRate : avant);
  };
  //ms comment : Signs up someone who already has an open account
  const inscrireLeCompte = async (courriel: string): Promise<void> => {
    setFaute(null);
    setEtat('envoi');
    const reponse: Reponse = await import('../lib/prevenir.ts').then((m) => m.inscrireAuStudio(courriel, langue)).catch(() => 'echec' as const);
    if (reponse === 'fait') await finirAvecLeLien(courriel, mots.merciTexte(courriel));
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
    const p = prenom.trim();
    const n = nom.trim();
    if (!p || !n) return rater(t.identiteRequise);
    const propre = adresse.trim();
    if (!ADRESSE.test(propre)) return rater(mots.erreurAdresse);
    if (motDePasse.length < MOT_DE_PASSE_MIN) return rater(t.motDePasseTropCourt(MOT_DE_PASSE_MIN));
    /* UN CHAMP QUE PERSONNE NE VOIT : seul un robot le remplit. */
    if (piege) return finir(mots.merciTexte(propre));
    parFormulaire.current = true;
    setFaute(null);
    setEtat('envoi');
    const r = await import('../lib/prevenir.ts').then((m) => m.inscrireALaBeta(propre, motDePasse, langue, { prenom: p, nom: n })).catch(() => ({ etat: 'echec' }) as const);
    if (r.etat === 'fait') return finirAvecLeLien(propre, r.compte === 'deja' ? mots.merciDeja(propre) : mots.merciTexte(propre));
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
      <FenetreBeta titre={mots.merciTitre} onFermer={onFermer}>
        <p role="status">{merci}</p>
      </FenetreBeta>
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
      <FenetreBeta titre={mots.titre} onFermer={onFermer}>
        <p>{sorti ? mots.dejaConnecteOuvert(connecte) : mots.dejaConnecte(connecte)}</p>
        <button type="button" className="prv-envoyer" disabled={occupe} aria-describedby={`${champ}-accord`} onClick={() => void inscrireLeCompte(connecte)}>
          {occupe ? mots.envoi : mots.bouton}
        </button>
        {bas}
      </FenetreBeta>
    );
  }
  return (
    <FenetreBeta titre={mots.titre} onFermer={onFermer}>
      <p>{sorti ? mots.texteOuvert : mots.texte}</p>
      <form onSubmit={(e) => void envoyer(e)} noValidate>
        <div className="prv-nom-ligne">
          <div>
            <label htmlFor={`${champ}-prenom`}>{t.prenom}</label>
            <div className="prv-ligne">
              <input
                id={`${champ}-prenom`}
                className="prv-champ"
                type="text"
                name="given-name"
                autoComplete="given-name"
                autoFocus
                maxLength={80}
                required
                value={prenom}
                aria-describedby={`${champ}-faute`}
                onChange={(e) => {
                  setPrenom(e.target.value);
                  setFaute(null);
                }}
              />
            </div>
          </div>
          <div>
            <label htmlFor={`${champ}-nom`}>{t.nomFamille}</label>
            <div className="prv-ligne">
              <input
                id={`${champ}-nom`}
                className="prv-champ"
                type="text"
                name="family-name"
                autoComplete="family-name"
                maxLength={80}
                required
                value={nom}
                aria-describedby={`${champ}-faute`}
                onChange={(e) => {
                  setNom(e.target.value);
                  setFaute(null);
                }}
              />
            </div>
          </div>
        </div>
        <label htmlFor={champ}>{mots.adresse}</label>
        <div className="prv-ligne">
          <input
            id={champ}
            className="prv-champ"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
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
    </FenetreBeta>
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
    <FenetreBeta titre={etat === 'fait' ? mots.stopFait : mots.stopTitre} onFermer={onFermer}>
      <p role="status">{etat === 'fait' ? mots.stopFaitTexte : etat === 'echec' ? mots.erreurReseau : mots.stopTexte}</p>
      {etat !== 'fait' && (
        <button type="button" className="prv-envoyer" disabled={etat === 'envoi'} onClick={partir}>
          {etat === 'envoi' ? mots.envoi : mots.stopBouton}
        </button>
      )}
    </FenetreBeta>
  );
}
