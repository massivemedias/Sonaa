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
import { ecouterLeTheme, themeEnCours, type Theme } from '../lib/theme.ts';
import { t } from '../langue/langue.ts';

/* LE DESSIN DES TUILES TOURNE DANS UN WORKER que MapLibre cherche a cote de
   son propre fichier. Vite renomme et regroupe tout : on lui donne donc
   l'adresse du worker tel que Vite l'a construit. */
import adresseDuWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import './carte.css';

setWorkerUrl(adresseDuWorker);

const STYLE = 'https://tiles.openfreemap.org/styles/dark';

/* LES TEINTES DU PLAN. Le style sombre d'origine dessine les rues a peine
   plus claires que le fond ; ici elles montent d'un cran par importance, et
   le fond prend la teinte du site. */
/* L'EAU ET LES PARCS EN MONOCHROME depuis le 13 novembre 2026 : le bleu
   et le vert du style d'origine faisaient la carte de n'importe quel site
   (Mika : « les couleurs, ca fait trop IA »). L'eau est plus sombre que la
   terre, les parcs a peine plus chauds : seuls les lieux portent la couleur. */
interface Plan {
  readonly terre: string;
  readonly eau: string;
  readonly parc: string;
  readonly quartier: string;
  readonly bati: string;
  readonly sentier: string;
  readonly rue: string;
  readonly bord: string;
  readonly avenue: string;
  readonly autoroute: string;
  readonly rail: string;
  readonly nomDeRue: string;
  readonly nomDAutoroute: string;
  readonly nomDeLEau: string;
  readonly nomDeLieu: string;
}
const PLANS: Record<Theme, Plan> = {
  sombre: {
    terre: '#121212',
    eau: '#050505',
    parc: '#151515',
    quartier: '#141414',
    bati: '#1b1b1b',
    sentier: '#2a2a2a',
    rue: '#333333',
    bord: '#1e1e1e',
    avenue: '#484848',
    autoroute: '#5a5a5a',
    rail: '#2c2c2c',
    nomDeRue: '#999999',
    nomDAutoroute: '#aaaaaa',
    nomDeLEau: '#737373',
    nomDeLieu: '#c4c4c4',
  },
  /* RETRO : le brun et le blanc casse de Sonaa Studio. */
  retro: {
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
  },
};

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
const PLACES = /^place_/;

const retoucheDe = (id: string, p: Plan): Record<string, unknown> | null =>
  retouches(p)[id] ?? (PLACES.test(id) ? { 'text-color': p.nomDeLieu, 'text-halo-color': p.terre } : null);

function retoucher(style: StyleSpecification): StyleSpecification {
  const plan = PLANS[themeEnCours()];
  return {
    ...style,
    layers: style.layers.map((couche) => {
      const r = retoucheDe(couche.id, plan);
      return r && 'paint' in couche ? ({ ...couche, paint: { ...couche.paint, ...r } } as typeof couche) : couche;
    }),
  };
}

/* CE QU'ON POSE SUR LE PLAN. MapLibre ne lit pas les variables CSS : les
   teintes de l'accent, de l'encre et du bord sont donc ecrites ici, une fois
   par theme, pour toutes les cartes. */
interface Teintes {
  readonly accent: string;
  readonly surAccent: string;
  readonly bord: string;
  readonly encre: string;
  readonly terre: string;
}
const TEINTES_POSEES: Record<Theme, Teintes> = {
  sombre: { accent: '#ffc503', surAccent: '#000000', bord: '#000000', encre: '#e7e7e7', terre: '#121212' },
  retro: { accent: '#ffc857', surAccent: '#080605', bord: '#080503', encre: '#f1faee', terre: '#1a120c' },
};
export const teintesPosees = (): Teintes => TEINTES_POSEES[themeEnCours()];

/** Rejoue `peindre` a chaque changement de theme, tant que la carte vit. */
export function suivreLeTheme(m: CarteGL, peindre: () => void): void {
  const arreter = ecouterLeTheme(peindre);
  m.once('remove', arreter);
}

function repeindreLePlan(m: CarteGL): void {
  const plan = PLANS[themeEnCours()];
  for (const couche of m.getStyle()?.layers ?? []) {
    const r = retoucheDe(couche.id, plan);
    for (const [cle, valeur] of Object.entries(r ?? {})) {
      m.setPaintProperty(couche.id, cle as 'fill-color', valeur as string);
    }
  }
}

/** [latitude, longitude] devient [longitude, latitude], l'ordre de MapLibre. */
export const lngLat = (p: Point): [number, number] => [p[1], p[0]];


/** Une carte dans la matiere du site : rues sombres, zoom au pincement,
    pas de rotation, commandes de zoom en haut a droite. */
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
       zooment, le double tap aussi. La page se fait defiler hors de la
       carte, qui ne prend qu'une partie de l'ecran. */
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
  suivreLeTheme(m, () => repeindreLePlan(m));
  m.touchZoomRotate.disableRotation();
  m.addControl(new NavigationControl({ showCompass: false }), 'top-right');
  return m;
}
