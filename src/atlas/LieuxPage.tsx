/* LA PAGE DES MEILLEURS CLUBS & BARS MUSICAUX (PAR VILLE), FESTIVALS (PAR PAYS,
 * 1 000+ PLACES) ET SALLES A LOUER (SEPAREES).
 *
 * Mika, le 3 novembre 2026 : « une page avec les meilleurs clubs et festivals
 * dans les villes que je propose pour les clubs et les festivals c'est par
 * Pays, faudra faire une recherche avec les meilleurs festivals electro avec
 * une capacite de plus de 1000 personnes et je voudrais aussi que tu fasses
 * une carte interactive mondiale ».
 *
 * Mika, le 6 novembre 2026 : « dans atlas sur la carte comme sur les tuiles je
 * veux qu'on puisse voir aussi les prochaines soirees qu'il y a par exemple
 * quand nous cliquons sur newspeak on voit les infos de cette salle mais aussi
 * les prochains events. Je veux qu'on separe les salles a louer des clubs. et
 * mettre en avant les clubs.. ou bar musicales ». */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Marker, type Map as CarteMapLibre } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { PiedDePage } from './PiedDePage.tsx';
import { creerCarte } from './fond-de-carte.ts';
import {
  LIEUX_ET_FESTIVALS,
  PAYS_LIEUX,
  VILLES_CLUBS,
  type LieuOuFestival,
} from '../data/lieux-et-festivals.ts';
import {
  ESPACES_A_LOUER,
  IDS_DEPLACES_VERS_ESPACES,
  estEspaceALouer,
} from '../data/espaces-a-louer.ts';
import { FicheLieuPage } from './FicheLieuPage.tsx';
import { Festivals2027Page } from './Festivals2027Page.tsx';
import type { FiltreFestivals2027 } from '../lib/festivals-2027-chemins.ts';
import { BandeStudio } from '../studio/BandeStudio.tsx';
import { ZONES_RA_PAR_VILLE, soireesPourLieu } from './soirees-du-lieu.ts';
import { agenda, ouJeSuis, type OuJeSuis, type Soiree } from '../lib/agenda.ts';
import { quandEnLettres } from '../lib/date-soiree.ts';
import { fenetreDe } from '../lib/fenetre-agenda.ts';
import { instagramEnPlusDuSite, siteEstInstagram } from '../lib/instagram-lieux.ts';
import { chargerLieuxDecouverts, lienDecouvert } from '../lib/lieux-decouverts.ts';
import { sansDoublons } from '../lib/sans-doublons.ts';
import { soireesManuelles } from '../lib/soirees-manuelles.ts';
import { parametreDuLien, useParametreDuLien } from '../lib/parametre.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import {
  heureLocale,
  noterVilleDeSession,
  toutesLesVilles,
  villeDattache,
  villeDeSession,
  villeDuLien,
  type Ville,
} from '../lib/villes.ts';
import { langue, t } from '../langue/langue.ts';
import './credits.css';
import './lieux.css';

//ms comment : Kind of place shown
type FiltreType = 'tout' | 'club' | 'festival' | 'salle' | 'location';
/** Ce que le sous-menu de la barre sait demander : #/clubs?type=salle. */
//ms comment : Kinds the menu can ask for
const TYPES_DU_LIEN = ['club', 'festival', 'salle', 'location'] as const;
//ms comment : Part of the world shown on the map
type ZoneCarte = 'atlantique' | 'amerique' | 'europe' | 'monde';
//ms comment : Sort order for club rankings
type TriClubs = 'selection' | 'soirees' | 'capacite';

//ms comment : Way of writing dates and numbers
const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';

/* Les clubs, salles et festivals, plus les espaces a louer (28 novembre 2026).
   Un lieu deplace vers les espaces a louer n'apparait qu'une fois. */
//ms comment : Every place: clubs, venues, festivals and spaces for rent
const LIEUX: readonly LieuOuFestival[] = [
  ...LIEUX_ET_FESTIVALS.filter((l) => !IDS_DEPLACES_VERS_ESPACES.has(l.id)),
  ...ESPACES_A_LOUER,
];
//ms comment : Editorial index preserving the curated order of LIEUX
const ORDRE_EDITORIAL = new Map<string, number>(LIEUX.map((l, i) => [l.id, i]));

/* Une salle de spectacle : estSalle, mais pas un espace a louer. */
//ms comment : Whether a place is a concert hall
const estSalleDeSpectacle = (l: LieuOuFestival): boolean =>
  l.type === 'club' && Boolean(l.estSalle) && !estEspaceALouer(l);

/* Cadrages sur les grandes regions et sur toute la planete :
   couvre de la Californie et du Chili jusqu'a l'Afrique du Sud, la Scandinavie,
   l'Asie, l'Australie et la Nouvelle-Zelande. */
//ms comment : Frame of each part of the world
const CADRES_ZONES: Record<ZoneCarte, [[number, number], [number, number]]> = {
  atlantique: [
    [-99.5, 20.0],
    [25.5, 53.5],
  ],
  amerique: [
    [-123.5, 19.0],
    [-63.0, 51.5],
  ],
  europe: [
    [-9.8, 35.5],
    [34.0, 62.5],
  ],
  monde: [
    [-126.0, -42.5],
    [176.5, 67.5],
  ],
};

/* La prochaine edition annoncee ne s'affiche que tant qu'elle n'est pas
   passee : au lendemain de sa fin, la fiche retombe sur son mois habituel. */
//ms comment : Date of today
const AUJOURDHUI_ISO = new Date().toISOString().slice(0, 10);
//ms comment : Whether the next edition is still to come
const editionAVenir = (lieu: LieuOuFestival): boolean =>
  Boolean(lieu.prochaineEdition && lieu.prochaineEdition.fin >= AUJOURDHUI_ISO);

//ms comment : Text without accents nor capital letters
const normaliser = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

//ms comment : City of the address, empty when it has no club
const trouverSlugVilleClub = (slug: string | null | undefined): string => {
  if (!slug) return '';
  return VILLES_CLUBS.some((v) => v.slug === slug) ? slug : '';
};

//ms comment : Suburbs, and the city they belong to
const BANLIEUES_VERS_VILLE: Record<string, string> = {
  laval: 'montreal-ca',
  longueuil: 'montreal-ca',
  brossard: 'montreal-ca',
  terrebonne: 'montreal-ca',
  repentigny: 'montreal-ca',
  blainville: 'montreal-ca',
  boucherville: 'montreal-ca',
  dorval: 'montreal-ca',
  verdun: 'montreal-ca',
  lachine: 'montreal-ca',
  lasalle: 'montreal-ca',
  mississauga: 'toronto-ca',
  brampton: 'toronto-ca',
  markham: 'toronto-ca',
  oakville: 'toronto-ca',
  lattes: 'montpellier-fr',
  perols: 'montpellier-fr',
  'castelnau-le-lez': 'montpellier-fr',
  'saint-jean-de-vedas': 'montpellier-fr',
  'la grande-motte': 'montpellier-fr',
  sete: 'montpellier-fr',
  nimes: 'montpellier-fr',
  badalona: 'barcelone-es',
  'hospitalet de llobregat': 'barcelone-es',
  "l'hospitalet de llobregat": 'barcelone-es',
  viladecans: 'barcelone-es',
  'el prat de llobregat': 'barcelone-es',
  montreuil: 'paris-fr',
  'saint-denis': 'paris-fr',
  pantin: 'paris-fr',
  'boulogne-billancourt': 'paris-fr',
  nanterre: 'paris-fr',
  /* les banlieues des cinq villes entrees le 12 novembre 2026 (ADR-118) */
  villeurbanne: 'lyon-fr',
  'vaulx-en-velin': 'lyon-fr',
  venissieux: 'lyon-fr',
  'aix-en-provence': 'marseille-fr',
  aubagne: 'marseille-fr',
  ixelles: 'bruxelles-be',
  schaerbeek: 'bruxelles-be',
  anderlecht: 'bruxelles-be',
  molenbeek: 'bruxelles-be',
  'saint-gilles': 'bruxelles-be',
  'miami beach': 'miami-us',
  'north miami': 'miami-us',
  hialeah: 'miami-us',
  getafe: 'madrid-es',
  alcobendas: 'madrid-es',
};

//ms comment : City guessed from the time zone
const FUSEAU_VERS_VILLE: Record<string, string> = {
  'America/Montreal': 'montreal-ca',
  'America/Toronto': langue === 'fr' ? 'montreal-ca' : 'toronto-ca',
  'America/New_York': 'newyork-us',
  'America/Chicago': 'chicago-us',
  'America/Los_Angeles': 'losangeles-us',
  'America/Mexico_City': 'mexico-mx',
  'America/Sao_Paulo': 'saopaulo-br',
  'Europe/Paris': 'paris-fr',
  'Europe/Madrid': 'barcelone-es',
  'Europe/Berlin': 'berlin-de',
  'Europe/London': 'londres-gb',
  'Europe/Amsterdam': 'amsterdam-nl',
  'Europe/Brussels': 'bruxelles-be',
  'Asia/Tokyo': 'tokyo-jp',
};

//ms comment : Guesses where the visitor is, and tries again when it fails
async function ouJeSuisAvecSecours(): Promise<OuJeSuis> {
  const premier = await ouJeSuis();
  if (premier.ville || premier.pays || premier.zone) return premier;
  try {
    const r = await fetch('https://get.geojs.io/v1/ip/geo.json');
    if (!r.ok) return premier;
    const j = (await r.json()) as { city?: string; country_code?: string };
    return {
      ville: typeof j.city === 'string' && j.city ? j.city : null,
      pays: typeof j.country_code === 'string' && j.country_code ? j.country_code : null,
      zone: null,
    };
  } catch {
    return premier;
  }
}

//ms comment : City that matches the guess
const devinerSlugDepuisIp = (
  ou: OuJeSuis,
  villesActives: readonly { slug: string; ra_area_id: number | null }[]
): string => {
  if (ou.zone?.id != null) {
    const parZone = villesActives.find((v) => v.ra_area_id === ou.zone?.id);
    const slugZone = trouverSlugVilleClub(parZone?.slug);
    if (slugZone) return slugZone;
  }
  const candidats = [ou.ville, ou.zone?.nom].filter((x): x is string => Boolean(x));
  for (const brut of candidats) {
    const n = normaliser(brut.trim());
    if (!n) continue;
    const banlieue = BANLIEUES_VERS_VILLE[n];
    if (banlieue) return banlieue;
    const exacte = VILLES_CLUBS.find(
      (v) =>
        normaliser(v.nom.fr) === n ||
        normaliser(v.nom.en) === n ||
        v.slug === n ||
        v.slug.startsWith(`${n}-`)
    );
    if (exacte) return exacte.slug;
    const partielle = VILLES_CLUBS.find(
      (v) => normaliser(v.nom.fr).includes(n) || normaliser(v.nom.en).includes(n)
    );
    if (partielle) return partielle.slug;
  }
  const fuseau = (() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return '';
    }
  })();
  if (ou.pays) {
    const code = ou.pays.toUpperCase();
    const parFuseau = fuseau ? FUSEAU_VERS_VILLE[fuseau] : undefined;
    if (parFuseau && VILLES_CLUBS.find((v) => v.slug === parFuseau)?.paysCode === code) {
      return parFuseau;
    }
    const duPays = VILLES_CLUBS.find((v) => v.paysCode === code);
    if (duPays) return duPays.slug;
  }
  if (fuseau && FUSEAU_VERS_VILLE[fuseau]) {
    return FUSEAU_VERS_VILLE[fuseau];
  }
  return '';
};

/* Taille d'une salle a louer selon sa capacite : colore son marqueur en mode salles.
   Capacite 0 = non publiee, le marqueur reste gris. */
//ms comment : Size of a space for rent, null when unknown
const tailleSalle = (capacite: number): 'petite' | 'moyenne' | 'grande' | null => {
  if (!capacite) return null;
  if (capacite < 500) return 'petite';
  if (capacite < 2000) return 'moyenne';
  return 'grande';
};

//ms comment : Whether a place passes the filter
const correspondAuFiltreType = (lieu: LieuOuFestival, filtre: FiltreType): boolean => {
  if (filtre === 'tout') return true;
  if (filtre === 'festival') return lieu.type === 'festival';
  if (filtre === 'location') return estEspaceALouer(lieu);
  if (filtre === 'salle') return estSalleDeSpectacle(lieu);
  return lieu.type === 'club' && !lieu.estSalle;
};

/* LE COMPTE INSTAGRAM DU LIEU (5 decembre 2026), a cote du site officiel :
   beaucoup de soirees ne sont annoncees que la. Rien quand le site officiel
   est deja la page Instagram, ou quand aucun compte n'est connu. */
//ms comment : Link to the Instagram account of a place
function LienInstagram({ lieu, className }: { readonly lieu: LieuOuFestival; readonly className: string }) {
  const adresse = instagramEnPlusDuSite(lieu);
  if (!adresse) return null;
  return (
    <a className={className} href={adresse} target="_blank" rel="noreferrer noopener">
      {t.lieuInstagram}
    </a>
  );
}

const MOIS_FESTIVALS: readonly { code: string; fr: string; en: string; mots: readonly string[] }[] = [
  { code: '01', fr: 'Janvier', en: 'January', mots: ['janvier', 'january'] },
  { code: '02', fr: 'Février', en: 'February', mots: ['fevrier', 'february'] },
  { code: '03', fr: 'Mars', en: 'March', mots: ['mars', 'march'] },
  { code: '04', fr: 'Avril', en: 'April', mots: ['avril', 'april'] },
  { code: '05', fr: 'Mai', en: 'May', mots: ['mai', 'may'] },
  { code: '06', fr: 'Juin', en: 'June', mots: ['juin', 'june'] },
  { code: '07', fr: 'Juillet', en: 'July', mots: ['juillet', 'july'] },
  { code: '08', fr: 'Août', en: 'August', mots: ['aout', 'august'] },
  { code: '09', fr: 'Septembre', en: 'September', mots: ['septembre', 'september'] },
  { code: '10', fr: 'Octobre', en: 'October', mots: ['octobre', 'october'] },
  { code: '11', fr: 'Novembre', en: 'November', mots: ['novembre', 'november'] },
  { code: '12', fr: 'Décembre', en: 'December', mots: ['decembre', 'december'] },
];

//ms comment : True when a festival happens in the chosen month
function correspondAuMois(lieu: LieuOuFestival, moisCode: string): boolean {
  if (!moisCode) return true;
  if (lieu.prochaineEdition?.debut.slice(5, 7) === moisCode) return true;
  if (lieu.prochaineEdition?.fin.slice(5, 7) === moisCode) return true;
  const info = MOIS_FESTIVALS.find((m) => m.code === moisCode);
  if (!info) return true;
  const texte = normaliser(`${lieu.mois?.fr ?? ''} ${lieu.mois?.en ?? ''}`);
  return info.mots.some((mot) => texte.includes(mot));
}

//ms comment : Reads the requested single club or festival from the current hash URL
function lireLieuDuHash(hash: string): LieuOuFestival | null {
  const i = hash.indexOf('?');
  if (i < 0) return null;
  const q = new URLSearchParams(hash.slice(i + 1));
  const id = q.get('festival') ?? q.get('lieu');
  return id ? (LIEUX.find((l) => l.id === id) ?? null) : null;
}

//ms comment : Builds the in-app hash link pointing to a venue or festival dedicated page
function lienFicheLieu(lieu: LieuOuFestival): string | null {
  if (lieu.decouvert || estEspaceALouer(lieu)) return null;
  if (lieu.type === 'festival') return `#/clubs?festival=${lieu.id}`;
  if (lieu.villeSlug) return `#/clubs?city=${lieu.villeSlug}&lieu=${lieu.id}`;
  return null;
}

//ms comment : Reads a 2027 festival country or month filter from the hash query string
function lireFiltre2027DuHash(hash: string): FiltreFestivals2027 | null {
  const q = new URLSearchParams(hash.split('?')[1] ?? '');
  const pays = q.get('pays2027');
  if (pays && /^[A-Z]{2}$/.test(pays)) return { genre: 'pays', code: pays };
  const mois = q.get('mois2027');
  if (mois && /^\d{4}-\d{2}$/.test(mois)) return { genre: 'mois', mois };
  return null;
}

//ms comment : Wrapper rendering a dedicated page for a single venue/festival, 2027 slice, or the full Atlas otherwise
export function LieuxPage() {
  //ms comment : Single venue or festival targeted by the current URL
  const [lieuDedie, setLieuDedie] = useState<LieuOuFestival | null>(() => lireLieuDuHash(window.location.hash));
  //ms comment : 2027 festival country or month filter targeted by the current URL
  const [filtre2027, setFiltre2027] = useState<FiltreFestivals2027 | null>(() => lireFiltre2027DuHash(window.location.hash));

  //ms comment : Keeps dedicated page in sync with hash navigation
  useEffect(() => {
    const suivre = (): void => {
      setLieuDedie(lireLieuDuHash(window.location.hash));
      setFiltre2027(lireFiltre2027DuHash(window.location.hash));
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  if (lieuDedie) return <FicheLieuPage lieu={lieuDedie} tousLieux={LIEUX} />;
  if (filtre2027) return <Festivals2027Page filtre={filtre2027} />;
  return <AtlasLieux />;
}

//ms comment : The full Atlas page with interactive map, filters and rankings
function AtlasLieux() {
  //ms comment : Kind of place chosen
  const [filtreType, setFiltreType] = useState<FiltreType>(() => parametreDuLien('type', TYPES_DU_LIEN) ?? 'tout');
  //ms comment : Part of the world shown
  const [zoneCarte, setZoneCarte] = useState<ZoneCarte>(() =>
    parametreDuLien('type', TYPES_DU_LIEN) === 'festival' && !villeDuLien() ? 'monde' : 'atlantique'
  );
  /* LA CARTE EN PLEIN ECRAN, au telephone (14 novembre 2026) : comme une
     application de cartes, elle prend tout l'ecran le temps de chercher, et
     la page ne defile pas dessous. */
  //ms comment : True when the map fills the phone
  const [carteEnGrand, setCarteEnGrand] = useState(false);
  //ms comment : Country chosen
  const [paysActif, setPaysActif] = useState<string>('');
  //ms comment : City chosen
  const [villeActive, setVilleActive] = useState<string>(() => {
    const explicite = trouverSlugVilleClub(villeDuLien());
    if (explicite) return explicite;
    if (parametreDuLien('type', TYPES_DU_LIEN) === 'festival') return '';
    return trouverSlugVilleClub(villeDeSession());
  });
  //ms comment : Text searched
  const [requete, setRequete] = useState<string>('');
  //ms comment : Music style chosen
  const [styleActif, setStyleActif] = useState<string>('');
  //ms comment : Month chosen for festivals
  const [moisActif, setMoisActif] = useState<string>('');
  //ms comment : True when showing only places with upcoming nights (or 2027 dates for festivals)
  const [avecSoirees, setAvecSoirees] = useState<boolean>(false);
  //ms comment : Sort order of clubs within each city
  const [triClubs, setTriClubs] = useState<TriClubs>('selection');
  //ms comment : True when unverified raw public map venues are mixed into the Atlas
  const [inclureDecouverts, setInclureDecouverts] = useState<boolean>(false);
  //ms comment : Place chosen on the map
  const [selection, setSelection] = useState<LieuOuFestival | null>(null);
  /* LES SALLES DECOUVERTES SUR LES CARTES (13 decembre 2026) : ~2 000 fiches
     legeres chargees apres l'atlas fait main, sans le retarder. */
  //ms comment : Venues found on public maps, loaded after the page
  const [decouverts, setDecouverts] = useState<readonly LieuOuFestival[]>([]);
  //ms comment : Reads those venues
  useEffect(() => {
    let vivant = true;
    void chargerLieuxDecouverts().then((l) => {
      if (vivant) setDecouverts(l);
    });
    return () => {
      vivant = false;
    };
  }, []);
  //ms comment : Every place together (curated only by default, raw map finds on demand)
  const tousLieux = useMemo(
    () => (inclureDecouverts ? [...LIEUX, ...decouverts] : LIEUX),
    [inclureDecouverts, decouverts]
  );
  //ms comment : Part of the map that is seen
  const [cadreVisible, setCadreVisible] = useState<{
    ouest: number;
    sud: number;
    est: number;
    nord: number;
  } | null>(null);
  /* TOUT EST FERME AU DEPART, et le reste quand on change de ville.
     Mika, le 13 novembre 2026 : « ferme tous les accordeons dans atlas, en
     desktop et en mobile ». Six fiches s'ouvraient d'office au chargement,
     plus la premiere de chaque ville choisie : la liste commencait par une
     description au lieu d'un classement. Une fiche ne s'ouvre qu'au clic. */
  //ms comment : Places whose card is open
  const [lieuxOuverts, setLieuxOuverts] = useState<Set<string>>(() => new Set());
  //ms comment : Groups that are open
  const [groupesDeplies, setGroupesDeplies] = useState<Set<string>>(() => new Set());
  //ms comment : Events of each city
  const [soireesParVille, setSoireesParVille] = useState<Record<string, readonly Soiree[]>>({});
  //ms comment : Cities whose events are loading
  const [chargementParVille, setChargementParVille] = useState<Record<string, boolean>>({});
  //ms comment : Cities already asked
  const villesDemandeesRef = useRef<Set<string>>(new Set());
  //ms comment : Cities of the calendar, read once
  const villesSupabaseRef = useRef<Promise<Ville[]> | null>(null);
  //ms comment : True once the visitor has touched something
  const interactionUtilisateurRef = useRef<boolean>(false);

  //ms comment : Gives the cities of the calendar
  const obtenirVillesSupabase = useCallback((): Promise<Ville[]> => {
    if (!villesSupabaseRef.current) {
      villesSupabaseRef.current = toutesLesVilles().catch(() => []);
    }
    return villesSupabaseRef.current;
  }, []);

  //ms comment : Reads the events of a city
  const chargerSoireesVille = useCallback(
    (slugVille: string | undefined): void => {
      if (!slugVille || villesDemandeesRef.current.has(slugVille)) return;
      const config = ZONES_RA_PAR_VILLE[slugVille];
      if (!config) return;

      villesDemandeesRef.current.add(slugVille);
      setChargementParVille((prev) => ({ ...prev, [slugVille]: true }));

      const { du, au } = fenetreDe('suite', null, new Date());
      const promesseRa = agenda({ zone: config.zone, du, au, pages: 8 }).catch(() => null);
      const promesseManuelles = obtenirVillesSupabase()
        .then((villes) => {
          const v = villes.find((x) => x.slug === slugVille);
          return v ? soireesManuelles(v.id, du, au) : [];
        })
        .catch(() => []);

      void Promise.all([promesseRa, promesseManuelles]).then(([r, mains]) => {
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
        }));
        const tout = sansDoublons([...(r?.soirees ?? []), ...ajoutees], config.fuseau).sort((a, b) =>
          a.date.localeCompare(b.date)
        );
        setSoireesParVille((prev) => ({ ...prev, [slugVille]: tout }));
        setChargementParVille((prev) => ({ ...prev, [slugVille]: false }));
      });
    },
    [obtenirVillesSupabase]
  );

  //ms comment : Reads the events of the chosen city
  useEffect(() => {
    if (villeActive) {
      chargerSoireesVille(villeActive);
    }
  }, [villeActive, chargerSoireesVille]);

  //ms comment : Reads the events of the city of the chosen place
  useEffect(() => {
    if (selection?.villeSlug) {
      chargerSoireesVille(selection.villeSlug);
    }
  }, [selection, chargerSoireesVille]);

  //ms comment : Reads the events of the open places
  useEffect(() => {
    for (const id of lieuxOuverts) {
      const lieu = tousLieux.find((l) => l.id === id);
      if (lieu?.villeSlug) {
        chargerSoireesVille(lieu.villeSlug);
      }
    }
  }, [lieuxOuverts, chargerSoireesVille, tousLieux]);

  //ms comment : Opens or closes a place
  const basculerLieu = (id: string): void => {
    setLieuxOuverts((prev) => {
      const suivant = new Set(prev);
      if (suivant.has(id)) {
        suivant.delete(id);
      } else {
        suivant.add(id);
      }
      return suivant;
    });
  };

  //ms comment : Opens or closes a group
  const basculerGroupe = (cle: string): void => {
    setGroupesDeplies((prev) => {
      const suivant = new Set(prev);
      if (suivant.has(cle)) {
        suivant.delete(cle);
      } else {
        suivant.add(cle);
      }
      return suivant;
    });
  };

  //ms comment : The element that holds the map
  const cadreCarteRef = useRef<HTMLDivElement | null>(null);
  //ms comment : The map
  const carteRef = useRef<CarteMapLibre | null>(null);
  //ms comment : The marks on the map
  const marqueursRef = useRef<Map<string, { marker: Marker; bouton: HTMLButtonElement }>>(new Map());
  //ms comment : The block around the map
  const blocCarteRef = useRef<HTMLElement | null>(null);
  //ms comment : True while we move the map ourselves
  const mouvementProgrammatiqueRef = useRef<boolean>(false);

  //ms comment : Number of curated clubs
  const totalClubs = useMemo(
    () => LIEUX.filter((x) => x.type === 'club' && !x.estSalle).length,
    []
  );
  //ms comment : Number of concert halls
  const totalSalles = useMemo(
    () => LIEUX.filter(estSalleDeSpectacle).length,
    []
  );
  //ms comment : Number of festivals
  const totalFestivals = useMemo(
    () => LIEUX.filter((x) => x.type === 'festival').length,
    []
  );

  //ms comment : Countries by code
  const paysMap = useMemo(() => new Map(PAYS_LIEUX.map((p) => [p.code, p])), []);
  //ms comment : Cities by short name
  const villeMap = useMemo(() => new Map(VILLES_CLUBS.map((v) => [v.slug, v])), []);

  //ms comment : Keeps the active city aligned when navigating via hash links
  useEffect(() => {
    const suivre = (): void => {
      const explicite = trouverSlugVilleClub(villeDuLien());
      const type = parametreDuLien('type', TYPES_DU_LIEN);
      if (explicite) {
        interactionUtilisateurRef.current = true;
        setVilleActive(explicite);
      } else if (type === 'festival') {
        setVilleActive('');
      }
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  //ms comment : Updates the document title according to the active city or festival mode
  useEffect(() => {
    if (villeActive && filtreType !== 'festival') {
      const v = villeMap.get(villeActive);
      if (v) {
        const nb = LIEUX.filter((x) => x.type === 'club' && !estEspaceALouer(x) && !x.inactif && x.villeSlug === villeActive).length;
        poserTitrePage(t.clubsVilleTitreSeo(v.nom[langue], nb));
        return;
      }
    }
    if (filtreType === 'festival') {
      poserTitrePage(`${t.festivalsIndexTitre} · SONAA`);
      return;
    }
    poserTitrePage(`${t.clubsEtFestivalsTitre} · SONAA`);
  }, [villeActive, filtreType, villeMap]);

  //ms comment : Cities of the chosen country
  const villesFiltreesParPays = useMemo(
    () => (paysActif ? VILLES_CLUBS.filter((v) => v.paysCode === paysActif) : VILLES_CLUBS),
    [paysActif]
  );

  //ms comment : Music styles available across places, sorted by popularity
  const stylesDisponibles = useMemo(() => {
    const compte = new Map<string, number>();
    for (const l of tousLieux) {
      if (paysActif && l.paysCode !== paysActif) continue;
      if (villeActive && l.villeSlug !== villeActive) continue;
      for (const s of l.styles) {
        const nom = s.trim();
        if (!nom) continue;
        compte.set(nom, (compte.get(nom) ?? 0) + 1);
      }
    }
    return [...compte.entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], LOCALE))
      .slice(0, 40)
      .map(([nom]) => nom);
  }, [tousLieux, paysActif, villeActive]);

  /* Lieux correspondant a la recherche textuelle, au style et aux soirees (avant filtre type) :
     sert a calculer les vrais compteurs par categorie pour la ville/zone choisie. */
  const lieuxSelonCriteres = useMemo(() => {
    const q = normaliser(requete.trim());
    const qCompact = q.replace(/\b(and|et)\b/g, '').replace(/[\s\-'&.+]+/g, '');
    const styleNorm = styleActif ? normaliser(styleActif) : '';
    const aujourdhui = new Date().toISOString().slice(0, 10);
    return tousLieux.filter((l) => {
      if (styleNorm && !l.styles.some((s) => normaliser(s) === styleNorm)) return false;
      if (moisActif && l.type === 'festival' && !correspondAuMois(l, moisActif)) return false;
      if (avecSoirees) {
        if (l.type === 'festival') {
          if (!l.prochaineEdition || l.prochaineEdition.fin < aujourdhui) return false;
        } else {
          const slug = l.villeSlug ?? '';
          const deLaVille = slug ? soireesParVille[slug] : undefined;
          if (!deLaVille || soireesPourLieu(l, deLaVille).length === 0) return false;
        }
      }
      if (!q) return true;
      const pays = paysMap.get(l.paysCode);
      const texte = normaliser(
        [
          l.nom,
          l.ville.fr,
          l.ville.en,
          pays?.nom.fr ?? '',
          pays?.nom.en ?? '',
          ...l.styles,
          l.description.fr,
          l.description.en,
          estEspaceALouer(l) ? l.adresse : '',
          estEspaceALouer(l) ? t.lieuGenresEspace[l.genre] ?? '' : '',
        ].join(' ')
      );
      if (texte.includes(q)) return true;
      return (
        qCompact.length > 0 &&
        texte.replace(/\b(and|et)\b/g, '').replace(/[\s\-'&.+]+/g, '').includes(qCompact)
      );
    });
  }, [requete, styleActif, moisActif, avecSoirees, soireesParVille, paysMap, tousLieux]);

  /* Lieux correspondant au type (Tout / Clubs & bars / Festivals / Salles) et a la recherche textuelle :
     tous leurs marqueurs restent visibles sur la carte meme quand on zoome ou dezoome. */
  //ms comment : Places that pass the filter and the search, for the map
  const lieuxPourCarte = useMemo(
    () => lieuxSelonCriteres.filter((l) => correspondAuFiltreType(l, filtreType)),
    [lieuxSelonCriteres, filtreType]
  );

  //ms comment : Places in current geo scope (before type tab) for accurate tab counters
  const lieuxDansPorteeGeo = useMemo(() => {
    return lieuxSelonCriteres.filter((l) => {
      if (paysActif && l.paysCode !== paysActif) return false;
      if (villeActive && l.villeSlug !== villeActive) return false;
      if (cadreVisible) {
        if (
          l.longitude < cadreVisible.ouest ||
          l.longitude > cadreVisible.est ||
          l.latitude < cadreVisible.sud ||
          l.latitude > cadreVisible.nord
        ) {
          return false;
        }
      }
      return true;
    });
  }, [lieuxSelonCriteres, paysActif, villeActive, cadreVisible]);

  const compteClubs = useMemo(
    () => lieuxDansPorteeGeo.filter((x) => x.type === 'club' && !x.estSalle).length,
    [lieuxDansPorteeGeo]
  );
  const compteFestivals = useMemo(
    () => lieuxDansPorteeGeo.filter((x) => x.type === 'festival').length,
    [lieuxDansPorteeGeo]
  );
  const compteSalles = useMemo(
    () => lieuxDansPorteeGeo.filter(estSalleDeSpectacle).length,
    [lieuxDansPorteeGeo]
  );
  const compteEspaces = useMemo(
    () => lieuxDansPorteeGeo.filter(estEspaceALouer).length,
    [lieuxDansPorteeGeo]
  );

  //ms comment : Places of the list
  const lieuxFiltres = useMemo(
    () => lieuxDansPorteeGeo.filter((l) => correspondAuFiltreType(l, filtreType)),
    [lieuxDansPorteeGeo, filtreType]
  );

  //ms comment : Clubs grouped by city, ordered according to triClubs
  const clubsParVille = useMemo(() => {
    const clubsDedies = lieuxFiltres.filter((l) => l.type === 'club' && !l.estSalle);
    const comparer = (a: LieuOuFestival, b: LieuOuFestival): number => {
      const rangA = ORDRE_EDITORIAL.get(a.id) ?? Number.MAX_SAFE_INTEGER;
      const rangB = ORDRE_EDITORIAL.get(b.id) ?? Number.MAX_SAFE_INTEGER;
      if (triClubs === 'capacite') {
        return b.capacite - a.capacite || rangA - rangB;
      }
      if (triClubs === 'soirees') {
        const deLaVilleA = a.villeSlug ? soireesParVille[a.villeSlug] : undefined;
        const deLaVilleB = b.villeSlug ? soireesParVille[b.villeSlug] : undefined;
        const nA = deLaVilleA ? soireesPourLieu(a, deLaVilleA).length : 0;
        const nB = deLaVilleB ? soireesPourLieu(b, deLaVilleB).length : 0;
        return nB - nA || rangA - rangB;
      }
      return rangA - rangB;
    };
    return VILLES_CLUBS.map((ville) => ({
      ville,
      pays: paysMap.get(ville.paysCode),
      clubs: clubsDedies
        .filter((c) => c.villeSlug === ville.slug)
        .sort(comparer),
    })).filter((g) => g.clubs.length > 0);
  }, [lieuxFiltres, paysMap, triClubs, soireesParVille]);

  //ms comment : Concert halls grouped by city
  const sallesParVille = useMemo(() => {
    const sallesLocation = lieuxFiltres.filter(estSalleDeSpectacle);
    return VILLES_CLUBS.map((ville) => ({
      ville,
      pays: paysMap.get(ville.paysCode),
      salles: sallesLocation
        .filter((s) => s.villeSlug === ville.slug)
        .sort((a, b) => b.capacite - a.capacite),
    })).filter((g) => g.salles.length > 0);
  }, [lieuxFiltres, paysMap]);

  //ms comment : Spaces for rent grouped by city
  const espacesParVille = useMemo(() => {
    const espaces = lieuxFiltres.filter(estEspaceALouer);
    return VILLES_CLUBS.map((ville) => ({
      ville,
      pays: paysMap.get(ville.paysCode),
      espaces: espaces
        .filter((e) => e.villeSlug === ville.slug)
        .sort((a, b) => b.capacite - a.capacite || a.nom.localeCompare(b.nom, LOCALE)),
    })).filter((g) => g.espaces.length > 0);
  }, [lieuxFiltres, paysMap]);

  //ms comment : Festivals grouped by country
  const festivalsParPays = useMemo(() => {
    const festivals = lieuxFiltres.filter((l) => l.type === 'festival');
    return PAYS_LIEUX.map((pays) => ({
      pays,
      festivals: festivals
        .filter((f) => f.paysCode === pays.code)
        .sort((a, b) => b.capacite - a.capacite),
    })).filter((g) => g.festivals.length > 0);
  }, [lieuxFiltres]);

  /* Montage initial de la carte mondiale MapLibre. */
  //ms comment : Makes the map
  useEffect(() => {
    const conteneur = cadreCarteRef.current;
    if (!conteneur) return;

    let annule = false;
    let carte: CarteMapLibre | null = null;
    try {
      carte = creerCarte(conteneur, [20, 15], 1.2);
      carte.setRenderWorldCopies(false);
      carte.setMinZoom(0.35);
      mouvementProgrammatiqueRef.current = true;
      carte.once('moveend', () => {
        mouvementProgrammatiqueRef.current = false;
      });
      const vInit = VILLES_CLUBS.find((x) => x.slug === villeActive);
      if (vInit) {
        carte.jumpTo({ center: [vInit.longitude, vInit.latitude], zoom: 11.5 });
      } else if (zoneCarte === 'monde') {
        carte.fitBounds(CADRES_ZONES.monde, { padding: 28, duration: 0 });
      } else {
        carte.fitBounds(CADRES_ZONES.atlantique, { padding: 28, duration: 0 });
      }
      carte.on('moveend', (e: { originalEvent?: unknown }) => {
        if (mouvementProgrammatiqueRef.current || !carte || !e.originalEvent) return;
        interactionUtilisateurRef.current = true;
        const b = carte.getBounds();
        setPaysActif('');
        setVilleActive('');
        setCadreVisible({
          ouest: b.getWest(),
          sud: b.getSouth(),
          est: b.getEast(),
          nord: b.getNorth(),
        });
      });
      carteRef.current = carte;
    } catch {
      /* En environnement sans WebGL, la liste reste pleinement utilisable. */
      return;
    }

    return () => {
      annule = true;
      for (const { marker } of marqueursRef.current.values()) marker.remove();
      marqueursRef.current.clear();
      if (carte && !annule) {
        carte.remove();
      } else if (carte) {
        carte.remove();
      }
      carteRef.current = null;
    };
  }, []);

  /* Ville par defaut : si l'utilisateur n'a pas deja choisi une ville en lien ou en session,
     on verifie la ville d'attache de son profil puis on la devine par son adresse IP. */
  //ms comment : Opens the city of the visitor when none is chosen
  useEffect(() => {
    if (villeActive || filtreType === 'festival') return;
    let annule = false;

    void Promise.all([obtenirVillesSupabase(), villeDattache(), ouJeSuisAvecSecours()]).then(
      ([villesActives, idProfil, ou]) => {
        if (annule || interactionUtilisateurRef.current) return;
        const slugProfil = idProfil
          ? trouverSlugVilleClub(villesActives.find((v) => v.id === idProfil)?.slug)
          : '';
        const slugResolu = slugProfil || devinerSlugDepuisIp(ou, villesActives);
        if (!slugResolu) return;

        setVilleActive(slugResolu);
        const v = VILLES_CLUBS.find((x) => x.slug === slugResolu);
        if (v) {
          lancerMouvementCarte((c) => {
            c.flyTo({
              center: [v.longitude, v.latitude],
              zoom: 11.5,
              duration: 700,
              essential: true,
            });
          });
        }
      }
    );

    return () => {
      annule = true;
    };
  }, [obtenirVillesSupabase]);

  //ms comment : Stops the page from scrolling behind the large map
  useEffect(() => {
    document.body.style.overflow = carteEnGrand ? 'hidden' : '';
    /* MapLibre mesure son cadre a la creation : apres un changement de
       taille, il faut lui dire de remesurer, sinon la carte reste coupee. */
    const id = window.setTimeout(() => carteRef.current?.resize(), 60);
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = '';
    };
  }, [carteEnGrand]);

  /* Mise a jour des marqueurs : les salles a louer sont ajoutees d'abord en arriere-plan,
     puis les festivals et enfin les clubs et bars musicaux au premier plan. */
  //ms comment : Draws the marks again
  useEffect(() => {
    const carte = carteRef.current;
    if (!carte) return;

    for (const { marker } of marqueursRef.current.values()) marker.remove();
    marqueursRef.current.clear();

    const triesPourOrdre = [...lieuxPourCarte].sort((a, b) => {
      //ms comment : Order of the marks: the most important on top
      const poids = (x: LieuOuFestival): number =>
        estEspaceALouer(x) || x.decouvert ? 0.5 : x.estSalle ? 0 : x.type === 'festival' ? 1 : 2;
      return poids(a) - poids(b);
    });

    for (const lieu of triesPourOrdre) {
      const taille = lieu.estSalle ? tailleSalle(lieu.capacite) : null;
      const classePin =
        lieu.type === 'festival'
          ? 'lx-pin-festival'
          : estEspaceALouer(lieu)
            ? 'lx-pin-espace'
            : lieu.estSalle
              ? `lx-pin-salle${taille ? ` lx-pin-salle-${taille}` : ''}`
              : `lx-pin-club${lieu.decouvert ? ' lx-pin-decouvert' : ''}`;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `lx-pin ${classePin}`;
      el.setAttribute('aria-label', `${lieu.nom} (${lieu.ville[langue]})`);
      el.title = `${lieu.nom} · ${lieu.ville[langue]}`;

      const point = document.createElement('span');
      point.className = 'lx-pin-coeur';
      el.appendChild(point);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setSelection(lieu);
      });

      const marker = new Marker({ element: el, anchor: 'center' })
        .setLngLat([lieu.longitude, lieu.latitude])
        .addTo(carte);
      marqueursRef.current.set(lieu.id, { marker, bouton: el });
    }
  }, [lieuxPourCarte]);

  /* Surbrillance du marqueur selectionne. */
  //ms comment : Lights the mark of the chosen place
  useEffect(() => {
    for (const [id, { bouton }] of marqueursRef.current.entries()) {
      bouton.classList.toggle('est-actif', selection?.id === id);
    }
  }, [selection, lieuxPourCarte]);

  //ms comment : Moves the map and notes that it was us
  const lancerMouvementCarte = (action: (carte: CarteMapLibre) => void): void => {
    const carte = carteRef.current;
    if (!carte) return;
    mouvementProgrammatiqueRef.current = true;
    carte.once('moveend', () => {
      mouvementProgrammatiqueRef.current = false;
    });
    action(carte);
  };

  //ms comment : Searches in the part of the map that is seen
  const chercherDansZone = (): void => {
    interactionUtilisateurRef.current = true;
    const carte = carteRef.current;
    if (!carte) return;
    const b = carte.getBounds();
    setPaysActif('');
    setVilleActive('');
    setSelection(null);
    setCadreVisible({
      ouest: b.getWest(),
      sud: b.getSouth(),
      est: b.getEast(),
      nord: b.getNorth(),
    });
  };

  //ms comment : Chooses a part of the world
  const choisirZone = (zone: ZoneCarte): void => {
    interactionUtilisateurRef.current = true;
    setZoneCarte(zone);
    setSelection(null);
    setPaysActif('');
    setVilleActive('');
    setCadreVisible(null);
    lancerMouvementCarte((carte) => {
      carte.fitBounds(CADRES_ZONES[zone], { padding: 32, maxZoom: 6.5, duration: 650 });
    });
  };

  //ms comment : Chooses a country
  const choisirPays = (code: string): void => {
    interactionUtilisateurRef.current = true;
    setPaysActif(code);
    setVilleActive('');
    setCadreVisible(null);
    setSelection(null);
    if (!code) {
      lancerMouvementCarte((carte) => {
        carte.fitBounds(CADRES_ZONES[zoneCarte], { padding: 32, maxZoom: 6.5, duration: 650 });
      });
      return;
    }
    const duPays = tousLieux.filter((l) => l.paysCode === code);
    const carte = carteRef.current;
    if (!carte || duPays.length === 0) return;
    if (duPays.length === 1 && duPays[0]) {
      const unique = duPays[0];
      lancerMouvementCarte((c) => {
        c.flyTo({ center: [unique.longitude, unique.latitude], zoom: 6, duration: 700, essential: true });
      });
      return;
    }
    const lngs = duPays.map((d) => d.longitude);
    const lats = duPays.map((d) => d.latitude);
    lancerMouvementCarte((c) => {
      c.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 64, maxZoom: 7, duration: 700 }
      );
    });
  };

  //ms comment : Chooses a city
  const choisirVille = (slugVille: string): void => {
    interactionUtilisateurRef.current = true;
    noterVilleDeSession(slugVille || null);
    setVilleActive(slugVille);
    setCadreVisible(null);
    setSelection(null);
    if (!slugVille) {
      lancerMouvementCarte((carte) => {
        carte.fitBounds(CADRES_ZONES[zoneCarte], { padding: 32, maxZoom: 6.5, duration: 650 });
      });
      return;
    }
    const v = VILLES_CLUBS.find((x) => x.slug === slugVille);
    if (v) {
      lancerMouvementCarte((carte) => {
        carte.flyTo({ center: [v.longitude, v.latitude], zoom: 11.5, duration: 700, essential: true });
      });
    }
  };

  /* LA CARTE NE SE CHERCHE QUE SI ELLE EST HORS DE L'ECRAN. Sur ordinateur
     elle reste fixe a droite de la liste (13 novembre 2026) : y faire
     defiler la page deplacait la liste sous le doigt pour rien. Au
     telephone, ou elle est au-dessus de la liste, on y remonte. */
  //ms comment : Brings the map into sight when it is not
  const montrerLaCarte = (): void => {
    const bloc = blocCarteRef.current;
    if (!bloc) return;
    const r = bloc.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) return;
    bloc.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  //ms comment : Puts the map on a place
  const centrerSurLieu = (lieu: LieuOuFestival): void => {
    interactionUtilisateurRef.current = true;
    setSelection(lieu);
    montrerLaCarte();
    lancerMouvementCarte((carte) => {
      carte.flyTo({
        center: [lieu.longitude, lieu.latitude],
        zoom: Math.max(carte.getZoom(), lieu.type === 'festival' ? 6.5 : 12.5),
        duration: 550,
        essential: true,
      });
    });
  };

  //ms comment : Forgets every filter
  const reinitialiser = (): void => {
    interactionUtilisateurRef.current = true;
    setFiltreType('tout');
    setZoneCarte('atlantique');
    setPaysActif('');
    setVilleActive('');
    setStyleActif('');
    setMoisActif('');
    setAvecSoirees(false);
    setTriClubs('selection');
    setInclureDecouverts(false);
    setCadreVisible(null);
    setRequete('');
    setSelection(null);
    lancerMouvementCarte((carte) => {
      carte.fitBounds(CADRES_ZONES.atlantique, { padding: 28, duration: 650 });
    });
  };

  //ms comment : Shows the festivals only
  const voirLesFestivals = (): void => {
    interactionUtilisateurRef.current = true;
    setFiltreType('festival');
    if (villeActive) {
      setVilleActive('');
      setCadreVisible(null);
      if (!paysActif) {
        setZoneCarte('monde');
        lancerMouvementCarte((carte) => {
          carte.fitBounds(CADRES_ZONES.monde, { padding: 28, duration: 650 });
        });
      }
    }
  };
  useParametreDuLien('type', TYPES_DU_LIEN, (type) => {
    if (type === 'festival') voirLesFestivals();
    else setFiltreType(type ?? 'tout');
  });

  //ms comment : Next events of a place
  const obtenirSoireesDuLieu = (lieu: LieuOuFestival): Soiree[] => {
    const slug = lieu.villeSlug ?? '';
    const deLaVille = slug ? soireesParVille[slug] : undefined;
    if (!deLaVille) return [];
    return soireesPourLieu(lieu, deLaVille);
  };

  //ms comment : Draws the next events of a place
  const rendreProchainesSoirees = (lieu: LieuOuFestival, compact = false) => {
    const slug = lieu.villeSlug ?? '';
    const config = slug ? ZONES_RA_PAR_VILLE[slug] : undefined;
    if (!config) return null;

    const deLaVille = soireesParVille[slug];
    const enChargement = Boolean(chargementParVille[slug] && !deLaVille);
    const soireesLieu = deLaVille ? soireesPourLieu(lieu, deLaVille) : [];
    const maxAffichees = compact ? 3 : 5;
    const visibles = soireesLieu.slice(0, maxAffichees);

    const entete = (
      <>
        <span className="lx-soirees-titre">{t.lieuProchainesSoirees}</span>
        {soireesLieu.length > 0 && (
          <span className="lx-soirees-compteur">{t.lieuNSoireesAVenir(soireesLieu.length)}</span>
        )}
      </>
    );
    const classe = `lx-soirees-bloc ${compact ? 'lx-soirees-bloc-carte' : ''}`;

    /* LES SOIREES SE DEPLIENT AU CLIC. Mika, le 11 novembre 2026 : « on voit
       les soirees quand on clique, sinon ca reste ferme ; la carte est trop
       grande ». Cinq dates ouvertes d'office doublaient la hauteur de chaque
       fiche. Un <details> natif : il se plie sans etat, au clavier comme au
       doigt, et le compteur dit ce qu'il y a dedans. */
    if (!enChargement && visibles.length > 0) {
      return (
        <details className={`${classe} lx-soirees-repli`}>
          <summary className="lx-soirees-entete">{entete}</summary>
          <ul className="lx-soirees-liste">
            {visibles.map((s) => {
              const h = s.debut ? heureLocale(s.debut, config.fuseau) : null;
              const dateStr = quandEnLettres(s, h, config.fuseau, LOCALE, false);
              const externe = Boolean(s.lien && s.lien.startsWith('http'));
              const href = externe ? s.lien : `#/calendrier?city=${slug}`;
              return (
                <li key={s.id} className="lx-soiree-item">
                  <a
                    className="lx-soiree-lien"
                    href={href}
                    {...(externe ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                  >
                    <span className="lx-soiree-date">{dateStr}</span>
                    <span className="lx-soiree-nom">{s.titre}</span>
                    {s.artistes.length > 0 && (
                      <span className="lx-soiree-artistes">{s.artistes.slice(0, 4).join(', ')}</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
          {soireesLieu.length > maxAffichees && (
            <a className="lx-soirees-toutes" href={`#/calendrier?city=${slug}`}>
              {t.lieuVoirToutesSoireesLieu(soireesLieu.length)} →
            </a>
          )}
        </details>
      );
    }

    return (
      <div className={classe}>
        <div className="lx-soirees-entete">{entete}</div>
        <p className="lx-soirees-etat">{enChargement ? t.lieuChargementSoirees : t.lieuAucuneSoireeAnnoncee}</p>
      </div>
    );
  };

  return (
    <div className="page-credits page-lieux">
      <EnTeteSite />
      <main id="contenu-principal" className="lx-main">
        <header className="lx-entete tete-affiche" data-fond="nuit" data-titre="long">
          <AfficheDePage de="atlas" />
          <p className="lx-surtitre">{t.clubsCarteMondiale}</p>
          <h1 className="lx-titre">
            {villeActive && filtreType !== 'festival' && villeMap.get(villeActive)
              ? t.clubsVilleTitre(villeMap.get(villeActive)!.nom[langue])
              : filtreType === 'festival'
                ? t.festivalsIndexTitre
                : t.clubsEtFestivalsTitre}
          </h1>
          <p className="lx-chapeau">
            {t.clubsEtFestivalsChapeau(
              totalClubs + totalSalles,
              VILLES_CLUBS.length,
              totalFestivals,
              PAYS_LIEUX.length
            )}
          </p>
        </header>

        {/* DEUX COLONNES SUR ORDINATEUR (13 novembre 2026). Mika : « la carte
            prend trop d'espace, peut-etre plusieurs colonnes ». La liste
            defile a gauche, la carte reste fixe a droite. Au telephone, la
            grille redevient une pile : filtres, carte, liste. */}
        <div className="lx-plan">
        {/* BARRE DE RECHERCHE & FILTRES UNIFIEE (pleine largeur au-dessus de la liste et de la carte) */}
        <section className="lx-filtres" aria-label={t.clubsEtFestivalsTitre}>
          <div className="lx-barre-categories">
            <div className="lx-modes" role="group" aria-label={t.clubsEtFestivalsTitre}>
              <button
                type="button"
                className="lx-mode"
                aria-pressed={filtreType === 'tout'}
                onClick={() => setFiltreType('tout')}
              >
                {t.clubsTout}
                <span className="lx-mode-n">{lieuxDansPorteeGeo.length}</span>
              </button>
              <button
                type="button"
                className="lx-mode lx-mode-club"
                aria-pressed={filtreType === 'club'}
                onClick={() => setFiltreType('club')}
              >
                {t.clubsSeulement(compteClubs)}
              </button>
              <button
                type="button"
                className="lx-mode lx-mode-festival"
                aria-pressed={filtreType === 'festival'}
                onClick={voirLesFestivals}
              >
                {t.festivalsSeulement(compteFestivals)}
              </button>
              <button
                type="button"
                className="lx-mode lx-mode-salle"
                aria-pressed={filtreType === 'salle'}
                onClick={() => setFiltreType('salle')}
              >
                {t.sallesSeulement(compteSalles)}
              </button>
              <button
                type="button"
                className="lx-mode lx-mode-espace"
                aria-pressed={filtreType === 'location'}
                onClick={() => setFiltreType('location')}
              >
                {t.espacesSeulement(compteEspaces)}
              </button>
            </div>

            <div className="lx-resume-filtres">
              <span className="lx-resume-compte">
                {t.atlasResultats(lieuxFiltres.length)}
                {villeActive && villeMap.get(villeActive)
                  ? ` · ${villeMap.get(villeActive)!.nom[langue]}`
                  : paysActif && paysMap.get(paysActif)
                    ? ` · ${paysMap.get(paysActif)!.nom[langue]}`
                    : ''}
              </span>
              {decouverts.length > 0 && (
                <button
                  type="button"
                  className="lx-toggle-decouverts"
                  aria-pressed={inclureDecouverts}
                  onClick={() => setInclureDecouverts((v) => !v)}
                >
                  {inclureDecouverts
                    ? t.atlasAutresLieuxMasquer(decouverts.length)
                    : t.atlasAutresLieuxAfficher(decouverts.length)}
                </button>
              )}
              {(filtreType !== 'tout' || paysActif || villeActive || styleActif || moisActif || avecSoirees || triClubs !== 'selection' || inclureDecouverts || requete || cadreVisible) && (
                <button type="button" className="lx-reset" onClick={reinitialiser}>
                  {t.atlasReinitialiser}
                </button>
              )}
            </div>
          </div>

          <div className={`lx-selecteurs${filtreType === 'festival' ? ' est-festival' : ''}`}>
            <div className="lx-recherche-boite">
              <svg className="lx-recherche-icone" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                className="lx-recherche"
                value={requete}
                placeholder={t.clubsChercherLieu}
                aria-label={t.clubsChercherLieu}
                onChange={(e) => setRequete(e.target.value)}
              />
              {requete && (
                <button
                  type="button"
                  className="lx-recherche-effacer"
                  aria-label={t.atlasEffacerRecherche}
                  onClick={() => setRequete('')}
                >
                  ×
                </button>
              )}
            </div>

            <select
              className="lx-select"
              value={paysActif}
              aria-label={t.clubsTousLesPays}
              onChange={(e) => choisirPays(e.target.value)}
            >
              <option value="">{t.clubsTousLesPays}</option>
              {[...PAYS_LIEUX]
                .sort((a, b) => a.nom[langue].localeCompare(b.nom[langue], LOCALE))
                .map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.nom[langue]}
                  </option>
                ))}
            </select>

            {filtreType === 'festival' ? (
              <select
                className="lx-select"
                value={moisActif}
                aria-label={t.atlasTousMois}
                onChange={(e) => setMoisActif(e.target.value)}
              >
                <option value="">{t.atlasTousMois}</option>
                {MOIS_FESTIVALS.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m[langue]}
                  </option>
                ))}
              </select>
            ) : (
              <select
                className="lx-select"
                value={villeActive}
                aria-label={t.clubsToutesLesVilles}
                onChange={(e) => choisirVille(e.target.value)}
              >
                <option value="">{t.clubsToutesLesVilles}</option>
                {villesFiltreesParPays.map((v) => (
                  <option key={v.slug} value={v.slug}>
                    {v.nom[langue]}
                  </option>
                ))}
              </select>
            )}

            <select
              className="lx-select"
              value={styleActif}
              aria-label={t.atlasTousStyles}
              onChange={(e) => setStyleActif(e.target.value)}
            >
              <option value="">{t.atlasTousStyles}</option>
              {stylesDisponibles.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {filtreType !== 'festival' && (
              <select
                className="lx-select"
                value={triClubs}
                aria-label={t.atlasTriLabel}
                onChange={(e) => setTriClubs(e.target.value as TriClubs)}
              >
                <option value="selection">{t.atlasTriSelection}</option>
                <option value="soirees">{t.atlasTriSoirees}</option>
                <option value="capacite">{t.atlasTriCapacite}</option>
              </select>
            )}

            <button
              type="button"
              className="lx-bascule-soirees"
              aria-pressed={avecSoirees}
              onClick={() => {
                const suivant = !avecSoirees;
                setAvecSoirees(suivant);
                if (suivant && villeActive && filtreType !== 'festival') chargerSoireesVille(villeActive);
              }}
            >
              {filtreType === 'festival' ? t.atlasDates2027 : t.atlasAvecSoirees}
            </button>
          </div>

          {filtreType !== 'festival' && (
            <nav className="lx-villes-rapides" aria-label={t.clubsToutesLesVilles}>
              <button
                type="button"
                className="lx-ville-puce"
                aria-pressed={!villeActive}
                onClick={() => choisirVille('')}
              >
                {t.atlasToutesVillesCourt}
              </button>
              {villesFiltreesParPays.map((v) => (
                <button
                  key={v.slug}
                  type="button"
                  className="lx-ville-puce"
                  aria-pressed={villeActive === v.slug}
                  onClick={() => choisirVille(v.slug)}
                >
                  {v.nom[langue]}
                </button>
              ))}
            </nav>
          )}
        </section>

        {/* CARTE INTERACTIVE MONDIALE */}
        <section
          ref={blocCarteRef}
          className={`lx-carte-section${carteEnGrand ? ' est-plein-ecran' : ''}${filtreType === 'salle' ? ' est-mode-salle' : ''}`}
          aria-label={t.clubsCarteMondiale}
        >
          <div className="lx-carte-barre">
            <div className="lx-legende">
              <span className="lx-legende-item">
                <span className="lx-puce lx-puce-club" aria-hidden="true" />
                {t.lieuNClubs(lieuxFiltres.filter((x) => x.type === 'club' && !x.estSalle).length)}
              </span>
              <span className="lx-legende-item">
                <span className="lx-puce lx-puce-festival" aria-hidden="true" />
                {t.lieuNFestivals(lieuxFiltres.filter((x) => x.type === 'festival').length)}
              </span>
              <span className="lx-legende-item">
                <span className="lx-puce lx-puce-salle" aria-hidden="true" />
                {t.lieuNSallesSeules(lieuxFiltres.filter(estSalleDeSpectacle).length)}
              </span>
              <span className="lx-legende-item">
                <span className="lx-puce lx-puce-espace" aria-hidden="true" />
                {t.lieuNEspaces(lieuxFiltres.filter(estEspaceALouer).length)}
              </span>
            </div>
            {filtreType === 'salle' && (
              <div className="lx-tailles-salle">
                <span className="lx-legende-item">
                  <span className="lx-puce lx-puce-taille lx-puce-taille-petite" aria-hidden="true" />
                  {t.lieuSalleTaillePetite}
                </span>
                <span className="lx-legende-item">
                  <span className="lx-puce lx-puce-taille lx-puce-taille-moyenne" aria-hidden="true" />
                  {t.lieuSalleTailleMoyenne}
                </span>
                <span className="lx-legende-item">
                  <span className="lx-puce lx-puce-taille lx-puce-taille-grande" aria-hidden="true" />
                  {t.lieuSalleTailleGrande}
                </span>
              </div>
            )}
            <div className="lx-zones-carte">
              <button
                type="button"
                className="lx-vue-monde lx-chercher-zone"
                aria-pressed={Boolean(cadreVisible)}
                onClick={() => (cadreVisible ? setCadreVisible(null) : chercherDansZone())}
              >
                {cadreVisible ? t.lieuZoneVisibleActive : t.lieuChercherDansZone}
              </button>
              <button
                type="button"
                className="lx-vue-monde"
                aria-pressed={zoneCarte === 'atlantique' && !paysActif && !villeActive && !cadreVisible}
                onClick={() => choisirZone('atlantique')}
              >
                {t.clubsZoneAtlantique}
              </button>
              <button
                type="button"
                className="lx-vue-monde"
                aria-pressed={zoneCarte === 'amerique' && !paysActif && !villeActive && !cadreVisible}
                onClick={() => choisirZone('amerique')}
              >
                {t.clubsZoneAmerique}
              </button>
              <button
                type="button"
                className="lx-vue-monde"
                aria-pressed={zoneCarte === 'europe' && !paysActif && !villeActive && !cadreVisible}
                onClick={() => choisirZone('europe')}
              >
                {t.clubsZoneEurope}
              </button>
              <button
                type="button"
                className="lx-vue-monde"
                aria-pressed={zoneCarte === 'monde' && !paysActif && !villeActive && !cadreVisible}
                onClick={() => choisirZone('monde')}
              >
                {t.clubsCarteVueMonde}
              </button>
            </div>
          </div>

          <div className="lx-carte-enveloppe">
            <div ref={cadreCarteRef} className="lx-carte-canevas" />
            {/* UNE ICONE, PAS UN MOT : « Chercher dans cette zone » occupe le
                haut de la carte, et deux libelles cote a cote se chevauchaient
                sur un petit telephone. Le libelle reste pour les lecteurs
                d'ecran et au survol. */}
            <button
              type="button"
              className="lx-carte-agrandir"
              aria-pressed={carteEnGrand}
              aria-label={carteEnGrand ? t.lieuReduireCarte : t.lieuAgrandirCarte}
              title={carteEnGrand ? t.lieuReduireCarte : t.lieuAgrandirCarte}
              onClick={() => setCarteEnGrand((x) => !x)}
            >
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true">
                {carteEnGrand ? (
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                ) : (
                  <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
                )}
              </svg>
            </button>

            {selection && (
              <aside className="lx-fiche-carte" aria-live="polite">
                <div className="lx-fiche-entete">
                  <span
                    className={`lx-badge ${
                      selection.type === 'festival'
                        ? 'lx-badge-festival'
                        : estEspaceALouer(selection)
                          ? 'lx-badge-espace'
                          : selection.estSalle
                          ? 'lx-badge-salle'
                          : 'lx-badge-club'
                    }`}
                  >
                    {selection.type === 'club'
                      ? estEspaceALouer(selection)
                        ? t.lieuTypeEspace
                        : selection.estSalle
                        ? t.lieuTypeSalle
                        : selection.decouvert
                          ? t.lieuDecouvertBadge
                          : t.lieuTypeClub
                      : t.lieuTypeFestival}
                  </span>
                  <button
                    type="button"
                    className="lx-fiche-fermer"
                    onClick={() => setSelection(null)}
                  >
                    {t.fermerCourt}
                  </button>
                </div>
                <h3 className="lx-fiche-nom">{selection.nom}</h3>
                <p className="lx-fiche-meta">
                  {[
                    selection.ville[langue],
                    paysMap.get(selection.paysCode)?.nom[langue],
                    estEspaceALouer(selection) ? t.lieuGenresEspace[selection.genre] : null,
                    selection.capacite > 0 ? t.lieuCapacite(selection.capacite) : t.lieuCapaciteNonPubliee,
                    selection.annee ? t.lieuDepuis(selection.annee) : null,
                    selection.mois ? selection.mois[langue] : null,
                    editionAVenir(selection) ? t.lieuProchaineEdition(selection.prochaineEdition!.debut, selection.prochaineEdition!.fin) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {estEspaceALouer(selection) && (
                  <p className="lx-fiche-adresse">{selection.adresse}</p>
                )}
                <p className="lx-fiche-desc">{selection.description[langue]}</p>
                {selection.styles.length > 0 && (
                  <ul className="lx-styles">
                    {selection.styles.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                )}
                {rendreProchainesSoirees(selection, true)}
                <div className="lx-fiche-actions">
                  <a
                    className="lx-lien-action"
                    href={selection.site}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {selection.decouvert ? lienDecouvert(selection.site) : siteEstInstagram(selection.site) ? t.lieuInstagram : t.lieuSiteOfficiel}
                  </a>
                  {lienFicheLieu(selection) && (
                    <a className="lx-lien-secondaire" href={lienFicheLieu(selection)!}>
                      {t.ficheLieuVoirFiche}
                    </a>
                  )}
                  <LienInstagram lieu={selection} className="lx-lien-secondaire" />
                  {selection.villeSlug && villeMap.get(selection.villeSlug)?.aCalendrier && (
                    <a
                      className="lx-lien-secondaire"
                      href={`#/calendrier?city=${selection.villeSlug}`}
                    >
                      {t.lieuVoirCalendrierVille(
                        villeMap.get(selection.villeSlug)?.nom[langue] ?? selection.ville[langue]
                      )}
                    </a>
                  )}
                </div>
              </aside>
            )}
          </div>
        </section>

        <div className="lx-liste">
        {lieuxFiltres.length === 0 && (
          <div className="lx-vide">
            <p>{t.lieuAucunResultat}</p>
            <button type="button" className="lx-vue-monde" onClick={reinitialiser}>
              {t.lieuReinitialiserFiltres}
            </button>
          </div>
        )}

        {/* SECTION 1 (EN VEDETTE) : LES MEILLEURS CLUBS ET BARS MUSICAUX PAR VILLE */}
        {clubsParVille.length > 0 && (
          <section className="lx-bloc" aria-labelledby="titre-clubs-villes">
            <header className="lx-bloc-entete">
              <div className="lx-bloc-entete-ligne">
                <span className="lx-bloc-num" aria-hidden="true">01</span>
                <h2 id="titre-clubs-villes" className="lx-bloc-titre">
                  {t.clubsSectionTitre}
                </h2>
                <span className="lx-badge-classement">
                  {triClubs === 'selection'
                    ? t.atlasSelectionBadge
                    : triClubs === 'soirees'
                      ? t.atlasTriSoirees
                      : t.lieuClassementFrequentation}
                </span>
              </div>
              <p className="lx-bloc-soustitre">{t.clubsSectionSousTitre(VILLES_CLUBS.length)}</p>
            </header>

            <div id="lx-liste-resultats" className="lx-groupes">
              {clubsParVille.map(({ ville, pays, clubs }) => {
                const filtreActif = Boolean(villeActive || paysActif || requete.trim());
                const cleGroupe = `ville:${ville.slug}`;
                const toutAfficher = filtreActif || groupesDeplies.has(cleGroupe);
                const clubsVisibles = toutAfficher ? clubs : clubs.slice(0, 5);

                return (
                  <article key={ville.slug} className="lx-groupe">
                    <header className="lx-groupe-entete">
                      <div className="lx-groupe-titre-bloc">
                        <h3 className="lx-groupe-titre">
                          {ville.nom[langue]}
                          {pays ? <span className="lx-groupe-pays"> · {pays.nom[langue]}</span> : null}
                        </h3>
                        <span className="lx-groupe-compteur">
                          {t.lieuNClubsSeuls(clubs.length)}
                        </span>
                      </div>
                      <div className="lx-groupe-liens">
                        <button
                          type="button"
                          className="lx-lien-carte"
                          onClick={() => {
                            choisirVille(ville.slug);
                            montrerLaCarte();
                          }}
                        >
                          {t.lieuCentrerCarte}
                        </button>
                        {ville.aCalendrier && (
                          <a
                            className="lx-lien-calendrier"
                            href={`#/calendrier?city=${ville.slug}`}
                          >
                            {t.lieuVoirCalendrierVille(ville.nom[langue])}
                          </a>
                        )}
                      </div>
                    </header>

                    <ol className="lx-palmares">
                      {clubsVisibles.map((club, idx) => {
                        const rang = idx + 1;
                        const estOuvert = lieuxOuverts.has(club.id);
                        const nbSoirees = obtenirSoireesDuLieu(club).length;

                        return (
                          <li
                            key={club.id}
                            className={`lx-rang ${estOuvert ? 'est-ouvert' : ''} ${rang <= 3 ? 'est-podium' : ''}`}
                          >
                            <button
                              type="button"
                              className="lx-rang-entete"
                              aria-expanded={estOuvert}
                              onClick={() => basculerLieu(club.id)}
                            >
                              <span className="lx-rang-num">{String(rang).padStart(2, '0')}</span>
                              <span className="lx-rang-identite">
                                <span className="lx-carte-nom">{club.nom}</span>
                                <span className="lx-carte-meta">
                                  {[
                                    club.ville[langue],
                                    club.annee ? t.lieuDepuis(club.annee) : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                                {nbSoirees > 0 && (
                                  <span className="lx-badge-soirees">
                                    {t.lieuNSoireesAVenir(nbSoirees)}
                                  </span>
                                )}
                              </span>
                              {club.styles.length > 0 && (
                                <span className="lx-rang-apercu-styles" aria-hidden="true">
                                  {club.styles.slice(0, 3).map((s) => (
                                    <span key={s} className="lx-tag-apercu">
                                      {s}
                                    </span>
                                  ))}
                                </span>
                              )}
                              {club.capacite > 0 ? (
                                <span className="lx-rang-jauge">
                                  <span className="lx-capacite">{t.lieuCapacite(club.capacite)}</span>
                                </span>
                              ) : (
                                <span className="lx-rang-jauge lx-rang-decouvert">{t.lieuDecouvertBadge}</span>
                              )}
                              <span className="lx-rang-chevron" aria-hidden="true">
                                <svg
                                  viewBox="0 0 16 16"
                                  width="14"
                                  height="14"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M4 6l4 4 4-4" />
                                </svg>
                              </span>
                            </button>

                            {estOuvert && (
                              <div className="lx-rang-corps">
                                <p className="lx-carte-desc">{club.description[langue]}</p>
                                {club.styles.length > 0 && (
                                  <ul className="lx-styles">
                                    {club.styles.map((s) => (
                                      <li key={s}>{s}</li>
                                    ))}
                                  </ul>
                                )}
                                {rendreProchainesSoirees(club)}
                                <div className="lx-carte-bas">
                                  <a
                                    className="lx-lien-site"
                                    href={club.site}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                  >
                                    {club.decouvert ? lienDecouvert(club.site) : siteEstInstagram(club.site) ? t.lieuInstagram : t.lieuSiteOfficiel}
                                  </a>
                                  {lienFicheLieu(club) && (
                                    <a className="lx-lien-secondaire" href={lienFicheLieu(club)!}>
                                      {t.ficheLieuVoirFiche}
                                    </a>
                                  )}
                                  <LienInstagram lieu={club} className="lx-lien-site" />
                                  {ville.aCalendrier && (
                                    <a
                                      className="lx-lien-calendrier"
                                      href={`#/calendrier?city=${ville.slug}`}
                                    >
                                      {t.lieuVoirCalendrierVille(ville.nom[langue])}
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    className="lx-lien-carte"
                                    onClick={() => centrerSurLieu(club)}
                                  >
                                    {t.lieuCentrerCarte}
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>

                    {clubs.length > 5 && !filtreActif && (
                      <button
                        type="button"
                        className="lx-voir-plus"
                        aria-expanded={toutAfficher}
                        onClick={() => basculerGroupe(cleGroupe)}
                      >
                        {toutAfficher
                          ? t.lieuReduireTop5
                          : t.lieuVoirToutClassement(clubs.length - 5, 6, clubs.length)}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 2 : LES MEILLEURS FESTIVALS PAR PAYS (1 000+ PERSONNES) */}
        {festivalsParPays.length > 0 && (
          <section className="lx-bloc" aria-labelledby="titre-festivals-pays">
            <header className="lx-bloc-entete">
              <div className="lx-bloc-entete-ligne">
                <span className="lx-bloc-num" aria-hidden="true">02</span>
                <h2 id="titre-festivals-pays" className="lx-bloc-titre">
                  {t.festivalsSectionTitre}
                </h2>
                <span className="lx-badge-classement lx-badge-classement-festival">
                  {t.lieuClassementFrequentation}
                </span>
              </div>
              <p className="lx-bloc-soustitre">{t.festivalsSectionSousTitre(PAYS_LIEUX.length)}</p>
            </header>

            <div className="lx-groupes">
              {festivalsParPays.map(({ pays, festivals }) => {
                const filtreActif = Boolean(villeActive || paysActif || requete.trim());
                const cleGroupe = `pays:${pays.code}`;
                const toutAfficher = filtreActif || groupesDeplies.has(cleGroupe);
                const festivalsVisibles = toutAfficher ? festivals : festivals.slice(0, 5);

                return (
                  <article key={pays.code} className="lx-groupe">
                    <header className="lx-groupe-entete">
                      <div className="lx-groupe-titre-bloc">
                        <h3 className="lx-groupe-titre">{pays.nom[langue]}</h3>
                        <span className="lx-groupe-compteur lx-groupe-compteur-festival">
                          {t.lieuNFestivals(festivals.length)}
                        </span>
                      </div>
                      <div className="lx-groupe-liens">
                        <button
                          type="button"
                          className="lx-lien-carte"
                          onClick={() => {
                            choisirPays(pays.code);
                            montrerLaCarte();
                          }}
                        >
                          {t.lieuCentrerCarte}
                        </button>
                      </div>
                    </header>

                    <ol className="lx-palmares">
                      {festivalsVisibles.map((fest, idx) => {
                        const rang = idx + 1;
                        const estOuvert = lieuxOuverts.has(fest.id);
                        const nbSoirees = obtenirSoireesDuLieu(fest).length;

                        return (
                          <li
                            key={fest.id}
                            className={`lx-rang lx-rang-festival ${estOuvert ? 'est-ouvert' : ''} ${rang <= 3 ? 'est-podium' : ''}`}
                          >
                            <button
                              type="button"
                              className="lx-rang-entete"
                              aria-expanded={estOuvert}
                              onClick={() => basculerLieu(fest.id)}
                            >
                              <span className="lx-rang-num lx-rang-num-festival">
                                {String(rang).padStart(2, '0')}
                              </span>
                              <span className="lx-rang-identite">
                                <span className="lx-carte-nom">{fest.nom}</span>
                                <span className="lx-carte-meta">
                                  {[
                                    fest.ville[langue],
                                    editionAVenir(fest)
                                      ? t.lieuProchaineEdition(fest.prochaineEdition!.debut, fest.prochaineEdition!.fin)
                                      : fest.mois
                                        ? fest.mois[langue]
                                        : null,
                                    fest.annee ? t.lieuDepuis(fest.annee) : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                                {nbSoirees > 0 && (
                                  <span className="lx-badge-soirees">
                                    {t.lieuNSoireesAVenir(nbSoirees)}
                                  </span>
                                )}
                              </span>
                              <span className="lx-rang-apercu-styles" aria-hidden="true">
                                {fest.styles.slice(0, 3).map((s) => (
                                  <span key={s} className="lx-tag-apercu">
                                    {s}
                                  </span>
                                ))}
                              </span>
                              <span className="lx-rang-jauge">
                                <span className="lx-capacite lx-capacite-festival">
                                  {t.lieuCapacite(fest.capacite)}
                                </span>
                              </span>
                              <span className="lx-rang-chevron" aria-hidden="true">
                                <svg
                                  viewBox="0 0 16 16"
                                  width="14"
                                  height="14"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M4 6l4 4 4-4" />
                                </svg>
                              </span>
                            </button>

                            {estOuvert && (
                              <div className="lx-rang-corps">
                                <p className="lx-carte-desc">{fest.description[langue]}</p>
                                <ul className="lx-styles">
                                  {fest.styles.map((s) => (
                                    <li key={s}>{s}</li>
                                  ))}
                                </ul>
                                {rendreProchainesSoirees(fest)}
                                <div className="lx-carte-bas">
                                  <a
                                    className="lx-lien-site"
                                    href={fest.site}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                  >
                                    {fest.decouvert ? lienDecouvert(fest.site) : siteEstInstagram(fest.site) ? t.lieuInstagram : t.lieuSiteOfficiel}
                                  </a>
                                  {lienFicheLieu(fest) && (
                                    <a className="lx-lien-secondaire" href={lienFicheLieu(fest)!}>
                                      {t.ficheLieuVoirFiche}
                                    </a>
                                  )}
                                  <LienInstagram lieu={fest} className="lx-lien-site" />
                                  {fest.villeSlug && villeMap.get(fest.villeSlug)?.aCalendrier && (
                                    <a
                                      className="lx-lien-calendrier"
                                      href={`#/calendrier?city=${fest.villeSlug}`}
                                    >
                                      {t.lieuVoirCalendrierVille(
                                        villeMap.get(fest.villeSlug)?.nom[langue] ?? fest.ville[langue]
                                      )}
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    className="lx-lien-carte"
                                    onClick={() => centrerSurLieu(fest)}
                                  >
                                    {t.lieuCentrerCarte}
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>

                    {festivals.length > 5 && !filtreActif && (
                      <button
                        type="button"
                        className="lx-voir-plus lx-voir-plus-festival"
                        aria-expanded={toutAfficher}
                        onClick={() => basculerGroupe(cleGroupe)}
                      >
                        {toutAfficher
                          ? t.lieuReduireTop5
                          : t.lieuVoirToutClassement(festivals.length - 5, 6, festivals.length)}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 3 : LES ESPACES A LOUER POUR DES SOIREES, PAR VILLE (28 novembre 2026).
            Lofts, entrepots, galeries : adresse et source lue sur chaque fiche. */}
        {espacesParVille.length > 0 && (
          <section className="lx-bloc lx-bloc-espaces" aria-labelledby="titre-espaces-villes">
            <header className="lx-bloc-entete">
              <div className="lx-bloc-entete-ligne">
                <span className="lx-bloc-num" aria-hidden="true">03</span>
                <h2 id="titre-espaces-villes" className="lx-bloc-titre">
                  {t.espacesSectionTitre}
                </h2>
                <span className="lx-badge-classement lx-badge-classement-espace">
                  {t.espacesBadge}
                </span>
              </div>
              <p className="lx-bloc-soustitre">{t.espacesSectionSousTitre}</p>
            </header>

            <div className="lx-groupes">
              {espacesParVille.map(({ ville, pays, espaces }) => {
                const filtreActif = Boolean(
                  villeActive || paysActif || requete.trim() || filtreType === 'location'
                );
                const cleEspaces = `espaces:${ville.slug}`;
                const toutAfficher = filtreActif || groupesDeplies.has(cleEspaces);
                const espacesVisibles = toutAfficher ? espaces : espaces.slice(0, 5);

                return (
                  <article key={ville.slug} className="lx-groupe">
                    <header className="lx-groupe-entete">
                      <div className="lx-groupe-titre-bloc">
                        <h3 className="lx-groupe-titre">
                          {ville.nom[langue]}
                          {pays ? <span className="lx-groupe-pays"> · {pays.nom[langue]}</span> : null}
                        </h3>
                        <span className="lx-groupe-compteur lx-groupe-compteur-espace">
                          {t.lieuNEspaces(espaces.length)}
                        </span>
                      </div>
                      <div className="lx-groupe-liens">
                        <button
                          type="button"
                          className="lx-lien-carte"
                          onClick={() => {
                            choisirVille(ville.slug);
                            montrerLaCarte();
                          }}
                        >
                          {t.lieuCentrerCarte}
                        </button>
                      </div>
                    </header>

                    <ul className="lx-palmares">
                      {espacesVisibles.map((espace) => {
                        const estOuvert = lieuxOuverts.has(espace.id);
                        const nbSoirees = obtenirSoireesDuLieu(espace).length;

                        return (
                          <li
                            key={espace.id}
                            className={`lx-rang lx-rang-espace ${estOuvert ? 'est-ouvert' : ''}`}
                          >
                            <button
                              type="button"
                              className="lx-rang-entete"
                              aria-expanded={estOuvert}
                              onClick={() => basculerLieu(espace.id)}
                            >
                              <span className="lx-rang-num lx-rang-num-espace" aria-hidden="true">
                                <span className="lx-puce lx-puce-espace" />
                              </span>
                              <span className="lx-rang-identite">
                                <span className="lx-carte-nom">{espace.nom}</span>
                                <span className="lx-carte-meta">
                                  {`${t.lieuGenresEspace[espace.genre]} · ${espace.adresse}`}
                                </span>
                                {nbSoirees > 0 && (
                                  <span className="lx-badge-soirees">
                                    {t.lieuNSoireesAVenir(nbSoirees)}
                                  </span>
                                )}
                              </span>
                              <span className="lx-rang-jauge">
                                <span className="lx-capacite lx-capacite-salle">
                                  {espace.capacite > 0
                                    ? t.lieuCapacite(espace.capacite)
                                    : t.lieuCapaciteNonPubliee}
                                </span>
                              </span>
                              <span className="lx-rang-chevron" aria-hidden="true">
                                <svg
                                  viewBox="0 0 16 16"
                                  width="14"
                                  height="14"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M4 6l4 4 4-4" />
                                </svg>
                              </span>
                            </button>

                            {estOuvert && (
                              <div className="lx-rang-corps">
                                <p className="lx-carte-desc">{espace.description[langue]}</p>
                                {rendreProchainesSoirees(espace)}
                                <div className="lx-carte-bas">
                                  <a
                                    className="lx-lien-site"
                                    href={espace.site}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                  >
                                    {t.lieuSiteOfficiel}
                                  </a>
                                  {espace.sourceLocation !== espace.site && (
                                    <a
                                      className="lx-lien-secondaire"
                                      href={espace.sourceLocation}
                                      target="_blank"
                                      rel="noreferrer noopener"
                                    >
                                      {t.lieuSourceVerifiee}
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    className="lx-lien-carte"
                                    onClick={() => centrerSurLieu(espace)}
                                  >
                                    {t.lieuCentrerCarte}
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {espaces.length > 5 && !filtreActif && (
                      <button
                        type="button"
                        className="lx-voir-plus lx-voir-plus-salle"
                        aria-expanded={toutAfficher}
                        onClick={() => basculerGroupe(cleEspaces)}
                      >
                        {toutAfficher
                          ? t.lieuReduireTop5
                          : t.lieuVoirToutClassement(espaces.length - 5, 6, espaces.length)}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 4 (SEPAREE EN BAS) : SALLES DE SPECTACLE PAR VILLE */}
        {sallesParVille.length > 0 && (
          <section className="lx-bloc lx-bloc-salles" aria-labelledby="titre-salles-villes">
            <header className="lx-bloc-entete">
              <div className="lx-bloc-entete-ligne">
                <span className="lx-bloc-num" aria-hidden="true">04</span>
                <h2 id="titre-salles-villes" className="lx-bloc-titre">
                  {t.sallesSectionTitre}
                </h2>
                <span className="lx-badge-classement lx-badge-classement-salle">
                  {t.lieuSallesSecondairesBadge}
                </span>
              </div>
              <p className="lx-bloc-soustitre">{t.sallesSectionSousTitre}</p>
            </header>

            <div className="lx-groupes">
              {sallesParVille.map(({ ville, pays, salles }) => {
                const filtreActif = Boolean(
                  villeActive || paysActif || requete.trim() || filtreType === 'salle'
                );
                const cleSalles = `salles:${ville.slug}`;
                const toutAfficher = filtreActif || groupesDeplies.has(cleSalles);
                const sallesVisibles = toutAfficher ? salles : salles.slice(0, 5);

                return (
                  <article key={ville.slug} className="lx-groupe">
                    <header className="lx-groupe-entete">
                      <div className="lx-groupe-titre-bloc">
                        <h3 className="lx-groupe-titre">
                          {ville.nom[langue]}
                          {pays ? <span className="lx-groupe-pays"> · {pays.nom[langue]}</span> : null}
                        </h3>
                        <span className="lx-groupe-compteur lx-groupe-compteur-salle">
                          {t.lieuNSallesSeules(salles.length)}
                        </span>
                      </div>
                      <div className="lx-groupe-liens">
                        <button
                          type="button"
                          className="lx-lien-carte"
                          onClick={() => {
                            choisirVille(ville.slug);
                            montrerLaCarte();
                          }}
                        >
                          {t.lieuCentrerCarte}
                        </button>
                      </div>
                    </header>

                    <ul className="lx-palmares">
                      {sallesVisibles.map((salle) => {
                        const estOuvert = lieuxOuverts.has(salle.id);
                        const nbSoirees = obtenirSoireesDuLieu(salle).length;

                        return (
                          <li
                            key={salle.id}
                            className={`lx-rang lx-rang-salle ${estOuvert ? 'est-ouvert' : ''}`}
                          >
                            <button
                              type="button"
                              className="lx-rang-entete"
                              aria-expanded={estOuvert}
                              onClick={() => basculerLieu(salle.id)}
                            >
                              <span className="lx-salle-pastille">{t.lieuTypeSalle}</span>
                              <span className="lx-rang-identite">
                                <span className="lx-carte-nom">{salle.nom}</span>
                                <span className="lx-carte-meta">
                                  {[
                                    salle.ville[langue],
                                    salle.annee ? t.lieuDepuis(salle.annee) : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </span>
                                {nbSoirees > 0 && (
                                  <span className="lx-badge-soirees">
                                    {t.lieuNSoireesAVenir(nbSoirees)}
                                  </span>
                                )}
                              </span>
                              <span className="lx-rang-jauge">
                                <span className="lx-capacite lx-capacite-salle">
                                  {t.lieuCapacite(salle.capacite)}
                                </span>
                              </span>
                              <span className="lx-rang-chevron" aria-hidden="true">
                                <svg
                                  viewBox="0 0 16 16"
                                  width="14"
                                  height="14"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M4 6l4 4 4-4" />
                                </svg>
                              </span>
                            </button>

                            {estOuvert && (
                              <div className="lx-rang-corps">
                                <p className="lx-carte-desc">{salle.description[langue]}</p>
                                {rendreProchainesSoirees(salle)}
                                <div className="lx-carte-bas">
                                  <a
                                    className="lx-lien-site"
                                    href={salle.site}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                  >
                                    {salle.decouvert ? lienDecouvert(salle.site) : siteEstInstagram(salle.site) ? t.lieuInstagram : t.lieuSiteOfficiel}
                                  </a>
                                  {lienFicheLieu(salle) && (
                                    <a className="lx-lien-secondaire" href={lienFicheLieu(salle)!}>
                                      {t.ficheLieuVoirFiche}
                                    </a>
                                  )}
                                  <LienInstagram lieu={salle} className="lx-lien-site" />
                                  <button
                                    type="button"
                                    className="lx-lien-carte"
                                    onClick={() => centrerSurLieu(salle)}
                                  >
                                    {t.lieuCentrerCarte}
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {salles.length > 5 && !filtreActif && (
                      <button
                        type="button"
                        className="lx-voir-plus lx-voir-plus-salle"
                        aria-expanded={toutAfficher}
                        onClick={() => basculerGroupe(cleSalles)}
                      >
                        {toutAfficher
                          ? t.lieuReduireTop5
                          : t.lieuVoirToutClassement(salles.length - 5, 6, salles.length)}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
        </div>
        </div>
        <BandeStudio sorte={filtreType === 'festival' ? 'festival' : 'ville'} />
      </main>
      <PiedDePage />
    </div>
  );
}
