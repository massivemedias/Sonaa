import { expect, it } from 'vitest';
import { lireDemande } from './demande-de-connexion.ts';

const defi = 'a'.repeat(43);
const lien = (q: string): string => `#/studio/connexion?${q}`;

it('lit la demande de Sonaa Studio', () => {
  expect(lireDemande(lien(`port=51234&defi=${defi}&etat=abcdefgh12`))).toEqual({ port: 51234, defi, etat: 'abcdefgh12' });
});

/* L'adresse de retour est toujours 127.0.0.1 : un port qui n'en est pas un ne
   doit jamais pouvoir en faire autre chose. */
it('refuse un lien incomplet ou trafique', () => {
  for (const q of ['', `port=80&defi=${defi}&etat=abcdefgh`, `port=5000@evil.com&defi=${defi}&etat=abcdefgh`, 'port=5000&defi=court&etat=abcdefgh', `port=5000&defi=${defi}&etat=a%2Fb%3Fcccc`]) {
    expect(lireDemande(lien(q))).toBeNull();
  }
});
