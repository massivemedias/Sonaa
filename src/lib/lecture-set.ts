/* UN SEUL SON DE SET POUR TOUT LE SITE, ET IL SURVIT AUX PAGES.
 *
 * ═══ POURQUOI CE N'EST PLUS DANS LE COMPOSANT ═══
 *
 * Le lecteur d'un set portait sa propre balise audio. Elle vivait et mourait
 * avec lui : ouvrir un autre onglet du site demontait la page des sons, donc
 * la balise, donc le son. Mesure le 7 septembre 2026 : quitter Sons coupait
 * l'ecoute, a chaque fois. Sur un site qui veut qu'on ECOUTE en regardant le
 * calendrier ou les styles, c'est le defaut qui compte le plus.
 *
 * La balise vit donc ici, une fois, hors de React. Les composants la
 * regardent et la commandent, ils ne la possedent pas. C'est ce qui permet
 * a la barre du bas d'afficher ce qui joue depuis n'importe quelle page.
 *
 * ═══ DEUX LECTEURS, JAMAIS DEUX SONS ═══
 *
 * Le site a aussi un lecteur YouTube, pour les morceaux des genres. Tant que
 * le son des sets mourait avec sa page, les deux ne pouvaient pas se
 * superposer : c'etait garanti par les routes. Ce n'est plus le cas. Ils
 * s'annoncent donc l'un a l'autre par un evenement de fenetre, et chacun se
 * tait quand l'autre demarre. Une seule regle, dans les deux sens.
 */

import { useSyncExternalStore } from 'react';
import { compterEcoute, urlAudio, urlAvatar, urlPochette, type SetDJ } from './sets.ts';
import { mesurerEcoute } from './mesure.ts';

/* 'demo' : le lecteur des demos pour les labels (DemoLecteur.tsx), depuis
   le 12 decembre 2026. */
//ms comment : Players that can make sound on the site
export type SourceDeLecture = 'set' | 'youtube' | 'demo' | 'rtfm';

/** L'evenement par lequel un lecteur annonce qu'il vient de demarrer. */
//ms comment : Event sent when a player starts
export const EVENEMENT_LECTURE = 'sonaa:lecture';

//ms comment : Says that a player starts
export function annoncerLecture(source: SourceDeLecture): void {
  window.dispatchEvent(new CustomEvent<SourceDeLecture>(EVENEMENT_LECTURE, { detail: source }));
}

/** Appelle `quoi` quand une AUTRE source demarre. Rend la fonction de retrait. */
//ms comment : Does something when another player starts
export function quandLAutreDemarre(moi: SourceDeLecture, quoi: () => void): () => void {
  //ms comment : Reads the event
  const h = (e: Event): void => {
    const source = (e as CustomEvent<SourceDeLecture>).detail;
    if (source !== moi) quoi();
  };
  window.addEventListener(EVENEMENT_LECTURE, h);
  return () => window.removeEventListener(EVENEMENT_LECTURE, h);
}

//ms comment : What the mix player is doing
export interface EtatLectureSet {
  //ms comment : The mixtape
  readonly set: SetDJ | null;
  //ms comment : True while it plays
  readonly joue: boolean;
  //ms comment : Second that is heard
  readonly position: number;
  //ms comment : Duration
  readonly duree: number;
  //ms comment : Error message, if any
  readonly erreur: boolean;
}

//ms comment : State when nothing plays
const REPOS: EtatLectureSet = { set: null, joue: false, position: 0, duree: 0, erreur: false };

//ms comment : Current state
let etat: EtatLectureSet = REPOS;
//ms comment : The sound element
let audio: HTMLAudioElement | null = null;
//ms comment : Parts of the site that follow the player
const abonnes = new Set<() => void>();
/** Les sets deja comptes comme ecoutes dans cette session : une ecoute par
    set, pas une par appui sur lecture. */
//ms comment : Mixes already counted as played in this visit
const comptes = new Set<string>();

//ms comment : Changes the state and tells everybody
function publier(suivant: EtatLectureSet): void {
  const changeDeJeu = suivant.joue !== etat.joue || (suivant.set?.id ?? null) !== (etat.set?.id ?? null);
  etat = suivant;
  for (const f of abonnes) f();
  if (changeDeJeu) direAuSysteme();
}

/* ═══ CE QUE LE SYSTEME AFFICHE : ecran verrouille, centre de controle ═══
   Mika, le 23 septembre 2026 : « pour que les controles systeme et l'ecran
   verrouille pilotent la lecture ». Le set est le seul son du site qui joue
   dans une balise audio native, donc le seul qui continue quand le telephone
   se verrouille ; sans metadonnees il s'y affichait comme « sonaa.ca ». */
//ms comment : Shows the mix on the locked screen
function direAuSysteme(): void {
  const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined;
  if (!ms) return;
  const set = etat.set;
  if (!set) {
    ms.metadata = null;
    ms.playbackState = 'none';
    return;
  }
  if (typeof MediaMetadata === 'function') {
    const image = urlPochette(set.cover_path) ?? urlAvatar(set.artiste_avatar);
    ms.metadata = new MediaMetadata({
      title: set.titre,
      artist: set.artiste_nom ?? '',
      album: 'SONAA',
      artwork: image ? [{ src: image, sizes: '512x512' }] : [],
    });
  }
  ms.playbackState = etat.joue ? 'playing' : 'paused';
}

/* LES GESTES DU SYSTEME, POSES UNE FOIS avec la balise. Une action que ce
   navigateur ne connait pas leve : on l'ignore et on garde les autres. */
//ms comment : Links the buttons of the system to the player
function poserLesGestes(): void {
  const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined;
  if (!ms) return;
  //ms comment : Links one button
  const poser = (action: MediaSessionAction, h: MediaSessionActionHandler): void => {
    try {
      ms.setActionHandler(action, h);
    } catch {
      /* action inconnue ici */
    }
  };
  poser('play', () => basculerLeSet());
  poser('pause', () => basculerLeSet());
  poser('stop', () => arreterLeSet());
  poser('seekbackward', (d) => chercherDansLeSet(etat.position - (d.seekOffset ?? 10)));
  poser('seekforward', (d) => chercherDansLeSet(etat.position + (d.seekOffset ?? 10)));
  poser('seekto', (d) => {
    if (typeof d.seekTime === 'number') chercherDansLeSet(d.seekTime);
  });
}

/* LE TEMPS REELLEMENT ECOUTE, pour les statistiques de l'artiste (voir
   lib/mesure.ts). On additionne les petits pas de la lecture, jamais les
   sauts : chercher a une heure du debut n'est pas avoir ecoute une heure.
   L'envoi part toutes les trente secondes d'ecoute, a la pause, a la fin,
   et quand l'onglet se cache. */
//ms comment : Seconds really heard since the last sending
let ecouteAccumulee = 0;
//ms comment : Last second seen
let dernierInstant: number | null = null;
//ms comment : Sends the seconds heard
function envoyerLEcoute(): void {
  const id = etat.set?.id;
  if (id && ecouteAccumulee >= 1) mesurerEcoute(id, ecouteAccumulee);
  ecouteAccumulee = 0;
}

/** La balise, creee au premier besoin et jamais detruite. */
//ms comment : The sound element, made when needed
function balise(): HTMLAudioElement {
  if (audio) return audio;
  const a = new Audio();
  a.preload = 'metadata';
  a.addEventListener('timeupdate', () => {
    if (!a.paused && dernierInstant !== null) {
      const pas = a.currentTime - dernierInstant;
      if (pas > 0 && pas < 2) ecouteAccumulee += pas;
      if (ecouteAccumulee >= 30) envoyerLEcoute();
    }
    dernierInstant = a.currentTime;
  });
  a.addEventListener('seeked', () => {
    dernierInstant = a.currentTime;
  });
  a.addEventListener('pause', envoyerLEcoute);
  a.addEventListener('ended', envoyerLEcoute);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') envoyerLEcoute();
  });
  a.addEventListener('timeupdate', () => publier({ ...etat, position: a.currentTime }));
  //ms comment : Reads the length of the mix
  const surDuree = (): void => {
    if (Number.isFinite(a.duration)) publier({ ...etat, duree: a.duration });
  };
  a.addEventListener('loadedmetadata', surDuree);
  a.addEventListener('durationchange', surDuree);
  a.addEventListener('play', () => publier({ ...etat, joue: true, erreur: false }));
  a.addEventListener('pause', () => publier({ ...etat, joue: false }));
  a.addEventListener('ended', () => publier({ ...etat, joue: false, position: 0 }));
  a.addEventListener('error', () => publier({ ...etat, joue: false, erreur: true }));
  /* L'ETAT SUIT L'ELEMENT, IL NE LE DEVANCE PAS : `joue` ne passe a vrai que
     sur l'evenement `play`. Afficher Pause avant que le son ait demarre
     faisait envoyer une pause au moment ou le geste allait debloquer. */
  quandLAutreDemarre('set', () => a.pause());
  poserLesGestes();
  audio = a;
  return a;
}

/** Charge ce set s'il n'est pas deja celui de la balise, et le lance. */
//ms comment : Loads a mix and plays it
export function jouerLeSet(set: SetDJ): void {
  const a = balise();
  if (etat.set?.id !== set.id) {
    /* Ce qui a ete ecoute de la precedente part avec elle. */
    envoyerLEcoute();
    dernierInstant = null;
    /* L'AAC QUAND IL EXISTE, LE WAV SINON. Mika, le 24 septembre 2026 : un
       set d'une heure passe de 600 Mo a 85. Le WAV reste le master et son
       adresse ne change pas. */
    a.src = urlAudio(set.audio_aac_path ?? set.audio_path);
    publier({ set, joue: false, position: 0, duree: set.duree_s ?? 0, erreur: false });
  }
  void a.play().then(
    () => annoncerLecture('set'),
    () => publier({ ...etat, joue: false, erreur: true })
  );
  if (!comptes.has(set.id)) {
    comptes.add(set.id);
    void compterEcoute(set.id);
  }
}

/** Lecture ou pause sur le set en cours. Sans set en cours, ne fait rien. */
//ms comment : Plays or pauses
export function basculerLeSet(): void {
  const a = audio;
  if (!a || !etat.set) return;
  if (a.paused) {
    void a.play().then(
      () => annoncerLecture('set'),
      () => publier({ ...etat, joue: false, erreur: true })
    );
  } else a.pause();
}

/** Se place a `secondes` dans le set en cours. */
//ms comment : Goes to a second
export function chercherDansLeSet(secondes: number): void {
  const a = audio;
  if (!a || !etat.set) return;
  const cible = Math.max(0, Math.min(etat.duree || secondes, secondes));
  a.currentTime = cible;
  publier({ ...etat, position: cible });
}

/** Arrete tout et oublie le set : la barre du bas disparait. */
//ms comment : Stops everything and forgets the mix
export function arreterLeSet(): void {
  const a = audio;
  if (a) {
    a.pause();
    a.removeAttribute('src');
    a.load();
  }
  publier(REPOS);
}

//ms comment : The current state
export function etatDeLectureSet(): EtatLectureSet {
  return etat;
}

//ms comment : Follows the player, and returns how to stop
function sAbonner(f: () => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

/** L'etat du lecteur, pour un composant. Se met a jour a chaque tic. */
//ms comment : State of the player, for a component
export function useLectureSet(): EtatLectureSet {
  return useSyncExternalStore(sAbonner, etatDeLectureSet, etatDeLectureSet);
}

/** Pour les tests seulement : remet la balise et l'etat a zero. */
//ms comment : Starts from nothing again, for the tests
export function reinitialiserPourTests(): void {
  audio = null;
  etat = REPOS;
  abonnes.clear();
  comptes.clear();
}
