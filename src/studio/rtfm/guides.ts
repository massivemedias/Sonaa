/* LES GUIDES DEJA ECRITS (ADR-155). Ce fichier n'importe rien, et c'est voulu :
 * les adresses du site le lisent avant que la langue soit connue. Avec un import
 * qui mene a langue.ts, chaque page sous /en/ s'ouvrait en francais. */

//ms comment : Plugins that have their guide
export const GUIDES_RTFM = [
  "arp",
  "backline",
  "bass",
  "tandem",
  "limbo",
  "touch",
  "wave",
  "vintage",
  "patch",
] as const;
//ms comment : Name of a guide in the address
export type SlugGuide = (typeof GUIDES_RTFM)[number];
//ms comment : True when this plugin has its guide
export const aSonGuide = (slug: string): slug is SlugGuide =>
  (GUIDES_RTFM as readonly string[]).includes(slug);

//ms comment : Pages of the effects: a family, then each of its effects (familles.ts, a test compares)
export const PAGES_EFFETS = [
  "espace",
  "reverb",
  "delay",
  "chorus",
  "phaser",
  "autopan",
  "glitch",
  "hydra",
  "couleur",
  "filter",
  "disto",
  "hell",
  "vocoder",
  "resonator",
  "autoshift",
  "backline-fx",
  "dynamique",
  "comp",
  "multiband",
  "punch",
  "duck",
  "gate",
  "clipper",
  "limiter",
  "zenith",
  "outils",
  "notes",
  "scope",
  "utility",
  "patch-fx",
  "reference",
  "radar",
  "samplers",
  "sampler",
  "one-shot",
  "cargo",
  "drum-box",
] as const;
//ms comment : True when this name has a page in the manual, a guide or an effect
export const aSaPage = (slug: string): boolean =>
  aSonGuide(slug) || (PAGES_EFFETS as readonly string[]).includes(slug);
