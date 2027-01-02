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

import {
  IDENTIFIANTS,
  lienAmazon,
  lienDAchat,
  lienPromosPluginBoutique,
  typeDuGroupe,
  type Boutique,
  type Identifiants,
} from './affiliation.ts';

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
  /** L'outil vedette d'un cours de production. */
  //ms comment : Featured tool of a production course
  readonly outil?: {
    //ms comment : Name of the tool
    readonly nom: string;
    //ms comment : Kind of tool (plugin, daw, samples, machine, materiel)
    readonly type: string;
  } | undefined;
  /** L'identifiant d'une marque des news (moog, elektron...). */
  //ms comment : Brand
  readonly marque?: string | undefined;
  /** Le nom affiche de la marque ou du modele sur une page de marque. */
  //ms comment : Display name of the brand or product
  readonly marqueNom?: string | undefined;
  /** Le groupe de la marque des news (synthes, plugins, logiciels, dj...). */
  //ms comment : Category group of the brand
  readonly groupe?: string | undefined;
  /** Le slug de la ville du calendrier. */
  //ms comment : City
  readonly ville?: string | undefined;
  /** La sorte de page (club, festival, label) pour separer les compteurs affilies. */
  //ms comment : Optional page kind (club, festival, label) for distinct affiliate counter IDs
  readonly page?: 'club' | 'festival' | 'label' | undefined;
}

//ms comment : Kind of fallback affiliate insert chosen for the page
export type SorteAffilie =
  | 'accueil-promos'
  | 'cours-outil'
  | 'cours-promos'
  | 'marque-plugin'
  | 'marque-machine'
  | 'calendrier-sorties';

//ms comment : One affiliate link button inside a fallback insert
export interface ActionAffilie {
  //ms comment : Measurement identifier for click tracking
  readonly id: string;
  //ms comment : Shop that pays the commission
  readonly boutique: Boutique;
  //ms comment : Affiliate destination URL
  readonly url: string;
}

//ms comment : Fallback affiliate advertisement displayed when no direct contract is active
export interface EncartAffilie {
  //ms comment : Measurement identifier for impression tracking
  readonly id: string;
  //ms comment : Contextual copy template kind
  readonly sorte: SorteAffilie;
  //ms comment : Relative path under public/ for the affiliate editorial visual
  readonly image: string;
  //ms comment : Optional tool or brand name shown in the heading
  readonly sujet?: string | undefined;
  //ms comment : Main affiliate button
  readonly principal: ActionAffilie;
  //ms comment : Optional secondary affiliate link
  readonly secondaire?: ActionAffilie | undefined;
  //ms comment : True when at least one link points to Amazon
  readonly avecAmazon: boolean;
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

//ms comment : Editorial thumbnail path matching an affiliate ad kind and shop
const IMAGE_PLUGINS = 'encarts/aff-plugins.webp';
//ms comment : Editorial thumbnail path for hardware and synths
const IMAGE_MACHINES = 'encarts/aff-machines.webp';
//ms comment : Editorial thumbnail path for concert earplugs and DJ headphones
const IMAGE_SORTIES = 'encarts/aff-sorties.webp';

//ms comment : Fallback promos insert using Plugin Boutique deals and Reverb synths
function promosAffilie(
  sorte: 'accueil-promos' | 'cours-promos',
  idPb: string,
  idReverb: string,
  ids: Identifiants,
): EncartAffilie | null {
  const promos = lienPromosPluginBoutique(ids);
  const reverb = lienDAchat('synthesizer', 'machine', ids);
  if (promos) {
    return {
      id: idPb,
      sorte,
      image: IMAGE_PLUGINS,
      principal: { id: idPb, boutique: 'pluginboutique', url: promos.url },
      ...(reverb ? { secondaire: { id: idReverb, boutique: 'reverb', url: reverb.url } } : {}),
      avecAmazon: false,
    };
  }
  if (reverb) {
    return {
      id: idReverb,
      sorte,
      image: IMAGE_MACHINES,
      principal: { id: idReverb, boutique: 'reverb', url: reverb.url },
      avecAmazon: false,
    };
  }
  return null;
}

/** Un encart affilie cible sur le contexte de la page, quand aucun
    annonceur direct n'est en cours. Null si aucun identifiant n'est configure. */
//ms comment : Picks a contextual affiliate fallback advert, or null
export function choisirEncartAffilie(
  emplacement: Emplacement,
  contexte: Contexte,
  langueCourante: 'fr' | 'en' = 'fr',
  ids: Identifiants = IDENTIFIANTS,
): EncartAffilie | null {
  if (emplacement === 'marque') {
    const sujet = (contexte.marqueNom ?? contexte.marque ?? '').trim();
    if (sujet) {
      if (contexte.groupe && typeDuGroupe(contexte.groupe) === 'plugin') {
        const pb = lienDAchat(sujet, 'plugin', ids);
        if (pb) {
          return {
            id: 'aff-pb-marque',
            sorte: 'marque-plugin',
            image: IMAGE_PLUGINS,
            sujet,
            principal: { id: 'aff-pb-marque', boutique: 'pluginboutique', url: pb.url },
            avecAmazon: false,
          };
        }
      } else {
        const reverb = lienDAchat(sujet, 'machine', ids);
        const amazon = lienAmazon(sujet, 'machine', ids);
        if (reverb) {
          return {
            id: 'aff-reverb-marque',
            sorte: 'marque-machine',
            image: IMAGE_MACHINES,
            sujet,
            principal: { id: 'aff-reverb-marque', boutique: 'reverb', url: reverb.url },
            ...(amazon ? { secondaire: { id: 'aff-amazon-marque', boutique: 'amazon', url: amazon.url } } : {}),
            avecAmazon: amazon !== null,
          };
        }
        if (amazon) {
          return {
            id: 'aff-amazon-marque',
            sorte: 'marque-machine',
            image: IMAGE_MACHINES,
            sujet,
            principal: { id: 'aff-amazon-marque', boutique: 'amazon', url: amazon.url },
            avecAmazon: true,
          };
        }
      }
    }
    return promosAffilie('accueil-promos', 'aff-pb-marque', 'aff-reverb-marque', ids);
  }

  if (emplacement === 'cours') {
    if (contexte.outil) {
      const principal = lienDAchat(contexte.outil.nom, contexte.outil.type, ids);
      const amazon = lienAmazon(contexte.outil.nom, contexte.outil.type, ids);
      if (principal) {
        const estPlugin = principal.boutique === 'pluginboutique';
        const idPrincipal = estPlugin ? 'aff-pb-cours' : 'aff-reverb-cours';
        return {
          id: idPrincipal,
          sorte: 'cours-outil',
          image: estPlugin ? IMAGE_PLUGINS : IMAGE_MACHINES,
          sujet: contexte.outil.nom,
          principal: { id: idPrincipal, boutique: principal.boutique, url: principal.url },
          ...(amazon ? { secondaire: { id: 'aff-amazon-cours', boutique: 'amazon', url: amazon.url } } : {}),
          avecAmazon: amazon !== null,
        };
      }
      if (amazon) {
        return {
          id: 'aff-amazon-cours',
          sorte: 'cours-outil',
          image: IMAGE_MACHINES,
          sujet: contexte.outil.nom,
          principal: { id: 'aff-amazon-cours', boutique: 'amazon', url: amazon.url },
          avecAmazon: true,
        };
      }
    }
    return promosAffilie('cours-promos', 'aff-pb-cours', 'aff-reverb-cours', ids);
  }

  if (emplacement === 'calendrier') {
    const suffixe = contexte.page === 'club' || contexte.page === 'festival' ? contexte.page : 'calendrier';
    const idAmazon = `aff-amazon-${suffixe}`;
    const idReverb = `aff-reverb-${suffixe}`;
    const requete = langueCourante === 'en' ? 'high fidelity concert earplugs' : 'bouchons oreilles concert haute fidelite';
    const amazon = lienAmazon(requete, 'machine', ids);
    const reverb = lienDAchat('DJ headphones', 'machine', ids);
    if (amazon) {
      return {
        id: idAmazon,
        sorte: 'calendrier-sorties',
        image: IMAGE_SORTIES,
        principal: { id: idAmazon, boutique: 'amazon', url: amazon.url },
        ...(reverb ? { secondaire: { id: idReverb, boutique: 'reverb', url: reverb.url } } : {}),
        avecAmazon: true,
      };
    }
    if (reverb) {
      return {
        id: idReverb,
        sorte: 'calendrier-sorties',
        image: IMAGE_SORTIES,
        principal: { id: idReverb, boutique: 'reverb', url: reverb.url },
        avecAmazon: false,
      };
    }
    return null;
  }

  const suffixe = contexte.page === 'label' ? 'label' : 'accueil';
  return promosAffilie('accueil-promos', `aff-pb-${suffixe}`, `aff-reverb-${suffixe}`, ids);
}
