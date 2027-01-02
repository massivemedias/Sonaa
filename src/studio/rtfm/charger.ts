/* LES GUIDES, charges a la demande (ADR-155) : le texte d'un plugin ne pese rien
 * sur les autres pages. Un guide de plus a sa ligne ici. */

import type { Langue } from '../../langue/langue.ts';
import type { Guide, Reglage } from './modele.ts';
import type { SlugGuide } from './guides.ts';

//ms comment : A guide and the settings it explains
export interface GuideCharge {
  //ms comment : Its text
  readonly guide: Guide;
  //ms comment : The settings, as the app explains them
  readonly reglages: Readonly<Record<string, Reglage>>;
}

//ms comment : How to load each guide, in each language
const GUIDES: Readonly<Record<SlugGuide, (langue: Langue) => Promise<GuideCharge>>> = {
  arp: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./arp.fr.ts').then((m) => m.ARP_FR) : import('./arp.en.ts').then((m) => m.ARP_EN),
      import('./donnees/arp.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  backline: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./backline.fr.ts').then((m) => m.BACKLINE_FR) : import('./backline.en.ts').then((m) => m.BACKLINE_EN),
      import('./donnees/backline.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  bass: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./bass.fr.ts').then((m) => m.BASS_FR) : import('./bass.en.ts').then((m) => m.BASS_EN),
      import('./donnees/bass.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  tandem: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./tandem.fr.ts').then((m) => m.TANDEM_FR) : import('./tandem.en.ts').then((m) => m.TANDEM_EN),
      import('./donnees/tandem.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  limbo: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./limbo.fr.ts').then((m) => m.LIMBO_FR) : import('./limbo.en.ts').then((m) => m.LIMBO_EN),
      import('./donnees/limbo.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  touch: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./touch.fr.ts').then((m) => m.TOUCH_FR) : import('./touch.en.ts').then((m) => m.TOUCH_EN),
      import('./donnees/touch.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  wave: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./wave.fr.ts').then((m) => m.WAVE_FR) : import('./wave.en.ts').then((m) => m.WAVE_EN),
      import('./donnees/wave.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  vintage: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./vintage.fr.ts').then((m) => m.VINTAGE_FR) : import('./vintage.en.ts').then((m) => m.VINTAGE_EN),
      import('./donnees/vintage.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
  patch: async (langue) => {
    const [guide, reglages] = await Promise.all([
      langue === 'fr' ? import('./patch.fr.ts').then((m) => m.PATCH_FR) : import('./patch.en.ts').then((m) => m.PATCH_EN),
      import('./donnees/patch.json').then((m) => m.default as unknown as GuideCharge['reglages']),
    ]);
    return { guide, reglages };
  },
};

//ms comment : Loads a guide
export const chargerGuide = (slug: SlugGuide, langue: Langue): Promise<GuideCharge> => GUIDES[slug](langue);
