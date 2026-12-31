/* LA MESURE, COTE NAVIGATEUR : les pages vues et les secondes ecoutees.
 *
 * Mika, le 27 octobre 2026 : « des stats completes de consultation du site
 * dans mon interface admin », et pour chaque artiste « combien de listens,
 * d'ou viennent ses listeners ». Le navigateur dit ce qu'il voit ; la
 * passerelle (worker, route api/mesure) ajoute le pays, la ville et
 * l'appareil, et un identifiant de visiteur qui change chaque jour. Ni
 * cookie, ni adresse IP gardee, ni identifiant stocke ici : seulement, le
 * temps de l'onglet (sessionStorage), d'ou l'on est arrive.
 *
 * SEULEMENT SUR SONAA.CA : le travail local ne doit pas gonfler les chiffres.
 *
 * L'ENVOI NE BLOQUE RIEN : sendBeacon, en texte simple (pas de requete
 * prealable), qui part meme quand l'onglet se ferme. */

import { ancreCourante } from './chemins.ts';

//ms comment : Address that receives the visits
const ADRESSE = 'https://sonaa-sets.massivemedias.workers.dev/api/mesure';
//ms comment : True only on the real site
const ACTIF = typeof location !== 'undefined' && location.hostname === 'sonaa.ca';

//ms comment : What can be counted
type Evenement =
  | { type: 'vue'; chemin: string; referent: string; langue: string; entree: boolean }
  | { type: 'ecoute'; set_id: string; secondes: number; referent: string }
  | { type: 'encart'; encart: string; emplacement: string; action: 'affichage' | 'clic' };

//ms comment : Sends what was counted
function envoyer(evenements: Evenement[]): void {
  if (!ACTIF || evenements.length === 0) return;
  const corps = JSON.stringify({ evenements });
  try {
    if (navigator.sendBeacon?.(ADRESSE, new Blob([corps], { type: 'text/plain' }))) return;
  } catch {
    /* on retombe sur fetch */
  }
  void fetch(ADRESSE, { method: 'POST', body: corps, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(() => undefined);
}

/** D'ou vient la visite : le site d'avant (sans « www. »), ou ce que dit
    l'adresse (?utm_source=, ?ref=), ou rien pour une visite directe. Lu
    une fois par onglet. */
//ms comment : Where the visitor comes from
function referentDeSession(): string {
  try {
    const deja = sessionStorage.getItem('sonaa.referent');
    if (deja !== null) return deja;
    let r = '';
    if (document.referrer) {
      const hote = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (!/(^|\.)sonaa\.ca$/.test(hote)) r = hote;
    }
    const q = new URLSearchParams(location.search);
    const marque = q.get('utm_source') ?? q.get('ref');
    if (marque) r = marque.slice(0, 60);
    sessionStorage.setItem('sonaa.referent', r);
    return r;
  } catch {
    return '';
  }
}

/** La page, sans ce qui la rend unique pour rien (la requete de l'ancre). */
//ms comment : Address of the current page
function cheminCourant(): string {
  const h = ancreCourante();
  if (h.startsWith('#/') && h.length > 2) return (h.split('?')[0] ?? h).slice(0, 200);
  return location.pathname.slice(0, 200) || '/';
}

//ms comment : Last page counted
let dernier = '';
//ms comment : Clock before the counting
let minuteur = 0;

//ms comment : Counts the current page
function noterLaPage(): void {
  const chemin = cheminCourant();
  if (chemin === dernier) return;
  dernier = chemin;
  let entree = false;
  try {
    entree = sessionStorage.getItem('sonaa.entree') === null;
    sessionStorage.setItem('sonaa.entree', '1');
  } catch {
    /* sans stockage, chaque page compte comme une suite */
  }
  envoyer([{ type: 'vue', chemin, referent: referentDeSession(), langue: navigator.language ?? '', entree }]);
}

/** A appeler une fois, au demarrage de l'app. */
//ms comment : Starts the counting, once
export function demarrerMesure(): void {
  if (!ACTIF) return;
  referentDeSession();
  /* Un instant de patience : le pre-rendu pose l'ancre, et une redirection
     d'ancre ne doit pas compter deux pages. */
  window.setTimeout(noterLaPage, 600);
  window.addEventListener('hashchange', () => {
    window.clearTimeout(minuteur);
    minuteur = window.setTimeout(noterLaPage, 600);
  });
}

/** Des secondes ecoutees d'une mixtape, depuis le dernier envoi. */
//ms comment : Counts the seconds heard of a mix
export function mesurerEcoute(setId: string, secondes: number): void {
  if (secondes < 1) return;
  envoyer([{ type: 'ecoute', set_id: setId, secondes: Math.round(secondes), referent: referentDeSession() }]);
}

/* UN ENCART AFFICHE OU CLIQUE, pour le rapport mensuel de l'annonceur. Rien
   du visiteur n'est garde : la base n'additionne que des totaux par jour,
   par encart et par emplacement. Voir lib/encarts.ts. */
//ms comment : Counts an advertisement shown or clicked
export function mesurerEncart(encart: string, emplacement: string, action: 'affichage' | 'clic'): void {
  envoyer([{ type: 'encart', encart, emplacement, action }]);
}

//ms comment : Content page kinds displaying the Sonaa Studio inline strip (ADR-159)
export type SortePageStudio = 'calendrier' | 'ville' | 'club' | 'festival' | 'style' | 'label' | 'machine' | 'news';

//ms comment : Allowed placement slots matching worker/src/index.ts and Supabase mesure_encarts
const EMPLACEMENT_STUDIO: Readonly<Record<SortePageStudio, 'accueil' | 'cours' | 'marque' | 'calendrier'>> = {
  calendrier: 'calendrier',
  ville: 'calendrier',
  club: 'calendrier',
  festival: 'calendrier',
  style: 'cours',
  label: 'accueil',
  machine: 'marque',
  news: 'marque',
};

//ms comment : Maps a Sonaa Studio strip kind to a valid mesure_encarts identifier and slot
export function cibleMesureStudio(sorte: SortePageStudio): {
  //ms comment : Stable identifier for the strip in stats_encarts
  readonly encart: string;
  //ms comment : Existing DB placement slot
  readonly emplacement: 'accueil' | 'cours' | 'marque' | 'calendrier';
} {
  return { encart: `studio-${sorte}`, emplacement: EMPLACEMENT_STUDIO[sorte] };
}

//ms comment : Records an impression or click on the Sonaa Studio inline strip without cookies
export function mesurerBandeStudio(sorte: SortePageStudio, action: 'affichage' | 'clic'): void {
  const { encart, emplacement } = cibleMesureStudio(sorte);
  mesurerEncart(encart, emplacement, action);
}
