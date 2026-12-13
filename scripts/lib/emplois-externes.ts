/* LES OFFRES D'EMPLOI MOISSONNEES AILLEURS : ce qu'on lit, ce qu'on garde.
 *
 * Mika, le 8 decembre 2026 : « scanne automatiquement les jobs de
 * l'evenementiel et mets-les dans Emplois, avec les liens. D'abord le
 * Quebec : bars, techniciens de scene, tout ce qui touche a la sonorisation
 * et au monde de la nuit. »
 *
 * Fonctions pures, testees dans emplois-externes.test.ts. Le reseau vit
 * dans scripts/moissonner-emplois.ts. SONAA ne recopie pas l'offre : il
 * garde le titre, l'employeur, la ville, la date et le LIEN vers la source,
 * ou l'on postule.
 *
 * ═══ LES SOURCES ═══
 *
 *   - Guichet-Emplois (Emploi et Developpement social Canada) : recherche
 *     par mots-cles et par code CNP, par ville de SONAA au Canada (13 dec.
 *     2026) et sur tout le Quebec, triee par date. Le
 *     robots.txt demande cinq secondes entre deux pages ; on les respecte.
 *   - CITT/ICTS (Institut canadien des technologies scenographiques) : le
 *     flux RSS de son babillard, filtre sur le Quebec.
 */

import type { Categorie } from '../../src/lib/emplois.ts';

export interface OffreExterne {
  /** Stable d'une moisson a l'autre : source et identifiant de la source. */
  readonly id: string;
  readonly source: string;
  readonly lien: string;
  readonly poste: string;
  readonly organisation: string;
  readonly ville: string;
  /** Code de province (QC, ON, BC...). Absent des offres d'avant le 13 dec. 2026 : QC. */
  readonly province?: string;
  /** La ville de SONAA la plus proche (slug du calendrier), si l'offre y est. */
  readonly villeSonaa?: string | null;
  readonly categorie: Categorie;
  readonly benevole: boolean;
  /** AAAA-MM-JJ. */
  readonly publie: string;
  /** AAAA-MM-JJ : la date limite de la source, sinon la publication + 30 jours. */
  readonly expire: string;
}

export interface Brut {
  readonly id: string;
  readonly source: string;
  readonly lien: string;
  readonly poste: string;
  readonly organisation: string;
  readonly lieu: string;
  readonly publie: string | null;
  readonly expire?: string | null;
}

/* ═══ LE TEXTE ═══ */

const ENTITES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', ecirc: 'ê', ocirc: 'ô', icirc: 'î', ucirc: 'û' };

export function nettoyer(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTITES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

export function plier(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

const MOIS: Record<string, number> = {
  janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12,
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

const deux = (n: number): string => String(n).padStart(2, '0');

/** « 08 décembre 2026 », « December 8, 2026 », « Dec 8, 2026 » ou ISO vers AAAA-MM-JJ. */
export function lireDate(texte: string | null | undefined): string | null {
  if (!texte) return null;
  const t = plier(texte);
  const iso = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const fr = t.match(/(\d{1,2})(?:er)?\s+([a-z]+)\.?\s+(\d{4})/);
  if (fr && MOIS[fr[2]!]) return `${fr[3]}-${deux(MOIS[fr[2]!]!)}-${deux(Number(fr[1]))}`;
  const en = t.match(/([a-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/);
  if (en && MOIS[en[1]!]) return `${en[3]}-${deux(MOIS[en[1]!]!)}-${deux(Number(en[2]))}`;
  const rfc = Date.parse(texte);
  if (!Number.isNaN(rfc)) return new Date(rfc).toISOString().slice(0, 10);
  return null;
}

function plusJours(iso: string, jours: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

/* ═══ GUICHET-EMPLOIS ═══ */

export const GUICHET = 'https://www.guichetemplois.gc.ca';

/** Une page de resultats du Guichet-Emplois vers des offres brutes. On lit
    les classes de la page (noctitle, date, business, location) ; si elles
    changent, on retombe sur l'ordre du texte du lien, qui est stable. */
export function lireGuichet(html: string): Brut[] {
  const out: Brut[] = [];
  const vus = new Set<string>();
  const liens = html.matchAll(/<a\b[^>]*href="([^"]*\/(?:offredemploi|jobposting)\/(\d+)[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi);
  for (const m of liens) {
    const numero = m[2]!;
    const corps = m[3]!;
    if (vus.has(numero)) continue;
    const classe = (nom: string): string | null => {
      const r = corps.match(new RegExp(`<(\\w+)[^>]*class="[^"]*\\b${nom}\\b[^"]*"[^>]*>([\\s\\S]*?)<\\/\\1>`, 'i'));
      return r ? nettoyer(r[2]!) : null;
    };
    let poste = classe('noctitle');
    let date = classe('date');
    let organisation = classe('business');
    let lieu = classe('location');
    if (!poste || !organisation) {
      /* Le repli : le texte du lien, un morceau par element. */
      const morceaux = corps
        .split(/<\/(?:span|li|h\d|p|div)>/i)
        .map(nettoyer)
        .filter((s) => s && !/^(nouveau|new|sur place|on site|candidature directe|direct apply|publi[ée]e? sur|posted on|t[ée]l[ée]travail|hybride|vedette|favori)/i.test(s));
      poste ??= morceaux[0] ?? null;
      date ??= morceaux.find((s) => lireDate(s) !== null) ?? null;
      const iLieu = morceaux.findIndex((s) => /^(emplacement|location)\b/i.test(s) || PROVINCE_ENTRE_PARENTHESES.test(s));
      lieu ??= iLieu >= 0 ? morceaux[iLieu]! : null;
      const iDate = morceaux.findIndex((s) => lireDate(s) !== null);
      organisation ??= iDate >= 0 ? (morceaux[iDate + 1] ?? null) : null;
    }
    if (!poste || !organisation) continue;
    vus.add(numero);
    const lien = `${GUICHET}/rechercheemplois/offredemploi/${numero}`;
    out.push({
      id: `guichet-${numero}`,
      source: 'Guichet-Emplois',
      lien,
      poste,
      organisation,
      lieu: (lieu ?? '').replace(/^(emplacement|location)\s*/i, ''),
      publie: lireDate(date),
    });
  }
  return out;
}

const PROVINCES = ['QC', 'ON', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'YT', 'NT', 'NU'] as const;
const PROVINCE_ENTRE_PARENTHESES = /\((?:QC|Qc|ON|BC|AB|MB|SK|NS|NB|NL|PE|YT|NT|NU)\)/;

/** « Toronto (ON) » vers { ville: 'Toronto', province: 'ON' }. Null hors du Canada. */
export function lieuCanadien(lieu: string): { ville: string; province: string } | null {
  const l = lieu.trim();
  if (!l) return null;
  const m = l.match(/^(.*?)\s*\(([A-Za-z]{2})\)\s*$/) ?? l.match(/^(.*?),\s*([A-Za-z]{2})\b/);
  if (m) {
    const province = m[2]!.toUpperCase();
    if ((PROVINCES as readonly string[]).includes(province)) return { ville: m[1]!.trim() || province, province };
  }
  if (/\((?:Québec|Quebec)\)|,\s*(?:Québec|Quebec)\b/.test(l)) {
    return { ville: l.replace(/\s*\((?:Québec|Quebec)\)\s*$/, '').replace(/,\s*(?:Québec|Quebec)\b.*$/, '').trim() || 'Québec', province: 'QC' };
  }
  return null;
}

/** « Montréal (QC) » vers « Montréal ». Vide si ce n'est pas au Quebec. */
export function villeDuQuebec(lieu: string): string | null {
  const c = lieuCanadien(lieu);
  return c && c.province === 'QC' ? c.ville : null;
}

/* ═══ LES VILLES DE SONAA AU CANADA ═══ Le slug du calendrier, le texte que
   le Guichet-Emplois comprend, et les villes voisines rattachees (une offre
   a Laval sert Montreal). */
export interface VilleMoisson {
  readonly slug: string;
  readonly recherche: string;
  readonly province: string;
  readonly voisines: readonly string[];
}

export const VILLES_MOISSON: readonly VilleMoisson[] = [
  { slug: 'montreal-ca', recherche: 'Montréal, QC', province: 'QC', voisines: ['montreal', 'laval', 'longueuil', 'brossard', 'terrebonne', 'repentigny', 'boucherville', 'saint-laurent', 'verdun', 'lachine', 'pointe-claire', 'dorval', 'saint-lambert', 'mascouche', 'blainville', 'boisbriand', 'mirabel', 'chateauguay', 'la prairie', 'vaudreuil'] },
  { slug: 'quebec-ca', recherche: 'Québec, QC', province: 'QC', voisines: ['quebec', 'levis', 'sainte-foy', 'charlesbourg', 'beauport', 'l\'ancienne-lorette', 'saint-augustin'] },
  { slug: 'ottawa-ca', recherche: 'Ottawa, ON', province: 'ON', voisines: ['ottawa', 'gatineau', 'kanata', 'nepean', 'orleans'] },
  { slug: 'toronto-ca', recherche: 'Toronto, ON', province: 'ON', voisines: ['toronto', 'mississauga', 'brampton', 'markham', 'vaughan', 'richmond hill', 'etobicoke', 'scarborough', 'north york'] },
  { slug: 'vancouver-ca', recherche: 'Vancouver, BC', province: 'BC', voisines: ['vancouver', 'burnaby', 'richmond', 'surrey', 'north vancouver', 'new westminster', 'coquitlam'] },
  { slug: 'calgary-ca', recherche: 'Calgary, AB', province: 'AB', voisines: ['calgary', 'airdrie'] },
  { slug: 'winnipeg-ca', recherche: 'Winnipeg, MB', province: 'MB', voisines: ['winnipeg'] },
  { slug: 'halifax-ca', recherche: 'Halifax, NS', province: 'NS', voisines: ['halifax', 'dartmouth', 'bedford'] },
];

/** La ville de SONAA d'une offre, par sa ville et sa province. */
export function villeSonaaDe(ville: string, province: string): string | null {
  const v = plier(ville);
  for (const c of VILLES_MOISSON) {
    if (c.province !== province) continue;
    if (c.voisines.some((n) => v === n || v.startsWith(`${n} `) || v.startsWith(`${n}-`) || v.startsWith(`${n},`))) return c.slug;
  }
  return null;
}

/* ═══ LE TRI : CE QUI EST DE LA NUIT, DU SON ET DE LA SCENE ═══ */

const TECHNIQUE = /\b(?:son\b|sono|audio|sound|eclairag|lumiere|lighting|regie|regisseu|machiniste|greeu|rigger|rigging|scene|scenique|plateau\b|stage\b|stagehand|audiovisuel|audio-visuel|av\b|projectionniste|backline|roadie|technicien(?:ne)? de spectacle)/;
const DJ = /\b(?:dj\b|d\.j\.|disc[- ]?jockey|animat(?:eur|rice) musica)/;
const BAR = /\b(?:barman|barmaid|barmen|bartender|mixologue|serveu(?:r|se) de bar|aide-barman|barback)/;
const SECURITE = /\b(?:portier|portiere|videur|doorman|bouncer|agent(?:e)? de securite|agent(?:e)? de prevention)/;
const SERVICE = /\b(?:vestiaire|placier|placiere|billetterie|accueil|preposee? a la salle|commis de salle|aide-serveu|busboy|bus boy|plongeu|caissier|caissiere)/;
const PRODUCTION = /\b(?:production|producteur|productrice|booking|programmat|diffusion|direct(?:eur|rice) technique|direction technique|coordonnat\w* (?:d'evenements|evenementiel|technique|de production)|charge(?:e)? de projets? evenement|evenementiel)/;

/** Le lieu ou la boite est de la nuit, de la scene ou de l'evenement. */
const CONTEXTE = /\b(?:bar\b|pub\b|club\b|brasserie|taverne|lounge|discotheque|boite de nuit|nightclub|salle\b|theatre|spectacle|festival|evenement|amphitheatre|arena|centre bell|casino|cabaret|microbrasserie|bistro-bar|resto-bar|music|musique|concert|scene|show\b)/;

export function classer(poste: string, organisation: string): Categorie | null {
  const p = plier(poste);
  const tout = `${p} ${plier(organisation)}`;
  const nuit = CONTEXTE.test(tout);
  if (DJ.test(p)) return 'dj';
  if (TECHNIQUE.test(p)) return 'technique';
  if (BAR.test(p)) return 'bar';
  if (PRODUCTION.test(p) && nuit) return 'production';
  if (SECURITE.test(p) && nuit) return 'securite';
  if (SERVICE.test(p) && nuit) return 'service';
  return null;
}

/* Un titre « technicien en informatique » ou « chef de scene de crime »
   n'est pas de la scene. */
const FAUX_AMIS = /\b(?:informatique|reseau|automobile|mecani|dentaire|pharmac|laboratoire|scene de crime|soudeu|electricien industriel|centre d'appels|comptab|logiciel|developpeu|infirmi|preposee? aux beneficiaires|entrepot|camionn|tournage)/;

export function retenir(b: Brut, aujourdhui: string): OffreExterne | null {
  const lieu = lieuCanadien(b.lieu);
  if (!lieu) return null;
  const { ville, province } = lieu;
  if (FAUX_AMIS.test(plier(b.poste))) return null;
  const categorie = classer(b.poste, b.organisation);
  if (!categorie) return null;
  const publie = b.publie ?? aujourdhui;
  return {
    id: b.id,
    source: b.source,
    lien: b.lien,
    /* Le Guichet-Emplois ecrit ses titres en minuscules. */
    poste: (b.poste.charAt(0).toLocaleUpperCase('fr-CA') + b.poste.slice(1)).slice(0, 160),
    organisation: b.organisation.slice(0, 120),
    ville,
    province,
    villeSonaa: villeSonaaDe(ville, province),
    categorie,
    benevole: /\bbenevol/.test(plier(b.poste)),
    publie,
    expire: b.expire ?? plusJours(publie, 30),
  };
}

/* ═══ CITT, PAR SON FLUX ═══ */

/** Un article du flux du babillard : « Titre - Organisation ». La ville
    n'y est pas toujours ; on garde ce qui nomme le Quebec. */
export function depuisCitt(a: { titre: string; lien: string; date: string | null; resume: string }): Brut | null {
  const texte = `${a.titre} ${a.resume}`;
  const ville = texte.match(/\b(Montr[ée]al|Qu[ée]bec|Laval|Gatineau|Sherbrooke|Trois-Rivi[èe]res|Longueuil|Saguenay|L[ée]vis|Rimouski|Sept-[ÎI]les|Joliette|Drummondville|Granby|Saint-J[ée]r[ôo]me|Rouyn-Noranda|Victoriaville)\b/);
  if (!ville) return null;
  const [poste, organisation] = a.titre.split(/\s+-\s+(?=[^-]+$)/);
  const id = a.lien.replace(/^.*Job_Board\//, '').slice(0, 120);
  return {
    id: `citt-${id}`,
    source: 'CITT',
    lien: a.lien,
    poste: (poste ?? a.titre).trim(),
    organisation: (organisation ?? 'CITT').trim(),
    lieu: `${ville[1]} (QC)`,
    publie: a.date ? a.date.slice(0, 10) : null,
  };
}

/* ═══ LA FUSION AVEC LA MOISSON PRECEDENTE ═══ */

/** Une offre vue la veille et absente aujourd'hui (passee en page deux de
    la recherche) reste jusqu'a son expiration. Les plus recentes d'abord. */
export function fusionner(
  anciennes: readonly OffreExterne[],
  nouvelles: readonly OffreExterne[],
  aujourdhui: string,
  max = 400,
): OffreExterne[] {
  const parId = new Map<string, OffreExterne>();
  for (const o of anciennes) parId.set(o.id, o);
  for (const o of nouvelles) parId.set(o.id, o);
  return [...parId.values()]
    .filter((o) => o.expire >= aujourdhui)
    .sort((a, b) => (a.publie === b.publie ? a.id.localeCompare(b.id) : b.publie.localeCompare(a.publie)))
    .slice(0, max);
}
