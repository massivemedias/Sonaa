/* LES CAPTURES DE SONAA STUDIO : l'annonce de l'accueil (ADR-135) et la page
 * du logiciel (ADR-136).
 *
 * Elles viennent du vrai logiciel, pas d'une maquette : le depot du Studio
 * dessine sa fenetre a deux fois sa taille, 2880 sur 1800, une image par
 * ecran, par theme et par langue. Ce script en fait ce que l'accueil charge :
 * une image entiere pour l'ordinateur, et pour le telephone un morceau a sa
 * taille, parce qu'une fenetre de bureau reduite a 350 pixels ne se lit pas.
 *
 * Usage : npx tsx scripts/captures-studio.ts <dossier des PNG>
 * Noms attendus : live-sombre-fr.png, decks-retro-en.png, etc. ; et, dans un
 * sous-dossier plugins, limbo-sombre-fr.png (sa face dans la piste) et
 * limbo-grand-sombre-fr.png (agrandi). Un des deux lots peut manquer. */

import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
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

mkdirSync(`${SORTIE}plugins`, { recursive: true });
if (existsSync(`${dossier}/live-sombre-fr.png`)) await Promise.all(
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

/* ═══ UN PLUGIN, UNE IMAGE ═══ Deux pixels d'image par pixel CSS : la rangee
   de la page les montre a la taille du logiciel. Leurs mesures vont dans
   captures.json, que la page lit pour garder leur place. */
const NOMS = existsSync(`${dossier}/plugins`) ? readdirSync(`${dossier}/plugins`).filter((f) => f.endsWith('.png')) : [];
/* VINTAGE EST COUPE A GAUCHE : cette partie de sa face porte le nom de ses
   machines, des marques ecrites a l'envers, qui n'ont pas leur place dans une
   page publique. Le reste est montre tel quel. */
const COUPE: Record<string, number> = { vintage: 1006 };
const LARGEUR_MAX = 2200;
const mesures: Record<string, [number, number]> = {};
const preparer = async (fichier: string): Promise<void> => {
  const nom = fichier.replace(/-(?:sombre|retro)-(?:fr|en)\.png$/, '');
  const image = sharp(`${dossier}/plugins/${fichier}`);
  const { width = 0, height = 0 } = await image.metadata();
  const gauche = COUPE[nom] ?? 0;
  mesures[nom] = [Math.round((width - gauche) / 2), Math.round(height / 2)];
  await image
    .extract({ left: gauche, top: 0, width: width - gauche, height })
    .resize({ width: LARGEUR_MAX, withoutEnlargement: true })
    .webp({ quality: 74, effort: 4 })
    .toFile(`${SORTIE}plugins/${fichier.replace(/\.png$/, '.webp')}`);
};
for (let i = 0; i < NOMS.length; i += 8) await Promise.all(NOMS.slice(i, i + 8).map(preparer));
if (NOMS.length > 0) {
  const lignes = Object.entries(mesures).sort(([a], [b]) => a.localeCompare(b)).map(([nom, m]) => `  "${nom}": [${m.join(', ')}]`);
  writeFileSync(fileURLToPath(new URL('../src/studio/captures.json', import.meta.url)), `{\n${lignes.join(',\n')}\n}\n`, 'utf8');
}
