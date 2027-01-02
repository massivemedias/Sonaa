/* PARCOURIR : la presentation refaite, sur le modele des applications de
   musique plutot que sur celui d'une carte.

   CE QUI N'ALLAIT PAS, dit par Mika devant son telephone : les lignes, les
   cases et les boules sont trop petites au doigt, et l'on ne devine pas ou
   l'on va. Une carte en trois dimensions demande d'apprendre a la lire avant
   d'en tirer quoi que ce soit ; sur un ecran de six pouces, dans le metro,
   personne n'apprend rien.

   LE MODELE RETENU est celui que tout le monde connait deja : des rectangles
   nommes, deux colonnes, on appuie, on descend d'un cran. Trois niveaux,
   jamais plus : familles, genres de la famille, page du genre avec ses
   morceaux. Aucune geometrie a interpreter, aucune profondeur cachee.

   LA CIBLE DU DOIGT EST LA REGLE DE DESSIN. Un rectangle fait au moins 92 px
   de haut et porte son nom en entier ; une ligne de morceau fait 60 px. Rien
   n'est plus petit, meme quand ca coute de la densite : mieux vaut defiler
   deux fois que rater sa cible une fois.

   L'ETAT DE NAVIGATION VIT DANS L'ADRESSE (#/parcourir/3/12) et non dans le
   composant, pour que le bouton retour du telephone remonte d'un niveau au
   lieu de quitter le site. C'est le geste le plus utilise du systeme, et il
   n'est gratuit que si l'on s'y branche. */

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FAMILIES, STRUCTURES, type Genre, type Track } from './structures.ts';
import { poidsDe } from './poids.ts';
import { ProceduralCover } from './ProceduralCover.tsx';
import type { useLecteur } from '../lecture/useLecteur.ts';
import { useLecteurPartage } from '../lecture/LecteurContexte.tsx';
import { peutEcouter } from '../lib/porte-ecoute.ts';
import MACHINES from '../data/machines.json';
import ILLUSTRATIONS from '../data/illustrations.json';
import {
  faChevronLeft,
  faPlay,
  faPause
} from '@fortawesome/free-solid-svg-icons';
import { FaIcon } from './FaIcon.tsx';
import { SiteNav } from './SiteNav.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { MotifTexteBloc } from './MotifTexteBloc.tsx';
import { TableauGenres } from './TableauGenres.tsx';
import { FAMILLE_MOTIF_ID, TOP_30_STYLES, titreStyleSeo } from '../lib/motif-texte.ts';
import { LIEUX_ET_FESTIVALS } from '../data/lieux-et-festivals.ts';
import { cheminDansLangue } from '../lib/chemins.ts';
import { ContributeActions } from './ContributeActions.tsx';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { artistesDuGenre, moissonFaiteLe } from '../lib/artistes.ts';
import { ancreDuSet, setsDunGenre, type SetDJ } from '../lib/sets.ts';
import { contributionsActives } from '../lib/config.ts';
import { aUnCours } from '../lib/cours.ts';
import { nomDeMachine, useFamilleAnglaise, useTexteAnglais } from '../lib/anglais.ts';
import { CoursDuStyle } from './CoursDuStyle.tsx';
import { STYLES_AVEC_TUTO } from '../lib/tuto-sons.ts';
import { LogoLabel } from './LogoLabel.tsx';
import { labelsDuStyle, type EntreeLabel } from '../lib/labels.ts';
import INDEX_LABELS from '../data/labels-index.json';
import './parcourir.css';
import { pochetteDeLaFamille } from '../accueil/pochettes.ts';

/* Le fond de l'affiche d'un style suit sa famille, a tour de role. */
//ms comment : Backgrounds of the posters, one family after the other
const FONDS_DE_FAMILLE = ['nuit', 'sapin', 'brun'] as const;

/* --- L'adresse ------------------------------------------------------------ */

//ms comment : Where the visitor is: families, one family or one style
type Niveau =
  | { readonly k: 'familles' }
  | { readonly k: 'famille'; readonly fi: number }
  | { readonly k: 'genre'; readonly fi: number; readonly gl: number };

//ms comment : Reads that place in the address
const lireNiveau = (): Niveau => {
  const morceaux = window.location.hash.replace(/^#\/parcourir\/?/, '').split('/').filter(Boolean);
  const fi = Number(morceaux[0]);
  const gl = Number(morceaux[1]);
  if (!Number.isInteger(fi) || fi < 0 || fi >= FAMILIES.length) return { k: 'familles' };
  const s = STRUCTURES[fi];
  if (!s || !Number.isInteger(gl) || gl < 0 || gl >= s.genres.length) return { k: 'famille', fi };
  return { k: 'genre', fi, gl };
};

//ms comment : Address of a place
const adresseDe = (n: Niveau): string =>
  n.k === 'familles' ? '#/parcourir' : n.k === 'famille' ? `#/parcourir/${n.fi}` : `#/parcourir/${n.fi}/${n.gl}`;

/* --- Petits outils -------------------------------------------------------- */

/* DIX SECONDES. Cinq, la valeur de Spotify, oblige a repeter l'appui pour
   retrouver une intro ; trente fait manquer le passage cherche. Dix est le
   pas qui demande le moins de corrections. */
//ms comment : Seconds moved by an arrow key
const SAUT = 10;

//ms comment : Writes a time such as 4:13
const mmss = (s: number): string => {
  if (!Number.isFinite(s) || s <= 0) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/** Le nom porte-t-il un mot qu'aucune espace ne peut couper ?

    C'est le MOT LE PLUS LONG qui decide, pas la longueur du nom. « Neue
    Deutsche Haerte » fait vingt signes et se replie tout seul aux espaces ;
    « Electroacoustique » en fait dix-sept d'un seul tenant et deborde de la
    tuile. Au-dela de douze signes sans espace, le nom prend un corps plus
    petit (voir parcourir.css). Le tiret compte comme une coupure : le
    navigateur y va a la ligne. */
//ms comment : Whether a name holds a very long word
const motLong = (nom: string): '1' | undefined =>
  Math.max(...nom.split(/[\s\u2010-\u2015-]+/).map((m) => m.length)) > 12 ? '1' : undefined;

/** Le nombre de lettres du mot le plus long d'un nom, trait d'union compris
    (« Post-Disco » est un seul mot) : la feuille de style en tire le corps
    qui fait tenir ce mot sur une ligne (parcourir.css). */
//ms comment : Letters of the longest word of a name
const lettresDuMot = (nom: string): number => Math.max(...nom.split(/\s+/).map((m) => m.length));

/** Un nom de genre mot par mot : il passe a la ligne entre deux mots, jamais
    au milieu d'un mot ni a son trait d'union. */
//ms comment : A name that never breaks inside a word
const nomInsecable = (nom: string): ReactNode =>
  nom.split(/\s+/).map((m, i) => (
    <Fragment key={i}>
      {i > 0 ? ' ' : ''}
      <span className="pv-tuile-mot">{m}</span>
    </Fragment>
  ));

/** Tous les genres a plat, une fois pour toutes : la recherche les balaie. */
//ms comment : Every style, in one list
const TOUS: { fi: number; gl: number; g: Genre }[] = FAMILIES.flatMap((_, fi) =>
  (STRUCTURES[fi]?.genres ?? []).map((g, gl) => ({ fi, gl, g }))
);
/* ═══ LA DECENNIE DE NAISSANCE DE CHAQUE FAMILLE, CALCULEE UNE FOIS ═══
 *
 * L'annee du plus ancien de ses genres, ramenee a sa dizaine. Elle tient la
 * place que l'annee tient sur une tuile de genre : la ligne sous le nom dit
 * quand, puis combien.
 *
 * LES GENRES SANS ANNEE SONT ECARTES du calcul. Le corpus en compte, et un
 * zero pris pour une date ferait naitre toutes les familles en l'an 0. */
//ms comment : Decade in which each family was born
const DECENNIES: readonly number[] = FAMILIES.map((_, fi) => {
  const annees = (STRUCTURES[fi]?.genres ?? []).map((g) => g.annee).filter((a) => a > 0);
  return annees.length > 0 ? Math.floor(Math.min(...annees) / 10) * 10 : 0;
});

/* LE NOMBRE DE MORCEAUX DE REFERENCE, lu une fois. Il va sous un grand
   chiffre en haut de l'atlas, avec les genres et les familles. */
//ms comment : Number of tracks in the corpus
const N_MORCEAUX = TOUS.reduce((n, x) => n + x.g.tracks.length, 0);

/** La pochette d'un genre : l'origine en premier, puis une reference, sinon
    la premiere piste qui porte une image. */
//ms comment : Cover that stands for a style
const pochetteDuGenreObj = (g: Genre): string | null => {
  const origine = g.tracks.find((tr) => tr.role === 'origine' && tr.cover);
  if (origine?.cover) return origine.cover;
  const canon = g.tracks.find((tr) => tr.role === 'canon' && tr.cover);
  if (canon?.cover) return canon.cover;
  return g.tracks.find((tr) => tr.cover)?.cover ?? null;
};

/** Resume factuel d'une famille : nombre de morceaux et periode d'emergence. */
//ms comment : Number of tracks and years of a family
const statsFamille = (fi: number): { morceaux: number; debut: number; fin: number } => {
  const genres = STRUCTURES[fi]?.genres ?? [];
  const annees = genres.map((g) => g.annee).filter((a) => a > 0);
  return {
    morceaux: genres.reduce((n, g) => n + g.tracks.length, 0),
    debut: annees.length > 0 ? Math.min(...annees) : 0,
    fin: annees.length > 0 ? Math.max(...annees) : 0,
  };
};


/* --- La pochette ---------------------------------------------------------- */

//ms comment : Cover of a track
function Pochette({ track, hue, taille }: { track: Track; hue: number; taille: number }) {
  /* L'HYPOTHESE ETAIT FAUSSE, ET ELLE COUTAIT 153 POCHETTES.

     Le projet ecartait les images venues de YouTube au motif qu'une vignette
     de video porte « souvent le triangle rouge de lecture incruste dessus ».
     Verifie pour de bon, sur six vignettes tirees au hasard parmi les 153
     concernees : AUCUNE ne porte de triangle. Ce sont de vraies pochettes,
     le 12 pouces de Johnny Shaker, le label de Stingray313, la sleeve de
     Roman Flugel. Le triangle est un habillage de l'interface de YouTube, il
     ne fait pas partie du fichier image.

     Le format large, lui, etait un vrai probleme : ces images arrivent en
     1280 par 720. Il se regle au recadrage, pas au refus. Elles sont donc
     rognees en carre depuis le centre, comme toutes les autres, et
     affichees. 153 couvertures dessinees deviennent 153 vraies pochettes. */
  if (track.cover) {
    return <img className="pv-pochette" src={track.cover} alt="" draggable={false} width={taille} height={taille} />;
  }
  return (
    <span className="pv-pochette pv-pochette-generee">
      <ProceduralCover artist={track.artist} title={track.title} hue={hue} />
    </span>
  );
}

/* LE BANDEAU D'IMAGES D'UN GENRE, fait de ses propres pochettes.

   D'OU VIENNENT LES IMAGES, puisque la question se pose : de nulle part
   ailleurs que du site. Les 1263 pochettes sont deja telechargees et servies
   par le depot ; aucune n'est allee chercher chez un tiers au moment de
   l'affichage, et aucune photo de machine n'a ete prise quelque part, ce qui
   serait un probleme de droits qu'on ne veut pas.

   LES VIGNETTES DE VIDEO SONT ECARTEES. Une pochette venue de YouTube est
   une capture de video, souvent avec le triangle rouge incruste ; posee dans
   une mosaique elle se remarque immediatement. On prend les vraies, et s'il
   n'y en a pas assez la mosaique ne s'affiche pas du tout plutot que de se
   completer avec du faux.

   CINQ GENRES SUR 219 N'ONT AUCUNE VRAIE POCHETTE. Ils auront un bandeau de
   couleur pleine, ce qui est un etat correct et non un trou. */
//ms comment : A strip of covers
function BandeauImages({ tracks, hue }: { tracks: readonly Track[]; hue: number }) {
  const images = tracks
    .filter((t) => t.cover)
    .slice(0, 4)
    .map((t) => t.cover);

  /* sans pochettes a montrer, la figure des styles tient la place */
  if (images.length < 2) return <AfficheDePage de="styles" />;

  return (
    <div className="pv-mosaique tete-pochettes" aria-hidden="true" data-n={images.length}>
      {images.map((src, i) => (
        <img key={src + String(i)} src={src} alt="" draggable={false} loading="lazy" />
      ))}
      <span className="pv-mosaique-voile" style={{ '--pv-hue': hue } as React.CSSProperties} />
    </div>
  );
}

/* --- La vue --------------------------------------------------------------- */

//ms comment : The styles, from the families to one style
export function ParcourirView() {
  //ms comment : Where the visitor is
  const [niveau, setNiveau] = useState<Niveau>(lireNiveau);

  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
    const suivre = (): void => setNiveau(lireNiveau());
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  //ms comment : Goes somewhere
  const aller = useCallback((n: Niveau) => {
    window.location.hash = adresseDe(n);
  }, []);

  /* LE LECTEUR SE CONSTRUIT DES LA PAGE D'UN GENRE, avant tout appui : c'est
     ce qui permet au premier playVideo() de partir du geste, et donc au son
     d'etre autorise. Construit au premier appui, il devenait pret une seconde
     trop tard et le navigateur refusait. */
  /* LE LECTEUR EST CELUI DE L'APPLICATION, PAS CELUI DE CETTE VUE : voir
     lecture/LecteurContexte.tsx. On lui demande seulement de se construire
     des qu'une page de genre s'ouvre, pour que le premier appui soit dans le
     geste. Quitter cette vue ne le demonte plus. */
  const { lecture, jouer: jouerSansPorte, basculer: basculerSansPorte, deplacer, chercher, demanderPrechargement } = useLecteurPartage();
  //ms comment : Prepares the player when a style opens
  useEffect(() => {
    if (niveau.k === 'genre') demanderPrechargement();
  }, [niveau.k, demanderPrechargement]);

  /* ON ECOUTE CONNECTE : voir porte-ecoute.ts. Les deux gestes qui lancent
     un son passent par la porte ; elle ouvre le panneau de connexion quand
     elle refuse, et le geste s'arrete la. */
  //ms comment : Plays a list, once signed in
  const jouer = useCallback(
    (...args: Parameters<typeof jouerSansPorte>) => {
      if (peutEcouter()) jouerSansPorte(...args);
    },
    [jouerSansPorte]
  );
  //ms comment : Switches it on or off
  const basculer = useCallback(() => {
    if (peutEcouter()) basculerSansPorte();
  }, [basculerSansPorte]);

  /* LE CLAVIER, SUR LE MODELE DE SPOTIFY.

     Espace joue et met en pause, les fleches deplacent DANS le morceau, et
     les memes fleches avec Majuscule changent de morceau. Le geste le plus
     frequent est le deplacement dans le titre, il recoit donc la touche la
     plus simple.

     ON APPELLE preventDefault DES QU'ON TRAITE LA TOUCHE. Sans cela la
     fleche garde son role par defaut, qui fait defiler la page ou reculer
     dans l'historique selon le contexte : c'est exactement le mélange que
     Mika a constate, une fleche qui ramene en arriere au lieu de servir au
     lecteur.

     RIEN NE SE DECLENCHE PENDANT UNE SAISIE. Le champ de recherche a besoin
     de ses fleches et de sa barre d'espace, et un lecteur qui se met en
     pause parce qu'on tape un espace est le genre de defaut qu'on ne
     soupconne jamais. */
  //ms comment : Keyboard: space plays, arrows move, letters search
  useEffect(() => {
    //ms comment : Reacts to a key of the keyboard
    const auClavier = (e: KeyboardEvent): void => {
      const cible = e.target;
      if (
        cible instanceof HTMLInputElement ||
        cible instanceof HTMLTextAreaElement ||
        (cible instanceof HTMLElement && cible.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      /* Sans piste en cours, on ne prend pas les touches : elles doivent
         rester au navigateur, qui fait defiler. */
      if (lecture.listeId === null) return;

      if (e.code === 'Space') {
        e.preventDefault();
        basculer();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (e.shiftKey) deplacer(-1);
        else chercher(Math.max(0, lecture.position - SAUT));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (e.shiftKey) deplacer(1);
        else chercher(lecture.position + SAUT);
      }
    };
    window.addEventListener('keydown', auClavier);
    return () => window.removeEventListener('keydown', auClavier);
  }, [basculer, deplacer, chercher, lecture.position, lecture.listeId]);

  /* ON REMONTE EN HAUT A CHAQUE CHANGEMENT DE NIVEAU.

     DEFAUT SIGNALE PAR MIKA, « je ne vois pas le texte » : le conteneur de
     defilement gardait sa position d'un genre a l'autre. En arrivant depuis
     une page ou l'on avait descendu, on atterrissait au milieu du suivant,
     sous la description, directement sur la fiche technique. Le texte etait
     bien la, on ne le voyait jamais.

     C'est le genre de defaut qu'une capture ne montre pas : chaque ecran est
     correct, c'est le PASSAGE de l'un a l'autre qui ne l'est pas. */
  //ms comment : The part of the page that scrolls
  const corps = useRef<HTMLElement | null>(null);
  //ms comment : Goes back to the top at each level
  useEffect(() => {
    /* Sur ordinateur le corps defile ; sur telephone, la page (voir
       parcourir.css, « UNE SEULE FACON DE DEFILER »). */
    corps.current?.scrollTo({ top: 0 });
    window.scrollTo(0, 0);
  }, [niveau.k, niveau.k === 'famille' || niveau.k === 'genre' ? niveau.fi : -1, niveau.k === 'genre' ? niveau.gl : -1]);

  const genreCourant = niveau.k === 'genre' ? STRUCTURES[niveau.fi]?.genres[niveau.gl] : undefined;
  const familleCourante = niveau.k === 'familles' ? undefined : FAMILIES[niveau.fi];
  /* Le texte anglais de la famille, quand l'interface est en anglais. */
  const familleEn = useFamilleAnglaise(familleCourante?.id ?? '');
  const descriptionFamille = familleEn?.description ?? familleCourante?.description ?? null;
  const articleFamille = familleEn?.article ?? familleCourante?.article ?? [];

  //ms comment : Updates document.title to match pre-rendered HTML when browsing root, family and style pages
  useEffect(() => {
    if (niveau.k === 'genre' && genreCourant) {
      poserTitrePage(
        titreStyleSeo(genreCourant.label, genreCourant.bpmRange, langue, TOP_30_STYLES.has(genreCourant.id))
      );
    } else if (niveau.k === 'famille' && familleCourante) {
      const nb = STRUCTURES[niveau.fi]?.genres.length ?? 0;
      poserTitrePage(t.stylesFamilleTitreSeo(familleCourante.label, nb));
    } else {
      poserTitrePage(t.stylesIndexTitreSeo);
    }
  }, [niveau, genreCourant, familleCourante]);

  /* --- Rendu ------------------------------------------------------------- */

  const enTete = (
    <header className="pv-tete">
      {/* LA NAVIGATION EST DANS L'EN-TETE, SUR TOUTES LES ROUTES.

          Elle vivait tout en bas de la premiere page de Parcourir, et nulle
          part ailleurs dans cette vue : depuis une fiche de genre, il fallait
          remonter deux niveaux pour retrouver le menu. Mika l'a dit
          autrement, « le menu en haut en tout temps ».

          Elle est posee ici plutot que dans une barre globale parce que cette
          vue est un `position: fixed; inset: 0` : une barre au-dessus d'elle
          serait recouverte. */}
      {/* LE LOGO NE DISPARAIT PLUS EN DESCENDANT.

          Il n'etait la qu'au premier niveau : des qu'on ouvrait une famille,
          le bouton de retour prenait sa place, et le nom du site quittait
          l'ecran pour tout le reste de la visite. Toutes les autres pages du
          site le portent, celle-ci doit le porter aussi.

          IL PASSE DEVANT LE BOUTON DE RETOUR, pas derriere. Il est le seul
          element qui ne bouge jamais : le mettre en premier lui donne la meme
          abscisse sur les cinq routes, ce qui est precisement le travail
          d'alignement fait juste avant. Le retour, lui, apparait et
          disparait ; s'il etait devant, le logo sauterait de quarante-quatre
          pixels a chaque descente. */}
      <a className="pv-logo" href="#/accueil" aria-label={t.retourAtlas}>
        <img src={`${import.meta.env.BASE_URL}brand/sonaa-logo.png`} alt="SONAA" draggable={false} />
      </a>

      {niveau.k !== 'familles' && (
        <button
          className="pv-retour"
          onClick={() => aller(niveau.k === 'genre' ? { k: 'famille', fi: niveau.fi } : { k: 'familles' })}
          aria-label={t.revenir}
        >
          <FaIcon icon={faChevronLeft} />
        </button>
      )}

      {/* PAS DE TITRE SUR LA PREMIERE PAGE.

          Il disait « Parcourir » a cote d'un menu ou « Styles » est deja
          allume : deux mots pour la meme information, et celui du menu est le
          plus precis des deux. Aux niveaux suivants le titre porte le nom de
          la famille ou du genre, qui ne se lit nulle part ailleurs dans
          l'en-tete : il reste. */}
      {niveau.k !== 'familles' && (
        <h1 className="pv-tete-titre">
          {niveau.k === 'famille' ? familleCourante?.label : genreCourant?.label}
        </h1>
      )}

      {/* LA LOUPE A QUITTE CET EN-TETE POUR LE COIN HAUT DROIT, ou elle est
          la meme sur toutes les pages (voir AuthButton et RechercheGlobale).
          Demande de Mika du 9 septembre 2026 : « toujours au meme endroit ». */}
      <SiteNav variant="overlay" />
    </header>
  );

  return (
    <div className="pv">
      {enTete}

      <main className="pv-corps" ref={corps}>
        {niveau.k === 'familles' && (
          <>
            {/* ═══ LE TITRE DE LA PAGE, EN AFFICHE (ADR-125) ═══

                La page ouvrait sur le bandeau jaune de Track ID, puis trois
                boites a grand chiffre et petit mot : le gabarit de tableau de
                bord que Mika ne veut plus voir. Track ID a retrouve sa place
                dans la barre du haut, en jaune, sur toutes les pages ; le
                bandeau doublait ce bouton. Les trois chiffres passent dans le
                titre et le chapeau, comme sur l'accueil : le nombre se lit
                dans une phrase, pas dans une case. */}
            <header className="pv-page-tete tete-affiche" data-titre="long">
              <AfficheDePage de="styles" />
              <h1 className="pv-page-titre">{t.stylesIndexH1}</h1>
              <p className="pv-page-chapeau">
                {t.stylesChapeau(N_MORCEAUX.toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA'))}
              </p>
            </header>
            {/* ═══ LA MEME TUILE QUE POUR UN GENRE, SANS UNE LIGNE DE PLUS ═══

                Mika, le 22 septembre 2026, apres trois dessins tentes en une
                journee : filet teinte, lueur radiale, bulles de verre. Aucun
                ne tenait, et le quatrieme n'est pas un quatrieme dessin.

                UNE FAMILLE ET UN GENRE SONT LA MEME CHOSE ICI : quelque chose
                qu'on ouvre. Ils prennent donc la meme tuile, aux memes
                classes, dans la meme grille, avec le meme survol. Ce n'est
                pas une economie de code, c'est ce que la page dit : le niveau
                au-dessus se parcourt comme le niveau en dessous.

                La ligne de detail suit le meme moule : « 1994 · 3 derives »
                pour un genre, « Annees 1980 · 23 genres » pour une famille.
                Quand, puis combien. */}
            <div className="pv-grille">
              {FAMILIES.map((f, fi) => {
                /* LA TUILE D'UNE FAMILLE PORTE SA POCHETTE ET SA COULEUR, comme
                   sur l'accueil. Mika, le 11 novembre 2026, devant quatorze
                   cartes sombres et vides : « on voit rien, prends quelque
                   chose de plus imposant ». */
                const pochette = pochetteDeLaFamille(fi);
                return (
                <button
                  key={f.id}
                  className="pv-tuile pv-tuile-genre pv-tuile-famille"
                  style={{ ['--teinte' as string]: f.hue }}
                  onClick={() => aller({ k: 'famille', fi })}
                >
                  {pochette && <img className="pv-tuile-image" src={pochette} alt="" loading="lazy" decoding="async" />}
                  <span className="pv-tuile-carte">
                    <span className="pv-tuile-bloc">
                      <span className="pv-tuile-nom" data-long={motLong(f.label)}>
                        {f.label}
                      </span>
                      <span className="pv-tuile-detail">
                        {DECENNIES[fi] ? `${t.decennie(DECENNIES[fi] ?? 0)} · ` : ''}
                        {t.nGenres(f.count)}
                      </span>
                    </span>
                  </span>
                </button>
                );
              })}
            </div>
            <TableauGenres />
          </>
        )}

        {niveau.k === 'famille' && familleCourante && (() => {
          const stats = statsFamille(niveau.fi);
          const periode = stats.debut > 0 ? (stats.debut === stats.fin ? String(stats.debut) : `${stats.debut}-${stats.fin}`) : '';
          const genresTries = ordreParDate(STRUCTURES[niveau.fi]?.genres ?? []).flatMap(({ g, gl }) => [
            { g, gl, alias: null as string | null },
            ...(TUILES_ALIAS[g.id] ? [{ g, gl, alias: TUILES_ALIAS[g.id] ?? null }] : []),
          ]);
          return (
          <>
            {/* LE NOM DE LA FAMILLE EN GRAND, au-dessus de ses genres : affiche
                aux couleurs alternees comme les fiches de genre (ADR-142). */}
            <header
              className="pv-page-tete tete-affiche"
              data-fond={FONDS_DE_FAMILLE[niveau.fi % FONDS_DE_FAMILLE.length]}
            >
              <AfficheDePage de="styles" />
              <h2 className="pv-page-titre">{familleCourante.label}</h2>
              <p className="pv-intro">
                {[t.nGenres(familleCourante.count), periode, t.nMorceaux(stats.morceaux)].filter(Boolean).join(' · ')}
              </p>
            </header>
            <div className="pv-grille pv-grille-genres" style={{ ['--teinte' as string]: familleCourante.hue }}>
              {/* UNE TUILE DE PLUS POUR UN NOM QU'ON CHERCHE. Mika, le 14 septembre
                  2026 : Deep Techno et Hypnotic Techno sont le meme genre, mais
                  quelqu'un qui cherche l'un des deux noms doit le voir dans la
                  grille. La seconde tuile ouvre le meme genre, dit qu'elle est le
                  meme, et ne compte pas dans le nombre de genres de la famille. */}
              {genresTries.map(({ g, gl, alias }, idx) => {
                const p = poidsDe(g.id);
                const pochette = pochetteDuGenreObj(g);
                const bande = ((niveau.fi + idx) % 7) + 1;
                return (
                  <button
                    key={alias ? `${g.id}-alias` : g.id}
                    className="pv-tuile pv-tuile-genre pv-tuile-avec-pochette"
                    data-bande={bande}
                    onClick={() => aller({ k: 'genre', fi: niveau.fi, gl })}
                  >
                    {pochette && (
                      <span className="pv-tuile-cadre">
                        <img className="pv-tuile-image" src={pochette} alt="" loading="lazy" decoding="async" />
                      </span>
                    )}
                    <span className="pv-tuile-carte">
                      <span className="pv-tuile-bloc">
                        <span className="pv-tuile-nom" data-long={motLong(alias ?? g.label)} style={{ ['--mot' as string]: lettresDuMot(alias ?? g.label) }}>
                          {nomInsecable(alias ?? g.label)}
                        </span>
                        <span className="pv-tuile-detail">
                          {alias ? t.memeGenreQue(g.label) : g.annee > 0 ? g.annee : ''}
                          {!alias && p.derivesDirects > 0
                            ? ` · ${t.nDerives(p.derivesDirects)}`
                            : !alias && g.tracks.length > 0
                              ? ` · ${t.nMorceaux(g.tracks.length)}`
                              : ''}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {/* LA SECTION EDITORIALE DE LA FAMILLE, SOUS LA GRILLE : faits en
                colonne de gauche et texte lisible a droite, sans boite. */}
            {(descriptionFamille || articleFamille.length > 0) && (
              <section className="pv-famille-edito">
                <div className="pv-famille-edito-meta">
                  <h3 className="pv-famille-edito-titre">{familleCourante.label}</h3>
                  <dl className="pv-famille-edito-faits">
                    {periode && (
                      <div>
                        <dt>{t.apparition}</dt>
                        <dd>{periode}</dd>
                      </div>
                    )}
                    <div>
                      <dt>{t.etiquetteGenres}</dt>
                      <dd>{t.nGenres(familleCourante.count)}</dd>
                    </div>
                    <div>
                      <dt>{t.etiquetteMorceaux}</dt>
                      <dd>{stats.morceaux.toLocaleString(langue === 'fr' ? 'fr-CA' : 'en-CA')}</dd>
                    </div>
                  </dl>
                </div>
                <div className="pv-famille-edito-corps">
                  {t.texteEnFrancais && descriptionFamille && !familleEn && (
                    <p className="pv-langue">{t.texteEnFrancais}</p>
                  )}
                  {descriptionFamille && (
                    <p className="pv-description pv-description-famille">{descriptionFamille}</p>
                  )}
                </div>
              </section>
            )}

            {FAMILLE_MOTIF_ID[familleCourante.id] && (
              <MotifTexteBloc genreId={FAMILLE_MOTIF_ID[familleCourante.id]!} label={familleCourante.label} />
            )}

            {/* L'ARTICLE DE LA FAMILLE, sous la description qui l'annonce.

                Meme rendu que celui d'un genre, volontairement : c'est la
                meme chose, un texte long en sections avec ses illustrations
                creditees. Deux rendus pour la meme donnee finiraient par
                diverger. */}
            {articleFamille.length > 0 && (
              <article className="pv-article pv-article-famille">
                {articleFamille.map((section) => (
                  <section className="pv-article-section" key={section.titre}>
                    <h3 className="pv-article-titre">{section.titre}</h3>
                    {section.image && <FigureArticle cle={section.image} />}
                    {section.texte.split('\n\n').map((para, i) => (
                      <p key={String(i)}>{para}</p>
                    ))}
                  </section>
                ))}
              </article>
            )}
          </>
          );
        })()}

        {niveau.k === 'genre' && genreCourant && familleCourante && (
          <PageGenre
            genre={genreCourant}
            famille={familleCourante}
            fi={niveau.fi}
            lecture={lecture}
            jouer={jouer}
            basculer={basculer}
            allerFamille={() => aller({ k: 'famille', fi: niveau.fi })}
          />
        )}

        <BandeStudio sorte="style" sujet={niveau.k === 'genre' ? genreCourant?.label : familleCourante?.label} />

        {/* LE PIED DE PAGE MANQUAIT ICI, ET SEULEMENT ICI.

            Il avait ete pose sur les pages document et pas sur celle-ci, qui
            est pourtant la page d'accueil : douze liens vers les autres vues
            existaient partout sauf a l'endroit d'ou tout le monde part.

            Il vit DANS le corps defilant et non apres lui : cette vue est un
            `position: fixed; inset: 0` dont seul `.pv-corps` defile. Pose
            dehors, il serait reste colle sous l'ecran, invisible. */}
        <PiedDePage />
      </main>

      {/* PLUS DE BARRE DE LECTURE ICI. Mika, le 30 septembre 2026 : « attention
          ya deux lecteurs, garde celui du bas ». Le mini lecteur du site, monte
          hors de cette vue, montre le morceau, son etat, precedent, pause et
          suivant, et la liste du style s'enchaine toute seule a la fin d'un
          morceau. Voir MiniLecteur.tsx. */}
    </div>
  );
}

/* LA MEILLEURE PISTE D'UN GENRE, et non la plus ancienne.

   Le bouton d'ecoute lancait l'index 0, c'est-a-dire le premier de la liste,
   qui est triee par date : on tombait donc sur le morceau le plus vieux du
   genre, parfois une curiosite historique de 1981 dont la production a
   quarante ans. Ce n'est pas ce qu'on veut entendre quand on decouvre un
   style.

   LE CORPUS SAIT DEJA REPONDRE. Chaque morceau porte un role : `origine` pour
   celui qui fonde le genre, `canon` pour une reference etablie. On prend donc
   l'origine si elle existe, la premiere reference sinon, et la premiere piste
   en dernier recours. Aucun jugement invente : la hierarchie est dans la
   donnee, il suffisait de la lire. */
/** Les noms qui meritent leur propre tuile dans la grille d'une famille,
    alors qu'ils designent un genre deja present. Voir la grille. */
//ms comment : Shorter names for some tiles
const TUILES_ALIAS: Readonly<Record<string, string>> = { hypnotictechno: 'Hypnotic Techno' };

//ms comment : Track to play first for a style
function meilleurIndex(tracks: readonly Track[]): number {
  const origine = tracks.findIndex((t) => t.role === 'origine');
  if (origine >= 0) return origine;
  const canon = tracks.findIndex((t) => t.role === 'canon');
  if (canon >= 0) return canon;
  return 0;
}

/** L'annee a montrer : la sortie originale si elle est connue, sinon la date
    de capture. Meme regle que le reste du site. */
//ms comment : Year to show for a track
function anneeDe(t: Track): number | null {
  return t.release?.year ?? t.year;
}

/* --- Les illustrations d'article ------------------------------------------- */

/* UNE PHOTO DANS UN ARTICLE, PAS UNE PHOTO SUR UNE FICHE.

   La meme TR-909 avait ete posee en bas d'une page de genre, large de 544 px,
   sans rien autour qui explique pourquoi elle etait la. Elle ne servait a
   rien, et elle a ete retiree. Elle revient ici parce que le contexte a
   change : dans un article qui raconte comment cette machine a fabrique un
   son, une photo de la machine EST l'information. Le meme fichier, la meme
   licence, une utilite qui apparait.

   LES DEUX CATALOGUES SE LISENT COMME UN SEUL. machines.json porte les 31
   photos deja verifiees ; illustrations.json recoit ce qui n'est pas une
   machine, une ville, une pochette, une salle. Meme forme, meme exigence de
   licence, une seule table de resolution.

   UNE CLE INCONNUE N'AFFICHE RIEN. Un article dont l'illustration a ete
   retiree pour un doute sur les droits doit rester lisible : l'absence est un
   trou dans la mise en page, pas une page cassee. */
//ms comment : A picture in an article, with its credit
interface Illustration {
  //ms comment : File
  readonly fichier: string;
  //ms comment : Author
  readonly auteur: string;
  //ms comment : Licence of the picture
  readonly licence: string;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Machine, or its name
  readonly machine?: string;
  //ms comment : Caption
  readonly legende?: string;
}
//ms comment : Every picture, by name
const CATALOGUE_IMAGES: Record<string, Illustration> = {
  ...(MACHINES as Record<string, Illustration>),
  ...(ILLUSTRATIONS as Record<string, Illustration>),
};

//ms comment : A picture and its caption
function FigureArticle({ cle }: { cle: string }) {
  const f = CATALOGUE_IMAGES[cle];
  if (!f) return null;
  return (
    <figure className="pv-illu">
      <img src={`${import.meta.env.BASE_URL}${f.fichier}`} alt={f.legende ?? f.machine ?? cle} loading="lazy" />
      <figcaption>
        <span className="pv-illu-nom">{f.legende ?? f.machine ?? cle}</span>
        <a className="pv-illu-credit" href={f.source} target="_blank" rel="noreferrer noopener">
          {f.auteur} · {f.licence}
        </a>
      </figcaption>
    </figure>
  );
}

/* LES TUILES SE RANGENT PAR DATE D'APPARITION.

   L'ordre precedent etait celui du fichier de structure, qui suit la filiation
   et non le calendrier : dans Trance, Acid Trance 1992 arrivait avant Balearic
   Trance 1991, et German Trance 1992 se retrouvait douzieme, apres Orchestral
   Trance 2002. Une grille de quatorze cases ou les dates montent puis
   redescendent ne se lit pas, alors qu'elle porte deja l'annee sous chaque nom.

   L'INDEX D'ORIGINE VOYAGE AVEC LA TUILE. L'adresse d'un genre est sa position
   dans le tableau de structure : trier le tableau lui-meme ferait pointer les
   liens deja partages sur un autre genre. On trie donc l'AFFICHAGE en gardant
   `gl`, et un lien envoye hier ouvre encore la meme page.

   Les genres sans date connue passent en fin plutot qu'en tete, ou un zero les
   aurait mis. A date egale, l'ordre du fichier tranche, ce qui garde la
   filiation lisible entre freres de la meme annee. */
//ms comment : Styles in the order they appeared
function ordreParDate(genres: readonly Genre[]): { g: Genre; gl: number }[] {
  return genres
    .map((g, gl) => ({ g, gl }))
    .sort((a, b) => {
      const ya = a.g.annee > 0 ? a.g.annee : Number.MAX_SAFE_INTEGER;
      const yb = b.g.annee > 0 ? b.g.annee : Number.MAX_SAFE_INTEGER;
      return ya - yb || a.gl - b.gl;
    });
}

/* --- La page d'un genre --------------------------------------------------- */

//ms comment : What the page of a style receives
interface PageGenreProps {
  //ms comment : Style (identifier or full entry)
  genre: Genre;
  //ms comment : Family of the style
  famille: (typeof FAMILIES)[number];
  //ms comment : Number of the family
  fi: number;
  //ms comment : What plays now
  lecture: ReturnType<typeof useLecteur>['lecture'];
  //ms comment : Plays a list
  jouer: ReturnType<typeof useLecteur>['jouer'];
  //ms comment : Follows, or stops following
  basculer: ReturnType<typeof useLecteur>['basculer'];
  //ms comment : Goes back to the family
  allerFamille: () => void;
}

//ms comment : The page of a style
function PageGenre({ genre, famille, lecture, jouer, basculer, allerFamille }: PageGenreProps) {
  const tracks = genre.tracks;
  const anglais = useTexteAnglais(genre.id);
  /* EN ANGLAIS, CHAQUE CHAMP SON TEXTE ANGLAIS S'IL EXISTE, le francais
     sinon (voir anglais.ts). */
  const sonorites = anglais?.sonorites ?? genre.sonorites;
  const article = anglais?.article ?? genre.article;
  const tuto = anglais?.tuto ?? genre.tuto;
  const motDeLAuteur = anglais?.motDeLAuteur ?? genre.motDeLAuteur;
  const derives = poidsDe(genre.id).descendance;
  const artistes = artistesDuGenre(genre.id);
  //ms comment : Labels of the style
  const labels = useMemo(
    () =>
      labelsDuStyle(
        genre.tracks.map((tr) => tr.release?.label),
        [...genre.labelsHistoriques, ...(genre.labelsActuels ?? [])],
        INDEX_LABELS as readonly EntreeLabel[]
      ),
    [genre]
  );
  /* La date du releve, dans la langue de la page. Elle vit ici et non dans le
     module de donnees : mettre en forme une date est un travail d'affichage. */
  const dateMoisson = new Intl.DateTimeFormat(langue === 'fr' ? 'fr-CA' : 'en-CA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(moissonFaiteLe));
  /* On revient a l'histoire en changeant de genre : rester sur l'onglet
     fabrication ferait arriver au milieu d'une recette sur un style qu'on
     vient a peine d'ouvrir. */
  type Panneau = 'aucun' | 'artistes' | 'histoire' | 'cours';
  //ms comment : Part opened under the text
  const [panneau, setPanneau] = useState<Panneau>('aucun');
  //ms comment : Closes that part when the style changes
  useEffect(() => setPanneau('aucun'), [genre.id]);
  //ms comment : Opens or closes a part
  const bascule = (p: Panneau): void => setPanneau((x) => (x === p ? 'aucun' : p));
  const cetteListe = lecture.listeId === genre.id;
  const enCours = cetteListe && (lecture.etat === 'joue' || lecture.etat === 'chargement');

  return (
    <>
      {/* --mot : le mot le plus long du nom, en lettres. Le titre d'affiche se
          regle dessus pour ne jamais couper « Electroacoustique » au
          telephone (ADR-125), comme les tuiles de la grille. */}
      <section
        className="pv-hero tete-affiche"
        data-fond={FONDS_DE_FAMILLE[FAMILIES.indexOf(famille) % FONDS_DE_FAMILLE.length]}
        style={{ '--pv-hue': famille.hue, '--mot': lettresDuMot(genre.label) } as React.CSSProperties}
      >
        <BandeauImages tracks={tracks} hue={famille.hue} />
        <div className="pv-hero-texte">
        <button className="pv-hero-famille" onClick={allerFamille}>
          {famille.label}
        </button>
        <h2 className="pv-hero-nom">{genre.label}</h2>
        <p className="pv-hero-faits">
          {genre.annee > 0 && <span>{genre.annee}</span>}
          {genre.bpmRange && <span>{t.bpm(genre.bpmRange[0], genre.bpmRange[1])}</span>}
          <span>{t.nMorceaux(tracks.length)}</span>
          {genre.aliases.length > 0 && (
            <span className="pv-hero-alias">
              {t.aussiAppele} {genre.aliases.join(', ')}
            </span>
          )}
        </p>

        {/* LE GROS BOUTON N'EXISTE QUE S'IL Y A QUELQUE CHOSE A JOUER. Rendu
            sans condition, il restait muet sur les genres sans morceau, ce
            qui est exactement le defaut qu'on repare. */}
        {tracks.length > 0 ? (
          <button
            className="pv-hero-play"
            onClick={() => (cetteListe ? basculer() : jouer(tracks, meilleurIndex(tracks), genre.id))}
          >
            <FaIcon icon={lecture.etat === 'joue' && cetteListe ? faPause : faPlay} />
            <span>{lecture.etat === 'joue' && cetteListe ? t.pause : t.ecouter}</span>
          </button>
        ) : (
          <p className="pv-hero-vide">{t.aucunMorceau}</p>
        )}
        </div>
      </section>

      {/* CE QUI ECHOUE SE DIT, ET SE DIT ICI, dans le flux de la page. Dans
          l'ancien lecteur le message vivait dans un panneau masque sur
          telephone : il n'etait visible dans aucune des trois positions. */}
      {cetteListe && lecture.message && (
        <p className="pv-alerte" role="status">
          {lecture.message}
        </p>
      )}

      {/* CE QUE LE GENRE EST, AVANT CE QU'ON PEUT EN ECOUTER.

          La description etait tout en bas, apres la liste : il fallait passer
          douze morceaux pour lire la reponse a la question qui amene ici.
          Elle passe devant, avec les faits qui la completent. */}


      {t.texteEnFrancais && !anglais && <p className="pv-langue">{t.texteEnFrancais}</p>}
      {(anglais?.description || genre.description) && (
        <p className="pv-description">{anglais?.description || genre.description}</p>
      )}
      {/* LA FICHE TECHNIQUE FAIT PARTIE DE LA PAGE. Mika, le 23 septembre
          2026 : plus de bouton, plus d'etat ouvert ou ferme, le panneau est
          la, deplie, sous la description et avant les morceaux. Son intitule
          part avec le bouton : sans rien a ouvrir, il ne nommait plus rien. */}
      <section className="pv-fiche" style={{ '--pv-hue': famille.hue } as React.CSSProperties}>
        {/* PLUS DE PHOTO DE MACHINE ICI, NI AILLEURS.

            Elle avait ete descendue en bas de page, puis remontee dans cette
            fiche a cote de la ligne qu'elle illustre. Les deux placements
            repondaient a la mauvaise question. Le verdict de Mika est net :
            elle ne sert a rien. Une photo generique de TR-909, la meme pour
            tous les genres qui la citent, n'apprend rien que la ligne
            « Machines » ne dise deja, et elle occupe la place d'un contenu
            qui, lui, manque. Les 31 fichiers et le script qui les a
            rassembles restent au depot : c'est le rendu qui s'arrete, pas la
            collecte, et rien n'est detruit si l'usage revient. */}
        <dl className="pv-faits">
          {genre.bpmRange && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.tempo}</dt>
              <dd className="pv-fait-val">{t.bpm(genre.bpmRange[0], genre.bpmRange[1])}</dd>
            </div>
          )}
          {genre.annee > 0 && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.apparition}</dt>
              <dd className="pv-fait-val">
                {genre.yearStart ? genre.annee : `${t.vers} ${genre.annee}`}
              </dd>
            </div>
          )}
          {genre.machines.length > 0 && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.machines}</dt>
              <dd className="pv-fait-val">
                <span className="pv-machines">
                  {genre.machines.map((m) => (
                    <span className="pv-machine" key={m}>{nomDeMachine(m)}</span>
                  ))}
                </span>
              </dd>
            </div>
          )}
          {/* LE SON, SOUS LES MACHINES. Le champ portait les deux, sous la
              seule etiquette « Machines » : « Distorsion en chaine » et
              « Filtres en mouvement permanent » n'en sont pas. Ces phrases
              disent comment le son se fabrique, ce qui est la deuxieme
              question du producteur, pas la premiere. Elles ont donc leur
              ligne au lieu de mentir sur celle d'a cote. */}
          {sonorites.length > 0 && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.sonorites}</dt>
              <dd className="pv-fait-val">
                <span className="pv-machines">
                  {sonorites.map((x) => (
                    <span className="pv-machine pv-son" key={x}>{x}</span>
                  ))}
                </span>
              </dd>
            </div>
          )}
          {/* LES LABELS DU STYLE, recoupes (voir labelsDuStyle) : ceux que
              la fiche nomme, ranges par leurs morceaux du style dans
              l'atlas, puis ceux que l'atlas y ajoute. Chacun ouvre sa page
              avec ce style deja choisi. */}
          {labels.length > 0 && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.labels}</dt>
              <dd className="pv-fait-val">
                <span className="pv-labels">
                  {labels.map((l) =>
                    l.entree ? (
                      <a key={l.entree.s} className="pv-label" href={`#/labels/${l.entree.s}?style=${genre.id}`} title={t.labelsDuStyleAide(l.nom, genre.label)}>
                        <LogoLabel nom={l.nom} url={l.entree.l} taille="petit" />
                        {l.nom}
                      </a>
                    ) : (
                      <span key={l.nom} className="pv-label pv-label-nu">
                        {l.nom}
                      </span>
                    )
                  )}
                </span>
              </dd>
            </div>
          )}
          {genre.artistesCles.length > 0 && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.artistes}</dt>
              <dd className="pv-fait-val">{genre.artistesCles.join(', ')}</dd>
            </div>
          )}
          {derives > 0 && (
            <div className="pv-fait">
              <dt className="pv-fait-cle">{t.descendance}</dt>
              <dd className="pv-fait-val">{t.nGenresDerives(derives)}</dd>
            </div>
          )}
        </dl>
      </section>


      {/* LA DESCRIPTION AVANT LA LISTE, LE RESTE APRES.

          Elle etait passee SOUS la liste parce qu'on defilait trop longtemps
          avant d'atteindre le lecteur. Le probleme etait reel, mais il ne
          venait pas de sa position : il venait de sa TAILLE. Le corps est
          descendu a 12 px depuis, et le chapeau tient en trois lignes. Il
          reprend donc sa place naturelle, qui est d'ouvrir la page, sans
          repousser la musique hors de l'ecran.

          Ce qui reste dessous est ce qui est LONG : la photo, la fiche
          technique et l'article. */}
      {tracks.length > 0 && (
        <h3 className="pv-titre-liste">{t.nMorceaux(tracks.length)}</h3>
      )}

      {tracks.length > 0 && (
        <ol className="pv-pistes">
          {tracks.map((tr, i) => {
            const active = cetteListe && lecture.index === i;
            return (
              <li key={tr.id}>
                <button
                  className="pv-piste"
                  data-active={active}
                  onClick={() => (active ? basculer() : jouer(tracks, i, genre.id))}
                >
                  <span className="pv-piste-image">
                    <Pochette track={tr} hue={famille.hue} taille={48} />
                    {active && (
                      <span className="pv-piste-etat" aria-hidden="true">
                        <FaIcon icon={lecture.etat === 'joue' ? faPause : faPlay} />
                      </span>
                    )}
                  </span>
                  <span className="pv-piste-texte">
                    <span className="pv-piste-titre">{tr.title}</span>
                    <span className="pv-piste-artiste">
                      {tr.artist}
                      {/* L'ANNEE AFFICHEE EST CELLE DE LA SORTIE ORIGINALE
                          QUAND ON LA CONNAIT.

                          `year` est la date capturee au premier passage,
                          `release.year` celle relevee sur Discogs par
                          correspondance exigeante. La regle du projet, deja
                          appliquee dans l'ancien lecteur, est de preferer la
                          seconde. Cette vue ne lisait que la premiere : 502
                          morceaux dates dans le corpus s'affichaient sans
                          date, dont six des vingt de Detroit Techno. */}
                      {anneeDe(tr) ? ` · ${anneeDe(tr)}` : ''}
                      {tr.role === 'origine' ? ` · ${t.origine}` : ''}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {/* ═══ LE RESTE DE LA PAGE, DERRIERE DES BOUTONS ═══
       *
       * Mika, le 14 septembre 2026 : « laisse visible par defaut la description
       * et les meilleures tracks, et des boutons qui font afficher le reste ».
       * Une page de genre portait tout a la suite : la fiche technique, trente
       * artistes, l'article, le tuto. Ce qu'on vient chercher, la description
       * et les morceaux, se noyait dans ce qu'on pourrait vouloir ensuite.
       * Chaque bouton ouvre une seule chose ; le meme bouton la referme. Les
       * artistes n'existent pas sur telephone (voir parcourir.css). */}
      <div className="pv-onglets" role="tablist">
        {artistes.length > 0 && (
          <button className="pv-onglet pv-onglet-artistes" role="tab" aria-selected={panneau === 'artistes'} onClick={() => bascule('artistes')}>
            {t.lesArtistesDuStyle}
          </button>
        )}
        {genre.article.length > 0 && (
          <button className="pv-onglet" role="tab" aria-selected={panneau === 'histoire'} onClick={() => bascule('histoire')}>
            {t.lHistoire}
          </button>
        )}
        {(genre.tuto.length > 0 || aUnCours(genre.id) || STYLES_AVEC_TUTO.has(genre.id)) && (
          <button className="pv-onglet" role="tab" aria-selected={panneau === 'cours'} onClick={() => bascule('cours')}>
            {t.produireCeStyle}
          </button>
        )}
      </div>
      {/* ═══ LES ARTISTES DE CE STYLE ═══
       *
       * La fiche portait six « artistes clés », choisis a la main, dans la
       * liste de faits. Ils y restent : ce sont ceux que Mika a verifies, et
       * six noms tries valent mieux que trente rangs.
       *
       * Ceux-ci sont autre chose : un CLASSEMENT, celui de Last.fm, par
       * nombre d'auditeurs, filtre par ce que Discogs sait des disques de
       * chacun. Un artiste que Discogs connait et dont les sorties ne portent
       * pas ce genre est retire : c'est exactement l'etiquette posee de
       * travers par trois auditeurs qu'on cherchait a ecarter.
       *
       * LA PROVENANCE EST ECRITE SOUS LA LISTE, et ce n'est pas de la
       * modestie. Une liste de trente noms sans source se lit comme un
       * jugement de l'auteur ; avec sa source, elle se lit pour ce qu'elle
       * est, un releve qu'on peut contester. */}
      {panneau === 'artistes' && artistes.length > 0 && (
        <section className="pv-artistes">
          <h3 className="pv-titre-liste">{t.lesArtistesDuStyle}</h3>
          <ul className="pv-artistes-liste">
            {artistes.map((nom) => (
              <li key={nom}>{nom}</li>
            ))}
          </ul>
          <p className="pv-artistes-source">{t.artistesDouVientLaListe(dateMoisson)}</p>
        </section>
      )}
      {/* L'ARTICLE LONG, quand il existe.

          IL PORTE SA MARQUE QUAND IL EST UN BROUILLON, et ce n'est pas une
          precaution decorative : un texte ecrit par la machine ne doit pas se
          faire passer pour la prose de Mika. La marque se retire a la
          relecture, pas avant. C'est le mecanisme que le corpus prevoyait
          deja, on ne fait que l'afficher. */}
      {/* DEUX LECTURES, DEUX BOUTONS.

          L'article raconte d'ou vient un son : la ville, les gens, les
          labels, la date. Le tuto dit comment on le FAIT : le tempo, les
          machines, l'ordre des gestes. Ce sont deux moments differents, et
          les empiler dans une seule colonne donne un texte que ni le curieux
          ni le producteur ne lit jusqu'au bout.

          LES BOUTONS N'APPARAISSENT QUE S'IL Y A DEUX CHOSES A CHOISIR. Avec
          un seul texte, un onglet unique n'est pas un choix, c'est du decor
          qui coute un clic. */}

      {panneau === 'histoire' && article.length > 0 && (
        <article className="pv-article">
          {article.map((section) => (
            <section className="pv-article-section" key={section.titre}>
              <h3 className="pv-article-titre">{section.titre}</h3>
              {/* LA PHOTO EST POSEE AVANT LE TEXTE dans le flux, parce qu'elle
                  flotte : un element flottant n'est habille que par ce qui le
                  SUIT. Place apres le premier paragraphe, il laisserait un
                  blanc au-dessus de lui et le texte ne remonterait jamais. */}
              {section.image && <FigureArticle cle={section.image} />}
              {/* Les paragraphes sont separes par une ligne vide dans la
                  donnee : on ne stocke pas de balises dans le corpus. */}
              {section.texte.split('\n\n').map((para, i) => (
                <p key={String(i)}>{para}</p>
              ))}
            </section>
          ))}
        </article>
      )}

      {/* LE TUTO DU CORPUS ET LE COURS PASSENT PAR LA MEME PAGE, depuis le
          1er octobre 2026 : le tuto (Acid House, Detroit Techno, ecrits
          depuis le livre scanne) remplace le texte du cours, mais garde ses
          schemas, ses machines et ses etapes. Voir CoursDuStyle.tsx. */}
      {panneau === 'cours' && <CoursDuStyle genreId={genre.id} tuto={tuto} />}

      {motDeLAuteur && (
        <blockquote className="pv-mot" style={{ '--pv-hue': famille.hue } as React.CSSProperties}>
          <span className="pv-mot-titre">{t.motDeLAuteur}</span>
          {motDeLAuteur}
          <span className="pv-mot-signe">Mika</span>
        </blockquote>
      )}

      {/* CONTRIBUER, SOUS LA LISTE ET NULLE PART AILLEURS.

          TOUT CECI EXISTAIT DEJA et n'etait branche que sur l'ancienne vue en
          trois dimensions : une table de propositions, un formulaire, des
          votes, une page de moderation. Depuis que Parcourir est la page
          d'accueil, ce mecanisme etait devenu inatteignable. Il n'y avait rien
          a inventer, il y avait a rebrancher.

          SOUS LA LISTE, ET PAS DANS L'EN-TETE NI DANS LE PROFIL. C'est en
          finissant de lire les morceaux d'un genre qu'on se dit « il en manque
          un » ou « celle-la n'a rien a faire ici ». Un bouton dans la barre du
          haut poserait la question avant qu'on ait vu la liste ; un bouton
          dans le profil la poserait une fois qu'on l'a oubliee.

          LE DERNIER MOT RESTE A MIKA. Les votes classent les propositions, ils
          ne modifient pas le corpus : une proposition acceptee est reportee a
          la main, avec ses sources. C'est ecrit dans la page A propos et cela
          ne change pas ici. */}
      {tracks.length > 0 && (
        <ContributeActions
          genreId={genre.id}
          genreLabel={genre.label}
          filiationDebattue={genre.confidence === 'debated'}
        />
      )}

      {TOP_30_STYLES.has(genre.id) && <MotifTexteBloc genreId={genre.id} label={genre.label} />}

      {(() => {
        const cible = genre.label.toLowerCase();
        const fam = famille.label.toLowerCase();
        const fests = LIEUX_ET_FESTIVALS.filter(
          (l) =>
            l.type === 'festival' &&
            !l.inactif &&
            l.styles.some((s) => s.toLowerCase() === cible || s.toLowerCase() === fam)
        )
          .sort((a, b) => b.capacite - a.capacite)
          .slice(0, 6);
        if (fests.length === 0) return null;
        return (
          <section className="pv-festivals-lies">
            <h3 className="pv-motif-titre">{t.styleFestivalsTitre}</h3>
            <ul>
              {fests.map((f) => (
                <li key={f.id}>
                  <a href={cheminDansLangue(`/festivals/${f.id}/`, langue)}>{f.nom}</a> ({f.ville[langue]},{' '}
                  {f.prochaineEdition?.debut ? f.prochaineEdition.debut.slice(0, 4) : t.dateAVenir})
                </li>
              ))}
            </ul>
            <p>
              <a href={cheminDansLangue('/soirees/', langue)}>{t.styleSoireesLien}</a>
            </p>
          </section>
        );
      })()}

      {/* CE QUE LA COMMUNAUTE A DEPOSE DANS CE STYLE.

          SOUS les morceaux et dans sa propre section, jamais melange. La
          liste du dessus est une selection : elle dit ce qu'il faut avoir
          entendu pour comprendre le genre, et elle a ete pesee. Celle-ci dit
          ce que des gens y posent aujourd'hui. Les confondre ferait perdre a
          la premiere ce qui fait sa valeur. */}
      <SetsDuGenre genreId={genre.id} />

      {enCours && <p className="pv-sr" role="status">{t.lectureEnCours}</p>}
    </>
  );
}

/* --- Les sets deposes dans ce genre --------------------------------------- */

//ms comment : Mixes of the members in this style
function SetsDuGenre({ genreId }: { genreId: string }) {
  //ms comment : Mixtapes read from the database
  const [sets, setSets] = useState<SetDJ[]>([]);

  //ms comment : Reads those mixes
  useEffect(() => {
    if (!contributionsActives) return;
    let vivant = true;
    void setsDunGenre(genreId).then((s) => {
      if (vivant) setSets(s);
    });
    return () => {
      vivant = false;
    };
  }, [genreId]);

  /* RIEN DU TOUT PLUTOT QU'UNE SECTION VIDE. Sur 219 genres, la plupart
     n'auront aucun set pendant longtemps : un titre suivi de « aucun set »
     repete deux cents fois se lit comme une panne, pas comme une invitation. */
  if (sets.length === 0) return null;

  return (
    <section className="pv-communaute">
      <h3 className="pv-titre-liste">{t.mixtapesDeLaCommunaute}</h3>
      <ul className="pv-sets">
        {sets.map((s) => (
          <li key={s.id}>
            <a className="pv-set" href={ancreDuSet(s)}>
              <span className="pv-set-titre">{s.titre}</span>
              <span className="pv-set-detail">
                {s.artiste_nom ?? t.artisteSansNom}
                {s.duree_s ? ` · ${mmss(s.duree_s)}` : ''}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

