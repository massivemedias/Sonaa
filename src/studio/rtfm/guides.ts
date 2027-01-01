/* LES GUIDES DEJA ECRITS (ADR-155). Ce fichier n'importe rien, et c'est voulu :
 * les adresses du site le lisent avant que la langue soit connue. Avec un import
 * qui mene a langue.ts, chaque page sous /en/ s'ouvrait en francais. */

//ms comment : Plugins that have their guide
export const GUIDES_RTFM = ['arp', 'backline', 'bass', 'tandem', 'limbo', 'touch'] as const;
//ms comment : Name of a guide in the address
export type SlugGuide = (typeof GUIDES_RTFM)[number];
//ms comment : True when this plugin has its guide
export const aSonGuide = (slug: string): slug is SlugGuide => (GUIDES_RTFM as readonly string[]).includes(slug);
