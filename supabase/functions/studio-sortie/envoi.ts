/* LES REGLES DE LA SORTIE, sans rien de Deno : le site les essaie
 * (src/lib/sortie-studio.test.ts), la fonction s'en sert. Voir ADR-152. */

//ms comment : Oldest build that may be given: it can be turned off, and has everything the emails announce
export const PLUS_VIEILLE = 1372;
//ms comment : Where the files are
export const PAQUETS = 'https://github.com/massivemedias/MauditeMachine/releases/download/sonaa-studio/';

//ms comment : Last number of a version such as 1.2.1372, 0 when it is not one
export const numeroDe = (version: unknown): number => Number(/^\d+\.\d+\.(\d{1,6})$/.exec(String(version ?? ''))?.[1] ?? 0);

//ms comment : An answer of Resend
export interface Reponse {
  //ms comment : HTTP status
  readonly statut: number;
  //ms comment : What it says
  readonly corps: Record<string, unknown>;
}
//ms comment : Calls Resend: method, path, body
export type Appel = (methode: string, chemin: string, corps?: unknown) => Promise<Reponse>;
//ms comment : What was already made at Resend, kept in the database
export interface Traces {
  //ms comment : List of people
  readonly segment_id: string | null;
  //ms comment : The email
  readonly envoi_id: string | null;
}

//ms comment : Reads the id in an answer, or stops with a reason
const idDe = (r: Reponse, quoi: string): string => {
  if (r.statut >= 300 || typeof r.corps.id !== 'string') throw new Error(`${quoi} ${r.statut} ${String(r.corps.message ?? '')}`.trim());
  return r.corps.id;
};

/* DEUX FOIS LE MEME CLIC N'ENVOIE QU'UNE LETTRE : ce qui est cree chez Resend
   est note aussitot (`noter`), et un envoi deja parti se reconnait a son etat,
   meme si la reponse s'est perdue. Qui s'est desabonne chez Resend le reste :
   on ne reecrit jamais un contact qui existe. */
//ms comment : Puts everybody in a list and sends the email once; gives back how many people are in it. pause = waits, in milliseconds
export async function envoyer(
  appel: Appel,
  gens: readonly string[],
  lettre: { readonly sujet: string; readonly html: string },
  traces: Traces,
  noter: (t: Partial<Traces>) => Promise<void>,
  pause: (ms: number) => Promise<void>
): Promise<number> {
  //ms comment : Calls again when Resend says to slow down
  const patient: Appel = async (m, c, b) => {
    let r = await appel(m, c, b);
    for (let i = 0; i < 5 && r.statut === 429; i++) {
      await pause(1000);
      r = await appel(m, c, b);
    }
    return r;
  };
  if (traces.envoi_id) {
    const r = await patient('GET', `/broadcasts/${traces.envoi_id}`);
    if (r.statut >= 300) throw new Error(`lettre ${r.statut}`);
    if (r.corps.status !== 'draft') return gens.length;
  }
  if (gens.length === 0) throw new Error('personne');

  let segment = traces.segment_id;
  if (!segment) {
    segment = idDe(await patient('POST', '/segments', { name: 'Sonaa Studio, sortie de la beta' }), 'liste');
    await noter({ segment_id: segment });
  }
  //ms comment : People Resend already knows, true when they unsubscribed
  const connus = new Map<string, boolean>();
  for (let apres = ''; ; ) {
    const r = await patient('GET', `/contacts?limit=100${apres && `&after=${apres}`}`);
    if (r.statut >= 300) throw new Error(`contacts ${r.statut}`);
    const page = (r.corps.data ?? []) as { id: string; email: string; unsubscribed: boolean }[];
    for (const c of page) connus.set(c.email.toLowerCase(), c.unsubscribed);
    const dernier = page.at(-1)?.id;
    if (!r.corps.has_more || !dernier) break;
    apres = dernier;
  }
  const cibles = gens.filter((g) => connus.get(g) !== true);
  let ranges = 0;
  for (let i = 0; i < cibles.length; i += 4) {
    const lot = await Promise.all(
      cibles.slice(i, i + 4).map((g) =>
        connus.has(g)
          ? patient('POST', `/contacts/${encodeURIComponent(g)}/segments/${segment}`)
          : patient('POST', '/contacts', { email: g, segments: [{ id: segment }] })
      )
    );
    ranges += lot.filter((r) => r.statut < 300).length;
    await pause(450);
  }
  /* une adresse fausse ne retient pas la lettre de tous, une panne si */
  if (ranges < cibles.length * 0.95) throw new Error(`contacts ${ranges}/${cibles.length}`);

  let envoi = traces.envoi_id;
  if (!envoi) {
    envoi = idDe(
      await patient('POST', '/broadcasts', { segment_id: segment, from: 'Sonaa <bonjour@sonaa.ca>', reply_to: 'bonjour@sonaa.ca', subject: lettre.sujet, name: 'Sonaa Studio, sortie de la beta', html: lettre.html }),
      'lettre'
    );
    await noter({ envoi_id: envoi });
  }
  idDe(await patient('POST', `/broadcasts/${envoi}/send`, {}), 'envoi');
  return ranges;
}
