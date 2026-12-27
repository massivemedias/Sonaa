/* QUELLE TRANCHE DE TEMPS LE CALENDRIER INTERROGE.
 *
 * ═══ POURQUOI CE N'EST PLUS « UNE SEMAINE, UN MOIS, TROIS MOIS » ═══
 *
 * Ces trois fenetres repondaient a une question que personne ne se pose. On
 * ne se demande pas « qu'est-ce qui se joue dans les trente prochains
 * jours » : on se demande ce qu'il y a CE SOIR, ce qu'il y a EN FIN DE
 * SEMAINE, et sinon on cherche une date. Trois questions distinctes, trois
 * reponses courtes, au lieu d'une seule liste de trois cents lignes ou tout
 * se vaut.
 *
 * ═══ CE QUE « FIN DE SEMAINE » VEUT DIRE, ET LE PIEGE ═══
 *
 * Du vendredi au dimanche. Le piege est le jour ou l'on se trouve : un
 * samedi, « la fin de semaine » n'est pas celle d'apres, c'est celle qu'on
 * est en train de vivre, et elle commence aujourd'hui, pas vendredi dernier.
 * Un dimanche apres-midi non plus n'est pas « dans six jours ». La regle
 * est donc : si l'on est deja dedans, on part d'aujourd'hui ; sinon, du
 * prochain vendredi.
 *
 * ═══ CETTE FONCTION NE LIT PAS L'HORLOGE ═══
 *
 * `maintenant` est un parametre. C'est ce qui permet de verifier le cas du
 * samedi soir et celui du dimanche sans attendre le week-end, et c'est la
 * seule facon de tester du code de dates sans le croire sur parole.
 */

//ms comment : Views of the calendar
export type Vue = 'aujourdhui' | 'weekend' | 'suite' | 'date' | 'recherche';

//ms comment : A period of time
export interface Fenetre {
  //ms comment : First day
  readonly du: Date;
  //ms comment : Last day
  readonly au: Date;
}

//ms comment : Start of a day
const AU_MATIN = (d: Date): Date => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

//ms comment : End of a day
const AU_SOIR = (d: Date): Date => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};

//ms comment : Adds days to a date
const plusDeJours = (d: Date, n: number): Date => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** Combien de jours SONAA propose dans le choix de date. Deux mois : au-dela
    Resident Advisor n'annonce presque plus rien, et une liste deroulante de
    trois cents lignes ne se parcourt pas. */
//ms comment : Number of days that can be chosen
export const JOURS_PROPOSES = 60;

/** La fenetre interrogee pour une vue. `date` n'est lue que pour la vue
    « date » ; ailleurs elle est ignoree. */
//ms comment : Period asked for a view
export function fenetreDe(vue: Vue, date: string | null, maintenant: Date): Fenetre {
  const aujourdhui = AU_MATIN(maintenant);

  if (vue === 'aujourdhui') {
    return { du: aujourdhui, au: AU_SOIR(aujourdhui) };
  }

  if (vue === 'weekend') {
    /* 0 = dimanche, 5 = vendredi, 6 = samedi. */
    const j = aujourdhui.getDay();
    const dedans = j === 5 || j === 6 || j === 0;
    const debut = dedans ? aujourdhui : plusDeJours(aujourdhui, (5 - j + 7) % 7);
    /* La fin est le dimanche qui suit ce debut. Un dimanche, c'est le jour
       meme : la fin de semaine se termine ce soir. */
    const finDimanche = debut.getDay() === 0 ? debut : plusDeJours(debut, 7 - debut.getDay());
    return { du: debut, au: AU_SOIR(finDimanche) };
  }

  if (vue === 'date' && date) {
    /* Une date arrive en « 2026-09-12 ». Construite composante par
       composante et NON par `new Date('2026-09-12')`, qui serait lue comme
       minuit UTC : a Montreal cela donne la veille a 20 h, donc le mauvais
       jour pendant les quatre cinquiemes de la journee. */
    const [a, m, jr] = date.split('-').map(Number);
    if (a && m && jr) {
      const d = new Date(a, m - 1, jr);
      return { du: AU_MATIN(d), au: AU_SOIR(d) };
    }
  }

  /* LA SUITE ET LA RECHERCHE COMMENCENT AUJOURD'HUI, TOUTES LES DEUX.

     La suite a commence demain pendant un temps, au motif que ce soir avait
     deja son bouton. Mika, le 8 septembre 2026, un mardi soir : « quand je
     cherche je voudrais voir le jour d'aujourd'hui puis les autres jours ».
     Une liste « les jours suivants » qu'on ouvre pour voir la semaine et qui
     commence par demain oblige a revenir sur « Aujourd'hui » pour avoir la
     semaine entiere ; ce n'est pas une economie, c'est un aller-retour. Ce
     soir en tete, puis les quatre-vingt-dix jours : la meme fenetre pour les
     deux vues, et c'est ce qui les rend previsibles. */
  return { du: aujourdhui, au: AU_SOIR(plusDeJours(aujourdhui, 90)) };
}

/** Combien de jours en arriere montre le bouton « Passees ». Deux mois,
    comme le choix de date vers l'avant : assez pour retrouver la soiree de
    la semaine derniere ou celle d'il y a un mois, sans une liste sans fin. */
//ms comment : Number of past days that are shown
export const JOURS_PASSES = 60;

/* LES SOIREES PASSEES : d'il y a deux mois jusqu'a hier soir. Aujourd'hui
   n'en fait pas partie, il a deja sa place en tete du calendrier ; le
   montrer des deux cotes ferait croire a une soiree en double. Mika, le
   28 novembre 2026 : « dans calendrier j'aimerais avoir un bouton events
   passes ». */
//ms comment : Period of the past events
export function fenetrePassees(maintenant: Date, combien = JOURS_PASSES): Fenetre {
  const aujourdhui = AU_MATIN(maintenant);
  return { du: plusDeJours(aujourdhui, -combien), au: AU_SOIR(plusDeJours(aujourdhui, -1)) };
}

/** Les jours proposes dans le choix de date, a partir de demain : aujourd'hui
    a son propre bouton. */
//ms comment : Days that can be chosen, from tomorrow
export function joursProposes(maintenant: Date, combien = JOURS_PROPOSES): Date[] {
  const debut = AU_MATIN(maintenant);
  return Array.from({ length: combien }, (_, i) => plusDeJours(debut, i + 1));
}

/** « 2026-09-12 », dans le fuseau local et non en UTC. `toISOString` aurait
    decale la date d'un jour tous les soirs a l'ouest de Greenwich. */
//ms comment : Writes a day as text, in local time
export function cleDuJour(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${j}`;
}

/* ═══ RESIDENT ADVISOR PARLE EN HEURE DE SALLE, SANS FUSEAU ═══

   Leurs dates arrivent en « 2026-09-13T00:00:00.000 », sans Z et sans
   decalage. Ce n'est pas un instant, c'est une heure au mur : 22 h a Berlin
   veut dire 22 h a Berlin, point.

   ON LEUR ENVOYAIT DES INSTANTS UTC, et c'est ce qui decalait tout d'un
   jour. `toISOString()` sur minuit a Montreal donne « 2026-09-12T04:00:00Z » ;
   RA compare cette chaine a ses dates nues, trouve que le 12 a minuit est
   AVANT le seuil, et rend le 13 a la place. Demander le samedi 12 ramenait
   le dimanche 13, ce qui ne se voyait pas tant qu'on demandait des tranches
   de sept jours et sautait aux yeux des qu'on en demandait une seule.

   On leur parle donc dans leur langue : les composantes locales, sans
   fuseau. */
//ms comment : Writes a date without its time zone
export function sansFuseau(d: Date): string {
  //ms comment : Writes a number with two digits
  const p2 = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` +
    `T${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}.000`
  );
}

/** Une chaine que Resident Advisor rend sans fuseau : « ...T21:00:00.000 »,
    ni Z ni decalage. Elle se lit telle quelle, elle ne se convertit pas. */
//ms comment : Whether a date has no time zone
export const estSansFuseau = (iso: string): boolean =>
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(iso) && !/[Zz]|[+-]\d{2}:?\d{2}$/.test(iso);

/** L'heure au mur, lue dans la chaine et non recalculee. « 22 h 00 ». */
//ms comment : Time read in the text of a date
export function heureAuMur(iso: string): string | null {
  const m = /T(\d{2}):(\d{2})/.exec(iso);
  return m ? `${m[1]} h ${m[2]}` : null;
}

/* ═══ UNE GRILLE DE MOIS, PARCE QU'UNE DATE SE CHOISIT SUR UN CALENDRIER ═══

   Le choix du jour etait une liste deroulante de soixante entrees. Elle
   marchait, et elle ne repondait a aucune des questions qu'on se pose en
   choisissant une date : quel jour de la semaine tombe le 12 ? combien de
   samedis reste-t-il ? c'est dans combien de temps ? Un calendrier repond aux
   trois d'un coup d'oeil, parce que la forme porte l'information.

   LA SEMAINE COMMENCE LUNDI. Le calendrier sert a preparer des sorties : la
   fin de semaine doit tenir d'un bloc a droite de la grille, pas etre coupee
   en deux par un dimanche pose en tete. */

//ms comment : A day in the calendar of a month
export interface Case {
  //ms comment : Day
  readonly jour: Date;
  /** Faux pour les jours des mois voisins qui bouchent les coins. */
  //ms comment : False for the days of the months next to it
  readonly duMois: boolean;
}

/** Les semaines d'un mois, du lundi au dimanche, coins compris. Toujours des
    semaines completes : une grille a trous se lit comme une grille cassee. */
//ms comment : Weeks of a month, from Monday to Sunday
export function grilleDuMois(annee: number, mois: number): Case[][] {
  const premier = new Date(annee, mois, 1);
  /* getDay rend 0 pour dimanche ; on veut 0 pour lundi. */
  const decalage = (premier.getDay() + 6) % 7;
  const debut = new Date(annee, mois, 1 - decalage);

  /* ON S'ARRETE QUAND LE MOIS EST COUVERT, ET PAS UN JOUR APRES.
     Premiere version : « tant qu'on n'a pas depasse le 7 du mois suivant ».
     Elle fabriquait une cinquieme semaine entierement etrangere pour fevrier
     2027, qui commence un lundi et compte vingt-huit jours, donc quatre
     semaines pile. Le test l'a vu ; a l'oeil, on ne regarde pas fevrier d'une
     annee non bissextile qui commence un lundi. */
  const finDuMois = new Date(annee, mois + 1, 0);
  const semaines: Case[][] = [];
  const curseur = new Date(debut);
  while (curseur <= finDuMois) {
    const semaine: Case[] = [];
    for (let i = 0; i < 7; i += 1) {
      semaine.push({ jour: new Date(curseur), duMois: curseur.getMonth() === mois });
      curseur.setDate(curseur.getDate() + 1);
    }
    semaines.push(semaine);
  }
  return semaines;
}

/** Vrai quand ce jour peut etre demande : d'aujourd'hui jusqu'au dernier jour
    propose. Au-dela, les sources n'annoncent presque rien, et un jour
    cliquable qui ne rend jamais rien est une promesse en l'air. */
//ms comment : Whether a day can be asked
export function jourDemandable(jour: Date, maintenant: Date, combien = JOURS_PROPOSES): boolean {
  const j = AU_MATIN(jour).getTime();
  const debut = AU_MATIN(maintenant).getTime();
  return j >= debut && j <= AU_MATIN(plusDeJours(maintenant, combien)).getTime();
}
