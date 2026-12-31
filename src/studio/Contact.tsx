/* LA FENETRE « ECRIS-NOUS ». Voir docs/adr/ADR-153-ecrire-a-sonaa.md.
 *
 * Mika, le 31 decembre 2026 : « met en bas du site pour faire un commentaire ou
 * n'importe quoi d'important a signaler par un formulaire de contact ». Et
 * « pareillement [...] sur le sous site de sonaa studio » : la meme, qui
 * propose les sujets du logiciel d'abord quand on est sur ses pages.
 *
 * SANS COMPTE, et le courriel est facultatif. Un message ecrit se garde tant
 * que la page est ouverte : fermer la fenetre par erreur ne perd rien. */

import { useId, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { ancreCourante } from '../lib/chemins.ts';
import { MESSAGE_MAX, MESSAGE_MIN, SUJETS_SITE, SUJETS_STUDIO, courrielDeSecours, ecrireASonaa, sujetDepart, type SujetDeMessage } from '../lib/contact.ts';
import { useSession } from '../lib/useSession.ts';
import { ADRESSE, Fenetre } from './Fenetre.tsx';

//ms comment : Message being written, kept when the window closes; id = its number, the same if it is sent again
const brouillon = { id: '', texte: '' };

//ms comment : The contact window
export function FenetreContact({ onFermer }: { readonly onFermer: () => void }) {
  const mots = t.contact;
  const { session } = useSession();
  //ms comment : What the message is about
  const [sujet, setSujet] = useState<SujetDeMessage>(() => sujetDepart(ancreCourante()));
  //ms comment : Message typed
  const [texte, setTexte] = useState(brouillon.texte);
  //ms comment : Email typed, null until it is touched
  const [saisie, setSaisie] = useState<string | null>(null);
  //ms comment : Hidden field that only robots fill
  const [piege, setPiege] = useState('');
  //ms comment : Step of the form
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fait'>('saisie');
  //ms comment : What went wrong, in words
  const [faute, setFaute] = useState<string | null>(null);
  const champ = useId();
  const adresse = (saisie ?? session?.user.email ?? '').trim();
  const groupes = ancreCourante().startsWith('#/studio') ? (['studio', 'site'] as const) : (['site', 'studio'] as const);

  //ms comment : True when the message could not be sent by the site: the mail app is offered
  const [secours, setSecours] = useState(false);

  //ms comment : Sends the message
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (texte.trim().length < MESSAGE_MIN) return setFaute(mots.erreurs.court);
    if (adresse && !ADRESSE.test(adresse)) return setFaute(mots.erreurs.adresse);
    /* UN CHAMP QUE PERSONNE NE VOIT : seul un robot le remplit. */
    if (piege) return setEtat('fait');
    setFaute(null);
    setSecours(false);
    setEtat('envoi');
    brouillon.id ||= crypto.randomUUID();
    const reponse = await ecrireASonaa({ id: brouillon.id, sujet, texte, courriel: adresse, page: window.location.href, langue }).catch(() => 'echec' as const);
    if (reponse === 'fait') {
      brouillon.id = '';
      brouillon.texte = '';
      return setEtat('fait');
    }
    setEtat('saisie');
    setFaute(mots.erreurs[reponse]);
    setSecours(reponse === 'echec' || reponse === 'trop');
  };

  const affiche = (
    <p className="prv-trois">
      {mots.affiche.map((mot) => (
        <span key={mot}>{mot}</span>
      ))}
    </p>
  );
  if (etat === 'fait') {
    return (
      <Fenetre titre={mots.merciTitre} motif="wave" affiche={affiche} onFermer={onFermer}>
        <p role="status">{mots.merci(adresse || null)}</p>
      </Fenetre>
    );
  }
  const conseil = sujet === 'studio-bogue' ? mots.conseilBogue : sujet === 'panne' ? mots.conseilPanne : null;
  return (
    <Fenetre titre={mots.titre} motif="wave" affiche={affiche} onFermer={onFermer}>
      <form onSubmit={(e) => void envoyer(e)} noValidate>
        <label htmlFor={`${champ}-sujet`}>{mots.sujet}</label>
        <div className="prv-ligne">
          <select id={`${champ}-sujet`} className="prv-champ" value={sujet} onChange={(e) => setSujet(e.target.value as SujetDeMessage)}>
            {groupes.map((g) => (
              <optgroup key={g} label={mots.groupes[g]}>
                {(g === 'site' ? SUJETS_SITE : SUJETS_STUDIO).map((s) => (
                  <option key={s} value={s}>
                    {mots.sujets[s]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <label htmlFor={champ}>{mots.message}</label>
        <div className="prv-ligne">
          <textarea
            id={champ}
            className="prv-champ"
            name="message"
            maxLength={MESSAGE_MAX}
            value={texte}
            aria-describedby={`${champ}-conseil ${champ}-faute`}
            onChange={(e) => {
              brouillon.texte = e.target.value;
              setTexte(e.target.value);
              setFaute(null);
            }}
          />
        </div>
        <p id={`${champ}-conseil`} className="prv-conseil" hidden={!conseil}>
          {conseil}
        </p>
        <label htmlFor={`${champ}-courriel`}>{mots.courriel}</label>
        <div className="prv-ligne">
          <input
            id={`${champ}-courriel`}
            className="prv-champ"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            value={saisie ?? session?.user.email ?? ''}
            aria-describedby={`${champ}-faute ${champ}-note`}
            onChange={(e) => {
              setSaisie(e.target.value);
              setFaute(null);
            }}
          />
        </div>
        <input className="prv-piege" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" value={piege} onChange={(e) => setPiege(e.target.value)} />
        <div className="prv-gestes">
          <button type="submit" className="prv-envoyer" disabled={etat === 'envoi'}>
            {etat === 'envoi' ? t.studioPage.fenetre.envoi : mots.envoyer}
          </button>
        </div>
        <p id={`${champ}-faute`} className="prv-faute" role="alert">
          {faute}
          {/* UN MESSAGE ECRIT N'EST JAMAIS PERDU : si le site ne peut pas le
              prendre, il part tel quel de la boite de la personne. */}
          {secours && faute && <a href={courrielDeSecours(texte)}>{mots.secours}</a>}
        </p>
        <p id={`${champ}-note`} className="prv-accord">
          {mots.note} <a href="#/confidentialite">{t.confidentialiteTitre}</a>
        </p>
      </form>
    </Fenetre>
  );
}
