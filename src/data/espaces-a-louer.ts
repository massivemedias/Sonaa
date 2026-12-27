/* LES ESPACES A LOUER POUR DES SOIREES ELECTRONIQUES (PAR VILLE).
 *
 * Mika, le 28 novembre 2026 : « Faut rajouter quelque chose dans atlas pour
 * afficher toutes les salles aussi des villes a louer.. par exemple le
 * Livart.. c'est souvent une salle a Montreal louee pour de la musique
 * electronique doit y en avoir d'autres dans Montreal et dans toutes les
 * autres villes ».
 *
 * Ce ne sont ni des clubs ni des salles de spectacle : ce sont des lofts,
 * entrepots, galeries, centres d'art et espaces evenementiels que l'on loue
 * pour une nuit, et ou des collectifs montent regulierement des soirees
 * techno, house ou des afters. Chaque fiche a ete verifiee le 28 novembre 2026
 * sur une source lue (page de location officielle, Tourisme Montreal ou un
 * annuaire de lieux) : l'adresse, le fait que le lieu se loue, et la capacite
 * seulement quand elle est publiee. Les coordonnees viennent de Google ou
 * d'OpenStreetMap quand la meme adresse y etait (25 decembre 2026). Une capacite a 0 veut dire « non publiee »,
 * jamais une estimation.
 *
 * Le fichier est separe de lieux-et-festivals.ts expres : il se tient seul,
 * se verifie seul (espaces-a-louer.test.ts) et la page de l'atlas le fusionne
 * avec les clubs, salles et festivals. */

import type { LieuOuFestival } from './lieux-et-festivals.ts';

//ms comment : Kinds of spaces
export type GenreEspace =
  | 'loft'
  | 'entrepot'
  | 'galerie'
  | 'centre-art'
  | 'espace-evenementiel'
  | 'usine'
  | 'eglise'
  | 'theatre'
  | 'autre';

//ms comment : A space for rent
export interface EspaceALouer extends LieuOuFestival {
  //ms comment : Always true, to tell it from a venue
  readonly aLouer: true;
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreEspace;
  /** Adresse postale lisible, telle que publiee par la source. */
  //ms comment : Address
  readonly adresse: string;
  /** Page lue qui confirme l'adresse et la location. */
  //ms comment : Page that proves the place can be rented
  readonly sourceLocation: string;
  /** Page qui atteste une soiree electronique dans le lieu, quand elle existe. */
  //ms comment : Page that proves electronic parties happen there
  readonly sourceElectro?: string;
}

//ms comment : What is known about one item
interface Fiche {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Country code of two letters
  readonly paysCode: string;
  //ms comment : Short name of the city
  readonly villeSlug: string;
  //ms comment : City
  readonly ville: { readonly fr: string; readonly en: string };
  //ms comment : Style (identifier or full entry)
  readonly genre: GenreEspace;
  //ms comment : Address
  readonly adresse: string;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
  /** 0 quand la capacite n'est pas publiee. */
  //ms comment : Number of people the place can hold
  readonly capacite: number;
  //ms comment : Website
  readonly site: string;
  //ms comment : Page that proves the place can be rented
  readonly sourceLocation: string;
  //ms comment : Page that proves electronic parties happen there
  readonly sourceElectro?: string;
  //ms comment : Description text
  readonly description: { readonly fr: string; readonly en: string };
}

/* Une fiche devient un lieu de l'atlas : type club pour la carte et les
   soirees du lieu, estSalle pour rester hors du palmares des clubs, aLouer
   pour sa propre rubrique. */
//ms comment : Turns a card into a place of the atlas
const espace = (f: Fiche): EspaceALouer => ({
  ...f,
  type: 'club',
  estSalle: true,
  aLouer: true,
  styles: [],
});

//ms comment : Every space for rent
export const ESPACES_A_LOUER: readonly EspaceALouer[] = [
  /* ── MONTREAL ─────────────────────────────────────────────────────── */
  espace({
    id: 'le-livart-montreal',
    nom: 'Le Livart',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Plateau-Mont-Royal)', en: 'Montreal (Plateau-Mont-Royal)' },
    genre: 'centre-art',
    adresse: '3980, rue Saint-Denis, Montréal',
    latitude: 45.5203,
    longitude: -73.5752,
    capacite: 530,
    site: 'https://lelivart.com',
    sourceLocation: 'https://meet.mtl.org/en/blog/art-venues-to-give-your-montreal-event-creative-impact',
    description: {
      fr: 'Centre d’art du Plateau, loué à la soirée avec sa galerie, sa grande salle, son atelier au sous-sol industriel et son toit-terrasse, qui accueille régulièrement des soirées techno et house.',
      en: 'Plateau art centre rented by the night with its gallery, great hall, industrial basement workshop and rooftop terrace, which regularly hosts techno and house nights.',
    },
  }),
  espace({
    id: 'never-apart-montreal',
    nom: 'Never Apart',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Mile-Ex)', en: 'Montreal (Mile-Ex)' },
    genre: 'galerie',
    adresse: '7049, rue Saint-Urbain, Montréal',
    latitude: 45.5326,
    longitude: -73.6153,
    capacite: 0,
    site: 'https://www.neverapart.com',
    sourceLocation: 'https://www.neverapart.com/rental-information',
    sourceElectro: 'https://en.wikipedia.org/wiki/Never_Apart_(organization)',
    description: {
      fr: 'Centre d’art à but non lucratif de 12 000 pieds carrés dans le Mile-Ex, qui loue ses espaces et accueille des soirées dansantes portées par sa propre branche musicale.',
      en: 'Non-profit 12,000 sq ft art centre in Mile-Ex that rents out its spaces and hosts dance parties run by its own music division.',
    },
  }),
  espace({
    id: 'fonderie-darling-montreal',
    nom: 'Fonderie Darling',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Griffintown)', en: 'Montreal (Griffintown)' },
    genre: 'usine',
    adresse: '745, place Sable-Gris, Montréal',
    latitude: 45.4984,
    longitude: -73.5548,
    capacite: 390,
    site: 'https://fonderiedarling.org',
    sourceLocation: 'https://fonderiedarling.org/en/rent/',
    description: {
      fr: 'Ancienne fonderie industrielle devenue centre d’art, dont les deux galeries brutes se louent entre les expositions pour des événements privés, soirées du Nouvel An comprises.',
      en: 'Former industrial foundry turned art centre, whose two raw galleries are rented between exhibitions for private events, New Year’s Eve parties included.',
    },
  }),
  espace({
    id: 'la-nesra-montreal',
    nom: 'La Nesra',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Griffintown)', en: 'Montreal (Griffintown)' },
    genre: 'entrepot',
    adresse: '2020, rue William, Montréal',
    latitude: 45.48551,
    longitude: -73.56945,
    capacite: 1650,
    site: 'https://meet.mtl.org/en/plan/venues/meeting-facilities/la-nesra',
    sourceLocation: 'https://meet.mtl.org/en/plan/venues/meeting-facilities/la-nesra',
    description: {
      fr: 'Vaste studio événementiel de Griffintown, plus de 20 000 pieds carrés d’un seul tenant avec deux bars, loué clés en main jusqu’à 1 650 personnes en cocktail.',
      en: 'Vast Griffintown event studio, over 20,000 sq ft in one piece with two bars, rented turnkey for up to 1,650 people cocktail-style.',
    },
  }),
  espace({
    id: 'entrepots-dominion-montreal',
    nom: 'Entrepôts Dominion',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Saint-Henri)', en: 'Montreal (Saint-Henri)' },
    genre: 'entrepot',
    adresse: '3968, rue Saint-Ambroise, Montréal',
    latitude: 45.4762,
    longitude: -73.5793,
    capacite: 650,
    site: 'https://www.entrepotsdominion.com',
    sourceLocation: 'https://meet.mtl.org/en/blog/quartiers-du-canal',
    description: {
      fr: 'Anciens entrepôts en brique au bord du canal de Lachine, avec une grande salle de 650 personnes, une petite de 150 et un loft, loués pour des événements privés.',
      en: 'Former brick warehouses on the Lachine Canal, with a 650-person main room, a 150-person small room and a loft, rented for private events.',
    },
  }),
  espace({
    id: 'phi-montreal',
    nom: 'PHI (Espace 1)',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Vieux-Montréal)', en: 'Montreal (Old Montreal)' },
    genre: 'centre-art',
    adresse: '407, rue Saint-Pierre, Montréal',
    latitude: 45.5021,
    longitude: -73.5561,
    capacite: 265,
    site: 'https://phi.ca/en/rent-a-venue/',
    sourceLocation: 'https://phi.ca/en/venues/espace-1/',
    description: {
      fr: 'Centre d’art et de création du Vieux-Montréal qui loue ses salles pour des lancements, des cocktails et des performances, l’Espace 1 recevant jusqu’à 180 personnes.',
      en: 'Old Montreal art and creation centre that rents its rooms for launches, cocktail parties and performances, Espace 1 holding up to 180 people.',
    },
  }),
  espace({
    id: 'theatre-rialto-montreal',
    nom: 'Théâtre Rialto',
    paysCode: 'CA',
    villeSlug: 'montreal-ca',
    ville: { fr: 'Montréal (Mile End)', en: 'Montreal (Mile End)' },
    genre: 'theatre',
    adresse: '5723, avenue du Parc, Montréal',
    latitude: 45.5226,
    longitude: -73.6003,
    capacite: 650,
    site: 'https://meet.mtl.org/en/plan/venues/meeting-facilities/theatre-rialto',
    sourceLocation: 'https://meet.mtl.org/en/plan/venues/meeting-facilities/theatre-rialto',
    description: {
      fr: 'Théâtre patrimonial de 1924 dont la grande salle, la salle Rialto et le Piccolo se louent pour des concerts et des événements privés, jusqu’à 650 personnes debout.',
      en: 'Heritage 1924 theatre whose main hall, Rialto Hall and Piccolo are rented for concerts and private events, up to 650 standing.',
    },
  }),
  /* ── TORONTO ───────────────────────────────────────────────────── */
  espace({
    id: 'motorista-studio-toronto',
    nom: 'Motorista Studio',
    paysCode: 'CA',
    villeSlug: 'toronto-ca',
    ville: { fr: 'Toronto (Thorncliffe Park)', en: 'Toronto (Thorncliffe Park)' },
    genre: 'espace-evenementiel',
    adresse: '25 Commercial Road, Thorncliffe Park, Toronto',
    latitude: 43.7055,
    longitude: -79.357,
    capacite: 450,
    site: 'https://www.tagvenue.com/ca/rooms/toronto/66595/motorista-studios/motorista-studios',
    sourceLocation: 'https://www.tagvenue.com/ca/rooms/toronto/66595/motorista-studios/motorista-studios',
    sourceElectro: 'https://ra.co/events/2418673',
    description: {
      fr: 'Studio de tournage au décor industriel loué pour des événements avec DJ, où le collectif ROTE8 a tenu une rave de douze heures en 2026.',
      en: 'Industrial photo and film studio rented for DJ-led events, where the ROTE8 collective held a twelve-hour warehouse rave in 2026.',
    },
  }),
  espace({
    id: 'gallery-tpw-toronto',
    nom: 'Gallery TPW',
    paysCode: 'CA',
    villeSlug: 'toronto-ca',
    ville: { fr: 'Toronto (Brockton Village)', en: 'Toronto (Brockton Village)' },
    genre: 'galerie',
    adresse: '170 St Helens Avenue, Toronto',
    latitude: 43.6522,
    longitude: -79.4405,
    capacite: 0,
    site: 'https://www.gallerytpw.ca',
    sourceLocation: 'https://www.gallerytpw.ca/rentals',
    sourceElectro: 'https://ra.co/events/2398515',
    description: {
      fr: 'Galerie d’art contemporain dont la salle de 950 pieds carrés se loue pour des réceptions et des fêtes, et qui a accueilli la soirée ig:nite en avril 2026.',
      en: 'Contemporary art gallery whose 950 square foot main room is rented for receptions and parties, and which hosted the ig:nite night in April 2026.',
    },
  }),
  espace({
    id: 'avant-garde-gallery-toronto',
    nom: 'Avant Garde Gallery',
    paysCode: 'CA',
    villeSlug: 'toronto-ca',
    ville: { fr: 'Toronto (Mount Pleasant West)', en: 'Toronto (Mount Pleasant West)' },
    genre: 'galerie',
    adresse: '218 Merton Street, Mount Pleasant West, Toronto',
    latitude: 43.69769,
    longitude: -79.38964,
    capacite: 150,
    site: 'https://www.tagvenue.com/ca/rooms/toronto/92586/avant-garde-gallery/underground-event-space',
    sourceLocation: 'https://www.tagvenue.com/ca/rooms/toronto/92586/avant-garde-gallery/underground-event-space',
    sourceElectro: 'https://ra.co/events/2005352',
    description: {
      fr: 'Galerie de Midtown louée pour des événements billettés avec DJ, dont une soirée d’Halloween listée sur RA en 2024.',
      en: 'Midtown gallery rented for ticketed events with your own DJ, including a Halloween party listed on RA in 2024.',
    },
  }),
  /* ── NEW YORK ──────────────────────────────────────────────────── */
  espace({
    id: '99-scott-new-york',
    nom: '99 Scott',
    paysCode: 'US',
    villeSlug: 'newyork-us',
    ville: { fr: 'New York (East Williamsburg / Bushwick)', en: 'New York (East Williamsburg / Bushwick)' },
    genre: 'entrepot',
    adresse: '99 Scott Avenue, East Williamsburg, Brooklyn, New York',
    latitude: 40.7135,
    longitude: -73.9275,
    capacite: 2500,
    site: 'https://www.cvent.com/venues/en-US/brooklyn/special-event-venue/99-scott/venue-bf8f1533-b332-465b-bd79-fbdee7871776',
    sourceLocation: 'https://www.cvent.com/venues/en-US/brooklyn/special-event-venue/99-scott/venue-bf8f1533-b332-465b-bd79-fbdee7871776',
    sourceElectro: 'https://grayarea.co/magazine/rave-nights-or-fight-nights-the-many-lives-of-99-scott',
    description: {
      fr: 'Ancien entrepôt indépendant loué pour des événements, dont la Great Room de 800 personnes accueille des raves techno et house avec des artistes comme Ben UFO ou Honey Dijon.',
      en: 'Independent former warehouse rented for events, whose 800 person Great Room hosts techno and house raves with artists such as Ben UFO and Honey Dijon.',
    },
  }),
  espace({
    id: 'pioneer-works-new-york',
    nom: 'Pioneer Works',
    paysCode: 'US',
    villeSlug: 'newyork-us',
    ville: { fr: 'New York (Red Hook)', en: 'New York (Red Hook)' },
    genre: 'centre-art',
    adresse: '159 Pioneer Street, Red Hook, Brooklyn, New York',
    latitude: 40.6786,
    longitude: -74.0122,
    capacite: 0,
    site: 'https://pioneerworks.org',
    sourceLocation: 'https://pioneerworks.org/rentals',
    sourceElectro: 'https://pioneerworks.org/programs/vf-after-party-2026',
    description: {
      fr: 'Centre d’art installé dans une ancienne usine de Red Hook, loué pour des événements privés, qui a programmé un DJ set de James Murphy et Pat Mahoney en mai 2026.',
      en: 'Arts center in a former Red Hook ironworks, available for private rentals, which programmed a James Murphy and Pat Mahoney DJ set in May 2026.',
    },
  }),
  espace({
    id: 'brooklyn-storehouse-new-york',
    nom: 'Brooklyn Storehouse',
    paysCode: 'US',
    villeSlug: 'newyork-us',
    ville: { fr: 'New York (Brooklyn Navy Yard)', en: 'New York (Brooklyn Navy Yard)' },
    genre: 'entrepot',
    adresse: 'Building 293, Assembly Road, Brooklyn Navy Yard, Brooklyn, New York',
    latitude: 40.6995,
    longitude: -73.97,
    capacite: 5000,
    site: 'https://www.tagvenue.com/us/rooms/brooklyn/82947/brooklyn-storehouse/entire-venue',
    sourceLocation: 'https://www.tagvenue.com/us/rooms/brooklyn/82947/brooklyn-storehouse/entire-venue',
    sourceElectro: 'https://ra.co/events/2141605',
    description: {
      fr: 'Entrepôt de 104 000 pieds carrés du Navy Yard, loué en entier pour des événements billettés, où Teksupport a présenté Seth Troxler et Dennis Cruz en mai 2025.',
      en: 'A 104,000 square foot Navy Yard warehouse rented as a whole for ticketed events, where Teksupport presented Seth Troxler and Dennis Cruz in May 2025.',
    },
  }),
  /* ── LOS ANGELES ───────────────────────────────────────────────── */
  espace({
    id: 'ace-mission-studios-los-angeles',
    nom: 'Ace Mission Studios',
    paysCode: 'US',
    villeSlug: 'losangeles-us',
    ville: { fr: 'Los Angeles (Boyle Heights)', en: 'Los Angeles (Boyle Heights)' },
    genre: 'entrepot',
    adresse: '516 South Mission Road, Boyle Heights, Los Angeles',
    latitude: 34.0425,
    longitude: -118.2265,
    capacite: 0,
    site: 'https://feverup.com/en/los-angeles/venue/ace-mission-studios',
    sourceLocation: 'https://feverup.com/en/los-angeles/venue/ace-mission-studios',
    sourceElectro: 'https://ra.co/events/2496217',
    description: {
      fr: 'Complexe de studios de production dans d’anciens entrepôts de distribution, sous le pont de la 6e Rue, où Factory 93 et Time Warp ont tenu des soirées en 2026.',
      en: 'Production studio complex in former distribution warehouses under the 6th Street Bridge, where Factory 93 and Time Warp held events in 2026.',
    },
  }),
  espace({
    id: 'mack-sennett-studios-los-angeles',
    nom: 'Mack Sennett Studios',
    paysCode: 'US',
    villeSlug: 'losangeles-us',
    ville: { fr: 'Los Angeles (Silver Lake)', en: 'Los Angeles (Silver Lake)' },
    genre: 'espace-evenementiel',
    adresse: '1215 Bates Avenue, Silver Lake, Los Angeles',
    latitude: 34.092,
    longitude: -118.2795,
    capacite: 0,
    site: 'https://macksennettstudios.net',
    sourceLocation: 'https://macksennettstudios.net/event-space-rental-los-angeles/',
    sourceElectro: 'https://macksennettstudios.net/event-space-rental-los-angeles/',
    description: {
      fr: 'Studios de cinéma historiques loués pour des événements, qui ont accueilli une soirée Refraction Festival x Fact avec Channel Tres.',
      en: 'Historic film studios rented for events, which hosted a Refraction Festival x Fact night featuring Channel Tres.',
    },
  }),
  /* ── CHICAGO ───────────────────────────────────────────────────── */
  espace({
    id: 'epiphany-center-for-the-arts-chicago',
    nom: 'Epiphany Center for the Arts',
    paysCode: 'US',
    villeSlug: 'chicago-us',
    ville: { fr: 'Chicago (Near West Side)', en: 'Chicago (Near West Side)' },
    genre: 'eglise',
    adresse: '201 South Ashland Avenue, Near West Side, Chicago',
    latitude: 41.87851,
    longitude: -87.66645,
    capacite: 2000,
    site: 'https://epiphanychi.com',
    sourceLocation: 'https://cvent.com/venues/chicago/special-event-venue/epiphany-center-for-the-arts/venue-52fd5804-2858-4b54-9f9b-de27d2420979',
    sourceElectro: 'https://epiphanychi.com/?p=54121',
    description: {
      fr: 'Ancienne église transformée en centre d’art et lieu d’événements à louer, dont la nef a accueilli la soirée techno Hörtechna à guichets fermés en janvier 2026.',
      en: 'Former church turned into an arts center and rentable event venue, whose sanctuary hosted the sold out Hörtechna techno night in January 2026.',
    },
  }),
  espace({
    id: 'morgan-mfg-chicago',
    nom: 'Morgan MFG',
    paysCode: 'US',
    villeSlug: 'chicago-us',
    ville: { fr: 'Chicago (West Loop)', en: 'Chicago (West Loop)' },
    genre: 'usine',
    adresse: '401 North Morgan Street, West Loop, Chicago',
    latitude: 41.88958,
    longitude: -87.65168,
    capacite: 1700,
    site: 'https://choosechicago.com/listing/morgan-manufacturing',
    sourceLocation: 'https://choosechicago.com/listing/morgan-manufacturing',
    sourceElectro: 'https://de.ra.co/events/2309388',
    description: {
      fr: 'Bâtiment industriel antérieur au grand incendie de Chicago, loué comme espace modulable, où la soirée Redline a réuni des DJ house et techno en novembre 2025.',
      en: 'Industrial building predating the Great Chicago Fire, rented as a modular event space, where the Redline party gathered house and techno DJs in November 2025.',
    },
  }),
  /* ── MIAMI ─────────────────────────────────────────────────────── */
  espace({
    id: 'mana-wynwood-miami',
    nom: 'Mana Wynwood',
    paysCode: 'US',
    villeSlug: 'miami-us',
    ville: { fr: 'Miami (Wynwood)', en: 'Miami (Wynwood)' },
    genre: 'espace-evenementiel',
    adresse: '318 NW 23rd Street, Wynwood, Miami',
    latitude: 25.799,
    longitude: -80.2,
    capacite: 0,
    site: 'https://www.manawynwood.com',
    sourceLocation: 'https://www.miamiandbeaches.com/business-resource/mana-wynwood/6136',
    sourceElectro: 'https://www.miamiandbeaches.com/event/teletech-miami/38449',
    description: {
      fr: 'Campus événementiel de six acres à Wynwood, loué pour concerts et activations, dont l’ancienne usine RC Cola a accueilli Teletech avec Hannah Laing pendant la Miami Music Week.',
      en: 'Six acre event campus in Wynwood rented for concerts and activations, whose former RC Cola plant hosted Teletech with Hannah Laing during Miami Music Week.',
    },
  }),
  espace({
    id: 'soho-studios-miami',
    nom: 'Soho Studios',
    paysCode: 'US',
    villeSlug: 'miami-us',
    ville: { fr: 'Miami (Wynwood)', en: 'Miami (Wynwood)' },
    genre: 'entrepot',
    adresse: '2136 NW 1st Avenue, Wynwood, Miami',
    latitude: 25.79742,
    longitude: -80.19708,
    capacite: 2186,
    site: 'https://thevendry.com/venue/19526/soho-studios-miami',
    sourceLocation: 'https://thevendry.com/venue/19526/soho-studios-miami',
    sourceElectro: 'https://www.miaminewtimes.com/music/get-funkd-up-at-soho-studios-this-saturday-night-with-pirate-stereo-danny-daze-and-more-6473398',
    description: {
      fr: 'Ensemble d’entrepôts de 70 000 pieds carrés loué sur devis, qui a accueilli III Points et des nuits house et techno avec Danny Daze.',
      en: 'A 70,000 square foot warehouse complex rented on quote, which has hosted III Points and house and techno nights with Danny Daze.',
    },
  }),
  espace({
    id: 'ice-palace-studios-miami',
    nom: 'Ice Palace Studios',
    paysCode: 'US',
    villeSlug: 'miami-us',
    ville: { fr: 'Miami (Park West)', en: 'Miami (Park West)' },
    genre: 'usine',
    adresse: '59 NW 14th Street, Park West, Miami',
    latitude: 25.788,
    longitude: -80.195,
    capacite: 8000,
    site: 'https://www.icepalacestudios.com',
    sourceLocation: 'https://www.miamiandbeaches.com/business-resource/ice-palace-studios/4287',
    sourceElectro: 'https://dancingastronaut.com/2013/03/hot-creations-transform-miamis-ice-palace-into-paradise/',
    description: {
      fr: 'Ancienne fabrique de glace des années 1920 devenue studios et lieu d’événements à louer, où Hot Creations a tenu sa soirée Paradise pendant la Miami Music Week 2013.',
      en: 'Former 1920s ice plant turned into studios and a rentable event venue, where Hot Creations held its Paradise party during Miami Music Week 2013.',
    },
  }),
  /* ── MEXICO ────────────────────────────────────────────────────── */
  espace({
    id: 'antiguo-hotel-reforma-mexico',
    nom: 'Antiguo Hotel Reforma',
    paysCode: 'MX',
    villeSlug: 'mexico-mx',
    ville: { fr: 'Mexico (Tabacalera)', en: 'Mexico City (Tabacalera)' },
    genre: 'autre',
    adresse: 'París 32, Colonia Tabacalera, Cuauhtémoc, Ciudad de México',
    latitude: 19.4355,
    longitude: -99.1535,
    capacite: 700,
    site: 'https://www.ticketfairy.com/events-in-mexico-city/antiguo-hotel-reforma',
    sourceLocation: 'https://www.ticketfairy.com/events-in-mexico-city/antiguo-hotel-reforma',
    sourceElectro: 'https://www.diariodemexico.com/escena/deseo-futuro-la-fiesta-que-despedira-2025-y-recibira-2026-bailando-en-cdmx',
    description: {
      fr: 'Hôtel de 1936 désaffecté, loué à l’événement et aux promoteurs, qui accueille des soirées électroniques comme Marco Carola ou le réveillon Deseo Futuro.',
      en: 'Disused 1936 hotel rented per event and to promoters, hosting electronic nights such as Marco Carola and the Deseo Futuro New Year’s Eve party.',
    },
  }),
  espace({
    id: 'ex-fabrica-mx-mexico',
    nom: 'Ex Fábrica MX',
    paysCode: 'MX',
    villeSlug: 'mexico-mx',
    ville: { fr: 'Mexico (Ángel Zimbrón)', en: 'Mexico City (Ángel Zimbrón)' },
    genre: 'usine',
    adresse: 'Avenida Aquiles Serdán 106, Ángel Zimbrón, Ciudad de México',
    latitude: 19.464,
    longitude: -99.189,
    capacite: 2000,
    site: 'https://www.ticketfairy.com/events-in-mexico-city/ex-fabrica-mx',
    sourceLocation: 'https://www.ticketfairy.com/events-in-mexico-city/ex-fabrica-mx',
    sourceElectro: 'https://ra.co/events/2382020',
    description: {
      fr: 'Ancien moulin à farine de 1928 réhabilité en district d’art et lieu à louer, où la série MENTAL a présenté Oscar Mulero et Ana Rs en mai 2026.',
      en: 'Former 1928 flour mill rehabilitated as an art district and rentable venue, where the MENTAL series presented Oscar Mulero and Ana Rs in May 2026.',
    },
  }),
  /* ── SAO PAULO ─────────────────────────────────────────────────── */
  espace({
    id: 'arca-sao-paulo',
    nom: 'ARCA',
    paysCode: 'BR',
    villeSlug: 'saopaulo-br',
    ville: { fr: 'São Paulo (Vila Leopoldina)', en: 'Sao Paulo (Vila Leopoldina)' },
    genre: 'usine',
    adresse: 'Avenida Manuel Bandeira 360, Vila Leopoldina, São Paulo',
    latitude: -23.54053,
    longitude: -46.73411,
    capacite: 7000,
    site: 'https://arcaspaces.com',
    sourceLocation: 'https://baressp.com.br/fornecedores/espaco-para-eventos/arca',
    sourceElectro: 'https://billboard.com.br/musica-eletronica-locais-inusitados/',
    description: {
      fr: 'Ancienne usine métallurgique de 9 000 mètres carrés louée pour des événements, qui reçoit Afterlife, Drumcode, KNTXT et Time Warp.',
      en: 'Former 9,000 square meter metalworks rented for events, which hosts Afterlife, Drumcode, KNTXT and Time Warp.',
    },
  }),
  /* ── LONDRES ───────────────────────────────────────────────────── */
  espace({
    id: 'tobacco-dock-londres',
    nom: 'Tobacco Dock',
    paysCode: 'GB',
    villeSlug: 'londres-gb',
    ville: { fr: 'Londres (Wapping)', en: 'London (Wapping)' },
    genre: 'entrepot',
    adresse: 'Tobacco Quay, Wapping Lane, E1W 2SF, Londres',
    latitude: 51.50888,
    longitude: -0.0588,
    capacite: 4000,
    site: 'https://tobaccodocklondon.com/',
    sourceLocation: 'https://www.tobaccodocklondon.com/music-venue/',
    sourceElectro: 'https://djmag.com/top100clubs/2020/38/Tobacco-Dock',
    description: {
      fr: 'Ancien entrepôt portuaire de Wapping, loué à l’événement, où LWE a monté des soirées Drumcode, FUSE et Last Night On Earth de Sasha.',
      en: 'Former dock warehouse in Wapping, hired out per event, where LWE has staged Drumcode, FUSE and Sasha’s Last Night On Earth parties.',
    },
  }),
  espace({
    id: 'magazine-london-londres',
    nom: 'Magazine London',
    paysCode: 'GB',
    villeSlug: 'londres-gb',
    ville: { fr: 'Londres (Greenwich Peninsula)', en: 'London (Greenwich Peninsula)' },
    genre: 'espace-evenementiel',
    adresse: '11 Ordnance Crescent, SE10 0JH, Londres',
    latitude: 51.50115,
    longitude: -0.00125,
    capacite: 7000,
    site: 'https://www.greenwichpeninsula.co.uk/whats-on/magazine-james-hype',
    sourceLocation: 'https://hirespace.com/Spaces/London/226061/Magazine-London/Space-1/Events',
    sourceElectro: 'https://www.greenwichpeninsula.co.uk/whats-on/magazine-james-hype',
    description: {
      fr: 'Grand espace modulable au bord de la Tamise, loué à la journée, qui accueille des soirées de musique de danse comme SYNC de James Hype.',
      en: 'Large modular riverside space on the Thames, hired by the day, that hosts dance music nights such as James Hype’s SYNC.',
    },
  }),
  /* ── PARIS ─────────────────────────────────────────────────────── */
  espace({
    id: 'le-centquatre-paris-paris',
    nom: 'Le Centquatre-Paris',
    paysCode: 'FR',
    villeSlug: 'paris-fr',
    ville: { fr: 'Paris (19e)', en: 'Paris (19th)' },
    genre: 'centre-art',
    adresse: '5 rue Curial, 75019 Paris',
    latitude: 48.8899,
    longitude: 2.3709,
    capacite: 0,
    site: 'https://www.104.fr',
    sourceLocation: 'https://www.104.fr/en/companies-and-public-actors/rental-spaces.html',
    sourceElectro: 'https://www.sortiraparis.com/tr/pariste-nereye-parti-yapilir/articles/340801-myd-ed-banger-pedro-winter-ve-kink-mart-2026-da-paris-teki-centquatre-da-gerceklesecek-xxl-elektro-gecesine-hazirlaniyor',
    description: {
      fr: 'Ancien service municipal des pompes funèbres devenu centre d’art, dont la Nef et les espaces industriels se louent et ont accueilli le 13 mars 2026 une nuit électro avec Myd, Pedro Winter et Kink.',
      en: 'A former municipal funeral service turned arts centre whose Nef and industrial spaces are available for hire, and which hosted an electro night with Myd, Pedro Winter and Kink on 13 March 2026.',
    },
  }),
  espace({
    id: 'les-docks-de-paris-dock-pullman-paris',
    nom: 'Les Docks de Paris (Dock Pullman)',
    paysCode: 'FR',
    villeSlug: 'paris-fr',
    ville: { fr: 'Aubervilliers (Grand Paris)', en: 'Aubervilliers (Grand Paris)' },
    genre: 'entrepot',
    adresse: '87 avenue des Magasins Généraux, 93300 Aubervilliers',
    latitude: 48.9063,
    longitude: 2.3667,
    capacite: 0,
    site: 'https://chateauform.com/en/house/les-docks-de-paris',
    sourceLocation: 'https://parisjetaime.com/eng/convention/pro/les-docks-de-paris-pc4191',
    sourceElectro: 'https://www.sortiraparis.com/lieux/55365-dock-pullman',
    description: {
      fr: 'Anciens entrepôts des Magasins généraux reconvertis en centre événementiel de 8 500 m², dont le Dock Pullman a reçu Circoloco, Innervisions avec Dixon et Detroit Love avec Carl Craig et Moodymann.',
      en: 'Former general warehouses converted into an 8,500 m2 event centre, whose Dock Pullman has hosted Circoloco, Innervisions with Dixon and Detroit Love with Carl Craig and Moodymann.',
    },
  }),
  espace({
    id: 'pavillon-baltard-paris',
    nom: 'Pavillon Baltard',
    paysCode: 'FR',
    villeSlug: 'paris-fr',
    ville: { fr: 'Nogent-sur-Marne (Grand Paris)', en: 'Nogent-sur-Marne (Grand Paris)' },
    genre: 'espace-evenementiel',
    adresse: '12 avenue Victor Hugo, 94130 Nogent-sur-Marne',
    latitude: 48.837,
    longitude: 2.4718,
    capacite: 2000,
    site: 'https://www.sortiraparis.com/lieux/5321-pavillon-baltard',
    sourceLocation: 'https://www.abcsalles.com/lieu/pavillon-baltard',
    sourceElectro: 'https://www.sortiraparis.com/lieux/5321-pavillon-baltard',
    description: {
      fr: 'Pavillon métallique rescapé des Halles de Paris, loué pour galas, concerts et soirées, qui a accueilli le festival Madame et Monsieur Rure avec Kittin, The Blaze et Irène Drésel en 2021.',
      en: 'An iron pavilion saved from the old Paris Halles market, rented for galas, concerts and parties, which hosted the Madame et Monsieur Rure festival with Kittin, The Blaze and Irene Dresel in 2021.',
    },
  }),
  /* ── LYON ──────────────────────────────────────────────────────── */
  espace({
    id: 'la-sucriere-lyon',
    nom: 'La Sucrière',
    paysCode: 'FR',
    villeSlug: 'lyon-fr',
    ville: { fr: 'Lyon (Confluence)', en: 'Lyon (Confluence)' },
    genre: 'entrepot',
    adresse: '49-50 quai Rambaud, 69002 Lyon',
    latitude: 45.7387,
    longitude: 4.8155,
    capacite: 4000,
    site: 'https://gl-events.com/en/la-sucriere-0',
    sourceLocation: 'https://gl-events.com/en/la-sucriere-0',
    sourceElectro: 'https://nuits-sonores.com/wp-content/uploads/2025/04/DP-Nuits-sonores-2025-ENG.pdf',
    description: {
      fr: 'Ancien entrepôt sucrier des quais de Saône exploité par GL events en location, qui a accueilli les quatre Nuits du festival Nuits sonores en 2025.',
      en: 'A former sugar warehouse on the Saone docks rented out by GL events, which hosted all four Nights of the Nuits sonores festival in 2025.',
    },
  }),
  espace({
    id: 'les-subsistances-lyon',
    nom: 'Les Subsistances',
    paysCode: 'FR',
    villeSlug: 'lyon-fr',
    ville: { fr: 'Lyon (Quais de Saône, Pentes)', en: 'Lyon (Quais de Saône, Pentes)' },
    genre: 'centre-art',
    adresse: '8 bis quai Saint-Vincent, 69001 Lyon',
    latitude: 45.7698,
    longitude: 4.8213,
    capacite: 450,
    site: 'https://www.les-subs.com',
    sourceLocation: 'https://www.les-subs.com/wp-content/uploads/2026/04/les-subs-privatisation-des-espaces-2026.pdf',
    sourceElectro: 'https://shotgun.live/fr/festivals/jarring-fest-4',
    description: {
      fr: 'Ancienne manutention militaire devenue laboratoire de création, dont la Verrière et la Boulangerie se privatisent pour des soirées dansantes, et qui a reçu la clôture acid house et dub techno du Jarring Fest en novembre 2024.',
      en: 'A former military supply depot turned arts lab whose Verrière and Boulangerie spaces are hired for dance parties, and which hosted the acid house and dub techno closing night of Jarring Fest in November 2024.',
    },
  }),
  espace({
    id: 'double-mixte-lyon',
    nom: 'Double Mixte',
    paysCode: 'FR',
    villeSlug: 'lyon-fr',
    ville: { fr: 'Villeurbanne (La Doua)', en: 'Villeurbanne (La Doua)' },
    genre: 'espace-evenementiel',
    adresse: '19 avenue Gaston Berger, 69100 Villeurbanne',
    latitude: 45.7818,
    longitude: 4.8735,
    capacite: 0,
    site: 'https://www.lyon.fr/lieu/centres-culturels-pluridisciplinaires/espace-double-mixte',
    sourceLocation: 'https://www.lyon.fr/lieu/centres-culturels-pluridisciplinaires/espace-double-mixte',
    sourceElectro: 'https://shotgun.live/fr/events/dance-or-die',
    description: {
      fr: 'Halle modulable de 10 000 m² sur le campus de la Doua, louée pour salons, concerts et soirées, où Mediatone a organisé la soirée hard techno Dance Or Die en novembre 2023.',
      en: 'A 10,000 m2 modular hall on the Doua campus, rented for fairs, concerts and parties, where Mediatone staged the Dance Or Die hard techno night in November 2023.',
    },
  }),
  /* ── MARSEILLE ─────────────────────────────────────────────────── */
  espace({
    id: 'friche-la-belle-de-mai-marseille',
    nom: 'Friche la Belle de Mai',
    paysCode: 'FR',
    villeSlug: 'marseille-fr',
    ville: { fr: 'Marseille (Belle de Mai)', en: 'Marseille (Belle de Mai)' },
    genre: 'usine',
    adresse: '41 rue Jobin, 13003 Marseille',
    latitude: 43.31017,
    longitude: 5.39057,
    capacite: 2500,
    site: 'https://www.lafriche.org',
    sourceLocation: 'https://www.marseille-tourisme.com/congres/friche-la-belle-de-mai-marseille-3eme-fr-4261387/',
    sourceElectro: 'https://www.marseille-tourisme.com/en/vivez-marseille/blog-marseille/festival-le-bon-air/',
    description: {
      fr: 'Ancienne manufacture de tabac dont la Cartonnerie et le toit-terrasse se louent pour les événements, et qui accueille chaque printemps le festival électronique Le Bon Air.',
      en: 'A former tobacco factory whose Cartonnerie hall and rooftop are hired out for events, and which hosts the Le Bon Air electronic festival every spring.',
    },
  }),
  /* ── TOULOUSE ──────────────────────────────────────────────────── */
  espace({
    id: 'halle-de-la-machine-toulouse',
    nom: 'Halle de la Machine',
    paysCode: 'FR',
    villeSlug: 'toulouse-fr',
    ville: { fr: 'Toulouse (Montaudran)', en: 'Toulouse (Montaudran)' },
    genre: 'espace-evenementiel',
    adresse: '3 avenue de l’Aérodrome de Montaudran, 31400 Toulouse',
    latitude: 43.5745,
    longitude: 1.4875,
    capacite: 1400,
    site: 'https://halledelamachine.fr',
    sourceLocation: 'https://halledelamachine.fr/en/privatisez-la-halle',
    sourceElectro: 'https://www.lebonbon.fr/toulouse/festivals-et-concerts/mecanik-paradise-festival-monstres-mecaniques-toulouse/',
    description: {
      fr: 'Halle de 2 800 m² sur l’ancienne piste de l’Aéropostale, privatisable, où le festival Mecanik Paradize a programmé Paul Kalkbrenner, Popof et Rebekah en octobre 2026.',
      en: 'A 2,800 m2 hireable hall on the former Aeropostale runway, where the Mecanik Paradize festival booked Paul Kalkbrenner, Popof and Rebekah in October 2026.',
    },
  }),
  espace({
    id: 'les-abattoirs-toulouse',
    nom: 'Les Abattoirs',
    paysCode: 'FR',
    villeSlug: 'toulouse-fr',
    ville: { fr: 'Toulouse (Saint-Cyprien)', en: 'Toulouse (Saint-Cyprien)' },
    genre: 'centre-art',
    adresse: '76 allées Charles de Fitte, 31300 Toulouse',
    latitude: 43.601,
    longitude: 1.4295,
    capacite: 2000,
    site: 'https://www.lesabattoirs.org',
    sourceLocation: 'https://www.lesabattoirs.org/en/space-rental/',
    sourceElectro: 'https://www.lesabattoirs.org/en/evenement/electro-alternativ',
    description: {
      fr: 'Anciens abattoirs devenus musée d’art moderne, dont la Nef et les cours extérieures se louent, et qui ont accueilli le festival de cultures électroniques Electro Alternativ ainsi que des DJ sets lors de la Nuit des musées.',
      en: 'Former slaughterhouses turned modern art museum whose Nef and outdoor courtyards are for hire, and which have hosted the Electro Alternativ electronic culture festival and DJ sets during Museums Night.',
    },
  }),
  /* ── BERLIN ────────────────────────────────────────────────────── */
  espace({
    id: 'kraftwerk-berlin-berlin',
    nom: 'Kraftwerk Berlin',
    paysCode: 'DE',
    villeSlug: 'berlin-de',
    ville: { fr: 'Berlin (Mitte)', en: 'Berlin (Mitte)' },
    genre: 'usine',
    adresse: 'Köpenicker Straße 70, 10179 Berlin',
    latitude: 52.51049,
    longitude: 13.42023,
    capacite: 2600,
    site: 'https://berlin-atonal.com/openless-event',
    sourceLocation: 'https://convention.visitberlin.de/en/meetingguideberlin/locations/kraftwerk-berlin',
    sourceElectro: 'https://berlin-atonal.com/openless-event',
    description: {
      fr: 'Ancienne centrale thermique de Mitte listée comme lieu événementiel, maison du festival Berlin Atonal et de son édition OPENLESS en 2024.',
      en: 'Former Mitte heating power station listed as an event venue, home of the Berlin Atonal festival and its 2024 OPENLESS edition.',
    },
  }),
  espace({
    id: 'funkhaus-berlin-berlin',
    nom: 'Funkhaus Berlin',
    paysCode: 'DE',
    villeSlug: 'berlin-de',
    ville: { fr: 'Berlin (Oberschöneweide)', en: 'Berlin (Oberschöneweide)' },
    genre: 'autre',
    adresse: 'Nalepastraße 18, 12459 Berlin',
    latitude: 52.4845,
    longitude: 13.499,
    capacite: 0,
    site: 'https://hirespace.com/Venues/Berlin/97143/Funkhaus-Berlin',
    sourceLocation: 'https://hirespace.com/Venues/Berlin/97143/Funkhaus-Berlin',
    sourceElectro: 'https://crackmagazine.net/article/live-reviews/sebastian-mullaerts-circle-of-live-explored-the-possibilities-of-improvisational-techno-at-funkhaus/2',
    description: {
      fr: 'Ancien complexe de radio est-allemand au bord de la Spree, loué par salles, où Sebastian Mullaert a joué six heures de techno improvisée.',
      en: 'Former East German broadcasting complex on the Spree, rented room by room, where Sebastian Mullaert played a six-hour improvised techno set.',
    },
  }),
  espace({
    id: 'arena-berlin-berlin',
    nom: 'Arena Berlin',
    paysCode: 'DE',
    villeSlug: 'berlin-de',
    ville: { fr: 'Berlin (Alt-Treptow)', en: 'Berlin (Alt-Treptow)' },
    genre: 'espace-evenementiel',
    adresse: 'Eichenstraße 4, 12435 Berlin',
    latitude: 52.4967,
    longitude: 13.454,
    capacite: 9000,
    site: 'https://en.arena.berlin/venue/arena-halle/',
    sourceLocation: 'https://en.arena.berlin/venue/arena-halle/',
    sourceElectro: 'https://www.berlin.de/en/tickets/electronic-dance/techno-freitag-arena-edition-8d7ef80b-fc00-41a0-8fb2-6312efa1abb3/',
    description: {
      fr: 'Halle de 6 500 m2 au bord de la Spree, réservable pour concerts et soirées, qui accueille notamment Techno Freitag Arena Edition.',
      en: 'A 6,500 sqm hall on the Spree, bookable for concerts and parties, which hosts Techno Freitag Arena Edition among others.',
    },
  }),
  /* ── AMSTERDAM ─────────────────────────────────────────────────── */
  espace({
    id: 'de-kromhouthal-amsterdam',
    nom: 'De Kromhouthal',
    paysCode: 'NL',
    villeSlug: 'amsterdam-nl',
    ville: { fr: 'Amsterdam (Amsterdam-Noord)', en: 'Amsterdam (Amsterdam-Noord)' },
    genre: 'usine',
    adresse: 'Gedempt Hamerkanaal 231, 1021 KP Amsterdam',
    latitude: 52.3838,
    longitude: 4.9212,
    capacite: 3000,
    site: 'https://uniquevenuesofamsterdam.com/en/?p=7529',
    sourceLocation: 'https://www.iamsterdam.com/en/conventions/venue-finder/de-kromhouthal',
    sourceElectro: 'https://festivalfans.nl/locatie/kromhouthal/',
    description: {
      fr: 'Ancienne halle de fabrication de moteurs marins sur l’IJ, louée à l’événement, qui reçoit pendant l’ADE des soirées Klockworks, elrow, DGTL et STRAF_WERK.',
      en: 'Former marine engine factory hall on the IJ, hired per event, which hosts Klockworks, elrow, DGTL and STRAF_WERK nights during ADE.',
    },
  }),
  espace({
    id: 'ndsm-loods-amsterdam',
    nom: 'NDSM Loods',
    paysCode: 'NL',
    villeSlug: 'amsterdam-nl',
    ville: { fr: 'Amsterdam (Amsterdam-Noord)', en: 'Amsterdam (Amsterdam-Noord)' },
    genre: 'entrepot',
    adresse: 'NDSM-Plein 93, 1033 WC Amsterdam',
    latitude: 52.401,
    longitude: 4.893,
    capacite: 6000,
    site: 'https://www.iamsterdam.com/en/conventions/venue-finder/ndsm-loods',
    sourceLocation: 'https://www.iamsterdam.com/en/conventions/venue-finder/ndsm-loods',
    sourceElectro: 'https://www.amsterdam-dance-event.nl/en/news/richie-hawtin-modeselektor-to-take-over-ndsm-warehouse-with-special-live-performances/36534',
    description: {
      fr: 'Ancienne halle de construction navale du chantier NDSM, louée par NDSM Producties, où Richie Hawtin et Modeselektor ont joué pendant l’ADE 2019.',
      en: 'Former shipbuilding hall of the NDSM wharf, rented through NDSM Producties, where Richie Hawtin and Modeselektor played during ADE 2019.',
    },
  }),
  /* ── BRUXELLES ─────────────────────────────────────────────────── */
  espace({
    id: 'les-halles-de-schaerbeek-bruxelles',
    nom: 'Les Halles de Schaerbeek',
    paysCode: 'BE',
    villeSlug: 'bruxelles-be',
    ville: { fr: 'Bruxelles (Schaerbeek)', en: 'Brussels (Schaerbeek)' },
    genre: 'autre',
    adresse: 'Rue Royale Sainte-Marie 22a, 1030 Schaerbeek',
    latitude: 50.8605,
    longitude: 4.372,
    capacite: 2000,
    site: 'https://www.halles.be',
    sourceLocation: 'https://www.halles.be/en/sp/54-hire-les-halles',
    sourceElectro: 'https://www.halles.be/en/st/1945-les-halles-de-schaerbeek-bringing-back-music-at-the-front-of-the-legendary-venue',
    description: {
      fr: 'Ancien marché couvert en fer et verre dont la Grande Halle se loue, et qui a reçu Leftfield avec un DJ set de Charlotte Adigéry pour le Listen Festival en novembre 2025.',
      en: 'A former iron and glass covered market whose Great Hall is available for hire, and which hosted Leftfield with a Charlotte Adigery DJ set for Listen Festival in November 2025.',
    },
  }),
  /* ── BARCELONE ─────────────────────────────────────────────────── */
  espace({
    id: 'poble-espanyol-barcelone',
    nom: 'Poble Espanyol',
    paysCode: 'ES',
    villeSlug: 'barcelone-es',
    ville: { fr: 'Barcelone (Montjuïc)', en: 'Barcelona (Montjuïc)' },
    genre: 'espace-evenementiel',
    adresse: 'Av. de Francesc Ferrer i Guàrdia, 13, 08038 Barcelona',
    latitude: 41.3694,
    longitude: 2.1476,
    capacite: 5200,
    site: 'https://poble-espanyol.com/en/the-poble-espanyol/practical-information',
    sourceLocation: 'https://poble-espanyol.com/en/space/the-entire-enclosure/',
    sourceElectro: 'https://sonar.es/en/activity/offsonar',
    description: {
      fr: 'Village musée en plein air de Montjuïc, privatisable en tout ou en partie, qui accueille chaque année les quatre jours d’OFFSónar.',
      en: 'Open-air museum village on Montjuïc, hireable in whole or in part, which hosts the four days of OFFSónar every year.',
    },
  }),
  /* ── MADRID ────────────────────────────────────────────────────── */
  espace({
    id: 'matadero-madrid-nave-16-madrid',
    nom: 'Matadero Madrid, Nave 16',
    paysCode: 'ES',
    villeSlug: 'madrid-es',
    ville: { fr: 'Madrid (Arganzuela)', en: 'Madrid (Arganzuela)' },
    genre: 'centre-art',
    adresse: 'Plaza de Legazpi, 8, 28045 Madrid',
    latitude: 40.3918,
    longitude: -3.6977,
    capacite: 2000,
    site: 'https://www.madrid-destino.com/en/espacios-y-eventos/instalaciones/matadero-madrid',
    sourceLocation: 'https://hirespace.com/Spaces/Madrid/234299/Matadero-Madrid/Nave-16/Events',
    sourceElectro: 'https://www.mataderomadrid.org/en/schedule/lev-matadero',
    description: {
      fr: 'Grande nef de l’ancien abattoir devenu centre de création, louée à la journée, qui a accueilli le festival de musique électronique L.E.V. Matadero.',
      en: 'Large hall of the former slaughterhouse turned creative centre, hired by the day, which has hosted the L.E.V. Matadero electronic music festival.',
    },
  }),
  /* ── TOKYO ─────────────────────────────────────────────────────── */
  espace({
    id: 'siva-studio-tokyo',
    nom: 'Siva Studio',
    paysCode: 'JP',
    villeSlug: 'tokyo-jp',
    ville: { fr: 'Tokyo (Kaigan, Hinode)', en: 'Tokyo (Kaigan, Hinode)' },
    genre: 'loft',
    adresse: 'Heisei Honsha Kaigan Building 3F, 2-6-29 Kaigan, Minato-ku, 105-0022 Tokyo',
    latitude: 35.651,
    longitude: 139.759,
    capacite: 200,
    site: 'https://www.spacemarket.com/spaces/sivastudio/',
    sourceLocation: 'https://www.spacemarket.com/spaces/sivastudio/',
    sourceElectro: 'https://clubberia.com/ja/events/304145-AFTER-LIFE',
    description: {
      fr: 'Studio de 180 m2 loué à l’heure près de la gare de Hinode, où la soirée techno et minimale AFTER LIFE a duré de 22 h à 8 h le 30 novembre 2024.',
      en: '180 sqm studio rented by the hour near Hinode station, where the techno and minimal party AFTER LIFE ran from 10pm to 8am on 30 November 2024.',
    },
  }),
  espace({
    id: 'warehouse-terrada-tokyo',
    nom: 'Warehouse TERRADA',
    paysCode: 'JP',
    villeSlug: 'tokyo-jp',
    ville: { fr: 'Tokyo (Tennozu)', en: 'Tokyo (Tennozu)' },
    genre: 'entrepot',
    adresse: '2-6-10 Higashi-Shinagawa, Shinagawa-ku, 140-0002 Tokyo',
    latitude: 35.6228,
    longitude: 139.7505,
    capacite: 330,
    site: 'https://uniquevenues-en.metro.tokyo.lg.jp/venues/private/21614',
    sourceLocation: 'https://uniquevenues-en.metro.tokyo.lg.jp/venues/private/21614',
    sourceElectro: 'https://www.timeout.com/tokyo/art/jeff-mills-presents-weapons-1',
    description: {
      fr: 'Ensemble d’entrepôts reconvertis de Tennozu dont les halls se louent pour des événements, où Jeff Mills a présenté sa soirée multimédia Weapons.',
      en: 'Converted warehouse complex in Tennozu whose halls are rented for events, where Jeff Mills presented his multimedia night Weapons.',
    },
  }),
];

/* Le Livart figurait parmi les salles de spectacle : il passe ici, et la page
   ne l'affiche qu'une fois. */
//ms comment : Places that are now in this list only
export const IDS_DEPLACES_VERS_ESPACES: ReadonlySet<string> = new Set(
  ESPACES_A_LOUER.map((e) => e.id)
);

//ms comment : Whether a place is a space for rent
export const estEspaceALouer = (lieu: LieuOuFestival): lieu is EspaceALouer =>
  (lieu as Partial<EspaceALouer>).aLouer === true;
