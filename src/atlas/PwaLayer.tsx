/* Ce que la PWA ajoute à l'écran : trois bandeaux, jamais plus d'un à la fois.

   1. Réseau absent, le plus urgent, parce qu'il explique pourquoi la
      lecture ne démarre pas. Il reste tant que la connexion manque.
   2. Nouvelle version, proposée, jamais imposée.
   3. Installation, à la deuxième visite seulement, refusable une fois pour
      toutes.

   L'ordre est une priorité, pas un empilement : trois bandeaux superposés
   sur un téléphone, c'est l'atlas qui disparaît. */

import { useEffect, useRef, useState } from 'react';
import {
  appliquerLaMiseAJour,
  dejaInstallee,
  estIOS,
  installationRefusee,
  memoriserLeRefus,
  nombreDeVisites,
  surEtatDuReseau,
  surMiseAJour,
} from '../lib/pwa.ts';
import { etatDeLectureSet } from '../lib/lecture-set.ts';
import './pwa.css';
import { t } from '../langue/langue.ts';

/* ═══ LA MISE A JOUR SE FAIT TOUTE SEULE, AU MOMENT OU ELLE NE DERANGE PAS ═══
 *
 * Avant le lancement a Montreal (Mika, 8 septembre 2026) : un visiteur
 * gardait l'ancienne version tant qu'il ne cliquait pas « Mettre a jour »,
 * et on jugeait des corrections sur des pages jamais rechargees. Mais on ne
 * veut pas non plus remplacer le code sous les pieds de quelqu'un qui lit
 * ou qui ecoute.
 *
 * La regle : des qu'une version attend, on l'applique AU PROCHAIN MOMENT
 * CREUX, c'est-a-dire quand la page change (l'ecran va se redessiner de
 * toute facon) ou quand l'onglet passe en arriere-plan (personne ne
 * regarde), et JAMAIS pendant qu'un son joue, un set comme une video. Si
 * aucun moment creux ne vient en une demi-heure, le bandeau d'avant
 * reapparait, et la personne decide. */
//ms comment : Time before the update is offered again, in milliseconds
const REPOUSSER_MS = 30 * 60 * 1000;

/* LE MINI LECTEUR DIT S'IL JOUE, sur toutes les pages. On lisait la barre de
   Parcourir, qui ne voyait la musique que sur les pages de styles, et qui est
   partie le 30 septembre 2026 : le mini lecteur porte maintenant
   `data-joue`, pour un set comme pour un morceau de style. */
//ms comment : Whether a sound is playing
const sonEnCours = (): boolean =>
  etatDeLectureSet().joue || document.querySelector('.mini[data-joue="true"]') !== null;

/** L'événement Chrome, absent des types du DOM. */
//ms comment : The signal of Chrome that offers to install the site
interface EvenementInstallation extends Event {
  //ms comment : Shows the question of Chrome
  prompt: () => Promise<void>;
  //ms comment : Answer of the visitor
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

//ms comment : The messages about the connection, the update and the installation
export function PwaLayer() {
  //ms comment : True when there is a connection
  const [enLigne, setEnLigne] = useState(true);
  //ms comment : True when an update can be offered
  const [majPrete, setMajPrete] = useState(false);
  /* « Plus tard » veut dire plus tard, pas jamais. Voir REPOUSSER_MS. */
  //ms comment : Clock of "later"
  const repousse = useRef<number | null>(null);
  //ms comment : Which invitation to install is shown
  const [invite, setInvite] = useState<'non' | 'navigateur' | 'ios'>('non');
  //ms comment : The signal kept from Chrome
  const [evenement, setEvenement] = useState<EvenementInstallation | null>(null);

  //ms comment : Follows the connection
  useEffect(() => surEtatDuReseau(setEnLigne), []);
  /* La version en attente est notee, pas encore affichee : on attend un
     moment creux (voir sonEnCours). Le bandeau ne vient qu'apres le delai. */
  //ms comment : True when a new version waits
  const [enAttente, setEnAttente] = useState(false);
  //ms comment : Listens for a new version
  useEffect(() => surMiseAJour(setEnAttente), []);
  //ms comment : Updates by itself at a quiet moment
  useEffect(() => {
    if (!enAttente) return;
    let appliquee = false;
    //ms comment : Updates if nothing plays
    const tenter = (): void => {
      if (appliquee || sonEnCours()) return;
      appliquee = true;
      void appliquerLaMiseAJour();
    };
    //ms comment : Updates when the page is hidden
    const surVisibilite = (): void => {
      if (document.hidden) tenter();
    };
    /* DES QU'ELLE EST LA, SI RIEN NE JOUE. Alexandre, le 14 septembre 2026,
       a teste une correction publiee dix minutes plus tot sur une version
       qui ne l'avait pas : la nouvelle attendait un changement de page qui
       n'est jamais venu. Une version qui attend est une version qu'on ne
       livre pas. Le rechargement coute une seconde, au chargement, quand
       personne n'ecoute encore. */
    tenter();
    window.addEventListener('hashchange', tenter);
    document.addEventListener('visibilitychange', surVisibilite);
    const bandeau = window.setTimeout(() => setMajPrete(true), REPOUSSER_MS);
    return () => {
      window.removeEventListener('hashchange', tenter);
      document.removeEventListener('visibilitychange', surVisibilite);
      window.clearTimeout(bandeau);
    };
  }, [enAttente]);

  /* ═══ « PLUS TARD » NE DOIT PAS VOULOIR DIRE « JAMAIS » ═══
   *
   * Le bouton posait simplement `majPrete` a faux, et la banniere ne
   * revenait plus : `onNeedRefresh` ne se declenche qu'une fois par version.
   * Quelqu'un qui repousse une fois reste donc sur son ancienne version tant
   * qu'il ne recharge pas la page, ce qui peut durer des jours sur un onglet
   * laisse ouvert.
   *
   * CE N'EST PAS UN DEFAUT THEORIQUE. Mika a signale que la recherche ne
   * rendait qu'un resultat pour « daome » alors qu'il y en a douze. Le code
   * etait juste et deploye : son navigateur servait la version d'avant. On a
   * cherche un defaut qui n'existait plus.
   *
   * On garde le principe qui a fait choisir `prompt` plutot que
   * `autoUpdate` : on ne remplace pas le code sous les pieds de quelqu'un
   * qui lit une fiche ou ecoute un set. Mais on redemande au bout d'une
   * demi-heure. */

  //ms comment : Offers the update again later
  const repousser = (): void => {
    setMajPrete(false);
    if (repousse.current !== null) window.clearTimeout(repousse.current);
    repousse.current = window.setTimeout(() => setMajPrete(true), REPOUSSER_MS);
  };

  //ms comment : Stops the clock at the end
  useEffect(
    () => () => {
      if (repousse.current !== null) window.clearTimeout(repousse.current);
    },
    []
  );

  /* L'invite d'installation. Conditions cumulatives : deuxième visite au
     moins, pas déjà installée, pas déjà refusée. */
  //ms comment : Decides whether to invite the visitor to install
  useEffect(() => {
    if (dejaInstallee() || installationRefusee() || nombreDeVisites() < 2) return;

    if (estIOS()) {
      /* Safari n'expose aucun événement d'installation : sur iOS, ajouter à
         l'écran d'accueil est un geste manuel. Expliquer ce geste est tout
         ce qu'on peut faire, et c'est mieux que se taire. */
      setInvite('ios');
      return;
    }

    //ms comment : Keeps the signal of Chrome for our own button
    const capter = (e: Event) => {
      e.preventDefault(); // sinon Chrome affiche sa propre barre, en double
      setEvenement(e as EvenementInstallation);
      setInvite('navigateur');
    };
    window.addEventListener('beforeinstallprompt', capter);
    return () => window.removeEventListener('beforeinstallprompt', capter);
  }, []);

  //ms comment : Notes that the visitor does not want it
  function refuser() {
    memoriserLeRefus();
    setInvite('non');
  }

  //ms comment : Installs the site
  async function installer() {
    if (!evenement) return;
    await evenement.prompt();
    await evenement.userChoice;
    /* Quel que soit le choix, on ne redemande pas : accepté, l'invite n'a
       plus lieu d'être ; refusé, insister serait du harcèlement. */
    memoriserLeRefus();
    setInvite('non');
  }

  if (!enLigne) {
    return (
      <div className="pwa-bandeau pwa-bandeau-alerte" role="status">
        <p>
          <strong>Hors ligne.</strong> L&apos;atlas, les fiches et les listes restent
          consultables. L&apos;écoute, elle, a besoin du réseau : les tracks sont jouées par
          le lecteur YouTube et ne sont pas stockées ici.
        </p>
      </div>
    );
  }

  if (majPrete) {
    return (
      <div className="pwa-bandeau" role="status">
        <p>{t.nouvelleVersionPrete}</p>
        <span className="pwa-actions">
          <button className="pwa-bouton-principal" onClick={() => void appliquerLaMiseAJour()}>
            {t.mettreAJour}
          </button>
          <button className="pwa-bouton" onClick={repousser}>
            {t.plusTard}
          </button>
        </span>
      </div>
    );
  }

  if (invite === 'navigateur') {
    return (
      <div className="pwa-bandeau" role="status">
        <p>{t.installerSonaa}</p>
        <span className="pwa-actions">
          <button className="pwa-bouton-principal" onClick={() => void installer()}>
            Installer
          </button>
          <button className="pwa-bouton" onClick={refuser}>
            Non merci
          </button>
        </span>
      </div>
    );
  }

  if (invite === 'ios') {
    return (
      <div className="pwa-bandeau pwa-bandeau-ios" role="status">
        <p>
          {/* LA PHRASE ETAIT EN FRANCAIS SOUS UNE INTERFACE ANGLAISE, avec
              un seul mot traduit au milieu : « Pour garder SONAA ... puis On
              the home screen ». Le controle de langue ne l'a pas vue parce
              qu'elle est coupee par une icone et une mise en gras : aucun
              morceau ne forme une coulee entiere entre deux balises. Elle est
              donc en trois fragments du dictionnaire, dans le meme ordre dans
              les deux langues. */}
          {t.installerIosAvant}{' '}
          <span className="pwa-geste" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M12 2 8.5 5.5l1.4 1.4L11 5.8V15h2V5.8l1.1 1.1 1.4-1.4L12 2Z" />
              <path d="M5 11v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9h-2v9H7v-9H5Z" />
            </svg>
          </span>
          <span className="pwa-geste-mot">{t.partager}</span> {t.installerIosApres}{' '}
          <strong>{t.surEcranAccueil}</strong>.
        </p>
        <span className="pwa-actions">
          <button className="pwa-bouton" onClick={refuser}>
            {t.compris}
          </button>
        </span>
      </div>
    );
  }

  return null;
}
