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
import { t } from '../langue/langue.ts';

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
  //ms comment : Names of the streets
  readonly nomDeRue: string;
  //ms comment : Names of the highways
  readonly nomDAutoroute: string;
  //ms comment : Names of the waters
  readonly nomDeLEau: string;
  //ms comment : Names of the places
  readonly nomDeLieu: string;
}
/* Le brun et le blanc casse de Sonaa Studio. */
//ms comment : The colours used: brown and off-white
const PLAN: Plan = {
  terre: '#1a120c',
  eau: '#13232a',
  parc: '#1c1a0f',
  quartier: '#1e150e',
  bati: '#271c14',
  sentier: '#32251b',
  rue: '#392b20',
  bord: '#0f0a06',
  avenue: '#4e3c2d',
  autoroute: '#5f4a38',
  rail: '#31241a',
  nomDeRue: '#aea596',
  nomDAutoroute: '#cfcfc1',
  nomDeLEau: '#7d7265',
  nomDeLieu: '#f1faee',
};

//ms comment : Changes to make to each layer of the map
const retouches = (p: Plan): Record<string, Record<string, unknown>> => ({
  background: { 'background-color': p.terre },
  water: { 'fill-color': p.eau },
  waterway: { 'line-color': p.eau },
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
  highway_name_other: { 'text-color': p.nomDeRue, 'text-halo-color': p.terre, 'text-halo-width': 1.2 },
  highway_name_motorway: { 'text-color': p.nomDAutoroute },
  water_name: { 'text-color': p.nomDeLEau },
});
//ms comment : Layers that hold the names of places
const PLACES = /^place_/;

//ms comment : Change to make to a layer, or null
const retoucheDe = (id: string, p: Plan): Record<string, unknown> | null =>
  retouches(p)[id] ?? (PLACES.test(id) ? { 'text-color': p.nomDeLieu, 'text-halo-color': p.terre } : null);

//ms comment : Puts our colours on the map
function retoucher(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((couche) => {
      const r = retoucheDe(couche.id, PLAN);
      return r && 'paint' in couche ? ({ ...couche, paint: { ...couche.paint, ...r } } as typeof couche) : couche;
    }),
  };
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
export const TEINTES_POSEES: Teintes = { accent: '#ffc857', surAccent: '#080605', bord: '#080503', encre: '#f1faee', terre: '#1a120c' };

/** [latitude, longitude] devient [longitude, latitude], l'ordre de MapLibre. */
//ms comment : Turns latitude and longitude into the order the map wants
export const lngLat = (p: Point): [number, number] => [p[1], p[0]];


/** Une carte dans la matiere du site : rues sombres, zoom au pincement,
    pas de rotation, commandes de zoom en haut a droite. */
//ms comment : Makes a map that looks like the site
export function creerCarte(conteneur: HTMLElement, centre: Point | null, zoom = 12): CarteGL {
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
  m.setStyle(STYLE, { diff: false, transformStyle: (_avant, apres) => retoucher(apres) });
  m.touchZoomRotate.disableRotation();
  m.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  laisserDefiler(m);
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
