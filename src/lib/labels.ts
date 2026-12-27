/* LES LABELS : CE QUE LA MOISSON ECRIT, CE QUE LA PAGE LIT.
 *
 * Mika, le 1er octobre 2026, en cherchant « F communications » : « j'aimerais
 * avoir comme resultat en premier une sorte de page avec le label connu et
 * toutes les explications, ainsi que certaines tracks les mieux notees ».
 *
 * La fiche d'un label est moissonnee une fois par mois (scripts/
 * moissonner-labels.ts) : Wikidata pour les faits (pays, annee, fondateurs,
 * site), Wikipedia pour la presentation, Discogs pour les sorties que la
 * communaute possede le plus. Les morceaux du label que l'atlas contient, eux,
 * ne sont pas recopies : la page les retrouve dans le corpus par le nom du
 * label, avec cleDeLabel. Une seule regle de comparaison des deux cotes. */

//ms comment : A known release of a label
export interface SortieConnue {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Year
  readonly annee: number | null;
  /** Le nombre de personnes qui l'ont dans leur collection chez Discogs. */
  //ms comment : Number of collectors who own it on Discogs
  readonly possedee: number;
  /** Classee en musique electronique chez Discogs. */
  //ms comment : True for electronic music
  readonly electronique?: boolean;
  //ms comment : Picture
  readonly image: string | null;
  //ms comment : Web address
  readonly url: string;
}

/** Une des dernieres sorties d'un label, chez Discogs. Voir
    scripts/moissonner-actu-labels.ts. */
//ms comment : A recent release
export interface SortieRecente {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Year
  readonly annee: number | null;
  //ms comment : Picture
  readonly image: string | null;
  //ms comment : Web address
  readonly url: string;
  /** « 12", EP » : ce que Discogs dit du support. */
  //ms comment : Format
  readonly format: string | null;
}

/** Un article de magazine qui nomme le label. Voir scripts/lib/actu-labels.ts. */
//ms comment : An article that names the label
export interface NewsDuLabel {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Date
  readonly date: string | null;
  //ms comment : Picture
  readonly image: string | null;
}

/** Une reedition, un repressage, une compilation : pas une derniere sortie.
    Discogs separe les mentions par des virgules, et les supports d'un
    coffret par « + » : « 3x12", Album, RP + 12" ». */
//ms comment : Whether a release is an old one sold again
export function estReedition(format: string | null): boolean {
  return /(?:^|[,+]\s*)(?:RE|RP|RM|Comp|Unofficial)(?=\s*[,+]|\s*$)/.test(format ?? '');
}

/** L'actualite d'un label, sans les reeditions que la premiere moisson du
    8 octobre 2026 gardait encore. */
//ms comment : News of a label without the old releases
export function actuSansReeditions(a: ActuDuLabel | undefined): ActuDuLabel {
  if (!a) return {};
  return a.recentes ? { ...a, recentes: a.recentes.filter((s) => !estReedition(s.format)) } : a;
}

/* LES SORTIES VERIFIEES A LA MAIN. Mika, le 28 novembre 2026 : « faire des
   recherches sur les labels et mettre a jour par rapport aux dernieres
   tracks ». Discogs tarde de quelques semaines, et ne connait pas certains
   petits labels qui ne publient que sur Bandcamp ou Beatport. Ces sorties,
   relevees sur la page du label, vivent dans src/data/labels-sorties-verifiees.json,
   que la moisson de la nuit ne touche pas. Elles passent devant celles de
   Discogs ; un meme disque n'est garde qu'une fois. */
//ms comment : A release checked by hand
export interface SortieVerifiee {
  /** « 2026-11-25 », ou « 2026-06 » quand la page ne donne que le mois. */
  //ms comment : Date
  readonly date: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Web address
  readonly url: string;
  /** Ou la sortie a ete lue : Bandcamp, Beatport, site du label. */
  //ms comment : Where this comes from
  readonly source: string;
}

//ms comment : The releases checked by hand for a label
export interface SortiesVerifieesDuLabel {
  //ms comment : Date of the check
  readonly verifieLe: string;
  //ms comment : Releases
  readonly sorties: readonly SortieVerifiee[];
}

//ms comment : Most releases kept for a label
const SORTIES_PAR_LABEL = 5;

//ms comment : Adds the releases checked by hand to the news of a label
export function avecSortiesVerifiees(a: ActuDuLabel, v: SortiesVerifieesDuLabel | undefined): ActuDuLabel {
  if (!v || v.sorties.length === 0) return a;
  //ms comment : Key of a release, to spot the doubles
  const cle = (artiste: string, titre: string): string => `${cleDeLabel(artiste)}|${cleDeLabel(titre)}`;
  const verifiees: SortieRecente[] = [...v.sorties]
    .sort((x, y) => y.date.localeCompare(x.date))
    .map((s) => ({ titre: s.titre, artiste: s.artiste, annee: Number(s.date.slice(0, 4)) || null, image: null, url: s.url, format: s.source }));
  const vues = new Set(verifiees.map((s) => cle(s.artiste, s.titre)));
  const discogs = (a.recentes ?? []).filter((s) => !vues.has(cle(s.artiste, s.titre)));
  /* Le tri est stable : a annee egale, la sortie verifiee reste devant. */
  const recentes = [...verifiees, ...discogs]
    .sort((x, y) => (y.annee ?? 0) - (x.annee ?? 0))
    .slice(0, SORTIES_PAR_LABEL);
  return { ...a, recentes };
}

/** L'actualite d'un label : src/data/labels-actu.json, fondue dans la fiche
    par le pre-rendu. */
//ms comment : What is new for a label
export interface ActuDuLabel {
  //ms comment : Latest releases
  readonly recentes?: readonly SortieRecente[];
  /** Le jour ou Discogs a ete demande, « 2026-10-08 ». */
  //ms comment : Day when Discogs was asked
  readonly recentesLe?: string;
  //ms comment : News
  readonly news?: readonly NewsDuLabel[];
}

//ms comment : Everything about a label
export interface FicheLabel extends ActuDuLabel {
  //ms comment : Short name used in the web address
  readonly slug: string;
  //ms comment : Name
  readonly nom: string;
  /** Les graphies du nom dans le corpus, pour y retrouver ses morceaux. */
  //ms comment : Ways its name is written in the corpus
  readonly cles: readonly string[];
  /** Les adresses d'une graphie fondue dans celle-ci, qui renvoient ici. */
  //ms comment : Older names
  readonly anciens?: readonly string[];
  /** Le nombre de morceaux du label dans l'atlas, au moment de la moisson. */
  //ms comment : Number of its tracks in the atlas
  readonly n: number;
  //ms comment : Country
  readonly pays: string | null;
  /** Label fonde ou etabli au Quebec (Montreal, Quebec, etc.). */
  //ms comment : True for a label from Quebec
  readonly quebec?: boolean;
  /** Ville de la maison mere (siege social), meme si les artistes sont internationaux. */
  //ms comment : City
  readonly ville?: { readonly fr: string; readonly en: string } | null;
  //ms comment : Latitude
  readonly latitude?: number | null;
  //ms comment : Longitude
  readonly longitude?: number | null;
  /** D'ou vient la ville quand scripts/completer-villes-labels.ts l'a trouvee :
      le siege ou le lieu de fondation chez Wikidata, l'adresse de contact
      chez Discogs, la zone chez MusicBrainz, ou une phrase de presentation. */
  //ms comment : Where its city was found
  readonly villeSource?: 'wikidata' | 'discogs' | 'musicbrainz' | 'presentation';
  /** Label generaliste hors musique electronique : conserve en archive, masque de la galerie. */
  //ms comment : True when it is not about electronic music
  readonly horsElectronique?: boolean;
  //ms comment : Year
  readonly annee: number | null;
  //ms comment : Founders
  readonly fondateurs: readonly string[];
  //ms comment : Website
  readonly site: string | null;
  //ms comment : Its text on Wikipedia, in both languages
  readonly wiki: { readonly fr?: string; readonly en?: string };
  //ms comment : Short summary
  readonly resume: { readonly fr?: string; readonly en?: string };
  /** La presentation de Discogs, en anglais, quand Wikipedia n'en a pas. */
  //ms comment : Its text on Discogs, in English
  readonly profil: string | null;
  //ms comment : Data read from Discogs
  readonly discogs: string | null;
  //ms comment : Releases
  readonly sorties: readonly SortieConnue[];
  /** L'element Wikidata, « Q123 ». */
  //ms comment : Data read from Wikidata
  readonly wikidata?: string | null;
  /** Le logo : Wikimedia Commons d'abord (licence libre, credit), l'image
      du label chez Discogs sinon. */
  //ms comment : Logo
  readonly logo?: LogoLabel | null;
}

//ms comment : The logo of a label
export interface LogoLabel {
  //ms comment : Web address
  readonly url: string;
  //ms comment : Where this comes from
  readonly source: 'commons' | 'discogs';
  //ms comment : Who made it
  readonly credit: string | null;
  //ms comment : Page where it was found
  readonly page: string | null;
}

/** La forme sur laquelle on compare deux noms de label : sans accents, sans
    ponctuation, « & » lu « and ». « R & S Records » et « R&S Records » sont
    le meme label. */
//ms comment : Name of a label, reduced to compare
export function cleDeLabel(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Le nom qui n'est pas un label : un disque sans label, ou auto-produit. */
//ms comment : Whether a name says that there is no label
export function estSansLabel(nom: string): boolean {
  const c = cleDeLabel(nom);
  return c === '' || c.startsWith('not on label') || c === 'self released' || c === 'white label';
}

/** Une ligne de l'index de recherche (src/data/labels-index.json). */
//ms comment : A label in the search
export interface EntreeLabel {
  /** L'adresse : #/labels/<s>. */
  //ms comment : Its name in the address
  readonly s: string;
  //ms comment : Its name
  readonly n: string;
  //ms comment : Ways its name is written
  readonly k: readonly string[];
  /** Le nombre de morceaux dans l'atlas. */
  //ms comment : Number of its tracks in the atlas
  readonly c: number;
  //ms comment : Its country
  readonly p: string | null;
  /** 1 si le label appartient a la scene electronique du Quebec. */
  //ms comment : 1 when it is from Quebec
  readonly q?: 1;
  /** Ville de la maison mere (siege social). */
  //ms comment : Its city
  readonly v?: { readonly fr: string; readonly en: string } | null;
  /** Coordonnees GPS [latitude, longitude] de la maison mere. */
  //ms comment : Its place on the map
  readonly g?: readonly [number, number] | null;
  //ms comment : Year it started
  readonly a: number | null;
  /** L'adresse du logo, pour la galerie et la recherche. */
  //ms comment : Address of its logo
  readonly l?: string | null;
  /** Son succes (voir succes) : pour ranger la galerie. */
  //ms comment : How successful it is, to sort the list
  readonly r?: number;
}

/** Les labels que la recherche montre EN PREMIER : ceux dont le nom commence
    par ce qu'on a tape, ou qui l'egale. A partir de trois lettres, sinon
    « wa » ouvrirait Warp a chaque frappe. Le nom exact passe devant, puis
    le label le plus present dans l'atlas. */
//ms comment : Name without the word records or music at the end
const sansSuffixe = (k: string): string => k.replace(/ (records|recordings|music|label)$/, '');

//ms comment : Labels to show first in the search
export function labelsPourRecherche(requete: string, index: readonly EntreeLabel[]): readonly EntreeLabel[] {
  const q = cleDeLabel(requete);
  if (q.length < 3) return [];
  return index
    .map((e) => {
      const exact = e.k.some((k) => k === q || sansSuffixe(k) === q);
      const debut = e.k.some((k) => k.startsWith(q));
      return exact ? { e, note: 2 } : debut ? { e, note: 1 } : null;
    })
    .filter((x): x is { e: EntreeLabel; note: number } => x !== null)
    .sort((a, b) => b.note - a.note || b.e.c - a.e.c)
    .slice(0, 2)
    .map((x) => x.e);
}

/* LES MAJORS NE SONT PAS DES INCONTOURNABLES DE L'ATLAS. Classes par leurs
   disques les plus possedes, Republic, EMI, Sony ou Warner passaient devant
   Warp et Tresor (vu le 1er octobre 2026) : ils sortent de tout, et d'abord
   de la pop. Ils restent dans la galerie, mais pas en tete. La liste est
   celle des grandes maisons et de leurs etiquettes historiques. */
//ms comment : The big companies, which are not put forward
const MAJORS = new Set(
  [
    'columbia', 'emi', 'parlophone', 'sony music', 'sony music entertainment', 'warner music', 'warner bros records', 'warner records',
    'republic records', 'atlantic', 'atlantic records', 'virgin', 'virgin records', 'polydor', 'island records', 'capitol records',
    'rca', 'rca records', 'rca victor', 'epic', 'epic records', 'mercury', 'mercury records', 'universal music', 'universal music group',
    'interscope records', 'elektra', 'elektra records', 'arista', 'arista records', 'decca', 'decca records', 'def jam recordings',
    'geffen records', 'a and m records', 'motown', 'emi records', 'bmg', 'bmg rights management', 'sire records', 'reprise records',
    'because music', 'columbia records', 'cbs', 'philips', 'ariola', 'aftermath entertainment', 'republic',
    /* et leurs filiales */
    'wea', 'sire', 'mca records', 'jive', 'jive records', 'london records', 'barclay', 'sony soho square', 'go beat', 'maverick',
    'wea japan', 'warner music denmark', 'universal music france', 'universal music tv',
    'umc', 'emi electrola',
  ].map(cleDeLabel)
);

//ms comment : Whether a label is a big company
export function estMajor(e: Pick<EntreeLabel, 'k'>): boolean {
  return e.k.some((k) => MAJORS.has(k));
}

/* LE SUCCES D'UN LABEL : combien de collectionneurs ont ses sorties
   electroniques les plus possedees chez Discogs, additionne. Mika, le 1er
   octobre 2026 : « dans le top je veux les labels qui fonctionnent le mieux,
   tout style confondu ». La somme plutot que le seul disque le plus possede :
   un catalogue qui marche compte plus qu'un tube isole. Les sorties hors
   electronique ne comptent pas, sinon un label de rap passerait devant. */
//ms comment : How successful a label is, from the collectors
export function succes(f: Pick<FicheLabel, 'sorties'>): number {
  return f.sorties.reduce((somme, s) => somme + (s.electronique ? s.possedee : 0), 0);
}

/** L'ordre de la galerie : le succes d'abord, puis la presence dans
    l'atlas, puis le nom. */
//ms comment : Order of the list, the most successful first
export function ordreDeNotoriete(a: EntreeLabel, b: EntreeLabel): number {
  return (b.r ?? 0) - (a.r ?? 0) || b.c - a.c || a.n.localeCompare(b.n);
}

/* LE PAYS EST MOISSONNE EN FRANCAIS (le libelle Wikidata), et le site parle
   aussi anglais : « Royaume-Uni » s'affichait tel quel en anglais. Le nom
   francais est ramene a son code ISO, que le navigateur nomme dans la langue
   du site. Un pays absent de la table garde son nom francais. */
//ms comment : Code of each country written in French
const CODES_DES_PAYS: Readonly<Record<string, string>> = {
  'États-Unis': 'US', 'Royaume-Uni': 'GB', Allemagne: 'DE', 'Pays-Bas': 'NL', Belgique: 'BE', France: 'FR', Italie: 'IT',
  Canada: 'CA', Japon: 'JP', Norvège: 'NO', Jamaïque: 'JM', Australie: 'AU', Espagne: 'ES', Suède: 'SE', Finlande: 'FI',
  Égypte: 'EG', 'Corée du Sud': 'KR', Hongrie: 'HU', Islande: 'IS', 'Émirats arabes unis': 'AE', Danemark: 'DK', Suisse: 'CH',
  Autriche: 'AT', Irlande: 'IE', Portugal: 'PT', Pologne: 'PL', Russie: 'RU', Brésil: 'BR', Mexique: 'MX', Grèce: 'GR',
  'Afrique du Sud': 'ZA', 'Nouvelle-Zélande': 'NZ', Israël: 'IL', Inde: 'IN', Chine: 'CN', Argentine: 'AR', Tchéquie: 'CZ',
  Ukraine: 'UA', Slovénie: 'SI', Ouganda: 'UG', Colombie: 'CO', 'Arabie saoudite': 'SA', Géorgie: 'GE', Serbie: 'RS',
  Roumanie: 'RO', Lituanie: 'LT', Bulgarie: 'BG', Turquie: 'TR', Chili: 'CL', Équateur: 'EC', 'Costa Rica': 'CR',
  Taïwan: 'TW', 'Hong Kong': 'HK', Thaïlande: 'TH', Philippines: 'PH', Malaisie: 'MY', Indonésie: 'ID', Chypre: 'CY',
  Venezuela: 'VE', Singapour: 'SG', Estonie: 'EE', Lettonie: 'LV', Maroc: 'MA', Pérou: 'PE', Uruguay: 'UY',
};

/** Le code ISO d'un pays moissonne en francais, « Royaume-Uni » donne
    « GB ». Null pour un pays absent de la table. */
//ms comment : Code of a country, or null
export function codeDuPays(pays: string | null | undefined): string | null {
  return pays ? (CODES_DES_PAYS[pays] ?? null) : null;
}

//ms comment : Name of a country in a language
export function nomDuPays(pays: string, langue: string): string {
  const code = CODES_DES_PAYS[pays];
  if (!code || langue === 'fr') return pays;
  try {
    return new Intl.DisplayNames([langue], { type: 'region' }).of(code) ?? pays;
  } catch {
    return pays;
  }
}

/** Formate l'emplacement de la maison mere d'un label (ville + province/pays). */
//ms comment : Writes the city and the country of a label
export function lieuMaisonMere(
  ville: { readonly fr: string; readonly en: string } | null | undefined,
  pays: string | null | undefined,
  quebec: boolean | undefined,
  langue: string
): string | null {
  const v = ville ? (langue === 'en' ? ville.en : ville.fr) : null;
  const p = pays ? nomDuPays(pays, langue) : null;
  if (v && p) {
    if (v.toLowerCase().includes(p.toLowerCase())) return v;
    if (quebec && !/qu[eé]bec/i.test(v)) {
      return `${v}, ${langue === 'en' ? 'Quebec' : 'Québec'}, ${p}`;
    }
    return `${v}, ${p}`;
  }
  if (v) return v;
  if (quebec) return langue === 'en' ? 'Quebec, Canada' : 'Québec, Canada';
  return p;
}

/* LES LABELS D'UN STYLE. Mika, le 1er octobre 2026 : « dans les styles,
   recoupe l'information, mettons les meilleurs labels d'IDM ». Deux sources
   se recoupent :
   - les labels que la fiche du style nomme (historiques et actuels), choisis
     a la main : ce sont les meilleurs, et ils passent devant ;
   - ceux des morceaux du style dans l'atlas : ils rangent les premiers (le
     label qui porte le plus de morceaux du style d'abord) et en ajoutent,
     a partir de deux morceaux, hors majors (WEA Japan n'est pas un label
     d'IDM parce qu'il a distribue deux disques d'Aphex Twin au Japon).
   Un label nomme sans page reste dans la liste, sans lien. */
/** Les noms de label qu'une fiche de style ecrit dans une seule case :
    « Ilian Tape (parenté) » est Ilian Tape, « Oasis/Casablanca » en est deux,
    et une phrase (« genre éteint ; quelques rééditions ») n'en est aucun. */
//ms comment : Cuts a text that names several labels
export function nomsDeLabels(brut: string): readonly string[] {
  return brut
    .replace(/\s*\([^)]*\)/g, '')
    .split('/')
    .map((n) => n.trim())
    .filter((n) => n.length > 0 && n.length <= 40 && !n.includes(';'));
}

//ms comment : A label of a style
export interface LabelDuStyle {
  //ms comment : Name
  readonly nom: string;
  //ms comment : The label in the search, or null
  readonly entree: EntreeLabel | null;
  /** Ses morceaux de ce style dans l'atlas. */
  //ms comment : Number of its tracks in this style
  readonly n: number;
}

//ms comment : Labels of a style, from its tracks
export function labelsDuStyle(
  labelsDesMorceaux: readonly (string | null | undefined)[],
  nommes: readonly string[],
  index: readonly EntreeLabel[],
  max = 6
): readonly LabelDuStyle[] {
  const parCle = new Map<string, EntreeLabel>();
  for (const e of index) for (const k of e.k) if (!parCle.has(k)) parCle.set(k, e);
  //ms comment : Finds a label by its name
  const trouver = (nom: string): EntreeLabel | null => {
    const q = cleDeLabel(nom);
    return parCle.get(q) ?? parCle.get(`${q} records`) ?? index.find((e) => e.k.some((k) => sansSuffixe(k) === q)) ?? null;
  };
  const compte = new Map<EntreeLabel, number>();
  for (const l of labelsDesMorceaux) {
    const e = l ? parCle.get(cleDeLabel(l)) : undefined;
    if (e) compte.set(e, (compte.get(e) ?? 0) + 1);
  }
  const vus = new Set<string>();
  const choisis: LabelDuStyle[] = [];
  for (const nom of nommes.flatMap(nomsDeLabels)) {
    const e = trouver(nom);
    const id = e?.s ?? cleDeLabel(nom);
    if (!id || vus.has(id)) continue;
    vus.add(id);
    choisis.push({ nom: e?.n ?? nom, entree: e, n: e ? (compte.get(e) ?? 0) : 0 });
  }
  choisis.sort((a, b) => b.n - a.n || (b.entree ? (b.entree.r ?? 0) : -1) - (a.entree ? (a.entree.r ?? 0) : -1));
  const ajoutes = [...compte.entries()]
    .filter(([e, n]) => n >= 2 && !vus.has(e.s) && !estMajor(e))
    .sort(([a, na], [b, nb]) => nb - na || (b.r ?? 0) - (a.r ?? 0))
    .map(([e, n]): LabelDuStyle => ({ nom: e.n, entree: e, n }));
  return [...choisis, ...ajoutes].slice(0, max);
}
