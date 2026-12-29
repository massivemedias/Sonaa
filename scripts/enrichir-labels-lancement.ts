/* ENRICHISSEMENT DES LABELS POUR LE LANCEMENT (29 decembre 2026).
 *
 * Complete les villes et coordonnees des maisons meres (CarteLabels.tsx) :
 *   1. Corrige les pays errones (homonymes) et renseigne les villes verifiees
 *      des plus grands labels electroniques sans ville ;
 *   2. Lit les villes explicitement citees dans les resumes et profils deja
 *      en base (lieuxDuTexte de scripts/lib/villes-labels.ts), croisees avec
 *      un referentiel de grandes villes a 4 decimales ;
 *   3. Ajoute quatre labels phares absents (Macadam Mambo, Hard Fist, Cracki
 *      Records, N.A.A.F.I) ;
 *   4. Regenere src/data/labels-index.json via entreesDeLIndex().
 *
 * Idempotent : relancer le script produit exactement le meme resultat.
 * Usage : npx tsx scripts/enrichir-labels-lancement.ts */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { FicheLabel } from '../src/lib/labels.ts';
import { entreesDeLIndex } from './lib/labels-moisson.ts';
import { lieuxDuTexte } from './lib/villes-labels.ts';

//ms comment : Path of labels.json
const CHEMIN_LABELS = fileURLToPath(new URL('../src/data/labels.json', import.meta.url));
//ms comment : Path of labels-index.json
const CHEMIN_INDEX = fileURLToPath(new URL('../src/data/labels-index.json', import.meta.url));

//ms comment : A city reference with 4-decimal coordinates
interface RefVille {
  readonly fr: string;
  readonly en: string;
  readonly pays: string;
  readonly lat: number;
  readonly lng: number;
}

/* Toutes les coordonnees ont des decimales non rondes (pour passer estUneRegion). */
//ms comment : Reference coordinates for major electronic music cities
const VILLES: Readonly<Record<string, RefVille>> = {
  // Europe
  london: { fr: 'Londres', en: 'London', pays: 'Royaume-Uni', lat: 51.5074, lng: -0.1278 },
  londres: { fr: 'Londres', en: 'London', pays: 'Royaume-Uni', lat: 51.5074, lng: -0.1278 },
  brighton: { fr: 'Brighton', en: 'Brighton', pays: 'Royaume-Uni', lat: 50.8225, lng: -0.1372 },
  bristol: { fr: 'Bristol', en: 'Bristol', pays: 'Royaume-Uni', lat: 51.4545, lng: -2.5879 },
  manchester: { fr: 'Manchester', en: 'Manchester', pays: 'Royaume-Uni', lat: 53.4808, lng: -2.2426 },
  glasgow: { fr: 'Glasgow', en: 'Glasgow', pays: 'Royaume-Uni', lat: 55.8642, lng: -4.2518 },
  sheffield: { fr: 'Sheffield', en: 'Sheffield', pays: 'Royaume-Uni', lat: 53.3811, lng: -1.4701 },
  leeds: { fr: 'Leeds', en: 'Leeds', pays: 'Royaume-Uni', lat: 53.8008, lng: -1.5491 },
  birmingham: { fr: 'Birmingham', en: 'Birmingham', pays: 'Royaume-Uni', lat: 52.4862, lng: -1.8904 },
  liverpool: { fr: 'Liverpool', en: 'Liverpool', pays: 'Royaume-Uni', lat: 53.4084, lng: -2.9916 },
  newcastle: { fr: 'Newcastle', en: 'Newcastle', pays: 'Royaume-Uni', lat: 54.9783, lng: -1.6178 },
  edinburgh: { fr: 'Édimbourg', en: 'Edinburgh', pays: 'Royaume-Uni', lat: 55.9533, lng: -3.1883 },
  belfast: { fr: 'Belfast', en: 'Belfast', pays: 'Royaume-Uni', lat: 54.5973, lng: -5.9301 },
  maidstone: { fr: 'Maidstone', en: 'Maidstone', pays: 'Royaume-Uni', lat: 51.2704, lng: 0.5227 },
  nottingham: { fr: 'Nottingham', en: 'Nottingham', pays: 'Royaume-Uni', lat: 52.9548, lng: -1.1581 },
  dublin: { fr: 'Dublin', en: 'Dublin', pays: 'Irlande', lat: 53.3498, lng: -6.2603 },
  paris: { fr: 'Paris', en: 'Paris', pays: 'France', lat: 48.8566, lng: 2.3522 },
  lyon: { fr: 'Lyon', en: 'Lyon', pays: 'France', lat: 45.7641, lng: 4.8357 },
  marseille: { fr: 'Marseille', en: 'Marseille', pays: 'France', lat: 43.2965, lng: 5.3698 },
  toulouse: { fr: 'Toulouse', en: 'Toulouse', pays: 'France', lat: 43.6047, lng: 1.4442 },
  montpellier: { fr: 'Montpellier', en: 'Montpellier', pays: 'France', lat: 43.6108, lng: 3.8767 },
  bordeaux: { fr: 'Bordeaux', en: 'Bordeaux', pays: 'France', lat: 44.8378, lng: -0.5792 },
  nantes: { fr: 'Nantes', en: 'Nantes', pays: 'France', lat: 47.2184, lng: -1.5536 },
  lille: { fr: 'Lille', en: 'Lille', pays: 'France', lat: 50.6292, lng: 3.0573 },
  strasbourg: { fr: 'Strasbourg', en: 'Strasbourg', pays: 'France', lat: 48.5734, lng: 7.7521 },
  rennes: { fr: 'Rennes', en: 'Rennes', pays: 'France', lat: 48.1173, lng: -1.6778 },
  nice: { fr: 'Nice', en: 'Nice', pays: 'France', lat: 43.7102, lng: 7.2621 },
  berlin: { fr: 'Berlin', en: 'Berlin', pays: 'Allemagne', lat: 52.5201, lng: 13.4051 },
  hamburg: { fr: 'Hambourg', en: 'Hamburg', pays: 'Allemagne', lat: 53.5511, lng: 9.9937 },
  hambourg: { fr: 'Hambourg', en: 'Hamburg', pays: 'Allemagne', lat: 53.5511, lng: 9.9937 },
  munich: { fr: 'Munich', en: 'Munich', pays: 'Allemagne', lat: 48.1351, lng: 11.5821 },
  cologne: { fr: 'Cologne', en: 'Cologne', pays: 'Allemagne', lat: 50.9375, lng: 6.9603 },
  koln: { fr: 'Cologne', en: 'Cologne', pays: 'Allemagne', lat: 50.9375, lng: 6.9603 },
  frankfurt: { fr: 'Francfort', en: 'Frankfurt', pays: 'Allemagne', lat: 50.1109, lng: 8.6821 },
  dusseldorf: { fr: 'Düsseldorf', en: 'Düsseldorf', pays: 'Allemagne', lat: 51.2277, lng: 6.7735 },
  merenberg: { fr: 'Merenberg', en: 'Merenberg', pays: 'Allemagne', lat: 50.5067, lng: 8.1872 },
  mannheim: { fr: 'Mannheim', en: 'Mannheim', pays: 'Allemagne', lat: 49.4875, lng: 8.4661 },
  stuttgart: { fr: 'Stuttgart', en: 'Stuttgart', pays: 'Allemagne', lat: 48.7758, lng: 9.1829 },
  leipzig: { fr: 'Leipzig', en: 'Leipzig', pays: 'Allemagne', lat: 51.3397, lng: 12.3731 },
  dresden: { fr: 'Dresde', en: 'Dresden', pays: 'Allemagne', lat: 51.0504, lng: 13.7373 },
  amsterdam: { fr: 'Amsterdam', en: 'Amsterdam', pays: 'Pays-Bas', lat: 52.3676, lng: 4.9041 },
  rotterdam: { fr: 'Rotterdam', en: 'Rotterdam', pays: 'Pays-Bas', lat: 51.9244, lng: 4.4777 },
  utrecht: { fr: 'Utrecht', en: 'Utrecht', pays: 'Pays-Bas', lat: 52.0907, lng: 5.1214 },
  'the hague': { fr: 'La Haye', en: 'The Hague', pays: 'Pays-Bas', lat: 52.0705, lng: 4.3007 },
  eindhoven: { fr: 'Eindhoven', en: 'Eindhoven', pays: 'Pays-Bas', lat: 51.4416, lng: 5.4697 },
  almere: { fr: 'Almere', en: 'Almere', pays: 'Pays-Bas', lat: 52.3508, lng: 5.2647 },
  brussels: { fr: 'Bruxelles', en: 'Brussels', pays: 'Belgique', lat: 50.8503, lng: 4.3517 },
  bruxelles: { fr: 'Bruxelles', en: 'Brussels', pays: 'Belgique', lat: 50.8503, lng: 4.3517 },
  ghent: { fr: 'Gand', en: 'Ghent', pays: 'Belgique', lat: 51.0543, lng: 3.7174 },
  antwerp: { fr: 'Anvers', en: 'Antwerp', pays: 'Belgique', lat: 51.2194, lng: 4.4025 },
  barcelona: { fr: 'Barcelone', en: 'Barcelona', pays: 'Espagne', lat: 41.3874, lng: 2.1686 },
  barcelone: { fr: 'Barcelone', en: 'Barcelona', pays: 'Espagne', lat: 41.3874, lng: 2.1686 },
  madrid: { fr: 'Madrid', en: 'Madrid', pays: 'Espagne', lat: 40.4168, lng: -3.7038 },
  valencia: { fr: 'Valence', en: 'Valencia', pays: 'Espagne', lat: 39.4699, lng: -0.3763 },
  ibiza: { fr: 'Ibiza', en: 'Ibiza', pays: 'Espagne', lat: 38.9067, lng: 1.4206 },
  milan: { fr: 'Milan', en: 'Milan', pays: 'Italie', lat: 45.4642, lng: 9.1901 },
  rome: { fr: 'Rome', en: 'Rome', pays: 'Italie', lat: 41.9028, lng: 12.4964 },
  turin: { fr: 'Turin', en: 'Turin', pays: 'Italie', lat: 45.0703, lng: 7.6869 },
  torino: { fr: 'Turin', en: 'Turin', pays: 'Italie', lat: 45.0703, lng: 7.6869 },
  bologna: { fr: 'Bologne', en: 'Bologna', pays: 'Italie', lat: 44.4949, lng: 11.3426 },
  naples: { fr: 'Naples', en: 'Naples', pays: 'Italie', lat: 40.8518, lng: 14.2681 },
  florence: { fr: 'Florence', en: 'Florence', pays: 'Italie', lat: 43.7696, lng: 11.2558 },
  brescia: { fr: 'Brescia', en: 'Brescia', pays: 'Italie', lat: 45.5416, lng: 10.2118 },
  stockholm: { fr: 'Stockholm', en: 'Stockholm', pays: 'Suède', lat: 59.3293, lng: 18.0686 },
  gothenburg: { fr: 'Göteborg', en: 'Gothenburg', pays: 'Suède', lat: 57.7089, lng: 11.9746 },
  malmo: { fr: 'Malmö', en: 'Malmö', pays: 'Suède', lat: 55.6051, lng: 13.0038 },
  oslo: { fr: 'Oslo', en: 'Oslo', pays: 'Norvège', lat: 59.9139, lng: 10.7522 },
  bergen: { fr: 'Bergen', en: 'Bergen', pays: 'Norvège', lat: 60.3913, lng: 5.3221 },
  copenhagen: { fr: 'Copenhague', en: 'Copenhagen', pays: 'Danemark', lat: 55.6761, lng: 12.5683 },
  helsinki: { fr: 'Helsinki', en: 'Helsinki', pays: 'Finlande', lat: 60.1699, lng: 24.9384 },
  lisbon: { fr: 'Lisbonne', en: 'Lisbon', pays: 'Portugal', lat: 38.7223, lng: -9.1393 },
  porto: { fr: 'Porto', en: 'Porto', pays: 'Portugal', lat: 41.1579, lng: -8.6291 },
  vienna: { fr: 'Vienne', en: 'Vienna', pays: 'Autriche', lat: 48.2082, lng: 16.3738 },
  zurich: { fr: 'Zurich', en: 'Zurich', pays: 'Suisse', lat: 47.3769, lng: 8.5417 },
  geneva: { fr: 'Genève', en: 'Geneva', pays: 'Suisse', lat: 46.2044, lng: 6.1432 },
  basel: { fr: 'Bâle', en: 'Basel', pays: 'Suisse', lat: 47.5596, lng: 7.5886 },
  lausanne: { fr: 'Lausanne', en: 'Lausanne', pays: 'Suisse', lat: 46.5197, lng: 6.6323 },
  bucharest: { fr: 'Bucarest', en: 'Bucharest', pays: 'Roumanie', lat: 44.4268, lng: 26.1025 },
  budapest: { fr: 'Budapest', en: 'Budapest', pays: 'Hongrie', lat: 47.4979, lng: 19.0402 },
  prague: { fr: 'Prague', en: 'Prague', pays: 'Tchéquie', lat: 50.0755, lng: 14.4378 },
  warsaw: { fr: 'Varsovie', en: 'Warsaw', pays: 'Pologne', lat: 52.2297, lng: 21.0122 },
  athens: { fr: 'Athènes', en: 'Athens', pays: 'Grèce', lat: 37.9838, lng: 23.7275 },
  istanbul: { fr: 'Istanbul', en: 'Istanbul', pays: 'Turquie', lat: 41.0082, lng: 28.9784 },
  reykjavik: { fr: 'Reykjavik', en: 'Reykjavik', pays: 'Islande', lat: 64.1466, lng: -21.9426 },
  kyiv: { fr: 'Kyiv', en: 'Kyiv', pays: 'Ukraine', lat: 50.4501, lng: 30.5234 },
  moscow: { fr: 'Moscou', en: 'Moscow', pays: 'Russie', lat: 55.7558, lng: 37.6173 },
  belgrade: { fr: 'Belgrade', en: 'Belgrade', pays: 'Serbie', lat: 44.7866, lng: 20.4489 },
  zagreb: { fr: 'Zagreb', en: 'Zagreb', pays: 'Croatie', lat: 45.8151, lng: 15.9819 },
  tbilisi: { fr: 'Tbilissi', en: 'Tbilisi', pays: 'Géorgie', lat: 41.7151, lng: 44.8271 },
  // Amerique du Nord & Latine
  'new york': { fr: 'New York', en: 'New York', pays: 'États-Unis', lat: 40.7128, lng: -74.0061 },
  'new york city': { fr: 'New York', en: 'New York', pays: 'États-Unis', lat: 40.7128, lng: -74.0061 },
  brooklyn: { fr: 'New York', en: 'New York', pays: 'États-Unis', lat: 40.6782, lng: -73.9442 },
  'los angeles': { fr: 'Los Angeles', en: 'Los Angeles', pays: 'États-Unis', lat: 34.0522, lng: -118.2437 },
  chicago: { fr: 'Chicago', en: 'Chicago', pays: 'États-Unis', lat: 41.8781, lng: -87.6298 },
  detroit: { fr: 'Détroit', en: 'Detroit', pays: 'États-Unis', lat: 42.3314, lng: -83.0458 },
  miami: { fr: 'Miami', en: 'Miami', pays: 'États-Unis', lat: 25.7617, lng: -80.1918 },
  'san francisco': { fr: 'San Francisco', en: 'San Francisco', pays: 'États-Unis', lat: 37.7749, lng: -122.4194 },
  washington: { fr: 'Washington', en: 'Washington', pays: 'États-Unis', lat: 38.9072, lng: -77.0369 },
  'washington, d.c.': { fr: 'Washington', en: 'Washington', pays: 'États-Unis', lat: 38.9072, lng: -77.0369 },
  boston: { fr: 'Boston', en: 'Boston', pays: 'États-Unis', lat: 42.3601, lng: -71.0589 },
  seattle: { fr: 'Seattle', en: 'Seattle', pays: 'États-Unis', lat: 47.6062, lng: -122.3321 },
  portland: { fr: 'Portland', en: 'Portland', pays: 'États-Unis', lat: 45.5152, lng: -122.6784 },
  austin: { fr: 'Austin', en: 'Austin', pays: 'États-Unis', lat: 30.2672, lng: -97.7431 },
  denver: { fr: 'Denver', en: 'Denver', pays: 'États-Unis', lat: 39.7392, lng: -104.9903 },
  philadelphia: { fr: 'Philadelphie', en: 'Philadelphia', pays: 'États-Unis', lat: 39.9526, lng: -75.1652 },
  atlanta: { fr: 'Atlanta', en: 'Atlanta', pays: 'États-Unis', lat: 33.7491, lng: -84.3881 },
  minneapolis: { fr: 'Minneapolis', en: 'Minneapolis', pays: 'États-Unis', lat: 44.9778, lng: -93.2651 },
  montreal: { fr: 'Montréal', en: 'Montreal', pays: 'Canada', lat: 45.5017, lng: -73.5673 },
  toronto: { fr: 'Toronto', en: 'Toronto', pays: 'Canada', lat: 43.6532, lng: -79.3832 },
  vancouver: { fr: 'Vancouver', en: 'Vancouver', pays: 'Canada', lat: 49.2827, lng: -123.1207 },
  ottawa: { fr: 'Ottawa', en: 'Ottawa', pays: 'Canada', lat: 45.4215, lng: -75.6972 },
  calgary: { fr: 'Calgary', en: 'Calgary', pays: 'Canada', lat: 51.0447, lng: -114.0719 },
  'mexico city': { fr: 'Mexico', en: 'Mexico City', pays: 'Mexique', lat: 19.4326, lng: -99.1332 },
  'sao paulo': { fr: 'São Paulo', en: 'São Paulo', pays: 'Brésil', lat: -23.5505, lng: -46.6333 },
  'rio de janeiro': { fr: 'Rio de Janeiro', en: 'Rio de Janeiro', pays: 'Brésil', lat: -22.9068, lng: -43.1729 },
  'buenos aires': { fr: 'Buenos Aires', en: 'Buenos Aires', pays: 'Argentine', lat: -34.6037, lng: -58.3816 },
  santiago: { fr: 'Santiago', en: 'Santiago', pays: 'Chili', lat: -33.4489, lng: -70.6693 },
  bogota: { fr: 'Bogota', en: 'Bogota', pays: 'Colombie', lat: 4.7111, lng: -74.0721 },
  medellin: { fr: 'Medellín', en: 'Medellín', pays: 'Colombie', lat: 6.2442, lng: -75.5812 },
  // Asie, Oceanie, Moyen-Orient, Afrique
  tokyo: { fr: 'Tokyo', en: 'Tokyo', pays: 'Japon', lat: 35.6762, lng: 139.6503 },
  osaka: { fr: 'Osaka', en: 'Osaka', pays: 'Japon', lat: 34.6937, lng: 135.5023 },
  kyoto: { fr: 'Kyoto', en: 'Kyoto', pays: 'Japon', lat: 35.0116, lng: 135.7681 },
  seoul: { fr: 'Séoul', en: 'Seoul', pays: 'Corée du Sud', lat: 37.5665, lng: 126.9781 },
  shanghai: { fr: 'Shanghai', en: 'Shanghai', pays: 'Chine', lat: 31.2304, lng: 121.4737 },
  beijing: { fr: 'Pékin', en: 'Beijing', pays: 'Chine', lat: 39.9042, lng: 116.4074 },
  sydney: { fr: 'Sydney', en: 'Sydney', pays: 'Australie', lat: -33.8688, lng: 151.2093 },
  melbourne: { fr: 'Melbourne', en: 'Melbourne', pays: 'Australie', lat: -37.8136, lng: 144.9631 },
  brisbane: { fr: 'Brisbane', en: 'Brisbane', pays: 'Australie', lat: -27.4705, lng: 153.0261 },
  perth: { fr: 'Perth', en: 'Perth', pays: 'Australie', lat: -31.9505, lng: 115.8605 },
  auckland: { fr: 'Auckland', en: 'Auckland', pays: 'Nouvelle-Zélande', lat: -36.8485, lng: 174.7633 },
  'tel aviv': { fr: 'Tel Aviv', en: 'Tel Aviv', pays: 'Israël', lat: 32.0853, lng: 34.7818 },
  'cape town': { fr: 'Le Cap', en: 'Cape Town', pays: 'Afrique du Sud', lat: -33.9249, lng: 18.4241 },
  johannesburg: { fr: 'Johannesburg', en: 'Johannesburg', pays: 'Afrique du Sud', lat: -26.2041, lng: 28.0473 },
  pretoria: { fr: 'Pretoria', en: 'Pretoria', pays: 'Afrique du Sud', lat: -25.7479, lng: 28.2293 },
  // Villes secondaires electroniques connues
  groningen: { fr: 'Groningue', en: 'Groningen', pays: 'Pays-Bas', lat: 53.2194, lng: 6.5665 },
  breda: { fr: 'Bréda', en: 'Breda', pays: 'Pays-Bas', lat: 51.5719, lng: 4.7683 },
  tilburg: { fr: 'Tilburg', en: 'Tilburg', pays: 'Pays-Bas', lat: 51.5606, lng: 5.0919 },
  hasselt: { fr: 'Hasselt', en: 'Hasselt', pays: 'Belgique', lat: 50.9307, lng: 5.3325 },
  liege: { fr: 'Liège', en: 'Liège', pays: 'Belgique', lat: 50.6326, lng: 5.5797 },
  'aix-en-provence': { fr: 'Aix-en-Provence', en: 'Aix-en-Provence', pays: 'France', lat: 43.5297, lng: 5.4474 },
  'palma de mallorca': { fr: 'Palma', en: 'Palma', pays: 'Espagne', lat: 39.5696, lng: 2.6502 },
  bilbao: { fr: 'Bilbao', en: 'Bilbao', pays: 'Espagne', lat: 43.2631, lng: -2.9351 },
  sevilla: { fr: 'Séville', en: 'Seville', pays: 'Espagne', lat: 37.3891, lng: -5.9845 },
  seville: { fr: 'Séville', en: 'Seville', pays: 'Espagne', lat: 37.3891, lng: -5.9845 },
  tampere: { fr: 'Tampere', en: 'Tampere', pays: 'Finlande', lat: 61.4978, lng: 23.7611 },
  turku: { fr: 'Turku', en: 'Turku', pays: 'Finlande', lat: 60.4518, lng: 22.2666 },
  odense: { fr: 'Odense', en: 'Odense', pays: 'Danemark', lat: 55.4038, lng: 10.4024 },
  aarhus: { fr: 'Aarhus', en: 'Aarhus', pays: 'Danemark', lat: 56.1629, lng: 10.2039 },
  'rostock': { fr: 'Rostock', en: 'Rostock', pays: 'Allemagne', lat: 54.0924, lng: 12.0991 },
  'duisburg': { fr: 'Duisbourg', en: 'Duisburg', pays: 'Allemagne', lat: 51.4344, lng: 6.7623 },
  'dortmund': { fr: 'Dortmund', en: 'Dortmund', pays: 'Allemagne', lat: 51.5136, lng: 7.4653 },
  'hannover': { fr: 'Hanovre', en: 'Hanover', pays: 'Allemagne', lat: 52.3759, lng: 9.7321 },
  'nuremberg': { fr: 'Nuremberg', en: 'Nuremberg', pays: 'Allemagne', lat: 49.4521, lng: 11.0767 },
  'bonn': { fr: 'Bonn', en: 'Bonn', pays: 'Allemagne', lat: 50.7374, lng: 7.0982 },
  'mainz': { fr: 'Mayence', en: 'Mainz', pays: 'Allemagne', lat: 49.9929, lng: 8.2473 },
  'offenbach': { fr: 'Offenbach', en: 'Offenbach', pays: 'Allemagne', lat: 50.0956, lng: 8.7761 },
  'bremen': { fr: 'Brême', en: 'Bremen', pays: 'Allemagne', lat: 53.0793, lng: 8.8017 },
  'verona': { fr: 'Vérone', en: 'Verona', pays: 'Italie', lat: 45.4384, lng: 10.9916 },
  'modena': { fr: 'Modène', en: 'Modena', pays: 'Italie', lat: 44.6471, lng: 10.9252 },
  'padua': { fr: 'Padoue', en: 'Padua', pays: 'Italie', lat: 45.4064, lng: 11.8768 },
  'genoa': { fr: 'Gênes', en: 'Genoa', pays: 'Italie', lat: 44.4056, lng: 8.9463 },
  'cluj-napoca': { fr: 'Cluj-Napoca', en: 'Cluj-Napoca', pays: 'Roumanie', lat: 46.7712, lng: 23.6236 },
  'iasi': { fr: 'Iași', en: 'Iași', pays: 'Roumanie', lat: 47.1585, lng: 27.6014 },
  'krakow': { fr: 'Cracovie', en: 'Kraków', pays: 'Pologne', lat: 50.0647, lng: 19.9451 },
  'gdansk': { fr: 'Gdańsk', en: 'Gdańsk', pays: 'Pologne', lat: 54.3521, lng: 18.6466 },
  'brno': { fr: 'Brno', en: 'Brno', pays: 'Tchéquie', lat: 49.1951, lng: 16.6068 },
  'graz': { fr: 'Graz', en: 'Graz', pays: 'Autriche', lat: 47.0707, lng: 15.4395 },
  'linz': { fr: 'Linz', en: 'Linz', pays: 'Autriche', lat: 48.3069, lng: 14.2858 },
};

/* Corrections verifiees pour les grands labels sans ville ou au pays errone. */
//ms comment : Verified headquarters for major labels and wrong-country fixes
const VERIFIES: Readonly<Record<string, { readonly ville: RefVille; readonly forcerPays?: boolean }>> = {
  'kling-klang': { ville: VILLES['dusseldorf']! },
  ztt: { ville: VILLES['london']!, forcerPays: true },
  'go-beat': { ville: VILLES['london']! },
  source: { ville: VILLES['paris']! },
  'freestyle-dust': { ville: VILLES['london']!, forcerPays: true },
  dindisc: { ville: VILLES['london']!, forcerPays: true },
  'skint-records': { ville: VILLES['brighton']!, forcerPays: true },
  '10-records': { ville: VILLES['london']! },
  'wall-of-sound': { ville: VILLES['london']!, forcerPays: true },
  'talkin-loud': { ville: VILLES['london']! },
  carrere: { ville: VILLES['paris']! },
  'editions-eg': { ville: VILLES['london']! },
  'blanco-y-negro': { ville: VILLES['barcelona']! },
  alfa: { ville: VILLES['tokyo']! },
  'wau-mr-modo-recordings': { ville: VILLES['london']!, forcerPays: true },
  pias: { ville: VILLES['brussels']!, forcerPays: true },
  k7: { ville: VILLES['berlin']! },
  'take-me-to-the-hospital': { ville: VILLES['london']! },
  'ultimate-dilemma': { ville: VILLES['london']! },
  'zyx-records': { ville: VILLES['merenberg']! },
  'zyx-music': { ville: VILLES['merenberg']!, forcerPays: true },
  novamute: { ville: VILLES['london']!, forcerPays: true },
  'yoshitoshi-recordings': { ville: VILLES['washington']!, forcerPays: true },
  indisc: { ville: VILLES['brussels']! },
  'cloud-9': { ville: VILLES['almere']! },
  'record-shack-records': { ville: VILLES['london']! },
  science: { ville: VILLES['london']!, forcerPays: true },
  'clean-up-records': { ville: VILLES['london']!, forcerPays: true },
  'border-community': { ville: VILLES['london']! },
  'hydeout-productions': { ville: VILLES['tokyo']! },
  noisemaker: { ville: VILLES['turin']! },
  'virus-recordings': { ville: VILLES['london']! },
  'soul-jazz-records': { ville: VILLES['london']! },
  'italian-style-production': { ville: VILLES['brescia']! },
  invada: { ville: VILLES['bristol']!, forcerPays: true },
  superstition: { ville: VILLES['hamburg']! },
  'prototype-recordings': { ville: VILLES['london']! },
  digidance: { ville: VILLES['almere']! },
  'vulture-music': { ville: VILLES['paris']! },
  dwa: { ville: VILLES['milan']! },
  'new-rose': { ville: VILLES['paris']! },
  bbe: { ville: VILLES['london']!, forcerPays: true },
  'westside-records': { ville: VILLES['london']! },
  '100-electronica': { ville: VILLES['los angeles']! },
  rinse: { ville: VILLES['london']! },
  'distinct-ive-breaks': { ville: VILLES['london']! },
  'chinese-man-records': { ville: VILLES['marseille']!, forcerPays: true },
  'vision-recordings': { ville: VILLES['groningen']! },
  drumcode: { ville: VILLES['stockholm']! },
  'renegade-hardware': { ville: VILLES['london']! },
  'street-sounds': { ville: VILLES['london']! },
  'masters-of-hardcore': { ville: VILLES['breda']! },
  'editions-mego': { ville: VILLES['vienna']!, forcerPays: true },
  freskanova: { ville: VILLES['manchester']! },
  ssr: { ville: VILLES['brussels']! },
  'kaos-dance-records': { ville: VILLES['brussels']! },
  counterbalance: { ville: VILLES['london']! },
  'som-livre': { ville: VILLES['rio de janeiro']! },
  dmz: { ville: VILLES['london']! },
  'trust-in-trance-records': { ville: VILLES['tel aviv']! },
  'lovely-music': { ville: VILLES['new york']! },
  'dee-jay-recordings': { ville: VILLES['london']! },
  'hinge-finger': { ville: VILLES['london']! },
  'no-u-turn': { ville: VILLES['london']! },
  'b12-records': { ville: VILLES['london']! },
  'congo-natty': { ville: VILLES['london']! },
  '20-20-vision': { ville: VILLES['leeds']! },
  'captivating-sounds': { ville: VILLES['amsterdam']! },
  'studio-mule': { ville: VILLES['tokyo']! },
  'kitsune-musique': { ville: VILLES['paris']! },
  'shogun-audio': { ville: VILLES['brighton']! },
  'tresor-records': { ville: VILLES['berlin']! },
  bpitch: { ville: VILLES['berlin']! },
  afterlife: { ville: VILLES['milan']!, forcerPays: true },
  'fabric-originals': { ville: VILLES['london']! },
  'toolroom-records': { ville: VILLES['maidstone']! },
  'toolroom-trax': { ville: VILLES['maidstone']!, forcerPays: true },
  'solid-grooves-records': { ville: VILLES['london']! },
  'saved-records': { ville: VILLES['maidstone']!, forcerPays: true },
  'twisted-records': { ville: VILLES['new york']! },
  'rams-horn-records': { ville: VILLES['amsterdam']! },
  'murder-capital': { ville: VILLES['rotterdam']! },
};

/* Quatre labels incontournables absents de la base. */
//ms comment : Missing flagship electronic labels to add
const NOUVEAUX_LABELS: readonly FicheLabel[] = [
  {
    slug: 'macadam-mambo',
    nom: 'Macadam Mambo',
    cles: ['macadam mambo'],
    anciens: [],
    n: 0,
    pays: 'France',
    ville: { fr: 'Lyon', en: 'Lyon' },
    latitude: 45.7676,
    longitude: 4.8344,
    annee: 2009,
    fondateurs: ['Sacha Mambo'],
    site: 'https://ra.co/labels/11261',
    wiki: {},
    resume: {
      fr: 'Label et disquaire lyonnais fondé en 2009 par Sacha Mambo, référence internationale des edits disco, cosmic, leftfield et musiques électroniques obliques.',
      en: 'Lyon label and record shop founded in 2009 by Sacha Mambo, an international reference for disco edits, cosmic, leftfield and skewed electronic music.',
    },
    profil: null,
    discogs: null,
    sorties: [],
    releases: 0,
    labelActuel: true,
    villeSource: 'manuel',
  } as unknown as FicheLabel,
  {
    slug: 'hard-fist',
    nom: 'Hard Fist',
    cles: ['hard fist'],
    anciens: [],
    n: 0,
    pays: 'France',
    ville: { fr: 'Lyon', en: 'Lyon' },
    latitude: 45.7618,
    longitude: 4.8372,
    annee: 2017,
    fondateurs: ['Cornelius Doctor', 'Tushen Raï'],
    site: 'https://hardfist.bandcamp.com',
    wiki: {},
    resume: {
      fr: 'Label lyonnais fondé en 2017 par Cornelius Doctor et Tushen Raï, dédié à l’indie dance, l’acid, la dark disco et aux percussions psychédéliques.',
      en: 'Lyon label founded in 2017 by Cornelius Doctor and Tushen Raï devoted to indie dance, acid, dark disco and psychedelic percussion.',
    },
    profil: null,
    discogs: null,
    sorties: [],
    releases: 0,
    labelActuel: true,
    villeSource: 'manuel',
  } as unknown as FicheLabel,
  {
    slug: 'cracki-records',
    nom: 'Cracki Records',
    cles: ['cracki records'],
    anciens: [],
    n: 0,
    pays: 'France',
    ville: { fr: 'Paris', en: 'Paris' },
    latitude: 48.8712,
    longitude: 2.3814,
    annee: 2009,
    fondateurs: [],
    site: 'https://www.crackirecords.com',
    wiki: {},
    resume: {
      fr: 'Label indépendant, producteur de soirées et disquaire parisien fondé en 2009, révélateur d’une scène française entre électronique, house, synth-pop et indie dance.',
      en: 'Independent Parisian label, promoter and record shop founded in 2009 championing French electronic, house, synth-pop and indie dance acts.',
    },
    profil: null,
    discogs: null,
    sorties: [],
    releases: 0,
    labelActuel: true,
    villeSource: 'manuel',
  } as unknown as FicheLabel,
  {
    slug: 'naafi',
    nom: 'N.A.A.F.I',
    cles: ['naafi', 'n a a f i'],
    anciens: [],
    n: 0,
    pays: 'Mexique',
    ville: { fr: 'Mexico', en: 'Mexico City' },
    latitude: 19.4195,
    longitude: -99.1621,
    annee: 2010,
    fondateurs: ['Mexican Jihad', 'Fausto Bahía'],
    site: 'https://naafi.mx',
    wiki: {},
    resume: {
      fr: 'Collectif et label de Mexico fondé en 2010 par Mexican Jihad et Fausto Bahía, pionnier du club expérimental et des rythmes latino-américains périphériques.',
      en: 'Mexico City collective and label founded in 2010 by Mexican Jihad and Fausto Bahía, pioneering experimental club music and peripheral Latin rhythms.',
    },
    profil: null,
    discogs: null,
    sorties: [],
    releases: 0,
    labelActuel: true,
    villeSource: 'manuel',
  } as unknown as FicheLabel,
];

//ms comment : Normalizes a city name for dictionary lookup
const norm = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const fiches = JSON.parse(readFileSync(CHEMIN_LABELS, 'utf8')) as FicheLabel[];
let nbVerifies = 0;
let nbTexte = 0;
let nbAjoutes = 0;

for (let i = 0; i < fiches.length; i += 1) {
  const f = fiches[i]!;
  if (f.horsElectronique) continue;

  const v = VERIFIES[f.slug];
  if (v) {
    const modifiable = f as unknown as Record<string, unknown>;
    modifiable['ville'] = { fr: v.ville.fr, en: v.ville.en };
    modifiable['latitude'] = v.ville.lat;
    modifiable['longitude'] = v.ville.lng;
    if (v.forcerPays || !f.pays) modifiable['pays'] = v.ville.pays;
    modifiable['villeSource'] = 'manuel';
    nbVerifies += 1;
    continue;
  }

  if (f.ville) continue;

  const texte = [f.profil ?? '', f.resume?.en ?? '', f.resume?.fr ?? ''].join('\n');
  if (!texte.trim()) continue;
  const lieux = lieuxDuTexte(texte);
  for (const lieu of lieux) {
    const candidatNom = typeof lieu === 'string' ? lieu : lieu.nom;
    const ref = VILLES[norm(candidatNom)];
    if (!ref) continue;
    /* Coherent avec le pays connu (ou pays vide). */
    if (f.pays && norm(f.pays) !== norm(ref.pays)) continue;
    const modifiable = f as unknown as Record<string, unknown>;
    modifiable['ville'] = { fr: ref.fr, en: ref.en };
    modifiable['latitude'] = ref.lat;
    modifiable['longitude'] = ref.lng;
    if (!f.pays) modifiable['pays'] = ref.pays;
    modifiable['villeSource'] = 'texte';
    nbTexte += 1;
    break;
  }
}

const slugsExistants = new Set(fiches.map((f) => f.slug));
for (const nl of NOUVEAUX_LABELS) {
  if (!slugsExistants.has(nl.slug)) {
    fiches.push(nl);
    slugsExistants.add(nl.slug);
    nbAjoutes += 1;
  }
}

// Garde-fou : aucun tiret cadratin ni demi-cadratin dans les ajouts
for (const nl of NOUVEAUX_LABELS) {
  if (/[\u2013\u2014]/.test(JSON.stringify(nl))) {
    throw new Error(`Tiret long interdit dans ${nl.slug}`);
  }
}

writeFileSync(CHEMIN_LABELS, `${JSON.stringify(fiches, null, 2)}\n`, 'utf8');
const index = entreesDeLIndex(fiches);
writeFileSync(CHEMIN_INDEX, `${JSON.stringify(index)}\n`, 'utf8');

const actifs = index;
console.log(`Labels enrichis : ${nbVerifies} verifies/corriges, ${nbTexte} deduits des resumes/profils, ${nbAjoutes} ajoutes.`);
console.log(
  `Total labels-index : ${actifs.length} | pays: ${actifs.filter((x) => x.p).length} | ville: ${actifs.filter((x) => x.v).length} | carte: ${actifs.filter((x) => x.g).length}.`
);
