/* UN PORT LIBRE, JAMAIS UN NUMERO FIXE (31 decembre 2026).
 *
 * Les controles du site construit ouvraient chacun leur serveur sur un port
 * ecrit en dur. Deux publications lancees en meme temps sur le meme Mac se le
 * disputaient, et la deuxieme etait refusee pour une page qui n'avait rien.
 * Le systeme donne donc un port que personne n'occupe. */

import { createServer } from 'node:net';

//ms comment : Gives a port that nobody uses on this computer, so two checks can run at the same time
export function portLibre(): Promise<number> {
  return new Promise((ok, rate) => {
    //ms comment : Server opened only to be given a free port, then closed
    const essai = createServer();
    essai.once('error', rate);
    essai.listen(0, '127.0.0.1', () => {
      const adresse = essai.address();
      //ms comment : The port given by the system
      const port = typeof adresse === 'object' && adresse ? adresse.port : 0;
      essai.close(() => (port > 0 ? ok(port) : rate(new Error('aucun port libre'))));
    });
  });
}
