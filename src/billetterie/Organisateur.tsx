/* L'ESPACE ORGANISATEUR : #/organisateur. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Dans l'ordre ou l'organisateur en a besoin : son profil, son compte
 * Stripe, puis ses soirees. Chaque soiree montre ses chiffres et ses liens
 * (vente, porte, code a coller dans son site, affiche QR), puis, a deplier :
 * les commandes (chercher, corriger, renvoyer, rembourser), les invites,
 * la liste d'attente, un message aux participants, le rapport, et
 * l'annulation de la soiree avec remboursement de tout le monde.
 *
 * Une adresse #/organisateur?soiree=...&titre=... ouvre une nouvelle soiree
 * deja remplie depuis la fiche du calendrier. */

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { langue, t } from '../langue/langue.ts';
import { commission, fraisStripeEstimes, lienDeVente, lireEvenement, lireInvites, normaliser, type StatutEvenement } from '../lib/billetterie.ts';
import {
  ErreurBillets,
  annulerSoiree,
  brancherStripe,
  commandes as lireCommandes,
  ecrireParticipants,
  enregistrerEvenement,
  enregistrerOrganisateur,
  etatOrganisateur,
  exporter,
  inviter,
  listeAttente,
  modifierCommande,
  nouvelleCle,
  prevenirAttente,
  rapport as lireRapport,
  rembourser,
  renvoyer,
  type CommandeOrganisateur,
  type EtatOrganisateur,
  type EvenementOrganisateur,
  type Rapport,
} from '../lib/billets.ts';
import { EVENEMENT_CONNEXION } from '../lib/porte-ecoute.ts';
import { useSession } from '../lib/useSession.ts';
import { argent, dateLongue, heure, svgDuQR } from './commun.tsx';

const SITE = 'https://sonaa.ca';

/** Une date ISO en valeur d'un champ datetime-local, a l'heure du
    navigateur, et l'inverse. */
const versChamp = (iso: string | null | undefined): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const depuisChamp = (v: string): string => (v ? new Date(v).toISOString() : '');
const cents = (v: string): number => Math.round(Number(v.replace(',', '.')) * 100) || 0;
const erreurLue = (x: unknown): string => (x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);

function telecharger(nom: string, contenu: string, type: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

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
  const [notifier, setNotifier] = useState(o?.notifier ?? false);
  const [msg, setMsg] = useState('');
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    try {
      await enregistrerOrganisateur({ nom, courriel, tps, tvq, notifier });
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
        <label className="bil-case bil-large">
          <input type="checkbox" checked={notifier} onChange={(e) => setNotifier(e.target.checked)} />
          {t.bil.orgNotifier}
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

/* ═══ LE FORMULAIRE D'UNE SOIREE ═══ */

interface TypeForm {
  k: string;
  id: string | null;
  nom: string;
  description: string;
  prix: string;
  prix_libre: boolean;
  quantite: string;
  places: string;
  min: string;
  max: string;
  debut_vente: string;
  fin_vente: string;
  cache: boolean;
  /** La cle locale du palier precedent. */
  apres: string;
  vendus: number;
}

interface CodeForm {
  k: string;
  code: string;
  genre: 'pc' | 'fixe' | 'acces';
  valeur: string;
  max: string;
  fin: string;
  types: string[];
  debloque: boolean;
  utilises: number;
}

let compteurCles = 0;
const nouvelleCleLocale = (): string => `n${++compteurCles}`;
const typeVide = (): TypeForm => ({
  k: nouvelleCleLocale(),
  id: null,
  nom: '',
  description: '',
  prix: '',
  prix_libre: false,
  quantite: '100',
  places: '1',
  min: '1',
  max: '10',
  debut_vente: '',
  fin_vente: '',
  cache: false,
  apres: '',
  vendus: 0,
});
const codeVide = (): CodeForm => ({ k: nouvelleCleLocale(), code: '', genre: 'pc', valeur: '', max: '', fin: '', types: [], debloque: false, utilises: 0 });

function Formulaire({ depart, fermer }: { depart: Partial<EvenementOrganisateur>; fermer: (enregistre: boolean) => void }) {
  const [titre, setTitre] = useState(depart.titre ?? '');
  const [ville, setVille] = useState(depart.ville ?? 'montreal');
  const [lieu, setLieu] = useState(depart.lieu ?? '');
  const [adresse, setAdresse] = useState(depart.adresse ?? '');
  const [debut, setDebut] = useState(versChamp(depart.debut));
  const [description, setDescription] = useState(depart.description ?? '');
  const [soiree, setSoiree] = useState(depart.soiree_id ?? '');
  const [statut, setStatut] = useState<StatutEvenement>(depart.statut ?? 'brouillon');
  const [capacite, setCapacite] = useState(depart.capacite ? String(depart.capacite) : '');
  const [attente, setAttente] = useState(depart.liste_attente ?? true);
  const [ventePorte, setVentePorte] = useState(depart.vente_porte ?? false);
  const [rappel, setRappel] = useState(depart.rappel ?? true);
  const [types, setTypes] = useState<TypeForm[]>(() => {
    const actifs = depart.types?.filter((x) => x.actif) ?? [];
    if (actifs.length === 0) return [typeVide()];
    return actifs.map((x) => ({
      k: x.id,
      id: x.id,
      nom: x.nom,
      description: x.description ?? '',
      prix: (x.prix / 100).toFixed(2),
      prix_libre: x.prix_libre,
      quantite: String(x.quantite),
      places: String(x.places),
      min: String(x.min),
      max: String(x.max),
      debut_vente: versChamp(x.debut_vente),
      fin_vente: versChamp(x.fin_vente),
      cache: x.cache,
      apres: x.apres && actifs.some((y) => y.id === x.apres) ? x.apres : '',
      vendus: x.vendus,
    }));
  });
  const [codes, setCodes] = useState<CodeForm[]>(
    () =>
      depart.codes?.map((c) => ({
        k: nouvelleCleLocale(),
        code: c.code,
        genre: c.rabais_pc > 0 ? 'pc' : c.rabais_fixe > 0 ? 'fixe' : 'acces',
        valeur: c.rabais_pc > 0 ? String(c.rabais_pc) : c.rabais_fixe > 0 ? (c.rabais_fixe / 100).toFixed(2) : '',
        max: c.max ? String(c.max) : '',
        fin: versChamp(c.fin),
        types: [...(c.types ?? [])],
        debloque: c.debloque,
        utilises: c.utilises,
      })) ?? []
  );
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  const majType = <K extends keyof TypeForm>(i: number, champ: K, v: TypeForm[K]): void => setTypes((l) => l.map((x, j) => (j === i ? { ...x, [champ]: v } : x)));
  const majCode = <K extends keyof CodeForm>(i: number, champ: K, v: CodeForm[K]): void => setCodes((l) => l.map((x, j) => (j === i ? { ...x, [champ]: v } : x)));
  const rang = (k: string): number => types.findIndex((y) => y.k === k);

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
      capacite: capacite.trim() ? Number(capacite) : null,
      liste_attente: attente,
      vente_porte: ventePorte,
      rappel,
      types: types.map((x) => ({
        id: x.id,
        nom: x.nom,
        description: x.description,
        prix: cents(x.prix),
        prix_libre: x.prix_libre,
        quantite: Number(x.quantite),
        places: Number(x.places),
        min: Number(x.min),
        max: Number(x.max),
        debut_vente: x.debut_vente ? depuisChamp(x.debut_vente) : null,
        fin_vente: x.fin_vente ? depuisChamp(x.fin_vente) : null,
        cache: x.cache,
        apres: x.apres && rang(x.apres) >= 0 ? rang(x.apres) : null,
      })),
      codes: codes
        .filter((c) => c.code.trim())
        .map((c) => ({
          code: c.code,
          rabais_pc: c.genre === 'pc' ? Number(c.valeur) || 0 : 0,
          rabais_fixe: c.genre === 'fixe' ? cents(c.valeur) : 0,
          max: c.max.trim() ? Number(c.max) : null,
          fin: c.fin ? depuisChamp(c.fin) : null,
          types: c.types.map(rang).filter((r) => r >= 0),
          debloque: c.genre === 'acces' || c.debloque,
        })),
    };
    const lu = lireEvenement(corps);
    if (typeof lu === 'string') {
      setErreur(t.bil.orgErreur(t.bil.orgChamps[lu] ?? lu));
      return;
    }
    setEnvoi(true);
    try {
      await enregistrerEvenement(lu);
      fermer(true);
    } catch (x) {
      setErreur(x instanceof ErreurBillets ? t.bil.orgErreur(t.bil.orgChamps[x.code] ?? x.code) : t.bil.erreurAutre);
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
          {(['brouillon', 'en_vente', 'termine'] as const).map((s) => (
            <option key={s} value={s}>
              {t.bil.statuts[s]}
            </option>
          ))}
          {statut === 'annule' && <option value="annule">{t.bil.statuts.annule}</option>}
        </select>
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgCapacite}</span>
        <input type="number" min={1} max={100000} value={capacite} onChange={(e) => setCapacite(e.target.value)} />
      </label>
      <div className="bil-large bil-cases-ligne">
        <label className="bil-case">
          <input type="checkbox" checked={attente} onChange={(e) => setAttente(e.target.checked)} />
          {t.bil.orgListeAttente}
        </label>
        <label className="bil-case">
          <input type="checkbox" checked={ventePorte} onChange={(e) => setVentePorte(e.target.checked)} />
          {t.bil.orgVentePorte}
        </label>
        <label className="bil-case">
          <input type="checkbox" checked={rappel} onChange={(e) => setRappel(e.target.checked)} />
          {t.bil.orgRappel}
        </label>
      </div>

      <fieldset className="bil-large bil-types-form">
        <legend>{t.bil.orgTypes}</legend>
        {types.map((x, i) => {
          const c = cents(x.prix);
          return (
            <div key={x.k} className="bil-type-ligne">
              <label className="bil-champ">
                <span>{t.bil.orgTypeNom}</span>
                <input required maxLength={80} value={x.nom} onChange={(e) => majType(i, 'nom', e.target.value)} />
              </label>
              <label className="bil-champ">
                <span>{x.prix_libre ? t.bil.orgTypePrixMin : t.bil.orgTypePrix}</span>
                <input required inputMode="decimal" value={x.prix} onChange={(e) => majType(i, 'prix', e.target.value)} />
                {c > 0 && <small>{t.bil.orgCommissionDe(argent(commission(c)))}</small>}
              </label>
              <label className="bil-champ">
                <span>{t.bil.orgTypeQuantite}</span>
                <input required type="number" min={x.vendus} max={100000} value={x.quantite} onChange={(e) => majType(i, 'quantite', e.target.value)} />
              </label>
              <details className="bil-options bil-large">
                <summary>{t.bil.orgTypeOptions}</summary>
                <div className="bil-grille">
                  <label className="bil-champ bil-large">
                    <span>{t.bil.orgTypeDescription}</span>
                    <input maxLength={300} value={x.description} onChange={(e) => majType(i, 'description', e.target.value)} />
                  </label>
                  <label className="bil-champ">
                    <span>{t.bil.orgTypeDebut}</span>
                    <input type="datetime-local" value={x.debut_vente} onChange={(e) => majType(i, 'debut_vente', e.target.value)} />
                  </label>
                  <label className="bil-champ">
                    <span>{t.bil.orgTypeFin}</span>
                    <input type="datetime-local" value={x.fin_vente} onChange={(e) => majType(i, 'fin_vente', e.target.value)} />
                  </label>
                  <label className="bil-champ">
                    <span>{t.bil.orgTypePlaces}</span>
                    <input type="number" min={1} max={10} value={x.places} onChange={(e) => majType(i, 'places', e.target.value)} />
                  </label>
                  <label className="bil-champ">
                    <span>{t.bil.orgTypeMin}</span>
                    <input type="number" min={1} max={10} value={x.min} onChange={(e) => majType(i, 'min', e.target.value)} />
                  </label>
                  <label className="bil-champ">
                    <span>{t.bil.orgTypeMax}</span>
                    <input type="number" min={1} max={10} value={x.max} onChange={(e) => majType(i, 'max', e.target.value)} />
                  </label>
                  {types.length > 1 && (
                    <label className="bil-champ">
                      <span>{t.bil.orgTypeApres}</span>
                      <select value={x.apres} onChange={(e) => majType(i, 'apres', e.target.value)}>
                        <option value="">{t.bil.orgTypeApresAucun}</option>
                        {types
                          .filter((y) => y.k !== x.k)
                          .map((y) => (
                            <option key={y.k} value={y.k}>
                              {y.nom || '…'}
                            </option>
                          ))}
                      </select>
                    </label>
                  )}
                  <label className="bil-case">
                    <input type="checkbox" checked={x.prix_libre} onChange={(e) => majType(i, 'prix_libre', e.target.checked)} />
                    {t.bil.orgTypePrixLibre}
                  </label>
                  <label className="bil-case">
                    <input type="checkbox" checked={x.cache} onChange={(e) => majType(i, 'cache', e.target.checked)} />
                    {t.bil.orgTypeCache}
                  </label>
                </div>
              </details>
              {types.length > 1 && x.vendus === 0 && (
                <button type="button" className="bil-lien" onClick={() => setTypes((l) => l.filter((_, j) => j !== i))}>
                  {t.bil.orgTypeRetirer}
                </button>
              )}
            </div>
          );
        })}
        {types.length < 12 && (
          <button type="button" className="bil-lien" onClick={() => setTypes((l) => [...l, typeVide()])}>
            {t.bil.orgTypeAjouter}
          </button>
        )}
      </fieldset>

      <fieldset className="bil-large bil-types-form">
        <legend>{t.bil.orgCodes}</legend>
        <p className="bil-note">{t.bil.orgCodesNote}</p>
        {codes.map((c, i) => (
          <div key={c.k} className="bil-type-ligne">
            <label className="bil-champ">
              <span>{t.bil.orgCode}</span>
              <input required maxLength={30} pattern="[A-Za-z0-9_\-]{3,30}" value={c.code} onChange={(e) => majCode(i, 'code', e.target.value.toUpperCase())} />
              {c.utilises > 0 && <small>{t.bil.orgCodeUtilise(c.utilises)}</small>}
            </label>
            <label className="bil-champ">
              <span>{t.bil.orgCodeGenre}</span>
              <select value={c.genre} onChange={(e) => majCode(i, 'genre', e.target.value as CodeForm['genre'])}>
                <option value="pc">{t.bil.orgCodeGenres.pc}</option>
                <option value="fixe">{t.bil.orgCodeGenres.fixe}</option>
                <option value="acces">{t.bil.orgCodeGenres.acces}</option>
              </select>
            </label>
            {c.genre !== 'acces' && (
              <label className="bil-champ">
                <span>{c.genre === 'pc' ? t.bil.orgCodePc : t.bil.orgCodeFixe}</span>
                <input required inputMode="decimal" value={c.valeur} onChange={(e) => majCode(i, 'valeur', e.target.value)} />
              </label>
            )}
            <details className="bil-options bil-large">
              <summary>{t.bil.orgTypeOptions}</summary>
              <div className="bil-grille">
                <label className="bil-champ">
                  <span>{t.bil.orgCodeMax}</span>
                  <input type="number" min={1} max={100000} value={c.max} onChange={(e) => majCode(i, 'max', e.target.value)} />
                </label>
                <label className="bil-champ">
                  <span>{t.bil.orgCodeFin}</span>
                  <input type="datetime-local" value={c.fin} onChange={(e) => majCode(i, 'fin', e.target.value)} />
                </label>
                <fieldset className="bil-cases bil-large">
                  <legend>{t.bil.orgCodeTypes}</legend>
                  {types.map((y) => (
                    <label key={y.k}>
                      <input
                        type="checkbox"
                        checked={c.types.includes(y.k)}
                        onChange={(e) => majCode(i, 'types', e.target.checked ? [...c.types, y.k] : c.types.filter((z) => z !== y.k))}
                      />
                      {y.nom || '…'}
                    </label>
                  ))}
                </fieldset>
                {c.genre !== 'acces' && (
                  <label className="bil-case bil-large">
                    <input type="checkbox" checked={c.debloque} onChange={(e) => majCode(i, 'debloque', e.target.checked)} />
                    {t.bil.orgCodeDebloque}
                  </label>
                )}
              </div>
            </details>
            <button type="button" className="bil-lien" onClick={() => setCodes((l) => l.filter((_, j) => j !== i))}>
              {t.bil.orgTypeRetirer}
            </button>
          </div>
        ))}
        {codes.length < 50 && (
          <button type="button" className="bil-lien" onClick={() => setCodes((l) => [...l, codeVide()])}>
            {t.bil.orgCodeAjouter}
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

/* ═══ LES PANNEAUX D'UNE SOIREE ═══ */

/** Un panneau qui ne charge ses donnees qu'a l'ouverture. */
function Panneau({ titre, children }: { titre: string; children: (ouvert: boolean) => ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <details className="bil-panneau" onToggle={(e) => setOuvert((e.target as HTMLDetailsElement).open)}>
      <summary>{titre}</summary>
      {ouvert && children(ouvert)}
    </details>
  );
}

function Commandes({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  const [liste, setListe] = useState<CommandeOrganisateur[] | null | 'echec'>(null);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');
  const [edition, setEdition] = useState<{ id: string; nom: string; courriel: string } | null>(null);
  const [confirmer, setConfirmer] = useState<string | null>(null);

  const charger = useCallback(() => {
    lireCommandes(ev.id).then(setListe, () => setListe('echec'));
  }, [ev.id]);
  useEffect(charger, [charger]);

  const trouvees = useMemo(() => {
    if (!Array.isArray(liste)) return [];
    const mots = normaliser(q).split(' ').filter(Boolean);
    if (mots.length === 0) return liste;
    return liste.filter((c) => {
      const foin = normaliser(`${c.nom} ${c.courriel ?? ''} ${c.billets.map((b) => `${b.code} ${b.detenteur}`).join(' ')}`);
      return mots.every((m) => foin.includes(m));
    });
  }, [liste, q]);

  const agir = async (f: () => Promise<unknown>, ok: string): Promise<void> => {
    setMsg('');
    try {
      await f();
      setMsg(ok);
      charger();
      recharger();
    } catch (x) {
      setMsg(erreurLue(x));
    }
    setConfirmer(null);
  };

  if (liste === null) return <p className="bil-note">{t.chargement}</p>;
  if (liste === 'echec') return <p className="bil-note">{t.bil.chargementEchoue}</p>;
  return (
    <div className="bil-commandes">
      <label className="bil-champ">
        <span>{t.bil.orgChercherCommande}</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {msg && (
        <p className="bil-note" role="status">
          {msg}
        </p>
      )}
      {trouvees.length === 0 && <p className="bil-note">{t.bil.porteAucun}</p>}
      <ul>
        {trouvees.slice(0, 100).map((c) => (
          <li key={c.id} className="bil-commande">
            <p className="bil-commande-tete">
              <strong>{c.nom}</strong> {c.courriel && <span>{c.courriel}</span>}
              <span className="bil-note">
                {dateLongue(c.payee ?? c.cree)} · {t.bil.orgSources[c.source]} · {argent(c.montant)}
                {c.code_promo ? ` · ${c.code_promo}` : ''}
                {c.statut === 'remboursee' ? ` · ${t.bil.orgRemboursee}` : c.rembourse > 0 ? ` · ${t.bil.orgRembourseEnPartie(argent(c.rembourse))}` : ''}
              </span>
            </p>
            <ul className="bil-commande-billets">
              {c.billets.map((b) => (
                <li key={b.code}>
                  <span>
                    {b.type} · {b.detenteur} · {b.code.slice(-6)} · {b.statut === 'valide' ? (b.scanne ? t.bil.porteEntreA(heure(b.scanne)) : t.bil.orgValide) : t.bil.orgStatutsBillet[b.statut]}
                  </span>
                  {c.source === 'en_ligne' && b.statut === 'valide' && !b.scanne && b.prix > 0 && c.statut !== 'remboursee' && (
                    <button type="button" className="bil-lien" onClick={() => void agir(() => rembourser(ev.id, c.id, b.code), t.bil.orgRembourseFait)}>
                      {t.bil.orgRembourserBillet(argent(b.prix))}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {edition?.id === c.id ? (
              <form
                className="bil-champs"
                onSubmit={(e) => {
                  e.preventDefault();
                  void agir(() => modifierCommande(c.id, edition.nom, edition.courriel.trim() || null), t.bil.orgEnregistre).then(() => setEdition(null));
                }}
              >
                <label>
                  <span>{t.bil.nom}</span>
                  <input required maxLength={120} value={edition.nom} onChange={(e) => setEdition({ ...edition, nom: e.target.value })} />
                </label>
                <label>
                  <span>{t.bil.courriel}</span>
                  <input type="email" maxLength={200} value={edition.courriel} onChange={(e) => setEdition({ ...edition, courriel: e.target.value })} />
                </label>
                <button type="submit" className="bil-bouton-discret">
                  {t.bil.orgEnregistrer}
                </button>
                <button type="button" className="bil-lien" onClick={() => setEdition(null)}>
                  {t.bil.orgFermer}
                </button>
              </form>
            ) : (
              <p className="bil-actions">
                <button type="button" className="bil-lien" onClick={() => setEdition({ id: c.id, nom: c.nom, courriel: c.courriel ?? '' })}>
                  {t.bil.orgModifier}
                </button>
                {c.courriel && c.statut !== 'remboursee' && (
                  <button type="button" className="bil-lien" onClick={() => void agir(() => renvoyer(c.id), t.bil.orgRenvoye)}>
                    {t.bil.orgRenvoyer}
                  </button>
                )}
                {c.source === 'en_ligne' && c.statut !== 'remboursee' && c.montant - c.rembourse > 0 &&
                  (confirmer === c.id ? (
                    <button type="button" className="bil-bouton-discret" onClick={() => void agir(() => rembourser(ev.id, c.id, null), t.bil.orgRembourseFait)}>
                      {t.bil.orgRembourserConfirmer(argent(c.montant - c.rembourse))}
                    </button>
                  ) : (
                    <button type="button" className="bil-lien" onClick={() => setConfirmer(c.id)}>
                      {t.bil.orgRembourser}
                    </button>
                  ))}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Invites({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  const [texte, setTexte] = useState('');
  const [envoyer, setEnvoyer] = useState(true);
  const [msg, setMsg] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const lus = useMemo(() => lireInvites(texte), [texte]);
  const ajouter = async (): Promise<void> => {
    if (lus.length === 0 || envoi) return;
    setEnvoi(true);
    try {
      const r = await inviter(ev.id, lus, langue, envoyer);
      setMsg(t.bil.orgInvitesFait(r.ajoutes, r.billets));
      setTexte('');
      recharger();
    } catch (x) {
      setMsg(erreurLue(x));
    }
    setEnvoi(false);
  };
  return (
    <div>
      <p className="bil-note">{t.bil.orgInvitesNote}</p>
      <label className="bil-champ">
        <span>{t.bil.orgInvitesListe}</span>
        <textarea rows={6} value={texte} placeholder={t.bil.orgInvitesExemple} onChange={(e) => setTexte(e.target.value)} />
      </label>
      <label className="bil-case">
        <input type="checkbox" checked={envoyer} onChange={(e) => setEnvoyer(e.target.checked)} />
        {t.bil.orgInvitesEnvoyer}
      </label>
      <p className="bil-actions">
        <button type="button" className="bil-bouton-discret" disabled={lus.length === 0 || envoi} onClick={() => void ajouter()}>
          {t.bil.orgInvitesAjouter(lus.length)}
        </button>
        {msg && <span role="status">{msg}</span>}
      </p>
    </div>
  );
}

function Attente({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  const [liste, setListe] = useState<{ nom: string; courriel: string; cree: string; prevenu: string | null }[] | null>(null);
  const [msg, setMsg] = useState('');
  const charger = useCallback(() => {
    listeAttente(ev.id).then(setListe, () => setListe([]));
  }, [ev.id]);
  useEffect(charger, [charger]);
  if (liste === null) return <p className="bil-note">{t.chargement}</p>;
  return (
    <div>
      <p className="bil-note">{t.bil.orgAttenteNote}</p>
      {liste.length === 0 ? (
        <p className="bil-note">{t.bil.porteAucun}</p>
      ) : (
        <ol className="bil-attente-liste">
          {liste.map((x) => (
            <li key={x.courriel}>
              {x.nom} · {x.courriel}
              {x.prevenu ? ` · ${t.bil.orgAttentePrevenu(dateLongue(x.prevenu))}` : ''}
            </li>
          ))}
        </ol>
      )}
      {ev.attente_a_prevenir > 0 && (
        <p className="bil-actions">
          <button
            type="button"
            className="bil-bouton-discret"
            onClick={() =>
              void prevenirAttente(ev.id).then(
                (r) => {
                  setMsg(t.bil.orgAttentePrevenus(r.prevenus));
                  charger();
                  recharger();
                },
                (x: unknown) => setMsg(erreurLue(x))
              )
            }
          >
            {t.bil.orgAttentePrevenir}
          </button>
          {msg && <span role="status">{msg}</span>}
        </p>
      )}
    </div>
  );
}

function Message({ ev }: { ev: EvenementOrganisateur }) {
  const [sujet, setSujet] = useState('');
  const [texte, setTexte] = useState('');
  const [type, setType] = useState('');
  const [msg, setMsg] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const envoyer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (envoi) return;
    setEnvoi(true);
    try {
      const r = await ecrireParticipants({ evenement: ev.id, sujet, texte, type: type || null });
      setMsg(t.bil.orgMessageFait(r.envoyes));
      setSujet('');
      setTexte('');
    } catch (x) {
      setMsg(erreurLue(x));
    }
    setEnvoi(false);
  };
  return (
    <form className="bil-grille" onSubmit={(e) => void envoyer(e)}>
      <p className="bil-note bil-large">{t.bil.orgMessageNote}</p>
      <label className="bil-champ">
        <span>{t.bil.orgMessageSujet}</span>
        <input required maxLength={150} value={sujet} onChange={(e) => setSujet(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgMessagePour}</span>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t.bil.orgMessageTous}</option>
          {ev.types.map((x) => (
            <option key={x.id} value={x.id}>
              {x.nom}
            </option>
          ))}
        </select>
      </label>
      <label className="bil-champ bil-large">
        <span>{t.bil.orgMessageTexte}</span>
        <textarea required rows={5} maxLength={4000} value={texte} onChange={(e) => setTexte(e.target.value)} />
      </label>
      <p className="bil-actions bil-large">
        <button type="submit" className="bil-bouton-discret" disabled={envoi}>
          {t.bil.orgMessageEnvoyer}
        </button>
        {msg && <span role="status">{msg}</span>}
      </p>
    </form>
  );
}

function RapportVue({ ev }: { ev: EvenementOrganisateur }) {
  const [r, setR] = useState<Rapport | null | 'echec'>(null);
  useEffect(() => {
    lireRapport(ev.id).then(setR, () => setR('echec'));
  }, [ev.id]);
  if (r === null) return <p className="bil-note">{t.chargement}</p>;
  if (r === 'echec') return <p className="bil-note">{t.bil.chargementEchoue}</p>;
  const maxEntrees = Math.max(1, ...r.entrees.map((x) => x.entrees));
  return (
    <div className="bil-rapport">
      <table>
        <caption>{t.bil.orgRapportTypes}</caption>
        <thead>
          <tr>
            <th scope="col">{t.bil.porteType}</th>
            <th scope="col">{t.bil.orgVendus}</th>
            <th scope="col">{t.bil.orgEntres}</th>
            <th scope="col">{t.bil.orgBrut}</th>
          </tr>
        </thead>
        <tbody>
          {r.types.map((x) => (
            <tr key={x.nom}>
              <th scope="row">{x.nom}</th>
              <td>
                {x.billets} / {x.quantite}
              </td>
              <td>{x.entres}</td>
              <td>{argent(x.montant)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table>
        <caption>{t.bil.orgRapportSources}</caption>
        <tbody>
          {r.sources.map((x) => (
            <tr key={x.source}>
              <th scope="row">{t.bil.orgSources[x.source]}</th>
              <td>{x.billets}</td>
              <td>{argent(x.montant)}</td>
            </tr>
          ))}
          {r.remboursements > 0 && (
            <tr>
              <th scope="row">{t.bil.orgRapportRembourse}</th>
              <td />
              <td>{argent(r.remboursements)}</td>
            </tr>
          )}
        </tbody>
      </table>
      {r.codes.length > 0 && (
        <table>
          <caption>{t.bil.orgCodes}</caption>
          <tbody>
            {r.codes.map((x) => (
              <tr key={x.code}>
                <th scope="row">{x.code}</th>
                <td>
                  {x.utilises}
                  {x.max ? ` / ${x.max}` : ''}
                </td>
                <td>{argent(x.rabais)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {r.jours.length > 0 && (
        <table>
          <caption>{t.bil.orgRapportJours}</caption>
          <tbody>
            {r.jours.map((x) => (
              <tr key={x.jour}>
                <th scope="row">{x.jour}</th>
                <td>{x.billets}</td>
                <td>{argent(x.montant)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {r.entrees.length > 0 && (
        <figure className="bil-entrees">
          <figcaption>{t.bil.orgRapportEntrees}</figcaption>
          {r.entrees.map((x) => (
            <div key={x.quart} className="bil-entrees-ligne">
              <span>{heure(x.quart)}</span>
              <span className="bil-entrees-barre" style={{ width: `${(x.entrees / maxEntrees) * 100}%` }} />
              <span>{x.entrees}</span>
            </div>
          ))}
        </figure>
      )}
    </div>
  );
}

function Annuler({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  const [etape, setEtape] = useState<'repos' | 'confirmer' | 'envoi'>('repos');
  const [msg, setMsg] = useState('');
  /* La passerelle rembourse cinquante commandes par appel ; on rappelle
     tant qu'il en reste. */
  const lancer = async (): Promise<void> => {
    setEtape('envoi');
    let total = 0;
    try {
      for (let tour = 0; tour < 40; tour++) {
        const r = await annulerSoiree(ev.id);
        total += r.rembourses;
        setMsg(t.bil.orgAnnulerEnCours(total));
        if (r.restants === 0) break;
      }
      setMsg(t.bil.orgAnnulerFait(total));
    } catch (x) {
      setMsg(`${t.bil.orgAnnulerEnCours(total)} ${erreurLue(x)}`);
    }
    setEtape('repos');
    recharger();
  };
  if (ev.statut === 'annule' && !msg) return <p className="bil-note">{t.bil.statuts.annule}</p>;
  return (
    <div>
      <p className="bil-note">{t.bil.orgAnnulerNote}</p>
      {etape === 'confirmer' ? (
        <p className="bil-actions">
          <button type="button" className="bil-bouton" onClick={() => void lancer()}>
            {t.bil.orgAnnulerConfirmer}
          </button>
          <button type="button" className="bil-lien" onClick={() => setEtape('repos')}>
            {t.bil.orgFermer}
          </button>
        </p>
      ) : (
        <button type="button" className="bil-bouton-discret" disabled={etape === 'envoi' || ev.statut === 'annule'} onClick={() => setEtape('confirmer')}>
          {t.bil.orgAnnuler}
        </button>
      )}
      {msg && (
        <p className="bil-note" role="status">
          {msg}
        </p>
      )}
    </div>
  );
}

function Soiree({ ev, modifier, dupliquer, recharger }: { ev: EvenementOrganisateur; modifier: () => void; dupliquer: () => void; recharger: () => void }) {
  const vente = lienDeVente(ev.id, SITE);
  const porte = `${SITE}/#/porte/${ev.id}/${ev.cle_scan}`;
  const integre = `<iframe src="${SITE}/#/billets/${ev.id}?integre=1" title="${t.bil.titre}" style="width:100%;max-width:560px;height:820px;border:0" loading="lazy"></iframe>`;
  const net = ev.brut - ev.commission - fraisStripeEstimes(ev.brut);
  const chiffres: [string, string][] = [
    [t.bil.orgVendus, String(ev.vendus)],
    [t.bil.orgEntres, String(ev.entres)],
    [t.bil.orgBrut, argent(ev.brut)],
    [t.bil.orgCommission, argent(ev.commission)],
    [t.bil.orgNet, argent(Math.max(0, net))],
  ];
  if (ev.invites > 0) chiffres.push([t.bil.orgInvites, String(ev.invites)]);
  if (ev.porte > 0) chiffres.push([t.bil.orgPorte, `${ev.porte} · ${argent(ev.porte_montant)}`]);
  if (ev.attente > 0) chiffres.push([t.bil.orgAttente, String(ev.attente)]);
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
        <span>{t.bil.orgLienVente}</span> <a href={vente}>{vente}</a> <Copier texte={vente} />{' '}
        <button type="button" className="bil-lien" onClick={() => telecharger(`${normaliser(ev.titre).replace(/[^a-z0-9]+/g, '-')}-qr.svg`, svgDuQR(vente), 'image/svg+xml')}>
          {t.bil.orgAffiche}
        </button>
      </p>
      <p className="bil-ligne-lien">
        <span>{t.bil.orgLienPorte}</span> <a href={porte}>{porte}</a> <Copier texte={porte} />
      </p>
      <p className="bil-note">{t.bil.orgLienPorteNote}</p>
      <p className="bil-ligne-lien">
        <span>{t.bil.orgIntegrer}</span> <code>{integre}</code> <Copier texte={integre} />
      </p>
      <p className="bil-actions">
        <button type="button" className="bil-bouton-discret" onClick={modifier}>
          {t.bil.orgModifier}
        </button>
        <button type="button" className="bil-lien" onClick={dupliquer}>
          {t.bil.orgDupliquer}
        </button>
        <button type="button" className="bil-lien" onClick={() => void exporter(ev.id, ev.titre)}>
          {t.bil.orgExport}
        </button>
        <button type="button" className="bil-lien" onClick={() => void nouvelleCle(ev.id).then(recharger)}>
          {t.bil.orgNouvelleCle}
        </button>
      </p>
      <Panneau titre={t.bil.orgCommandes}>{() => <Commandes ev={ev} recharger={recharger} />}</Panneau>
      <Panneau titre={t.bil.orgInvitesTitre}>{() => <Invites ev={ev} recharger={recharger} />}</Panneau>
      {(ev.liste_attente || ev.attente > 0) && <Panneau titre={t.bil.orgAttenteTitre(ev.attente)}>{() => <Attente ev={ev} recharger={recharger} />}</Panneau>}
      <Panneau titre={t.bil.orgMessageTitre}>{() => <Message ev={ev} />}</Panneau>
      <Panneau titre={t.bil.orgRapport}>{() => <RapportVue ev={ev} />}</Panneau>
      <Panneau titre={t.bil.orgAnnulerTitre}>{() => <Annuler ev={ev} recharger={recharger} />}</Panneau>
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

/** Une copie de la soiree, sans identifiants ni ventes : memes billets,
    memes codes, a redater. */
function copie(ev: EvenementOrganisateur): Partial<EvenementOrganisateur> {
  return {
    titre: ev.titre,
    ville: ev.ville,
    lieu: ev.lieu,
    adresse: ev.adresse,
    description: ev.description,
    capacite: ev.capacite,
    liste_attente: ev.liste_attente,
    vente_porte: ev.vente_porte,
    rappel: ev.rappel,
    statut: 'brouillon',
    types: ev.types.filter((x) => x.actif).map((x) => ({ ...x, id: `copie-${x.id}`, vendus: 0, apres: x.apres ? `copie-${x.apres}` : null })),
    codes: ev.codes.map((c) => ({ ...c, utilises: 0, types: c.types?.map((k) => `copie-${k}`) ?? null })),
  };
}

export function Organisateur() {
  const { session, chargement } = useSession();
  const [etat, setEtat] = useState<EtatOrganisateur | null | 'echec'>(null);
  const [edition, setEdition] = useState<Partial<EvenementOrganisateur> | null>(departDeLAdresse);
  const [cleEdition, setCleEdition] = useState(0);

  const recharger = useCallback(() => {
    etatOrganisateur().then(setEtat, () => setEtat('echec'));
  }, []);

  useEffect(() => {
    document.title = `${t.bil.orgTitre} · SONAA`;
    if (session) recharger();
  }, [session, recharger]);

  const editer = (d: Partial<EvenementOrganisateur>): void => {
    setEdition(d);
    setCleEdition((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
                key={cleEdition}
                depart={edition}
                fermer={(ok) => {
                  setEdition(null);
                  if (ok) recharger();
                }}
              />
            ) : (
              <button type="button" className="bil-bouton-discret" onClick={() => editer({})}>
                {t.bil.orgNouvelle}
              </button>
            )}
            {etat.evenements.length === 0 ? (
              <p className="bil-note">{t.bil.orgAucune}</p>
            ) : (
              <ul className="bil-soirees">
                {etat.evenements.map((ev) => (
                  <Soiree key={ev.id} ev={ev} modifier={() => editer(ev)} dupliquer={() => editer(copie(ev))} recharger={recharger} />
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
