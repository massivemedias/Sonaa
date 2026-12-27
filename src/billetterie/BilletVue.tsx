/* UN BILLET : #/billet/<code>. Le lien du courriel, et ce que lit le code
 * QR. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Le detenteur y trouve son code, l'ajoute a son agenda, l'imprime, ou le
 * donne a un ami : un nouveau code part chez l'ami et l'ancien ne fait plus
 * entrer personne. Gratuit, trois fois au plus, avant l'entree.
 *
 * Ouvert sur le telephone d'un portier dont la porte est gardee pour cette
 * soiree (l'appareil photo de l'iPhone ouvre le lien du code), la page
 * montre en plus un bouton « Valider l'entree ».
 *
 * Un extra (vestiaire, t-shirt) a son propre code : il se presente a la
 * porte pour etre remis, et ne fait entrer personne. Une soiree reportee
 * le dit, et le billet reste valide pour la nouvelle date.
 *
 * #/billets/retrouver renvoie ses billets a son adresse, pour qui a perdu
 * le courriel. La reponse est la meme qu'il y ait des billets ou non. */

import { useEffect, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { courrielValide, icsDeLaSoiree, lienDuBillet, lienGoogleAgenda, taxesIncluses } from '../lib/billetterie.ts';
import { ErreurBillets, billetPublic, porteGardee, retrouver, scannerEnLigne, transferer, type BilletPublic } from '../lib/billets.ts';
import { CodeQR, argent, dateLongue, heure } from './commun.tsx';

//ms comment : Saves a file on the computer
function telecharger(nom: string, contenu: string, type: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

//ms comment : The form to give a ticket to somebody
function Donner({ b, fait }: { b: BilletPublic; fait: (courriel: string) => void }) {
  //ms comment : Name typed in the form
  const [nom, setNom] = useState('');
  //ms comment : Email typed in the form
  const [courriel, setCourriel] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Error shown to the visitor, empty if none
  const [erreur, setErreur] = useState('');
  //ms comment : Sends the form
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (envoi || !courrielValide(courriel.trim())) return;
    setEnvoi(true);
    try {
      await transferer({ code: b.code, nom, courriel: courriel.trim(), langue });
      fait(courriel.trim());
    } catch (x) {
      setErreur(x instanceof ErreurBillets && x.code === 'transfert refuse' ? t.bil.donnerRefuse : t.bil.erreurAutre);
      setEnvoi(false);
    }
  };
  return (
    <details className="bil-donner">
      <summary>{t.bil.donnerTitre}</summary>
      <p className="bil-note">{t.bil.donnerExplication}</p>
      <form className="bil-champs" onSubmit={(e) => void envoyer(e)}>
        <label>
          <span>{t.bil.nom}</span>
          <input required maxLength={120} value={nom} onChange={(e) => setNom(e.target.value)} />
        </label>
        <label>
          <span>{t.bil.courriel}</span>
          <input type="email" required maxLength={200} value={courriel} onChange={(e) => setCourriel(e.target.value)} />
        </label>
        <button type="submit" className="bil-bouton-discret" disabled={envoi}>
          {t.bil.donnerValider}
        </button>
        {erreur && (
          <p className="bil-alerte" role="alert">
            {erreur}
          </p>
        )}
      </form>
    </details>
  );
}

//ms comment : The page of a ticket
export function BilletVue({ code }: { code: string }) {
  //ms comment : The ticket, null while it loads
  const [b, setB] = useState<BilletPublic | null | 'absent'>(null);
  //ms comment : Message for the staff at the door
  const [porte, setPorte] = useState<string | null>(null);
  //ms comment : Email to which it was given
  const [donneA, setDonneA] = useState<string | null>(null);
  //ms comment : Reads the ticket
  useEffect(() => {
    let vivant = true;
    billetPublic(code).then(
      (r) => {
        if (!vivant) return;
        setB(r.billet);
        document.title = `${r.billet.titre} · ${t.bil.titre} · SONAA`;
      },
      () => vivant && setB('absent')
    );
    return () => {
      vivant = false;
    };
  }, [code]);

  if (b === null) return <p className="bil-note">{t.chargement}</p>;
  if (b === 'absent')
    return (
      <section className="bil-billet">
        <p className="bil-note">{t.bil.billetInconnu}</p>
        <p>
          <a href="#/billets/retrouver">{t.bil.retrouverLien}</a>
        </p>
      </section>
    );

  const gardee = porteGardee();
  const peutValider = gardee && gardee.evenement === b.evenement && !b.scanne && b.statut === 'valide';
  //ms comment : Lets the person in, for the staff at the door
  const valider = async (): Promise<void> => {
    if (!gardee) return;
    try {
      const r = await scannerEnLigne({ evenement: gardee.evenement, cle: gardee.cle, code: b.code, portier: gardee.portier, quand: new Date().toISOString() });
      const ex = r.genre === 'extra' || b.genre === 'extra';
      const mot = ex && r.resultat === 'entre' ? t.bil.porteExtraRemis : ex && r.resultat === 'deja' ? t.bil.porteExtraDeja : t.bil.porteResultats[r.resultat];
      setPorte(r.resultat === 'deja' && r.scanne ? `${mot}. ${t.bil.porteDeja(heure(r.scanne), r.par)}` : mot);
      if (r.resultat === 'entre') setB({ ...b, scanne: r.scanne });
    } catch {
      setPorte(t.bil.porteCleRefusee);
    }
  };
  const taxes = b.tps || b.tvq ? taxesIncluses(b.prix) : null;
  const lien = lienDuBillet(b.code);
  const soiree = { titre: b.titre, lieu: b.lieu, adresse: b.adresse, debut: b.debut, lien };
  const utilise = b.scanne || b.statut !== 'valide';
  const extra = b.genre === 'extra';
  const etat =
    b.statut === 'transfere'
      ? t.bil.billetTransfere
      : b.statut === 'annule'
        ? t.bil.billetAnnule
        : b.scanne
          ? extra
            ? t.bil.extraRemis(heure(b.scanne))
            : t.bil.billetEntre(heure(b.scanne))
          : extra
            ? t.bil.extraPresenter(b.type)
            : t.bil.billetPresenter;

  return (
    <article className="bil-billet">
      <header className="bil-tete">
        <h1>{b.titre}</h1>
        <p className="bil-quand">{dateLongue(b.debut)}</p>
        <p className="bil-lieu">
          {b.lieu}
          {b.adresse ? `, ${b.adresse}` : ''}
        </p>
        {b.reporte_de && b.statut === 'valide' && <p className="bil-alerte">{t.bil.billetReporte(dateLongue(b.reporte_de))}</p>}
      </header>
      <div className={`bil-qr-cadre${utilise ? ' bil-qr-utilise' : ''}`}>
        <CodeQR texte={lien} />
      </div>
      <p className="bil-type-billet">
        <strong>{b.type}</strong> · {b.nom} · {b.prix === 0 ? t.bil.gratuit : argent(b.prix)}
      </p>
      {taxes && b.prix > 0 && <p className="bil-note">{t.bil.billetTaxes(argent(taxes.tps), argent(taxes.tvq))}</p>}
      <p className="bil-etat" role="status">
        {donneA ? t.bil.donnerFait(donneA) : etat}
      </p>
      <p className="bil-code">{b.code}</p>
      <p className="bil-note">{t.bil.vendusPar(b.organisateur)}</p>
      {peutValider && (
        <button type="button" className="bil-bouton" onClick={() => void valider()}>
          {t.bil.billetValider}
        </button>
      )}
      {porte && <p className="bil-alerte">{porte}</p>}

      {b.statut === 'valide' && (
        <p className="bil-actions bil-pas-papier">
          <button type="button" className="bil-lien" onClick={() => telecharger('sonaa.ics', icsDeLaSoiree({ ...soiree, uid: `${b.code}@sonaa.ca` }), 'text/calendar')}>
            {t.bil.billetAgenda}
          </button>
          <a href={lienGoogleAgenda(soiree)} target="_blank" rel="noreferrer">
            {t.bil.billetGoogle}
          </a>
          <button type="button" className="bil-lien" onClick={() => window.print()}>
            {t.bil.billetImprimer}
          </button>
        </p>
      )}
      {b.transferable && !donneA && (
        <Donner
          b={b}
          fait={(c) => {
            setDonneA(c);
            setB({ ...b, statut: 'transfere', transferable: false });
          }}
        />
      )}
    </article>
  );
}

//ms comment : The page to find lost tickets
export function Retrouver() {
  //ms comment : Email typed in the form
  const [courriel, setCourriel] = useState('');
  //ms comment : Where the sending is
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fait' | 'trop' | 'erreur'>('saisie');
  //ms comment : Sets the title of the tab
  useEffect(() => {
    document.title = `${t.bil.retrouverTitre} · SONAA`;
  }, []);
  //ms comment : Sends the form
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi' || !courrielValide(courriel.trim().toLowerCase())) return;
    setEtat('envoi');
    try {
      await retrouver(courriel.trim(), langue);
      setEtat('fait');
    } catch (x) {
      setEtat(x instanceof ErreurBillets && x.statut === 429 ? 'trop' : 'erreur');
    }
  };
  return (
    <article className="bil-achat">
      <header className="bil-tete">
        <h1>{t.bil.retrouverTitre}</h1>
        <p className="bil-lede">{t.bil.retrouverLede}</p>
      </header>
      {etat === 'fait' ? (
        <p role="status">{t.bil.retrouverFait}</p>
      ) : (
        <form className="bil-champs" onSubmit={(e) => void envoyer(e)}>
          <label>
            <span>{t.bil.courriel}</span>
            <input type="email" required maxLength={200} autoComplete="email" value={courriel} onChange={(e) => setCourriel(e.target.value)} />
          </label>
          <button type="submit" className="bil-bouton" disabled={etat === 'envoi'}>
            {t.bil.retrouverValider}
          </button>
          {(etat === 'trop' || etat === 'erreur') && (
            <p className="bil-alerte" role="alert">
              {etat === 'trop' ? t.bil.erreurs['trop de demandes'] : t.bil.erreurAutre}
            </p>
          )}
        </form>
      )}
    </article>
  );
}
