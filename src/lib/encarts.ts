/* LES ENCARTS VENDUS EN DIRECT. Voir docs/adr/ADR-128-encarts-vendus-en-direct.md.
 *
 * Mika, le 30 novembre 2026 : « si Moog Audio le magasin lance une pub, faut
 * que je puisse la voir dans des encarts de sonaa.ca ». ADR-111 avait ecarte
 * la banniere payee au nombre de vues, parce que SONAA en a peu. Un encart
 * vendu au mois a un magasin de musique, lui, ne depend pas du trafic : il
 * se vend a un tarif fixe, et le site lui envoie chaque mois ses affichages
 * et ses clics.
 *
 * LE CIBLAGE VIENT DE LA PAGE, PAS DU VISITEUR. Un encart de synthes se pose
 * sur les cours des styles faits aux synthes, celui d'un revendeur Elektron
 * sur la page Elektron, celui d'un magasin de Montreal sur le calendrier de
 * Montreal. Rien n'est lu du visiteur : ni cookie, ni profil, ni regie
 * externe. La Loi 25 (article 8.1) ne demande donc aucun bandeau de
 * consentement, et le site ne charge le script de personne.
 *
 * UN SEUL FORMAT, une image de 1200 x 400 px (3:1), posee dans
 * public/encarts/, plus une phrase en francais et en anglais. Sans image,
 * l'encart s'affiche en texte seul.
 *
 * SANS ANNONCEUR, L'ESPACE SE PROPOSE. A chaque emplacement libre, une
 * ligne dit qu'il est a louer et mene a la page « Annoncez sur SONAA ».
 *
 * POUR AJOUTER UN ANNONCEUR : une entree dans ENCARTS, son image dans
 * public/encarts/, puis `npm run publier`. Rien d'autre. */

//ms comment : Places where an advertisement can be
export type Emplacement = 'accueil' | 'cours' | 'marque' | 'calendrier';

//ms comment : Those places, as a list
export const EMPLACEMENTS: readonly Emplacement[] = ['accueil', 'cours', 'marque', 'calendrier'];

/** Ce que la page sait d'elle-meme, et rien de plus. */
//ms comment : What the page knows about itself
export interface Contexte {
  /** L'identifiant du style d'un cours (darkdisco, acidhouse...). */
  //ms comment : Style
  readonly style?: string | undefined;
  /** L'identifiant d'une marque des news (moog, elektron...). */
  //ms comment : Brand
  readonly marque?: string | undefined;
  /** Le slug de la ville du calendrier. */
  //ms comment : City
  readonly ville?: string | undefined;
}

//ms comment : An advertisement
export interface Encart {
  /** Court, stable, sans espace : il sert de cle aux compteurs. */
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name of the advertiser
  readonly annonceur: string;
  //ms comment : Places where it can be shown
  readonly emplacements: readonly Emplacement[];
  /** Le lien de l'annonceur. Un parametre utm_source=sonaa lui dit d'ou
      vient la visite ; il est ajoute s'il manque. */
  //ms comment : Web link
  readonly lien: string;
  /** Chemin sous public/, par exemple encarts/moog-audio.webp. */
  //ms comment : Picture
  readonly image?: string;
  //ms comment : Its sentence, in both languages
  readonly accroche: { readonly fr: string; readonly en: string };
  /** Premier et dernier jour, AAAA-MM-JJ, inclus, heure de Montreal. */
  //ms comment : Start
  readonly debut: string;
  //ms comment : End
  readonly fin: string;
  /** Absent : partout ou l'encart a un emplacement. Present : seulement
      la ou la page correspond a l'une des valeurs. */
  //ms comment : Pages where it is shown; nothing means all of them
  readonly cible?: {
    readonly styles?: readonly string[];
    readonly marques?: readonly string[];
    readonly villes?: readonly string[];
  };
}

/* LES ANNONCEURS EN COURS. Vide tant qu'aucun contrat n'est signe : chaque
   emplacement se propose alors lui-meme. */
//ms comment : The advertisements running now
export const ENCARTS: readonly Encart[] = [];

/** L'identifiant des compteurs pour l'espace qui se propose. */
//ms comment : Name used to count our own offer of the space
export const ENCART_MAISON = 'maison';

/** Le jour de Montreal, AAAA-MM-JJ. */
//ms comment : Day in Montreal
function jourDeMontreal(quand: Date = new Date()): string {
  return quand.toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
}

//ms comment : Whether an advertisement fits the page
function correspond(e: Encart, contexte: Contexte): boolean {
  const c = e.cible;
  if (!c) return true;
  //ms comment : Whether a value is in a list
  const verifie = (liste: readonly string[] | undefined, valeur: string | undefined): boolean =>
    liste === undefined || (valeur !== undefined && liste.includes(valeur));
  return verifie(c.styles, contexte.style) && verifie(c.marques, contexte.marque) && verifie(c.villes, contexte.ville);
}

/** Les encarts qui peuvent s'afficher ici aujourd'hui, les cibles precises
    d'abord : un encart qui a choisi cette page passe devant un encart
    present partout. */
//ms comment : Advertisements that can be shown here today
export function encartsEligibles(
  emplacement: Emplacement,
  contexte: Contexte,
  jour: string = jourDeMontreal(),
  liste: readonly Encart[] = ENCARTS,
): Encart[] {
  const ok = liste.filter(
    (e) => e.emplacements.includes(emplacement) && e.debut <= jour && jour <= e.fin && correspond(e, contexte),
  );
  const cibles = ok.filter((e) => e.cible !== undefined);
  return cibles.length > 0 ? cibles : ok;
}

/** Un encart a afficher, ou null si l'espace est libre. Entre plusieurs,
    le tirage est fait une fois par affichage : chacun a sa part. */
//ms comment : Picks one advertisement, or null
export function choisirEncart(
  emplacement: Emplacement,
  contexte: Contexte,
  jour: string = jourDeMontreal(),
  liste: readonly Encart[] = ENCARTS,
  hasard: () => number = Math.random,
): Encart | null {
  const ok = encartsEligibles(emplacement, contexte, jour, liste);
  if (ok.length === 0) return null;
  return ok[Math.min(ok.length - 1, Math.floor(hasard() * ok.length))] ?? null;
}

/** Le lien de l'annonceur, marque de sa provenance. */
//ms comment : Link of the advertiser, with where the visitor comes from
export function lienMarque(e: Encart, emplacement: Emplacement): string {
  try {
    const u = new URL(e.lien);
    if (!u.searchParams.has('utm_source')) {
      u.searchParams.set('utm_source', 'sonaa');
      u.searchParams.set('utm_medium', 'encart');
      u.searchParams.set('utm_campaign', `${e.id}-${emplacement}`);
    }
    return u.toString();
  } catch {
    return e.lien;
  }
}
