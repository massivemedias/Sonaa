/* LES TEXTES DU RTFM QUI VIENNENT DU LOGICIEL (ADR-155).
 *
 * Le guide d'un plugin explique ses reglages avec les mots des bulles d'aide de
 * l'app, et l'accueil du RTFM presente chaque plugin avec ceux de sa fiche.
 * Rien n'est recopie a la main : ce script lit le depot de Sonaa Studio.
 *
 *   npx tsx scripts/rtfm-textes.ts ../sonaa-studio Arp
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

//ms comment : Folder of the app's code, and the plugins whose settings are wanted
const [depot = '../sonaa-studio', ...plugins] = process.argv.slice(2);
//ms comment : Where the site keeps these texts
const SORTIE = 'src/studio/rtfm/donnees';

//ms comment : English text of each French text of the app
const anglais = new Map(
  readFileSync(join(depot, 'Resources/langues.txt'), 'utf8')
    .split('\n')
    .filter((l) => l.includes('\t'))
    .map((l) => l.split('\t') as [string, string])
    .map(([fr, en]) => [fr, en] as const)
);
//ms comment : English of the help lines the app has not translated yet
for (const [fr, en] of [
  ['La hauteur de A, en demi-tons.', 'The pitch of A, in semitones.'],
  ['La hauteur de B, en demi-tons. +7 : une quinte. +12 : une octave.', 'The pitch of B, in semitones. +7: a fifth. +12: an octave.'],
  ['Le volume de A avant les filtres.', 'The level of A before the filters.'],
  ['Le volume de B avant les filtres. Tout en bas, il se tait.', 'The level of B before the filters. All the way down, it is silent.'],
  ['Combien de notes à la fois.', 'How many notes at once.'],
  ["Combien de notes, combien de copies, et comment on glisse de l'une à l'autre.", 'How many notes, how many copies, and how you slide from one to the next.'],
  ['des matières qui bougent toutes seules.', 'materials that move on their own.'],
  ['pianos électriques, orgues, cloches.', 'electric pianos, organs, bells.'],
  ['des cordes, des cuivres, des voix.', 'strings, brass, voices.'],
  ['des coups secs, du bois et du métal.', 'dry hits, wood and metal.'],
  ["Combien de copies de chaque oscillateur. Plus il y en a, plus c'est épais.", 'How many copies of each oscillator. The more there are, the thicker it gets.'],
] as const) if (!anglais.has(fr)) anglais.set(fr, en);
//ms comment : Texts without an English version, told at the end
const oublies: string[] = [];
//ms comment : Gives the English text, or keeps the French one and remembers it
const enAnglais = (fr: string): string => {
  const en = anglais.get(fr);
  if (en === undefined) oublies.push(fr);
  return en ?? fr;
};
//ms comment : Name in the address: Filter EQ is filter-eq
const enSlug = (nom: string): string => nom.toLowerCase().replaceAll(' ', '-');

//ms comment : The code that holds the card of each plugin
const fiches = readFileSync(join(depot, 'src/ui/PluginCards.cpp'), 'utf8');
//ms comment : Every plugin: its name, what it is, when to use it
const catalogue = [...fiches.matchAll(/\{ "([^"]+)", "([^"]+)", "([^"]+)",\s*"([^"]+)" \}/g)].map(([, nom = '', , quoi = '', usage = '']) => ({
  slug: enSlug(nom),
  nom,
  fr: [quoi, usage],
  en: [enAnglais(quoi), enAnglais(usage)],
}));
writeFileSync(join(SORTIE, 'catalogue.json'), `${JSON.stringify(catalogue, null, 1)}\n`);

for (const plugin of plugins) {
  //ms comment : Settings of this plugin, by their first name in the app
  const reglages: Record<string, { fr: string[]; en: string[]; choix?: { nom: string; fr: string; en: string }[] }> = {};
  for (const ligne of readFileSync(join(depot, 'src/ui/HelpText.inc'), 'utf8').split('\n')) {
    const [ou, ids = '', titre = '', texte = '', , usage] = ligne.split('|');
    if (ou?.toUpperCase() !== plugin.toUpperCase()) continue;
    //ms comment : The circuits of a pedal of Backline are told with the pedal itself
    const [id = '', choix] = ids.replace(/^circuit-(.+=)/, 'p:$1').split('=');
    if (choix === undefined) reglages[id.split(',')[0] ?? id] = { fr: [titre, texte, ...(usage ? [usage] : [])], en: [enAnglais(titre), enAnglais(texte), ...(usage ? [enAnglais(usage)] : [])] };
    else {
      const cle = reglages[id] ? id : reglages[id.replace(/\d$/, '?')] ? id.replace(/\d$/, '?') : id;
      const r = reglages[cle];
      if (r && !r.choix?.some((c) => c.nom === choix)) (r.choix ??= []).push({ nom: choix, fr: titre, en: enAnglais(titre) });
    }
  }
  writeFileSync(join(SORTIE, `${enSlug(plugin)}.json`), `${JSON.stringify(reglages, null, 1)}\n`);
}
console.log(`${catalogue.length} plugins, ${plugins.join(', ')}${oublies.length ? `, sans anglais : ${oublies.join(' / ')}` : ''}`);
