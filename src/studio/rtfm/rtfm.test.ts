/* LES GUIDES DU RTFM : les deux langues disent la meme chose, et aucun son, image
 * ou film ne manque. Un guide de plus est verifie sans rien ecrire ici. */

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cheminDuHash, hashDuChemin } from '../../lib/chemins.ts';
import { cleDuPreset } from './adresses.ts';
import { chargerGuide } from './charger.ts';
import type { Bloc, Guide } from './modele.ts';
import { GUIDES_RTFM } from './guides.ts';
import { PLUGINS_RTFM } from './registre.ts';

//ms comment : Folder of the files of a guide
const dossier = (slug: string): string => `public/studio/rtfm/${slug}`;
//ms comment : Sounds asked by a block
const sonsDe = (b: Bloc): string[] => {
  if (b.type === 'sons') return b.sons.map((s) => s.id);
  if (b.type === 'tuto') return b.pas.map((p) => p.son);
  if (b.type === 'presets') return b.familles.flatMap((f) => f.sons.map(cleDuPreset));
  if (b.type === 'faces') return b.items.map((f) => f.son);
  return [];
};
//ms comment : Every sound of a guide
const sons = (g: Guide): string[] => [g.vedette.id, ...g.chapitres.flatMap((c) => c.blocs.flatMap(sonsDe))];
//ms comment : Pictures and films of a guide, without the language
const vues = (g: Guide): string[] =>
  g.chapitres.flatMap((c) =>
    c.blocs.flatMap((b) => (b.type === 'image' || b.type === 'visite' ? [`images/${b.src}`] : b.type === 'film' ? [`films/${b.src}`] : b.type === 'faces' ? b.items.map((f) => `images/${f.src}`) : []))
  );

it('montre la face de chaque plugin qui attend son guide, dans les deux langues, et aucune de trop', () => {
  const attendues = PLUGINS_RTFM.filter((p) => !(GUIDES_RTFM as readonly string[]).includes(p.slug)).flatMap((p) => [`${p.slug}-en.webp`, `${p.slug}-fr.webp`]);
  expect(readdirSync(dossier('faces')).sort()).toEqual(attendues.sort());
});

describe.each(GUIDES_RTFM)('le guide %s', (slug) => {
  it('dit la meme chose dans les deux langues', async () => {
    const [fr, en] = await Promise.all([chargerGuide(slug, 'fr'), chargerGuide(slug, 'en')]);
    expect(en.guide.chapitres.map((c) => [c.id, c.blocs.map((b) => b.type)])).toEqual(fr.guide.chapitres.map((c) => [c.id, c.blocs.map((b) => b.type)]));
    expect(sons(en.guide)).toEqual(sons(fr.guide));
    expect(vues(en.guide)).toEqual(vues(fr.guide));
  });

  it('a tous ses fichiers, et aucun de trop', async () => {
    const { guide } = await chargerGuide(slug, 'fr');
    const demandes = new Set(sons(guide).map((s) => `${s}.mp3`));
    expect([...demandes].filter((f) => !existsSync(`${dossier(slug)}/sons/${f}`))).toEqual([]);
    expect(readdirSync(`${dossier(slug)}/sons`).filter((f) => !demandes.has(f))).toEqual([]);
    const images = new Set(vues(guide));
    for (const v of images) for (const l of ['fr', 'en']) expect(existsSync(`${dossier(slug)}/${v}-${l}.webp`), `${v}-${l}`).toBe(true);
    for (const v of images) if (v.startsWith('films/')) for (const l of ['fr', 'en']) expect(existsSync(`${dossier(slug)}/${v}-${l}.mp4`), `${v}-${l}`).toBe(true);
    expect(existsSync(`${dossier(slug)}/logo.svg`), 'logo.svg').toBe(true);
    expect(readdirSync(`${dossier(slug)}/images`).filter((f) => !images.has(`images/${f.replace(/-(fr|en)\.webp$/, '')}`))).toEqual([]);
  });

  it('a une affiche pour chaque chapitre, et aucune de trop', async () => {
    const { guide } = await chargerGuide(slug, 'fr');
    expect(Object.keys(guide.affiche.chapitres).sort()).toEqual(guide.chapitres.map((c) => c.id).sort());
  });

  it('explique chaque reglage demande, et mene a de vrais chapitres', async () => {
    const { guide, reglages } = await chargerGuide(slug, 'fr');
    const chapitres = new Set(guide.chapitres.map((c) => c.id));
    for (const b of guide.chapitres.flatMap((c) => c.blocs)) {
      if (b.type === 'reglages') expect(b.groupes.flatMap((g) => g.ids).filter((id) => !reglages[id])).toEqual([]);
      if (b.type === 'visite') expect(b.zones.filter((z) => !chapitres.has(z.chapitre))).toEqual([]);
    }
  });

  it('a son adresse, dans les deux sens', () => {
    expect(hashDuChemin(`/studio/rtfm/${slug}/`)).toBe(`#/studio/rtfm/${slug}`);
    expect(hashDuChemin(`/en/studio/rtfm/${slug}/`)).toBe(`#/studio/rtfm/${slug}`);
    expect(cheminDuHash(`#/studio/rtfm/${slug}/sons`)).toBe(`/studio/rtfm/${slug}/`);
  });
});

describe('l’accueil du RTFM', () => {
  it('a sa place pour chaque plugin de l’app', () => {
    const catalogue = JSON.parse(readFileSync('src/studio/rtfm/donnees/catalogue.json', 'utf8')) as { nom: string }[];
    const montres = new Set(PLUGINS_RTFM.map((p) => p.nom));
    expect(catalogue.map((p) => p.nom).filter((n) => !montres.has(n))).toEqual([]);
  });

  it('accueille le lien d’un plugin sans guide', () => {
    expect(hashDuChemin('/studio/rtfm/')).toBe('#/studio/rtfm');
    expect(cheminDuHash('#/studio/rtfm/wave')).toBe('/studio/rtfm/');
    expect(hashDuChemin('/studio/rtfm/inexistant/')).toBeNull();
  });
});
