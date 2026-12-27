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
