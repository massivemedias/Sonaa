/* LES CAPTURES DE L'ANNONCE DE SONAA STUDIO. Voir ADR-135.
 *
 * Elles viennent du vrai logiciel, pas d'une maquette : le depot du Studio
 * dessine sa fenetre a deux fois sa taille, 2880 sur 1800, une image par
 * ecran, par theme et par langue. Ce script en fait ce que l'accueil charge :
 * une image entiere pour l'ordinateur, et pour le telephone un morceau a sa
 * taille, parce qu'une fenetre de bureau reduite a 350 pixels ne se lit pas.
 *
 * Usage : npx tsx scripts/captures-studio.ts <dossier des PNG>
 * Noms attendus : live-sombre-fr.png, decks-retro-en.png, etc. */

import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const SORTIE = fileURLToPath(new URL('../public/studio/', import.meta.url));
const dossier = process.argv[2];
if (!dossier) throw new Error('Usage : npx tsx scripts/captures-studio.ts <dossier des PNG>');

const TELEPHONE = { width: 1080, height: 1200 };
/* Le coin haut gauche du morceau montre au telephone, en pixels du PNG. */
const COIN: Record<string, { readonly left: number; readonly top: number }> = {
  live: { left: 560, top: 76 },
  track: { left: 560, top: 76 },
  clips: { left: 280, top: 76 },
  decks: { left: 575, top: 82 },
  plugins: { left: 0, top: 76 },
};

mkdirSync(SORTIE, { recursive: true });
await Promise.all(
  Object.entries(COIN).flatMap(([ecran, coin]) =>
    ['sombre', 'retro'].flatMap((theme) =>
      ['fr', 'en'].flatMap((langue) => {
        const nom = `${ecran}-${theme}-${langue}`;
        const source = `${dossier}/${nom}.png`;
        return [
          sharp(source).resize({ width: 2160 }).webp({ quality: 80, effort: 6 }).toFile(`${SORTIE}${nom}.webp`),
          sharp(source).extract({ ...coin, ...TELEPHONE }).webp({ quality: 78, effort: 6 }).toFile(`${SORTIE}${nom}-tel.webp`),
        ];
      }),
    ),
  ),
);
