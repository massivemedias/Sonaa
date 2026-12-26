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
 * Noms attendus : live-ruban-fr.png, track-live-en.png, etc., la cle du theme
 * dans le logiciel au milieu ; et, dans un sous-dossier plugins,
 * limbo-ruban-fr.png (sa face dans la piste) et limbo-grand-retrocreme-fr.png
 * (agrandi, pour son affiche). Un des lots peut manquer. */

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
};

const LARGEUR_MAX = 2200;
/** Les themes du site, et ceux du logiciel qui leur vont. */
const THEMES = { sombre: 'live', retro: 'ruban' } as const;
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

/* ═══ LES QUATRE RETRO ═══ La meme fenetre, coupee en quatre bandes en biais,
   une par theme : elles se suivent, donc on voit que c'est la meme session. */
const QUATRE = ['ruban', 'retronuit', 'retrocreme', 'retro2'] as const;
for (const langue of LANGUES) {
  const sources = QUATRE.map((cle) => `${dossier}/live-${cle}-${langue}.png`);
  if (!sources.every(existsSync)) continue;
  const { width: l = 0, height: h = 0 } = await sharp(sources[0]).metadata();
  const biais = h * 0.16;
  const bandes = await Promise.all(
    sources.map((source, i) => {
      const x = (n: number): number => (l * n) / 4;
      const bord = (n: number, haut: boolean): number => (n === 0 ? 0 : n === 4 ? l : x(n) + (haut ? biais : -biais));
      const forme = `<svg width="${l}" height="${h}"><path d="M${bord(i, true)} 0H${bord(i + 1, true)}L${bord(i + 1, false)} ${h}H${bord(i, false)}Z"/></svg>`;
      return sharp(source).ensureAlpha().composite([{ input: Buffer.from(forme), blend: 'dest-in' }]).png().toBuffer();
    }),
  );
  const [fond, ...suite] = bandes;
  const montee = await sharp(fond).composite(suite.map((input) => ({ input }))).png().toBuffer();
  await sharp(montee).resize({ width: LARGEUR_MAX }).webp({ quality: 80, effort: 6 }).toFile(`${SORTIE}affiches/themes-${langue}.webp`);
}

/* ═══ UN PLUGIN, UNE IMAGE ═══ Deux pixels d'image par pixel CSS : la rangee
   de la page les montre a la taille du logiciel. Leurs mesures vont dans
   captures.json, que la page lit pour garder leur place. */
const NOMS = existsSync(`${dossier}/plugins`) ? readdirSync(`${dossier}/plugins`).filter((f) => f.endsWith('.png')) : [];
/* VINTAGE EST COUPE A GAUCHE : cette partie de sa face porte le nom de ses
   machines, des marques ecrites a l'envers, qui n'ont pas leur place dans une
   page publique. Le reste est montre tel quel. */
const COUPE: Record<string, number> = { vintage: 1006 };
/* LE THEME DE CHAQUE AFFICHE : celui qui ressort sur son fond (Affiches.tsx).
   Ses captures ne servent qu'a elle. */
const AFFICHES: Record<string, string> = {
  'limbo-grand': 'retrocreme', 'wave-grand': 'retronuit', 'tandem-grand': 'retrocreme', bass: 'retronuit',
  'touch-grand': 'retrocreme', vintage: 'ruban', 'arp-grand': 'retronuit', 'patch-grand': 'retrocreme',
  'drum-box-grand': 'retrocreme', 'cargo-grand': 'retronuit',
  kick: 'ruban', snare: 'ruban', hat: 'ruban', clap: 'ruban', tom: 'ruban', cymbal: 'ruban', bell: 'ruban', perc: 'ruban',
  'decks-grand': 'ruban', 'sampler-grand': 'retrocreme', 'editor-grand': 'retronuit',
  'filter-grand': 'retrocreme', 'disto-grand': 'retronuit', 'reverb-grand': 'retrocreme', 'comp-grand': 'ruban', 'hell-grand': 'retrocreme',
};
const mesures: Record<string, [number, number]> = {};
const FICHIER = /^(.+)-(live|ruban|retronuit|retrocreme|retro2)-(fr|en)\.png$/;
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
  const gauche = COUPE[nom] ?? 0;
  mesures[nom] = [Math.round((width - gauche) / 2), Math.round(height / 2)];
  const prete = image.extract({ left: gauche, top: 0, width: width - gauche, height }).resize({ width: LARGEUR_MAX, withoutEnlargement: true });
  await Promise.all(sorties.map((sortie) => prete.clone().webp({ quality: 74, effort: 4 }).toFile(`${SORTIE}${sortie}.webp`)));
};
for (let i = 0; i < NOMS.length; i += 8) await Promise.all(NOMS.slice(i, i + 8).map(preparer));
if (NOMS.length > 0) {
  const lignes = Object.entries(mesures).sort(([a], [b]) => a.localeCompare(b)).map(([nom, m]) => `  "${nom}": [${m.join(', ')}]`);
  writeFileSync(fileURLToPath(new URL('../src/studio/captures.json', import.meta.url)), `{\n${lignes.join(',\n')}\n}\n`, 'utf8');
}
