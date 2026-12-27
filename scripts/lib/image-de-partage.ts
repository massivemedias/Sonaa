/* L'IMAGE DE PARTAGE DES PAGES QUI N'EN ONT PAS.

   Mika, le 31 octobre 2026, devant l'apercu Facebook de /soirees/montreal-ca/ :
   « l'image est sacrement pourrie ». La page n'avait pas d'og:image ; Facebook
   prenait la premiere image du corps, le logotype blanc, et le posait sur un
   fond gris clair.

   Chaque page sans image recoit donc une carte de 1200 sur 630 dans le theme
   du site : fond brun presque noir, lueur ambre, Inter, un grand titre (la
   ville), une phrase, et la grille de pas d'un motif de rythme dans les cinq
   teintes de l'outil. Rien qui date : Facebook garde l'image en cache des
   semaines, une carte qui dirait « 87 soirees » ou « vendredi » mentirait
   vite.

   LES POLICES SONT DANS LE DEPOT (scripts/donnees/polices, licence OFL) : la
   machine de deploiement n'a pas Inter, et sharp ne lit pas le woff2 du site.
   Si le texte ne se rend pas, la fonction renvoie null et la page garde
   l'image de repli. */

import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import type { Motif } from '../../src/lib/rythmes.ts';

//ms comment : Size of the sharing picture
export const TAILLE_CARTE = [1200, 630] as const;

//ms comment : Folder of the fonts
const POLICES = fileURLToPath(new URL('../donnees/polices/', import.meta.url));
//ms comment : Bold font
const GRAS = { fichier: join(POLICES, 'Inter_28pt-Bold.ttf'), nom: 'Inter 28pt Bold' };
//ms comment : Medium font
const MOYEN = { fichier: join(POLICES, 'Inter_18pt-Medium.ttf'), nom: 'Inter 18pt Medium' };

//ms comment : Background colour
const FOND = '#000000';
//ms comment : Text colour
const CREME = '#e7e7e7';
//ms comment : Accent colour
const AMBRE = '#ffc503';
//ms comment : Colours of the tracks of the pattern
const TEINTES = ['#ffc503', '#7dc383', '#ff7a1a', '#ffe43e', '#9a9a9a'] as const;
//ms comment : Margin, in pixels
const MARGE = 72;
/* Le logotype de la marque, blanc casse sur transparent (build-brand.sh). */
//ms comment : The logo
const LOGO = fileURLToPath(new URL('../../public/brand/sonaa-logo.png', import.meta.url));
/* 140 px de haut : la grille garde sa place (haut a 310) sous la phrase. */
//ms comment : Height of the logo, in pixels
const HAUTEUR_LOGO = 140;

//ms comment : Protects a text placed inside a picture
const echapper = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Un bloc de texte rendu en PNG transparent, et sa taille. */
//ms comment : Draws a text as a transparent picture
async function texte(
  contenu: string,
  police: { fichier: string; nom: string },
  taille: number,
  couleur: string,
  opacite = 100,
  espacement = 0
): Promise<{ data: Buffer; largeur: number; hauteur: number }> {
  const balise = `<span foreground="${couleur}" fgalpha="${opacite}%"${espacement ? ` letter_spacing="${espacement * 1024}"` : ''}>${echapper(contenu)}</span>`;
  const { data, info } = await sharp({
    text: { text: balise, font: `${police.nom} ${taille}`, fontfile: police.fichier, rgba: true, dpi: 72 },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, largeur: info.width, hauteur: info.height };
}

/** Le titre au plus grand qui tienne sur la largeur utile. */
//ms comment : Draws the title as large as the width allows
async function titreAjuste(contenu: string): Promise<{ data: Buffer; largeur: number; hauteur: number }> {
  const utile = TAILLE_CARTE[0] - 2 * MARGE;
  let taille = 112;
  let rendu = await texte(contenu, GRAS, taille, CREME);
  while (rendu.largeur > utile && taille > 48) {
    taille = Math.max(48, Math.floor((taille * utile) / rendu.largeur));
    rendu = await texte(contenu, GRAS, taille, CREME);
  }
  return rendu;
}

/** Le fond et la grille de pas, en SVG : aucune lettre, donc aucune police. */
//ms comment : Draws the background and the grid of steps
function fondEtGrille(motif: Motif | undefined, haut: number, bas: number): string {
  const [l, ht] = TAILLE_CARTE;
  const pistes = (motif?.pistes ?? []).slice(0, 5);
  const n = motif?.pas ?? 16;
  const ecart = n > 16 ? 4 : 8;
  const largeurCase = (l - 2 * MARGE - (n - 1) * ecart) / n;
  const ecartLigne = 10;
  const hauteurCase = pistes.length ? Math.min(30, (bas - haut - (pistes.length - 1) * ecartLigne) / pistes.length) : 0;
  const parTemps = n === 12 ? 3 : 4;
  /* Moins de cinq pistes : la grille se centre dans sa bande au lieu de
     laisser un trou en bas. */
  const decalage = (bas - haut - (pistes.length * hauteurCase + Math.max(0, pistes.length - 1) * ecartLigne)) / 2;
  const cases: string[] = [];
  pistes.forEach((p, ligne) => {
    const y = haut + decalage + ligne * (hauteurCase + ecartLigne);
    const teinte = TEINTES[ligne % TEINTES.length] ?? AMBRE;
    for (let i = 0; i < n; i++) {
      const x = MARGE + i * (largeurCase + ecart);
      const v = p.pas[i] ?? 0;
      if (v === 0) {
        const temps = i % parTemps === 0;
        cases.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${largeurCase.toFixed(1)}" height="${hauteurCase.toFixed(1)}" rx="4" fill="${CREME}" fill-opacity="${temps ? 0.09 : 0.05}"/>`);
      } else {
        cases.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${largeurCase.toFixed(1)}" height="${hauteurCase.toFixed(1)}" rx="4" fill="${teinte}" fill-opacity="${v === 2 ? 1 : 0.45}"/>`);
      }
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${ht}">
  <defs>
    <radialGradient id="lueur" cx="${MARGE + 160}" cy="40" r="760" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${AMBRE}" stop-opacity="0.20"/>
      <stop offset="0.45" stop-color="${AMBRE}" stop-opacity="0.06"/>
      <stop offset="1" stop-color="${AMBRE}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bas" cx="${l - 120}" cy="${ht}" r="520" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${AMBRE}" stop-opacity="0.07"/>
      <stop offset="1" stop-color="${AMBRE}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${l}" height="${ht}" fill="${FOND}"/>
  <rect width="${l}" height="${ht}" fill="url(#lueur)"/>
  <rect width="${l}" height="${ht}" fill="url(#bas)"/>
  ${cases.join('\n  ')}
</svg>`;
}

//ms comment : What a sharing picture shows
export interface Carte {
  /** Le grand titre : une ville, ou SONAA. */
  //ms comment : Title
  readonly titre: string;
  /** Une phrase sous le titre. */
  //ms comment : Sentence
  readonly phrase: string;
  /** Le motif dont la grille est dessinee, et son nom pour la ligne du bas. */
  //ms comment : Pattern drawn as a grid
  readonly motif?: Motif | undefined;
  //ms comment : Name of that pattern
  readonly nomDuMotif?: string | undefined;
  /** Le logotype a la place du titre en lettres (carte de la marque). */
  //ms comment : Logo
  readonly logo?: boolean | undefined;
}

/** Le logotype rendu a HAUTEUR_LOGO, et sa taille. */
//ms comment : The logo at the right size
async function logotype(): Promise<{ data: Buffer; largeur: number; hauteur: number }> {
  const { data, info } = await sharp(LOGO).resize({ height: HAUTEUR_LOGO }).png().toBuffer({ resolveWithObject: true });
  return { data, largeur: info.width, hauteur: info.height };
}

/** Ecrit la carte sous <dist>/og/<dossier>/ et renvoie son adresse publique,
    ou null si elle ne se fabrique pas. Le nom porte une empreinte du
    contenu : une carte changee change d'adresse, et Facebook ne ressert pas
    l'ancienne de son cache. */
//ms comment : Makes the picture and gives its address, or null
export async function fabriquerCarte(carte: Carte, dist: string, origine: string, dossier: string, cle: string): Promise<string | null> {
  try {
    const [l, ht] = TAILLE_CARTE;
    const titre = carte.logo ? await logotype() : await titreAjuste(carte.titre);
    const phrase = await texte(carte.phrase, MOYEN, 36, CREME, 66);
    const signature = await texte('sonaa.ca', GRAS, 30, AMBRE);
    const mention = carte.nomDuMotif && carte.motif ? await texte(`${carte.nomDuMotif.toUpperCase()}  ·  ${carte.motif.bpm} BPM`, MOYEN, 20, CREME, 45, 2) : null;
    /* La ligne du bas ne doit pas toucher la signature : trop longue, elle part. */
    const nomDuMotif = mention && mention.largeur <= l - 2 * MARGE - signature.largeur - 48 ? mention : null;

    /* Le logotype est plus haut qu'un titre en lettres : il monte un peu
       pour que la phrase et la grille restent a leur place. */
    const hautTitre = carte.logo ? 52 : 70;
    const hautPhrase = hautTitre + titre.hauteur + (carte.logo ? 14 : 20);
    const hautGrille = Math.max(310, hautPhrase + phrase.hauteur + 56);
    const basGrille = 512;
    const ligneDuBas = 560;

    const fond = Buffer.from(fondEtGrille(carte.motif, hautGrille, basGrille));
    const nom = `${cle}-${createHash('sha1').update(JSON.stringify([carte.titre, carte.phrase, carte.nomDuMotif, carte.motif?.pistes, carte.logo ? 2 : 1])).digest('hex').slice(0, 8)}.jpg`;
    mkdirSync(join(dist, 'og', dossier), { recursive: true });
    await sharp(fond)
      .composite([
        { input: titre.data, top: hautTitre, left: carte.logo ? MARGE : MARGE - 4 },
        { input: phrase.data, top: hautPhrase, left: MARGE },
        { input: signature.data, top: ligneDuBas, left: MARGE },
        ...(nomDuMotif ? [{ input: nomDuMotif.data, top: ligneDuBas + Math.round((signature.hauteur - nomDuMotif.hauteur) / 2), left: l - MARGE - nomDuMotif.largeur }] : []),
      ])
      .flatten({ background: FOND })
      .resize(l, ht)
      /* QUALITE 78 ET NON 88 : un tiers de moins par carte (41 Ko -> 27 Ko
         environ), sans difference visible sur un aplat sombre et du texte, et
         Facebook recompresse de toute facon. Les 522 cartes pesaient 22 Mo
         du site construit (10 novembre 2026). */
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(join(dist, 'og', dossier, nom));
    return `${origine}/og/${dossier}/${nom}`;
  } catch {
    return null;
  }
}
