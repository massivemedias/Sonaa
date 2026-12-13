/* LES LIBELLES DE LA SECTION EMPLOIS, en francais et en anglais.
 *
 * Ils vivent dans leur fichier et entrent dans le dictionnaire de langue.ts
 * par une seule cle, `emplois` : la billetterie modifie langue.ts en meme
 * temps sur une autre branche, et deux cent lignes ajoutees au meme endroit
 * par deux branches font un conflit a chaque fusion. */

import type { Categorie, Metier, Remuneration, TypeOrg } from '../lib/emplois.ts';

export interface TexteEmplois {
  readonly titre: string;
  readonly lede: string;
  readonly menu: string;
  readonly ongletOffres: string;
  readonly ongletProfils: string;
  readonly ongletPublier: string;
  readonly ongletMonProfil: string;
  readonly categorie: Record<Categorie, string>;
  readonly metier: Record<Metier, string>;
  readonly champMetiers: string;
  readonly aideMetiers: string;
  readonly aideNom: string;
  readonly typeOrg: Record<TypeOrg, string>;
  readonly remuneration: Record<Remuneration, string>;
  readonly toutes: string;
  readonly filtreMots: string;
  readonly filtreVille: string;
  readonly filtreBenevole: string;
  readonly nOffres: (n: number) => string;
  readonly nProfils: (n: number) => string;
  readonly aucuneOffre: string;
  readonly aucunProfil: string;
  readonly publieeLe: (date: string) => string;
  readonly jusquAu: (date: string) => string;
  readonly postuler: string;
  readonly contacter: string;
  readonly ouvertBenevolat: string;
  readonly disponibilites: string;
  readonly experience: string;
  readonly liens: string;
  readonly voirPlus: string;
  readonly voirMoins: string;
  readonly masquer: string;
  readonly retablir: string;
  readonly profilsPrives: string;
  readonly connexionRequise: string;
  readonly seConnecter: string;
  readonly baseIndisponible: string;
  readonly erreurLecture: string;
  readonly chargement: string;
  /* Le formulaire d'offre. */
  readonly offreIntro: string;
  readonly champOrganisation: string;
  readonly champTypeOrg: string;
  readonly champPoste: string;
  readonly champCategorie: string;
  readonly champRemuneration: string;
  readonly champVille: string;
  readonly champDescription: string;
  readonly champContact: string;
  readonly aideContact: string;
  readonly champDuree: string;
  readonly nJours: (n: number) => string;
  readonly publier: string;
  readonly publication: string;
  readonly offrePubliee: string;
  readonly erreurEcriture: string;
  readonly mesOffres: string;
  readonly retirer: string;
  readonly expiree: string;
  readonly masqueeParModeration: string;
  /* Le formulaire de profil. */
  readonly profilIntro: string;
  readonly champNom: string;
  readonly champAccroche: string;
  readonly aideAccroche: string;
  readonly champCategories: string;
  readonly champBenevole: string;
  readonly champDisponibilites: string;
  readonly champExperience: string;
  readonly aideExperience: string;
  readonly champLiens: string;
  readonly aideLiens: string;
  readonly aideContactProfil: string;
  readonly champVisible: string;
  readonly enregistrer: string;
  readonly enregistrement: string;
  readonly profilEnregistre: string;
  readonly retirerProfil: string;
  readonly profilRetire: string;
  readonly categoriesRequises: string;
  readonly mettreAJourLe: (date: string) => string;
  /* Les offres moissonnees ailleurs. */
  readonly voirOffre: (source: string) => string;
  readonly menuPublier: string;
  readonly menuCv: string;
  readonly ongletProfilSonaa: string;
  readonly admin: {
    readonly onglet: string;
    readonly resume: (offres: number, cv: number) => string;
    readonly rienDeNeuf: string;
    readonly offresTitre: (n: number) => string;
    readonly cvTitre: (n: number) => string;
    readonly aucune: string;
    readonly nouveau: string;
    readonly masquee: string;
    readonly cache: string;
    readonly expiree: string;
    readonly moissonTitre: string;
    readonly moissonEtat: (n: number, date: string | null) => string;
    readonly moissonPannes: (n: number) => string;
    readonly moissonAide: string;
    readonly courriel: string;
  };
  readonly moissonNote: (n: number, date: string | null) => string;
}

export const EMPLOIS_FR: TexteEmplois = {
  titre: 'Emplois',
  lede: 'Les salles, les clubs et les festivals cherchent du monde : bar, son, lumière, porte, production, logistique, DJ, bénévoles. Tous les métiers de l’événementiel déposent ici leur profil.',
  menu: 'Emplois',
  ongletOffres: 'Offres',
  ongletProfils: 'Profils',
  ongletPublier: 'Publier une offre',
  ongletMonProfil: 'Mon CV',
  categorie: {
    bar: 'Bar',
    dj: 'DJ et musique',
    technique: 'Son, lumière, technique',
    service: 'Service et accueil',
    securite: 'Sécurité et porte',
    production: 'Production et booking',
    communication: 'Communication et visuels',
    autre: 'Autre',
  },
  metier: {
    barman: 'Barman, barmaid',
    barback: 'Aide-barman',
    serveur: 'Service aux tables',
    dj: 'DJ',
    musicien: 'Musicien, musicienne',
    vj: 'VJ',
    son: 'Son',
    lumiere: 'Éclairage',
    video: 'Vidéo, projection',
    regie: 'Régie de scène',
    backline: 'Backline',
    greeur: 'Gréage',
    scene: 'Machiniste, montage de scène',
    accueil: 'Accueil',
    billetterie: 'Billetterie',
    vestiaire: 'Vestiaire',
    placier: 'Placier, placière',
    plonge: 'Plonge, aide',
    portier: 'Porte',
    securite: 'Sécurité',
    secours: 'Premiers soins',
    production: 'Production',
    regieGenerale: 'Régie générale',
    booking: 'Booking, programmation',
    logistique: 'Logistique',
    tournee: 'Gestion de tournée',
    decor: 'Décor, scénographie',
    coordBenevoles: 'Coordination des bénévoles',
    photo: 'Photo',
    captation: 'Captation vidéo',
    graphisme: 'Graphisme',
    reseaux: 'Réseaux sociaux',
    promotion: 'Promotion, street team',
    montage: 'Montage et démontage',
    runner: 'Runner, chauffeur',
    cuisine: 'Cuisine, traiteur',
    entretien: 'Entretien',
    benevole: 'Bénévolat',
  },
  champMetiers: 'Vos métiers',
  aideMetiers: 'Cochez tout ce que vous savez faire. Les salles et les festivals cherchent par métier.',
  aideNom: 'Votre nom, ou votre nom de scène si vous en avez un.',
  typeOrg: {
    club: 'Club',
    salle: 'Salle',
    festival: 'Festival',
    bar: 'Bar',
    collectif: 'Collectif',
    autre: 'Autre',
  },
  remuneration: {
    paye: 'Payé',
    cachet: 'Au cachet',
    benevole: 'Bénévole',
  },
  toutes: 'Tout',
  filtreMots: 'Mots-clés',
  filtreVille: 'Ville',
  filtreBenevole: 'Bénévolat seulement',
  nOffres: (n) => (n === 0 ? 'Aucune offre' : `${n} offre${n > 1 ? 's' : ''}`),
  nProfils: (n) => (n === 0 ? 'Aucun profil' : `${n} profil${n > 1 ? 's' : ''}`),
  aucuneOffre: 'Aucune offre ne correspond pour l’instant. Les salles publient ici dès qu’elles cherchent.',
  aucunProfil: 'Aucun profil ne correspond pour l’instant.',
  publieeLe: (d) => `Publiée le ${d}`,
  jusquAu: (d) => `jusqu’au ${d}`,
  postuler: 'Postuler',
  contacter: 'Contacter',
  ouvertBenevolat: 'Ouvert au bénévolat',
  disponibilites: 'Disponibilités',
  experience: 'Expérience',
  liens: 'Liens',
  voirPlus: 'Lire la suite',
  voirMoins: 'Replier',
  masquer: 'Masquer',
  retablir: 'Rétablir',
  profilsPrives: 'Les profils ne sont visibles que des membres connectés. Ils ne sont jamais indexés par les moteurs de recherche.',
  connexionRequise: 'Connectez-vous pour voir les profils, publier une offre ou déposer le vôtre.',
  seConnecter: 'Se connecter',
  baseIndisponible: 'Cette section n’est pas disponible sur cette version du site.',
  erreurLecture: 'Lecture impossible. Réessayez dans un instant.',
  chargement: 'Chargement…',
  offreIntro: 'Vous publiez au nom d’une salle, d’un club, d’un festival ou d’un collectif. L’offre est en ligne tout de suite et disparaît seule à la date choisie.',
  champOrganisation: 'Salle, festival ou collectif',
  champTypeOrg: 'Type',
  champPoste: 'Poste',
  champCategorie: 'Catégorie',
  champRemuneration: 'Rémunération',
  champVille: 'Ville',
  champDescription: 'Description : horaires, tâches, ce que vous offrez',
  champContact: 'Comment postuler',
  aideContact: 'Un courriel, un lien, un téléphone ou un compte Instagram (@nom). Il sera affiché publiquement.',
  champDuree: 'En ligne pendant',
  nJours: (n) => `${n} jours`,
  publier: 'Publier l’offre',
  publication: 'Publication…',
  offrePubliee: 'Offre publiée.',
  erreurEcriture: 'Enregistrement impossible. Vérifiez les champs et réessayez.',
  mesOffres: 'Mes offres',
  retirer: 'Retirer',
  expiree: 'expirée',
  masqueeParModeration: 'masquée par la modération',
  profilIntro: 'Bar, technique, porte, production, logistique, bénévolat ou scène : votre profil apparaît dans la banque que consultent les salles, les festivals et les producteurs. Seuls les membres connectés le voient, et vous pouvez le cacher ou le retirer à tout moment.',
  champNom: 'Nom',
  champAccroche: 'En une ligne',
  aideAccroche: 'Par exemple : technicienne son, 6 ans en salle, permis de conduire.',
  champCategories: 'Ce que vous faites',
  champBenevole: 'Ouvert au bénévolat',
  champDisponibilites: 'Disponibilités',
  champExperience: 'Expérience (votre CV)',
  aideExperience: 'Les lieux, les années, les tâches. Pas d’adresse ni de date de naissance.',
  champLiens: 'Liens',
  aideLiens: 'CV en PDF, LinkedIn, portfolio, SoundCloud : des liens https, séparés par des espaces.',
  aideContactProfil: 'Un courriel, un lien, un téléphone ou un compte Instagram (@nom). Visible des membres connectés.',
  champVisible: 'Visible dans la banque de profils',
  enregistrer: 'Enregistrer mon profil',
  enregistrement: 'Enregistrement…',
  profilEnregistre: 'Profil enregistré.',
  retirerProfil: 'Retirer mon profil',
  profilRetire: 'Profil retiré.',
  categoriesRequises: 'Choisissez au moins une catégorie.',
  mettreAJourLe: (d) => `Mis à jour le ${d}`,
  voirOffre: (source) => `Voir l’offre sur ${source}`,
  admin: {
    onglet: 'Emplois',
    resume: (o, c) =>
      `Depuis ta dernière visite : ${o} nouvelle${o > 1 ? 's' : ''} offre${o > 1 ? 's' : ''} et ${c} nouveau${c > 1 ? 'x' : ''} CV.`,
    rienDeNeuf: 'Rien de neuf depuis ta dernière visite.',
    offresTitre: (n) => `Offres publiées par les membres (${n})`,
    cvTitre: (n) => `CV déposés (${n})`,
    aucune: 'Rien pour l’instant.',
    nouveau: 'nouveau',
    masquee: 'masquée',
    cache: 'caché par son auteur',
    expiree: 'expirée',
    moissonTitre: 'Offres repérées automatiquement',
    moissonEtat: (n, d) => `${n} offre${n > 1 ? 's' : ''} au Québec${d ? `, dernière moisson le ${d}` : ''}. Toutes les 6 heures, gratuit.`,
    moissonPannes: (n) => `${n} source${n > 1 ? 's' : ''} en panne à la dernière moisson.`,
    moissonAide: 'Pour relancer tout de suite : onglet Refresh, case Offres d’emploi (Québec).',
    courriel: 'Tu reçois aussi un courriel à chaque offre publiée et à chaque CV déposé.',
  },
  menuPublier: 'Publier une offre d’emploi',
  menuCv: 'Déposer mon CV',
  ongletProfilSonaa: 'Emploi',
  moissonNote: (n, d) =>
    `${n} offre${n > 1 ? 's' : ''} de la scène, du son et de la nuit repérée${n > 1 ? 's' : ''} automatiquement au Québec${d ? `, mise${n > 1 ? 's' : ''} à jour le ${d}` : ''}. On postule directement sur la source.`,
};

export const EMPLOIS_EN: TexteEmplois = {
  titre: 'Jobs',
  lede: 'Venues, clubs and festivals are looking for people: bar, sound, lighting, door, production, logistics, DJs, volunteers. Every events trade can leave a profile here.',
  menu: 'Jobs',
  ongletOffres: 'Jobs',
  ongletProfils: 'Profiles',
  ongletPublier: 'Post a job',
  ongletMonProfil: 'My resume',
  categorie: {
    bar: 'Bar',
    dj: 'DJ and music',
    technique: 'Sound, light, tech',
    service: 'Floor and front of house',
    securite: 'Security and door',
    production: 'Production and booking',
    communication: 'Communications and visuals',
    autre: 'Other',
  },
  metier: {
    barman: 'Bartender',
    barback: 'Barback',
    serveur: 'Table service',
    dj: 'DJ',
    musicien: 'Musician',
    vj: 'VJ',
    son: 'Sound',
    lumiere: 'Lighting',
    video: 'Video, projection',
    regie: 'Stage management',
    backline: 'Backline',
    greeur: 'Rigging',
    scene: 'Stagehand, stage build',
    accueil: 'Front of house',
    billetterie: 'Box office',
    vestiaire: 'Coat check',
    placier: 'Usher',
    plonge: 'Dishwashing, helper',
    portier: 'Door',
    securite: 'Security',
    secours: 'First aid',
    production: 'Production',
    regieGenerale: 'Production management',
    booking: 'Booking, programming',
    logistique: 'Logistics',
    tournee: 'Tour management',
    decor: 'Set design',
    coordBenevoles: 'Volunteer coordination',
    photo: 'Photography',
    captation: 'Video capture',
    graphisme: 'Graphic design',
    reseaux: 'Social media',
    promotion: 'Promotion, street team',
    montage: 'Load-in and load-out',
    runner: 'Runner, driver',
    cuisine: 'Kitchen, catering',
    entretien: 'Cleaning',
    benevole: 'Volunteering',
  },
  champMetiers: 'Your trades',
  aideMetiers: 'Tick everything you can do. Venues and festivals search by trade.',
  aideNom: 'Your name, or your stage name if you have one.',
  typeOrg: {
    club: 'Club',
    salle: 'Venue',
    festival: 'Festival',
    bar: 'Bar',
    collectif: 'Collective',
    autre: 'Other',
  },
  remuneration: {
    paye: 'Paid',
    cachet: 'Per gig',
    benevole: 'Volunteer',
  },
  toutes: 'All',
  filtreMots: 'Keywords',
  filtreVille: 'City',
  filtreBenevole: 'Volunteering only',
  nOffres: (n) => (n === 0 ? 'No jobs' : `${n} job${n === 1 ? '' : 's'}`),
  nProfils: (n) => (n === 0 ? 'No profiles' : `${n} profile${n === 1 ? '' : 's'}`),
  aucuneOffre: 'No matching job yet. Venues post here as soon as they are hiring.',
  aucunProfil: 'No matching profile yet.',
  publieeLe: (d) => `Posted ${d}`,
  jusquAu: (d) => `until ${d}`,
  postuler: 'Apply',
  contacter: 'Contact',
  ouvertBenevolat: 'Open to volunteering',
  disponibilites: 'Availability',
  experience: 'Experience',
  liens: 'Links',
  voirPlus: 'Read more',
  voirMoins: 'Collapse',
  masquer: 'Hide',
  retablir: 'Restore',
  profilsPrives: 'Profiles are only visible to signed-in members. They are never indexed by search engines.',
  connexionRequise: 'Sign in to browse profiles, post a job or leave your own.',
  seConnecter: 'Sign in',
  baseIndisponible: 'This section is not available on this version of the site.',
  erreurLecture: 'Could not load. Try again in a moment.',
  chargement: 'Loading…',
  offreIntro: 'You post on behalf of a venue, club, festival or collective. The job goes live right away and disappears on its own at the chosen date.',
  champOrganisation: 'Venue, festival or collective',
  champTypeOrg: 'Type',
  champPoste: 'Position',
  champCategorie: 'Category',
  champRemuneration: 'Pay',
  champVille: 'City',
  champDescription: 'Description: hours, tasks, what you offer',
  champContact: 'How to apply',
  aideContact: 'An email, a link, a phone number or an Instagram handle (@name). It will be shown publicly.',
  champDuree: 'Online for',
  nJours: (n) => `${n} days`,
  publier: 'Post the job',
  publication: 'Posting…',
  offrePubliee: 'Job posted.',
  erreurEcriture: 'Could not save. Check the fields and try again.',
  mesOffres: 'My jobs',
  retirer: 'Remove',
  expiree: 'expired',
  masqueeParModeration: 'hidden by moderation',
  profilIntro: 'Bar, tech, door, production, logistics, volunteering or stage: your profile appears in the bank that venues, festivals and producers browse. Only signed-in members see it, and you can hide or remove it at any time.',
  champNom: 'Name',
  champAccroche: 'In one line',
  aideAccroche: 'For example: sound tech, 6 years in venues, driver’s licence.',
  champCategories: 'What you do',
  champBenevole: 'Open to volunteering',
  champDisponibilites: 'Availability',
  champExperience: 'Experience (your resume)',
  aideExperience: 'Places, years, tasks. No home address or date of birth.',
  champLiens: 'Links',
  aideLiens: 'PDF resume, LinkedIn, portfolio, SoundCloud: https links, separated by spaces.',
  aideContactProfil: 'An email, a link, a phone number or an Instagram handle (@name). Visible to signed-in members.',
  champVisible: 'Visible in the profile bank',
  enregistrer: 'Save my profile',
  enregistrement: 'Saving…',
  profilEnregistre: 'Profile saved.',
  retirerProfil: 'Remove my profile',
  profilRetire: 'Profile removed.',
  categoriesRequises: 'Pick at least one category.',
  mettreAJourLe: (d) => `Updated ${d}`,
  voirOffre: (source) => `View the job on ${source}`,
  admin: {
    onglet: 'Jobs',
    resume: (o, c) => `Since your last visit: ${o} new job${o === 1 ? '' : 's'} and ${c} new resume${c === 1 ? '' : 's'}.`,
    rienDeNeuf: 'Nothing new since your last visit.',
    offresTitre: (n) => `Jobs posted by members (${n})`,
    cvTitre: (n) => `Resumes (${n})`,
    aucune: 'Nothing yet.',
    nouveau: 'new',
    masquee: 'hidden',
    cache: 'hidden by its author',
    expiree: 'expired',
    moissonTitre: 'Jobs found automatically',
    moissonEtat: (n, d) => `${n} job${n === 1 ? '' : 's'} in Quebec${d ? `, last run ${d}` : ''}. Every 6 hours, free.`,
    moissonPannes: (n) => `${n} source${n === 1 ? '' : 's'} failed on the last run.`,
    moissonAide: 'To run it now: Refresh tab, Jobs (Quebec) box.',
    courriel: 'You also get an email for every job posted and every resume added.',
  },
  menuPublier: 'Post a job',
  menuCv: 'Add my resume',
  ongletProfilSonaa: 'Jobs',
  moissonNote: (n, d) =>
    `${n} stage, sound and nightlife job${n === 1 ? '' : 's'} found automatically in Quebec${d ? `, updated ${d}` : ''}. Apply directly on the source.`,
};
