/* ACHETER SES BILLETS : #/billets/<evenement>, et le retour du paiement,
 * #/billets/merci. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Un seul prix par billet, tout inclus : celui que l'organisateur a fixe.
 * Aucune ligne de frais. Le bouton mene au paiement Stripe de
 * l'organisateur ; un billet gratuit est reserve sur-le-champ. */

import { useEffect, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { MAX_PAR_COMMANDE, lienDuBillet } from '../lib/billetterie.ts';
import { ErreurBillets, commander, confirmer, evenementPublic, type EvenementPublic } from '../lib/billets.ts';
import { argent, dateLongue } from './commun.tsx';

type Etat = 'saisie' | 'envoi' | 'paiement' | 'erreur';

export function AchatBillets({ id }: { id: string }) {
  const [ev, setEv] = useState<EvenementPublic | null | 'absent' | 'echec'>(null);
  const [paiement, setPaiement] = useState(false);
  const [qte, setQte] = useState<Record<string, number>>({});
  const [nom, setNom] = useState('');
  const [courriel, setCourriel] = useState('');
  const [etat, setEtat] = useState<Etat>('saisie');
  const [erreur, setErreur] = useState('');
  const [gratuits, setGratuits] = useState<{ code: string; type: string }[] | null>(null);

  useEffect(() => {
    let vivant = true;
    evenementPublic({ id }).then(
      (r) => {
        if (!vivant) return;
        setEv(r.evenement ?? 'absent');
        setPaiement(r.paiement);
        if (r.evenement) document.title = `${r.evenement.titre} · ${t.bil.titre} · SONAA`;
      },
      () => vivant && setEv('echec')
    );
    return () => {
      vivant = false;
    };
  }, [id]);

  if (ev === null) return <p className="bil-note">{t.chargement}</p>;
  if (ev === 'echec') return <p className="bil-note">{t.bil.chargementEchoue}</p>;
  if (ev === 'absent') return <p className="bil-note">{t.bil.introuvable}</p>;

  if (gratuits) return <Merci etat="gratuit" billets={gratuits} />;

  const nombre = Object.values(qte).reduce((s, n) => s + n, 0);
  const total = ev.types.reduce((s, ty) => s + (qte[ty.id] ?? 0) * ty.prix, 0);
  const changer = (type: string, delta: number, max: number): void =>
    setQte((q) => {
      const v = Math.max(0, Math.min(max, (q[type] ?? 0) + delta));
      return nombre + (v - (q[type] ?? 0)) > MAX_PAR_COMMANDE ? q : { ...q, [type]: v };
    });

  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi' || etat === 'paiement' || nombre < 1) return;
    setEtat('envoi');
    try {
      const r = await commander({
        evenement: ev.id,
        lignes: Object.entries(qte).filter(([, n]) => n > 0).map(([type, quantite]) => ({ type, quantite })),
        nom,
        courriel,
        langue,
      });
      if (r.url) {
        setEtat('paiement');
        window.location.assign(r.url);
      } else if (r.gratuit) setGratuits(r.billets ?? []);
    } catch (x) {
      setErreur(x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);
      setEtat('erreur');
    }
  };

  const payant = total > 0;
  return (
    <article className="bil-achat">
      <header className="bil-tete">
        <h1>{ev.titre}</h1>
        <p className="bil-quand">{dateLongue(ev.debut)}</p>
        <p className="bil-lieu">
          {ev.lieu}
          {ev.adresse ? `, ${ev.adresse}` : ''}
        </p>
        <p className="bil-note">{t.bil.vendusPar(ev.organisateur)}</p>
      </header>
      {ev.description && <p className="bil-description">{ev.description}</p>}

      <form onSubmit={(e) => void envoyer(e)}>
        <ul className="bil-types">
          {ev.types.map((ty) => {
            const n = qte[ty.id] ?? 0;
            return (
              <li key={ty.id} className="bil-type">
                <div className="bil-type-nom">
                  <strong>{ty.nom}</strong>
                  <span>{ty.prix === 0 ? t.bil.gratuit : argent(ty.prix)}</span>
                  <small>{ty.restant === 0 ? t.bil.complet : ty.restant <= 20 ? t.bil.restant(ty.restant) : ''}</small>
                </div>
                {ty.restant > 0 && (
                  <div className="bil-compteur">
                    <button type="button" aria-label={t.bil.moins} disabled={n === 0} onClick={() => changer(ty.id, -1, ty.restant)}>
                      -
                    </button>
                    <output aria-live="polite">{n}</output>
                    <button type="button" aria-label={t.bil.plus} disabled={n >= ty.restant || nombre >= MAX_PAR_COMMANDE} onClick={() => changer(ty.id, 1, ty.restant)}>
                      +
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <p className="bil-total">
          <span>{t.bil.total}</span>
          <strong>{argent(total)}</strong>
        </p>
        <p className="bil-note">
          {t.bil.toutInclus}
          {ev.taxes ? `, ${t.bil.taxesIncluses}` : ''}
        </p>

        <div className="bil-champs">
          <label>
            <span>{t.bil.nom}</span>
            <input required maxLength={120} autoComplete="name" value={nom} onChange={(e) => setNom(e.target.value)} />
          </label>
          <label>
            <span>{t.bil.courriel}</span>
            <input type="email" required maxLength={200} autoComplete="email" value={courriel} onChange={(e) => setCourriel(e.target.value)} />
          </label>
        </div>

        <button type="submit" className="bil-bouton" disabled={nombre < 1 || etat === 'envoi' || etat === 'paiement' || (payant && !paiement)}>
          {etat === 'envoi' ? t.bil.envoi : etat === 'paiement' ? t.bil.versPaiement : payant ? t.bil.payer(argent(total)) : t.bil.reserver}
        </button>
        {payant && !paiement && <p className="bil-note">{t.bil.erreurs['paiement non configure']}</p>}
        {etat === 'erreur' && (
          <p className="bil-alerte" role="alert">
            {erreur}
          </p>
        )}
        <p className="bil-conditions">{t.bil.conditions}</p>
      </form>
    </article>
  );
}

function Merci({ etat, billets = [] }: { etat: 'paye' | 'attente' | 'gratuit' | 'chargement'; billets?: { code: string; type: string }[] }) {
  return (
    <article className="bil-achat">
      <header className="bil-tete">
        <h1>{t.bil.merciTitre}</h1>
      </header>
      <p role="status">{etat === 'chargement' ? t.chargement : etat === 'paye' ? t.bil.merciPaye : etat === 'attente' ? t.bil.merciAttente : t.bil.merciGratuit}</p>
      {billets.length > 0 && (
        <ol className="bil-liens">
          {billets.map((b, i) => (
            <li key={b.code}>
              <a href={lienDuBillet(b.code, '')}>{t.bil.voirBillet(i + 1, b.type)}</a>
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}

/** Le retour de Stripe : la passerelle relit la session chez
    l'organisateur, et les billets partent par courriel. */
export function MerciBillets({ session, compte }: { session: string; compte: string }) {
  const [etat, setEtat] = useState<'paye' | 'attente' | 'chargement'>('chargement');
  useEffect(() => {
    let vivant = true;
    confirmer(session, compte).then(
      (r) => vivant && setEtat(r.payee ? 'paye' : 'attente'),
      () => vivant && setEtat('attente')
    );
    return () => {
      vivant = false;
    };
  }, [session, compte]);
  return <Merci etat={etat} />;
}
