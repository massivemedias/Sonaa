/* LA VENTE DE SONAA STUDIO, dans l'admin, sous la beta. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * Fermee et sans prix au depart. La base refuse d'ouvrir une vente sans prix. */

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { donnerLicence, lireVente, listerProprietaires, prixEcrit, prixTape, reglerVente, type Proprietaire, type ReglesVente } from '../lib/licence-studio.ts';

//ms comment : Writes a day
const jour = (iso: string): string => new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
//ms comment : Reads an error as a sentence
const lireErreur = (e: unknown): string => (e instanceof Error ? e.message : t.adminLectureImpossible);
//ms comment : Text of a price in the form
const enTexte = (cents: number | null): string => (cents === null ? '' : String(cents / 100));

//ms comment : The sale of Sonaa Studio, in the admin; tour changes each time a licence is given above
export function VenteStudioAdmin({ tour }: { readonly tour: number }) {
  const mots = t.studioPage.vente;
  //ms comment : Rules saved on the site, null while they load
  const [regles, setRegles] = useState<ReglesVente | null>(null);
  //ms comment : Price being typed
  const [prix, setPrix] = useState('');
  //ms comment : Currency being chosen
  const [devise, setDevise] = useState('usd');
  //ms comment : Who owns the app
  const [gens, setGens] = useState<Proprietaire[]>([]);
  //ms comment : Sentence shown after an action
  const [mot, setMot] = useState<string | null>(null);

  //ms comment : Reads the rules
  useEffect(() => {
    lireVente()
      .then((r) => {
        if (!r) return;
        setRegles(r);
        setPrix(enTexte(r.prix_cents));
        setDevise(r.devise);
      })
      .catch((e: unknown) => setMot(lireErreur(e)));
  }, []);
  //ms comment : Reads the owners
  const relire = useCallback(() => {
    listerProprietaires()
      .then(setGens)
      .catch((e: unknown) => setMot(lireErreur(e)));
  }, []);
  useEffect(relire, [relire, tour]);
  if (!regles) return mot ? <p className="sp-aide">{mot}</p> : null;

  //ms comment : Saves rules, then says so
  const garder = async (r: ReglesVente): Promise<void> => {
    try {
      await reglerVente(r);
      setRegles(r);
      setMot(t.studioPage.beta.garde);
    } catch (e) {
      setMot(lireErreur(e));
    }
  };
  //ms comment : Saves the price
  const envoyer = (e: FormEvent): void => {
    e.preventDefault();
    const cents = prixTape(prix);
    if (cents === undefined || (cents === null && regles.ouverte)) {
      setMot(mots.prixFaux);
      return;
    }
    void garder({ ...regles, prix_cents: cents, devise });
  };
  //ms comment : Opens or closes the sale, at the saved price
  const basculer = (): void => {
    if (regles.prix_cents === null) {
      setMot(mots.prixDabord);
      return;
    }
    if (!regles.ouverte && !window.confirm(mots.confirmer(prixEcrit(regles.prix_cents, regles.devise, langue)))) return;
    void garder({ ...regles, ouverte: !regles.ouverte });
  };
  //ms comment : Takes a licence back, or gives it again
  const retirer = async (g: Proprietaire): Promise<void> => {
    if (g.retiree_le === null && !window.confirm(mots.retirerSur(g.courriel))) return;
    try {
      await donnerLicence(g.user_id, g.retiree_le !== null);
      setMot(null);
      relire();
    } catch (e) {
      setMot(lireErreur(e));
    }
  };

  return (
    <>
      <section className="sets-bloc">
        <h2>{regles.ouverte ? mots.ouverte : mots.fermee}</h2>
        <div className="sp-champs">
          <p className="sp-aide">{mots.regle(regles.essai_jours, regles.postes_max)}</p>
          <div className="sp-item-actions">
            <button type="button" onClick={basculer}>
              {regles.ouverte ? mots.fermer : mots.ouvrir}
            </button>
          </div>
          {mot && (
            <p className="sp-aide" role="status">
              {mot}
            </p>
          )}
          <form className="sp-champs" style={{ width: '100%' }} onSubmit={envoyer}>
            <label className="sp-label">
              {mots.prix}
              <input type="text" inputMode="decimal" value={prix} onChange={(e) => setPrix(e.target.value)} />
            </label>
            <label className="sp-label">
              {mots.devise}
              <select value={devise} onChange={(e) => setDevise(e.target.value)}>
                <option value="usd">{mots.usd}</option>
                <option value="cad">{mots.cad}</option>
              </select>
            </label>
            <button type="submit" className="sp-action">
              {t.studioPage.beta.enregistrer}
            </button>
          </form>
        </div>
      </section>
      <section className="sets-bloc">
        <h2>{mots.compte(gens.filter((g) => g.retiree_le === null).length)}</h2>
        {gens.length > 0 && (
          <div className="admin-defile">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.tonAdresse}</th>
                  <th>{mots.genre}</th>
                  <th>{mots.le}</th>
                  <th>{mots.postes}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {gens.map((g) => (
                  <tr key={g.user_id} className={g.retiree_le ? 'admin-regle' : undefined}>
                    <td>{g.courriel}</td>
                    <td>{g.genre === 'achat' && g.paye !== null && g.devise ? prixEcrit(g.paye, g.devise, langue) : mots.cadeau}</td>
                    <td>{jour(g.le)}</td>
                    <td>{g.postes}</td>
                    <td>
                      <button type="button" onClick={() => void retirer(g)}>
                        {g.retiree_le ? mots.rendre : mots.retirer}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
