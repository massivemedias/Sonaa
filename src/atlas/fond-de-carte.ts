/* LE FOND DE CARTE DE SONAA, partage par la carte des soirees et par
 * l'itineraire d'une fiche. Voir docs/adr/ADR-108-itineraire-dans-le-site.md.
 *
 * UN PLAN DE RUES, PAS UNE PHOTO. Mika, le 27 octobre 2026 : « plus visible,
 * plus par rue que par satellite ». Les tuiles d'OpenStreetMap passees en
 * negatif rendaient les rues noires sur fond noir. Ce sont les tuiles
 * vectorielles d'OpenFreeMap (libres, sans cle, sans limite, usage
 * commercial permis), dans leur style sombre retouche ici.
 *
 * ON PINCE DANS LA CARTE, LA MOLETTE FAIT DEFILER LA PAGE. Une carte qui
 * avale le defilement est le premier piege d'une carte dans une page ; le
 * pincement, lui, ne veut dire que zoomer. Au doigt, deux doigts deplacent
 * la carte et un seul fait defiler la page. */

import { Map as CarteGL, NavigationControl, setWorkerUrl, type StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Point } from '../lib/carte.ts';
import { langue, t } from '../langue/langue.ts';
import { EVENEMENT_MODE, modeEstClair } from '../lib/theme.ts';

/* LE DESSIN DES TUILES TOURNE DANS UN WORKER que MapLibre cherche a cote de
   son propre fichier. Vite renomme et regroupe tout : on lui donne donc
   l'adresse du worker tel que Vite l'a construit. */
import adresseDuWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import './carte.css';

setWorkerUrl(adresseDuWorker);

//ms comment : Where the drawing of the streets comes from
const STYLE = 'https://tiles.openfreemap.org/styles/dark';

/* LES TEINTES DU PLAN. Le style sombre d'origine dessine les rues a peine
   plus claires que le fond ; ici elles montent d'un cran par importance, et
   le fond prend la teinte du site. */
/* L'EAU ET LES PARCS EN MONOCHROME depuis le 13 novembre 2026 : le bleu
   et le vert du style d'origine faisaient la carte de n'importe quel site
   (Mika : « les couleurs, ca fait trop IA »). L'eau est plus sombre que la
   terre, les parcs a peine plus chauds : seuls les lieux portent la couleur. */
//ms comment : Colours of the map
interface Plan {
  //ms comment : Land
  readonly terre: string;
  //ms comment : Water
  readonly eau: string;
  //ms comment : Parks
  readonly parc: string;
  //ms comment : Districts
  readonly quartier: string;
  //ms comment : Buildings
  readonly bati: string;
  //ms comment : Paths
  readonly sentier: string;
  //ms comment : Streets
  readonly rue: string;
  //ms comment : Edge of the streets
  readonly bord: string;
  //ms comment : Avenues
  readonly avenue: string;
  //ms comment : Highways
  readonly autoroute: string;
  //ms comment : Railways
  readonly rail: string;
  //ms comment : Country borders
  readonly frontierePays: string;
  //ms comment : State or province borders
  readonly frontiereEtat: string;
  //ms comment : Names of countries
  readonly nomPays: string;
  //ms comment : Names of the streets
  readonly nomDeRue: string;
  //ms comment : Names of the highways
  readonly nomDAutoroute: string;
  //ms comment : Names of the waters
  readonly nomDeLEau: string;
  //ms comment : Names of the places
  readonly nomDeLieu: string;
}
/* Le brun et le bleu petrole de l'univers retro sombre SONAA. */
//ms comment : Dark brown and petrol ocean palette for the dark retro map
const PLAN: Plan = {
  terre: '#281d14',
  eau: '#16303b',
  parc: '#242516',
  quartier: '#2d2117',
  bati: '#36271c',
  sentier: '#3a2b20',
  rue: '#463527',
  bord: '#150e09',
  avenue: '#5c4635',
  autoroute: '#725742',
  rail: '#382a1f',
  frontierePays: '#6b533d',
  frontiereEtat: '#4a3829',
  nomPays: '#a6927a',
  nomDeRue: '#b9b2a3',
  nomDAutoroute: '#d5d6c8',
  nomDeLEau: '#588597',
  nomDeLieu: '#f1faee',
};

//ms comment : Warm cream paper and soft petrol ocean palette for the light retro map
const PLAN_CLAIR: Plan = {
  terre: '#ead7b0',
  eau: '#bdd4d1',
  parc: '#d7e0bc',
  quartier: '#e3cfa6',
  bati: '#d8c194',
  sentier: '#d1b98c',
  rue: '#fbf2dd',
  bord: '#c2a673',
  avenue: '#f6e8c9',
  autoroute: '#e0a94a',
  rail: '#c2a673',
  frontierePays: '#9e8258',
  frontiereEtat: '#bea377',
  nomPays: '#6b5236',
  nomDeRue: '#5c442b',
  nomDAutoroute: '#33200f',
  nomDeLEau: '#47767b',
  nomDeLieu: '#33200f',
};

//ms comment : Returns the map base palette matching the current theme mode
const planActuel = (): Plan => (modeEstClair() ? PLAN_CLAIR : PLAN);

//ms comment : Changes to make to each layer of the map
const retouches = (p: Plan): Record<string, Record<string, unknown>> => ({
  background: { 'background-color': p.terre },
  water: { 'fill-color': p.eau },
  waterway: { 'line-color': p.eau },
  landcover_ice_shelf: { 'fill-color': p.terre, 'fill-opacity': 1 },
  landcover_glacier: { 'fill-color': p.terre, 'fill-opacity': 0.9 },
  landuse_park: { 'fill-color': p.parc },
  landcover_wood: { 'fill-color': p.parc },
  landuse_residential: { 'fill-color': p.quartier },
  building: { 'fill-color': p.bati },
  highway_path: { 'line-color': p.sentier },
  highway_minor: { 'line-color': p.rue, 'line-opacity': 1 },
  highway_major_casing: { 'line-color': p.bord },
  highway_major_inner: { 'line-color': p.avenue },
  highway_major_subtle: { 'line-color': p.avenue },
  highway_motorway_casing: { 'line-color': p.bord },
  highway_motorway_inner: { 'line-color': p.autoroute },
  highway_motorway_subtle: { 'line-color': p.autoroute },
  railway: { 'line-color': p.rail },
  railway_minor: { 'line-color': p.rail },
  railway_transit: { 'line-color': p.rail },
  'boundary_country_z0-4': { 'line-color': p.frontierePays, 'line-opacity': 0.85 },
  'boundary_country_z5-': { 'line-color': p.frontierePays, 'line-opacity': 0.85 },
  boundary_state: { 'line-color': p.frontiereEtat, 'line-opacity': 0.65 },
  highway_name_other: { 'text-color': p.nomDeRue, 'text-halo-color': p.terre, 'text-halo-width': 1.2 },
  highway_name_motorway: { 'text-color': p.nomDAutoroute },
  water_name: { 'text-color': p.nomDeLEau },
});
//ms comment : Layers that hold the names of places
const PLACES = /^place_/;
//ms comment : Country and state label layers simplified in world view
const PAYS_OU_ETAT = /^(place_country_major|place_country_minor|place_country_other|place_state)$/;
//ms comment : Settlement label layers hidden in world view so only SONAA cities appear
const VILLES_MASQUEES = /^(place_city|place_city_large|place_town|place_village|place_suburb|place_other)$/;

//ms comment : Change to make to a layer, or null
const retoucheDe = (id: string, p: Plan): Record<string, unknown> | null =>
  retouches(p)[id] ?? (PLACES.test(id) ? { 'text-color': p.nomDeLieu, 'text-halo-color': p.terre } : null);

//ms comment : Name of the shared retro world graticule GeoJSON source
const GRILLE_SOURCE_ID = 'sonaa-grille-src';

//ms comment : Builds a GeoJSON graticule with meridians, parallels and the equator
function graticuleGeoJson() {
  const features: Array<{
    type: 'Feature';
    geometry: { type: 'LineString'; coordinates: [number, number][] };
    properties: { equateur: boolean };
  }> = [];
  for (let lng = -150; lng <= 150; lng += 30) {
    const coords: [number, number][] = [];
    for (let lat = -75; lat <= 80; lat += 5) coords.push([lng, lat]);
    features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: { equateur: false } });
  }
  for (const lat of [-60, -30, 0, 30, 60]) {
    const coords: [number, number][] = [];
    for (let lng = -180; lng <= 180; lng += 10) coords.push([lng, lat]);
    features.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords }, properties: { equateur: lat === 0 } });
  }
  return { type: 'FeatureCollection' as const, features };
}

//ms comment : Adds a live-themed retro graticule and dashed equator under place labels
export function installerGraticule(carte: CarteGL, options?: { readonly maxZoom?: number }): () => void {
  if (!carte.getSource(GRILLE_SOURCE_ID)) {
    const tc = teintesCarteRetro();
    const avantCouche = carte.getStyle()?.layers?.find((l) => l.id.startsWith('place_'))?.id;
    const maxzoom = options?.maxZoom;

    carte.addSource(GRILLE_SOURCE_ID, {
      type: 'geojson',
      data: graticuleGeoJson(),
    });
    carte.addLayer(
      {
        id: 'sonaa-grille',
        type: 'line',
        source: GRILLE_SOURCE_ID,
        ...(maxzoom !== undefined ? { maxzoom } : {}),
        filter: ['==', ['get', 'equateur'], false],
        paint: {
          'line-color': tc.grille,
          'line-opacity': tc.grilleOpacite,
          'line-width': 0.8,
        },
      },
      avantCouche
    );
    carte.addLayer(
      {
        id: 'sonaa-equateur',
        type: 'line',
        source: GRILLE_SOURCE_ID,
        ...(maxzoom !== undefined ? { maxzoom } : {}),
        filter: ['==', ['get', 'equateur'], true],
        paint: {
          'line-color': tc.equateur,
          'line-opacity': tc.equateurOpacite,
          'line-width': 1,
          'line-dasharray': [4, 4],
        },
      },
      avantCouche
    );
  }

  //ms comment : Repaints the shared graticule immediately on dark/cream theme switch
  const surMode = (): void => {
    const tc = teintesCarteRetro();
    if (carte.getLayer('sonaa-grille')) {
      carte.setPaintProperty('sonaa-grille', 'line-color', tc.grille);
      carte.setPaintProperty('sonaa-grille', 'line-opacity', tc.grilleOpacite);
    }
    if (carte.getLayer('sonaa-equateur')) {
      carte.setPaintProperty('sonaa-equateur', 'line-color', tc.equateur);
      carte.setPaintProperty('sonaa-equateur', 'line-opacity', tc.equateurOpacite);
    }
  };
  window.addEventListener(EVENEMENT_MODE, surMode);
  const nettoyer = (): void => window.removeEventListener(EVENEMENT_MODE, surMode);
  carte.once('remove', nettoyer);
  return nettoyer;
}

//ms comment : Puts our colours and clean single-language country labels on the map
function retoucher(style: StyleSpecification, vueMonde = false, p: Plan = planActuel()): StyleSpecification {
  const champPays = ['coalesce', ['get', langue === 'en' ? 'name:en' : 'name:fr'], ['get', 'name:latin'], ['get', 'name']];
  return {
    ...style,
    layers: style.layers.map((couche) => {
      if (vueMonde && VILLES_MASQUEES.test(couche.id) && couche.type === 'symbol') {
        return { ...couche, layout: { ...couche.layout, visibility: 'none' } } as typeof couche;
      }
      if (PAYS_OU_ETAT.test(couche.id) && couche.type === 'symbol') {
        return {
          ...couche,
          layout: {
            ...couche.layout,
            'text-field': champPays,
            'text-letter-spacing': 0.14,
          },
          paint: {
            ...couche.paint,
            'text-color': p.nomPays,
            'text-halo-color': p.terre,
            'text-halo-width': 1.6,
            'text-opacity': 0.82,
          },
        } as typeof couche;
      }
      const r = retoucheDe(couche.id, p);
      return r && 'paint' in couche ? ({ ...couche, paint: { ...couche.paint, ...r } } as typeof couche) : couche;
    }),
  };
}

//ms comment : Reapplies base map paint properties in place when switching between dark and cream modes
function repaindreCarte(m: CarteGL): void {
  const style = m.getStyle();
  if (!style?.layers) return;
  const p = planActuel();
  for (const couche of style.layers) {
    if (couche.id.startsWith('lbc-') || couche.id.startsWith('sonaa-')) continue;
    let props: Record<string, unknown> | null = null;
    if (PAYS_OU_ETAT.test(couche.id) && couche.type === 'symbol') {
      props = {
        'text-color': p.nomPays,
        'text-halo-color': p.terre,
        'text-halo-width': 1.6,
        'text-opacity': 0.82,
      };
    } else {
      props = retoucheDe(couche.id, p);
    }
    if (!props) continue;
    for (const [k, v] of Object.entries(props)) {
      try {
        m.setPaintProperty(
          couche.id,
          k as Parameters<CarteGL['setPaintProperty']>[1],
          v as Parameters<CarteGL['setPaintProperty']>[2]
        );
      } catch {
        /* ignore paint keys unsupported by a specific layer version */
      }
    }
  }
}

/* CE QU'ON POSE SUR LE PLAN. MapLibre ne lit pas les variables CSS : les
   teintes de l'accent, de l'encre et du bord sont donc ecrites ici, une fois
   pour toutes les cartes. */
//ms comment : Colours of what we put on the map
interface Teintes {
  //ms comment : Colour that stands out
  readonly accent: string;
  //ms comment : Colour written on it
  readonly surAccent: string;
  //ms comment : Edge of the marks
  readonly bord: string;
  //ms comment : Colour of the text
  readonly encre: string;
  //ms comment : Colour of the land
  readonly terre: string;
}
//ms comment : Those colours
export const TEINTES_POSEES: Teintes = { accent: '#ffc857', surAccent: '#080605', bord: '#150e09', encre: '#f1faee', terre: '#281d14' };

//ms comment : Four-step retro ribbon scale and graticule colours for the world labels map (dark default)
export const TEINTES_CARTE_RETRO = {
  palier1: '#2a9d8f',
  palier2: '#ffc857',
  palier3: '#ffa031',
  palier4: '#ff7a00',
  anneau: '#f0dfb9',
  encreSombre: '#150e09',
  grille: '#f0dfb9',
  equateur: '#ffc857',
} as const;

//ms comment : Mode-aware world labels map palette for dark brown and cream themes
export interface TeintesCarteRetro {
  readonly palier1: string;
  readonly palier2: string;
  readonly palier3: string;
  readonly palier4: string;
  readonly anneau: string;
  readonly bordDisque: string;
  readonly encre1: string;
  readonly encre23: string;
  readonly encre4: string;
  readonly grille: string;
  readonly grilleOpacite: number;
  readonly equateur: string;
  readonly equateurOpacite: number;
  readonly nomVille: string;
  readonly haloVille: string;
}

//ms comment : Returns retro world map overlay colours for dark or cream mode
export function teintesCarteRetro(clair = modeEstClair()): TeintesCarteRetro {
  if (clair) {
    return {
      palier1: '#237c7f',
      palier2: '#e0a94a',
      palier3: '#f0781f',
      palier4: '#c23a17',
      anneau: '#33200f',
      bordDisque: '#fbf2dd',
      encre1: '#fbf2dd',
      encre23: '#1c1008',
      encre4: '#fbf2dd',
      grille: '#6b5236',
      grilleOpacite: 0.16,
      equateur: '#c23a17',
      equateurOpacite: 0.34,
      nomVille: '#1c1008',
      haloVille: '#ead7b0',
    };
  }
  return {
    palier1: '#2a9d8f',
    palier2: '#ffc857',
    palier3: '#ffa031',
    palier4: '#ff7a00',
    anneau: '#f0dfb9',
    bordDisque: '#150e09',
    encre1: '#150e09',
    encre23: '#150e09',
    encre4: '#150e09',
    grille: '#f0dfb9',
    grilleOpacite: 0.1,
    equateur: '#ffc857',
    equateurOpacite: 0.24,
    nomVille: '#f1faee',
    haloVille: '#150e09',
  };
}

//ms comment : Extra options accepted when building a map instance
export interface OptionsCarte {
  //ms comment : Hides default city labels and forces single-language country names
  readonly vueMonde?: boolean;
}

/** [latitude, longitude] devient [longitude, latitude], l'ordre de MapLibre. */
//ms comment : Turns latitude and longitude into the order the map wants
export const lngLat = (p: Point): [number, number] => [p[1], p[0]];


/** Une carte dans la matiere du site : rues sombres, zoom au pincement,
    pas de rotation, commandes de zoom en haut a droite. */
//ms comment : Makes a map that looks like the site
export function creerCarte(conteneur: HTMLElement, centre: Point | null, zoom = 12, options?: OptionsCarte): CarteGL {
  const m = new CarteGL({
    container: conteneur,
    style: { version: 8, sources: {}, layers: [] },
    center: centre ? lngLat(centre) : [0, 20],
    zoom: centre ? zoom : 1.5,
    maxZoom: 18,
    /* L'attribution (OpenFreeMap, OpenMapTiles, OpenStreetMap) figure dans la
       page Mentions du pied de page pour ne pas charger la carte d'un bandeau blanc. */
    attributionControl: false,
    /* COMME GOOGLE MAPS, depuis le 14 novembre 2026. Mika : « je veux pouvoir
       zoomer sur la carte sans me prendre la tete a deplacer avec deux
       doigts, je veux que ca fonctionne comme Google Maps ». Les gestes
       cooperatifs exigeaient deux doigts pour deplacer et Ctrl pour zoomer a
       la molette : un doigt deplace maintenant, le pincement et la molette
       zooment, le double tap aussi. La molette ne va a la carte qu'apres
       un clic dessus (laisserDefiler, plus bas). */
    cooperativeGestures: false,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    locale: {
      'NavigationControl.ZoomIn': t.carteZoomPlus,
      'NavigationControl.ZoomOut': t.carteZoomMoins,
      'CooperativeGesturesHandler.WindowsHelpText': t.carteAideMolette,
      'CooperativeGesturesHandler.MacHelpText': t.carteAideMac,
      'CooperativeGesturesHandler.MobileHelpText': t.carteAideDoigts,
    },
  });
  const vueMonde = Boolean(options?.vueMonde);
  m.setStyle(STYLE, { diff: false, transformStyle: (_avant, apres) => retoucher(apres, vueMonde, planActuel()) });
  m.touchZoomRotate.disableRotation();
  m.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  laisserDefiler(m);
  //ms comment : Updates base map paint immediately when user toggles dark/cream mode
  const surMode = (): void => repaindreCarte(m);
  window.addEventListener(EVENEMENT_MODE, surMode);
  m.once('remove', () => window.removeEventListener(EVENEMENT_MODE, surMode));
  return m;
}

/* LA PAGE DEFILE PAR DESSUS LA CARTE. Mika, 27 decembre 2026 : « nous avons une
   carte au milieu ce qui fait que ca prend le focus ». La carte ne prend la
   molette qu'apres un clic dessus, et la rend quand la souris en sort. Au
   doigt, elle ne se deplace qu'apres un tap, et se rend d'un geste ailleurs.
   Pincer, Ctrl ou Cmd avec la molette, et les boutons zooment toujours. */
//ms comment : Lets the page scroll over a map until the map is clicked or tapped
function laisserDefiler(m: CarteGL): void {
  //ms comment : Box that holds the map
  const boite = m.getContainer();
  //ms comment : True on a touch screen
  const tactile = window.matchMedia('(pointer: coarse)').matches;
  //ms comment : True once the visitor has taken the map
  let prise = false;
  //ms comment : Takes the map or gives it back to the page
  const prendre = (oui: boolean): void => {
    prise = oui;
    if (!tactile) return;
    if (oui) m.dragPan.enable();
    else m.dragPan.disable();
  };
  //ms comment : Hides the wheel from the map so that the page scrolls
  const molette = (e: WheelEvent): void => {
    if (!prise && !e.ctrlKey && !e.metaKey) e.stopPropagation();
  };
  //ms comment : Gives the map back on a touch outside of it
  const ailleurs = (e: PointerEvent): void => {
    if (e.target instanceof Node && !boite.contains(e.target)) prendre(false);
  };

  prendre(false);
  boite.addEventListener('wheel', molette, { capture: true, passive: true });
  // Au doigt, c'est le tap qui prend : un balayage commence aussi par pointerdown.
  boite.addEventListener(tactile ? 'click' : 'pointerdown', () => prendre(true), { capture: true });
  if (tactile) document.addEventListener('pointerdown', ailleurs);
  else boite.addEventListener('mouseleave', () => prendre(false));
  m.once('remove', () => document.removeEventListener('pointerdown', ailleurs));
}
