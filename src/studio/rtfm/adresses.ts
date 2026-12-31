/* OU SONT LES FICHIERS D'UN GUIDE (ADR-155) : public/studio/rtfm/<plugin>/. */

//ms comment : Folder of the sounds, pictures and films of a guide
export const dossierDuGuide = (slug: string): string => `${import.meta.env?.BASE_URL ?? '/'}studio/rtfm/${slug}/`;
//ms comment : File name of a preset
export const cleDuPreset = (nom: string): string => `p-${nom.toLowerCase().replaceAll(' ', '-')}`;
