/* LE RTFM EN HTML SIMPLE (ADR-155) : ce que lisent les moteurs avant que la page
 * ne s'anime. Le meme texte que src/studio/rtfm/Blocs.tsx, tire du meme modele. */

import type { Bloc, Guide, Reglage } from '../../src/studio/rtfm/modele.ts';
import { RTFM_EN, RTFM_FR } from '../../src/langue/rtfm.ts';

//ms comment : Writes a text safely in HTML
const h = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
//ms comment : A list of names and what they mean
const paires = (items: readonly (readonly [string, string])[]): string => `<dl>${items.map(([a, b]) => `<dt>${h(a)}</dt><dd>${h(b)}</dd>`).join('')}</dl>`;

//ms comment : One block of a chapter
function blocEnHtml(b: Bloc, dossier: string, langue: 'fr' | 'en', reglages: Readonly<Record<string, Reglage>>): string {
  const x = langue === 'fr' ? RTFM_FR : RTFM_EN;
  switch (b.type) {
    case 'texte':
      return b.p.map((p) => `<p>${h(p)}</p>`).join('');
    case 'pas':
      return `<ol>${b.items.map(([a, c]) => `<li><strong>${h(a)}</strong> ${h(c)}</li>`).join('')}</ol>`;
    case 'image':
      return `<img src="${dossier}images/${b.src}-${langue}.webp" alt="${h(b.alt)}" width="${b.mesure[0]}" height="${b.mesure[1]}" loading="lazy">`;
    case 'film':
      return `<img src="${dossier}films/${b.src}-${langue}.webp" alt="${h(b.alt)}" width="${b.mesure[0]}" height="${b.mesure[1]}" loading="lazy">`;
    case 'faces':
      return b.items.map((f) => `<img src="${dossier}images/${f.src}-${langue}.webp" alt="${h(f.nom)}" width="2480" height="672" loading="lazy"><h3>${h(f.nom)}</h3><p>${h(f.mot)} ${h(f.ecoute)}</p>`).join('');
    case 'sons':
      return `<h3>${h(b.titre)}</h3>${paires(b.sons.map((s) => [s.nom, s.mot ?? '']))}`;
    case 'gestes':
      return paires(b.items);
    case 'astuce':
      return `<p>${h(b.texte)}</p>`;
    case 'comment':
      return `<h3>${h(b.titre)}</h3><img src="${dossier}images/${b.src}-${langue}.webp" alt="${h(b.alt)}" width="${b.mesure[0]}" height="${b.mesure[1]}" loading="lazy"><ol>${b.pas.map(([a, c]) => `<li><strong>${h(a)}</strong> ${h(c)}</li>`).join('')}</ol>${paires(b.sons.map((s) => [s.nom, s.mot ?? '']))}`;
    case 'visite':
      return `<img src="${dossier}images/${b.src}-${langue}.webp" alt="${h(b.alt)}" width="${b.mesure[0]}" height="${b.mesure[1]}" loading="lazy">${paires(b.zones.map((z) => [z.nom, z.texte]))}`;
    case 'tuto':
      return `<ol>${b.pas.map((p) => `<li><strong>${h(p.titre)}</strong> ${h(p.texte)} ${h(x.dansLApp)} : ${h(p.regle)}</li>`).join('')}</ol>`;
    case 'presets':
      return b.familles.map((f) => `<h3>${h(f.nom)}</h3><p>${h(f.mot)}</p><p>${f.sons.map(h).join(', ')}</p>`).join('');
    case 'cousins':
      return b.items.map((c) => `<h3>${h(c.nom)}</h3><p>${h(x.pareil)} : ${h(c.pareil)}</p><p>${h(x.ici)} : ${h(c.ici)}</p>`).join('') + `<p>${h(b.mention)}</p>`;
    case 'reglages':
      return b.groupes
        .map((g) => {
          //ms comment : The settings of this group, with their text
          const lignes = g.ids.flatMap((id): readonly (readonly [string, string])[] => {
            const r = reglages[id];
            if (!r) return [];
            const [nom = id, ...suite] = r[langue];
            return [[nom, suite.join(' ')]];
          });
          return `<h3>${h(g.nom)}</h3>${paires(lignes)}`;
        })
        .join('');
    case 'questions':
      return paires(b.items);
    case 'versions':
      return `<ul>${b.items.map(([quand, numero, quoi]) => `<li>${h(quand)}, ${h(numero)} : ${h(quoi)}</li>`).join('')}</ul>`;
    case 'note':
      return `<blockquote>${b.p.map((p) => `<p>${h(p)}</p>`).join('')}<p>${h(b.signature)}</p></blockquote>`;
  }
}

//ms comment : The whole guide, under its title
export const guideEnHtml = (nom: string, guide: Guide, dossier: string, langue: 'fr' | 'en', reglages: Readonly<Record<string, Reglage>>): string =>
  `<h1>${h(nom)}</h1><p>${h(guide.slogan)}</p><p>${h(guide.phrase)}</p>` +
  guide.chapitres.map((c) => `<h2>${h(c.titre)}</h2><p>${h(c.slogan)}</p>${c.blocs.map((b) => blocEnHtml(b, dossier, langue, reglages)).join('')}`).join('');
