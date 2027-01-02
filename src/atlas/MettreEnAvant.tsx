/* LE FORMULAIRE DE MISE EN AVANT, au pied de la fiche d'une soiree. Voir
 * lib/mise-en-avant.ts et docs/adr/ADR-109-mise-en-avant-payante.md.
 *
 * Replie, c'est une ligne discrete : la fiche est d'abord pour celui qui
 * sort, pas pour celui qui organise. Deplie, il dit ce que l'on achete, ou
 * et jusqu'a quand, le prix calcule par la base, puis trois champs. Avec le
 * paiement en ligne branche, le bouton mene a Stripe ; sans lui, la demande
 * part a Mika, qui repond par courriel. */

import { useEffect, useState } from 'react';
import type { Soiree } from '../lib/agenda.ts';
import type { Ville } from '../lib/ville-active.ts';
import { demanderMise, devisMise, prixLisible, type Devis } from '../lib/mise-en-avant.ts';
import { langue, t } from '../langue/langue.ts';
import '../design/formulaire-retro.css';

//ms comment : Way of writing dates and numbers
const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';

//ms comment : Where the request is
type Etat = 'saisie' | 'envoi' | 'paiement' | 'recue' | 'echec';

//ms comment : The form to put an event forward
export function MettreEnAvant({ soiree, ville }: { soiree: Soiree; ville: Ville }) {
  //ms comment : Whether it is open
  const [ouvert, setOuvert] = useState(false);
  //ms comment : Price and dates, null while they load
  const [devis, setDevis] = useState<{ devis: Devis | null; paiement: boolean } | null | 'echec'>(null);
  //ms comment : Name typed in the form
  const [nom, setNom] = useState('');
  //ms comment : Email typed in the form
  const [courriel, setCourriel] = useState('');
  //ms comment : Message typed for us
  const [message, setMessage] = useState('');
  //ms comment : Step of the form
  const [etat, setEtat] = useState<Etat>('saisie');
  const quand = soiree.debut ?? soiree.date;

  //ms comment : Reads the price when the form opens
  useEffect(() => {
    if (!ouvert || devis) return;
    let vivant = true;
    void devisMise(quand).then((d) => {
      if (vivant) setDevis(d ?? 'echec');
    });
    return () => {
      vivant = false;
    };
  }, [ouvert, devis, quand]);

  if (!ouvert) {
    return (
      <button type="button" className="mav-ouvrir" onClick={() => setOuvert(true)}>
        {t.miseOffre}
      </button>
    );
  }

  const d = devis && devis !== 'echec' ? devis.devis : null;
  const prix = d ? prixLisible(d.montant, LOCALE) : '';
  const jusqua = d
    ? new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', timeZone: ville.timezone }).format(new Date(quand))
    : '';

  //ms comment : Sends the request, then goes to the payment
  const envoyer = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi' || etat === 'paiement') return;
    setEtat('envoi');
    const r = await demanderMise({
      soiree_id: soiree.id,
      ville: ville.slug,
      titre: soiree.titre,
      quand,
      nom,
      courriel,
      message,
      langue,
    });
    if (r?.url) {
      setEtat('paiement');
      window.location.assign(r.url);
    } else setEtat(r?.recue ? 'recue' : 'echec');
  };

  return (
    <section className="fr-feuille fr-feuille-compacte mav" aria-label={t.miseTitre}>
      <div className="fr-entete-compacte">
        <h4 className="fr-titre">{t.miseTitre}</h4>
      </div>
      <div className="fr-corps">
        {devis === null ? (
          <p className="fr-note-sombre">{t.chargement}</p>
        ) : devis === 'echec' ? (
          <p className="fr-erreur">{t.miseEchec}</p>
        ) : !d ? (
          <p className="fr-note-sombre">{t.miseTropTard}</p>
        ) : etat === 'recue' ? (
          <p className="fr-merci-texte" role="status">
            {t.miseRecue(courriel)}
          </p>
        ) : (
          <>
            <p className="fr-intro">{t.miseExplication(ville.name, jusqua)}</p>
            <p className="fr-note-sombre">{t.misePrix(prix, d.jours)}</p>
            <form className="fr-champs fr-champs-egaux" onSubmit={(e) => void envoyer(e)}>
              <div className="fr-champ">
                <label className="fr-label" htmlFor="mav-nom">
                  {t.miseNom}
                </label>
                <input id="mav-nom" className="fr-entree" type="text" required maxLength={120} autoComplete="organization" value={nom} onChange={(e) => setNom(e.target.value)} />
              </div>
              <div className="fr-champ">
                <label className="fr-label" htmlFor="mav-courriel">
                  {t.miseCourriel}
                </label>
                <input id="mav-courriel" className="fr-entree" type="email" required maxLength={200} autoComplete="email" value={courriel} onChange={(e) => setCourriel(e.target.value)} />
              </div>
              <div className="fr-champ fr-plein">
                <label className="fr-label" htmlFor="mav-message">
                  {t.miseMessage}
                </label>
                <textarea id="mav-message" className="fr-entree" rows={2} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
              </div>
              <div className="fr-actions">
                <button type="submit" className="fr-soumettre" disabled={etat === 'envoi' || etat === 'paiement'}>
                  {etat === 'envoi' ? t.miseEnvoi : etat === 'paiement' ? t.miseVersPaiement : devis.paiement ? t.misePayer(prix) : t.miseEnvoyer}
                </button>
                {etat === 'echec' && (
                  <span className="fr-erreur" role="alert">
                    {t.miseEchec}
                  </span>
                )}
              </div>
              <p className="fr-aide fr-plein">{devis.paiement ? t.miseConditionsPaiement : t.miseConditionsDemande}</p>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
