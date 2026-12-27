/* L'AGENDA : OU SE TROUVE LE VISITEUR, ET CE QUI SE JOUE PRES DE LUI.

   ═══ POURQUOI CE CODE EST DANS LE WORKER ET NON DANS LA PAGE ═══

   Deux raisons, et aucune n'est un gout d'architecture.

   1. LA VILLE. Cloudflare sait deja d'ou arrive la requete : `request.cf`
      porte la ville, le pays, la region. C'est gratuit, immediat, et cela
      n'affiche AUCUNE demande de permission. La geolocalisation du
      navigateur aurait ouvert une fenetre « autoriser l'acces a votre
      position », que Mika ne voulait pas : « pas besoin que ce dernier
      selectionne quoi que ce soit ». Une position par IP est moins precise
      qu'un GPS, mais pour la question « quelle ville » elle suffit, et pour
      celui qu'elle trompe la ville reste changeable a la main.

   2. RESIDENT ADVISOR. Leur API ne repond pas aux requetes venues d'un
      navigateur : pas d'en-tetes de partage entre origines. Un appel depuis
      la page serait bloque avant meme d'avoir ete envoye. Le Worker, lui,
      appelle de serveur a serveur, ou la question ne se pose pas.

   ═══ CE QUE CETTE PASSERELLE N'EST PAS ═══

   Elle ne COPIE rien. Aucune base d'evenements n'est constituee : chaque
   demande est relayee, le resultat est garde une heure en cache, et il
   disparait. SONAA n'heberge pas l'agenda de RA, il le montre et renvoie
   chez eux par un lien sur chaque soiree.

   IL FAUT LE DIRE SANS DETOUR : cette API n'est pas publique. C'est celle
   que leur propre site utilise, elle n'est pas documentee, et rien ne nous
   autorise formellement a nous en servir. Elle peut cesser de repondre du
   jour au lendemain, sans preavis et sans que ce soit un defaut de notre
   cote. La page est ecrite pour que cela se voie clairement plutot que de
   ressembler a une ville sans soirees. */

//ms comment : Address of Resident Advisor
const RA = 'https://ra.co/graphql';

/* La requete est celle du site de RA, reduite a ce que la page affiche. Les
   champs superflus ont ete retires : chaque champ demande est un champ que
   RA doit calculer, et nous n'avons pas a leur couter plus que necessaire. */
//ms comment : What is asked about the events
const REQUETE = `query GET_EVENT_LISTINGS($filters: FilterInputDtoInput, $filterOptions: FilterOptionsInputDtoInput, $page: Int, $pageSize: Int) {
  eventListings(filters: $filters, filterOptions: $filterOptions, pageSize: $pageSize, page: $page) {
    data { id listingDate event {
      id date startTime endTime title contentUrl flyerFront isTicketed attending
      genres { id name }
      images { filename type }
      artists { id name }
      venue { id name contentUrl address location { latitude longitude } }
    } }
    totalResults
  }
}`;

//ms comment : One party
export interface Soiree {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Date
  readonly date: string;
  //ms comment : Start
  readonly debut: string | null;
  //ms comment : Venue
  readonly lieu: string | null;
  //ms comment : Artists
  readonly artistes: string[];
  //ms comment : Styles
  readonly genres: string[];
  //ms comment : Poster picture
  readonly affiche: string | null;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Number of people interested
  readonly interesses: number;
  /* OU EST LA SALLE, pour la carte. Absent quand RA ne le sait pas. */
  //ms comment : Latitude
  readonly lat?: number;
  //ms comment : Longitude
  readonly lon?: number;
  /* L'adresse de la salle : la fiche l'affiche, et la carte s'en sert quand
     RA ne donne pas la position. */
  //ms comment : Address
  readonly adresse?: string;
}

//ms comment : An event, as Resident Advisor gives it
interface EvenementRa {
  //ms comment : Unique identifier
  id: string;
  //ms comment : Date
  date: string;
  //ms comment : Time it starts
  startTime?: string | null;
  //ms comment : Title
  title: string;
  //ms comment : Address of its page
  contentUrl?: string | null;
  //ms comment : Its poster
  flyerFront?: string | null;
  //ms comment : Pictures
  images?: { filename?: string | null; type?: string | null }[] | null;
  //ms comment : Number of people going
  attending?: number | null;
  //ms comment : Styles
  genres?: { name: string }[] | null;
  //ms comment : Artists
  artists?: { name: string }[] | null;
  //ms comment : Its venue
  venue?: { name?: string | null; address?: string | null; location?: { latitude?: number | null; longitude?: number | null } | null } | null;
}

/* LA POSITION D'UNE SALLE, QUAND ELLE EST CREDIBLE. Mesure le 27 octobre
   2026 sur Cologne : une salle a « 51, 7 », deux entiers, soit un champ au
   milieu de la Rhenanie. Des coordonnees rondes aux deux axes sont un
   remplissage, pas une adresse ; on les ecarte. */
//ms comment : Place of a venue, or null when it cannot be right
function position(e: EvenementRa): { lat: number; lon: number } | null {
  const lat = e.venue?.location?.latitude;
  const lon = e.venue?.location?.longitude;
  if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (Number.isInteger(lat) && Number.isInteger(lon)) return null;
  return { lat, lon };
}

//ms comment : Poster of an event, or null
function affiche(e: EvenementRa): string | null {
  const image = (e.images ?? []).find((i) => i.type === 'FLYERFRONT' && i.filename);
  return image?.filename ?? e.flyerFront ?? null;
}

//ms comment : Turns an event into ours
function enSoiree(e: EvenementRa): Soiree {
  const ou = position(e);
  /* RA separe parfois par des points-virgules : « Auenweg 173; 51063
     Cologne; Germany ». */
  const adresse = e.venue?.address?.replace(/\s*;\s*/g, ', ').trim();
  return {
    ...(ou ?? {}),
    ...(adresse ? { adresse } : {}),
    id: e.id,
    titre: e.title,
    date: e.date,
    debut: e.startTime ?? null,
    lieu: e.venue?.name ?? null,
    artistes: (e.artists ?? []).map((a) => a.name),
    genres: (e.genres ?? []).map((g) => g.name),
    /* L'AFFICHE N'EST PAS DANS `flyerFront`, QUI EST TOUJOURS VIDE.

       Mesure : quarante soirees de Montreal, quarante `flyerFront` nuls, et
       quarante images bien presentes dans `images`, type FLYERFRONT, avec
       leur adresse complete. Le champ qui porte le bon nom n'est plus
       alimente ; celui qui porte le contenu s'appelle autrement. On lit donc
       les deux, celui qui marche d'abord. */
    affiche: affiche(e),
    /* Le lien renvoie CHEZ EUX. C'est la contrepartie minimale de se servir
       de leur agenda : personne n'achete un billet sur SONAA. */
    lien: e.contentUrl ? `https://ra.co${e.contentUrl}` : `https://ra.co/events/${e.id}`,
    interesses: e.attending ?? 0,
  };
}

/* ═══ UNE SOIREE, UNE LIGNE ═══
 *
 * RA NE REND PAS DES SOIREES, IL REND DES ANNONCES. Mesure le 30 septembre
 * 2026 sur Montreal, quatre-vingt-dix jours : 217 lignes pour 201 soirees.
 * Un festival ou une exposition de plusieurs jours y revient une fois par
 * jour d'annonce, avec le meme identifiant et la meme date de debut :
 * l'exposition Chiharu Shiota cinq fois, MAPP, AMP Fest et Akousma trois
 * fois. Le calendrier les montrait toutes, cote a cote, et Mika l'a vu :
 * « les events ne sont pas bons ».
 *
 * On garde la premiere ligne de chaque identifiant, et `total` retire ce
 * qui a ete ecarte : il compte des soirees, plus des annonces. */
//ms comment : Removes the events given twice
function uneFoisChacune(liste: readonly Soiree[]): Soiree[] {
  const vus = new Set<string>();
  return liste.filter((s) => {
    if (vus.has(s.id)) return false;
    vus.add(s.id);
    return true;
  });
}

/** Les soirees d'une zone, entre deux dates, eventuellement d'un seul genre,
    une ligne par soiree. Rend `null` si RA ne repond pas : voir pageRa(). */
//ms comment : Reads a page of events
export async function soirees(opts: {
  zone: number;
  du: string;
  au: string;
  genre?: string | undefined;
  page?: number | undefined;
}): Promise<{ soirees: Soiree[]; total: number } | null> {
  const brut = await pageRa(opts);
  if (!brut) return null;
  const uniques = uneFoisChacune(brut.soirees);
  return { soirees: uniques, total: Math.max(uniques.length, brut.total - (brut.soirees.length - uniques.length)) };
}

/** Une page brute de RA, telle qu'il la rend, doublons compris.
    Rend `null` si RA ne repond pas ou repond autre chose que du JSON : la
    page doit pouvoir distinguer « aucune soiree » de « la source est
    tombee », et confondre les deux serait exactement le defaut a eviter. */
//ms comment : Reads a raw page, or null when it fails
async function pageRa(opts: {
  zone: number;
  du: string;
  au: string;
  genre?: string | undefined;
  page?: number | undefined;
}): Promise<{ soirees: Soiree[]; total: number } | null> {
  const filtres: Record<string, unknown> = {
    areas: { eq: opts.zone },
    listingDate: { gte: opts.du, lte: opts.au },
  };
  if (opts.genre) filtres['genre'] = { eq: opts.genre };

  let reponse: Response;
  try {
    reponse = await fetch(RA, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        /* RA repond 403 sans en-tete `Referer` plausible. Ce n'est pas un
           contournement d'authentification : il n'y a pas de compte, pas de
           cle, rien a franchir. C'est la requete que leur propre page
           envoie. */
        referer: 'https://ra.co/events',
        'user-agent': 'SONAA/1.0 (atlas genealogique de la musique electronique; sonaa.ca)',
      },
      body: JSON.stringify({
        operationName: 'GET_EVENT_LISTINGS',
        query: REQUETE,
        variables: {
          filters: filtres,
          filterOptions: { genre: true },
          pageSize: 40,
          page: opts.page ?? 1,
        },
      }),
    });
  } catch {
    return null;
  }
  if (!reponse.ok) return null;

  let charge: {
    data?: { eventListings?: { data?: { event: EvenementRa }[]; totalResults?: number } };
    errors?: unknown[];
  };
  try {
    charge = (await reponse.json()) as typeof charge;
  } catch {
    return null;
  }
  if (charge.errors?.length) return null;

  const liste = charge.data?.eventListings;
  if (!liste?.data) return null;
  return {
    soirees: liste.data.map((x) => enSoiree(x.event)),
    total: liste.totalResults ?? liste.data.length,
  };
}

/* ═══ CHERCHER UNE SALLE DEMANDE DE DEPASSER LA PREMIERE PAGE ═══
 *
 * Resident Advisor rend quarante soirees a la fois. Tant qu'on affichait une
 * soiree, une fin de semaine ou un jour, quarante suffisaient largement.
 * Chercher « Stereo » et vouloir TOUTES ses dates a venir est une autre
 * demande : sur trois mois, Montreal annonce plusieurs centaines de soirees,
 * et les quarante premieres couvrent une semaine.
 *
 * On tourne donc les pages ici plutot que dans le navigateur. Trois raisons.
 * Le Worker est plus pres de RA que le telephone de qui cherche. Le resultat
 * entier se met en cache d'un bloc, sous la meme cle, donc la deuxieme
 * recherche ne coute rien. Et la politesse se regle a un seul endroit :
 * sequentiel, jamais en parallele, avec un plafond.
 *
 * LE PLAFOND EST UNE DECISION, PAS UNE PRUDENCE VAGUE. Huit pages, soit
 * trois cent vingt soirees. Au-dela, on ferait peser sur RA une charge que
 * notre usage ne justifie pas, et personne ne lit trois cents lignes. Quand
 * le plafond mord, `total` dit toujours la verite : la page peut annoncer
 * qu'elle ne montre pas tout, ce qui vaut mieux que de le taire. */
//ms comment : Most pages read for a search
export const PAGES_MAX = 8;

//ms comment : Reads every page of a period
export async function toutesLesSoirees(opts: {
  zone: number;
  du: string;
  au: string;
  genre?: string | undefined;
  pages: number;
}): Promise<{ soirees: Soiree[]; total: number } | null> {
  const plafond = Math.max(1, Math.min(PAGES_MAX, opts.pages));
  const tout: Soiree[] = [];
  let total = 0;

  for (let page = 1; page <= plafond; page += 1) {
    /* LES PAGES BRUTES, et les doublons ecartes une fois a la fin : une meme
       soiree peut revenir sur deux pages, et c'est sur le compte brut des
       annonces que se decide s'il reste des pages a tourner. */
    const bloc = await pageRa({ ...opts, page });
    /* UNE PAGE QUI TOMBE N'EST PAS « PLUS DE RESULTATS ». Si la premiere
       echoue, on rend null, la page affichera « la source est muette ». Si
       c'est une suivante, on garde ce qu'on a : mieux vaut une liste
       incomplete qu'aucune, et `total` dira qu'elle est incomplete. */
    if (!bloc) return page === 1 ? null : sansLignesEnTrop(tout, total);
    total = bloc.total;
    tout.push(...bloc.soirees);
    if (tout.length >= total || bloc.soirees.length === 0) break;
    /* Un souffle entre deux pages. Ce n'est pas une precaution decorative :
       c'est ce qui separe un lecteur d'un aspirateur. */
    await new Promise((r) => setTimeout(r, 250));
  }
  return sansLignesEnTrop(tout, total);
}

/* Les doublons retires, et le total des annonces ramene a un total de
   soirees, du meme nombre. */
//ms comment : Removes the doubles and corrects the total
function sansLignesEnTrop(tout: readonly Soiree[], total: number): { soirees: Soiree[]; total: number } {
  const uniques = uneFoisChacune(tout);
  return { soirees: uniques, total: Math.max(uniques.length, total - (tout.length - uniques.length)) };
}
