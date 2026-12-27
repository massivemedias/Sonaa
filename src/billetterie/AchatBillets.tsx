/* ACHETER SES BILLETS : #/billets/<evenement>, et le retour du paiement,
 * #/billets/merci. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Un seul prix par billet, tout inclus : celui que l'organisateur a fixe
 * (frais de SONAA compris s'il les ajoute), moins le rabais d'un code s'il
 * y en a un. Le bouton mene au paiement Stripe de l'organisateur ; une
 * commande gratuite (ou ramenee a zero par un code) est reservee
 * sur-le-champ.
 *
 * Ce que l'organisateur a regle s'affiche ici : la description de chaque
 * billet, le prix libre (au moins le minimum), le minimum et le maximum par
 * commande, la date d'ouverture d'un billet pas encore en vente, les
 * paliers (le suivant n'apparait qu'une fois le premier epuise, cote base),
 * les billets caches qu'un code ouvre, les extras remis a la porte, le don,
 * ses questions, un nom par billet, ses conditions, son infolettre, les
 * autres dates de la serie. Quand tout est complet, la liste d'attente prend
 * le nom et le courriel ; avant l'ouverture, on peut demander d'etre
 * prevenu.
 *
 * `?code=X` remplit le code promo ; `?ref=X` compte la visite pour un lien
 * de suivi et lui attribue la vente ; `?integre=1` sert la meme page dans le
 * site de l'organisateur (une iframe), et le paiement s'ouvre alors en
 * pleine fenetre : Stripe ne s'affiche pas dans une iframe. */

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { langue, t } from '../langue/langue.ts';
import { MAX_PAR_COMMANDE, lienDeVente, lienDuBillet, lireCodeLien, lireCodePromo } from '../lib/billetterie.ts';
import { ErreurBillets, attendre, commander, confirmer, evenementPublic, payerALaPorte, type EvenementPublic, type TypePublic } from '../lib/billets.ts';
import { argent, dateLongue } from './commun.tsx';

//ms comment : Where the purchase is
type Etat = 'saisie' | 'envoi' | 'paiement' | 'erreur';

/** Le prix d'une unite apres le rabais du code. */
//ms comment : Price of one ticket after the promo code
const prixPaye = (ty: TypePublic, libre: number | undefined): number => (ty.prix_libre ? Math.max(ty.prix, libre ?? ty.prix) : Math.max(0, ty.prix - ty.rabais));

/** Ouvrir le paiement : en pleine fenetre si la page est integree. */
//ms comment : Opens the payment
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

/** La liste d'attente (complet) ou l'avis d'ouverture (pas encore en vente). */
//ms comment : The waiting list, or the notice when the sale opens
function Attente({ id, motif }: { id: string; motif: 'complet' | 'ouverture' }) {
  //ms comment : Name typed in the form
  const [nom, setNom] = useState('');
  //ms comment : Email typed in the form
  const [courriel, setCourriel] = useState('');
  //ms comment : Where the sending is
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fait' | 'erreur'>('saisie');
  const ouverture = motif === 'ouverture';
  //ms comment : Sends the form
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi') return;
    setEtat('envoi');
    try {
      await attendre({ evenement: id, nom, courriel, langue, motif });
      setEtat('fait');
    } catch {
      setEtat('erreur');
    }
  };
  if (etat === 'fait') return <p role="status">{ouverture ? t.bil.ouvertureFaite : t.bil.attenteFaite}</p>;
  return (
    <section className="bil-attente">
      <h2>{ouverture ? t.bil.ouvertureTitre : t.bil.attenteTitre}</h2>
      <p className="bil-note">{ouverture ? t.bil.ouvertureExplication : t.bil.attenteExplication}</p>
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
          {ouverture ? t.bil.ouvertureValider : t.bil.attenteValider}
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

//ms comment : The page to buy tickets
export function AchatBillets({
  id,
  code: codeDepart = null,
  lien: lienDepart = null,
  integre = false,
}: {
  id: string;
  code?: string | null;
  lien?: string | null;
  integre?: boolean;
}) {
  //ms comment : The event, null while it loads
  const [ev, setEv] = useState<EvenementPublic | null | 'absent' | 'echec'>(null);
  //ms comment : True while the payment opens
  const [paiement, setPaiement] = useState(false);
  //ms comment : Promo code used
  const [code, setCode] = useState<string | null>(lireCodePromo(codeDepart));
  //ms comment : Promo code typed
  const [codeSaisi, setCodeSaisi] = useState(codeDepart ?? '');
  //ms comment : Number of tickets of each kind
  const [qte, setQte] = useState<Record<string, number>>({});
  //ms comment : Price typed, when it is free to choose
  const [libre, setLibre] = useState<Record<string, string>>({});
  //ms comment : Name on each ticket
  const [noms, setNoms] = useState<Record<string, string[]>>({});
  //ms comment : Answers to the questions
  const [reponses, setReponses] = useState<string[]>([]);
  //ms comment : True when the conditions are accepted
  const [accepte, setAccepte] = useState(false);
  //ms comment : True to receive the newsletter
  const [infolettre, setInfolettre] = useState(false);
  //ms comment : Name typed in the form
  const [nom, setNom] = useState('');
  //ms comment : Email typed in the form
  const [courriel, setCourriel] = useState('');
  //ms comment : Step of the form
  const [etat, setEtat] = useState<Etat>('saisie');
  //ms comment : Error shown to the visitor, empty if none
  const [erreur, setErreur] = useState('');
  //ms comment : Free tickets already given, null when none
  const [gratuits, setGratuits] = useState<{ code: string; type: string }[] | null>(null);
  const lien = lireCodeLien(lienDepart);
  /* La visite d'un lien de suivi ne compte qu'une fois, pas a chaque code
     applique. */
  //ms comment : Counts the visit of a link only once
  const visiteComptee = useRef(false);

  //ms comment : Reads the data
  const charger = useCallback(
    (c: string | null) => {
      let vivant = true;
      const q: { id: string; code?: string; ref?: string } = { id };
      if (c) q.code = c;
      if (lien && !visiteComptee.current) {
        q.ref = lien;
        visiteComptee.current = true;
      }
      evenementPublic(q).then(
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
    [id, lien]
  );
  //ms comment : Reads the event, and again with a promo code
  useEffect(() => charger(code), [charger, code]);

  if (ev === null) return <p className="bil-note">{t.chargement}</p>;
  if (ev === 'echec') return <p className="bil-note">{t.bil.chargementEchoue}</p>;
  if (ev === 'absent') return <p className="bil-note">{t.bil.introuvable}</p>;

  if (gratuits) return <Merci etat="gratuit" billets={gratuits} />;

  const billets = ev.types.filter((ty) => ty.genre === 'billet');
  const extras = ev.types.filter((ty) => ty.genre === 'extra');
  const dons = ev.types.filter((ty) => ty.genre === 'don' && !ty.bientot && ty.restant > 0);

  //ms comment : Price typed, in cents
  const libreEnCents = (ty: TypePublic): number | undefined => {
    const v = Number((libre[ty.id] ?? '').replace(',', '.'));
    return Number.isFinite(v) && v > 0 ? Math.round(v * 100) : undefined;
  };
  /* Un don compte des qu'un montant est tape ; il n'entre pas dans le
     nombre d'unites d'une commande. */
  //ms comment : Number of tickets of a kind
  const qteDe = (ty: TypePublic): number => (ty.genre === 'don' ? (libreEnCents(ty) ? 1 : 0) : (qte[ty.id] ?? 0));
  const nombre = ev.types.reduce((s, ty) => s + (ty.genre === 'don' ? 0 : qteDe(ty)), 0);
  const total = ev.types.reduce((s, ty) => s + qteDe(ty) * prixPaye(ty, libreEnCents(ty)), 0);
  //ms comment : Most tickets that can be taken
  const plafond = (ty: TypePublic): number => Math.min(ty.max, ty.restant);
  //ms comment : Adds or removes tickets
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
  const tropBas = ev.types.some((ty) => ty.prix_libre && qteDe(ty) > 0 && (libreEnCents(ty) ?? ty.prix) < ty.prix);
  const avecNoms = ev.noms_par_billet ? billets.filter((ty) => qteDe(ty) > 0) : [];
  //ms comment : Name on a ticket
  const nomDe = (ty: TypePublic, i: number): string => noms[ty.id]?.[i] ?? '';
  //ms comment : Writes the name on a ticket
  const changerNom = (ty: TypePublic, i: number, v: string): void =>
    setNoms((n) => {
      const liste = [...(n[ty.id] ?? [])];
      liste[i] = v;
      return { ...n, [ty.id]: liste };
    });

  //ms comment : Sends the form
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (etat === 'envoi' || etat === 'paiement' || nombre < 1 || tropBas) return;
    setEtat('envoi');
    try {
      const r = await commander({
        evenement: ev.id,
        lignes: ev.types
          .filter((ty) => qteDe(ty) > 0)
          .map((ty) => ({
            type: ty.id,
            quantite: qteDe(ty),
            ...(ty.prix_libre ? { prix: libreEnCents(ty) ?? ty.prix } : {}),
            ...(ev.noms_par_billet && ty.genre === 'billet' ? { noms: Array.from({ length: qteDe(ty) }, (_, i) => nomDe(ty, i)) } : {}),
          })),
        nom,
        courriel,
        langue,
        code,
        lien,
        reponses: ev.questions.map((_, i) => reponses[i] ?? ''),
        infolettre: ev.infolettre && infolettre,
        accepte: ev.conditions ? accepte : false,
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

  const ouverts = billets.filter((ty) => !ty.bientot);
  const toutComplet = ouverts.length > 0 && ouverts.every((ty) => ty.restant <= 0) && billets.every((ty) => !ty.bientot);
  /* Aucun billet d'entree n'est encore en vente : on propose d'etre prevenu. */
  const pasOuvert = billets.length > 0 && billets.every((ty) => ty.bientot);
  const payant = total > 0;

  //ms comment : One kind of ticket with its buttons
  const ligne = (ty: TypePublic) => {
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
          {ty.frais > 0 && !ty.prix_libre && <small>{t.bil.fraisInclus(argent(ty.frais))}</small>}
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
            <p className="bil-note">{[ty.places > 1 ? t.bil.places(ty.places) : '', ty.min > 1 ? t.bil.minimum(ty.min) : ''].filter(Boolean).join(' · ')}</p>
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
            <input inputMode="decimal" placeholder={(ty.prix / 100).toFixed(2)} value={libre[ty.id] ?? ''} onChange={(e) => setLibre((l) => ({ ...l, [ty.id]: e.target.value }))} />
          </label>
        )}
      </li>
    );
  };

  return (
    <article className="bil-achat">
      <header className="bil-tete">
        <h1>{ev.titre}</h1>
        <p className="bil-quand">{dateLongue(ev.debut)}</p>
        <p className="bil-lieu">
          {ev.lieu}
          {ev.adresse ? `, ${ev.adresse}` : ''}
        </p>
        {ev.reporte_de && <p className="bil-alerte">{t.bil.reporteeDe(dateLongue(ev.reporte_de))}</p>}
        <p className="bil-note">{t.bil.vendusPar(ev.organisateur)}</p>
      </header>
      {ev.description && <p className="bil-description">{ev.description}</p>}

      {ev.autres_dates.length > 0 && (
        <nav className="bil-autres-dates" aria-label={t.bil.autresDates}>
          <h2>{t.bil.autresDates}</h2>
          <ul>
            {ev.autres_dates.map((d) => (
              <li key={d.id}>
                <a href={`${lienDeVente(d.id, '')}${integre ? '?integre=1' : ''}`}>{dateLongue(d.debut)}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {pasOuvert && <Attente id={ev.id} motif="ouverture" />}

      <form onSubmit={(e) => void envoyer(e)}>
        <ul className="bil-types">{billets.map(ligne)}</ul>

        {extras.length > 0 && (
          <section className="bil-groupe">
            <h2>{t.bil.extras}</h2>
            <p className="bil-note">{t.bil.extraNote}</p>
            <ul className="bil-types">{extras.map(ligne)}</ul>
          </section>
        )}

        {dons.map((ty) => (
          <section key={ty.id} className="bil-groupe">
            <h2>{ty.nom || t.bil.donTitre}</h2>
            {ty.description && <p className="bil-type-description">{ty.description}</p>}
            <label className="bil-champ">
              <span>{t.bil.donMontant}</span>
              <input inputMode="decimal" value={libre[ty.id] ?? ''} onChange={(e) => setLibre((l) => ({ ...l, [ty.id]: e.target.value }))} />
              {ty.prix > 0 && <small>{t.bil.donDes(argent(ty.prix))}</small>}
            </label>
          </section>
        ))}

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

        {avecNoms.length > 0 && (
          <fieldset className="bil-groupe bil-champs">
            <legend>{t.bil.nomsTitre}</legend>
            {avecNoms.flatMap((ty) =>
              Array.from({ length: qteDe(ty) }, (_, i) => (
                <label key={`${ty.id}-${i}`}>
                  <span>{`${ty.nom} ${i + 1}`}</span>
                  <input required maxLength={120} placeholder={i === 0 ? nom : ''} value={nomDe(ty, i)} onChange={(e) => changerNom(ty, i, e.target.value)} />
                </label>
              ))
            )}
          </fieldset>
        )}

        {ev.questions.length > 0 && (
          <fieldset className="bil-groupe bil-champs">
            <legend>{t.bil.questionsTitre}</legend>
            {ev.questions.map((qu, i) => {
              const val = reponses[i] ?? '';
              //ms comment : Writes an answer
              const poser = (v: string): void =>
                setReponses((r) => {
                  const x = [...r];
                  x[i] = v;
                  return x;
                });
              const libelle = qu.obligatoire ? `${qu.libelle} (${t.bil.obligatoire})` : qu.libelle;
              if (qu.genre === 'case')
                return (
                  <label key={i} className="bil-case">
                    <input type="checkbox" required={qu.obligatoire} checked={val === 'oui'} onChange={(e) => poser(e.target.checked ? 'oui' : '')} />
                    <span>{libelle}</span>
                  </label>
                );
              if (qu.genre === 'choix')
                return (
                  <label key={i}>
                    <span>{libelle}</span>
                    <select required={qu.obligatoire} value={val} onChange={(e) => poser(e.target.value)}>
                      <option value="">{t.bil.choisir}</option>
                      {qu.choix.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              return (
                <label key={i}>
                  <span>{libelle}</span>
                  <input required={qu.obligatoire} maxLength={500} value={val} onChange={(e) => poser(e.target.value)} />
                </label>
              );
            })}
          </fieldset>
        )}

        {ev.conditions && (
          <div className="bil-groupe">
            <details className="bil-options">
              <summary>{t.bil.conditionsOrganisateur}</summary>
              <p className="bil-description">{ev.conditions}</p>
            </details>
            <label className="bil-case">
              <input type="checkbox" required checked={accepte} onChange={(e) => setAccepte(e.target.checked)} />
              <span>{t.bil.accepterConditions}</span>
            </label>
          </div>
        )}

        {ev.infolettre && (
          <label className="bil-case bil-groupe">
            <input type="checkbox" checked={infolettre} onChange={(e) => setInfolettre(e.target.checked)} />
            <span>{t.bil.infolettreCase(ev.organisateur)}</span>
          </label>
        )}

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

      {toutComplet && ev.attente && <Attente id={ev.id} motif="complet" />}
      {!integre && (
        <p className="bil-note">
          <a href="#/billets/retrouver">{t.bil.retrouverLien}</a>
        </p>
      )}
    </article>
  );
}

//ms comment : The page that says thank you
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
//ms comment : The page after the payment
export function MerciBillets({ session, compte }: { session: string; compte: string }) {
  //ms comment : What the payment service says
  const [etat, setEtat] = useState<'paye' | 'attente' | 'chargement'>('chargement');
  //ms comment : Asks whether the payment went through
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

/** #/billets/p/<commande> : une vente composee par la porte, payee par
    carte sur le telephone de l'acheteur. La passerelle rend la session
    Stripe deja ouverte ; le retour de Stripe passe par #/billets/merci. */
//ms comment : Payment on a phone, started at the door
export function PayerALaPorte({ commande }: { commande: string }) {
  //ms comment : Where the payment is
  const [etat, setEtat] = useState<'chargement' | 'payee' | 'erreur'>('chargement');
  //ms comment : Error shown to the visitor, empty if none
  const [erreur, setErreur] = useState('');
  //ms comment : Opens the payment
  useEffect(() => {
    let vivant = true;
    payerALaPorte(commande).then(
      (r) => {
        if (!vivant) return;
        if (r.url) window.location.assign(r.url);
        else setEtat('payee');
      },
      (x: unknown) => {
        if (!vivant) return;
        setErreur(x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);
        setEtat('erreur');
      }
    );
    return () => {
      vivant = false;
    };
  }, [commande]);
  return (
    <article className="bil-achat">
      <header className="bil-tete">
        <h1>{t.bil.payerTitre}</h1>
      </header>
      {etat === 'chargement' && <p role="status">{t.bil.payerVers}</p>}
      {etat === 'payee' && <p role="status">{t.bil.payerFait}</p>}
      {etat === 'erreur' && (
        <p className="bil-alerte" role="alert">
          {erreur}
        </p>
      )}
    </article>
  );
}
