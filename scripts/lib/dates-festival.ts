/* LES DATES D'UN FESTIVAL, LUES SANS CLAUDE (9 decembre 2026).
 *
 * Mika : « ca va me couter vraiment trop cher ». La plupart des festivals
 * annoncent leur edition dans un bloc JSON-LD (schema.org Event ou Festival)
 * que Google lit aussi. On le lit ici, gratuitement, avant de payer une
 * recherche web. Ce qui n'a pas de bloc lisible passe a Claude, et seulement
 * lui. */

//ms comment : Dates read on the page of a festival
export interface DatesLues {
  //ms comment : Start
  readonly debut: string;
  //ms comment : End
  readonly fin: string;
}

//ms comment : Finds a day written as year-month-day
const JOUR = /^(\d{4}-\d{2}-\d{2})/;

/* Tout objet du graphe qui porte une startDate, a n'importe quelle
   profondeur (@graph, subEvent, tableaux). */
//ms comment : Every object with a start date, at any depth
function evenements(noeud: unknown, sortie: Record<string, unknown>[]): void {
  if (Array.isArray(noeud)) {
    for (const n of noeud) evenements(n, sortie);
    return;
  }
  if (!noeud || typeof noeud !== 'object') return;
  const o = noeud as Record<string, unknown>;
  if (typeof o['startDate'] === 'string') sortie.push(o);
  for (const v of Object.values(o)) if (v && typeof v === 'object') evenements(v, sortie);
}

/** La prochaine edition lue dans les blocs JSON-LD d'une page, ou null. Un
    festival a plusieurs soirees donne la premiere date et la derniere des
    evenements a venir qui tiennent dans 21 jours. */
//ms comment : Next edition found in the data of the page, or null
export function lireDatesJsonLd(html: string, aujourdhui: string): DatesLues | null {
  const trouves: Record<string, unknown>[] = [];
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      evenements(JSON.parse(m[1] ?? ''), trouves);
    } catch {
      /* bloc mal forme : on passe */
    }
  }
  const dates = trouves
    .map((o) => {
      const d = JOUR.exec(String(o['startDate']))?.[1];
      const f = JOUR.exec(String(o['endDate'] ?? o['startDate']))?.[1];
      return d && f && f >= d ? { debut: d, fin: f } : null;
    })
    .filter((x): x is DatesLues => x !== null && x.fin >= aujourdhui)
    .sort((a, b) => a.debut.localeCompare(b.debut));
  const premiere = dates[0];
  if (!premiere) return null;
  /* Les evenements d'une meme edition : ceux qui commencent dans les 21 jours
     de la premiere. Une edition suivante ne s'y melange pas. */
  const limite = new Date(Date.parse(premiere.debut) + 21 * 86_400_000).toISOString().slice(0, 10);
  const meme = dates.filter((x) => x.debut <= limite);
  const fin = meme.reduce((m, x) => (x.fin > m ? x.fin : m), premiere.fin);
  return { debut: premiere.debut, fin };
}

//ms comment : Multilingual month names mapped to 1..12 (normalized without accents)
const MOIS_NOMS: Readonly<Record<string, number>> = {
  jan: 1, january: 1, janvier: 1, janv: 1, januar: 1, enero: 1, ene: 1, januari: 1, gennaio: 1, janeiro: 1,
  feb: 2, february: 2, fevrier: 2, fevr: 2, fev: 2, februar: 2, febrero: 2, februari: 2, febbraio: 2, fevereiro: 2,
  mar: 3, march: 3, mars: 3, marz: 3, maart: 3, marzo: 3, marco: 3,
  apr: 4, april: 4, avril: 4, avr: 4, abril: 4, aprile: 4,
  may: 5, mai: 5, mayo: 5, mei: 5, maggio: 5, maio: 5,
  jun: 6, june: 6, juin: 6, juni: 6, junio: 6, giugno: 6, junho: 6,
  jul: 7, july: 7, juillet: 7, juil: 7, juill: 7, juli: 7, julio: 7, luglio: 7, julho: 7,
  aug: 8, august: 8, aout: 8, augustus: 8, agosto: 8, augusto: 8,
  sep: 9, sept: 9, september: 9, septembre: 9, septiembre: 9, settembre: 9, setembro: 9,
  oct: 10, october: 10, octobre: 10, oktober: 10, octubre: 10, ottobre: 10, outubro: 10,
  nov: 11, november: 11, novembre: 11, noviembre: 11, novembre_: 11, novembro: 11,
  dec: 12, december: 12, decembre: 12, dezember: 12, dez: 12, diciembre: 12, dic: 12, dicembre: 12, dezembro: 12,
};

//ms comment : Normalizes a raw HTML snippet into plain ASCII-friendly text
function textePropre(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

//ms comment : Normalizes a month token for lookup
const moisDe = (brut: string): number | null => {
  const cle = brut
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  return MOIS_NOMS[cle] ?? null;
};

//ms comment : Builds YYYY-MM-DD when the calendar day is valid
function isoJour(annee: number, mois: number, jour: number): string | null {
  if (annee < 2027 || annee > 2028 || mois < 1 || mois > 12 || jour < 1 || jour > 31) return null;
  const d = new Date(Date.UTC(annee, mois - 1, jour));
  if (d.getUTCFullYear() !== annee || d.getUTCMonth() + 1 !== mois || d.getUTCDate() !== jour) return null;
  return d.toISOString().slice(0, 10);
}

//ms comment : Accepts only upcoming festival ranges lasting between 1 and 14 days
function plageValide(debut: string | null, fin: string | null, aujourdhui: string): DatesLues | null {
  if (!debut || !fin || fin < debut || fin < aujourdhui) return null;
  const jours = Math.round((Date.parse(fin) - Date.parse(debut)) / 86_400_000);
  if (jours < 0 || jours > 14) return null;
  return { debut, fin };
}

//ms comment : Extracts an explicit 2027/2028 date range from title, meta descriptions, headings, and time tags
export function lireDatesTexteFestival(html: string, aujourdhui: string): DatesLues | null {
  const extraits: string[] = [];
  const titre = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (titre) extraits.push(textePropre(titre));
  for (const m of html.matchAll(/<meta[^>]+(?:name=["']description["']|property=["']og:description["'])[^>]+content=["']([^"']+)["']/gi)) {
    extraits.push(textePropre(m[1] ?? ''));
  }
  for (const m of html.matchAll(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name=["']description["']|property=["']og:description["'])/gi)) {
    extraits.push(textePropre(m[1] ?? ''));
  }
  for (const m of html.matchAll(/<(?:h1|h2|time)[^>]*>([\s\S]*?)<\/(?:h1|h2|time)>/gi)) {
    const t = textePropre(m[1] ?? '');
    if (t.length >= 8 && t.length <= 180) extraits.push(t);
  }

  const sep = '\\s*(?:-|\\u2013|\\u2014|to|au|bis|al|a|tot|&)\\s*';
  const mWord = '([A-Za-z\\u00C0-\\u017F]+)\\.?';
  const rCrossDM = new RegExp(`\\b(\\d{1,2})\\.?\\s+${mWord}${sep}(\\d{1,2})\\.?\\s+${mWord}[,]?\\s+(202[78])\\b`, 'i');
  const rCrossMD = new RegExp(`\\b${mWord}\\s+(\\d{1,2})(?:st|nd|rd|th)?${sep}${mWord}\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(202[78])\\b`, 'i');
  const rSameDM = new RegExp(`\\b(\\d{1,2})\\.?${sep}(\\d{1,2})\\.?\\s+${mWord}[,]?\\s+(202[78])\\b`, 'i');
  const rSameMD = new RegExp(`\\b${mWord}\\s+(\\d{1,2})(?:st|nd|rd|th)?${sep}(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(202[78])\\b`, 'i');

  const trouvees: DatesLues[] = [];
  for (const t of extraits) {
    let m: RegExpExecArray | null;
    if ((m = rCrossDM.exec(t))) {
      const m1 = moisDe(m[2] ?? '');
      const m2 = moisDe(m[4] ?? '');
      const an = Number(m[5]);
      const p = m1 && m2 ? plageValide(isoJour(an, m1, Number(m[1])), isoJour(an, m2, Number(m[3])), aujourdhui) : null;
      if (p) trouvees.push(p);
    } else if ((m = rCrossMD.exec(t))) {
      const m1 = moisDe(m[1] ?? '');
      const m2 = moisDe(m[3] ?? '');
      const an = Number(m[5]);
      const p = m1 && m2 ? plageValide(isoJour(an, m1, Number(m[2])), isoJour(an, m2, Number(m[4])), aujourdhui) : null;
      if (p) trouvees.push(p);
    } else if ((m = rSameDM.exec(t))) {
      const mm = moisDe(m[3] ?? '');
      const an = Number(m[4]);
      const p = mm ? plageValide(isoJour(an, mm, Number(m[1])), isoJour(an, mm, Number(m[2])), aujourdhui) : null;
      if (p) trouvees.push(p);
    } else if ((m = rSameMD.exec(t))) {
      const mm = moisDe(m[1] ?? '');
      const an = Number(m[4]);
      const p = mm ? plageValide(isoJour(an, mm, Number(m[2])), isoJour(an, mm, Number(m[3])), aujourdhui) : null;
      if (p) trouvees.push(p);
    }
  }
  if (trouvees.length === 0) return null;
  trouvees.sort((a, b) => a.debut.localeCompare(b.debut));
  return trouvees[0] ?? null;
}

//ms comment : Primary festival date reader checking structured JSON-LD first, then explicit page metadata/headings
export function lireDatesFestival(html: string, aujourdhui: string): DatesLues | null {
  return lireDatesJsonLd(html, aujourdhui) ?? lireDatesTexteFestival(html, aujourdhui);
}
