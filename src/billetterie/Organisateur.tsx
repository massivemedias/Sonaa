/* L'ESPACE ORGANISATEUR : #/organisateur. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Dans l'ordre ou l'organisateur en a besoin : son profil, son compte
 * Stripe, puis ses soirees, chacune avec ses chiffres (vendus, entres,
 * ventes, commission, net), son lien de vente, son lien de porte et
 * l'export. Une adresse #/organisateur?soiree=...&titre=... ouvre une
 * nouvelle soiree deja remplie depuis la fiche du calendrier. */

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { t } from '../langue/langue.ts';
import { commission, fraisStripeEstimes, lireEvenement, type StatutEvenement } from '../lib/billetterie.ts';
import {
  ErreurBillets,
  brancherStripe,
  enregistrerEvenement,
  enregistrerOrganisateur,
  etatOrganisateur,
  exporter,
  nouvelleCle,
  type EtatOrganisateur,
  type EvenementOrganisateur,
} from '../lib/billets.ts';
import { EVENEMENT_CONNEXION } from '../lib/porte-ecoute.ts';
import { useSession } from '../lib/useSession.ts';
import { argent, dateLongue } from './commun.tsx';

const SITE = 'https://sonaa.ca';

/** Une date ISO en valeur d'un champ datetime-local, a l'heure du
    navigateur, et l'inverse. */
const versChamp = (iso: string): string => {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const depuisChamp = (v: string): string => (v ? new Date(v).toISOString() : '');

function Copier({ texte }: { texte: string }) {
  const [fait, setFait] = useState(false);
  return (
    <button
      type="button"
      className="bil-lien"
      onClick={() => {
        void navigator.clipboard?.writeText(texte).then(() => {
          setFait(true);
          setTimeout(() => setFait(false), 1500);
        });
      }}
    >
      {fait ? t.bil.orgCopie : t.bil.orgCopier}
    </button>
  );
}

function Profil({ etat, recharger }: { etat: EtatOrganisateur; recharger: () => void }) {
  const o = etat.organisateur;
  const [nom, setNom] = useState(o?.nom ?? '');
  const [courriel, setCourriel] = useState(o?.courriel ?? '');
  const [tps, setTps] = useState(o?.tps ?? '');
  const [tvq, setTvq] = useState(o?.tvq ?? '');
  const [msg, setMsg] = useState('');
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    try {
      await enregistrerOrganisateur({ nom, courriel, tps, tvq });
      setMsg(t.bil.orgEnregistre);
      recharger();
    } catch {
      setMsg(t.bil.erreurAutre);
    }
  };
  return (
    <section>
      <h2>{t.bil.orgProfil}</h2>
      <form className="bil-grille" onSubmit={(e) => void envoyer(e)}>
        <label className="bil-champ">
          <span>{t.bil.orgNom}</span>
          <input required maxLength={120} value={nom} onChange={(e) => setNom(e.target.value)} />
        </label>
        <label className="bil-champ">
          <span>{t.bil.orgCourriel}</span>
          <input type="email" required maxLength={200} value={courriel} onChange={(e) => setCourriel(e.target.value)} />
        </label>
        <label className="bil-champ">
          <span>{t.bil.orgTps}</span>
          <input maxLength={40} value={tps} onChange={(e) => setTps(e.target.value)} />
        </label>
        <label className="bil-champ">
          <span>{t.bil.orgTvq}</span>
          <input maxLength={40} value={tvq} onChange={(e) => setTvq(e.target.value)} />
        </label>
        <p className="bil-actions">
          <button type="submit" className="bil-bouton-discret">
            {t.bil.orgEnregistrer}
          </button>
          {msg && <span role="status">{msg}</span>}
        </p>
      </form>
    </section>
  );
}

function Stripe({ etat }: { etat: EtatOrganisateur }) {
  const o = etat.organisateur;
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  if (!o) return null;
  const exemple = `${argent(2500)} → ${argent(commission(2500))}`;
  const brancher = async (): Promise<void> => {
    setEnvoi(true);
    try {
      window.location.assign((await brancherStripe()).url);
    } catch {
      setErreur(t.bil.erreurAutre);
      setEnvoi(false);
    }
  };
  return (
    <section>
      <h2>{t.bil.orgStripeTitre}</h2>
      <p>{t.bil.orgStripeExplication(exemple)}</p>
      {!etat.paiement ? (
        <p className="bil-note">{t.bil.orgStripeIndispo}</p>
      ) : o.pret ? (
        <p className="bil-ok">{t.bil.orgStripePret}</p>
      ) : (
        <>
          {o.branche && <p className="bil-note">{t.bil.orgStripeAttente}</p>}
          <button type="button" className="bil-bouton" disabled={envoi} onClick={() => void brancher()}>
            {o.branche ? t.bil.orgStripeReprendre : t.bil.orgStripeBrancher}
          </button>
        </>
      )}
      {erreur && <p className="bil-alerte">{erreur}</p>}
    </section>
  );
}

interface TypeForm {
  id: string | null;
  nom: string;
  prix: string;
  quantite: string;
  fin_vente: string;
  vendus: number;
}

function Formulaire({ depart, fermer }: { depart: Partial<EvenementOrganisateur>; fermer: (enregistre: boolean) => void }) {
  const [titre, setTitre] = useState(depart.titre ?? '');
  const [ville, setVille] = useState(depart.ville ?? 'montreal');
  const [lieu, setLieu] = useState(depart.lieu ?? '');
  const [adresse, setAdresse] = useState(depart.adresse ?? '');
  const [debut, setDebut] = useState(depart.debut ? versChamp(depart.debut) : '');
  const [description, setDescription] = useState(depart.description ?? '');
  const [soiree, setSoiree] = useState(depart.soiree_id ?? '');
  const [statut, setStatut] = useState<StatutEvenement>(depart.statut ?? 'brouillon');
  const [types, setTypes] = useState<TypeForm[]>(
    depart.types?.filter((x) => x.actif).map((x) => ({ id: x.id, nom: x.nom, prix: (x.prix / 100).toFixed(2), quantite: String(x.quantite), fin_vente: x.fin_vente ? versChamp(x.fin_vente) : '', vendus: x.vendus })) ?? [
      { id: null, nom: '', prix: '', quantite: '100', fin_vente: '', vendus: 0 },
    ]
  );
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const majType = (i: number, champ: keyof TypeForm, v: string): void => setTypes((l) => l.map((x, j) => (j === i ? { ...x, [champ]: v } : x)));

  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const corps = {
      id: depart.id ?? null,
      soiree_id: soiree,
      titre,
      ville: ville.trim().toLowerCase(),
      lieu,
      adresse,
      debut: depart.debut && versChamp(depart.debut) === debut ? depart.debut : depuisChamp(debut),
      description,
      statut,
      types: types.map((x) => ({ id: x.id, nom: x.nom, prix: Math.round(Number(x.prix.replace(',', '.')) * 100), quantite: Number(x.quantite), fin_vente: x.fin_vente ? depuisChamp(x.fin_vente) : null })),
    };
    const lu = lireEvenement(corps);
    if (typeof lu === 'string') {
      setErreur(t.bil.orgErreur(lu));
      return;
    }
    setEnvoi(true);
    try {
      await enregistrerEvenement(corps);
      fermer(true);
    } catch (x) {
      setErreur(x instanceof ErreurBillets ? t.bil.orgErreur(x.code) : t.bil.erreurAutre);
      setEnvoi(false);
    }
  };

  return (
    <form className="bil-grille bil-formulaire" onSubmit={(e) => void envoyer(e)}>
      <label className="bil-champ bil-large">
        <span>{t.bil.orgTitreSoiree}</span>
        <input required maxLength={200} value={titre} onChange={(e) => setTitre(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgDebut}</span>
        <input type="datetime-local" required value={debut} onChange={(e) => setDebut(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgVille}</span>
        <input required pattern="[a-z0-9-]{2,60}" value={ville} onChange={(e) => setVille(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgLieu}</span>
        <input required maxLength={200} value={lieu} onChange={(e) => setLieu(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgAdresse}</span>
        <input maxLength={300} value={adresse} onChange={(e) => setAdresse(e.target.value)} />
      </label>
      <label className="bil-champ bil-large">
        <span>{t.bil.orgDescription}</span>
        <textarea rows={3} maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgSoireeId}</span>
        <input maxLength={120} value={soiree} onChange={(e) => setSoiree(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgStatut}</span>
        <select value={statut} onChange={(e) => setStatut(e.target.value as StatutEvenement)}>
          {(['brouillon', 'en_vente', 'termine', 'annule'] as const).map((s) => (
            <option key={s} value={s}>
              {t.bil.statuts[s]}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="bil-large bil-types-form">
        <legend>{t.bil.orgTypes}</legend>
        {types.map((x, i) => {
          const cents = Math.round(Number(x.prix.replace(',', '.')) * 100) || 0;
          return (
            <div key={x.id ?? `n${i}`} className="bil-type-ligne">
              <label className="bil-champ">
                <span>{t.bil.orgTypeNom}</span>
                <input required maxLength={80} value={x.nom} onChange={(e) => majType(i, 'nom', e.target.value)} />
              </label>
              <label className="bil-champ">
                <span>{t.bil.orgTypePrix}</span>
                <input required inputMode="decimal" value={x.prix} onChange={(e) => majType(i, 'prix', e.target.value)} />
                {cents > 0 && <small>{t.bil.orgCommissionDe(argent(commission(cents)))}</small>}
              </label>
              <label className="bil-champ">
                <span>{t.bil.orgTypeQuantite}</span>
                <input required type="number" min={x.vendus} max={100000} value={x.quantite} onChange={(e) => majType(i, 'quantite', e.target.value)} />
              </label>
              <label className="bil-champ">
                <span>{t.bil.orgTypeFin}</span>
                <input type="datetime-local" value={x.fin_vente} onChange={(e) => majType(i, 'fin_vente', e.target.value)} />
              </label>
              {types.length > 1 && (
                <button type="button" className="bil-lien" onClick={() => setTypes((l) => l.filter((_, j) => j !== i))}>
                  {t.bil.orgTypeRetirer}
                </button>
              )}
            </div>
          );
        })}
        {types.length < 12 && (
          <button type="button" className="bil-lien" onClick={() => setTypes((l) => [...l, { id: null, nom: '', prix: '', quantite: '100', fin_vente: '', vendus: 0 }])}>
            {t.bil.orgTypeAjouter}
          </button>
        )}
      </fieldset>

      <p className="bil-actions bil-large">
        <button type="submit" className="bil-bouton" disabled={envoi}>
          {t.bil.orgSauver}
        </button>
        <button type="button" className="bil-lien" onClick={() => fermer(false)}>
          {t.bil.orgFermer}
        </button>
        {erreur && (
          <span className="bil-alerte" role="alert">
            {erreur}
          </span>
        )}
      </p>
    </form>
  );
}

function Soiree({ ev, modifier, recharger }: { ev: EvenementOrganisateur; modifier: () => void; recharger: () => void }) {
  const vente = `${SITE}/#/billets/${ev.id}`;
  const porte = `${SITE}/#/porte/${ev.id}/${ev.cle_scan}`;
  const net = ev.brut - ev.commission - fraisStripeEstimes(ev.brut);
  const chiffres: [string, string][] = [
    [t.bil.orgVendus, String(ev.vendus)],
    [t.bil.orgEntres, String(ev.entres)],
    [t.bil.orgBrut, argent(ev.brut)],
    [t.bil.orgCommission, argent(ev.commission)],
    [t.bil.orgNet, argent(Math.max(0, net))],
  ];
  return (
    <li className="bil-soiree">
      <header>
        <h3>{ev.titre}</h3>
        <p className="bil-note">
          {dateLongue(ev.debut)} · {ev.lieu} · {t.bil.statuts[ev.statut]}
        </p>
      </header>
      <dl className="bil-chiffres">
        {chiffres.map(([mot, valeur]) => (
          <div key={mot}>
            <dt>{mot}</dt>
            <dd>{valeur}</dd>
          </div>
        ))}
      </dl>
      <p className="bil-ligne-lien">
        <span>{t.bil.orgLienVente}</span> <a href={vente}>{vente}</a> <Copier texte={vente} />
      </p>
      <p className="bil-ligne-lien">
        <span>{t.bil.orgLienPorte}</span> <a href={porte}>{porte}</a> <Copier texte={porte} />
      </p>
      <p className="bil-note">{t.bil.orgLienPorteNote}</p>
      <p className="bil-actions">
        <button type="button" className="bil-bouton-discret" onClick={modifier}>
          {t.bil.orgModifier}
        </button>
        <button type="button" className="bil-lien" onClick={() => void exporter(ev.id, ev.titre)}>
          {t.bil.orgExport}
        </button>
        <button type="button" className="bil-lien" onClick={() => void nouvelleCle(ev.id).then(recharger)}>
          {t.bil.orgNouvelleCle}
        </button>
      </p>
    </li>
  );
}

function departDeLAdresse(): Partial<EvenementOrganisateur> | null {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  if (!q.get('soiree') && !q.get('titre')) return null;
  return {
    soiree_id: q.get('soiree'),
    titre: q.get('titre') ?? '',
    ville: q.get('ville') ?? 'montreal',
    lieu: q.get('lieu') ?? '',
    debut: q.get('debut') ?? '',
  };
}

export function Organisateur() {
  const { session, chargement } = useSession();
  const [etat, setEtat] = useState<EtatOrganisateur | null | 'echec'>(null);
  const [edition, setEdition] = useState<Partial<EvenementOrganisateur> | null>(departDeLAdresse);

  const recharger = useCallback(() => {
    etatOrganisateur().then(setEtat, () => setEtat('echec'));
  }, []);

  useEffect(() => {
    document.title = `${t.bil.orgTitre} · SONAA`;
    if (session) recharger();
  }, [session, recharger]);

  let corps;
  if (chargement) corps = <p className="bil-note">{t.chargement}</p>;
  else if (!session)
    corps = (
      <section>
        <p>{t.bil.orgConnexion}</p>
        <button type="button" className="bil-bouton" onClick={() => window.dispatchEvent(new CustomEvent(EVENEMENT_CONNEXION, { detail: t.bil.orgConnexion }))}>
          {t.bil.orgSeConnecter}
        </button>
      </section>
    );
  else if (etat === null) corps = <p className="bil-note">{t.chargement}</p>;
  else if (etat === 'echec') corps = <p className="bil-note">{t.bil.chargementEchoue}</p>;
  else
    corps = (
      <>
        <Profil key={etat.organisateur?.nom ?? 'nouveau'} etat={etat} recharger={recharger} />
        <Stripe etat={etat} />
        {etat.organisateur && (
          <section>
            <h2>{t.bil.orgEvenements}</h2>
            {edition ? (
              <Formulaire
                depart={edition}
                fermer={(ok) => {
                  setEdition(null);
                  if (ok) recharger();
                }}
              />
            ) : (
              <button type="button" className="bil-bouton-discret" onClick={() => setEdition({})}>
                {t.bil.orgNouvelle}
              </button>
            )}
            {etat.evenements.length === 0 ? (
              <p className="bil-note">{t.bil.orgAucune}</p>
            ) : (
              <ul className="bil-soirees">
                {etat.evenements.map((ev) => (
                  <Soiree key={ev.id} ev={ev} modifier={() => setEdition(ev)} recharger={recharger} />
                ))}
              </ul>
            )}
          </section>
        )}
      </>
    );

  return (
    <article className="bil-organisateur">
      <header className="bil-tete">
        <h1>{t.bil.orgTitre}</h1>
        <p className="bil-lede">{t.bil.orgLede}</p>
      </header>
      {corps}
    </article>
  );
}
