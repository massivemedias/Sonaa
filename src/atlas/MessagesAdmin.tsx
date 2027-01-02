/* LES MESSAGES, dans l'admin : ceux du bouton Contact du site (ADR-154), puis
 * ceux de la page Message de Sonaa Studio (ADR-147).
 *
 * Ce qui reste a faire en haut, ce qui est regle dessous, pali. */

import { useEffect, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { listerMessages, reglerMessage, type MessageRecu } from '../lib/contact.ts';
import { lireCaptureStudio, listerCapturesStudio, listerRetoursStudio, reglerRetourStudio, type Retour } from '../lib/retours-studio.ts';

//ms comment : Writes a date
const jour = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

//ms comment : Reads an error as a sentence
const lireErreur = (e: unknown): string => (e instanceof Error ? e.message : t.adminLectureImpossible);

//ms comment : Both lists of messages
export function MessagesAdmin() {
  return (
    <>
      <section className="sets-bloc">
        <h2>{t.contact.admin.titre}</h2>
        <MessagesDuSite />
      </section>
      <section className="sets-bloc">
        <h2>{t.contact.admin.studio}</h2>
        <RetoursStudio />
      </section>
    </>
  );
}

//ms comment : The messages written with the Contact button
function MessagesDuSite() {
  const mots = t.studioPage.retours;
  const contact = t.contact;
  //ms comment : The messages, null while they load
  const [liste, setListe] = useState<MessageRecu[] | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Reads the messages
  useEffect(() => {
    listerMessages().then(setListe).catch((e: unknown) => setErreur(lireErreur(e)));
  }, []);
  if (erreur && !liste) return <p className="sp-aide">{erreur}</p>;
  if (!liste) return <p className="sp-aide">{t.chargement}</p>;
  if (liste.length === 0) return <p className="sp-aide">{contact.admin.vide}</p>;

  //ms comment : Marks a message as done, or not done
  const regler = async (m: MessageRecu): Promise<void> => {
    const fait = m.regle_le === null;
    try {
      await reglerMessage(m.id, fait);
      setErreur(null);
      setListe((avant) => avant?.map((x) => (x.id === m.id ? { ...x, regle_le: fait ? new Date().toISOString() : null } : x)) ?? null);
    } catch (e) {
      setErreur(lireErreur(e));
    }
  };

  return (
    <>
      <p className="sp-aide">{mots.compte(liste.filter((m) => m.regle_le === null).length)}</p>
      {erreur && <p className="sp-aide">{erreur}</p>}
      <div className="admin-defile">
        <table className="admin-table admin-table-texte">
          <thead>
            <tr>
              <th>{mots.message}</th>
              <th>{contact.admin.page}</th>
              <th>{mots.auteur}</th>
              <th>{mots.recu}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {liste.map((m) => (
              <tr key={m.id} className={m.regle_le ? 'admin-regle' : undefined}>
                <td className="admin-message">
                  <strong>
                    {m.sujet.startsWith('studio-') && `${contact.groupes.studio}, `}
                    {contact.sujets[m.sujet]}
                  </strong>
                  <p>{m.texte}</p>
                </td>
                <td className="admin-systeme">
                  {m.page.replace(/^https?:\/\//, '')}
                  <p>{m.navigateur}</p>
                </td>
                <td>{m.courriel ? <a href={`mailto:${m.courriel}?subject=${encodeURIComponent(contact.admin.reponse)}`}>{m.courriel}</a> : contact.admin.sansAdresse}</td>
                <td>{jour(m.recu_le)}</td>
                <td>
                  <button type="button" onClick={() => void regler(m)}>
                    {m.regle_le ? mots.rouvrir : mots.regler}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

//ms comment : The picture sent with a message, read only when asked
function Capture({ id }: { readonly id: string }) {
  const mots = t.studioPage.retours;
  //ms comment : Address of the picture, null while it is closed
  const [image, setImage] = useState<string | null>(null);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Opens or closes the picture
  const basculer = (): void => {
    if (image) return setImage(null);
    lireCaptureStudio(id).then(setImage).catch((e: unknown) => setErreur(lireErreur(e)));
  };
  return (
    <>
      <button type="button" aria-expanded={image !== null} onClick={basculer}>
        {image ? mots.cacher : mots.capture}
      </button>
      {erreur && <p>{erreur}</p>}
      {image && <img src={image} alt={mots.captureAlt} style={{ display: 'block', width: '100%', height: 'auto', marginTop: 8 }} />}
    </>
  );
}

//ms comment : The bugs and wishes sent from Sonaa Studio
function RetoursStudio() {
  const mots = t.studioPage.retours;
  //ms comment : The messages, null while they load
  const [liste, setListe] = useState<Retour[] | null>(null);
  //ms comment : Ids of the messages that have a picture
  const [captures, setCaptures] = useState<ReadonlySet<string>>(new Set());
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);
  //ms comment : Reads the messages
  useEffect(() => {
    listerRetoursStudio().then(setListe).catch((e: unknown) => setErreur(lireErreur(e)));
    void listerCapturesStudio().then(setCaptures);
  }, []);
  if (erreur && !liste) return <p className="sp-aide">{erreur}</p>;
  if (!liste) return <p className="sp-aide">{t.chargement}</p>;
  if (liste.length === 0) return <p className="sp-aide">{mots.vide}</p>;

  //ms comment : Marks a message as done, or not done
  const regler = async (r: Retour): Promise<void> => {
    const fait = r.regle_le === null;
    try {
      await reglerRetourStudio(r.id, fait);
      setErreur(null);
      setListe((avant) => avant?.map((x) => (x.id === r.id ? { ...x, regle_le: fait ? new Date().toISOString() : null } : x)) ?? null);
    } catch (e) {
      setErreur(lireErreur(e));
    }
  };

  return (
    <>
      <p className="sp-aide">{mots.compte(liste.filter((r) => r.regle_le === null).length)}</p>
      {erreur && <p className="sp-aide">{erreur}</p>}
      <div className="admin-defile">
        <table className="admin-table admin-table-texte">
          <thead>
            <tr>
              <th>{mots.message}</th>
              <th>{mots.version}</th>
              <th>{mots.auteur}</th>
              <th>{mots.recu}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {liste.map((r) => (
              <tr key={r.id} className={r.regle_le ? 'admin-regle' : undefined}>
                <td className="admin-message">
                  <strong>{mots.genres[r.genre]}</strong>
                  <p>{r.texte}</p>
                  {captures.has(r.id) && <Capture id={r.id} />}
                </td>
                <td className="admin-systeme">
                  {r.version}
                  <p>{r.systeme}</p>
                </td>
                <td>
                  <a href={`mailto:${r.courriel}?subject=${encodeURIComponent(mots.sujet)}`}>{r.courriel}</a>
                  {r.nom && <p>{r.nom}</p>}
                </td>
                <td>{jour(r.recu_le)}</td>
                <td>
                  <button type="button" onClick={() => void regler(r)}>
                    {r.regle_le ? mots.rouvrir : mots.regler}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
