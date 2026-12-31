/* QUI EST DANS LE RTFM (ADR-153) : tous les plugins de Sonaa Studio, meme le
 * plus petit. Ceux du site d'abord, dans leurs sept familles, puis ceux qui
 * n'ont pas encore de fiche ici. Ceux qui ont leur guide : guides.ts. */

import { FAMILLES_STUDIO, type FamilleStudio, type SlugPlugin } from '../plugins.ts';
import type { SlugGuide } from './guides.ts';

//ms comment : Plugins of the app without a page on the site yet
const SANS_FICHE: Readonly<Partial<Record<FamilleStudio, readonly (readonly [string, string])[]>>> = {
  synthes: [['backline', 'Backline']],
  timbre: [['backline-fx', 'Backline FX']],
  espace: [['hydra', 'Hydra']],
  dynamique: [['zenith', 'Zenith']],
  outils: [
    ['channel-mixer', 'Channel Mixer'],
    ['reference', 'Reference'],
    ['radar', 'Radar'],
  ],
};

//ms comment : One plugin in the list
export interface PluginDuRtfm {
  //ms comment : Its name in the address
  readonly slug: string;
  //ms comment : Its name
  readonly nom: string;
  //ms comment : Its page on the site, or null
  readonly fiche: SlugPlugin | null;
}

//ms comment : Every plugin, family by family
export const FAMILLES_RTFM: readonly (readonly [FamilleStudio, readonly PluginDuRtfm[]])[] = FAMILLES_STUDIO.map(([famille, plugins]) => [
  famille,
  [
    ...plugins.map(([slug, nom]): PluginDuRtfm => ({ slug, nom, fiche: slug })),
    ...(SANS_FICHE[famille] ?? []).map(([slug, nom]): PluginDuRtfm => ({ slug, nom, fiche: null })),
  ],
]);
//ms comment : Every plugin in one list
export const PLUGINS_RTFM: readonly PluginDuRtfm[] = FAMILLES_RTFM.flatMap(([, p]) => p);
//ms comment : Name of a guide's plugin
export const nomDuGuide = (slug: SlugGuide): string => PLUGINS_RTFM.find((p) => p.slug === slug)?.nom ?? slug;
