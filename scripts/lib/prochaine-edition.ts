/* POSER LA PROCHAINE EDITION D'UN FESTIVAL DANS lieux-et-festivals.ts.
 *
 * Le fichier est un tableau ecrit a la main, mi-JSON mi-TypeScript : le
 * relire et le reecrire en entier changerait la mise en forme de 35 000
 * lignes. On touche donc une seule ligne par festival, celle qui suit
 * `"id": "<id>",`, comme les ajouts du 28 novembre 2026. */

//ms comment : Next edition of a festival: its dates and its source
export interface ProchaineEdition {
  //ms comment : Unique identifier
  readonly id: string;
  //ms comment : Start
  readonly debut: string;
  //ms comment : End
  readonly fin: string;
  //ms comment : Where this comes from
  readonly source: string;
}

//ms comment : Finds a day written as year-month-day
const JOUR = /^\d{4}-\d{2}-\d{2}$/;

/** Une edition est acceptable si ses dates sont des jours ISO, dans l'ordre,
    pas encore finies, et si la source est une adresse https. */
//ms comment : Whether an edition may be written: real dates, in order, not over
export function editionValable(e: ProchaineEdition, aujourdhui: string): boolean {
  if (!JOUR.test(e.debut) || !JOUR.test(e.fin)) return false;
  if (Number.isNaN(Date.parse(e.debut)) || Number.isNaN(Date.parse(e.fin))) return false;
  if (e.fin < e.debut || e.fin < aujourdhui) return false;
  /* Plus de deux ans d'avance : une date de ce genre est presque toujours
     une erreur de lecture. */
  const limite = `${Number(aujourdhui.slice(0, 4)) + 2}${aujourdhui.slice(4)}`;
  if (e.debut > limite) return false;
  return /^https:\/\/[^\s"]+$/.test(e.source);
}

/** Rend le texte avec la ligne posee (ou remplacee), et dit si le festival a
    ete trouve. */
//ms comment : Writes the edition in the text of the file; says whether the festival was found
export function poserProchaineEdition(texte: string, e: ProchaineEdition): { texte: string; pose: boolean } {
  const lignes = texte.split('\n');
  const ancre = `    "id": ${JSON.stringify(e.id)},`;
  const i = lignes.indexOf(ancre);
  if (i < 0) return { texte, pose: false };
  const ligne = `    "prochaineEdition": {"debut": ${JSON.stringify(e.debut)}, "fin": ${JSON.stringify(e.fin)}, "source": ${JSON.stringify(e.source)}},`;
  if (lignes[i + 1]?.startsWith('    "prochaineEdition":')) lignes[i + 1] = ligne;
  else lignes.splice(i + 1, 0, ligne);
  return { texte: lignes.join('\n'), pose: true };
}
