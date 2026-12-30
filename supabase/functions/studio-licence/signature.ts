/* LA SIGNATURE DES LICENCES DE SONAA STUDIO. Voir
 * docs/adr/ADR-151-vendre-sonaa-studio.md.
 *
 * RSA 2048, PKCS#1 v1.5, SHA-256 : ce que le logiciel sait verifier tout seul,
 * sans bibliotheque de plus (src/sonaa/Licence.cpp, dans son depot). La
 * licence est un texte : son contenu en JSON, un point, sa signature. */

//ms comment : How the licences are signed
const FORME = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' } as const;

//ms comment : Both halves of the key, as they are kept
export interface Cle {
  //ms comment : Half that signs, never shown
  readonly privee: JsonWebKey;
  //ms comment : Half that checks, copied inside the app
  readonly publique: string;
}
//ms comment : What a licence says
export interface Licence {
  //ms comment : Account
  readonly c: string;
  //ms comment : Fingerprint of the computer
  readonly p: string;
  //ms comment : Bought, given or trial
  readonly g: 'achat' | 'cadeau' | 'essai';
  //ms comment : Date it was signed, in milliseconds
  readonly e: number;
  //ms comment : Date it stops working without asking the site again, in milliseconds
  readonly f: number;
}

//ms comment : Writes bytes as a text that fits in an address
const base64url = (o: Uint8Array): string => btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

//ms comment : Makes a new key
export async function nouvelleCle(): Promise<Cle> {
  const paire = (await crypto.subtle.generateKey({ ...FORME, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const privee = await crypto.subtle.exportKey('jwk', paire.privateKey);
  return { privee, publique: privee.n ?? '' };
}
//ms comment : Signs a licence
export async function signer(cle: Cle, licence: Licence): Promise<string> {
  const k = await crypto.subtle.importKey('jwk', cle.privee, FORME, false, ['sign']);
  const texte = base64url(new TextEncoder().encode(JSON.stringify(licence)));
  return `${texte}.${base64url(new Uint8Array(await crypto.subtle.sign(FORME.name, k, new TextEncoder().encode(texte))))}`;
}

//ms comment : One day, in milliseconds
const JOUR = 86_400_000;
//ms comment : How long a licence works without Internet, in days
export const SANS_INTERNET = 35;
//ms comment : End of a signed licence: the trial stops on its day, the rest holds without Internet for a while
export const finDe = (genre: Licence['g'], maintenant: number, terme?: number): number =>
  genre === 'essai' ? (terme ?? maintenant) : maintenant + SANS_INTERNET * JOUR;
