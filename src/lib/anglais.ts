/* LES TEXTES ANGLAIS DES STYLES. Le corpus est ecrit en francais ; pour
 * chaque genre, deux textes anglais existent en plus (description, et ce
 * qui compte quand on le produit), ecrits le 14 septembre 2026 pour les
 * pages /en/ que lisent les moteurs de recherche. L'app les affiche a la
 * place de la description francaise quand l'interface est en anglais. Le
 * fichier n'est charge que dans ce cas : un lecteur francophone ne le
 * telecharge jamais.
 *
 * TOUT LE RESTE DEPUIS LE 10 OCTOBRE 2026. Mika : « il y a des erreurs de
 * traduction intenses, quand je suis en EN il y a beaucoup de texte en
 * francais, surtout dans les styles ». Il avait raison : seule la
 * description etait anglaise. Le son, l'histoire, le tuto, le mot de
 * l'auteur, les textes des familles (familles-en.json) et les 219 cours
 * (cours-en.json, voir cours.ts) le sont maintenant aussi, et le meme
 * fichier porte chaque fois le champ anglais a cote de la description. Un
 * champ absent retombe sur le francais. */

import { useEffect, useState } from 'react';
import { langue } from '../langue/langue.ts';

//ms comment : A section of an article in English
export interface SectionAnglaise {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Text
  readonly texte: string;
  //ms comment : Picture
  readonly image?: string | undefined;
}

//ms comment : The English text of a style
export interface TexteAnglais {
  //ms comment : Description text
  readonly description: string;
  //ms comment : How the music is made
  readonly production: string;
  //ms comment : Note
  readonly note?: string | undefined;
  //ms comment : Words that describe the sound
  readonly sonorites?: readonly string[] | undefined;
  //ms comment : Article text, section by section
  readonly article?: readonly SectionAnglaise[] | undefined;
  //ms comment : Word of the author
  readonly motDeLAuteur?: string | undefined;
  //ms comment : Tutorial of the style
  readonly tuto?: readonly { readonly titre: string; readonly texte: string }[] | undefined;
}

//ms comment : The English text of a family
export interface FamilleAnglaise {
  //ms comment : Description text
  readonly description?: string | undefined;
  //ms comment : Article text, section by section
  readonly article?: readonly SectionAnglaise[] | undefined;
}

//ms comment : The loading of the style texts, done once
let promesse: Promise<Record<string, TexteAnglais>> | null = null;
//ms comment : The loading of the family texts, done once
let promesseFamilles: Promise<Record<string, FamilleAnglaise>> | null = null;

//ms comment : Loads the English texts of the styles
function charger(): Promise<Record<string, TexteAnglais>> {
  promesse ??= import('../data/textes-en.json').then((m) => m.default as Record<string, TexteAnglais>);
  return promesse;
}

//ms comment : Loads the English texts of the families
function chargerFamilles(): Promise<Record<string, FamilleAnglaise>> {
  promesseFamilles ??= import('../data/familles-en.json').then((m) => m.default as Record<string, FamilleAnglaise>);
  return promesseFamilles;
}

/** Le texte anglais d'un genre, ou null tant qu'il n'est pas la (ou que
    l'interface est en francais, auquel cas il ne le sera jamais). */
//ms comment : Gives the English text of a style to a page, null until it is there
export function useTexteAnglais(genreId: string): TexteAnglais | null {
  //ms comment : The text, once loaded
  const [texte, setTexte] = useState<TexteAnglais | null>(null);
  //ms comment : Loads the text when the site is in English
  useEffect(() => {
    if (langue !== 'en') return;
    let vivant = true;
    void charger().then((tous) => {
      if (vivant) setTexte(tous[genreId] ?? null);
    });
    return () => {
      vivant = false;
    };
  }, [genreId]);
  return langue === 'en' ? texte : null;
}

/** Le texte anglais d'une famille, meme regle. */
//ms comment : Gives the English text of a family to a page, null until it is there
export function useFamilleAnglaise(familleId: string): FamilleAnglaise | null {
  //ms comment : The text, once loaded
  const [texte, setTexte] = useState<FamilleAnglaise | null>(null);
  //ms comment : Loads the text when the site is in English
  useEffect(() => {
    if (langue !== 'en') return;
    let vivant = true;
    void chargerFamilles().then((toutes) => {
      if (vivant) setTexte(toutes[familleId] ?? null);
    });
    return () => {
      vivant = false;
    };
  }, [familleId]);
  return langue === 'en' ? texte : null;
}

/* LES MACHINES QUI NE SONT PAS DES MARQUES. « Roland TR-909 » se dit pareil
   partout ; « Console de mixage » non. Les noms communs sont traduits ici
   une fois, plutot que dans chacune des fiches qui les citent. */
//ms comment : English names of the machines that are not brands
const MACHINES_EN: Readonly<Record<string, string>> = {
  'Amplificateur à lampes': 'Tube amplifier',
  Archet: 'Bow',
  'Banques orchestrales EastWest': 'EastWest orchestral libraries',
  'Basse électrique': 'Electric bass',
  'Batterie acoustique': 'Acoustic drum kit',
  'Boîte à rythmes': 'Drum machine',
  "Chambre d'écho": 'Echo chamber',
  'Clavier General MIDI': 'General MIDI keyboard',
  'Console de mixage': 'Mixing console',
  Contrebasse: 'Double bass',
  'Enregistreur de terrain': 'Field recorder',
  Granulateur: 'Granular processor',
  'Guitare électrique': 'Electric guitar',
  Harpe: 'Harp',
  'Magnétophone quatre pistes': 'Four-track recorder',
  'Magnétophone à bande': 'Tape recorder',
  'Magnétophone à cassette': 'Cassette recorder',
  'Microphone contact': 'Contact microphone',
  'Moog modulaire': 'Moog modular',
  Ordinateur: 'Computer',
  Orgue: 'Organ',
  'Orgue Farfisa': 'Farfisa organ',
  'Oscillateur de laboratoire': 'Laboratory oscillator',
  Phonogène: 'Phonogene',
  'Platines vinyle': 'Turntables',
  'Pédale de distorsion': 'Distortion pedal',
  'Réverbération numérique': 'Digital reverb',
  'Réverbération à plaque': 'Plate reverb',
  'Réverbération à ressort': 'Spring reverb',
  'Synthétiseur modulaire': 'Modular synthesizer',
  'Synthétiseur monophonique': 'Monophonic synthesizer',
  'Séquenceur analogique': 'Analog sequencer',
  Vocodeur: 'Vocoder',
  'Écho à bande': 'Tape echo',
};

/** Le nom d'une machine dans la langue de l'interface. */
//ms comment : Name of a machine in the language of the site
export function nomDeMachine(nom: string): string {
  return langue === 'en' ? (MACHINES_EN[nom] ?? nom) : nom;
}
