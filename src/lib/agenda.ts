/* CE QUE LA PAGE DEMANDE A LA PASSERELLE.

   Tout le travail delicat est de l'autre cote : la ville vient de Cloudflare,
   les soirees viennent de Resident Advisor par le Worker, et la mise en cache
   aussi. Ici il ne reste que trois appels et la memoire des choix.

   AUCUNE CLE, AUCUN COMPTE, AUCUNE PERMISSION. Le calendrier fonctionne pour
   un visiteur qui n'a jamais rien fait sur le site : c'est la condition pour
   que la page ait un sens des la premiere seconde. */

import { correspondance } from '../data/ra-genres.ts';
import { sansFuseau } from './fenetre-agenda.ts';

//ms comment : Address of our Cloudflare worker
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

//ms comment : One party
export interface Soiree {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Date
  readonly date: string;
  //ms comment : Start
  readonly debut: string | null;
  //ms comment : Venue
  readonly lieu: string | null;
  //ms comment : Artists
  readonly artistes: string[];
  //ms comment : Styles
  readonly genres: string[];
  //ms comment : Poster picture
  readonly affiche: string | null;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Number of people interested
  readonly interesses: number;
  /* D'OU ELLE VIENT. Absent veut dire Resident Advisor, qui a longtemps ete
     la seule source. Une soiree ajoutee a la main porte « main », et
     l'affichage le dit : quelqu'un qui lit un agenda a le droit de savoir
     qui le lui annonce, surtout quand deux sources ne disent pas la meme
     chose. */
  /* D'OU VIENT LA LIGNE, ET C'EST AFFICHE. « ra » n'a pas de pastille : c'est
     la source par defaut, la nommer partout serait du bruit. Les autres en
     portent une, parce qu'un agenda qui melange des sources doit dire
     laquelle, sinon il donne a toutes le credit de la mieux tenue. */
  //ms comment : Service that announced the event; nothing means Resident Advisor
  readonly origine?: 'ra' | 'main' | 'shotgun' | 'eventbrite' | 'lepointdevente' | 'ticketmaster' | 'membre' | 'salle';
  /* LE COMPTE QUI L'A DEPOSEE, quand c'est un membre. C'est lui qui peut la
     retirer et en tirer l'image pour Instagram. */
  //ms comment : Author
  readonly auteur?: string | null;
  /* LE DETAIL, quand la source le donne. Resident Advisor n'en fournit
     aucun : ces champs restent vides pour lui, et le panneau depliant le dit
     au lieu de faire semblant. */
  //ms comment : Description text
  readonly description?: string | null;
  //ms comment : End
  readonly fin?: string | null;
  //ms comment : Address
  readonly adresse?: string | null;
  //ms comment : Price
  readonly prix?: string | null;
  //ms comment : Organizer
  readonly organisateur?: string | null;
  /* OU EST LA SALLE, pour la carte. Resident Advisor le donne ; les autres
     sources passent par la passerelle, voir lib/carte.ts. */
  //ms comment : Latitude
  readonly lat?: number;
  //ms comment : Longitude
  readonly lon?: number;
}

//ms comment : A zone of the calendar
export interface Zone {
  //ms comment : Unique identifier
  readonly id: number;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Country
  readonly pays: string;
}

//ms comment : Where the visitor is
export interface OuJeSuis {
  //ms comment : City
  readonly ville: string | null;
  //ms comment : Country
  readonly pays: string | null;
  //ms comment : Its zone, or null when it has none
  readonly zone: Zone | null;
}

/** La ville d'ou arrive la requete, telle que Cloudflare la voit, et la zone
    Resident Advisor correspondante quand il y en a une. */
//ms comment : Asks the server which city the visitor is in
export async function ouJeSuis(): Promise<OuJeSuis> {
  try {
    const r = await fetch(`${PASSERELLE}/api/ou`);
    if (!r.ok) return { ville: null, pays: null, zone: null };
    return (await r.json()) as OuJeSuis;
  } catch {
    return { ville: null, pays: null, zone: null };
  }
}

/* LA LISTE DES 639 ZONES DE RA N'EST PLUS LUE PAR LA PAGE. Le choix de ville
   se fait maintenant dans notre referentiel, qui porte le fuseau, les
   coordonnees et la population ; une zone RA n'est plus qu'une colonne de ce
   referentiel. La route `/api/zones` du Worker reste en place : elle sert a
   retrouver l'identifiant de zone d'une ville qu'on ajoute, et elle ne coute
   rien tant que personne ne l'appelle. */

/* LA PANNE EST UNE VALEUR, PAS UNE EXCEPTION.

   « Aucune soiree cette semaine » et « la source ne repond plus » sont deux
   phrases differentes a l'ecran, et les confondre serait la seule maniere
   sure de ne jamais s'apercevoir que l'agenda est mort. La fonction rend donc
   `null` quand elle n'a pas pu demander, et une liste vide quand elle a
   demande et qu'il n'y avait rien. */
//ms comment : Reads the events of a zone between two dates
export async function agenda(opts: {
  zone: number;
  du: Date;
  au: Date;
  genre?: string | undefined;
  /* Demande a la passerelle de tourner les pages. Resident Advisor en rend
     quarante a la fois : c'est assez pour un soir, pas pour « toutes les
     dates de cette salle ». Absent, le comportement ne change pas. */
  pages?: number | undefined;
}): Promise<{ soirees: Soiree[]; total: number } | null> {
  /* SANS FUSEAU, et c'est la correction qui remet l'agenda sur le bon jour.
     Resident Advisor compare a des dates nues : lui envoyer un instant UTC
     decalait la tranche du decalage horaire, et demander le samedi 12
     ramenait le dimanche 13. Voir sansFuseau(). */
  const p = new URLSearchParams({
    zone: String(opts.zone),
    du: sansFuseau(opts.du),
    au: sansFuseau(opts.au),
  });
  if (opts.genre) p.set('genre', opts.genre);
  if (opts.pages && opts.pages > 1) p.set('pages', String(opts.pages));
  try {
    const r = await reprendre(`${PASSERELLE}/api/agenda?${p.toString()}`);
    if (!r.ok) return null;
    return (await r.json()) as { soirees: Soiree[]; total: number };
  } catch {
    return null;
  }
}

/* LA REQUETE A PEUT-ETRE DEJA ETE LANCEE PAR LE HTML.
 *
 * La page d'accueil pre-rendue porte un fragment qui demande l'agenda de
 * Montreal pendant que le bundle se telecharge, et range la promesse sous
 * l'adresse exacte. Si c'est la meme, on la reprend : la reponse est alors
 * deja la, ou en route depuis une seconde. Sinon on demande normalement, et
 * personne ne s'en apercoit. Voir scripts/prerender.ts. */
//ms comment : Uses the request already sent by the page, or sends a new one
function reprendre(url: string): Promise<Response> {
  const cache = (window as unknown as { __precharge?: Record<string, Promise<Response>> }).__precharge;
  const deja = cache?.[url];
  if (deja) {
    delete cache[url];
    return deja;
  }
  return fetch(url);
}

/* --- Les styles suivis --------------------------------------------------- */

//ms comment : Where the styles of the calendar are kept in the browser
const CLE_STYLES = 'sonaa.calendrier.styles';

/** Au plus cinq styles, comme pour les sets : au-dela le filtre ne filtre
    plus rien, et la page redevient l'agenda complet de la ville. */
//ms comment : Most styles that can be followed
export const STYLES_MAX = 5;

//ms comment : Reads the styles followed
export function stylesSuivis(): string[] {
  try {
    const brut = localStorage.getItem(CLE_STYLES);
    if (!brut) return [];
    const liste = JSON.parse(brut) as unknown;
    if (!Array.isArray(liste)) return [];
    return liste.filter((x): x is string => typeof x === 'string').slice(0, STYLES_MAX);
  } catch {
    return [];
  }
}

//ms comment : Keeps the styles followed
export function noterStyles(ids: string[]): void {
  try {
    localStorage.setItem(CLE_STYLES, JSON.stringify(ids.slice(0, STYLES_MAX)));
  } catch {
    /* Navigation privee, stockage plein, cookies refuses : le calendrier
       marche quand meme, il oublie simplement les styles a la fermeture. */
  }
}

/* LA VILLE NE SE GARDE PLUS ICI. Elle vivait sous forme de zone Resident
   Advisor, dans `sonaa.calendrier.zone` ; elle vit maintenant comme un slug
   de notre referentiel, dans `sonaa.calendar.city`, avec le reste de ce qui
   concerne les villes. Voir src/lib/villes.ts.

   L'ancienne cle n'est pas nettoyee : quelques octets oublies dans un
   navigateur ne valent pas le code qui irait les chercher. */

/* --- Des styles aux mots que RA comprend --------------------------------- */

//ms comment : A style written in the words of Resident Advisor
export interface Traduction {
  //ms comment : Value
  readonly valeur: string | null;
  //ms comment : True when the word is wider than the style
  readonly elargi: boolean;
}

//ms comment : Finds the word of Resident Advisor for a style
export function traduire(genreId: string, familleId: string): Traduction {
  return correspondance(genreId, familleId);
}
