/* CE QUE SONAA STUDIO DEMANDE EN OUVRANT LA PAGE (StudioConnexion.tsx) : son
   port sur cet ordinateur, l'empreinte de son secret et un jeton a lui rendre. */

//ms comment : What the app asks
interface Demande {
  //ms comment : Door of the computer where the app waits
  readonly port: number;
  //ms comment : Proof that only the app can complete
  readonly defi: string;
  //ms comment : Mark that the app must find again
  readonly etat: string;
}

//ms comment : Reads what the app asks, or null
export function lireDemande(hash: string): Demande | null {
  const q = new URLSearchParams(hash.split('?')[1] ?? '');
  const port = Number(q.get('port'));
  const defi = q.get('defi') ?? '';
  const etat = q.get('etat') ?? '';
  if (!Number.isInteger(port) || port < 1024 || port > 65535) return null;
  if (!/^[\w-]{43}$/.test(defi) || !/^[\w-]{8,64}$/.test(etat)) return null;
  return { port, defi, etat };
}
