/* LA VENTE DE SONAA STUDIO, dans l'admin, sous la beta. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * Fermee et sans prix au depart. La base refuse d'ouvrir une vente sans prix. */

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { DEVISES, type Devise } from '../lib/achat-studio.ts';
import { donnerLicence, lireVente, listerProprietaires, prixEcrit, prixEcrits, prixTape, reglerVente, rembourserAchat, type Proprietaire, type ReglesVente } from '../lib/licence-studio.ts';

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
  //ms comment : Prices being typed, one per currency
  const [prix, setPrix] = useState<Readonly<Record<Devise, string>>>({ cad: '', usd: '', eur: '' });
  //ms comment : Purchase being paid back, null at rest
  const [enCours, setEnCours] = useState<string | null>(null);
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
        setPrix({ cad: enTexte(r.prix_cad), usd: enTexte(r.prix_usd), eur: enTexte(r.prix_eur) });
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
  //ms comment : Saves the three prices
  const envoyer = (e: FormEvent): void => {
    e.preventDefault();
    const [cad, usd, eur] = [prixTape(prix.cad), prixTape(prix.usd), prixTape(prix.eur)];
    if (cad === undefined || usd === undefined || eur === undefined || (regles.ouverte && (cad === null || usd === null || eur === null))) {
      setMot(mots.prixFaux);
      return;
    }
    void garder({ ...regles, prix_cad: cad, prix_usd: usd, prix_eur: eur });
  };
  //ms comment : Opens or closes the sale, at the saved price
  const basculer = (): void => {
    const ecrits = prixEcrits(regles, langue);
    if (ecrits === null) {
      setMot(mots.prixDabord);
      return;
    }
    if (!regles.ouverte && !window.confirm(mots.confirmer(ecrits))) return;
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
  //ms comment : Pays somebody back, which also takes the licence back
  const rembourser = async (g: Proprietaire): Promise<void> => {
    if (!g.achat || g.paye === null || !g.devise || !window.confirm(mots.rembourserSur(g.courriel, prixEcrit(g.paye, g.devise, langue)))) return;
    setEnCours(g.achat);
    try {
      setMot((await rembourserAchat(g.achat)) ? mots.rembourse(g.courriel) : mots.rembourseGarde(g.courriel));
    } catch {
      setMot(mots.rembourseRate);
    }
    setEnCours(null);
    relire();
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
            <p className="sp-aide">{mots.prix}</p>
            {DEVISES.map((d) => (
              <label key={d} className="sp-label">
                {mots[d]}
                <input type="text" inputMode="decimal" value={prix[d]} onChange={(e) => setPrix({ ...prix, [d]: e.target.value })} />
              </label>
            ))}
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
                      {g.achat && (
                        <button type="button" disabled={enCours !== null} onClick={() => void rembourser(g)}>
                          {mots.rembourser}
                        </button>
                      )}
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
