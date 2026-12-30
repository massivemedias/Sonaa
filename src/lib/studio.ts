/* SONAA STUDIO SUR LE SITE. Voir docs/adr/ADR-135-annonce-sonaa-studio.md.
 *
 * L'ANNONCE A DEUX ETATS, et un seul endroit les separe : cette constante.
 * Nulle, le site annonce la beta gratuite du 2 janvier 2027 et propose
 * de laisser son adresse pour etre prevenu. Remplie, le meme bouton telecharge le paquet, et
 * la date s'en va. Rien d'autre n'est a toucher.
 *
 * MAC ET WINDOWS LE MEME JOUR : choix de Mika, le 26 decembre 2026 au matin
 * (« Sur windows Aussi le 2!! » ; avant, Windows venait plus tard). La version
 * Windows n'a pas encore tourne sur un vrai PC. Si elle attend, les phrases a
 * reprendre : ici, TitreStudio.tsx, et deux dans src/langue/studio-page.ts.
 *
 * NE LA REMPLIR QU'APRES LE « PUBLIE » DE MIKA, avec l'adresse d'un paquet
 * signe et essaye : un lien mort sur l'accueil serait pire que pas de lien.
 * Exemple : { version: '1.1.900', mac: 'https://...pkg', windows: 'https://...exe' }
 *
 * IL FAUT UN COMPTE POUR TELECHARGER (Mika, le 26 decembre 2026, ADR-145) : le
 * bouton ouvre la connexion a qui n'en a pas (GesteStudio.tsx), et le logiciel
 * demande le meme compte a sa premiere ouverture. Ce fichier ne cache rien :
 * l'adresse des paquets reste publique, c'est le logiciel qui tient la porte. */

//ms comment : Systems that Sonaa Studio runs on
export type Systeme = 'mac' | 'windows';
//ms comment : Files to download
export interface Telechargement {
  //ms comment : Version number
  readonly version: string;
  //ms comment : Address of the Mac file
  readonly mac: string;
  //ms comment : Address of the Windows file
  readonly windows: string;
}

/** Le systeme du visiteur, pour lui montrer d'abord le bon paquet. Nul sur un
    telephone, une tablette ou Linux : les deux paquets y sont proposes. */
//ms comment : System of the visitor, or null
export const systemeDe = (agent: string, doigts = 0): Systeme | null => {
  if (/iPhone|iPad|iPod|Android|Mobile/i.test(agent)) return null;
  if (/Windows/i.test(agent)) return 'windows';
  /* un iPad se presente comme un Mac, mais aucun Mac n'a d'ecran tactile */
  return /Macintosh/i.test(agent) && doigts < 2 ? 'mac' : null;
};

//ms comment : The files to download, null before the release
export const TELECHARGEMENT_STUDIO: Telechargement | null = null;

/** La vente (ADR-151). Faux, aucun bouton « Acheter » sur le site. A mettre a
    vrai le jour de la 1.0, une fois la vente ouverte dans l'admin. */
//ms comment : True once the app is sold: shows the button to buy
export const VENTE_STUDIO: boolean = false;

/** Ou en est la sortie, pour les titres des pages et leurs textes sans script.
    La meme phrase en grand : src/studio/TitreStudio.tsx. */
//ms comment : Says whether the app is out or coming
export const etatDuStudio = (langue: 'fr' | 'en'): string => {
  if (TELECHARGEMENT_STUDIO) return langue === 'fr' ? 'bêta gratuite sur Mac et Windows' : 'free beta for Mac and Windows';
  return langue === 'fr' ? 'bêta gratuite le 2 janvier 2027 sur Mac et Windows' : 'free beta on January 2, 2027 for Mac and Windows';
};

/** Les jours qui restent avant la sortie, a l'heure de Montreal. Zero et moins
    une fois le jour venu : la fenetre se tait alors sur la date. */
//ms comment : Number of days before the release
export const joursAvantLaSortie = (maintenant: Date): number => {
  const ici = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(maintenant);
  return Math.round((Date.parse('2027-01-02') - Date.parse(ici)) / 86_400_000);
};

/** Un nom propre : le meme dans les deux langues. */
//ms comment : Name of the app
export const NOM_STUDIO = 'Sonaa Studio';

/* LE COURRIEL D'AVANT, quand la base manque : la petite fenetre
   (src/studio/Prevenir.tsx) a pris sa place le 26 decembre 2026 (ADR-141). */
//ms comment : Email link used when the list cannot be reached
export const lienPrevenir = (sujet: string): string =>
  `mailto:bonjour@sonaa.ca?subject=${encodeURIComponent(sujet)}`;

/* LA MENTION DE STEINBERG, mot pour mot et en anglais dans les deux langues :
   c'est la phrase que sa licence demande a qui cite le format VST. */
//ms comment : Sentence that Steinberg asks to show
export const MENTION_VST = 'VST is a registered trademark of Steinberg Media Technologies GmbH.';
