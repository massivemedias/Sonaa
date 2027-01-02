//ms comment : Lightweight list of the 20 club cities shared without bundling all venues and festivals

//ms comment : A city that has clubs
export interface VilleClub {
  //ms comment : Short name used in the web address
  readonly slug: string;
  //ms comment : Name
  readonly nom: { readonly fr: string; readonly en: string };
  //ms comment : Country code of two letters
  readonly paysCode: string;
  //ms comment : Latitude
  readonly latitude: number;
  //ms comment : Longitude
  readonly longitude: number;
  //ms comment : True when it is also in the calendar
  readonly aCalendrier?: boolean;
}

//ms comment : Every city
export const VILLES_CLUBS: readonly VilleClub[] = [
  {
    "slug": "montreal-ca",
    "nom": {
      "fr": "Montréal",
      "en": "Montreal"
    },
    "paysCode": "CA",
    "latitude": 45.5017,
    "longitude": -73.5673,
    "aCalendrier": true
  },
  {
    "slug": "toronto-ca",
    "nom": {
      "fr": "Toronto",
      "en": "Toronto"
    },
    "paysCode": "CA",
    "latitude": 43.6532,
    "longitude": -79.3832,
    "aCalendrier": true
  },
  {
    "slug": "newyork-us",
    "nom": {
      "fr": "New York",
      "en": "New York"
    },
    "paysCode": "US",
    "latitude": 40.7128,
    "longitude": -74.006,
    "aCalendrier": true
  },
  {
    "slug": "losangeles-us",
    "nom": {
      "fr": "Los Angeles",
      "en": "Los Angeles"
    },
    "paysCode": "US",
    "latitude": 34.0522,
    "longitude": -118.2437,
    "aCalendrier": true
  },
  {
    "slug": "chicago-us",
    "nom": {
      "fr": "Chicago",
      "en": "Chicago"
    },
    "paysCode": "US",
    "latitude": 41.8781,
    "longitude": -87.6298,
    "aCalendrier": true
  },
  {
    "slug": "miami-us",
    "nom": {
      "fr": "Miami",
      "en": "Miami"
    },
    "paysCode": "US",
    "latitude": 25.7617,
    "longitude": -80.1918,
    "aCalendrier": true
  },
  {
    "slug": "mexico-mx",
    "nom": {
      "fr": "Mexico",
      "en": "Mexico City"
    },
    "paysCode": "MX",
    "latitude": 19.4326,
    "longitude": -99.1332,
    "aCalendrier": true
  },
  {
    "slug": "saopaulo-br",
    "nom": {
      "fr": "São Paulo",
      "en": "Sao Paulo"
    },
    "paysCode": "BR",
    "latitude": -23.5505,
    "longitude": -46.6333,
    "aCalendrier": true
  },
  {
    "slug": "londres-gb",
    "nom": {
      "fr": "Londres",
      "en": "London"
    },
    "paysCode": "GB",
    "latitude": 51.5074,
    "longitude": -0.1278,
    "aCalendrier": true
  },
  {
    "slug": "paris-fr",
    "nom": {
      "fr": "Paris",
      "en": "Paris"
    },
    "paysCode": "FR",
    "latitude": 48.8566,
    "longitude": 2.3522,
    "aCalendrier": true
  },
  {
    "slug": "lyon-fr",
    "nom": {
      "fr": "Lyon",
      "en": "Lyon"
    },
    "paysCode": "FR",
    "latitude": 45.764,
    "longitude": 4.8357,
    "aCalendrier": true
  },
  {
    "slug": "marseille-fr",
    "nom": {
      "fr": "Marseille",
      "en": "Marseille"
    },
    "paysCode": "FR",
    "latitude": 43.2965,
    "longitude": 5.3698,
    "aCalendrier": true
  },
  {
    "slug": "toulouse-fr",
    "nom": {
      "fr": "Toulouse",
      "en": "Toulouse"
    },
    "paysCode": "FR",
    "latitude": 43.6047,
    "longitude": 1.4442,
    "aCalendrier": true
  },
  {
    "slug": "montpellier-fr",
    "nom": {
      "fr": "Montpellier",
      "en": "Montpellier"
    },
    "paysCode": "FR",
    "latitude": 43.6108,
    "longitude": 3.8767,
    "aCalendrier": true
  },
  {
    "slug": "berlin-de",
    "nom": {
      "fr": "Berlin",
      "en": "Berlin"
    },
    "paysCode": "DE",
    "latitude": 52.52,
    "longitude": 13.405,
    "aCalendrier": true
  },
  {
    "slug": "amsterdam-nl",
    "nom": {
      "fr": "Amsterdam",
      "en": "Amsterdam"
    },
    "paysCode": "NL",
    "latitude": 52.3676,
    "longitude": 4.9041,
    "aCalendrier": true
  },
  {
    "slug": "bruxelles-be",
    "nom": {
      "fr": "Bruxelles",
      "en": "Brussels"
    },
    "paysCode": "BE",
    "latitude": 50.8503,
    "longitude": 4.3517,
    "aCalendrier": true
  },
  {
    "slug": "barcelone-es",
    "nom": {
      "fr": "Barcelone",
      "en": "Barcelona"
    },
    "paysCode": "ES",
    "latitude": 41.3874,
    "longitude": 2.1686,
    "aCalendrier": true
  },
  {
    "slug": "madrid-es",
    "nom": {
      "fr": "Madrid",
      "en": "Madrid"
    },
    "paysCode": "ES",
    "latitude": 40.4168,
    "longitude": -3.7038,
    "aCalendrier": true
  },
  {
    "slug": "tokyo-jp",
    "nom": {
      "fr": "Tokyo",
      "en": "Tokyo"
    },
    "paysCode": "JP",
    "latitude": 35.6762,
    "longitude": 139.6503,
    "aCalendrier": true
  }
];
