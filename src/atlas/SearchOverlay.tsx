/* Recherche ÉTENDUE (ADR-045) : genres, ARTISTES, TITRES et LABELS de
   disque. Trouver « Warp » ou « R&S » et voir tous les tracks du corpus sur
   ce label, c'est ce qui transforme l'atlas en outil.

   Résultats groupés par type. Un clic sur un artiste ou un label ouvre la
   liste de ses tracks présents dans le corpus, avec le genre de chacun :
   la rangée ouvre le lecteur sur ce genre, la pastille de genre vole vers
   la carte. Les labels viennent des données de sortie Discogs ; un track
   sans sortie relevée n'apparaît pas côté labels, on n'invente rien. */

import { useEffect, useMemo, useRef, useState } from 'react';
import { FAMILIES, STRUCTURES } from './structures.ts';
import './search.css';
import { langue, t } from '../langue/langue.ts';
import { chercherArtistes, type ArtisteTrouve } from '../lib/styles-dartiste.ts';
import { labelsPourRecherche, nomDuPays, type EntreeLabel } from '../lib/labels.ts';
import { LogoLabel } from './LogoLabel.tsx';
import INDEX_LABELS from '../data/labels-index.json';

//ms comment : What this component receives
interface Props {
  //ms comment : Opens the page of a style
  onPick: (familyIndex: number, genreLocal: number) => void;
  /** Ouvre le lecteur sur le genre d'un track trouvé. */
  //ms comment : Opens the player on the style of a track
  onListen: (familyIndex: number, genreLocal: number) => void;
  //ms comment : Called when the window closes
  onClose: () => void;
  /** Ouvre une FAMILLE (la pastille « House » tout court d'un artiste). A
      defaut, on ouvre son premier genre, ce que fait l'atlas. */
  //ms comment : Opens a family
  onFamille?: (familyIndex: number) => void;
}

//ms comment : Text without accents nor capital letters
const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

//ms comment : A style that can be found
interface GenreEntry {
  /* L'IDENTIFIANT DU CORPUS, PORTE JUSQU'ICI. La recherche travaillait sur des
     positions, famille et rang dans la famille, ce qui suffisait tant qu'elle
     ne parlait qu'a l'atlas. L'index des artistes moissonnes, lui, nomme les
     genres par leur identifiant : il faut donc pouvoir passer de l'un a
     l'autre, et c'est le corpus qui porte le lien. */
  //ms comment : Unique identifier
  id: string;
  //ms comment : Position of the family in the list
  familyIndex: number;
  //ms comment : Position of the style inside its family
  genreLocal: number;
  //ms comment : Name shown
  label: string;
  //ms comment : Name of the family
  familyLabel: string;
  //ms comment : Colour, as a hue angle
  hue: number;
  //ms comment : Other names of the style
  aliases: readonly string[];
  //ms comment : All the words that lead to it
  haystack: string;
  //ms comment : True for a main style
  major: boolean;
}

//ms comment : A track that can be found
interface TrackEntry {
  //ms comment : Position of the family in the list
  familyIndex: number;
  //ms comment : Position of the style inside its family
  genreLocal: number;
  //ms comment : Name of the style
  genreLabel: string;
  //ms comment : Name of the family
  familyLabel: string;
  //ms comment : Colour, as a hue angle
  hue: number;
  //ms comment : Artist name
  artist: string;
  //ms comment : Title
  title: string;
  //ms comment : Year
  year: number | null;
  //ms comment : Label that released it
  releaseLabel: string | null;
  /* L'IDENTIFIANT VIDÉO IDENTIFIE LE MORCEAU, pas le couple titre-artiste.
     C'est lui qui permet de savoir qu'un même morceau est revendiqué par
     plusieurs genres : les charnières du corpus. */
  //ms comment : YouTube video identifier
  videoId: string;
  //ms comment : Artist, reduced to compare
  fArtist: string;
  //ms comment : Title, reduced to compare
  fTitle: string;
  //ms comment : Label, reduced to compare
  fLabel: string;
}

//ms comment : Everything that can be found
interface Index {
  //ms comment : Styles
  genres: GenreEntry[];
  //ms comment : Tracks
  tracks: TrackEntry[];
  //ms comment : Artists
  artists: Map<string, { name: string; tracks: TrackEntry[] }>;
  //ms comment : Labels
  labels: Map<string, { name: string; tracks: TrackEntry[] }>;
  /** Toutes les entrées d'un même morceau, par identifiant vidéo. */
  //ms comment : The same track in several styles
  parVideo: Map<string, TrackEntry[]>;
}

//ms comment : Prepares everything that can be found
const buildIndex = (): Index => {
  const genres: GenreEntry[] = [];
  const tracks: TrackEntry[] = [];
  const artists = new Map<string, { name: string; tracks: TrackEntry[] }>();
  const labels = new Map<string, { name: string; tracks: TrackEntry[] }>();

  FAMILIES.forEach((family, familyIndex) => {
    STRUCTURES[familyIndex]?.genres.forEach((genre, genreLocal) => {
      genres.push({
        id: genre.id,
        familyIndex,
        genreLocal,
        label: genre.label,
        familyLabel: family.label,
        hue: family.hue,
        aliases: genre.aliases,
        haystack: fold(`${genre.label} ${genre.aliases.join(' ')} ${family.label}`),
        major: genre.major
      });

      for (const t of genre.tracks) {
        const entry: TrackEntry = {
          familyIndex,
          genreLocal,
          genreLabel: genre.label,
          familyLabel: family.label,
          hue: family.hue,
          artist: t.artist,
          title: t.title,
          year: t.year ?? null,
          videoId: t.youtubeId,
          releaseLabel: t.release?.label ?? null,
          fArtist: fold(t.artist),
          fTitle: fold(t.title),
          fLabel: t.release?.label ? fold(t.release.label) : ''
        };
        tracks.push(entry);

        const aKey = entry.fArtist;
        if (!artists.has(aKey)) artists.set(aKey, { name: t.artist, tracks: [] });
        artists.get(aKey)?.tracks.push(entry);

        if (entry.releaseLabel && entry.fLabel) {
          if (!labels.has(entry.fLabel)) labels.set(entry.fLabel, { name: entry.releaseLabel, tracks: [] });
          labels.get(entry.fLabel)?.tracks.push(entry);
        }
      }
    });
  });
  /* Les charnières : un même enregistrement revendiqué par plusieurs genres.
     Le corpus les déclare en répétant l'identifiant vidéo, et c'est la seule
     façon de les retrouver. On les regroupe ici une fois pour toutes. */
  const parVideo = new Map<string, TrackEntry[]>();
  for (const t of tracks) {
    const l = parVideo.get(t.videoId);
    if (l) l.push(t);
    else parVideo.set(t.videoId, [t]);
  }

  return { genres, tracks, artists, labels, parVideo };
};

/* ─────────────────────────────────────────────────────────────────────────
   LA RECHERCHE TOLÈRE LES FAUTES, ET CHERCHE PARTOUT À LA FOIS.

   Elle était EXACTE : une sous-chaîne, dans un seul champ. « moroder feel
   love » ne trouvait rien, parce qu'aucun titre ne contient ces trois mots et
   que l'artiste n'était pas interrogé en même temps que le titre. Or c'est
   exactement ainsi qu'on cherche un morceau dont on ne se rappelle qu'à moitié.

   Trois règles, dans l'ordre où elles s'appliquent.

   1. LES MOTS SONT INDÉPENDANTS. La requête est découpée, et chaque mot doit
      se retrouver quelque part dans le titre OU dans l'artiste. L'ordre ne
      compte pas, ni le champ où le mot tombe.
   2. UNE FAUTE DE FRAPPE EST TOLÉRÉE. Distance d'édition de 1 à partir de
      quatre lettres, de 2 à partir de sept : « morodr » trouve Moroder,
      « techhno » trouve techno. En dessous de quatre lettres, aucune
      tolérance, sinon « the » trouverait la moitié du corpus.
   3. CE QUI COMMENCE PAR LA REQUÊTE PASSE DEVANT. Un préfixe est un signe
      d'intention plus fort qu'une occurrence au milieu d'un mot.
   ───────────────────────────────────────────────────────────────────────── */

/** Distance d'édition, bornée : au-delà de `max` on abandonne, c'est inutile
    de compter plus loin et cela coupe le coût sur les longues chaînes. */
//ms comment : Number of letters that differ between two words
const distance = (a: string, b: string, max: number): number => {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let precedente = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const courante = [i];
    let meilleur = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min(
        (courante[j - 1] ?? 0) + 1,
        (precedente[j] ?? 0) + 1,
        (precedente[j - 1] ?? 0) + cout
      );
      courante[j] = v;
      if (v < meilleur) meilleur = v;
    }
    if (meilleur > max) return max + 1;
    precedente = courante;
  }
  return precedente[b.length] ?? max + 1;
};

//ms comment : Number of wrong letters accepted in a word
const toleranceDe = (mot: string): number => (mot.length >= 7 ? 2 : mot.length >= 4 ? 1 : 0);

/** Un mot se retrouve-t-il dans ce texte, faute de frappe comprise ? Rend un
    score : 3 exact au début, 2 exact ailleurs, 1 approché, 0 absent. */
//ms comment : How well a word is found in a text, from 0 to 3
const motDans = (mot: string, texte: string): number => {
  if (texte.startsWith(mot)) return 3;
  if (texte.includes(mot)) return 2;
  const tol = toleranceDe(mot);
  if (tol === 0) return 0;
  for (const m of texte.split(' ')) {
    if (m.length === 0) continue;
    if (distance(mot, m, tol) <= tol) return 1;
  }
  return 0;
};

/** Score d'un morceau pour une requête découpée. Zéro si un mot manque. */
//ms comment : How well a track answers the search
const scoreTrack = (mots: string[], t: TrackEntry): number => {
  const champs = [t.fTitle, t.fArtist, t.fLabel];
  let total = 0;
  for (const mot of mots) {
    let meilleur = 0;
    for (let i = 0; i < champs.length; i += 1) {
      const s = motDans(mot, champs[i] ?? '');
      /* Le titre pèse plus que l'artiste, qui pèse plus que le label : on
         cherche un morceau, pas une discographie. */
      const pondere = s === 0 ? 0 : s * (i === 0 ? 1.2 : i === 1 ? 1 : 0.6);
      if (pondere > meilleur) meilleur = pondere;
    }
    if (meilleur === 0) return 0;
    total += meilleur;
  }
  return total;
};

/** Un item actionnable de la liste plate (le clavier navigue dessus). */
//ms comment : One line of the results
type Item =
  /* LA PAGE D'UN LABEL, EN PREMIER QUAND ON LE NOMME. Mika, le 1er octobre
     2026, en cherchant « F communications » : le resultat attendu en tete
     est le label lui-meme, sa fiche, et non ses morceaux un par un. Voir
     LabelPage.tsx. */
  | { type: 'labelPage'; entree: EntreeLabel }
  | { type: 'genre'; entry: GenreEntry; via: string | null }
  | { type: 'artist'; name: string; count: number; key: string }
  | { type: 'track'; entry: TrackEntry }
  | { type: 'label'; name: string; count: number; key: string }
  /* UN ARTISTE QUI N'EST PAS DANS LE CORPUS, ET SES STYLES.
     Les quatre types precedents interrogent ce que SONAA contient ; celui-ci
     interroge ce que SONAA a moissonne. Neuf mille noms que le corpus ne cite
     nulle part, avec les styles que leurs disques portent chez Discogs. */
  | { type: 'styles'; nom: string; genres: readonly string[]; source?: string };

//ms comment : The search window
export function SearchOverlay({ onPick, onListen, onClose, onFamille }: Props) {
  //ms comment : Everything that can be found, prepared once
  const index = useMemo(buildIndex, []);
  //ms comment : Text typed
  const [query, setQuery] = useState('');
  //ms comment : Line chosen with the keyboard
  const [cursor, setCursor] = useState(0);
  /** Vue de détail : la liste des tracks d'un artiste ou d'un label. */
  //ms comment : Artist or label opened, with all its tracks
  const [drill, setDrill] = useState<{ type: 'artist' | 'label'; key: string; name: string } | null>(null);
  /* L'INDEX DES ARTISTES ARRIVE APRES COUP, ET C'EST VOULU. Il pese 134 ko
     compresses : l'attendre retarderait les resultats du corpus, qui sont
     deja la. On affiche donc tout de suite ce qu'on sait, et les artistes
     moissonnes se posent au rendu suivant. */
  //ms comment : Artists found in the large list
  const [moissonnes, setMoissonnes] = useState<ArtisteTrouve[]>([]);
  //ms comment : Searches the large list of artists
  useEffect(() => {
    let vivant = true;
    if (drill) {
      setMoissonnes([]);
      return () => {
        vivant = false;
      };
    }
    void chercherArtistes(query).then((r) => {
      if (vivant) setMoissonnes(r);
    });
    return () => {
      vivant = false;
    };
  }, [query, drill]);
  //ms comment : The search field
  const inputRef = useRef<HTMLInputElement>(null);

  //ms comment : The lines of results
  const items = useMemo<Item[]>(() => {
    if (drill) {
      const source = drill.type === 'artist' ? index.artists : index.labels;
      const tracks = source.get(drill.key)?.tracks ?? [];
      return tracks.map((entry) => ({ type: 'track', entry }));
    }

    const q = fold(query);
    if (q.length === 0) {
      return index.genres
        .filter((e) => e.major)
        .slice(0, 8)
        .map((entry) => ({ type: 'genre', entry, via: null }) as Item);
    }

    const out: Item[] = [];

    out.push(...labelsPourRecherche(query, INDEX_LABELS as readonly EntreeLabel[]).map((entree) => ({ type: 'labelPage', entree }) as Item));

    // Genres : nom, alias, famille.
    const genreHits = index.genres
      .map((e) => {
        const label = fold(e.label);
        let s = -1;
        if (label === q) s = 100;
        else if (label.startsWith(q)) s = 80;
        else if (label.includes(q)) s = 60;
        let via: string | null = null;
        for (const alias of e.aliases) {
          const a = fold(alias);
          const as = a === q ? 70 : a.startsWith(q) ? 55 : a.includes(q) ? 40 : -1;
          if (as > s) {
            s = as;
            via = alias;
          }
        }
        if (s < 0 && e.haystack.includes(q)) {
          s = 20;
          via = e.familyLabel;
        }
        /* Faute de frappe sur le nom du genre : « techhno » trouve Techno. */
        if (s < 0 && motDans(q, label) > 0) {
          s = 15;
          via = null;
        }
        return s < 0 ? null : { e, s: s + (e.major ? 4 : 0), via };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.s - a.s)
      .slice(0, 5);
    out.push(...genreHits.map(({ e, via }) => ({ type: 'genre', entry: e, via }) as Item));

    // Artistes.
    const artistHits = [...index.artists.entries()]
      .filter(([k]) => motDans(q, k) > 0)
      .sort((a, b) => (a[0].startsWith(q) === b[0].startsWith(q) ? b[1].tracks.length - a[1].tracks.length : a[0].startsWith(q) ? -1 : 1))
      .slice(0, 4);
    out.push(
      ...artistHits.map(([key, v]) => ({ type: 'artist', name: v.name, count: v.tracks.length, key }) as Item)
    );

    /* LES ARTISTES MOISSONNES VIENNENT APRES CEUX DU CORPUS, et jamais en
       double : un nom que SONAA connait deja se lit mieux avec ses morceaux
       qu'avec une liste de styles. */
    const dejaLa = new Set(artistHits.map(([, v]) => fold(v.name)));
    out.push(
      ...moissonnes
        .filter((a) => !dejaLa.has(fold(a.nom)))
        .map((a) => ({ type: 'styles', nom: a.nom, genres: a.genres, ...(a.source ? { source: a.source } : {}) }) as Item)
    );

    /* Tracks : titre ET artiste ET label, tous les mots, fautes tolérées.
       On dédoublonne par identifiant vidéo : une charnière revendiquée par
       trois genres est UN morceau, pas trois résultats. */
    const mots = q.split(' ').filter((m) => m.length > 0);
    const vus = new Set<string>();
    const trackHits = index.tracks
      .map((t) => ({ t, s: scoreTrack(mots, t) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .filter((x) => {
        if (vus.has(x.t.videoId)) return false;
        vus.add(x.t.videoId);
        return true;
      })
      .slice(0, 8);
    out.push(...trackHits.map(({ t }) => ({ type: 'track', entry: t }) as Item));

    // Labels de disque.
    const labelHits = [...index.labels.entries()]
      .filter(([k]) => motDans(q, k) > 0)
      .sort((a, b) => b[1].tracks.length - a[1].tracks.length)
      .slice(0, 4);
    out.push(
      ...labelHits.map(([key, v]) => ({ type: 'label', name: v.name, count: v.tracks.length, key }) as Item)
    );

    return out;
  }, [index, query, drill, moissonnes]);

  //ms comment : Puts the keyboard in the field
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* ÉCHAP FERME, DANS TOUS LES CAS.

     Il ne fermait que si le focus se trouvait DANS la boîte : le gestionnaire
     vivait sur elle. Un clic dans la zone sombre, un champ qui perd le focus,
     et la touche ne répondait plus. On sort donc l'écoute sur la fenêtre :
     tant que la recherche est montée, Échap la ferme, d'où que vienne la
     frappe. */
  //ms comment : Escape goes back, then closes
  useEffect(() => {
    //ms comment : Reads the Escape key
    const surTouche = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      if (drill) setDrill(null);
      else onClose();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [drill, onClose]);

  //ms comment : Goes back to the first line after each search
  useEffect(() => {
    setCursor(0);
  }, [query, drill]);

  //ms comment : Opens a line
  const act = (item: Item | undefined): void => {
    if (!item) return;
    if (item.type === 'genre') {
      onPick(item.entry.familyIndex, item.entry.genreLocal);
      onClose();
      return;
    }
    if (item.type === 'labelPage') {
      window.location.hash = `#/labels/${item.entree.s}`;
      onClose();
      return;
    }
    if (item.type === 'track') {
      /* LA LIGNE D'UN MORCEAU NE MENE NULLE PART, ET C'EST VOULU.

         DEMANDE DE MIKA : « quand les gens cherchent une track, que ca dise
         c'est quoi le style, sans lancer la musique. Comme une enorme banque
         mais que du texte. »

         Avant, cliquer la ligne ouvrait le lecteur ET fermait la recherche.
         La musique ne partait pas, l'autoplay est a zero, mais on perdait ses
         resultats au premier clic : impossible de consulter une liste, de
         comparer deux morceaux, de remonter. Pour une banque de donnees, le
         geste le plus courant est de LIRE, pas de partir.

         La reponse cherchee, le genre, est deja ecrite sur la ligne. Il n'y a
         donc rien a ouvrir pour l'obtenir. Ceux qui veulent ecouter ont un
         bouton « Ecouter » explicite, et ceux qui veulent voir le genre sur la
         carte ont le nom du genre, cliquable. Deux sorties nommees valent
         mieux qu'une sortie involontaire. */
      return;
    }
    /* UN ARTISTE MOISSONNE N'A PAS DE DETAIL A OUVRIR. Ses styles sont ecrits
       sur la ligne et chacun est cliquable ; il n'y a rien derriere le nom,
       puisque le corpus ne contient aucun de ses morceaux. */
    if (item.type === 'styles') return;
    setDrill({ type: item.type, key: item.key, name: item.name });
  };

  //ms comment : Reads the arrows and Enter
  const onKeyDown = (event: React.KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      if (drill) setDrill(null);
      else onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor((c) => Math.min(items.length - 1, c + 1));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
      return;
    }
    /* ESPACE SUR UN CHAMP VIDE REFERME. Sur un champ qui contient du texte,
       il écrit une espace, ce qui est le comportement attendu de la touche et
       ne se discute pas : la fermeture ne vaut que sur le vide. */
    if (event.code === 'Space' && query.length === 0 && !drill) {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      act(items[cursor]);
    }
  };

  /* Rendu groupé : l'ordre plat des items suit l'ordre visuel, le clavier
     et la souris désignent donc la même chose. */
  const groups: { title: string; from: number; to: number }[] = [];
  if (!drill) {
    let i = 0;
    for (const type of ['labelPage', 'genre', 'artist', 'styles', 'track', 'label'] as const) {
      const from = i;
      while (i < items.length && items[i]?.type === type) i += 1;
      if (i > from) {
        groups.push({
          title:
            type === 'labelPage'
              ? t.rechercheLeLabel
              : type === 'genre'
              ? 'Genres'
              : type === 'artist'
                ? 'Artistes'
                : type === 'styles'
                  ? t.stylesDeCetArtiste
                  : type === 'track'
                    ? 'Tracks'
                    : 'Labels',
          from,
          to: i
        });
      }
    }
  }

  //ms comment : Draws a line
  const row = (item: Item, i: number) => {
    const active = i === cursor;
    if (item.type === 'labelPage') {
      const e = item.entree;
      return (
        <button
          role="option"
          aria-selected={active}
          data-active={active}
          className="search-hit search-hit-labelpage"
          onMouseEnter={() => setCursor(i)}
          onClick={() => act(item)}
        >
          {/* UNE LIGNE COMME LES AUTRES. Mika, le 3 octobre 2026 : « que tous
              les resultats soient ecrits de la meme maniere ». Le label etait
              une grande carte verte au-dessus des genres ; il prend la forme
              d'une ligne, son logo a la place de la pastille de couleur. */}
          <LogoLabel nom={e.n} url={e.l} taille="petit" />
          <span className="search-label">{e.n}</span>
          <span className="search-family">{[e.p ? nomDuPays(e.p, langue) : null, e.a, e.c > 0 ? t.labelResultat(e.c) : null].filter(Boolean).join(' · ')} ›</span>
        </button>
      );
    }
    if (item.type === 'genre') {
      return (
        <button
          role="option"
          aria-selected={active}
          data-active={active}
          className="search-hit"
          onMouseEnter={() => setCursor(i)}
          onClick={() => act(item)}
        >
          <span className="search-dot" style={{ '--teinte': item.entry.hue } as React.CSSProperties} aria-hidden="true" />
          <span className="search-label">{item.entry.label}</span>
          <span className="search-family">{item.entry.familyLabel}</span>
          {item.via && item.via !== item.entry.familyLabel && <span className="search-via">alias {item.via}</span>}
        </button>
      );
    }
    if (item.type === 'track') {
      /* LE GENRE EST LA RÉPONSE, DONC IL PASSE EN PREMIER.

         C'est la question qu'on vient poser au site : « ce morceau, c'est
         quoi ? ». Le titre et l'artiste ne servent qu'à confirmer qu'on parle
         bien du même morceau ; le genre, lui, est ce qu'on est venu chercher,
         et il était relégué en pastille au bout de la ligne.

         LES CHARNIÈRES SONT DITES, PAS CACHÉES. Un même enregistrement
         revendiqué par plusieurs genres est un fait du corpus, et c'est
         souvent le cas le plus intéressant : on affiche tous les genres qui le
         revendiquent, et on écrit que la scène ne tranche pas. Taire le
         désaccord donnerait une fausse certitude. */
      const jumeaux = index.parVideo.get(item.entry.videoId) ?? [item.entry];
      const charniere = jumeaux.length > 1;
      return (
        <button
          role="option"
          aria-selected={active}
          data-active={active}
          className="search-hit search-hit-track"
          onMouseEnter={() => setCursor(i)}
          onClick={() => act(item)}
        >
          <span className="search-track-tete">
            <span className="search-track-titre">{item.entry.title}</span>
            <span className="search-track-artiste">{item.entry.artist}</span>
          </span>

          <span className="search-track-genres">
            {jumeaux.map((j) => (
              <span
                key={`${j.familyIndex}-${j.genreLocal}`}
                className="search-track-genre"
                role="link"
                tabIndex={-1}
                title={`Voir ${j.genreLabel} sur la carte`}
                style={{ '--teinte': j.hue } as React.CSSProperties}
                onClick={(e) => {
                  e.stopPropagation();
                  onPick(j.familyIndex, j.genreLocal);
                  onClose();
                }}
              >
                {j.genreLabel}
                <span className="search-track-famille">{j.familyLabel}</span>
              </span>
            ))}
          </span>

          {charniere && (
            <span className="search-track-charniere">
              {t.genresLeRevendiquent(jumeaux.length)}
            </span>
          )}

          {(item.entry.year || item.entry.releaseLabel) && (
            <span className="search-track-sortie">
              {[item.entry.year, item.entry.releaseLabel].filter(Boolean).join(' · ')}
            </span>
          )}

          <span className="search-track-actions">
            <span
              className="search-track-bouton"
              role="link"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onListen(item.entry.familyIndex, item.entry.genreLocal);
                onClose();
              }}
            >
              {t.ecouterCourt}
            </span>
            <span
              className="search-track-bouton"
              role="link"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onPick(item.entry.familyIndex, item.entry.genreLocal);
                onClose();
              }}
            >
              {t.voirSurLaCarte}
            </span>
          </span>
        </button>
      );
    }
    /* UN ARTISTE MOISSONNE : SON NOM, ET SES STYLES CLIQUABLES.
     *
     * La ligne ne mene nulle part par elle-meme, parce qu'il n'y a rien au
     * bout : le corpus ne contient aucun morceau de cet artiste. Ce qu'elle
     * porte, ce sont ses styles, et chacun d'eux, lui, mene quelque part.
     * C'est la reponse a la question posee : « ce nom, c'est quel style ». */
    if (item.type === 'styles') {
      return (
        <div className="search-hit search-hit-styles" role="option" aria-selected={active}>
          {/* CE QUE C'EST SE LIT AVANT LE NOM : « Artiste », d'ou viennent
              les styles, et ce que fait une pastille. Meme carte que celle
              que Mika a validee dans Parcourir le 9 septembre 2026. */}
          <span className="search-artiste-etiquette">
            {t.artisteResultat}
            {item.source && item.source !== 'index'
              ? ` · ${t.selonSource(item.source === 'lastfm' ? 'Last.fm' : 'Discogs')}`
              : ''}
          </span>
          <span className="search-label search-artiste-nom">{item.nom}</span>
          <span className="search-artiste-sesstyles">{t.sesStyles}</span>
          {/* UN STYLE EST SOIT UN GENRE, SOIT UNE FAMILLE, et les deux
              s'ouvrent differemment. Discogs etiquette « House » tout court
              quatorze mille fois : ces occurrences-la designent la famille, et
              cliquer dessus doit mener a la famille, pas a un genre choisi au
              hasard dedans.

              DEFAUT VU A L'ECRAN AVANT CORRECTION : les pastilles de famille
              affichaient leur identifiant brut, « techno », « house », au
              milieu de vrais libelles, parce qu'on les cherchait uniquement
              parmi les genres. */}
          <span className="search-styles">
            {item.genres.map((id) => {
              const genre = index.genres.find((x) => x.id === id);
              if (genre) {
                return (
                  <button
                    key={id}
                    className="search-style-lien"
                    onClick={() => onPick(genre.familyIndex, genre.genreLocal)}
                  >
                    {genre.label}
                  </button>
                );
              }
              const iFamille = FAMILIES.findIndex((f) => f.id === id);
              if (iFamille < 0) return null;
              return (
                <button
                  key={id}
                  className="search-style-lien search-style-famille"
                  onClick={() => (onFamille ? onFamille(iFamille) : onPick(iFamille, 0))}
                >
                  {FAMILIES[iFamille]?.label ?? id}
                </button>
              );
            })}
          </span>
          <span className="search-artiste-aide">{t.toucherUnStyle}</span>
        </div>
      );
    }

    // artiste ou label : ouvre sa liste de tracks.
    return (
      <button
        role="option"
        aria-selected={active}
        data-active={active}
        className="search-hit"
        onMouseEnter={() => setCursor(i)}
        onClick={() => act(item)}
      >
        <span className="search-label">{item.name}</span>
        <span className="search-family">{t.labelResultat(item.count)} ›</span>
      </button>
    );
  };

  return (
    <div
      className="search"
      role="dialog"
      aria-modal="true"
      aria-label="Chercher"
      /* UN CLIC EN DEHORS DE LA BOÎTE REFERME. Le test porte sur la CIBLE du
         clic : si elle est le fond lui-même, le geste visait le vide. Un clic
         dans la boîte remonte jusqu'ici par propagation, et il ne doit rien
         fermer. */
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-box" onKeyDown={onKeyDown}>
        {drill ? (
          <div className="search-drill-head">
            <button className="search-back" onClick={() => setDrill(null)} aria-label={t.revenirRecherche}>
              ‹
            </button>
            <span className="search-drill-name">{drill.name}</span>
            <span className="search-family">{drill.type === 'artist' ? 'artiste' : 'label'}</span>
          </div>
        ) : (
          <input
            ref={inputRef}
            className="search-input"
            type="search"
            value={query}
            placeholder="Genre, artiste, track ou label"
            aria-label={t.chercherGenreArtisteTrackLabel}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}

        <ul className="search-results" role="listbox">
          {/* RIEN TROUVÉ N'EST PAS UNE FIN, C'EST UNE OCCASION.

              Le corpus tient 1763 morceaux. Il en existe des millions : la
              recherche qui ne trouve rien est donc le cas LE PLUS FRÉQUENT, pas
              l'exception. « Rien ne correspond » traitait ce cas comme un échec
              du visiteur, alors que c'est une limite de l'atlas, et que la
              personne qui cherche connaît peut-être la réponse qui manque.

              On lui dit donc l'état des choses et on lui tend le stylo. Le
              texte cherché est mis de côté : quand elle ouvrira une fiche de
              genre, la proposition sera déjà remplie. */}
          {items.length === 0 && query.trim().length > 0 && (
            <li className="search-vide">
              <p className="search-vide-titre">{t.morceauPasDansAtlas}</p>
              <p className="search-vide-texte">
                {t.tuSaisDansQuelGenre}
              </p>
              <button
                className="search-vide-bouton"
                onClick={() => {
                  try {
                    sessionStorage.setItem('sonaa-proposition-brouillon', query.trim());
                  } catch {
                    /* Navigation privée : la proposition partira vide, ce qui
                       reste mieux que de ne rien proposer du tout. */
                  }
                  setQuery('');
                }}
              >
                {t.choisirGenreEtProposer}
              </button>
              <p className="search-vide-aide">
                {t.chercheLeGenreCiDessus}
              </p>
            </li>
          )}
          {items.length === 0 && query.trim().length === 0 && (
            <li className="search-empty">{t.rienNeCorrespond}</li>
          )}
          {drill
            ? items.map((item, i) => <li key={i}>{row(item, i)}</li>)
            : groups.map((g) => (
                <li key={g.title} className="search-group">
                  <p className="search-group-title">{g.title}</p>
                  <ul>
                    {items.slice(g.from, g.to).map((item, k) => (
                      <li key={g.from + k}>{row(item, g.from + k)}</li>
                    ))}
                  </ul>
                </li>
              ))}
        </ul>

        <p className="search-hint">
          {drill
            ? 'La rangée ouvre le lecteur, la pastille de genre vole vers la carte. Échap pour revenir.'
            : 'Flèches pour choisir, Entrée pour ouvrir, Échap pour fermer.'}
        </p>
      </div>
    </div>
  );
}
