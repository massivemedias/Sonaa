/* L'ESPACE ORGANISATEUR : #/organisateur. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Dans l'ordre ou l'organisateur en a besoin : son profil, son compte
 * Stripe, puis ses soirees. Chaque soiree montre ses chiffres et ses liens
 * (vente, liens de suivi, porte, code a coller dans son site, affiche QR),
 * puis, a deplier : les commandes (chercher, corriger, noter, renvoyer,
 * rembourser ou annuler), une commande ajoutee a la main, les invites, la
 * liste d'attente, les paniers abandonnes, un message aux participants, le
 * rapport, d'autres dates, le report et l'annulation de la soiree avec
 * remboursement de tout le monde.
 *
 * Une adresse #/organisateur?soiree=...&titre=... ouvre une nouvelle soiree
 * deja remplie depuis la fiche du calendrier. */

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { langue, t } from '../langue/langue.ts';
import {
  commission,
  datesDeSerie,
  fraisStripeEstimes,
  lienDeSuivi,
  lienDeVente,
  lireEvenement,
  lireInvites,
  normaliser,
  type GenreType,
  type QuestionSaisie,
  type StatutEvenement,
} from '../lib/billetterie.ts';
import {
  ErreurBillets,
  annulerSoiree,
  brancherStripe,
  brancherStripeExistant,
  commandeManuelle,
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
  paniers as lirePaniers,
  prevenirAttente,
  rapport as lireRapport,
  relancer,
  rembourser,
  renvoyer,
  reporter,
  type CommandeOrganisateur,
  type EtatOrganisateur,
  type EvenementOrganisateur,
  type Panier,
  type Rapport,
} from '../lib/billets.ts';
import { EVENEMENT_CONNEXION } from '../lib/porte-ecoute.ts';
import { useSession } from '../lib/useSession.ts';
import { argent, dateLongue, heure, svgDuQR } from './commun.tsx';

//ms comment : Address of the site
const SITE = 'https://sonaa.ca';

/** Une date ISO en valeur d'un champ datetime-local, a l'heure du
    navigateur, et l'inverse. */
//ms comment : Turns a date into the text of a date field
const versChamp = (iso: string | null | undefined): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
//ms comment : Turns the text of a date field into a date
const depuisChamp = (v: string): string => (v ? new Date(v).toISOString() : '');
//ms comment : Turns a price typed into cents
const cents = (v: string): number => Math.round(Number(v.replace(',', '.')) * 100) || 0;
//ms comment : Reads an error as a sentence
const erreurLue = (x: unknown): string => (x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);

//ms comment : Saves a file on the computer
function telecharger(nom: string, contenu: string, type: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

//ms comment : A button that copies a text
function Copier({ texte }: { texte: string }) {
  //ms comment : True just after the copy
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

//ms comment : The identity of the organizer
function Profil({ etat, recharger }: { etat: EtatOrganisateur; recharger: () => void }) {
  const o = etat.organisateur;
  //ms comment : Name typed
  const [nom, setNom] = useState(o?.nom ?? '');
  //ms comment : Email typed
  const [courriel, setCourriel] = useState(o?.courriel ?? '');
  //ms comment : Federal tax number typed
  const [tps, setTps] = useState(o?.tps ?? '');
  //ms comment : Quebec tax number typed
  const [tvq, setTvq] = useState(o?.tvq ?? '');
  //ms comment : True to receive an email for each sale
  const [notifier, setNotifier] = useState(o?.notifier ?? false);
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : Sends the form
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

//ms comment : The link with Stripe, which receives the money
function Stripe({ etat }: { etat: EtatOrganisateur }) {
  const o = etat.organisateur;
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Error shown to the visitor, empty if none
  const [erreur, setErreur] = useState('');
  if (!o) return null;
  const exemple = `${argent(2500)} → ${argent(commission(2500))}`;
  /* L'issue d'un branchement OAuth, rendue par la passerelle dans l'adresse. */
  const issue = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('stripe');
  const motIssue = issue === 'refuse' ? t.bil.orgStripeRefuse : issue === 'deja' ? t.bil.orgStripeDeja : issue === 'erreur' ? t.bil.orgStripeErreur : '';
  //ms comment : Goes to Stripe to create or link the account
  const brancher = async (existant: boolean): Promise<void> => {
    setEnvoi(true);
    try {
      window.location.assign((await (existant ? brancherStripeExistant() : brancherStripe())).url);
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
          <p className="bil-actions">
            <button type="button" className="bil-bouton" disabled={envoi} onClick={() => void brancher(false)}>
              {o.branche ? t.bil.orgStripeReprendre : t.bil.orgStripeBrancher}
            </button>
            {etat.existant && (
              <button type="button" className="bil-bouton-discret" disabled={envoi} onClick={() => void brancher(true)}>
                {t.bil.orgStripeExistant}
              </button>
            )}
          </p>
        </>
      )}
      {motIssue && !o.pret && <p className="bil-alerte">{motIssue}</p>}
      {erreur && <p className="bil-alerte">{erreur}</p>}
    </section>
  );
}

/* ═══ LE FORMULAIRE D'UNE SOIREE ═══ */

//ms comment : A kind of ticket in the form
interface TypeForm {
  //ms comment : Key of the line in the form
  k: string;
  //ms comment : Unique identifier
  id: string | null;
  //ms comment : Name
  nom: string;
  //ms comment : Description text
  description: string;
  //ms comment : Style (identifier or full entry)
  genre: GenreType;
  //ms comment : Price
  prix: string;
  //ms comment : True when the buyer chooses the price
  prix_libre: boolean;
  //ms comment : Quantity
  quantite: string;
  //ms comment : Number of places
  places: string;
  //ms comment : Smallest value
  min: string;
  //ms comment : Largest value
  max: string;
  //ms comment : When the sale starts
  debut_vente: string;
  //ms comment : When the sale ends
  fin_vente: string;
  //ms comment : True to hide it without a promo code
  cache: boolean;
  /** La cle locale du palier precedent. */
  //ms comment : Kind that must be sold out before this one opens
  apres: string;
  //ms comment : Tickets sold
  vendus: number;
}

//ms comment : A question in the form
interface QuestionForm {
  //ms comment : Key of the line in the form
  k: string;
  //ms comment : Label shown on screen
  libelle: string;
  //ms comment : Style (identifier or full entry)
  genre: QuestionSaisie['genre'];
  /** Les choix, separes par des virgules. */
  //ms comment : Choices offered
  choix: string;
  //ms comment : True when an answer is needed
  obligatoire: boolean;
}

//ms comment : A tracking link in the form
interface LienForm {
  //ms comment : Key of the line in the form
  k: string;
  //ms comment : Code
  code: string;
  //ms comment : Name
  nom: string;
  //ms comment : Number of views
  vues: number;
}

/** Le code d'un lien de suivi, tire de son nom. */
//ms comment : Makes the code of a link from its name
const codeDuNom = (nom: string): string =>
  normaliser(nom)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);

//ms comment : A promo code in the form
interface CodeForm {
  //ms comment : Key of the line in the form
  k: string;
  //ms comment : Code
  code: string;
  //ms comment : Style (identifier or full entry)
  genre: 'pc' | 'fixe' | 'acces';
  //ms comment : Value
  valeur: string;
  //ms comment : Largest value
  max: string;
  //ms comment : End
  fin: string;
  //ms comment : Ticket types
  types: string[];
  //ms comment : True when the code unlocks a hidden ticket
  debloque: boolean;
  //ms comment : How many times it was used
  utilises: number;
}

//ms comment : Counter of the keys
let compteurCles = 0;
//ms comment : Gives a new key
const nouvelleCleLocale = (): string => `n${++compteurCles}`;
//ms comment : An empty kind of ticket
const typeVide = (): TypeForm => ({
  k: nouvelleCleLocale(),
  id: null,
  nom: '',
  description: '',
  genre: 'billet',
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
//ms comment : An empty question
const questionVide = (): QuestionForm => ({ k: nouvelleCleLocale(), libelle: '', genre: 'texte', choix: '', obligatoire: false });
//ms comment : An empty link
const lienVide = (): LienForm => ({ k: nouvelleCleLocale(), code: '', nom: '', vues: 0 });
//ms comment : An empty promo code
const codeVide = (): CodeForm => ({ k: nouvelleCleLocale(), code: '', genre: 'pc', valeur: '', max: '', fin: '', types: [], debloque: false, utilises: 0 });

//ms comment : The form of an event
function Formulaire({ depart, fermer }: { depart: Partial<EvenementOrganisateur>; fermer: (enregistre: boolean) => void }) {
  //ms comment : Title typed
  const [titre, setTitre] = useState(depart.titre ?? '');
  //ms comment : City chosen
  const [ville, setVille] = useState(depart.ville ?? 'montreal');
  //ms comment : Venue typed
  const [lieu, setLieu] = useState(depart.lieu ?? '');
  //ms comment : Address typed
  const [adresse, setAdresse] = useState(depart.adresse ?? '');
  //ms comment : Start typed
  const [debut, setDebut] = useState(versChamp(depart.debut));
  //ms comment : Description typed
  const [description, setDescription] = useState(depart.description ?? '');
  //ms comment : Event of the calendar linked to it
  const [soiree, setSoiree] = useState(depart.soiree_id ?? '');
  //ms comment : Draft, online or closed
  const [statut, setStatut] = useState<StatutEvenement>(depart.statut ?? 'brouillon');
  //ms comment : Number of places
  const [capacite, setCapacite] = useState(depart.capacite ? String(depart.capacite) : '');
  //ms comment : True to open a waiting list
  const [attente, setAttente] = useState(depart.liste_attente ?? true);
  //ms comment : True to sell at the door
  const [ventePorte, setVentePorte] = useState(depart.vente_porte ?? false);
  //ms comment : True to send a reminder
  const [rappel, setRappel] = useState(depart.rappel ?? true);
  //ms comment : True when the buyer pays the fees
  const [fraisAcheteur, setFraisAcheteur] = useState(depart.frais_acheteur ?? false);
  //ms comment : Places kept aside
  const [retenues, setRetenues] = useState(depart.retenues ? String(depart.retenues) : '');
  //ms comment : Date when it goes online by itself
  const [publierLe, setPublierLe] = useState(versChamp(depart.publier_le));
  //ms comment : True to ask a name for each ticket
  const [nomsParBillet, setNomsParBillet] = useState(depart.noms_par_billet ?? false);
  //ms comment : Conditions of the event
  const [conditions, setConditions] = useState(depart.conditions ?? '');
  //ms comment : True to offer the newsletter
  const [infolettre, setInfolettre] = useState(depart.infolettre ?? false);
  //ms comment : Message sent after the purchase
  const [messageAchat, setMessageAchat] = useState(depart.message_achat ?? '');
  //ms comment : Questions asked to the buyer
  const [questions, setQuestions] = useState<QuestionForm[]>(
    () => depart.questions?.map((q) => ({ k: nouvelleCleLocale(), libelle: q.libelle, genre: q.genre, choix: q.choix.join(', '), obligatoire: q.obligatoire })) ?? []
  );
  //ms comment : Tracking links
  const [liens, setLiens] = useState<LienForm[]>(() => depart.liens?.map((l) => ({ k: nouvelleCleLocale(), code: l.code, nom: l.nom, vues: l.vues })) ?? []);
  //ms comment : Kinds of tickets
  const [types, setTypes] = useState<TypeForm[]>(() => {
    const actifs = depart.types?.filter((x) => x.actif) ?? [];
    if (actifs.length === 0) return [typeVide()];
    return actifs.map((x) => ({
      k: x.id,
      id: x.id,
      nom: x.nom,
      description: x.description ?? '',
      genre: x.genre ?? 'billet',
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
  //ms comment : Promo codes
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
  //ms comment : Error shown to the visitor, empty if none
  const [erreur, setErreur] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);

  //ms comment : Changes a kind of ticket
  const majType = <K extends keyof TypeForm>(i: number, champ: K, v: TypeForm[K]): void => setTypes((l) => l.map((x, j) => (j === i ? { ...x, [champ]: v } : x)));
  //ms comment : Changes a promo code
  const majCode = <K extends keyof CodeForm>(i: number, champ: K, v: CodeForm[K]): void => setCodes((l) => l.map((x, j) => (j === i ? { ...x, [champ]: v } : x)));
  //ms comment : Changes a question
  const majQuestion = <K extends keyof QuestionForm>(i: number, champ: K, v: QuestionForm[K]): void =>
    setQuestions((l) => l.map((x, j) => (j === i ? { ...x, [champ]: v } : x)));
  /* Le code suit le nom tant qu'on ne l'a pas change a la main. */
  //ms comment : Changes a link
  const majLien = (i: number, champ: 'code' | 'nom', v: string): void =>
    setLiens((l) =>
      l.map((x, j) => {
        if (j !== i) return x;
        if (champ === 'code') return { ...x, code: v.toLowerCase() };
        return { ...x, nom: v, code: x.vues === 0 && (x.code === '' || x.code === codeDuNom(x.nom)) ? codeDuNom(v) : x.code };
      })
    );
  //ms comment : Place of a kind of ticket in the list
  const rang = (k: string): number => types.findIndex((y) => y.k === k);

  //ms comment : Sends the form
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
      frais_acheteur: fraisAcheteur,
      retenues: capacite.trim() && retenues.trim() ? Number(retenues) : 0,
      publier_le: statut === 'brouillon' && publierLe ? depuisChamp(publierLe) : null,
      noms_par_billet: nomsParBillet,
      conditions,
      infolettre,
      message_achat: messageAchat,
      serie: depart.serie ?? null,
      questions: questions
        .filter((q) => q.libelle.trim())
        .map((q) => ({
          libelle: q.libelle,
          genre: q.genre,
          choix: q.choix
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
          obligatoire: q.obligatoire,
        })),
      liens: liens.filter((l) => l.code.trim() || l.nom.trim()).map((l) => ({ code: l.code.trim(), nom: l.nom })),
      types: types.map((x) => ({
        id: x.id,
        nom: x.nom,
        description: x.description,
        genre: x.genre,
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
      {statut === 'brouillon' && (
        <label className="bil-champ">
          <span>{t.bil.orgPublierLe}</span>
          <input type="datetime-local" value={publierLe} onChange={(e) => setPublierLe(e.target.value)} />
        </label>
      )}
      <label className="bil-champ">
        <span>{t.bil.orgCapacite}</span>
        <input type="number" min={1} max={100000} value={capacite} onChange={(e) => setCapacite(e.target.value)} />
      </label>
      {capacite.trim() && (
        <label className="bil-champ">
          <span>{t.bil.orgRetenues}</span>
          <input type="number" min={0} max={Math.max(0, Number(capacite) - 1)} value={retenues} onChange={(e) => setRetenues(e.target.value)} />
        </label>
      )}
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
      <fieldset className="bil-large bil-cases">
        <legend>{t.bil.orgFrais}</legend>
        <label>
          <input type="radio" name="frais" checked={!fraisAcheteur} onChange={() => setFraisAcheteur(false)} />
          {t.bil.orgFraisAbsorbes}
        </label>
        <label>
          <input type="radio" name="frais" checked={fraisAcheteur} onChange={() => setFraisAcheteur(true)} />
          {t.bil.orgFraisAcheteur}
        </label>
      </fieldset>

      <fieldset className="bil-large bil-types-form">
        <legend>{t.bil.orgTypes}</legend>
        {types.map((x, i) => {
          const c = cents(x.prix);
          const don = x.genre === 'don';
          const libre = don || x.prix_libre;
          return (
            <div key={x.k} className="bil-type-ligne">
              <label className="bil-champ">
                <span>{t.bil.orgTypeNom}</span>
                <input required maxLength={80} value={x.nom} onChange={(e) => majType(i, 'nom', e.target.value)} />
              </label>
              <label className="bil-champ">
                <span>{t.bil.orgTypeGenre}</span>
                <select value={x.genre} disabled={x.vendus > 0} onChange={(e) => majType(i, 'genre', e.target.value as GenreType)}>
                  {(['billet', 'extra', 'don'] as const).map((g) => (
                    <option key={g} value={g}>
                      {t.bil.orgGenres[g]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="bil-champ">
                <span>{libre ? t.bil.orgTypePrixMin : t.bil.orgTypePrix}</span>
                <input required inputMode="decimal" value={x.prix} onChange={(e) => majType(i, 'prix', e.target.value)} />
                {c > 0 && !don && fraisAcheteur && !libre && <small>{t.bil.orgPrixAffiche(argent(c + commission(c)))}</small>}
                {c > 0 && !don && !(fraisAcheteur && !libre) && <small>{t.bil.orgCommissionDe(argent(commission(c)))}</small>}
              </label>
              <label className="bil-champ">
                <span>{t.bil.orgTypeQuantite}</span>
                <input required type="number" min={x.vendus} max={100000} value={x.quantite} onChange={(e) => majType(i, 'quantite', e.target.value)} />
              </label>
              {don && <p className="bil-note bil-large">{t.bil.orgDonNote}</p>}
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
                  {!don && (
                    <>
                      {x.genre === 'billet' && (
                        <label className="bil-champ">
                          <span>{t.bil.orgTypePlaces}</span>
                          <input type="number" min={1} max={10} value={x.places} onChange={(e) => majType(i, 'places', e.target.value)} />
                        </label>
                      )}
                      <label className="bil-champ">
                        <span>{t.bil.orgTypeMin}</span>
                        <input type="number" min={1} max={10} value={x.min} onChange={(e) => majType(i, 'min', e.target.value)} />
                      </label>
                      <label className="bil-champ">
                        <span>{t.bil.orgTypeMax}</span>
                        <input type="number" min={1} max={10} value={x.max} onChange={(e) => majType(i, 'max', e.target.value)} />
                      </label>
                    </>
                  )}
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
                  {!don && (
                    <label className="bil-case">
                      <input type="checkbox" checked={x.prix_libre} onChange={(e) => majType(i, 'prix_libre', e.target.checked)} />
                      {t.bil.orgTypePrixLibre}
                    </label>
                  )}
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

      <fieldset className="bil-large bil-types-form">
        <legend>{t.bil.orgAchat}</legend>
        <p className="bil-note">{t.bil.orgQuestions}</p>
        {questions.map((q, i) => (
          <div key={q.k} className="bil-type-ligne">
            <label className="bil-champ">
              <span>{t.bil.orgQuestionLibelle}</span>
              <input required maxLength={200} value={q.libelle} onChange={(e) => majQuestion(i, 'libelle', e.target.value)} />
            </label>
            <label className="bil-champ">
              <span>{t.bil.orgQuestionGenre}</span>
              <select value={q.genre} onChange={(e) => majQuestion(i, 'genre', e.target.value as QuestionForm['genre'])}>
                {(['texte', 'choix', 'case'] as const).map((g) => (
                  <option key={g} value={g}>
                    {t.bil.orgQuestionGenres[g]}
                  </option>
                ))}
              </select>
            </label>
            {q.genre === 'choix' && (
              <label className="bil-champ bil-large">
                <span>{t.bil.orgQuestionChoix}</span>
                <input required maxLength={800} value={q.choix} onChange={(e) => majQuestion(i, 'choix', e.target.value)} />
              </label>
            )}
            <label className="bil-case">
              <input type="checkbox" checked={q.obligatoire} onChange={(e) => majQuestion(i, 'obligatoire', e.target.checked)} />
              {t.bil.orgQuestionObligatoire}
            </label>
            <button type="button" className="bil-lien" onClick={() => setQuestions((l) => l.filter((_, j) => j !== i))}>
              {t.bil.orgTypeRetirer}
            </button>
          </div>
        ))}
        {questions.length < 8 && (
          <button type="button" className="bil-lien" onClick={() => setQuestions((l) => [...l, questionVide()])}>
            {t.bil.orgQuestionAjouter}
          </button>
        )}
        <div className="bil-cases">
          <label className="bil-case">
            <input type="checkbox" checked={nomsParBillet} onChange={(e) => setNomsParBillet(e.target.checked)} />
            {t.bil.orgNomsParBillet}
          </label>
          <label className="bil-case">
            <input type="checkbox" checked={infolettre} onChange={(e) => setInfolettre(e.target.checked)} />
            {t.bil.orgInfolettre}
          </label>
        </div>
        <label className="bil-champ">
          <span>{t.bil.orgConditions}</span>
          <textarea rows={3} maxLength={4000} value={conditions} onChange={(e) => setConditions(e.target.value)} />
        </label>
        <label className="bil-champ">
          <span>{t.bil.orgMessageAchat}</span>
          <textarea rows={2} maxLength={1000} value={messageAchat} onChange={(e) => setMessageAchat(e.target.value)} />
        </label>
      </fieldset>

      <fieldset className="bil-large bil-types-form">
        <legend>{t.bil.orgLiens}</legend>
        <p className="bil-note">{t.bil.orgLiensNote}</p>
        {liens.map((l, i) => (
          <div key={l.k} className="bil-type-ligne">
            <label className="bil-champ">
              <span>{t.bil.orgLienNom}</span>
              <input required maxLength={80} value={l.nom} onChange={(e) => majLien(i, 'nom', e.target.value)} />
            </label>
            <label className="bil-champ">
              <span>{t.bil.orgLienCode}</span>
              <input required maxLength={30} pattern="[a-z0-9\-]{2,30}" value={l.code} onChange={(e) => majLien(i, 'code', e.target.value)} />
              {l.vues > 0 && <small>{t.bil.orgLienVues(l.vues)}</small>}
            </label>
            <button type="button" className="bil-lien" onClick={() => setLiens((x) => x.filter((_, j) => j !== i))}>
              {t.bil.orgTypeRetirer}
            </button>
          </div>
        ))}
        {liens.length < 50 && (
          <button type="button" className="bil-lien" onClick={() => setLiens((x) => [...x, lienVide()])}>
            {t.bil.orgLienAjouter}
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
//ms comment : A panel that reads its data only when opened
function Panneau({ titre, children }: { titre: string; children: (ouvert: boolean) => ReactNode }) {
  //ms comment : Whether it is open
  const [ouvert, setOuvert] = useState(false);
  return (
    <details className="bil-panneau" onToggle={(e) => setOuvert((e.target as HTMLDetailsElement).open)}>
      <summary>{titre}</summary>
      {ouvert && children(ouvert)}
    </details>
  );
}

//ms comment : The orders
function Commandes({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  //ms comment : The orders, null while they load
  const [liste, setListe] = useState<CommandeOrganisateur[] | null | 'echec'>(null);
  //ms comment : Words typed in the search
  const [q, setQ] = useState('');
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : Order being changed
  const [edition, setEdition] = useState<{ id: string; nom: string; courriel: string; note: string } | null>(null);
  //ms comment : Order whose removal waits for a yes
  const [confirmer, setConfirmer] = useState<string | null>(null);

  //ms comment : Reads the data
  const charger = useCallback(() => {
    lireCommandes(ev.id).then(setListe, () => setListe('echec'));
  }, [ev.id]);
  //ms comment : Loads the data when the page opens
  useEffect(charger, [charger]);

  //ms comment : Orders found by the search
  const trouvees = useMemo(() => {
    if (!Array.isArray(liste)) return [];
    const mots = normaliser(q).split(' ').filter(Boolean);
    if (mots.length === 0) return liste;
    return liste.filter((c) => {
      const foin = normaliser(`${c.nom} ${c.courriel ?? ''} ${c.note ?? ''} ${c.lien ?? ''} ${c.billets.map((b) => `${b.code} ${b.detenteur}`).join(' ')}`);
      return mots.every((m) => foin.includes(m));
    });
  }, [liste, q]);

  //ms comment : Does something, then reads the list again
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
                {dateLongue(c.payee ?? c.cree)} · {t.bil.orgSources[c.source]}
                {c.carte && c.source === 'porte' ? ` ${t.bil.orgCarte}` : ''} · {argent(c.montant)}
                {c.dons > 0 ? ` · ${t.bil.orgDons} ${argent(c.dons)}` : ''}
                {c.code_promo ? ` · ${c.code_promo}` : ''}
                {c.lien ? ` · ${t.bil.orgViaLien(c.lien)}` : ''}
                {c.infolettre ? ` · ${t.bil.orgInfolettreOui}` : ''}
                {c.statut === 'remboursee' ? ` · ${t.bil.orgRemboursee}` : c.rembourse > 0 ? ` · ${t.bil.orgRembourseEnPartie(argent(c.rembourse))}` : ''}
              </span>
            </p>
            {c.reponses && c.reponses.length > 0 && (
              <dl className="bil-reponses">
                {c.reponses.map((x, i) => (
                  <div key={i}>
                    <dt>{x.q}</dt>
                    <dd>{x.r || '·'}</dd>
                  </div>
                ))}
              </dl>
            )}
            {c.note && edition?.id !== c.id && (
              <p className="bil-note">
                {t.bil.orgNote} : {c.note}
              </p>
            )}
            <ul className="bil-commande-billets">
              {c.billets.map((b) => (
                <li key={b.code}>
                  <span>
                    {b.type}
                    {b.genre === 'extra' ? ` (${t.bil.porteExtra})` : ''} · {b.detenteur} · {b.code.slice(-6)} ·{' '}
                    {b.statut === 'valide' ? (b.scanne ? t.bil.porteEntreA(heure(b.scanne)) : t.bil.orgValide) : t.bil.orgStatutsBillet[b.statut]}
                  </span>
                  {c.carte && b.statut === 'valide' && !b.scanne && b.prix > 0 && c.statut !== 'remboursee' && (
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
                  void agir(() => modifierCommande(c.id, edition.nom, edition.courriel.trim() || null, edition.note), t.bil.orgEnregistre).then(() => setEdition(null));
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
                <label>
                  <span>{t.bil.orgNote}</span>
                  <textarea rows={2} maxLength={1000} value={edition.note} onChange={(e) => setEdition({ ...edition, note: e.target.value })} />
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
                <button type="button" className="bil-lien" onClick={() => setEdition({ id: c.id, nom: c.nom, courriel: c.courriel ?? '', note: c.note ?? '' })}>
                  {t.bil.orgModifier}
                </button>
                {c.courriel && c.statut !== 'remboursee' && (
                  <button type="button" className="bil-lien" onClick={() => void agir(() => renvoyer(c.id), t.bil.orgRenvoye)}>
                    {t.bil.orgRenvoyer}
                  </button>
                )}
                {c.carte &&
                  c.statut !== 'remboursee' &&
                  c.montant - c.rembourse > 0 &&
                  (confirmer === c.id ? (
                    <button type="button" className="bil-bouton-discret" onClick={() => void agir(() => rembourser(ev.id, c.id, null), t.bil.orgRembourseFait)}>
                      {t.bil.orgRembourserConfirmer(argent(c.montant - c.rembourse))}
                    </button>
                  ) : (
                    <button type="button" className="bil-lien" onClick={() => setConfirmer(c.id)}>
                      {t.bil.orgRembourser}
                    </button>
                  ))}
                {/* Sans carte (invites, porte, a la main) : rien a rembourser
                    par SONAA, on annule les billets. */}
                {!c.carte &&
                  c.statut !== 'remboursee' &&
                  c.billets.some((b) => b.statut === 'valide') &&
                  (confirmer === c.id ? (
                    <button type="button" className="bil-bouton-discret" onClick={() => void agir(() => rembourser(ev.id, c.id, null), t.bil.orgAnnuleFait)}>
                      {t.bil.orgAnnulerCommandeConfirmer}
                    </button>
                  ) : (
                    <button type="button" className="bil-lien" onClick={() => setConfirmer(c.id)}>
                      {t.bil.orgAnnulerCommande}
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

//ms comment : The guests
function Invites({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  //ms comment : Text typed in the form
  const [texte, setTexte] = useState('');
  //ms comment : True to send the tickets by email
  const [envoyer, setEnvoyer] = useState(true);
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Guests read in the text
  const lus = useMemo(() => lireInvites(texte), [texte]);
  //ms comment : Adds the guests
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

//ms comment : The waiting list
function Attente({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  //ms comment : People waiting, null while they load
  const [liste, setListe] = useState<{ nom: string; courriel: string; cree: string; prevenu: string | null; motif: 'complet' | 'ouverture' }[] | null>(null);
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : Reads the data
  const charger = useCallback(() => {
    listeAttente(ev.id).then(setListe, () => setListe([]));
  }, [ev.id]);
  //ms comment : Loads the data when the page opens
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
              {x.motif === 'ouverture' ? ` · ${t.bil.orgAttenteOuverture}` : ''}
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

//ms comment : A message to the buyers
function Message({ ev }: { ev: EvenementOrganisateur }) {
  //ms comment : Subject typed
  const [sujet, setSujet] = useState('');
  //ms comment : Text typed in the form
  const [texte, setTexte] = useState('');
  //ms comment : Kind of ticket that receives it, empty for all
  const [type, setType] = useState('');
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Sends the form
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

//ms comment : The numbers of the event
function RapportVue({ ev }: { ev: EvenementOrganisateur }) {
  //ms comment : The numbers, null while they load
  const [r, setR] = useState<Rapport | null | 'echec'>(null);
  //ms comment : Reads the numbers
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
              <th scope="row">
                {x.nom}
                {x.genre === 'extra' ? ` (${t.bil.porteExtra})` : x.genre === 'don' ? ` (${t.bil.orgDons})` : ''}
              </th>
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
      {r.liens.length > 0 && (
        <table>
          <caption>{t.bil.orgRapportLiens}</caption>
          <thead>
            <tr>
              <th scope="col">{t.bil.orgLienNom}</th>
              <th scope="col">{t.bil.orgRapportVues}</th>
              <th scope="col">{t.bil.orgCommandes}</th>
              <th scope="col">{t.bil.orgVendus}</th>
              <th scope="col">{t.bil.orgBrut}</th>
            </tr>
          </thead>
          <tbody>
            {r.liens.map((x) => (
              <tr key={x.code}>
                <th scope="row">{x.nom}</th>
                <td>{x.vues}</td>
                <td>{x.commandes}</td>
                <td>{x.billets}</td>
                <td>{argent(x.montant)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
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

//ms comment : A sale written by hand
function Manuelle({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  const types = ev.types.filter((x) => x.actif && x.genre !== 'don');
  //ms comment : Kind of ticket
  const [type, setType] = useState(types[0]?.id ?? '');
  //ms comment : Number of tickets
  const [quantite, setQuantite] = useState(1);
  //ms comment : Name typed in the form
  const [nom, setNom] = useState('');
  //ms comment : Email typed in the form
  const [courriel, setCourriel] = useState('');
  //ms comment : Amount received
  const [montant, setMontant] = useState('');
  //ms comment : True to send the tickets by email
  const [envoyer, setEnvoyer] = useState(true);
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Adds the sale
  const ajouter = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (envoi || !type) return;
    setEnvoi(true);
    try {
      const c = courriel.trim();
      const r = await commandeManuelle({ evenement: ev.id, type, quantite, nom, courriel: c || null, montant: cents(montant), langue, envoyer: envoyer && Boolean(c) });
      setMsg(t.bil.orgManuelleFaite(r.billets));
      setNom('');
      setCourriel('');
      setMontant('');
      setQuantite(1);
      recharger();
    } catch (x) {
      setMsg(erreurLue(x));
    }
    setEnvoi(false);
  };
  return (
    <form className="bil-grille" onSubmit={(e) => void ajouter(e)}>
      <p className="bil-note bil-large">{t.bil.orgManuelleNote}</p>
      <label className="bil-champ">
        <span>{t.bil.porteVenteType}</span>
        <select required value={type} onChange={(e) => setType(e.target.value)}>
          {types.map((x) => (
            <option key={x.id} value={x.id}>
              {x.nom}
            </option>
          ))}
        </select>
      </label>
      <label className="bil-champ">
        <span>{t.bil.porteVenteQuantite}</span>
        <select value={quantite} onChange={(e) => setQuantite(Number(e.target.value))}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label className="bil-champ">
        <span>{t.bil.nom}</span>
        <input required maxLength={120} value={nom} onChange={(e) => setNom(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.courriel}</span>
        <input type="email" maxLength={200} value={courriel} onChange={(e) => setCourriel(e.target.value)} />
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgManuelleMontant}</span>
        <input inputMode="decimal" value={montant} onChange={(e) => setMontant(e.target.value)} />
      </label>
      <label className="bil-case">
        <input type="checkbox" checked={envoyer} disabled={!courriel.trim()} onChange={(e) => setEnvoyer(e.target.checked)} />
        {t.bil.orgManuelleEnvoyer}
      </label>
      <p className="bil-actions bil-large">
        <button type="submit" className="bil-bouton-discret" disabled={envoi || !type}>
          {t.bil.orgManuelleAjouter}
        </button>
        {msg && <span role="status">{msg}</span>}
      </p>
    </form>
  );
}

//ms comment : Purchases that were started and not finished
function Paniers({ ev }: { ev: EvenementOrganisateur }) {
  //ms comment : Those purchases, null while they load
  const [liste, setListe] = useState<Panier[] | null | 'echec'>(null);
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : Reads the data
  const charger = useCallback(() => {
    lirePaniers(ev.id).then(setListe, () => setListe('echec'));
  }, [ev.id]);
  //ms comment : Loads the data when the page opens
  useEffect(charger, [charger]);
  if (liste === null) return <p className="bil-note">{t.chargement}</p>;
  if (liste === 'echec') return <p className="bil-note">{t.bil.chargementEchoue}</p>;
  return (
    <div>
      <p className="bil-note">{t.bil.orgPaniersNote}</p>
      {liste.length === 0 && <p className="bil-note">{t.bil.porteAucun}</p>}
      <ul className="bil-personnes">
        {liste.map((x) => (
          <li key={x.id}>
            <span className="bil-personne-nom">
              {x.nom} · {x.courriel}
            </span>
            <span className="bil-note">
              {dateLongue(x.cree)} · {argent(x.montant)} · {x.lignes.map((l) => `${l.quantite} × ${l.nom}`).join(', ')}
            </span>
            {x.relance ? (
              <span className="bil-personne-etat">{t.bil.orgRelance(dateLongue(x.relance))}</span>
            ) : (
              <button
                type="button"
                className="bil-bouton-discret"
                onClick={() =>
                  void relancer(x.id).then(
                    () => {
                      setMsg(t.bil.orgRelanceFaite);
                      charger();
                    },
                    (e: unknown) => setMsg(erreurLue(e))
                  )
                }
              >
                {t.bil.orgRelancer}
              </button>
            )}
          </li>
        ))}
      </ul>
      {msg && (
        <p className="bil-note" role="status">
          {msg}
        </p>
      )}
    </div>
  );
}

//ms comment : Moves the event to another date
function Reporter({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  //ms comment : New date typed
  const [debut, setDebut] = useState('');
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Changes the date and warns the buyers
  const lancer = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (envoi || !debut) return;
    setEnvoi(true);
    try {
      const r = await reporter(ev.id, depuisChamp(debut));
      setMsg(t.bil.orgReporterFait(r.prevenus));
      setDebut('');
      recharger();
    } catch (x) {
      setMsg(erreurLue(x));
    }
    setEnvoi(false);
  };
  return (
    <form className="bil-grille" onSubmit={(e) => void lancer(e)}>
      <p className="bil-note bil-large">{t.bil.orgReporterNote}</p>
      <label className="bil-champ">
        <span>{t.bil.orgReporterNouvelle}</span>
        <input type="datetime-local" required value={debut} onChange={(e) => setDebut(e.target.value)} />
      </label>
      <p className="bil-actions bil-large">
        <button type="submit" className="bil-bouton-discret" disabled={envoi || ev.statut === 'annule'}>
          {t.bil.orgReporter}
        </button>
        {msg && <span role="status">{msg}</span>}
      </p>
    </form>
  );
}

/** La meme soiree a une autre date : memes billets, memes codes, memes
    liens, en brouillon. Les dates de vente et la fin des codes suivent le
    meme ecart que la soiree. */
//ms comment : The same event on another date, as a draft
function corpsDeLaDate(ev: EvenementOrganisateur, debut: string): unknown {
  const ecart = Date.parse(debut) - Date.parse(ev.debut);
  //ms comment : Moves a date by the same time
  const decaler = (iso: string | null): string | null => (iso ? new Date(Date.parse(iso) + ecart).toISOString() : null);
  const actifs = ev.types.filter((x) => x.actif);
  //ms comment : Place of a kind of ticket in the list
  const rang = (id: string | null): number => (id ? actifs.findIndex((y) => y.id === id) : -1);
  return {
    id: null,
    soiree_id: null,
    titre: ev.titre,
    ville: ev.ville,
    lieu: ev.lieu,
    adresse: ev.adresse,
    debut,
    description: ev.description,
    statut: 'brouillon',
    capacite: ev.capacite,
    liste_attente: ev.liste_attente,
    vente_porte: ev.vente_porte,
    rappel: ev.rappel,
    questions: ev.questions,
    noms_par_billet: ev.noms_par_billet,
    conditions: ev.conditions,
    infolettre: ev.infolettre,
    message_achat: ev.message_achat,
    frais_acheteur: ev.frais_acheteur,
    retenues: ev.retenues,
    publier_le: null,
    serie: ev.serie ?? ev.id,
    types: actifs.map((x) => ({
      id: null,
      nom: x.nom,
      description: x.description,
      genre: x.genre,
      prix: x.prix,
      prix_libre: x.prix_libre,
      quantite: x.quantite,
      places: x.places,
      min: x.min,
      max: x.max,
      debut_vente: decaler(x.debut_vente),
      fin_vente: decaler(x.fin_vente),
      cache: x.cache,
      apres: rang(x.apres) >= 0 ? rang(x.apres) : null,
    })),
    codes: ev.codes.map((c) => ({
      code: c.code,
      rabais_pc: c.rabais_pc,
      rabais_fixe: c.rabais_fixe,
      max: c.max,
      fin: decaler(c.fin),
      types: (c.types ?? []).map(rang).filter((r) => r >= 0),
      debloque: c.debloque,
    })),
    liens: ev.liens.map((l) => ({ code: l.code, nom: l.nom })),
  };
}

//ms comment : Days between two dates of a series
const FREQUENCES = ['1', '7', '14', '28'] as const;

//ms comment : Makes the same event on several dates
function Serie({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  //ms comment : Number of dates
  const [combien, setCombien] = useState(3);
  //ms comment : Days between two dates
  const [jours, setJours] = useState<(typeof FREQUENCES)[number]>('7');
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  //ms comment : True while the form is being sent
  const [envoi, setEnvoi] = useState(false);
  //ms comment : Creates the drafts
  const creer = async (): Promise<void> => {
    if (envoi) return;
    setEnvoi(true);
    setMsg('');
    let faites = 0;
    try {
      for (const d of datesDeSerie(ev.debut, combien, Number(jours))) {
        const lu = lireEvenement(corpsDeLaDate(ev, d));
        if (typeof lu === 'string') throw new ErreurBillets(lu, 400);
        await enregistrerEvenement(lu);
        faites += 1;
      }
      setMsg(t.bil.orgSerieFaite(faites));
    } catch (x) {
      const raison = x instanceof ErreurBillets ? t.bil.orgErreur(t.bil.orgChamps[x.code] ?? x.code) : t.bil.erreurAutre;
      setMsg(faites > 0 ? `${t.bil.orgSerieFaite(faites)} ${raison}` : raison);
    }
    setEnvoi(false);
    if (faites > 0) recharger();
  };
  return (
    <div className="bil-grille">
      <p className="bil-note bil-large">{t.bil.orgSerieNote}</p>
      <label className="bil-champ">
        <span>{t.bil.orgSerieCombien}</span>
        <select value={combien} onChange={(e) => setCombien(Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label className="bil-champ">
        <span>{t.bil.orgSerieFrequence}</span>
        <select value={jours} onChange={(e) => setJours(e.target.value as (typeof FREQUENCES)[number])}>
          {FREQUENCES.map((f) => (
            <option key={f} value={f}>
              {t.bil.orgSerieFrequences[f]}
            </option>
          ))}
        </select>
      </label>
      <p className="bil-actions bil-large">
        <button type="button" className="bil-bouton-discret" disabled={envoi} onClick={() => void creer()}>
          {t.bil.orgSerieCreer(combien)}
        </button>
        {msg && <span role="status">{msg}</span>}
      </p>
    </div>
  );
}

//ms comment : Cancels the event and pays everyone back
function Annuler({ ev, recharger }: { ev: EvenementOrganisateur; recharger: () => void }) {
  //ms comment : Where the cancelling is
  const [etape, setEtape] = useState<'repos' | 'confirmer' | 'envoi'>('repos');
  //ms comment : Message shown under the form
  const [msg, setMsg] = useState('');
  /* La passerelle rembourse cinquante commandes par appel ; on rappelle
     tant qu'il en reste. */
  //ms comment : Asks again until everyone is paid back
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

//ms comment : One event of the organizer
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
  if (ev.manuel > 0) chiffres.push([t.bil.orgManuel, `${ev.manuel} · ${argent(ev.manuel_montant)}`]);
  if (ev.extras > 0) chiffres.push([t.bil.orgExtras, String(ev.extras)]);
  if (ev.dons > 0) chiffres.push([t.bil.orgDons, argent(ev.dons)]);
  if (ev.attente > 0) chiffres.push([t.bil.orgAttente, String(ev.attente)]);
  return (
    <li className="bil-soiree">
      <header>
        <h3>{ev.titre}</h3>
        <p className="bil-note">
          {dateLongue(ev.debut)} · {ev.lieu} · {t.bil.statuts[ev.statut]}
          {ev.statut === 'brouillon' && ev.publier_le ? `, ${t.bil.orgProgramme(dateLongue(ev.publier_le))}` : ''}
          {ev.reporte_de ? ` · ${t.bil.orgReporteeDe(dateLongue(ev.reporte_de))}` : ''}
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
      {ev.liens.map((l) => {
        const suivi = lienDeSuivi(ev.id, l.code, SITE);
        return (
          <p key={l.code} className="bil-ligne-lien">
            <span>
              {l.nom} · {t.bil.orgLienVues(l.vues)}
            </span>{' '}
            <a href={suivi}>{suivi}</a> <Copier texte={suivi} />
          </p>
        );
      })}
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
      <Panneau titre={t.bil.orgManuelleTitre}>{() => <Manuelle ev={ev} recharger={recharger} />}</Panneau>
      <Panneau titre={t.bil.orgInvitesTitre}>{() => <Invites ev={ev} recharger={recharger} />}</Panneau>
      {(ev.liste_attente || ev.attente > 0) && <Panneau titre={t.bil.orgAttenteTitre(ev.attente)}>{() => <Attente ev={ev} recharger={recharger} />}</Panneau>}
      {ev.paniers > 0 && <Panneau titre={t.bil.orgPaniersTitre(ev.paniers)}>{() => <Paniers ev={ev} />}</Panneau>}
      <Panneau titre={t.bil.orgMessageTitre}>{() => <Message ev={ev} />}</Panneau>
      <Panneau titre={t.bil.orgRapport}>{() => <RapportVue ev={ev} />}</Panneau>
      <Panneau titre={t.bil.orgSerieTitre}>{() => <Serie ev={ev} recharger={recharger} />}</Panneau>
      {ev.statut !== 'annule' && <Panneau titre={t.bil.orgReporterTitre}>{() => <Reporter ev={ev} recharger={recharger} />}</Panneau>}
      <Panneau titre={t.bil.orgAnnulerTitre}>{() => <Annuler ev={ev} recharger={recharger} />}</Panneau>
    </li>
  );
}

//ms comment : Event asked by the address, to fill the form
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
//ms comment : A copy of an event, without its sales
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
    questions: ev.questions,
    noms_par_billet: ev.noms_par_billet,
    conditions: ev.conditions,
    infolettre: ev.infolettre,
    message_achat: ev.message_achat,
    frais_acheteur: ev.frais_acheteur,
    retenues: ev.retenues,
    liens: ev.liens.map((l) => ({ ...l, vues: 0 })),
    statut: 'brouillon',
    types: ev.types.filter((x) => x.actif).map((x) => ({ ...x, id: `copie-${x.id}`, vendus: 0, apres: x.apres ? `copie-${x.apres}` : null })),
    codes: ev.codes.map((c) => ({ ...c, utilises: 0, types: c.types?.map((k) => `copie-${k}`) ?? null })),
  };
}

//ms comment : The page of the organizer
export function Organisateur() {
  const { session, chargement } = useSession();
  //ms comment : What the server knows, null while it loads
  const [etat, setEtat] = useState<EtatOrganisateur | null | 'echec'>(null);
  //ms comment : Event in the form, null when it is closed
  const [edition, setEdition] = useState<Partial<EvenementOrganisateur> | null>(departDeLAdresse);
  //ms comment : Number changed to empty the form
  const [cleEdition, setCleEdition] = useState(0);

  //ms comment : Reads the data again
  const recharger = useCallback(() => {
    etatOrganisateur().then(setEtat, () => setEtat('echec'));
  }, []);

  //ms comment : Sets the title and reads everything
  useEffect(() => {
    document.title = `${t.bil.orgTitre} · SONAA`;
    if (session) recharger();
  }, [session, recharger]);

  //ms comment : Opens the form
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
