import { expect, it } from 'vitest';
import { ancreEnClair } from '../lib/chemins.ts';
import { lireDemande } from './demande-de-connexion.ts';

//ms comment : A key for the tests
const defi = 'a'.repeat(43);
//ms comment : Makes an address for the tests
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

/* Les premieres versions de l'app chiffrent toute l'ancre. */
it('comprend une ancre chiffree', () => {
  const clair = lien(`port=60152&defi=${defi}&etat=abcdefgh12`);
  expect(ancreEnClair(`#${encodeURIComponent(clair.slice(1))}`)).toBe(clair);
  for (const a of ['', '#/studio', '#%2F%E0%A4%A']) expect(ancreEnClair(a)).toBeNull();
});
