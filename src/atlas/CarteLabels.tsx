/* LA CARTE DES LABELS, VILLE PAR VILLE, ET LA LISTE D'UNE VILLE.
 *
 * Mika, le 23 novembre 2026 : « je veux que tu fasses une map aussi pour
 * indiquer ou se trouvent les maisons meres des labels meme si c'est
 * international, par exemple VRSTL Records est international pour les
 * artistes mais c'est base a Montreal pour l'instant donc Canada ».
 *
 * Puis, devant la premiere version : « ca veut etre trop precis, on doit
 * juste rester sur les villes et pas les rues, donc quand on arrive dans une
 * ville on a la liste bien presentee », et « les adresses exactes on s'en
 * fout, l'important ce sont les villes et pays ».
 *
 * Et le 24 novembre, devant le nuage de points de Montreal : « des que nous
 * zoomons pour arriver a cette vue, au lieu de cette vue je veux juste une
 * liste ».
 *
 * La carte ne dessine donc que des villes, un point par ville, et elle ne
 * descend jamais a l'echelle des rues : des qu'on zoome jusqu'a une ville,
 * ou qu'on la touche, la carte cede la place a la liste de ses labels. Un
 * bouton ramene la carte. A cote de la carte, une colonne range les villes.
 * Le regroupement est dans src/lib/villes-des-labels.ts. */

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ExpressionSpecification, GeoJSONSource, LngLatBoundsLike, Map as CarteGL } from 'maplibre-gl';
import { creerCarte, teintesCarteRetro, type TeintesCarteRetro } from './fond-de-carte.ts';
import { EVENEMENT_MODE } from '../lib/theme.ts';
import { LogoLabel } from './LogoLabel.tsx';
import { nomDuPays, type EntreeLabel } from '../lib/labels.ts';
import { lieuxDesLabels, type LieuDeLabels } from '../lib/villes-des-labels.ts';
import { langue, t } from '../langue/langue.ts';

//ms comment : Part of the world shown on the map
type ZoneCarte = 'monde' | 'montreal' | 'ameriques' | 'europe' | 'asie-afrique';

//ms comment : Frame of each part of the world
const CADRES_ZONES: Record<Exclude<ZoneCarte, 'montreal'>, LngLatBoundsLike> = {
  monde: [
    [-132, -42],
    [156, 64],
  ],
  ameriques: [
    [-126, -36],
    [-42, 54],
  ],
  europe: [
    [-10.5, 36.0],
    [31.5, 61.5],
  ],
  'asie-afrique': [
    [-10, -36],
    [155, 52],
  ],
};

//ms comment : Name of the layer of the cities
const SOURCE_ID = 'villes-des-labels';
//ms comment : Name of the layer holding the retro world graticule
const GRILLE_SOURCE_ID = 'lbc-grille-src';

//ms comment : Four-step colour tier for a label count (1-4, 5-29, 30-149, 150+)
const palierDe = (n: number): '1' | '2' | '3' | '4' =>
  n >= 150 ? '4' : n >= 30 ? '3' : n >= 5 ? '2' : '1';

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

//ms comment : MapLibre colour expression matching the four-step retro ribbon scale
const couleurParTotal = (prop: 'total' | 'n', tc: TeintesCarteRetro): ExpressionSpecification => [
  'step',
  ['get', prop],
  tc.palier1,
  5,
  tc.palier2,
  30,
  tc.palier3,
  150,
  tc.palier4,
];

//ms comment : MapLibre text colour expression keeping AA+ contrast on every cluster tier
const encreParTotal = (prop: 'total' | 'n', tc: TeintesCarteRetro): ExpressionSpecification => [
  'step',
  ['get', prop],
  tc.encre1,
  5,
  tc.encre23,
  150,
  tc.encre4,
];

/* LE ZOOM D'UNE VILLE. A 7,5, une agglomeration remplit le cadre : c'est la
   que la carte devient la liste. Elle ne zoome pas plus pres, il n'y a pas
   de rues a montrer. */
//ms comment : Zoom from which a city becomes a list
const ZOOM_LISTE = 7.5;
/* En revenant de la liste, la carte se pose sur la region de la ville. */
//ms comment : Zoom used when coming back from a city
const ZOOM_RETOUR = 5;
//ms comment : Zoom used when coming back from a country
const ZOOM_RETOUR_PAYS = 4;
//ms comment : Number of cities named first
const VILLES_EN_TETE = 15;

/* LE RAYON D'UNE VILLE SUIT SON NOMBRE DE LABELS, par paliers : un label,
   deux, cinq, dix, trente, cent. Le decalage du nom, en em, suit le rayon. */
//ms comment : Size of a city on the map, from its number of labels
const RAYON_VILLE: ExpressionSpecification = ['step', ['get', 'n'], 7, 2, 9, 5, 11, 10, 14, 30, 18, 100, 22];
//ms comment : Distance between a city and its name
const DECALAGE_NOM: ExpressionSpecification = ['step', ['get', 'n'], 0.95, 2, 1.1, 5, 1.3, 10, 1.55, 30, 1.85, 100, 2.2];

//ms comment : Name of a place: its city or its country
const nomDuLieu = (l: LieuDeLabels): string =>
  l.ville ? (langue === 'en' ? l.ville.en : l.ville.fr) : l.pays ? nomDuPays(l.pays, langue) : '';

//ms comment : Region of a place
const regionDuLieu = (l: LieuDeLabels): string | null =>
  !l.ville ? t.labelsCarteSansVille : l.quebec ? t.labelQuebecCanada : l.pays ? nomDuPays(l.pays, langue) : null;

//ms comment : What the map of the labels receives
interface PropsCarteLabels {
  /** Tous les labels, pour les nombres du chapeau. */
  //ms comment : Every label, for the numbers at the top
  readonly toutes: readonly EntreeLabel[];
  /** Ceux que la recherche et le filtre par pays laissent passer. */
  //ms comment : Entries
  readonly entrees: readonly EntreeLabel[];
  //ms comment : True when a search or a filter is on
  readonly filtreActif: boolean;
  //ms comment : Label to show at the start
  readonly slugCible: string | null;
}

//ms comment : The map of the labels
export function CarteLabels({ toutes, entrees, filtreActif, slugCible }: PropsCarteLabels) {
  //ms comment : The whole block
  const blocRef = useRef<HTMLDivElement | null>(null);
  //ms comment : The element that holds the map
  const conteneurRef = useRef<HTMLDivElement | null>(null);
  //ms comment : The map
  const carteRef = useRef<CarteGL | null>(null);
  //ms comment : True once the map is ready
  const preteRef = useRef(false);
  //ms comment : Part of the world shown
  const [zone, setZone] = useState<ZoneCarte>('monde');
  //ms comment : Place opened as a list
  const [choix, setChoix] = useState<string | null>(null);
  //ms comment : Label pointed out in the list
  const [labelMis, setLabelMis] = useState<string | null>(null);
  //ms comment : True when the whole list of places is open
  const [indexComplet, setIndexComplet] = useState(false);

  //ms comment : Numbers written at the top
  const chapeau = useMemo(() => {
    const { villes } = lieuxDesLabels(toutes);
    return {
      labels: villes.reduce((n, v) => n + v.labels.length, 0),
      villes: villes.length,
      pays: new Set(villes.map((v) => v.pays).filter(Boolean)).size,
    };
  }, [toutes]);

  //ms comment : Labels grouped by city, and those without a city
  const { villes, sansVille } = useMemo(() => lieuxDesLabels(entrees), [entrees]);
  //ms comment : The places, by identifier
  const parId = useMemo(() => new Map([...villes, ...sansVille].map((l) => [l.id, l])), [villes, sansVille]);
  //ms comment : The same places, for the events of the map
  const parIdRef = useRef(parId);
  parIdRef.current = parId;
  /* La liste d'un lieu remplace la carte tant qu'un lieu est choisi. */
  const lieuChoisi = choix ? (parId.get(choix) ?? null) : null;
  /* Ou poser la carte quand elle revient : sur la region du lieu quitte, ou
     sur le cadre d'une zone. Applique une fois la carte de nouveau visible. */
  //ms comment : Where to put the map when the list closes
  const retourRef = useRef<{ readonly lieu: LieuDeLabels } | { readonly cadre: LngLatBoundsLike } | null>(null);

  //ms comment : The cities in the format of the map
  const geojson = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: villes.map((l) => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [l.centre[1], l.centre[0]] },
        properties: { id: l.id, nom: nomDuLieu(l), n: l.labels.length },
      })),
    }),
    [villes]
  );
  //ms comment : The same, for the events of the map
  const geojsonRef = useRef(geojson);
  geojsonRef.current = geojson;

  /* Ouvre la liste d'un lieu a la place de la carte. */
  //ms comment : Opens the list of a place
  const ouvrir = (l: LieuDeLabels, slug: string | null = null): void => {
    setChoix(l.id);
    setLabelMis(slug);
  };
  //ms comment : The same, for the events of the map
  const ouvrirRef = useRef(ouvrir);
  ouvrirRef.current = ouvrir;

  /* Ferme la liste : la carte revient, posee sur la region du lieu quitte. */
  //ms comment : Closes the list and shows the map again
  const revenirALaCarte = (): void => {
    if (lieuChoisi) retourRef.current = { lieu: lieuChoisi };
    setChoix(null);
    setLabelMis(null);
  };

  /* Montage de MapLibre et des couches de villes. */
  //ms comment : Makes the map and its cities
  useEffect(() => {
    const el = conteneurRef.current;
    if (!el) return;

    let carte: CarteGL | null = null;
    try {
      carte = creerCarte(el, [22, -12], 1.45, { vueMonde: true });
      carte.setRenderWorldCopies(false);
      carte.setMinZoom(0.6);
      carte.setMaxZoom(ZOOM_LISTE);
      carteRef.current = carte;
    } catch {
      /* Environnement sans WebGL (tests jsdom) : la liste des villes reste. */
      return;
    }

    //ms comment : Adds the cities to the map
    const installerCouches = (): void => {
      if (!carte || preteRef.current || carte.getSource(SOURCE_ID)) return;
      preteRef.current = true;

      /* La police deja servie par le style OpenFreeMap. */
      const coucheTexte = carte
        .getStyle()
        ?.layers?.find((l): l is Extract<typeof l, { type: 'symbol' }> => l.type === 'symbol');
      const police = (coucheTexte?.layout?.['text-font'] as string[] | undefined) ?? ['Noto Sans Bold'];

      carte.addSource(SOURCE_ID, {
        type: 'geojson',
        data: geojsonRef.current,
        cluster: true,
        clusterMaxZoom: 5,
        clusterRadius: 44,
        clusterProperties: { total: ['+', ['get', 'n']] },
      });

      const tc = teintesCarteRetro();
      const avantCouche = carte.getStyle()?.layers?.find((l) => l.id.startsWith('place_'))?.id;

      carte.addSource(GRILLE_SOURCE_ID, {
        type: 'geojson',
        data: graticuleGeoJson(),
      });
      carte.addLayer(
        {
          id: 'lbc-grille',
          type: 'line',
          source: GRILLE_SOURCE_ID,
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
          id: 'lbc-equateur',
          type: 'line',
          source: GRILLE_SOURCE_ID,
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

      /* Outer vinyl-groove ring around major hubs (30+ labels). */
      carte.addLayer({
        id: 'lbc-grappes-anneau',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['all', ['has', 'point_count'], ['>=', ['get', 'total'], 30]],
        paint: {
          'circle-color': 'transparent',
          'circle-radius': ['step', ['get', 'total'], 20, 50, 27, 200, 32],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': tc.anneau,
          'circle-stroke-opacity': 0.52,
        },
      });

      /* A l'echelle du monde, les villes proches se regroupent : le chiffre
         est la somme de leurs labels. */
      carte.addLayer({
        id: 'lbc-grappes',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': couleurParTotal('total', tc),
          'circle-radius': ['step', ['get', 'total'], 15, 10, 18, 50, 22, 200, 27],
          'circle-stroke-width': 2.2,
          'circle-stroke-color': tc.bordDisque,
        },
      });
      carte.addLayer({
        id: 'lbc-grappes-n',
        type: 'symbol',
        source: SOURCE_ID,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['to-string', ['get', 'total']],
          'text-font': police,
          'text-size': 11.5,
          'text-allow-overlap': true,
          'text-ignore-placement': true,
        },
        paint: { 'text-color': encreParTotal('total', tc) },
      });
      carte.addLayer({
        id: 'lbc-villes-anneau',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['all', ['!', ['has', 'point_count']], ['>=', ['get', 'n'], 30]],
        paint: {
          'circle-color': 'transparent',
          'circle-radius': ['step', ['get', 'n'], 19, 30, 23, 100, 27],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': tc.anneau,
          'circle-stroke-opacity': 0.52,
        },
      });
      carte.addLayer({
        id: 'lbc-villes',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': couleurParTotal('n', tc),
          'circle-radius': RAYON_VILLE,
          'circle-stroke-width': 2.2,
          'circle-stroke-color': tc.bordDisque,
        },
      });
      carte.addLayer({
        id: 'lbc-villes-n',
        type: 'symbol',
        source: SOURCE_ID,
        filter: ['all', ['!', ['has', 'point_count']], ['>=', ['get', 'n'], 2]],
        layout: {
          'text-field': ['to-string', ['get', 'n']],
          'text-font': police,
          'text-size': 10.5,
          'text-allow-overlap': true,
          'text-ignore-placement': true,
        },
        paint: { 'text-color': encreParTotal('n', tc) },
      });
      /* Le nom de la ville a cote de son point. Les grandes villes passent
         d'abord quand deux noms se chevauchent. */
      carte.addLayer({
        id: 'lbc-villes-noms',
        type: 'symbol',
        source: SOURCE_ID,
        filter: ['!', ['has', 'point_count']],
        layout: {
          'text-field': ['get', 'nom'],
          'text-font': police,
          'text-size': 12.5,
          'text-variable-anchor': ['left', 'right', 'top', 'bottom'],
          'text-radial-offset': DECALAGE_NOM,
          'text-justify': 'auto',
          'symbol-sort-key': ['*', -1, ['get', 'n']],
        },
        paint: {
          'text-color': tc.nomVille,
          'text-halo-color': tc.haloVille,
          'text-halo-width': 2,
        },
      });

      carte.on('click', 'lbc-grappes', (ev) => {
        if (!carte) return;
        const f = ev.features?.[0];
        const clusterId = f?.properties?.['cluster_id'] as number | undefined;
        const coords = f?.geometry?.type === 'Point' ? (f.geometry.coordinates as [number, number]) : null;
        const src = carte.getSource(SOURCE_ID) as GeoJSONSource | undefined;
        if (clusterId === undefined || !coords || !src) return;
        void src.getClusterExpansionZoom(clusterId).then((zoomCible) => {
          carte?.easeTo({ center: coords, zoom: Math.min(zoomCible + 0.3, ZOOM_LISTE - 1), duration: 480 });
        });
      });

      carte.on('click', 'lbc-villes', (ev) => {
        const id = ev.features?.[0]?.properties?.['id'] as string | undefined;
        const lieu = id ? parIdRef.current.get(id) : undefined;
        if (lieu) ouvrirRef.current(lieu);
      });

      /* ZOOMER JUSQU'A UNE VILLE OUVRE SA LISTE. Au zoom d'une agglomeration,
         la ville la plus proche du centre du cadre s'ouvre ; s'il n'y en a
         aucune dans le cadre, la carte reste, et elle ne zoome pas plus. */
      carte.on('zoomend', () => {
        if (!carte || carte.getZoom() < ZOOM_LISTE - 0.05 || !carte.getLayer('lbc-villes')) return;
        const centre = carte.project(carte.getCenter());
        let meilleur: { id: string; d: number } | null = null;
        for (const f of carte.queryRenderedFeatures({ layers: ['lbc-villes'] })) {
          const id = f.properties?.['id'] as string | undefined;
          if (!id || f.geometry.type !== 'Point') continue;
          const p = carte.project(f.geometry.coordinates as [number, number]);
          const d = Math.hypot(p.x - centre.x, p.y - centre.y);
          if (!meilleur || d < meilleur.d) meilleur = { id, d };
        }
        const lieu = meilleur ? parIdRef.current.get(meilleur.id) : undefined;
        if (lieu) ouvrirRef.current(lieu);
      });

      for (const idCouche of ['lbc-grappes', 'lbc-villes']) {
        carte.on('mouseenter', idCouche, () => {
          if (carte) carte.getCanvas().style.cursor = 'pointer';
        });
        carte.on('mouseleave', idCouche, () => {
          if (carte) carte.getCanvas().style.cursor = '';
        });
      }

      carte.fitBounds(CADRES_ZONES.monde, { padding: 30, duration: 0 });
    };

    carte.on('load', installerCouches);
    if (carte.isStyleLoaded()) installerCouches();

    //ms comment : Repaints custom label layers when user switches dark/cream theme
    const surMode = (): void => {
      if (!carte || !preteRef.current) return;
      const tc = teintesCarteRetro();
      const maj = (
        id: string,
        prop: Parameters<CarteGL['setPaintProperty']>[1],
        val: Parameters<CarteGL['setPaintProperty']>[2]
      ): void => {
        if (carte?.getLayer(id)) carte.setPaintProperty(id, prop, val);
      };
      maj('lbc-grille', 'line-color', tc.grille);
      maj('lbc-grille', 'line-opacity', tc.grilleOpacite);
      maj('lbc-equateur', 'line-color', tc.equateur);
      maj('lbc-equateur', 'line-opacity', tc.equateurOpacite);
      maj('lbc-grappes-anneau', 'circle-stroke-color', tc.anneau);
      maj('lbc-grappes', 'circle-color', couleurParTotal('total', tc));
      maj('lbc-grappes', 'circle-stroke-color', tc.bordDisque);
      maj('lbc-grappes-n', 'text-color', encreParTotal('total', tc));
      maj('lbc-villes-anneau', 'circle-stroke-color', tc.anneau);
      maj('lbc-villes', 'circle-color', couleurParTotal('n', tc));
      maj('lbc-villes', 'circle-stroke-color', tc.bordDisque);
      maj('lbc-villes-n', 'text-color', encreParTotal('n', tc));
      maj('lbc-villes-noms', 'text-color', tc.nomVille);
      maj('lbc-villes-noms', 'text-halo-color', tc.haloVille);
    };
    window.addEventListener(EVENEMENT_MODE, surMode);

    return () => {
      window.removeEventListener(EVENEMENT_MODE, surMode);
      preteRef.current = false;
      carte?.remove();
      carteRef.current = null;
    };
  }, []);

  /* LE RETOUR A LA CARTE. Cachee pendant la liste, elle reprend sa taille et
     se pose sur la region du lieu quitte, assez loin pour ne pas rouvrir la
     liste aussitot. */
  //ms comment : Puts the map back in place when the list closes
  useEffect(() => {
    if (lieuChoisi) return;
    const carte = carteRef.current;
    const retour = retourRef.current;
    retourRef.current = null;
    if (!carte) return;
    carte.resize();
    if (retour && 'lieu' in retour) {
      const { centre, ville } = retour.lieu;
      carte.jumpTo({ center: [centre[1], centre[0]], zoom: ville ? ZOOM_RETOUR : ZOOM_RETOUR_PAYS });
    } else if (retour) {
      carte.fitBounds(retour.cadre, { padding: 32, duration: 0 });
    }
  }, [lieuChoisi]);

  /* La recherche et le filtre par pays redessinent les villes. Un seul lieu
     restant ouvre sa liste. */
  //ms comment : Draws the cities again after a search or a filter
  useEffect(() => {
    const carte = carteRef.current;
    if (carte && preteRef.current) {
      const src = carte.getSource(SOURCE_ID) as GeoJSONSource | undefined;
      if (src) src.setData(geojson);
    }
    if (!filtreActif) return;
    const lieux = [...villes, ...sansVille];
    if (lieux.length === 1 && lieux[0]) {
      ouvrirRef.current(lieux[0]);
      return;
    }
    if (!carte || villes.length < 2) return;
    let minLng = 180;
    let maxLng = -180;
    let minLat = 90;
    let maxLat = -90;
    for (const v of villes) {
      const [lat, lng] = v.centre;
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
    carte.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      { padding: 56, maxZoom: ZOOM_RETOUR + 1, duration: 600 }
    );
  }, [geojson, villes, sansVille, filtreActif]);

  /* Depuis la fiche d'un label (?carte=<slug>) : la liste de sa ville
     s'ouvre, le label y est marque. */
  //ms comment : Opens the city of the label asked by the address
  useEffect(() => {
    if (!slugCible) return;
    const lieu = [...parIdRef.current.values()].find((l) => l.labels.some((e) => e.s === slugCible));
    if (lieu) ouvrirRef.current(lieu, slugCible);
  }, [slugCible]);

  /* A l'ouverture d'une liste, son titre vient en vue ; un label marque
     vient au milieu de l'ecran. */
  //ms comment : Brings the open list into sight
  useEffect(() => {
    if (!lieuChoisi) return;
    const id = window.setTimeout(() => {
      const ligne = blocRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
      if (ligne) {
        ligne.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const bloc = blocRef.current;
      if (bloc && bloc.getBoundingClientRect().top < 0) bloc.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(id);
  }, [lieuChoisi, labelMis]);

  //ms comment : Moves the map to a part of the world
  const allerZone = (z: ZoneCarte): void => {
    setZone(z);
    /* Montreal & Quebec ouvre la liste de Montreal : c'est la ville qu'on y vient voir. */
    if (z === 'montreal') {
      const montreal = villes.find((v) => v.id === 'montreal');
      if (montreal) ouvrir(montreal);
      return;
    }
    if (lieuChoisi) {
      setChoix(null);
      setLabelMis(null);
      retourRef.current = { cadre: CADRES_ZONES[z] };
      return;
    }
    carteRef.current?.fitBounds(CADRES_ZONES[z], { padding: 32, duration: 550 });
  };

  const villesMontrees = indexComplet ? villes : villes.slice(0, VILLES_EN_TETE);
  const maxLabels = villes[0]?.labels.length ?? 1;
  //ms comment : One place in the list of places, with retro rank square and proportion bar
  const ligneDeLieu = (l: LieuDeLabels, rang?: number) => {
    const palier = palierDe(l.labels.length);
    const largeur = Math.max(6, Math.round((l.labels.length / maxLabels) * 100));
    return (
      <li key={l.id}>
        <button type="button" className="lbc-ville" onClick={() => ouvrir(l)}>
          <span className="lbc-ville-rang" data-palier={palier} aria-hidden="true">
            {rang !== undefined ? String(rang + 1).padStart(2, '0') : '--'}
          </span>
          <span className="lbc-ville-info">
            <span className="lbc-ville-nom">{nomDuLieu(l)}</span>
            {l.ville && <span className="lbc-ville-pays">{regionDuLieu(l)}</span>}
            <span className="lbc-ville-jauge" aria-hidden="true">
              <span data-palier={palier} style={{ width: `${largeur}%` }} />
            </span>
          </span>
          <span className="lbc-ville-n">{l.labels.length}</span>
        </button>
      </li>
    );
  };

  return (
    <div ref={blocRef} className="lbg-section lbc-bloc">
      <div className="lbc-entete">
        <div className="lbc-titres">
          <h2 className="lb-titre">{t.labelsCarteTitre}</h2>
          <p className="lb-note">{t.labelsCarteSousTitre(chapeau.labels, chapeau.villes, chapeau.pays)}</p>
        </div>
        <div className="lbc-zones" role="group" aria-label={t.labelsCarteTitre}>
          {(
            [
              ['monde', t.labelsZoneMonde],
              ['montreal', t.labelsZoneMontreal],
              ['ameriques', t.labelsZoneAmeriques],
              ['europe', t.labelsZoneEurope],
              ['asie-afrique', t.labelsZoneAsieAfrique],
            ] as const
          ).map(([cle, libelle]) => (
            <button
              key={cle}
              type="button"
              className="lbc-zone"
              aria-pressed={zone === cle && !filtreActif}
              onClick={() => allerZone(cle)}
            >
              {libelle}
            </button>
          ))}
        </div>
      </div>

      {/* La carte reste montee pendant la liste : la rouvrir ne recharge rien. */}
      <div className="lbc-corps" hidden={lieuChoisi !== null}>
        <div className="lbc-carte-col">
          <div ref={conteneurRef} className="lbc-cadre" />
          <div className="lbc-legende" aria-label={t.labelsCarteLegende}>
            <span className="lbc-legende-titre">{t.labelsCarteLegende}</span>
            <ul className="lbc-legende-paliers">
              <li>
                <span className="lbc-legende-puce" data-palier="1" aria-hidden="true" />
                <span>1-4</span>
              </li>
              <li>
                <span className="lbc-legende-puce" data-palier="2" aria-hidden="true" />
                <span>5-29</span>
              </li>
              <li>
                <span className="lbc-legende-puce" data-palier="3" aria-hidden="true" />
                <span>30-149</span>
              </li>
              <li>
                <span className="lbc-legende-puce" data-palier="4" aria-hidden="true" />
                <span>150+</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="lbc-panneau">
          <div className="lbc-panneau-tete">
            <h3 className="lbc-index-titre">{t.labelsCarteVilles}</h3>
            <span className="lbc-index-total">{villes.length}</span>
          </div>
          {villes.length === 0 && sansVille.length === 0 ? (
            <p className="lb-note lbc-vide">{t.labelsAucun}</p>
          ) : (
            <ol className="lbc-villes">{villesMontrees.map((l, i) => ligneDeLieu(l, i))}</ol>
          )}
          {!indexComplet && villes.length > VILLES_EN_TETE && (
            <button type="button" className="lbc-tout" onClick={() => setIndexComplet(true)}>
              {t.labelsCarteToutesVilles(villes.length)}
            </button>
          )}
          {(indexComplet || villes.length <= VILLES_EN_TETE) && sansVille.length > 0 && (
            <>
              <div className="lbc-panneau-tete lbc-panneau-tete-suite">
                <h3 className="lbc-index-titre">{t.labelsCarteSansVille}</h3>
                <span className="lbc-index-total">{sansVille.length}</span>
              </div>
              <ol className="lbc-villes">{sansVille.map((l) => ligneDeLieu(l))}</ol>
            </>
          )}
        </div>
      </div>

      {lieuChoisi && (
        <div className="lbc-liste" aria-live="polite">
          <button type="button" className="lbc-retour" onClick={revenirALaCarte}>
            {t.labelsCarteRetour}
          </button>
          <h3 className="lbc-lieu-nom">{nomDuLieu(lieuChoisi)}</h3>
          <p className="lbc-lieu-faits">
            {[regionDuLieu(lieuChoisi), t.labelsCarteNombre(lieuChoisi.labels.length)].filter(Boolean).join(' · ')}
          </p>
          <ol className="lbc-labels">
            {lieuChoisi.labels.map((e) => (
              <li key={e.s} aria-current={e.s === labelMis ? 'true' : undefined}>
                <a href={`#/labels/${e.s}`}>
                  <LogoLabel nom={e.n} url={e.l} taille="petit" />
                  <span className="lbc-label-nom">{e.n}</span>
                  <span className="lbc-label-faits">
                    {[e.a ? t.labelFonde(e.a) : null, e.c > 0 ? t.labelResultat(e.c) : null].filter(Boolean).join(' · ')}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
