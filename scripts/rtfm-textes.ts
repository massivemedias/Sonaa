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

//ms comment : In Patch, says the module in front of each setting, and what each module is before its advice
const parModule = (reglages: Record<string, { fr: string[]; en: string[] }>): void => {
  const code = ['Model', 'MoreModules', 'Picture'].map((f) => readFileSync(join(depot, `src/patch/${f}.cpp`), 'utf8')).join('\n');
  for (const [, id = '', nom = '', quoi = ''] of code.matchAll(/put \(t\w+, \{ "(\w+)", "([^"]+)", fam\w+[\s\S]*?"([^"]*)" \}\);/g)) {
    for (const [cle, r] of Object.entries(reglages)) {
      if (cle === id) {
        r.fr[1] = `${quoi} ${r.fr[1]}`;
        r.en[1] = `${enAnglais(quoi)} ${r.en[1]}`;
      } else if (cle.startsWith(`${id}.`)) {
        r.fr[0] = `${nom} : ${r.fr[0]}`;
        r.en[0] = `${nom}: ${r.en[0]}`;
      }
    }
  }
};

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

//ms comment : Names of the settings of Vintage that its help leaves to the panel
const NOMS: Readonly<Record<string, string>> = {
  'bend': 'Bend Range',
  'benddown': 'Bend Down',
  'bendto': 'Bend To',
  'bendstep': 'Bend Step',
  'priority': 'Priority',
  'assign': 'Assign',
  'open': 'Hold',
  'voyage open': 'Env Gate',
  'poles2': 'Poles 2',
  'smooth': 'Smooth Random',
  'chord': 'Chord',
  'pressfilter': 'Press > Filter',
  'presslfo': 'Press > LFO',
  'portaby': 'Portamento',
  'gliss': 'Glissando',
  'whrange': 'Wheel',
  'whpitch': 'Wheel > Pitch',
  'whamp': 'Wheel > Amp',
  'whbias': 'Wheel > EG Bias',
  'ftrange': 'Foot',
  'ftpitch': 'Foot > Pitch',
  'ftamp': 'Foot > Amp',
  'ftbias': 'Foot > EG Bias',
  'brrange': 'Breath',
  'brpitch': 'Breath > Pitch',
  'bramp': 'Breath > Amp',
  'brbias': 'Breath > EG Bias',
  'atrange': 'Touch',
  'atpitch': 'Touch > Pitch',
  'atamp': 'Touch > Amp',
  'atbias': 'Touch > EG Bias',
  'freqeg': 'Freq EG1',
  'hres': 'HP Peak',
  'hmg': 'HP MG',
  'heg': 'HP EG2',
  'lshape': 'MG Wave',
  'fdelay': 'EG1 Delay',
  'hold': 'EG2 Hold',
  'espin': 'Signal Level',
  'esplow': 'Low Cut',
  'esphigh': 'High Cut',
  'espcv': 'CV Adjust',
  'espthr': 'Threshold',
  'press': 'Switch',
  'semi wheel': 'Wheel',
  'semi fa': 'EG1 Attack',
  'semi fr': 'EG1 Release',
  'semi aa': 'EG2 Attack',
  'semi hpf': 'HP Cutoff',
  'ext': 'External',
  'o1fine': 'VCO 1 Fine',
  'o1low': 'VCO 1 LF',
  'fm1a': 'FM',
  'fm1asrc': 'FM From',
  'pw1by': 'PW Mod',
  'pw1src': 'PW From',
  'sh1': 'S/H 1, S/H 2',
  'sh1src': 'S/H From',
  'shtrig': 'S/H Trigger',
  'lag': 'Output Lag',
  'mixsrc': 'Noise / Ring From',
  'duo noise': 'Noise / Ring',
  'duo fkey': 'VCF Mod 1',
  'duo flfo': 'VCF Mod 2',
  'duo fenv': 'VCF Mod 3',
  'fkeysrc': 'VCF Mod From',
  'vcagain': 'VCA Gain',
  'vcaenv': 'VCA Env',
  'vcasrc': 'VCA Env From',
  'repeat': 'ADSR Gate',
  'repeatar': 'AR Gate',
  'auto': 'Repeat',
  'pedal': 'Pedal',
  'pedalon': 'Pedal On',
  'drive': 'Drive',
  'duo wheel': 'Wheel',
  'duo hpf': 'HPF',
  'duo fa': 'ADSR Attack',
  'duo fd': 'ADSR Decay',
  'duo fs': 'ADSR Sustain',
  'duo fr': 'ADSR Release',
  'duo aa': 'AR Attack',
  'duo ar': 'AR Release',
  'age': 'Age',
  'o?oct': 'Range, Octave, Scale',
  'o1semi': 'Osc 1 Freq',
  'o2semi': 'Osc 2 Tune',
  'o2fine': 'Osc 2 Detune',
  'o?wave': 'Wave',
  'o?saw': 'Saw',
  'o?pulse': 'Pulse',
  'o2tri': 'Triangle',
  'o?pw': 'Pulse Width',
  'pwmode': 'PWM By',
  'o?level': 'Osc Level',
  'o2lo': 'Low',
  'o2key': 'Key',
  'sync': 'Sync',
  'lrate': 'LFO Rate',
  'ldelay': 'LFO Delay',
  'lpitch': 'LFO Pitch',
  'lsaw': 'LFO Saw, Triangle, Square',
  'lwave': 'LFO Wave',
  'lamount': 'LFO Amount',
  'lpwm': 'LFO PWM',
  'toa': '> Freq',
  'topwa': '> PW',
  'tofilter': '> Filter',
  'tolevel': '> Volume',
  'pmenv': 'Poly Filter Env',
  'pmosc': 'Poly Osc B',
  'pmfreq': 'Poly > Freq A, PW A, Filter',
  'cutoff': 'Cutoff',
  'res': 'Resonance, Emphasis',
  'fenv': 'Env Amount, Contour',
  'fpol': 'Env Polarity',
  'flfo': 'LFO > Filter',
  'fkey': 'Key Track',
  'key1': 'Key 1, Key 2',
  'fmode': 'Filter Mode',
  'fa': 'Filter Attack',
  'fd': 'Filter Decay',
  'fs': 'Filter Sustain',
  'fr': 'Filter Release',
  'aa': 'Attack',
  'ad': 'Decay',
  'as': 'Sustain',
  'ar': 'Release',
  'm1src': 'Wheel Source',
  'm2src': 'Mod Source',
  'm?dst': 'To',
  'm?by': 'By',
  'm?amt': 'Amount',
  'lamp': 'LFO Amp',
  'lsens': 'Pitch Sens',
  'lsync': 'LFO Key Sync',
  'op?coarse': 'Coarse',
  'op?fine': 'Fine',
  'op?detune': 'Detune',
  'op?fixed': 'Fixed',
  'op?level': 'Output',
  'op?vel': 'Velocity',
  'op?am': 'Amp Mod',
  'op?ratekey': 'Rate Key',
  'op?r?': 'Rate 1-4',
  'op?l?': 'Level 1-4',
  'tune': 'Tune',
  'on1': 'Osc On',
  'onfeed': 'Feedback On',
  'onnoise': 'Noise On',
  'moda': 'Mod Source 1',
  'modb': 'Mod Source 2',
  'bendp': 'Bend DCO',
  'bendf': 'Bend VCF',
  'bendl': 'Bend LFO',
  'jtotal': 'Total',
  'jfreq': 'Freq',
  'jext': 'Ext In',
  'jhigh': 'HP Cut',
  'jlow': 'LP Cut',
  'jgain': 'Gain',
  'jclock': 'Clock',
  'jcontrol': 'Control',
  'jtrig1': 'EG1 Trg',
  'jtrig': 'Trig In',
  'jcv': 'VCOs',
  'jcv2': 'VCO 2',
  'jsh': 'S/H In',
  'jvca': 'VCA In',
  'jsignal': 'ESP In',
};
//ms comment : Title of a setting: the one of its help, or its name on the panel
const titreDe = (plugin: string, id: string, titre: string): string => titre || (plugin === 'Vintage' ? (NOMS[id] ?? '') : '');

for (const plugin of plugins) {
  //ms comment : Settings of this plugin, by their first name in the app
  const reglages: Record<string, { fr: string[]; en: string[]; choix?: { nom: string; nomEn?: string | undefined; fr: string; en: string }[] }> = {};
  //ms comment : Lines of the help, the settings before their choices: a choice can be written first
  const toutes = readFileSync(join(depot, 'src/ui/HelpText.inc'), 'utf8').split('\n');
  //ms comment : True when a line tells a choice and not a setting
  const estChoix = (l: string): boolean => (l.split('|')[1] ?? '').includes('=');
  const lignes = [...toutes.filter((l) => !estChoix(l)), ...toutes.filter(estChoix)];
  for (const ligne of lignes) {
    const [ou, ids = '', nom = '', texte = '', , usage] = ligne.split('|');
    if (ou?.toUpperCase() !== plugin.toUpperCase()) continue;
    const titre = titreDe(plugin, ids.split(',')[0] ?? ids, nom);
    //ms comment : The circuits of a pedal of Backline are told with the pedal itself
    const [id = '', choix] = ids.replace(/^circuit-(.+=)/, 'p:$1').split('=');
    if (choix === undefined) reglages[id.split(',')[0] ?? id] = { fr: [titre, texte, ...(usage ? [usage] : [])], en: [nom ? enAnglais(nom) : titre, enAnglais(texte), ...(usage ? [enAnglais(usage)] : [])] };
    else {
      const cle = reglages[id] ? id : reglages[id.replace(/\d$/, '?')] ? id.replace(/\d$/, '?') : id;
      const r = reglages[cle];
      if (r && !r.choix?.some((c) => c.nom === choix)) (r.choix ??= []).push({ nom: choix, ...((anglais.get(choix) ?? choix) === choix ? {} : { nomEn: anglais.get(choix) }), fr: titre, en: enAnglais(titre) });
    }
  }
  if (plugin === 'Patch') parModule(reglages);
  writeFileSync(join(SORTIE, `${enSlug(plugin)}.json`), `${JSON.stringify(reglages, null, 1)}\n`);
}
console.log(`${catalogue.length} plugins, ${plugins.join(', ')}${oublies.length ? `, sans anglais : ${oublies.join(' / ')}` : ''}`);
