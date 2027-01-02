/* LE CALENDRIER. Route #/calendrier, et #/calendrier?city=<slug>.
 *
 * ═══ CE QU'IL REPOND ═══
 *
 * « Qu'est-ce qui se joue dans cette ville, dans les styles qui
 * m'interessent. » Rien d'autre. L'atlas raconte d'ou vient la dub techno ;
 * cette page dit ou en ecouter samedi.
 *
 * ═══ COMMENT LA VILLE EST CHOISIE, ET CE QUE CELA ENGAGE ═══
 *
 * Quatre sources, du plus explicite au plus devine, et l'ordre est ecrit une
 * fois pour toutes dans `resoudreVille`, avec ses tests :
 *
 *   1. le lien, `?city=berlin-de`, pour qu'une vue se partage ;
 *   2. le choix garde sur cette machine ;
 *   3. la ville d'attache du profil, pour qui est connecte ;
 *   4. la ville deduite de la connexion ;
 *   5. rien, et on le dit, avec le selecteur en avant.
 *
 * LA DEDUCTION EST DERNIERE, ET ELLE N'ECRIT NULLE PART. Elle remplit le
 * premier ecran de quelqu'un qui n'a rien demande, et c'est tout : le premier
 * geste la remplace, et regarder une autre ville ne modifie aucun profil. Un
 * contributeur qui voudrait la remonter dans l'ordre, ou la faire ecrire
 * quelque part, changerait la nature de la page : elle passerait de « voici
 * une proposition » a « je sais ou vous etes ». C'est la ligne a ne pas
 * franchir sans le decider.
 *
 * ═══ D'OU VIENNENT LES SOIREES ═══
 *
 * De Resident Advisor, par la passerelle, avec l'identifiant de zone que
 * porte chaque ville. Leur API n'est pas publique : elle peut fermer sans
 * preavis. La page est ecrite pour que cela SE VOIE, avec une phrase qui
 * nomme la source tombee, au lieu d'afficher une liste vide qui ressemblerait
 * a une ville sans soirees.
 *
 * Rien n'est copie, chaque soiree renvoie chez eux, le cache d'une heure vit
 * dans le Worker.
 */

import { Fragment, Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { Apparition } from '../design/mouvement.tsx';
import { HeroAccueil, type AfficheHero } from './HeroAccueil.tsx';
import { ChoixStyles, EST_FAMILLE, LABEL_DE_STYLE } from './ChoixStyles.tsx';
import RESUME_STYLES from '../data/resume-styles.json';
import { VILLES_CLUBS } from '../data/villes-clubs.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { derniereDateSoirees, formaterDateCourte } from '../lib/resume-ville-soirees.ts';
import { resoudreVille, type Ville } from '../lib/ville-active.ts';
import {
  enregistrerVilleDattache,
  heureLocale,
  noterVilleDeSession,
  poserVilleDansLien,
  sigleFuseau,
  toutesLesVilles,
  villeDattache,
  villeDeSession,
  villeDuLien,
} from '../lib/villes.ts';
import { soireesManuelles, supprimerSoiree, type SoireeManuelle } from '../lib/soirees-manuelles.ts';
import { sansDoublons } from '../lib/sans-doublons.ts';
import { ImageDeSoiree } from './AfficheGeneree.tsx';
import { Loupe } from './Loupe.tsx';
import { FaIcon } from './FaIcon.tsx';
import { faMagnifyingGlassPlus, faMap, faRoute } from '@fortawesome/free-solid-svg-icons';
import { jourDeSoiree, quandEnLettres } from '../lib/date-soiree.ts';
import { AjouterSoiree } from './AjouterSoiree.tsx';
import { PartageSoiree } from './PartageSoiree.tsx';
import { MettreEnAvant } from './MettreEnAvant.tsx';
import { BoutonBillets } from './BoutonBillets.tsx';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { confirmerMise, enAvantDabord, misesEnAvant, sessionDeLAdresse } from '../lib/mise-en-avant.ts';
import { useSession } from '../lib/useSession.ts';
import { parametreDuLien, useParametreDuLien } from '../lib/parametre.ts';
import {
  agenda,
  noterStyles,
  ouJeSuis,
  stylesSuivis,
  traduire,
  STYLES_MAX,
  type Soiree,
} from '../lib/agenda.ts';
import {
  cleDuJour,
  fenetreDe,
  fenetrePassees,
  JOURS_PASSES,
  type Vue,
} from '../lib/fenetre-agenda.ts';
import './credits.css';
import './calendrier.css';
import { Encart } from './Encart.tsx';

/* LA CARTE NE PESE QUE SI ON L'OUVRE : MapLibre vit dans son propre
   morceau. Voir CarteDesSoirees.tsx. L'itineraire d'une fiche aussi. */
//ms comment : The map of the events, loaded only when opened
const CarteDesSoirees = lazy(() =>
  import('./CarteDesSoirees.tsx').then((module) => ({ default: module.CarteDesSoirees }))
);
//ms comment : The way to an event, loaded only when opened
const ItineraireSoiree = lazy(() =>
  import('./ItineraireSoiree.tsx').then((module) => ({ default: module.ItineraireSoiree }))
);
/* Les jours que le sous-menu de la barre sait demander : voir sous-menus.ts. */
//ms comment : Days the menu can ask for
const QUANDS = ['aujourdhui', 'weekend', 'suite'] as const;

//ms comment : Where this browser remembers list or map
const CLE_CARTE = 'sonaa.calendrier.carte';
import { langue, t } from '../langue/langue.ts';

/* LES DATES SUIVENT LA LANGUE, ET C'EST LA MOITIE DU TRAVAIL DE TRADUCTION.
   Une interface anglaise qui titre « Dimanche 6 Septembre » au-dessus de ses
   cartes n'est pas traduite, elle est bilingue par accident. Le format
   canadien est garde des deux cotes : jour avant mois, ce qui est aussi ce
   que lit un anglophone d'ici. */
//ms comment : Way of writing dates and numbers
const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';

/* LE NOM D'UN PAYS DANS LA LANGUE DE LA PAGE, sans table a tenir. Trente
   lignes de correspondance code-vers-nom auraient a etre traduites deux fois
   et vieilliraient ; le navigateur les connait deja. */
//ms comment : Names of the countries in the language of the page
const NOM_DE_PAYS = (() => {
  try {
    const noms = new Intl.DisplayNames([LOCALE], { type: 'region' });
    return (code: string): string => noms.of(code) ?? code;
  } catch {
    return (code: string): string => code;
  }
})();

/** Les villes rangees par pays, pays classes par leur nom affiche et villes
    par le leur. Vingt-trois entrees se lisent tres bien dans une liste
    deroulante a condition qu'elles soient rangees. */
//ms comment : Cities grouped by country, in alphabetical order
function villesParPays(villes: readonly Ville[]): [string, Ville[]][] {
  const paquets = new Map<string, Ville[]>();
  for (const v of villes) {
    const deja = paquets.get(v.country_code);
    if (deja) deja.push(v);
    else paquets.set(v.country_code, [v]);
  }
  return [...paquets.entries()]
    .map(([code, liste]): [string, Ville[]] => [
      code,
      [...liste].sort((a, b) => a.name.localeCompare(b.name, LOCALE)),
    ])
    .sort((a, b) => NOM_DE_PAYS(a[0]).localeCompare(NOM_DE_PAYS(b[0]), LOCALE));
}

/* La famille d'un genre, pour pouvoir elargir a elle quand RA ne connait pas
   le style precis. Calculee une fois depuis resume-styles.json (37 Ko). */
//ms comment : Family of each style
const FAMILLE_DE_GENRE = new Map<string, string>();
for (const g of RESUME_STYLES.genres) {
  const f = RESUME_STYLES.familles[g.fi];
  if (f) FAMILLE_DE_GENRE.set(g.id, f.id);
}

/* CE QU'UNE PASTILLE DE SOURCE DIT, ET CE QU'ELLE NE DIT PAS. Elle nomme la
   provenance, elle ne la juge pas : « Shotgun » est un fait verifiable, pas
   une mention de qualite. Resident Advisor n'en a pas parce qu'il est le fond
   de la liste ; nommer le fond revient a le repeter trois cents fois. */
//ms comment : Where an event comes from
type Origine = 'main' | 'shotgun' | 'eventbrite' | 'lepointdevente' | 'ticketmaster' | 'membre' | 'salle';

//ms comment : Source shown for each source of the database
const ORIGINE_DE_SOURCE: Record<string, Origine> = {
  main: 'main',
  facebook: 'main',
  shotgun: 'shotgun',
  eventbrite: 'eventbrite',
  lepointdevente: 'lepointdevente',
  ticketmaster: 'ticketmaster',
  'salles-mtl': 'salle',
  'salles-monde': 'salle',
  /* Ce qu'un membre connecte a depose lui-meme : voir AjouterSoiree. */
  membre: 'membre',
};

//ms comment : Name shown for each source
const NOM_DE_SOURCE: Record<Origine, string> = {
  main: t.ajouteeALaMain,
  shotgun: 'Shotgun',
  eventbrite: 'Eventbrite',
  lepointdevente: 'Lepointdevente',
  ticketmaster: 'Ticketmaster',
  salle: t.sourceSalle,
  membre: t.sourceMembre,
};

/* LES TROIS QUESTIONS QU'ON SE POSE VRAIMENT.

   « Cette semaine, ce mois, trois mois » repondaient a une question que
   personne ne pose. On veut savoir ce qu'il y a CE SOIR, ce qu'il y a EN FIN
   DE SEMAINE, et sinon on cherche une date. Le reste vient apres, en vrac,
   pour qui a le temps de flaner.

   Le choix de date n'est pas un quatrieme bouton : c'est une liste
   deroulante a cote, parce qu'elle porte soixante entrees et qu'une rangee
   de soixante boutons n'est pas une rangee. */
/* LA BANDE DES JOURS REMPLACE LES TROIS ONGLETS. Mika, le 15 septembre
   2026 : « faudrait que tu trouves quelque chose qui fonctionne mieux ».
   Trois boutons (aujourd'hui, la suite, la fin de semaine) et une grille
   cachee derriere « Un jour » obligeaient a deviner ce qu'il y avait avant
   de cliquer. La bande montre les quatorze prochains jours avec le nombre
   de soirees de chacun : on voit ou ca se passe, puis on clique. Les
   quatre-vingt-dix jours sont charges une fois ; changer de jour ne demande
   plus rien a personne. */
//ms comment : Number of days in the strip of days
const JOURS_DANS_LA_BANDE = 61;

/* Ce que rend une lecture de l'agenda, a venir ou passe. `soirees` vaut null
   quand rien n'est affichable. */
//ms comment : Result of one reading
interface Lecture {
  //ms comment : Parties
  readonly soirees: Soiree[] | null;
  //ms comment : Total
  readonly total: number;
  //ms comment : True when the reading failed
  readonly panne: boolean;
}

/* Le jour se lit AUSSI dans le fuseau du lieu : une soiree berlinoise du
   samedi a 1 h du matin est un vendredi soir a Montreal, et la ranger sous
   vendredi tromperait celui qui prepare son week-end a Berlin.

   DEUX FORMES ENTRENT ICI, ET LES CONFONDRE DECALE D'UN JOUR. Un horodatage
   complet, « 2026-09-12T23:00:00Z », qu'il faut lire dans le fuseau du lieu.
   Et une date nue, « 2026-09-12 », qui vient du choix de date et ne designe
   aucun instant : `new Date` la lit comme minuit UTC, soit le 11 a 20 h a
   Montreal. Defaut constate a l'ecran, le compteur annoncait « vendredi 11 »
   au-dessus d'une liste intitulee « samedi 12 ».

   Une date nue est donc construite composante par composante et formatee
   SANS fuseau : elle est deja locale, lui en appliquer un la redecalerait. */
//ms comment : Finds a date without a time
const DATE_NUE = /^(\d{4})-(\d{2})-(\d{2})$/;

//ms comment : Day of an event, in the time zone of its city
function jour(iso: string, fuseau: string): string {
  const nue = DATE_NUE.exec(iso);
  const d = nue
    ? new Date(Number(nue[1]), Number(nue[2]) - 1, Number(nue[3]))
    : new Date(iso);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(nue ? {} : { timeZone: fuseau }),
  };
  try {
    return new Intl.DateTimeFormat(LOCALE, options).format(d);
  } catch {
    return new Intl.DateTimeFormat(LOCALE, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(d);
  }
}

/* La date dans une ligne d'horaire : « sam. 5 sept. ». On coupe le nom du
   jour et le mois parce qu'ils se repetent a chaque ligne et qu'on les lit du
   coin de l'oeil, pas en entier. */
//ms comment : Short date for a line of the list
function jourCourt(iso: string, fuseau: string): string {
  const nue = DATE_NUE.exec(iso);
  const d = nue ? new Date(Number(nue[1]), Number(nue[2]) - 1, Number(nue[3])) : new Date(iso);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(nue ? {} : { timeZone: fuseau }),
  };
  try {
    return new Intl.DateTimeFormat(LOCALE, options).format(d);
  } catch {
    return new Intl.DateTimeFormat(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  }
}


/* ═══ LA FICHE S'OUVRE PAR-DESSUS, ELLE NE POUSSE PLUS LA GRILLE ═══
 *
 * ELLE ETAIT UN ACCORDEON, ET C'ETAIT UNE ERREUR SUR TELEPHONE. Deplier une
 * fiche dans une grille ecarte tout ce qui suit de plusieurs ecrans : on perd
 * l'endroit ou l'on etait, et il faut remonter a l'aveugle pour retrouver la
 * carte suivante. Sur un ecran de telephone, ou la grille est deja en une
 * seule colonne, mille signes de description repoussent la soiree suivante
 * hors de tout.
 *
 * C'est donc une FEUILLE : elle monte du bas sur telephone, s'ouvre en
 * panneau lateral sur ordinateur, et la liste ne bouge pas d'un pixel
 * derriere elle. On la ferme, on est exactement la ou l'on avait clique.
 *
 * TROIS FACONS DE FERMER, PARCE QU'ON N'A PAS TOUS LE MEME GESTE : la croix,
 * le fond, et Echap. Une feuille qui ne se ferme que par une croix de vingt
 * pixels en haut a droite est une feuille qu'on ferme mal au pouce.
 *
 * Elle montre ce que la source annonce, sur place : le plateau entier et non
 * les six premiers, l'adresse et non le seul nom de salle, l'horaire de bout
 * en bout, le prix, et le texte de l'organisateur tel qu'il l'a ecrit.
 *
 * CE QU'ELLE NE FAIT PAS, ET C'EST DELIBERE. Elle n'invente rien quand la
 * source ne donne rien. Resident Advisor ne fournit pas de description a
 * SONAA : pour ses soirees, le panneau dit qu'il n'y a rien de plus a
 * montrer, au lieu de laisser un blanc qu'on lirait comme un defaut.
 *
 * LE TEXTE DE L'ORGANISATEUR EST RENDU EN TEXTE, pas en HTML. Il vient d'un
 * tiers, il contient des emoji, des retours a la ligne et parfois des balises
 * ; le poser dans le DOM tel quel serait une porte d'injection ouverte sur
 * une page publique. `white-space: pre-line` rend les retours a la ligne, et
 * c'est tout ce dont il a besoin.
 */
//ms comment : The full card of an event, over the page
function FicheSoiree({
  soiree,
  fuseau,
  ville,
  villeNom,
  moi,
  vedette,
  onFermer,
  onRetiree,
}: {
  soiree: Soiree;
  fuseau: string;
  /** Pour situer la salle quand la source ne donne pas sa position. */
  ville: Ville | null;
  villeNom: string | null;
  /** Le compte connecte, pour savoir si cette soiree est la sienne. */
  moi: string | null;
  /** Mise en avant en ce moment : la fiche le dit, et ne la propose plus. */
  vedette: boolean;
  onFermer: () => void;
  onRetiree: () => void;
}) {
  /* LA MIENNE : deposee par un membre, et ce membre est moi. C'est la seule
     condition pour l'image Instagram et le retrait ; la base l'applique
     aussi, l'ecran ne fait que ne pas proposer ce qu'elle refuserait. */
  const laMienne = soiree.origine === 'membre' && soiree.auteur !== null && soiree.auteur === moi;
  const debut = soiree.debut ? heureLocale(soiree.debut, fuseau) : null;
  const fin = soiree.fin ? heureLocale(soiree.fin, fuseau) : null;
  const rien =
    !soiree.description && !soiree.adresse && !soiree.prix && soiree.artistes.length === 0;
  /* L'AFFICHE EN GRAND. Mika, le 18 octobre 2026 : « un clic sur le cover
     pour l'ouvrir en grand et voir les details de l'affiche ». Dans la
     fiche, elle est recadree pour tenir dans la feuille ; la loupe la
     montre entiere. Seulement pour une vraie affiche : celle qu'on dessine
     n'a rien de plus a montrer. */
  //ms comment : True when the poster is shown large
  const [loupe, setLoupe] = useState(false);
  //ms comment : Closes the large poster
  const fermerLoupe = useCallback(() => setLoupe(false), []);
  /* L'ITINERAIRE RESTE DANS LE SITE. Mika, le 27 octobre 2026 : « je veux
     pas que les gens sortent du site ». Voir ItineraireSoiree.tsx. */
  //ms comment : True when the way to the venue is shown
  const [itineraire, setItineraire] = useState(false);
  const situable = (soiree.lat != null && soiree.lon != null) || Boolean(soiree.lieu || soiree.adresse);
  /* LA MISE EN AVANT NE SE PROPOSE QUE POUR UNE SOIREE A VENIR, dans une
     ville connue, et qui ne l'est pas deja. Voir MettreEnAvant.tsx. */
  const aVenir = jourDeSoiree(soiree, fuseau) >= cleDuJour(new Date());

  /* ECHAP FERME, ET LE FOND DE PAGE NE DEFILE PLUS DERRIERE. Sans le second,
     on scrolle la liste en croyant scroller la fiche, et on ressort ailleurs. */
  //ms comment : Escape closes, and the page behind no longer scrolls
  useEffect(() => {
    //ms comment : Reacts to a key of the keyboard
    const surTouche = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onFermer();
    };
    window.addEventListener('keydown', surTouche);
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', surTouche);
      document.body.style.overflow = avant;
    };
  }, [onFermer]);

  return (
    <div className="cal-voile" onClick={onFermer}>
    <div
      className="cal-feuille"
      role="dialog"
      aria-modal="true"
      aria-label={soiree.titre}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="cal-feuille-tete">
        <span className="cal-feuille-poignee" aria-hidden="true" />
        <h3 className="cal-feuille-titre">
          {vedette && <span className="cal-vedette">{t.miseBadge}</span>}
          {soiree.titre}
        </h3>
        <button type="button" className="cal-feuille-fermer" onClick={onFermer} aria-label={t.fermerLaFiche}>
          ×
        </button>
      </div>
      <div className="cal-fiche">
      {/* L'AFFICHE OUVRE LA FICHE. Sur la carte elle fait 22 rem de large et
          on la lit a peine ; ici elle a la largeur de la feuille. Pas de texte
          de remplacement : le titre est deja juste au-dessus. */}
      {/* LA FICHE A TOUJOURS UNE IMAGE : l'affiche, ou celle qu'on dessine
          a partir de la soiree. Voir AfficheGeneree.tsx. */}
      {soiree.affiche ? (
        <button type="button" className="cal-fiche-agrandir" onClick={() => setLoupe(true)} aria-label={t.voirLAfficheEnGrand}>
          <ImageDeSoiree soiree={soiree} fuseau={fuseau} variante="fiche" className="cal-fiche-affiche" />
          <span className="cal-fiche-loupe" aria-hidden="true">
            <FaIcon icon={faMagnifyingGlassPlus} />
          </span>
        </button>
      ) : (
        <ImageDeSoiree soiree={soiree} fuseau={fuseau} variante="fiche" className="cal-fiche-affiche" />
      )}
      {loupe && soiree.affiche && <Loupe url={soiree.affiche} legende={soiree.titre} onFermer={fermerLoupe} />}
      <dl className="cal-fiche-faits">
        {soiree.artistes.length > 0 && (
          <div>
            <dt>{t.plateau}</dt>
            <dd>{soiree.artistes.join(' · ')}</dd>
          </div>
        )}
        {(soiree.lieu || soiree.adresse) && (
          <div>
            <dt>{t.ouLibelle}</dt>
            <dd>
              {soiree.lieu}
              {soiree.adresse && soiree.adresse !== soiree.lieu && (
                <span className="cal-fiche-adresse">{soiree.adresse}</span>
              )}
              {situable && (
                <button type="button" className="cal-fiche-itineraire" aria-expanded={itineraire} onClick={() => setItineraire((x) => !x)}>
                  <FaIcon icon={faRoute} />
                  {itineraire ? t.itineraireFermer : t.carteItineraire}
                </button>
              )}
            </dd>
          </div>
        )}
        {/* LE JOUR EN TOUTES LETTRES, PAS SEULEMENT L'HEURE : « samedi 3 octobre
            2026 - 15 h 00 ». Voir date-soiree.ts. La ligne existe meme sans
            heure annoncee, parce que le jour, lui, est toujours connu. */}
        <div>
          <dt>{t.quandLibelle}</dt>
          <dd>
            {quandEnLettres(soiree, debut, fuseau, LOCALE)}
            {fin ? ` ${t.jusqua} ${fin}` : ''}
          </dd>
        </div>
        {soiree.prix && (
          <div>
            <dt>{t.combien}</dt>
            <dd>{soiree.prix}</dd>
          </div>
        )}
        {soiree.organisateur && (
          <div>
            <dt>{t.organisePar}</dt>
            <dd>{soiree.organisateur}</dd>
          </div>
        )}
      </dl>

      {itineraire && (
        <Suspense fallback={<p className="cal-attente">{t.carteChargement}</p>}>
          <ItineraireSoiree soiree={soiree} ville={ville} />
        </Suspense>
      )}

      {soiree.description && (
        <div className="cal-fiche-texte">
          <h4>{t.lAnnonce}</h4>
          <p>{soiree.description}</p>
        </div>
      )}

      {rien && <p className="cal-fiche-vide">{t.pasDeDetailIci}</p>}

      {soiree.lien && (
        <a className="cal-fiche-lien" href={soiree.lien} target="_blank" rel="noreferrer">
          {t.ouvrirChezLaSource}
        </a>
      )}

      {ville && <BoutonBillets soiree={soiree} ville={ville.slug} aVenir={aVenir} />}

      {ville && aVenir && !vedette && <MettreEnAvant soiree={soiree} ville={ville} />}

      {laMienne && (
        <PartageSoiree
          soiree={soiree}
          ville={villeNom}
          fuseau={fuseau}
          onRetirer={async () => {
            await supprimerSoiree(soiree.id.replace(/^main:/, ''));
            onRetiree();
          }}
        />
      )}
      </div>
    </div>
    </div>
  );
}


/** Les trois soirees les plus pertinentes : les mises en avant d'abord,
    puis les plus suivies chez Resident Advisor, puis la plus proche. */
//ms comment : The three events to show first
function troisEnTete(liste: readonly Soiree[], vedettes: ReadonlySet<string>): Soiree[] {
  return [...liste]
    .sort(
      (a, b) =>
        Number(vedettes.has(b.id)) - Number(vedettes.has(a.id)) ||
        b.interesses - a.interesses ||
        a.date.localeCompare(b.date)
    )
    .slice(0, 3);
}

//ms comment : How many events of the first day come before the Sonaa Studio strip
const AVANT_LA_BANDE = 8;
//ms comment : Time in ms after which the strip shows at the foot of the page, when the events are still not there
const ATTENTE_DE_LA_BANDE = 6000;

//ms comment : The calendar page
export function CalendrierPage() {
  //ms comment : Cities read from the database
  const [villes, setVilles] = useState<Ville[]>([]);
  //ms comment : True once the cities are read
  const [villesChargees, setVillesChargees] = useState(false);
  //ms comment : City chosen in this visit
  const [slugSession, setSlugSession] = useState<string | null>(null);
  //ms comment : City kept in the account
  const [idProfil, setIdProfil] = useState<string | null>(null);
  //ms comment : Area guessed from the connection
  const [zoneDeduite, setZoneDeduite] = useState<number | null>(null);
  /* LE NOM DEDUIT N'EST PLUS AFFICHE : la liste deroulante montre la ville
     retenue, quelle que soit la facon dont on y est arrive. On garde le
     reglage parce que la deduction sert toujours a CHOISIR la ville par
     defaut ; c'est son affichage qui etait redondant. */
  //ms comment : Name of the guessed city, no longer shown
  const [, setNomDeduit] = useState<string | null>(null);
  //ms comment : True when the city is known
  const [prete, setPrete] = useState(false);

  //ms comment : Event family requested by the URL anchor, read once
  const [familleLien] = useState<string | null>(() => {
    const h = window.location.hash;
    const i = h.indexOf('?');
    if (i < 0) return null;
    const f = new URLSearchParams(h.slice(i + 1)).get('famille');
    return f && EST_FAMILLE.has(f) ? f : null;
  });
  //ms comment : Styles followed by the visitor
  const [styles, setStyles] = useState<string[]>(() => stylesSuivis());
  //ms comment : Style used as a filter
  const [styleActif, setStyleActif] = useState<string | null>(() => familleLien);
  //ms comment : Period shown
  const [vue, setVue] = useState<Vue>(() => parametreDuLien('quand', QUANDS) ?? 'aujourdhui');
  //ms comment : Text typed in the search
  const [recherche, setRecherche] = useState('');
  /* Le terme qui declenche VRAIMENT une requete, en retard sur la frappe :
     sans cela, taper « stereo » lancerait six recherches sur trois mois. */
  //ms comment : The same text a little later, so that each letter asks nothing
  const [rechercheRetardee, setRechercheRetardee] = useState('');
  //ms comment : Day chosen in the calendar
  const [dateChoisie, setDateChoisie] = useState<string | null>(null);

  //ms comment : Events, null while they load
  const [soirees, setSoirees] = useState<Soiree[] | null>(null);
  /* Le bouton « Passees » : voir l'effet qui les lit, sous `charger`. */
  //ms comment : True when the past events are shown
  const [voirPassees, setVoirPassees] = useState(false);
  /* Le sous-menu de la barre choisit le jour : #/calendrier?quand=weekend. */
  useParametreDuLien('quand', QUANDS, (q) => {
    setVoirPassees(false);
    setVue(q ?? 'aujourdhui');
    setDateChoisie(null);
  });
  //ms comment : Past events, null while they load
  const [passees, setPassees] = useState<Soiree[] | null>(null);
  //ms comment : True while the past events load
  const [chargementPassees, setChargementPassees] = useState(false);
  /* UNE SEULE A LA FOIS, ET C'EST UN CHOIX. Plusieurs panneaux ouverts dans
     une grille de quatre colonnes poussent les cartes suivantes de plusieurs
     ecrans, et on perd l'endroit ou l'on etait. Ouvrir la suivante ferme la
     precedente : la page ne s'allonge jamais de plus d'un panneau. */
  //ms comment : Event opened, one at a time
  const [depliee, setDepliee] = useState<string | null>(null);
  //ms comment : Number of events found
  const [total, setTotal] = useState(0);
  //ms comment : True while the events load
  const [chargement, setChargement] = useState(false);
  //ms comment : True when the reading failed
  const [panne, setPanne] = useState(false);
  //ms comment : True when the choice of styles is open
  const [ouvrirStyles, setOuvrirStyles] = useState(false);
  /* LE CHAMP DE RECHERCHE SE CACHE DERRIERE UNE LOUPE. Toujours visible, il
  /* AJOUTER UNE SOIREE : la feuille s'ouvre par-dessus le calendrier, comme
     la fiche d'une soiree. Demande de Mika du 7 septembre 2026. */
  //ms comment : True when the form to add an event is open
  const [ouvrirAjout, setOuvrirAjout] = useState(false);
  //ms comment : True when the search field is open
  const [ouvrirRecherche, setOuvrirRecherche] = useState(false);
  /* LISTE OU CARTE, garde sur cette machine : qui prefere la carte la
     retrouve a la visite suivante. */
  //ms comment : List or map, remembered in this browser
  const [enCarte, setEnCarte] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CLE_CARTE) === '1';
    } catch {
      return false;
    }
  });
  //ms comment : Passes from the list to the map
  const basculerCarte = () => {
    setEnCarte((v) => {
      try {
        localStorage.setItem(CLE_CARTE, v ? '0' : '1');
      } catch {
        /* sans stockage, le choix vaut pour la visite */
      }
      return !v;
    });
  };
  const { session } = useSession();
  const moi = session?.user.id ?? null;
  /* LES SOIREES MISES EN AVANT de la ville regardee, et le retour d'un
     paiement Stripe. Voir lib/mise-en-avant.ts. */
  //ms comment : Events put forward in this city
  const [vedettes, setVedettes] = useState<ReadonlySet<string>>(() => new Set());
  //ms comment : State of a payment that has just been made
  const [avisMise, setAvisMise] = useState<'payee' | 'attente' | null>(null);
  //ms comment : Number changed to read the events put forward again
  const [tourMise, setTourMise] = useState(0);

  //ms comment : Waits for the visitor to stop typing
  useEffect(() => {
    const t = setTimeout(() => setRechercheRetardee(recherche.trim()), 350);
    return () => clearTimeout(t);
  }, [recherche]);

  /* Le slug du lien est lu UNE FOIS, au montage : il decrit l'intention de
     celui qui a ouvert le lien, pas l'etat courant de la page, que chaque
     changement de ville va reecrire dans l'adresse. Le relire ensuite ferait
     gagner le lien contre le geste, c'est-a-dire l'inverse de la regle. */
  //ms comment : City asked by the address, read once
  const [slugLien] = useState<string | null>(() => villeDuLien());

  //ms comment : Reads the cities, the account and the guess
  useEffect(() => {
    setSlugSession(villeDeSession());
    void toutesLesVilles()
      .then(setVilles)
      .finally(() => setVillesChargees(true));
    void villeDattache().then(setIdProfil);
    void ouJeSuis().then((ou) => {
      setNomDeduit(ou.ville);
      setZoneDeduite(ou.zone?.id ?? null);
      setPrete(true);
    });
  }, []);

  /* LA DEDUCTION REND UNE ZONE RESIDENT ADVISOR, PAS UNE DE NOS VILLES. On
     les rapproche ici, quand les deux sont arrivees, dans l'ordre ou elles
     arrivent. Une ville que RA couvre mais que SONAA ne connait pas encore ne
     donne rien : mieux vaut demander que d'afficher une ville inventee. */
  //ms comment : City that matches the guessed area
  const deduite = useMemo(
    () => (zoneDeduite == null ? null : (villes.find((v) => v.ra_area_id === zoneDeduite) ?? null)),
    [villes, zoneDeduite]
  );

  //ms comment : City kept among all these answers
  const { ville } = useMemo(
    () =>
      resoudreVille({
        slugDuLien: slugLien,
        slugDeSession: slugSession,
        villeDuProfil: idProfil,
        villeDeduite: deduite,
        connues: villes,
      }),
    [slugLien, slugSession, idProfil, deduite, villes]
  );
  const fuseau = ville?.timezone ?? 'America/Toronto';
  /* LE JOUR D'UNE SOIREE SE LIT DANS LE FUSEAU DE LA VILLE. Couper la date a
     dix caracteres donnait le jour UTC aux soirees horodatees : une soiree
     du samedi 21 a 22 h a Montreal tombait sous le dimanche 22, et « Hier »
     affichait zero. Constate le 28 novembre 2026 sur les soirees passees.
     Voir jourDeSoiree. */
  //ms comment : Day of an event in the time zone of the city
  const jourDe = useCallback((s: Soiree) => jourDeSoiree(s, fuseau), [fuseau]);

  const styleInterroge = styleActif ?? styles[0] ?? null;
  //ms comment : Style of our site turned into the words of Resident Advisor
  const traduction = useMemo(() => {
    if (!styleInterroge) return null;
    /* UNE FAMILLE EST SA PROPRE FAMILLE. Le calendrier ne propose plus que
       les quatorze, mais un choix garde d'avant peut encore etre un genre :
       les deux formes passent ici, et `FAMILLE_DE_GENRE` ne connait que la
       seconde. */
    return traduire(styleInterroge, FAMILLE_DE_GENRE.get(styleInterroge) ?? styleInterroge);
  }, [styleInterroge]);

  const zoneRa = ville?.ra_area_id ?? null;

  /* ═══ CHERCHER SORT DE LA FENETRE COURANTE ═══
   *
   * Chercher « Stereo » en regardant « Aujourd'hui » ne devait pas rendre les
   * soirees de ce soir au Stereo : on cherche une salle pour savoir QUAND on
   * pourra y aller. Des qu'un terme est saisi, la fenetre devient donc les
   * trois prochains mois, et la passerelle tourne ses pages pour les rendre
   * toutes, pas les quarante premieres.
   *
   * Les boutons de vue restent affiches et redeviennent actifs des qu'on
   * efface le terme : la recherche ne les remplace pas, elle les suspend. */
  const enRecherche = rechercheRetardee !== '';

  /* LIRE UNE FENETRE, LES DEUX SOURCES FUSIONNEES. Le calendrier a venir et
     le bouton « Passees » demandent la meme chose sur deux tranches : une
     seule facon de lire, pour qu'une soiree passee se presente exactement
     comme une soiree a venir. Rend null quand RA ne repond pas et que rien
     n'a ete saisi. */
  //ms comment : Reads a period from both sources
  const lire = useCallback((du: Date, au: Date): Promise<Lecture> => {
    if (zoneRa == null) return Promise.resolve({ soirees: null, total: 0, panne: false });
    const deRa = agenda({
      zone: zoneRa,
      du,
      au,
      ...(traduction?.valeur ? { genre: traduction.valeur } : {}),
      /* LES JOURS SUIVANTS SE LISENT EN ENTIER, comme une recherche. A une
         page, la liste s'arretait a quarante soirees de RA, et disait « les
         89 premieres » sur 262 : le jeudi n'y etait pas quand on regardait
         le mardi. Huit pages font 320 soirees, plus que trois mois de
         Montreal ; la passerelle les garde une heure. */
      pages: 8,
    });

    /* ═══ DEUX SOURCES, UNE SEULE LISTE ═══
     *
     * Resident Advisor et les soirees ajoutees a la main sont demandees en
     * parallele, et fusionnees par date. Elles ne partagent aucun sort : si
     * RA tombe, la page le dit et montre quand meme ce qu'on a saisi ; si
     * notre base tombe, RA continue. Faire dependre l'une de l'autre
     * reviendrait a ce qu'une panne chez nous efface une source qui, elle,
     * repond.
     *
     * L'ordre du tri est la date, pas la source : personne ne cherche « les
     * soirees de Resident Advisor », on cherche ce qui se joue mardi. */
    const laMain = ville
      ? soireesManuelles(ville.id, du, au)
      : Promise.resolve([] as SoireeManuelle[]);

    return Promise.all([deRa, laMain]).then(([r, mains]) => {
      const ajoutees: Soiree[] = mains.map((m) => ({
        id: `main:${m.id}`,
        titre: m.titre,
        date: m.debut,
        debut: m.debut,
        lieu: m.lieu,
        artistes: m.artistes,
        genres: m.genres,
        affiche: m.affiche,
        lien: m.lien ?? '',
        interesses: 0,
        /* LA PASTILLE DISAIT « AJOUTEE A LA MAIN » POUR DES LIGNES QUE
           PERSONNE N'AVAIT SAISIES. Constate a l'ecran des la premiere
           moisson Shotgun : cent trente et une soirees montpellieraines
           annoncees comme des saisies manuelles. La table sert deux sources
           depuis qu'un adaptateur y verse, et le champ `source` le dit
           depuis le debut ; il suffisait de le lire. */
        /* LA SOURCE SE LIT, ELLE NE SE DEVINE PAS. Le ternaire « shotgun, sinon
           a la main » a tenu tant qu'il n'y avait que deux sources ; la
           troisieme aurait porte la pastille de la premiere venue. On passe
           par une table fermee : une source inconnue retombe sur « a la
           main », ce qui est faux mais visible, plutot que sur une source
           qui ne l'a pas produite. */
        origine: ORIGINE_DE_SOURCE[m.source] ?? 'main',
        description: m.description,
        fin: m.fin,
        adresse: m.adresse,
        prix: m.prix,
        organisateur: m.organisateur,
        auteur: m.ajoutee_par,
      }));

      if (!r) {
        /* Meme sans RA, ce qu'on a saisi reste affichable. */
        const seules = sansDoublons(ajoutees, ville?.timezone ?? 'America/Toronto');
        return { soirees: seules.length > 0 ? seules : null, total: seules.length, panne: true };
      }
      /* UNE SOIREE, UNE CARTE : voir sans-doublons.ts. Le total retire ce
         qui a ete ecarte, sinon « les 201 premieres sur 217 » ferait
         croire qu'il en manque. */
      const brut = [...r.soirees, ...ajoutees];
      const tout = sansDoublons(brut, ville?.timezone ?? 'America/Toronto').sort((a, b) => a.date.localeCompare(b.date));
      return {
        soirees: tout,
        total: Math.max(tout.length, r.total + ajoutees.length - (brut.length - tout.length)),
        panne: false,
      };
    });
  }, [zoneRa, traduction, ville]);

  //ms comment : Reads the data
  const charger = useCallback(() => {
    if (zoneRa == null) return;
    setChargement(true);
    setPanne(false);
    /* TOUJOURS LES QUATRE-VINGT-DIX JOURS. La tranche regardee (ce soir, un
       jour, la fin de semaine) se decoupe ensuite dans ce qui est charge :
       c'est ce qui permet a la bande d'afficher les nombres par jour et aux
       clics d'etre instantanes. La passerelle garde les pages une heure. */
    const { du, au } = fenetreDe('suite', null, new Date());
    void lire(du, au).then((r) => {
      setPanne(r.panne);
      setSoirees(r.soirees);
      setTotal(r.total);
      setChargement(false);
    });
  }, [zoneRa, lire]);

  /* LES SOIREES PASSEES SE LISENT A PART, ET SEULEMENT SUR DEMANDE. Elles ne
     remplacent pas la liste a venir : la banniere, les nombres du choix de
     date et les mises en avant continuent de parler de ce qui vient. Ranger
     de la plus recente a la plus ancienne, parce qu'on cherche d'abord la
     soiree de samedi dernier. */
  /* UN JOUR PASSE CHOISI DANS « QUAND » se lit aussi dans les soirees
     passees. Mika, le 28 novembre 2026 : « la dedans aussi ca doit mettre
     les passees mais focus ce soir et apres ». Le menu s'ouvre toujours sur
     ce soir ; les jours passes viennent en dessous, dans leur propre groupe. */
  const aujourdhuiCle = cleDuJour(new Date());
  const jourPasseChoisi = vue === 'date' && dateChoisie != null && dateChoisie < aujourdhuiCle;
  const avecPassees = voirPassees || jourPasseChoisi;
  /* Le menu demande les passees des qu'on le touche, pour que ses nombres
     soient la a l'ouverture ; pas avant, pour ne rien couter a qui ne regarde
     que ce soir. */
  //ms comment : True once the menu of the past days was touched
  const [menuTouche, setMenuTouche] = useState(false);
  const besoinPassees = avecPassees || menuTouche;

  //ms comment : Reads the past events when they are needed
  useEffect(() => {
    if (!besoinPassees || zoneRa == null) return;
    let annule = false;
    setChargementPassees(true);
    setPanne(false);
    const { du, au } = fenetrePassees(new Date());
    void lire(du, au).then((r) => {
      if (annule) return;
      setPanne(r.panne);
      setPassees(r.soirees ? [...r.soirees].sort((a, b) => b.date.localeCompare(a.date)) : null);
      setChargementPassees(false);
    });
    return () => {
      annule = true;
    };
  }, [besoinPassees, zoneRa, lire]);

  /* COMBIEN PAR JOUR PASSE, pour les nombres du menu. */
  //ms comment : Number of events for each past day
  const nombreParJourPasse = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of passees ?? []) {
      const cle = jourDe(s);
      m.set(cle, (m.get(cle) ?? 0) + 1);
    }
    return m;
  }, [passees, jourDe]);
  //ms comment : Past days shown in the menu
  const joursPasses = useMemo(() => {
    const debut = new Date();
    debut.setHours(0, 0, 0, 0);
    return Array.from({ length: JOURS_PASSES }, (_, i) => {
      const d = new Date(debut);
      d.setDate(d.getDate() - i - 1);
      return d;
    });
  }, []);

  //ms comment : Loads the data when the page opens
  useEffect(charger, [charger]);

  const slugVille = ville?.slug ?? null;
  //ms comment : City name available synchronously on first render for city event pages
  const nomVilleAffiche =
    ville?.name ??
    (slugVille || slugLien
      ? (VILLES_CLUBS.find((v) => v.slug === (slugVille ?? slugLien))?.nom[langue] ?? null)
      : null);
  //ms comment : Dynamic heading for city and style-family event URLs
  const titreCalendrier = useMemo(() => {
    if (!nomVilleAffiche) return undefined;
    if (familleLien && styleActif === familleLien) {
      return t.soireesFamilleH1(LABEL_DE_STYLE[familleLien] ?? familleLien, nomVilleAffiche);
    }
    if (slugLien) return t.soireesVilleH1(nomVilleAffiche);
    return undefined;
  }, [nomVilleAffiche, familleLien, styleActif, slugLien]);

  //ms comment : Updates document.title to match the open city or style-family events page
  useEffect(() => {
    if (!nomVilleAffiche) return;
    if (familleLien && styleActif === familleLien) {
      poserTitrePage(t.soireesFamilleTitreSeo(LABEL_DE_STYLE[familleLien] ?? familleLien, nomVilleAffiche));
      return;
    }
    if (slugLien) {
      poserTitrePage(t.soireesVilleTitreSeo(nomVilleAffiche));
    }
  }, [nomVilleAffiche, familleLien, styleActif, slugLien]);

  //ms comment : One-sentence factual summary of the loaded city events for readers and AI assistants
  const resumeVille = useMemo(() => {
    if (!nomVilleAffiche || !soirees || soirees.length === 0) return undefined;
    const derniere = derniereDateSoirees(soirees.map((s) => s.date));
    if (!derniere) return undefined;
    const jusquAu = formaterDateCourte(derniere, fuseau, LOCALE);
    const releveLe = formaterDateCourte(cleDuJour(new Date()), fuseau, LOCALE);
    if (familleLien && styleActif === familleLien) {
      return t.resumeFamilleSoirees(
        LABEL_DE_STYLE[familleLien] ?? familleLien,
        nomVilleAffiche,
        soirees.length,
        jusquAu,
        releveLe
      );
    }
    return t.resumeVilleSoirees(nomVilleAffiche, soirees.length, jusquAu, releveLe);
  }, [nomVilleAffiche, soirees, fuseau, familleLien, styleActif]);

  //ms comment : Reads the events put forward
  useEffect(() => {
    if (!slugVille) return;
    let vivant = true;
    void misesEnAvant(slugVille).then((v) => {
      if (vivant) setVedettes(v);
    });
    return () => {
      vivant = false;
    };
  }, [slugVille, tourMise]);

  /* LE RETOUR DE STRIPE porte ?mise=<session> dans l'adresse. La passerelle
     verifie chez Stripe ; l'adresse est nettoyee pour qu'un rechargement ou
     un partage ne la repose pas. */
  //ms comment : Reads the answer of the payment in the address
  useEffect(() => {
    const session = sessionDeLAdresse(window.location.search);
    if (!session) return;
    const p = new URLSearchParams(window.location.search);
    p.delete('mise');
    const reste = p.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${reste ? `?${reste}` : ''}${window.location.hash}`);
    void confirmerMise(session).then((ok) => {
      setAvisMise(ok ? 'payee' : 'attente');
      if (ok) setTourMise((n) => n + 1);
    });
  }, []);

  /* CHOISIR UNE VILLE DANS LA LISTE L'ENREGISTRE AUSSI AU COMPTE.
     Mika, le 2 novembre 2026 : « dans la liste admin faudrait aussi que je
     puisse voir d'ou les gens viennent [...] quand ils selectionnent dans la
     liste ». Seul le choix explicite dans la liste (ici ou garde de la
     session quand le profil n'en a pas encore) ecrit dans `profiles` : la
     ville deduite de la connexion (`deduite`) n'ecrit jamais rien en base. */
  //ms comment : Keeps the chosen city in the account
  useEffect(() => {
    if (!moi || idProfil !== null || !slugSession || villes.length === 0) return;
    const choisie = villes.find((v) => v.slug === slugSession);
    if (!choisie) return;
    setIdProfil(choisie.id);
    void enregistrerVilleDattache(choisie.id).catch(() => undefined);
  }, [moi, idProfil, slugSession, villes]);

  //ms comment : Changes the city
  const choisirVille = (v: Ville) => {
    setSlugSession(v.slug);
    noterVilleDeSession(v.slug);
    poserVilleDansLien(v.slug);
    if (moi) {
      setIdProfil(v.id);
      void enregistrerVilleDattache(v.id).catch(() => undefined);
    }
  };

  //ms comment : Changes the styles followed
  const changerStyles = (ids: string[]) => {
    setStyles(ids);
    noterStyles(ids);
    if (styleActif && !ids.includes(styleActif)) setStyleActif(null);
  };

  /* LA RECHERCHE PORTE SUR CE QUI EST AFFICHE, ET SUR RIEN D'AUTRE.

     Elle filtre les soirees deja chargees : le titre, la salle, les artistes
     et les genres annonces. Elle n'interroge pas Resident Advisor, parce
     qu'il n'y a rien de plus a lui demander sur une journee donnee, il rend
     tout ce qu'il annonce.

     CE QU'ELLE NE PEUT PAS FAIRE, ET IL FAUT QUE CELA SE VOIE. Chercher
     « Bain Mathieu » un soir ou il s'y joue de la techno ne rendra rien, non
     pas parce que la recherche est mauvaise, mais parce que Resident Advisor
     ne couvre pas cette soiree. Le message de resultat vide dit donc d'ou
     vient la liste : une recherche muette qui laisse croire que l'evenement
     n'existe pas serait pire que pas de recherche du tout. */
  //ms comment : Text without accents nor capital letters
  const sansAccent = (x: string): string =>
    x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* LES CLES DE JOUR DE LA TRANCHE REGARDEE, ou null pour « tout ». Une
     recherche ignore la tranche : on cherche une salle pour savoir QUAND. */
  //ms comment : Days of the chosen period, null for all
  const clesDeLaTranche = useMemo((): ReadonlySet<string> | null => {
    if (voirPassees || enRecherche || vue === 'suite' || vue === 'recherche') return null;
    if (vue === 'date') return dateChoisie ? new Set([dateChoisie]) : null;
    const { du, au } = fenetreDe(vue, null, new Date());
    const cles = new Set<string>();
    for (const d = new Date(du); d <= au; d.setDate(d.getDate() + 1)) cles.add(cleDuJour(d));
    return cles;
  }, [vue, dateChoisie, enRecherche, voirPassees]);

  //ms comment : Events that pass the filters
  const filtrees = useMemo(() => {
    const liste = avecPassees ? passees : soirees;
    if (!liste) return liste;
    const q = sansAccent(rechercheRetardee);
    return liste.filter(
      (s) =>
        (!clesDeLaTranche || clesDeLaTranche.has(jourDe(s))) &&
        (!q || sansAccent([s.titre, s.lieu ?? '', s.artistes.join(' '), s.genres.join(' ')].join(' ')).includes(q))
    );
  }, [soirees, passees, avecPassees, rechercheRetardee, clesDeLaTranche, jourDe]);

  /* COMBIEN PAR JOUR, sur tout ce qui est charge : ce sont les nombres de
     la bande, et ils ne bougent pas quand on change de jour. */
  //ms comment : Number of events for each day
  const nombreParJour = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of soirees ?? []) {
      const cle = jourDe(s);
      m.set(cle, (m.get(cle) ?? 0) + 1);
    }
    return m;
  }, [soirees, jourDe]);
  //ms comment : Number of events for several days
  const nombreDe = (cles: Iterable<string>): number => [...cles].reduce((n, c) => n + (nombreParJour.get(c) ?? 0), 0);
  //ms comment : Days of the next weekend
  const clesWeekend = useMemo(() => {
    const { du, au } = fenetreDe('weekend', null, new Date());
    const cles: string[] = [];
    for (const d = new Date(du); d <= au; d.setDate(d.getDate() + 1)) cles.push(cleDuJour(d));
    return cles;
  }, []);
  //ms comment : Days shown in the strip
  const joursDeLaBande = useMemo(() => {
    const debut = new Date();
    debut.setHours(0, 0, 0, 0);
    return Array.from({ length: JOURS_DANS_LA_BANDE }, (_, i) => {
      const d = new Date(debut);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, []);

  //ms comment : Events grouped by day
  const parJour = useMemo(() => {
    const m = new Map<string, Soiree[]>();
    for (const s of filtrees ?? []) {
      const cle = jourDe(s);
      const deja = m.get(cle);
      if (deja) deja.push(s);
      else m.set(cle, [s]);
    }
    return [...m.entries()];
  }, [filtrees, jourDe]);

  /* LES AFFICHES DE LA BANNIERE : les cinq prochaines soirees qui en ont
     une, dans l'ordre des dates. Aucune requete de plus, c'est la liste deja
     chargee. Voir HeroAccueil.tsx. */
  //ms comment : Posters of the banner
  const affichesHero = useMemo<readonly AfficheHero[]>(() => {
    /* UNE MEME IMAGE NE REVIENT PAS. Mesure le 28 septembre 2026 sur un
       iPhone : quatre soirees d'une meme salle portaient la meme photo, et
       la banniere montrait quatre fois le meme batiment.

       ET UNE MEME SALLE NON PLUS. Le meme jour, sur la rangee de bureau,
       deux soirees differentes du meme lieu portaient le meme programme
       du mois, sous deux adresses d'image differentes : comparer les
       adresses ne le voyait pas. Une affiche par salle, la premiere en
       date.

       LES SOIREES MISES EN AVANT PASSENT DEVANT : c'est une partie de ce
       que l'organisateur a paye.

       LES SOIREES SANS AFFICHE COMPLETENT LA RANGEE (ADR-125). A Montreal,
       la plupart des soirees relevees n'ont pas d'image : la banniere
       restait vide sur sa moitie droite. Elle se complete maintenant avec
       les prochaines soirees, dans leur affiche dessinee (date, salle,
       style), qui dit autant de vrai qu'une photo. */
    const ordre = enAvantDabord(soirees ?? [], vedettes);
    //ms comment : Name of the venue, to compare
    const salle = (s: Soiree) => s.lieu?.trim().toLowerCase() ?? '';
    const choisies: Soiree[] = [];
    //ms comment : Adds a poster to the banner, five at most
    const ajouter = (s: Soiree) => {
      if (choisies.length >= 5 || choisies.includes(s)) return;
      if (s.affiche && choisies.some((x) => x.affiche === s.affiche)) return;
      if (salle(s) && choisies.some((x) => salle(x) === salle(s))) return;
      choisies.push(s);
    };
    ordre.filter((s) => Boolean(s.affiche)).forEach(ajouter);
    ordre.forEach(ajouter);
    return choisies.map((s) => ({ id: s.id, titre: s.titre, soiree: s }));
  }, [soirees, vedettes]);

  /* LA BANDE « A L'AFFICHE » : les soirees mises en avant et a venir, en
     tete de la liste quelle que soit la tranche regardee. */
  //ms comment : Events put forward and still to come
  const aLAffiche = useMemo(() => {
    const aujourdhui = cleDuJour(new Date());
    return (soirees ?? []).filter((s) => vedettes.has(s.id) && jourDe(s) >= aujourdhui);
  }, [soirees, vedettes, jourDe]);

  /* LA BANNIERE S'AFFICHE MEME SANS VILLE. Elle ne disparait que pendant une
     recherche : on cherche une salle, on ne decouvre plus le site. Elle
     attend en revanche que la liste des villes soit la, pour ne pas sauter
     entre deux rendus. */
  /* EN MODE CARTE : les trois plus pertinentes en tete, les autres apres la
     carte, dans l'ordre des dates. Voir troisEnTete. */
  const enTete = enCarte ? troisEnTete(filtrees ?? [], vedettes) : [];
  const lesAutres = enCarte ? (filtrees ?? []).filter((s) => !enTete.includes(s)) : [];

  /* L'HORAIRE : une soiree par ligne, la date dedans. Il sert a la recherche
     et sous la carte. */
  //ms comment : List of events, one line each
  const horaire = (liste: readonly Soiree[]) => (
    <ul className="cal-horaire">
      {liste.map((s) => {
        const h = s.debut ? heureLocale(s.debut, fuseau) : null;
        const sigle = ailleurs && s.debut ? sigleFuseau(s.debut, fuseau) : null;
        return (
          <li key={s.id} className="cal-ligne">
            <span className="cal-ligne-quand">
              <span className="cal-ligne-jour">{jourCourt(s.date, fuseau)}</span>
              {h && (
                <span className="cal-ligne-heure">
                  {h}
                  {sigle ? ` ${sigle}` : ''}
                </span>
              )}
            </span>
            <ImageDeSoiree soiree={s} fuseau={fuseau} variante="ligne" className="cal-ligne-affiche" />
            <span className="cal-ligne-texte">
              <a className="cal-titre" href={s.lien} target="_blank" rel="noreferrer">
                {s.titre}
              </a>
              {s.artistes.length > 0 && (
                <span className="cal-artistes">
                  {s.artistes.slice(0, 5).join(', ')}
                </span>
              )}
              <span className="cal-lieu">
                {/* Le marqueur vit dans LES DEUX gabarits.
                    Il n'etait que dans les cartes, et la
                    recherche, qui affiche un horaire
                    compact, ne le montrait pas : une soiree
                    ajoutee a la main y passait pour une
                    soiree de Resident Advisor. */}
                {s.origine && s.origine !== 'ra' && (
                  <span className="cal-origine">{NOM_DE_SOURCE[s.origine]}</span>
                )}
                {s.lieu ?? t.lieuNonAnnonce}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );

  /* LA BANNIERE EST LA DES LE PREMIER RENDU, pas seulement une fois les villes
     connues : elle arrivait apres coup et poussait toute la page de 400 px
     sur telephone (mesure le 10 novembre 2026). */
  const avecHero = !enRecherche && (!villesChargees || ville != null || villes.length > 0);

  /* LE SIGLE DE FUSEAU NE S'AFFICHE QUE S'IL APPREND QUELQUE CHOSE : quand la
     ville regardee n'est pas celle d'ou l'on se connecte. Le repeter sur
     chaque ligne de sa propre ville serait du bruit. */
  const ailleurs = ville != null && deduite != null && ville.id !== deduite.id;

  /* Le nom local quand c'est une deduction, le notre sinon. Cloudflare rend
     « Montréal », notre table aussi ; RA ecrivait « Montreal ». */

  /* La phrase du compteur nomme la tranche regardee. « 77 soirees a
     Montreal » ne disait pas sur quoi : ce soir, ce week-end, ou d'ici trois
     mois. Trois nombres tres differents sous la meme phrase. */
  const quand = voirPassees
    ? t.quandPassees
    : vue === 'aujourdhui'
      ? t.quandAujourdhui
      : vue === 'weekend'
        ? t.quandWeekend
        : vue === 'date' && dateChoisie
          ? `${langue === 'fr' ? 'le ' : 'on '}${jour(dateChoisie, ville?.timezone ?? 'America/Toronto')}`
          : t.quandSuite;

  const enAttente = !prete && villes.length === 0;

  /* UNE CARTE DE SOIREE, pour la liste par jour et pour la bande « A
     l'affiche ». Une soiree mise en avant porte la mention, partout. */
  //ms comment : The card of an event
  const carteDeSoiree = (s: Soiree, rang: number) => {
    const h = s.debut ? heureLocale(s.debut, fuseau) : null;
    const sigle = ailleurs && s.debut ? sigleFuseau(s.debut, fuseau) : null;
    return (
      <Apparition as="li" key={s.id} i={rang} className={vedettes.has(s.id) ? 'cal-soiree cal-soiree-vedette' : 'cal-soiree'}>
        {/* LA CARTE ENTIERE OUVRE LA FICHE, POCHETTE COMPRISE.
            Elle etait un lien vers un autre site : on
            cliquait sur un titre et on quittait SONAA
            pour lire ce que SONAA avait deja en base.
            La pochette, elle, n'etait cliquable nulle
            part, ce qui est le premier endroit ou l'on
            clique dans une grille d'affiches.

            C'est un bouton et non un lien : il n'emmene
            nulle part, il deplie. Un lien qui ne
            navigue pas ment a la barre d'etat, au clic
            du milieu et au clavier. */}
        <button
          type="button"
          className="cal-ouvre"
          onClick={() => setDepliee((v) => (v === s.id ? null : s.id))}
          aria-expanded={depliee === s.id}
          aria-controls={`detail-${s.id}`}
        >
          <ImageDeSoiree soiree={s} fuseau={fuseau} variante="carte" className="cal-affiche" />
          {/* LE JOUR SUR L'AFFICHE, AU SURVOL. Mika, le 30
              septembre 2026 : « faut que je cherche quand
              c'est ». Le jour n'etait ecrit qu'en tete de
              section, des ecrans plus haut. Il s'affiche
              sur l'image quand on la survole, et en
              permanence au doigt, qui n'a pas de survol.
              Il est aussi le nom de ce bouton. */}
          <span className="cal-quand-survol">
            <span className="cal-quand-long">{quandEnLettres(s, h, fuseau, LOCALE, false)}</span>
            <span className="cal-quand-court" aria-hidden="true">
              {jourCourt(s.date, fuseau)}
              {h ? ` - ${h}` : ''}
            </span>
          </span>
        </button>
        <div className="cal-texte">
          {vedettes.has(s.id) && <span className="cal-vedette">{t.miseBadge}</span>}
          <button
            type="button"
            className="cal-titre cal-titre-bouton"
            onClick={() => setDepliee((v) => (v === s.id ? null : s.id))}
            aria-expanded={depliee === s.id}
            aria-controls={`detail-${s.id}`}
          >
            {s.titre}
          </button>
          {/* LES NOMS AVANT LE LIEU. C'est le line-up
              qu'on cherche des yeux en parcourant une
              grille, la salle ne vient qu'ensuite, quand
              on a decide que la soiree l'interessait. */}
          {s.artistes.length > 0 && (
            <p className="cal-artistes">{s.artistes.slice(0, 6).join(', ')}</p>
          )}
          <p className="cal-lieu">
            {/* LA PROVENANCE SE DIT, ET SEULEMENT
                QUAND ELLE APPREND QUELQUE CHOSE.
                Resident Advisor est deja nomme en tete
                de page ; le repeter sur chaque ligne
                serait du bruit. Une soiree ajoutee a
                la main, elle, ne vient pas de la, et
                celui qui la lit doit pouvoir le
                savoir. */}
            {s.origine && s.origine !== 'ra' && (
              <span className="cal-origine">{NOM_DE_SOURCE[s.origine]}</span>
            )}
            {s.lieu ?? t.lieuNonAnnonce}
            {/* L'HEURE NE SE COUPE PAS : « 22 h » en fin de
                ligne et « 00 » sous elle, vu sur une
                carte de telephone le 30 septembre 2026. */}
            {h && (
              <>
                {' · '}
                <span className="cal-heure">
                  {h}
                  {sigle ? ` ${sigle}` : ''}
                </span>
              </>
            )}
          </p>
          {s.genres.length > 0 && (
            <p className="cal-genres">{s.genres.join(' · ')}</p>
          )}
        </div>
      </Apparition>
    );
  };

  //ms comment : True while the events of the page are on their way
  const listeEnRoute = avecPassees ? chargementPassees : chargement;
  //ms comment : True while the cities or the events are on their way, so that the strip does not show, leave, then come back
  const bandeEnAttente = !villesChargees || listeEnRoute || (zoneRa != null && soirees === null && !panne);
  //ms comment : True once the events have taken so long that the page stops holding the Sonaa Studio strip back
  const [attenteLongue, setAttenteLongue] = useState(false);
  //ms comment : Measures how long the events take
  useEffect(() => {
    setAttenteLongue(false);
    if (!bandeEnAttente) return;
    const minuterie = setTimeout(() => setAttenteLongue(true), ATTENTE_DE_LA_BANDE);
    return () => clearTimeout(minuterie);
  }, [bandeEnAttente]);
  //ms comment : True when the Sonaa Studio strip stands inside the list, and not at the foot of the page
  const bandeDansLaListe = ville != null && zoneRa != null && !panne && !listeEnRoute && !enCarte && !enRecherche && parJour.length > 0;

  return (
    <>
      <EnTeteSite />
      <main className="credits cal">
        <a className="credits-skip" href="#calendrier-contenu">
          Aller au contenu
        </a>

        {/* ═══ LA BANNIERE D'ACCUEIL ═══ La racine du site mene ici depuis le
            7 septembre 2026 : c'est donc cette page qui porte l'accueil, et
            le calendrier commence juste dessous. Voir HeroAccueil.tsx. */}
        {avecHero && (
          <HeroAccueil
            ville={ville?.name ?? null}
            titre={titreCalendrier}
            phrase={resumeVille}
            estResumeVille={Boolean(resumeVille)}
            nCeSoir={nombreDe([cleDuJour(new Date())])}
            nWeekend={nombreDe(clesWeekend)}
            affiches={affichesHero}
            fuseau={fuseau}
            onCeSoir={() => {
              setVue('aujourdhui');
              setDateChoisie(null);
            }}
            onWeekend={() => {
              setVue('weekend');
              setDateChoisie(null);
            }}
            onVille={() => document.querySelector<HTMLSelectElement>('.cal-ville select')?.focus()}
            onAffiche={(id) => setDepliee(id)}
            enAttente={chargement || !villesChargees}
          />
        )}
        {/* PLUS DE TRACK ID DANS LA PAGE, depuis le 3 octobre 2026. Mika : « je
            ne vois pas pourquoi Track ID est en plein milieu de cette page,
            l'icone est en bas de toute facon ». Le micro reste dans la barre
            du bas et dans l'en-tete. */}

        {/* LE CHAPEAU NE SE REPETE PAS SOUS LA BANNIERE. Quand elle est la,
            elle porte le titre de la page et la phrase qui dit ce qu'est
            SONAA ; redire les deux vingt pixels plus bas repousse la liste
            sous la ligne de flottaison pour rien. Il reste alors un simple
            intertitre, qui annonce la liste. */}
        {avecHero ? (
          <header className="credits-head cal-tete-courte">
            <h2>{t.leCalendrier}</h2>
          </header>
        ) : (
          <header className="credits-head tete-affiche">
          <AfficheDePage de="calendrier" />
            <h1>{titreCalendrier ?? t.leCalendrier}</h1>
            <p className="credits-lede intro-page" data-resume-ville={resumeVille ? '1' : undefined}>{resumeVille ?? t.ledeCalendrier}</p>
          </header>
        )}

        <div id="calendrier-contenu" className="credits-body">
          <div className="cal-barre">
            {/* ═══ LA VILLE EST LE PREMIER REGLAGE, DONC LE PREMIER CONTROLE ═══
             *
             * Elle etait un nom en gras suivi d'un lien « Changer de ville »,
             * qui depliait un champ de recherche a filtrer. Trois gestes pour
             * changer de ville, et rien qui dise qu'on POUVAIT en changer : un
             * lien de texte au milieu d'une phrase ne se lit pas comme un
             * reglage.
             *
             * Une liste deroulante native le dit d'elle-meme, en un geste, et
             * se manie au clavier et au doigt sans que nous ecrivions quoi que
             * ce soit. Vingt-trois villes tiennent dans une liste ; le champ
             * de recherche etait la reponse a un probleme qu'on n'a pas
             * encore, et il reste disponible dans le profil.
             *
             * Le pays vient de `Intl.DisplayNames`, dans la langue de la page.
             * Le nom de la region, lui, disparait : le pays suffit a lever
             * l'ambiguite, et « Occitanie, FR » a cote de « Montpellier »
             * n'apprenait rien a personne. */}
            <div className="cal-fenetres">
              <label className="cal-ville">
                <span className="cal-ville-mot">{t.villeLibelle}</span>
                <select
                  value={ville?.slug ?? ''}
                  onChange={(e) => {
                    const choisie = villes.find((v) => v.slug === e.target.value);
                    if (choisie) choisirVille(choisie);
                  }}
                >
                  {!ville && <option value="">{t.choisirTiret}</option>}
                  {villesParPays(villes).map(([code, liste]) => (
                    <optgroup key={code} label={NOM_DE_PAYS(code)}>
                      {liste.map((v) => (
                        <option key={v.slug} value={v.slug}>
                          {v.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              {enAttente && <span className="cal-attente">{t.unInstant}</span>}

              {ville && (
                <>
                {/* ═══ LES VUES, EN TEXTE, AVEC LEUR NOMBRE ═══ Mika, le 15
                    septembre 2026 : « je veux quelque chose de compact ». Une
                    bande de quatorze cases etait plus lisible que trois
                    onglets et moins compacte ; ceci garde ce qui aidait, le
                    nombre de soirees de chaque tranche, et rend la place :
                    cinq mots sur une ligne, sans cadre, celui qu'on regarde
                    en plein. Les nombres viennent des quatre-vingt-dix jours
                    charges une fois. */}
                {/* ═══ QUAND : UNE LISTE DEROULANTE, COMME LA VILLE ═══ Mika,
                    le 15 septembre 2026 : « tu pourrais faire a la place un
                    select ? ». Ce soir, demain, la fin de semaine, tout, puis
                    chaque jour des deux mois qui viennent ; chaque entree
                    porte son nombre de soirees. Le meme dessin que la ville,
                    a gauche : deux reglages, deux listes, une ligne. */}
                <label className={`cal-ville cal-quand${enRecherche || voirPassees ? ' cal-suspendu' : ''}`}>
                  <span className="cal-ville-mot">{t.quandLibelle}</span>
                  <select
                    value={vue === 'date' && dateChoisie ? `jour:${dateChoisie}` : vue === 'date' ? 'suite' : vue}
                    onFocus={() => setMenuTouche(true)}
                    onPointerDown={() => setMenuTouche(true)}
                    onChange={(e) => {
                      const v = e.target.value;
                      /* Choisir dans le menu quitte le bouton « Passees » :
                         le menu dit lui-meme quel jour on regarde. */
                      setVoirPassees(false);
                      if (v.startsWith('jour:')) {
                        setVue('date');
                        setDateChoisie(v.slice(5));
                      } else {
                        setVue(v as Vue);
                        setDateChoisie(null);
                      }
                    }}
                  >
                    <option value="aujourdhui">{`${t.ceSoir} (${nombreDe([cleDuJour(new Date())])})`}</option>
                    <option value="weekend">{`${t.finDeSemaineOnglet} (${nombreDe(clesWeekend)})`}</option>
                    <option value="suite">{`${t.toutesLesDates} (${soirees?.length ?? 0})`}</option>
                    <optgroup label={t.unJour}>
                      {joursDeLaBande.slice(1).map((d, i) => {
                        const cle = cleDuJour(d);
                        return (
                          <option key={cle} value={`jour:${cle}`}>
                            {`${i === 0 ? t.demain : jourCourt(cle, fuseau)} (${nombreParJour.get(cle) ?? 0})`}
                          </option>
                        );
                      })}
                    </optgroup>
                    <optgroup label={t.joursPassesGroupe}>
                      {joursPasses.map((d, i) => {
                        const cle = cleDuJour(d);
                        const n = passees ? ` (${nombreParJourPasse.get(cle) ?? 0})` : '';
                        return (
                          <option key={cle} value={`jour:${cle}`}>
                            {`${i === 0 ? t.hierMenu : jourCourt(cle, fuseau)}${n}`}
                          </option>
                        );
                      })}
                    </optgroup>
                  </select>
                </label>

                <div className="cal-outils">
                  <button
                    className={`cal-vue cal-styles-bouton${ouvrirStyles ? ' cal-vue-active' : ''}`}
                    onClick={() => {
                      setOuvrirStyles((v) => !v);
                    }}
                    aria-expanded={ouvrirStyles}
                  >
                    {ouvrirStyles ? t.fermerCourt : styles.length === 0 ? t.tousLesStyles : t.styleAvecNombre(styles.length)}
                    <span className="cal-n" aria-hidden="true">▾</span>
                  </button>

                  {styles.map((id) => (
                    <button
                      key={id}
                      className={`cal-vue cal-style-pastille${(styleActif ?? styles[0]) === id ? ' cal-vue-active' : ''}`}
                      onClick={() => setStyleActif(id)}
                    >
                      {LABEL_DE_STYLE[id] ?? id}
                    </button>
                  ))}

                  <button
                    type="button"
                    className={`cal-vue cal-carte-bouton${enCarte ? ' cal-vue-active' : ''}`}
                    onClick={basculerCarte}
                    aria-pressed={enCarte}
                    title={t.carteVoirLaCarte}
                  >
                    <FaIcon icon={faMap} className="cal-carte-icone" />
                    {t.carteBouton}
                  </button>

                  {/* ═══ LES SOIREES PASSEES ═══ Mika, le 28 novembre 2026 :
                      « dans calendrier j'aimerais avoir un bouton events
                      passes ». Une bascule, comme la carte : appuye, la liste
                      montre les deux derniers mois, de la plus recente a la
                      plus ancienne ; relache, on revient a ce qui vient. */}
                  <button
                    type="button"
                    className={`cal-vue cal-passees-bouton${voirPassees ? ' cal-vue-active' : ''}`}
                    onClick={() => setVoirPassees((v) => !v)}
                    aria-pressed={voirPassees}
                    title={t.passeesVoir}
                  >
                    {t.passeesBouton}
                  </button>

                  {ouvrirRecherche ? (
                    <input
                      type="search"
                      className="cal-chercher-champ cal-chercher-barre"
                      placeholder={t.chercherSalleArtisteSoiree}
                      value={recherche}
                      onChange={(e) => setRecherche(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setRecherche('');
                          setOuvrirRecherche(false);
                        }
                      }}
                      onBlur={() => {
                        if (recherche.trim() === '') setOuvrirRecherche(false);
                      }}
                      aria-label={t.chercherDansAffichees}
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="cal-vue cal-loupe"
                      onClick={() => setOuvrirRecherche(true)}
                      aria-label={t.chercherDansAffichees}
                    >
                      <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
                        <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M12.8 12.8 17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}

                  <button type="button" className="cal-vue cal-ajouter" onClick={() => setOuvrirAjout(true)} aria-label={t.ajouterUneSoiree}>
                    {t.ajouterPlus}
                  </button>
                </div>
                </>
              )}
            </div>
          </div>


          {/* LA FEUILLE VIT AU NIVEAU DE LA PAGE, PAS DANS LA CARTE.
              Rendue dans le `<li>`, elle heritait de la grille et il fallait
              un `:has()` et trois regles de zones pour la faire tenir sur
              toute la largeur. Rendue ici, une seule fois, elle se pose
              par-dessus tout sans rien deranger, et la liste garde sa
              position au pixel pres. */}
          {depliee &&
            (() => {
              const s = (soirees ?? []).find((x) => x.id === depliee);
              return s ? (
                <FicheSoiree
                  soiree={s}
                  fuseau={fuseau}
                  ville={ville ?? null}
                  villeNom={ville?.name ?? null}
                  moi={moi}
                  vedette={vedettes.has(s.id)}
                  onFermer={() => setDepliee(null)}
                  onRetiree={() => {
                    setDepliee(null);
                    charger();
                  }}
                />
              ) : null;
            })()}

          {ville && ouvrirAjout && (
            <AjouterSoiree
              ville={ville}
              onFermer={() => setOuvrirAjout(false)}
              onAjoutee={(s) => {
                setOuvrirAjout(false);
                charger();
                setDepliee(`main:${s.id}`);
              }}
            />
          )}


          {/* Le panneau de choix se deploie sous la barre, pleine largeur :
              trente familles ne tiennent pas dans une rangee. */}
          {ville && ouvrirStyles && (
            <div className="cal-styles-panneau">
              <ChoixStyles
                choisis={styles}
                onChange={changerStyles}
                max={STYLES_MAX}
                famillesSeulement
                nu
              />
            </div>
          )}

          {/* TANT QU'AUCUNE VILLE N'EST CHOISIE, on dit ou se pose le choix.
              Le selecteur, lui, est deja dans la barre au-dessus : il n'a plus
              besoin d'un panneau qui s'ouvre. */}
          {!ville && !enAttente && villes.length > 0 && (
            <p className="cal-note">
              {t.sonaaConnaitNVilles(villes.length)} {t.choixSurCetteMachine}{' '}
              <a href="#/profil">{t.votreProfil}</a>.
            </p>
          )}

          {ville && (
            <>
              <>
                {/* « ELARGIE » NE SE DIT QUE D'UN GENRE. Choisir Techno et
                    s'entendre repondre que la recherche a ete elargie a
                    « techno » serait absurde : elle n'a rien elargi du tout,
                    c'est ce qu'on a demande. */}
                {traduction?.elargi && styleInterroge && !EST_FAMILLE.has(styleInterroge) && (
                  <p className="cal-note">
                    {t.raNeDistinguePas}{' '}
                    <strong>{LABEL_DE_STYLE[styleInterroge] ?? styleInterroge}</strong>
                    {t.rechercheElargieA(traduction.valeur ?? '')}
                  </p>
                )}
                {traduction && traduction.valeur === null && styleInterroge && (
                  <p className="cal-note">
                    {t.aucunEquivalentDe}{' '}
                    <strong>{LABEL_DE_STYLE[styleInterroge] ?? styleInterroge}</strong>
                    {t.chezRaVoiciTout}
                  </p>
                )}
              </>

              {avisMise && (
                <p className={`cal-note cal-avis-mise${avisMise === 'payee' ? ' cal-avis-payee' : ''}`} role="status">
                  {avisMise === 'payee' ? t.misePayee : t.miseAttente}
                </p>
              )}

              {!enRecherche && !enCarte && !chargement && aLAffiche.length > 0 && (
                <section className="cal-jour cal-vedettes" aria-label={t.miseALAffiche}>
                  <h3>{t.miseALAffiche}</h3>
                  <p className="cal-vedettes-note">{t.miseALAfficheNote}</p>
                  <ul className="cal-liste">{aLAffiche.map((s, rang) => carteDeSoiree(s, rang))}</ul>
                </section>
              )}

              {zoneRa == null ? (
                <p className="cal-note">
                  {t.raNeCouvrePas(ville.name)}
                </p>
              ) : panne ? (
                <p className="cal-panne">
                  {t.raNeRepondPas}{' '}
                  <button className="cal-lien" onClick={charger}>
                    {t.reessayer}
                  </button>
                </p>
              ) : listeEnRoute ? (
                <p className="cal-attente">{t.lectureAgenda}</p>
              ) : parJour.length === 0 ? (
                <p className="cal-note">
                  {enRecherche ? (
                    <>
                      {t.rienPourLaRechercheRa(rechercheRetardee, ville.name)}{' '}
                      <strong>{t.ilsNeCouvrentPasTout}</strong> : {t.peutLeurEchapper}
                    </>
                  ) : (
                    t.rienDAnnonce(quand, ville.name, traduction?.valeur ?? null)
                  )}
                </p>
              ) : (
                <>
                  <p className="cal-total">
                    {enRecherche && filtrees
                      ? t.compteurRecherche(filtrees.length, rechercheRetardee, ville.name)
                      : t.compteurSoirees(
                          filtrees?.length ?? 0,
                          quand,
                          ville.name,
                          !voirPassees && vue === 'suite' && soirees && total > soirees.length ? t.lesNpremieres(soirees.length) : ''
                        )}
                  </p>
                  {/* ═══ UNE RECHERCHE NE SE RANGE PAS COMME UNE JOURNEE ═══
                   *
                   * Groupees par jour, les douze dates du Salon Daome
                   * donnaient douze titres de jour portant chacun UNE carte,
                   * dans une grille de trois colonnes : deux tiers de vide a
                   * chaque rangee, et un titre de section pour une seule
                   * ligne. Le groupement par jour suppose plusieurs soirees
                   * par jour ; une recherche de salle donne l'inverse, une
                   * soiree par jour sur des semaines.
                   *
                   * En recherche, la date passe donc DANS la ligne, et les
                   * lignes s'enchainent comme un horaire. Rien ne se perd :
                   * on lit la meme chose, en un tiers de la hauteur. */}
                  {enCarte ? (
                    /* TROIS SOIREES, LA CARTE, PUIS LES AUTRES. Mika, le 9
                       novembre 2026, sur son telephone : « la carte est un
                       peu grande, faut scroller pas mal pour voir les
                       events ; montre-moi les trois plus pertinents, ensuite
                       la carte, ensuite les autres ». Pertinent : les mises
                       en avant d'abord, puis les plus suivies chez Resident
                       Advisor, puis la plus proche. */
                    <>
                      {enTete.length > 0 && (
                        <>
                          <h3 className="cal-carte-intertitre">{t.calALaUne}</h3>
                          {horaire(enTete)}
                        </>
                      )}
                      <Suspense fallback={<p className="cal-attente">{t.carteChargement}</p>}>
                        <CarteDesSoirees
                          key={ville.slug}
                          soirees={filtrees ?? []}
                          ville={ville}
                          fuseau={fuseau}
                          quand={(s) => {
                            const h = s.debut ? heureLocale(s.debut, fuseau) : null;
                            return `${jourCourt(s.date, fuseau)}${h ? ` - ${h}` : ''}`;
                          }}
                          vedettes={vedettes}
                          onOuvrir={(id) => setDepliee(id)}
                        />
                      </Suspense>
                      {lesAutres.length > 0 && (
                        <>
                          <h3 className="cal-carte-intertitre">{t.calLesAutres}</h3>
                          {horaire(lesAutres)}
                        </>
                      )}
                    </>
                  ) : enRecherche ? (
                    horaire(filtrees ?? [])
                  ) : (
                    parJour.map(([date, liste], rangDuJour) => {
                    const rangee = enAvantDabord(liste, vedettes);
                    /* AU MILIEU DE LA LISTE (ADR-160) : au bout de la page, presque
                       personne ne voyait la bande. Un premier jour bien rempli est
                       coupe apres huit soirees, sinon elle le suit. */
                    const coupe = rangDuJour === 0 && rangee.length > AVANT_LA_BANDE ? AVANT_LA_BANDE : rangee.length;
                    return (
                    <Fragment key={date}>
                    <section className="cal-jour">
                      <h3>{jour(date, fuseau)}</h3>
                      <ul className="cal-liste">
                        {rangee.slice(0, coupe).map((s, rang) => carteDeSoiree(s, rang))}
                      </ul>
                      {rangDuJour === 0 && <BandeStudio sorte="calendrier" />}
                      {coupe < rangee.length && (
                        <ul className="cal-liste cal-liste-suite">
                          {rangee.slice(coupe).map((s, rang) => carteDeSoiree(s, rang))}
                        </ul>
                      )}
                    </section>
                    </Fragment>
                    );
                    })
                  )}
                </>
              )}
            </>
          )}
        </div>
        {slugVille && <Encart emplacement="calendrier" contexte={{ ville: slugVille }} />}
        {!bandeDansLaListe && (!bandeEnAttente || attenteLongue) && <BandeStudio sorte="calendrier" />}
        {/* LE PIED DE PAGE EST DANS LA COLONNE, PAS DEHORS.
            Il vivait apres </main>, donc a la largeur de la fenetre : ses
            quatre colonnes commencaient au bord gauche de l'ecran pendant que
            tout le reste de la page s'arretait a 1240 px. Mesure a 1440 px :
            pied a 1440 de large a x=0, contre 1240 a x=100 pour Credits et A
            propos, qui le placent DANS le main. Trois pages sur cinq avaient
            raison. */}
        <PiedDePage />
      </main>
    </>
  );
}
