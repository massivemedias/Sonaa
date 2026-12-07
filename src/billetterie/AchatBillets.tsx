/* ACHETER SES BILLETS : #/billets/<evenement>, et le retour du paiement,
 * #/billets/merci. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Un seul prix par billet, tout inclus : celui que l'organisateur a fixe,
 * moins le rabais d'un code s'il y en a un. Aucune ligne de frais. Le bouton
 * mene au paiement Stripe de l'organisateur ; une commande gratuite (ou
 * ramenee a zero par un code) est reservee sur-le-champ.
 *
 * Ce que l'organisateur a regle s'affiche ici : la description de chaque
 * billet, le prix libre (au moins le minimum), le minimum et le maximum par
 * commande, la date d'ouverture d'un billet pas encore en vente, les
 * paliers (le suivant n'apparait qu'une fois le premier epuise, cote base),
 * les billets caches qu'un code ouvre. Quand tout est complet, la liste
 * d'attente prend le nom et le courriel.
 *
 * `?code=X` remplit le code promo ; `?integre=1` sert la meme page dans le
 * site de l'organisateur (une iframe), et le paiement s'ouvre alors en
 * pleine fenetre : Stripe ne s'affiche pas dans une iframe. */

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { MAX_PAR_COMMANDE, lienDuBillet, lireCodePromo } from '../lib/billetterie.ts';
import { ErreurBillets, attendre, commander, confirmer, evenementPublic, type EvenementPublic, type TypePublic } from '../lib/billets.ts';
import { argent, dateLongue } from './commun.tsx';

type Etat = 'saisie' | 'envoi' | 'paiement' | 'erreur';

/** Le prix d'une unite apres le rabais du code. */
const prixPaye = (ty: TypePublic, libre: number | undefined): number => (ty.prix_libre ? Math.max(ty.prix, libre ?? ty.prix) : Math.max(0, ty.prix - ty.rabais));

/** Ouvrir le paiement : en pleine fenetre si la page est integree. */
function allerPayer(url: string, integre: boolean): void {
  if (integre && window.top !== window.self) {
    try {
      (window.top as Window).location.href = url;
      return;
    } catch {
      window.open(url, '_blank', 'noopener');
      return;
    }
  }
  window.location.assign(url);
}

function Attente({ id }: { id: string }) {
  const [nom, setNom] = useState('');
  const [courriel, setCourriel] = useState('');
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fait' | 'erreur'>('saisie');
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi') return;
    setEtat('envoi');
    try {
      await attendre({ evenement: id, nom, courriel, langue });
      setEtat('fait');
    } catch {
      setEtat('erreur');
    }
  };
  if (etat === 'fait') return <p role="status">{t.bil.attenteFaite}</p>;
  return (
    <section className="bil-attente">
      <h2>{t.bil.attenteTitre}</h2>
      <p className="bil-note">{t.bil.attenteExplication}</p>
      <form className="bil-champs" onSubmit={(e) => void envoyer(e)}>
        <label>
          <span>{t.bil.nom}</span>
          <input required maxLength={120} autoComplete="name" value={nom} onChange={(e) => setNom(e.target.value)} />
        </label>
        <label>
          <span>{t.bil.courriel}</span>
          <input type="email" required maxLength={200} autoComplete="email" value={courriel} onChange={(e) => setCourriel(e.target.value)} />
        </label>
        <button type="submit" className="bil-bouton-discret" disabled={etat === 'envoi'}>
          {t.bil.attenteValider}
        </button>
        {etat === 'erreur' && (
          <p className="bil-alerte" role="alert">
            {t.bil.erreurAutre}
          </p>
        )}
      </form>
    </section>
  );
}

export function AchatBillets({ id, code: codeDepart = null, integre = false }: { id: string; code?: string | null; integre?: boolean }) {
  const [ev, setEv] = useState<EvenementPublic | null | 'absent' | 'echec'>(null);
  const [paiement, setPaiement] = useState(false);
  const [code, setCode] = useState<string | null>(lireCodePromo(codeDepart));
  const [codeSaisi, setCodeSaisi] = useState(codeDepart ?? '');
  const [qte, setQte] = useState<Record<string, number>>({});
  const [libre, setLibre] = useState<Record<string, string>>({});
  const [nom, setNom] = useState('');
  const [courriel, setCourriel] = useState('');
  const [etat, setEtat] = useState<Etat>('saisie');
  const [erreur, setErreur] = useState('');
  const [gratuits, setGratuits] = useState<{ code: string; type: string }[] | null>(null);

  const charger = useCallback(
    (c: string | null) => {
      let vivant = true;
      evenementPublic(c ? { id, code: c } : { id }).then(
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
    },
    [id]
  );
  useEffect(() => charger(code), [charger, code]);

  if (ev === null) return <p className="bil-note">{t.chargement}</p>;
  if (ev === 'echec') return <p className="bil-note">{t.bil.chargementEchoue}</p>;
  if (ev === 'absent') return <p className="bil-note">{t.bil.introuvable}</p>;

  if (gratuits) return <Merci etat="gratuit" billets={gratuits} />;

  const libreEnCents = (ty: TypePublic): number | undefined => {
    const v = Number((libre[ty.id] ?? '').replace(',', '.'));
    return Number.isFinite(v) && v > 0 ? Math.round(v * 100) : undefined;
  };
  const nombre = Object.values(qte).reduce((s, n) => s + n, 0);
  const total = ev.types.reduce((s, ty) => s + (qte[ty.id] ?? 0) * prixPaye(ty, libreEnCents(ty)), 0);
  const plafond = (ty: TypePublic): number => Math.min(ty.max, ty.restant);
  const changer = (ty: TypePublic, delta: number): void =>
    setQte((q) => {
      const avant = q[ty.id] ?? 0;
      let v = avant + delta;
      /* Sous le minimum du billet, on saute a zero, ou au minimum. */
      if (delta > 0 && v < ty.min) v = ty.min;
      if (delta < 0 && v < ty.min) v = 0;
      v = Math.max(0, Math.min(plafond(ty), v));
      return nombre + (v - avant) > MAX_PAR_COMMANDE ? q : { ...q, [ty.id]: v };
    });
  const tropBas = ev.types.some((ty) => ty.prix_libre && (qte[ty.id] ?? 0) > 0 && (libreEnCents(ty) ?? ty.prix) < ty.prix);

  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi' || etat === 'paiement' || nombre < 1 || tropBas) return;
    setEtat('envoi');
    try {
      const r = await commander({
        evenement: ev.id,
        lignes: ev.types
          .filter((ty) => (qte[ty.id] ?? 0) > 0)
          .map((ty) => (ty.prix_libre ? { type: ty.id, quantite: qte[ty.id], prix: libreEnCents(ty) ?? ty.prix } : { type: ty.id, quantite: qte[ty.id] })),
        nom,
        courriel,
        langue,
        code,
      });
      if (r.url) {
        setEtat('paiement');
        allerPayer(r.url, integre);
      } else if (r.gratuit) setGratuits(r.billets ?? []);
    } catch (x) {
      setErreur(x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);
      setEtat('erreur');
      if (x instanceof ErreurBillets && (x.code === 'code invalide' || x.code === 'code epuise')) setCode(null);
    }
  };

  const enVente = ev.types.filter((ty) => !ty.bientot);
  const toutComplet = enVente.length > 0 && enVente.every((ty) => ty.restant <= 0) && ev.types.every((ty) => !ty.bientot);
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
            const paye = prixPaye(ty, libreEnCents(ty));
            return (
              <li key={ty.id} className="bil-type">
                <div className="bil-type-nom">
                  <strong>{ty.nom}</strong>
                  <span>
                    {ty.prix_libre ? (
                      t.bil.prixLibreDes(argent(ty.prix))
                    ) : ty.prix === 0 ? (
                      t.bil.gratuit
                    ) : ty.rabais > 0 ? (
                      <>
                        <s>{argent(ty.prix)}</s> {argent(paye)}
                      </>
                    ) : (
                      argent(ty.prix)
                    )}
                  </span>
                  <small>
                    {ty.bientot
                      ? t.bil.enVenteLe(dateLongue(ty.bientot))
                      : ty.restant <= 0
                        ? t.bil.complet
                        : ty.restant <= 20
                          ? t.bil.restant(ty.restant)
                          : ''}
                  </small>
                  {ty.description && <p className="bil-type-description">{ty.description}</p>}
                  {(ty.places > 1 || ty.min > 1) && (
                    <p className="bil-note">
                      {[ty.places > 1 ? t.bil.places(ty.places) : '', ty.min > 1 ? t.bil.minimum(ty.min) : ''].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
                {!ty.bientot && ty.restant > 0 && (
                  <div className="bil-compteur">
                    <button type="button" aria-label={t.bil.moins} disabled={n === 0} onClick={() => changer(ty, -1)}>
                      -
                    </button>
                    <output aria-live="polite">{n}</output>
                    <button type="button" aria-label={t.bil.plus} disabled={n >= plafond(ty) || nombre >= MAX_PAR_COMMANDE} onClick={() => changer(ty, 1)}>
                      +
                    </button>
                  </div>
                )}
                {ty.prix_libre && n > 0 && (
                  <label className="bil-champ bil-prix-libre">
                    <span>{t.bil.prixLibreMontant}</span>
                    <input
                      inputMode="decimal"
                      placeholder={(ty.prix / 100).toFixed(2)}
                      value={libre[ty.id] ?? ''}
                      onChange={(e) => setLibre((l) => ({ ...l, [ty.id]: e.target.value }))}
                    />
                  </label>
                )}
              </li>
            );
          })}
        </ul>

        <div className="bil-code-promo">
          <label className="bil-champ">
            <span>{t.bil.codePromo}</span>
            <input value={codeSaisi} maxLength={30} autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={(e) => setCodeSaisi(e.target.value)} />
          </label>
          <button
            type="button"
            className="bil-bouton-discret"
            onClick={() => {
              const c = lireCodePromo(codeSaisi);
              setCode(c);
              setQte({});
              if (c === code) charger(c);
            }}
          >
            {t.bil.codeAppliquer}
          </button>
          {ev.code && <p className={ev.code.valide ? 'bil-ok' : 'bil-alerte'}>{ev.code.valide ? t.bil.codeValide(ev.code.code) : t.bil.erreurs['code invalide']}</p>}
        </div>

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

        <button type="submit" className="bil-bouton" disabled={nombre < 1 || tropBas || etat === 'envoi' || etat === 'paiement' || (payant && !paiement)}>
          {etat === 'envoi' ? t.bil.envoi : etat === 'paiement' ? t.bil.versPaiement : payant ? t.bil.payer(argent(total)) : t.bil.reserver}
        </button>
        {tropBas && <p className="bil-note">{t.bil.prixLibreTropBas}</p>}
        {payant && !paiement && <p className="bil-note">{t.bil.erreurs['paiement non configure']}</p>}
        {etat === 'erreur' && (
          <p className="bil-alerte" role="alert">
            {erreur}
          </p>
        )}
        <p className="bil-conditions">{t.bil.conditions}</p>
      </form>

      {toutComplet && ev.attente && <Attente id={ev.id} />}
      {!integre && (
        <p className="bil-note">
          <a href="#/billets/retrouver">{t.bil.retrouverLien}</a>
        </p>
      )}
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
              <a href={lienDuBillet(b.code, '')} target="_top">
                {t.bil.voirBillet(i + 1, b.type)}
              </a>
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
