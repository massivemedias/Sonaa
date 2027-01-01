//ms comment : Shared helpers for the one-sentence city calendar summary shown to readers and AI assistants

//ms comment : Matches a bare calendar date without a time or time zone
const DATE_NUE = /^(\d{4})-(\d{2})-(\d{2})$/;
//ms comment : Matches an ISO timestamp that carries its own time zone
const A_FUSEAU = /(?:Z|[+-]\d{2}:\d{2})$/;

//ms comment : Parses a bare date as local midnight or a timestamp as an instant
function lireInstant(iso: string): number | null {
  const s = iso.trim();
  if (!s) return null;
  const nue = DATE_NUE.exec(s);
  if (nue) {
    const t = new Date(Number(nue[1]), Number(nue[2]) - 1, Number(nue[3])).getTime();
    return Number.isNaN(t) ? null : t;
  }
  const t = new Date(A_FUSEAU.test(s) ? s : `${s}Z`).getTime();
  return Number.isNaN(t) ? null : t;
}

//ms comment : Returns the chronologically furthest valid ISO date string in the list
export function derniereDateSoirees(dates: readonly string[]): string | null {
  let meilleur: string | null = null;
  let meilleurInstant = -Infinity;
  for (const raw of dates) {
    const t = lireInstant(raw);
    if (t === null) continue;
    if (t > meilleurInstant) {
      meilleurInstant = t;
      meilleur = raw;
    }
  }
  return meilleur;
}

//ms comment : Formats a date or timestamp cleanly without shifting bare YYYY-MM-DD values
export function formaterDateCourte(
  iso: string,
  fuseau: string,
  locale: 'fr-CA' | 'en-CA'
): string {
  const s = iso.trim();
  const nue = DATE_NUE.exec(s);
  if (nue) {
    const d = new Date(Number(nue[1]), Number(nue[2]) - 1, Number(nue[3]));
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  }
  const aTz = A_FUSEAU.test(s);
  const d = new Date(aTz ? s : `${s}Z`);
  if (Number.isNaN(d.getTime())) return s;
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: aTz ? fuseau : 'UTC',
    }).format(d);
  } catch {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(d);
  }
}
