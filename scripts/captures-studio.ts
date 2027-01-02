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
 * Noms attendus : live-ruban-fr.png, track-ruban-en.png, etc., la cle du theme
 * dans le logiciel au milieu ; et, dans un sous-dossier plugins,
 * limbo-ruban-fr.png (sa face dans la piste) et limbo-grand-retrocreme-fr.png
 * (agrandi, pour son affiche). Un des lots peut manquer. */

import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

//ms comment : Folder where the pictures go
const SORTIE = fileURLToPath(new URL('../public/studio/', import.meta.url));
//ms comment : Folder of the raw captures
const dossier = process.argv[2];
if (!dossier) throw new Error('Usage : npx tsx scripts/captures-studio.ts <dossier des PNG>');

//ms comment : Size of the piece shown on a phone
const TELEPHONE = { width: 1080, height: 1200 };
/* Le coin haut gauche du morceau montre au telephone, en pixels du PNG. */
//ms comment : Top left corner of that piece, for each capture
const COIN: Record<string, { readonly left: number; readonly top: number }> = {
  live: { left: 560, top: 76 },
  track: { left: 560, top: 76 },
  clips: { left: 280, top: 76 },
};

//ms comment : Largest width kept
const LARGEUR_MAX = 2200;
/** Le theme du site, et celui du logiciel qui lui va. */
//ms comment : Theme of the site, and the theme of the app that goes with it
const THEMES = { retro: 'ruban' } as const;
//ms comment : Languages of the captures
const LANGUES = ['fr', 'en'] as const;

for (const d of ['plugins', 'affiches']) mkdirSync(`${SORTIE}${d}`, { recursive: true });
await Promise.all(
  Object.entries(COIN).flatMap(([ecran, coin]) =>
    Object.entries(THEMES).flatMap(([theme, cle]) =>
      LANGUES.flatMap((langue) => {
        const source = `${dossier}/${ecran}-${cle}-${langue}.png`;
        if (!existsSync(source)) return [];
        const nom = `${ecran}-${theme}-${langue}`;
        return [
          sharp(source).resize({ width: 2160 }).webp({ quality: 80, effort: 6 }).toFile(`${SORTIE}${nom}.webp`),
          sharp(source).extract({ ...coin, ...TELEPHONE }).webp({ quality: 78, effort: 6 }).toFile(`${SORTIE}${nom}-tel.webp`),
        ];
      }),
    ),
  ),
);

/* ═══ LES QUATRE RETRO ═══ La meme session, une fenetre entiere par theme.
   Jamais plusieurs themes dans une meme fenetre : on croirait que le logiciel
   ressemble a ca (Mika, le 26 decembre 2026). */
await Promise.all(
  ['ruban', 'retronuit', 'retrocreme', 'retro2'].flatMap((cle) =>
    LANGUES.map(async (langue) => {
      const source = `${dossier}/live-${cle}-${langue}.png`;
      if (existsSync(source)) await sharp(source).resize({ width: 1400 }).webp({ quality: 80, effort: 6 }).toFile(`${SORTIE}affiches/theme-${cle}-${langue}.webp`);
    }),
  ),
);

/* ═══ UN PLUGIN, UNE IMAGE ═══ Deux pixels d'image par pixel CSS : la rangee
   de la page les montre a la taille du logiciel. Leurs mesures vont dans
   captures.json, que la page lit pour garder leur place. */
//ms comment : Raw captures of the plugins
const NOMS = existsSync(`${dossier}/plugins`) ? readdirSync(`${dossier}/plugins`).filter((f) => f.endsWith('.png')) : [];
/* VINTAGE EST MONTRE DE PRES : a gauche, dans la barre et sur la plaque de sa
   face, le nom de la machine est une marque ecrite a l'envers, qui n'a pas sa
   place dans une page publique. On garde trois grandes cases du panneau et sa
   main gauche, telles quelles. */
//ms comment : The part of a face that is kept, in pixels of the PNG, by plugin
const CADRE: Record<string, { readonly left: number; readonly top: number; readonly width: number; readonly height: number }> = {
  vintage: { left: 281, top: 50, width: 1376, height: 562 },
};
/* LE THEME DE CHAQUE AFFICHE : celui qui ressort sur son fond (Affiches.tsx).
   Ses captures ne servent qu'a elle. */
//ms comment : Theme of the app used on each poster
const AFFICHES: Record<string, string> = {
  'limbo-grand': 'retrocreme', 'wave-grand': 'retronuit', 'tandem-grand': 'retrocreme', bass: 'retronuit',
  'touch-grand': 'retrocreme', vintage: 'ruban', 'arp-grand': 'retronuit', 'patch-grand': 'retrocreme',
  'drum-box-grand': 'retrocreme', 'cargo-grand': 'retronuit',
  kick: 'ruban', snare: 'ruban', hat: 'ruban', clap: 'ruban', tom: 'ruban', cymbal: 'ruban', bell: 'ruban', perc: 'ruban',
  'decks-grand': 'ruban', 'sampler-grand': 'retrocreme', 'editor-grand': 'retronuit',
  'filter-grand': 'retrocreme', 'disto-grand': 'retronuit', 'reverb-grand': 'retrocreme', 'comp-grand': 'ruban', 'hell-grand': 'retrocreme',
  'backline-grand': 'ruban', 'hydra-grand': 'retronuit', 'zenith-grand': 'retrocreme',
};
//ms comment : Size of each picture written
const mesures: Record<string, [number, number]> = {};
//ms comment : How the raw files are named: name, theme, language
const FICHIER = /^(.+)-(live|ruban|retronuit|retrocreme|retro2)-(fr|en)\.png$/;
//ms comment : Cuts, shrinks and writes one capture
const preparer = async (fichier: string): Promise<void> => {
  const [, nom = '', cle = '', langue = ''] = FICHIER.exec(fichier) ?? [];
  const theme = Object.entries(THEMES).find(([, c]) => c === cle)?.[0];
  const sorties = [
    ...(theme && !nom.endsWith('-grand') ? [`plugins/${nom}-${theme}-${langue}`] : []),
    ...(AFFICHES[nom] === cle ? [`affiches/${nom}-${langue}`] : []),
  ];
  if (sorties.length === 0) return;
  const image = sharp(`${dossier}/plugins/${fichier}`);
  const { width = 0, height = 0 } = await image.metadata();
  const cadre = CADRE[nom] ?? { left: 0, top: 0, width, height };
  mesures[nom] = [Math.round(cadre.width / 2), Math.round(cadre.height / 2)];
  const prete = image.extract(cadre).resize({ width: LARGEUR_MAX, withoutEnlargement: true });
  await Promise.all(sorties.map((sortie) => prete.clone().webp({ quality: 74, effort: 4 }).toFile(`${SORTIE}${sortie}.webp`)));
};
for (let i = 0; i < NOMS.length; i += 8) await Promise.all(NOMS.slice(i, i + 8).map(preparer));
if (NOMS.length > 0) {
  const lignes = Object.entries(mesures).sort(([a], [b]) => a.localeCompare(b)).map(([nom, m]) => `  "${nom}": [${m.join(', ')}]`);
  writeFileSync(fileURLToPath(new URL('../src/studio/captures.json', import.meta.url)), `{\n${lignes.join(',\n')}\n}\n`, 'utf8');
}
