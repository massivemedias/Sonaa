/* Route #/profil : qui je suis, et ce que je depose.

   CE LIEN ETAIT MORT. Le menu du compte proposait « Profil » depuis
   longtemps et pointait vers #/profil, une route que main.tsx ne connaissait
   pas : le clic ramenait sur la carte, sans un mot. La page manquait, pas le
   lien.

   ELLE FAIT DEUX CHOSES, ET C'EST VOULU QU'ELLES SOIENT SUR LE MEME ECRAN.
   L'identite publique (un nom, une photo) et le depot d'un set sont
   inseparables : un set sans nom d'artiste s'affiche « sans nom » sur la
   page publique, ce qui se voit et se repare tout de suite si les deux
   formulaires se touchent.

   ═══ LA REFONTE DU 18 OCTOBRE 2026 ═══ Mika : « fais une meilleure
   interface pour les profils et leurs mises a jour ». La page s'ouvre sur un
   en-tete : le portrait en grand (on y depose la photo), le nom, la ville, le
   nombre de mixtapes et d'ecoutes, et le lien vers la page publique. Les
   onglets sont des pastilles, et chaque bloc est une carte. Le depot d'une
   mixtape dit la regle du site : la musique electronique seulement, au
   moins un style de l'atlas, faute de quoi le set est supprime (un set de
   trap y avait ete depose le 17 octobre). */

import { useCallback, useEffect, useState } from 'react';
import { contributionsActives, supabase } from '../lib/supabase.ts';
import {
  PHOTO_SOURCE_MAX,
  FORMATS_AUDIO,
  FORMATS_IMAGE,
  GENRES_MAX,
  MO_PAR_MINUTE_FLAC,
  MO_PAR_MINUTE_WAV,
  estAudioAccepte,
  estSansPerte,
  estSansPerteIllisible,
  TAILLE_MAX,
  basculerPublication,
  calculerOnde,
  compresserPochette,
  creerSet,
  deposerPochette,
  urlPochette,
  deposerAudio,
  alleger,
  deposerAvatar,
  deposerBanniere,
  enregistrerArtiste,
  mesMixtapes,
  mesurerDuree,
  mmss,
  monArtiste,
  monStockage,
  supprimerSet,
  urlAvatar,
  type Artiste,
  type Nature,
  type Stockage,
  type SetDJ,
} from '../lib/sets.ts';
import { LecteurSet } from './LecteurSet.tsx';
import { adresseCourte, adresseDuReseau, RESEAUX } from '../lib/reseaux.ts';
import { ZoneDepot } from './ZoneDepot.tsx';
import { ChampPochette } from '../pochette/ChampPochette.tsx';
import { ChoixDuSon } from './ChoixDuSon.tsx';
import { ChoixStyles } from './ChoixStyles.tsx';
import { StatsArtiste } from './Statistiques.tsx';
import { ModifierSet } from './ModifierSet.tsx';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { EnTeteSite } from './EnTeteSite.tsx';
import { SelecteurVille } from './SelecteurVille.tsx';
import { MesSoirees } from './MesSoirees.tsx';
import {
  enregistrerVilleDattache,
  toutesLesVilles,
  villeDattache,
} from '../lib/villes.ts';
import type { Ville } from '../lib/ville-active.ts';
import { suisJeModerateur } from '../lib/proposals.ts';
import { PiedDePage } from './PiedDePage.tsx';
import { Motif } from '../studio/Motifs.tsx';

import { t } from '../langue/langue.ts';
import { FaIcon } from './FaIcon.tsx';
import { faHeadphones, faCalendarPlus, faChartColumn, faUser } from '@fortawesome/free-solid-svg-icons';
import '../studio/affiches.css';
import '../design/formulaire-retro.css';
import './credits.css';
import './sets.css';
import './profil.css';
/* le bouton « Se connecter » porte le style des boutons principaux */
import './contribute.css';

/* « 1024,0 Mo » est une facon de compter, pas une facon de lire. Au-dela du
   millier on passe au gigaoctet, comme le fait n'importe quel systeme. */
//ms comment : Writes a size in megabytes or gigabytes
const mo = (o: number): string => {
  const m = o / (1024 * 1024);
  return m >= 1000 ? `${(m / 1024).toFixed(m / 1024 < 10 ? 1 : 0)} ${t.uniteGo}` : `${m.toFixed(1)} ${t.uniteMo}`;
};

//ms comment : Where the sending is
type Etape = 'repos' | 'onde' | 'envoi' | 'ligne';

/* ═══ LE PROFIL A UN MENU, PARCE QU'IL PORTAIT SIX BLOCS A LA FILE ═══

   Identite, ville, soirees, panneau des moderateurs, depot d'un set, mes
   sets : une seule page qui defilait sur trois ecrans, et Mika l'a dit le
   7 septembre 2026 : « c'est un peu trop en vrac ». Trois onglets, par ce
   qu'on vient y faire : son COMPTE (qui on est, ou on est), ses SETS, ses
   EVENEMENTS. Le panneau des moderateurs y a vecu jusqu'au 1er octobre
   2026 ; il ne vit plus que dans l'administration, et l'onglet ne garde
   pour eux qu'un lien. Voir MesSoirees.tsx. */
//ms comment : The tabs of the profile
type Onglet = 'compte' | 'sets' | 'stats' | 'evenements';

//ms comment : Tab asked by the address
const lireOnglet = (): Onglet => {
  const h = window.location.hash;
  if (h.startsWith('#/profil/sets')) return 'sets';
  if (h.startsWith('#/profil/evenements')) return 'evenements';
  if (h.startsWith('#/profil/stats')) return 'stats';
  return 'compte';
};

//ms comment : The tabs, with their names and icons
const ONGLETS = [
  { id: 'compte', label: t.ongletCompte, icone: faUser },
  { id: 'sets', label: t.ongletMixtapes, icone: faHeadphones },
  /* LES ECOUTES DE SES MIXTAPES, depuis le 27 octobre 2026 : voir
     Statistiques.tsx. */
  { id: 'stats', label: t.ongletStats, icone: faChartColumn },
  { id: 'evenements', label: t.ongletEvenements, icone: faCalendarPlus },
] as const;

//ms comment : The page of the member
export function ProfilPage() {
  //ms comment : True once everything is read
  const [pret, setPret] = useState(false);
  //ms comment : True when signed in
  const [connecte, setConnecte] = useState(false);
  //ms comment : Identifier of the member
  const [moi, setMoi] = useState<string | null>(null);
  //ms comment : Public card of the member
  const [artiste, setArtiste] = useState<Artiste | null>(null);
  //ms comment : Name typed in the form
  const [nom, setNom] = useState('');
  //ms comment : Presentation typed
  const [bio, setBio] = useState('');
  //ms comment : Path of the portrait
  const [avatarPath, setAvatarPath] = useState<string | null>(null);
  //ms comment : Message about the profile
  const [messageProfil, setMessageProfil] = useState<string | null>(null);
  /* LE LIEU PUBLIC, LA BANNIERE ET LES RESEAUX, depuis le 18 octobre 2026 :
     ce que montre la page publique, facon SoundCloud. Les reseaux se tapent
     en adresse ou en simple identifiant ; voir lib/reseaux.ts. */
  //ms comment : Place shown to everyone
  const [lieu, setLieu] = useState('');
  //ms comment : Path of the banner
  const [banniere, setBanniere] = useState<string | null>(null);
  //ms comment : Links to the networks
  const [liens, setLiens] = useState<Record<string, string>>({});
  //ms comment : Message about the networks
  const [messageReseaux, setMessageReseaux] = useState<string | null>(null);

  /* LA VILLE D'ATTACHE. C'est le SEUL endroit du site qui l'ecrit en base.
     Le calendrier, lui, ne touche qu'au stockage local et a l'adresse :
     regarder ce qui se joue a Berlin un mardi soir ne doit pas rendre
     quelqu'un berlinois dans son profil. */
  //ms comment : Cities read from the database
  const [villes, setVilles] = useState<Ville[]>([]);
  //ms comment : City of the member
  const [villeAttache, setVilleAttache] = useState<Ville | null>(null);
  //ms comment : Message about the city
  const [messageVille, setMessageVille] = useState<string | null>(null);
  /* Moderateur : l'onglet des evenements lui montre le chemin de
     l'administration. Ce n'est pas ce qui protege l'ecriture, la base s'en
     charge. */
  //ms comment : Whether the visitor is a moderator
  const [moderateur, setModerateur] = useState(false);
  /* L'onglet ouvert vit dans l'adresse (#/profil, #/profil/sets,
     #/profil/evenements) : on peut y envoyer quelqu'un, et le bouton de
     retour ramene a l'onglet precedent. */
  //ms comment : Tab open
  const [onglet, setOnglet] = useState<Onglet>(lireOnglet);
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
    const suivre = (): void => setOnglet(lireOnglet());
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  //ms comment : Mixtapes read from the database
  const [sets, setSets] = useState<SetDJ[]>([]);
  //ms comment : Sound file chosen
  const [fichier, setFichier] = useState<File | null>(null);
  //ms comment : Title typed
  const [titre, setTitre] = useState('');
  //ms comment : Description typed
  const [description, setDescription] = useState('');
  //ms comment : Where the sending is
  const [etape, setEtape] = useState<Etape>('repos');
  //ms comment : Message about the sending
  const [messageDepot, setMessageDepot] = useState<string | null>(null);
  //ms comment : Share already sent
  const [avancement, setAvancement] = useState<number | null>(null);
  //ms comment : Mix being changed
  const [enModif, setEnModif] = useState<string | null>(null);
  //ms comment : Room used and room left
  const [stockage, setStockage] = useState<Stockage | null>(null);
  //ms comment : Styles chosen
  const [genres, setGenres] = useState<string[]>([]);
  /* MORCEAU OU MIXTAPE, PUBLIC OU PRIVE, ET LES DROITS (ADR-144). La nature
     n'est pas devinee : rien n'est coche, la personne le dit. */
  //ms comment : A track or a mix, null until it is chosen
  const [nature, setNature] = useState<Nature | null>(null);
  //ms comment : True when everyone may hear it
  const [publique, setPublique] = useState(true);
  //ms comment : True when the member says the rights are theirs
  const [droits, setDroits] = useState(false);
  //ms comment : Cover chosen, with its preview and its size before
  const [pochette, setPochette] = useState<{ fichier: File; apercu: string; avant: number } | null>(null);

  //ms comment : Reads the mixes and the room left
  const recharger = useCallback(async () => {
    const [liste, place] = await Promise.all([mesMixtapes(), monStockage()]);
    setSets(liste);
    setStockage(place);
  }, []);

  //ms comment : Reads everything about the member
  useEffect(() => {
    let vivant = true;
    void (async () => {
      if (!supabase) {
        if (vivant) setPret(true);
        return;
      }
      const { data } = await supabase.auth.getUser();
      if (!vivant) return;
      const ok = Boolean(data.user);
      setConnecte(ok);
      setMoi(data.user?.id ?? null);
      if (ok) {
        const a = await monArtiste();
        if (!vivant) return;
        setArtiste(a);
        setNom(a?.nom ?? '');
        setBio(a?.bio ?? '');
        setAvatarPath(a?.avatar_path ?? null);
        setLieu(a?.lieu ?? '');
        setBanniere(a?.banniere_path ?? null);
        setLiens(Object.fromEntries(Object.entries(a?.liens ?? {}).map(([k, v]) => [k, adresseCourte(v)])));
        /* UN PORTRAIT TROP LOURD S'ALLEGE TOUT SEUL : depose avant la
           compression, il est refait en WebP de 480 px, une fois, sans rien
           demander. Voir alleger() dans lib/sets.ts. */
        if (a?.avatar_path) {
          void alleger(a.avatar_path)
            .then(async (neuf) => {
              if (!neuf || !vivant) return;
              await enregistrerArtiste({ nom: a.nom, avatar_path: neuf });
              setAvatarPath(neuf);
              window.dispatchEvent(new Event('sonaa:profil-modifie'));
            })
            .catch(() => undefined);
        }
        const [liste, idAttache, estModo] = await Promise.all([
          toutesLesVilles(),
          villeDattache(),
          suisJeModerateur(),
        ]);
        if (vivant) setModerateur(estModo);
        if (!vivant) return;
        setVilles(liste);
        setVilleAttache(liste.find((v) => v.id === idAttache) ?? null);
        await recharger();
      }
      if (vivant) setPret(true);
    })();
    return () => {
      vivant = false;
    };
  }, [recharger]);

  //ms comment : Saves the name and the presentation
  const enregistrerProfil = async (): Promise<void> => {
    setMessageProfil(null);
    const propre = nom.trim();
    if (propre.length < 1) {
      setMessageProfil(t.nomRequis);
      return;
    }
    try {
      await enregistrerArtiste({
        nom: propre,
        bio: bio.trim() || null,
        avatar_path: avatarPath,
        lieu: lieu.trim() || null,
      });
      setArtiste({ user_id: '', nom: propre, bio: bio.trim() || null, avatar_path: avatarPath, lieu: lieu.trim() || null });
      setMessageProfil(t.profilEnregistre);
    } catch (e) {
      setMessageProfil(e instanceof Error ? e.message : String(e));
    }
  };

  //ms comment : Changes the portrait
  const changerAvatar = async (f: File): Promise<void> => {
    setMessageProfil(null);
    if (!FORMATS_IMAGE.includes(f.type)) {
      setMessageProfil(t.formatImageRefuse);
      return;
    }
    if (f.size > PHOTO_SOURCE_MAX) {
      setMessageProfil(t.imageTropLourde(mo(f.size)));
      return;
    }
    try {
      const chemin = await deposerAvatar(f);
      setAvatarPath(chemin);
      /* On enregistre TOUT DE SUITE plutot que d'attendre le bouton : la
         photo est deja partie sur le serveur, laisser la ligne en retard
         creerait un fichier que rien ne designe si la page se ferme ici. */
      await enregistrerArtiste({ nom: nom.trim() || t.artisteSansNom, bio: bio.trim() || null, avatar_path: chemin });
      /* Le bouton de compte, en haut a droite, montre ce portrait : on le
         previent, pour qu'il change sans recharger. Voir AuthButton. */
      window.dispatchEvent(new Event('sonaa:profil-modifie'));
      setMessageProfil(t.photoEnregistree);
    } catch (e) {
      setMessageProfil(e instanceof Error ? e.message : String(e));
    }
  };

  //ms comment : Changes the banner
  const changerBanniere = async (f: File): Promise<void> => {
    setMessageReseaux(null);
    if (!FORMATS_IMAGE.includes(f.type)) {
      setMessageReseaux(t.formatImageRefuse);
      return;
    }
    try {
      const chemin = await deposerBanniere(f);
      setBanniere(chemin);
      await enregistrerArtiste({ nom: nom.trim() || t.artisteSansNom, banniere_path: chemin });
      setMessageReseaux(t.photoEnregistree);
    } catch (e) {
      setMessageReseaux(e instanceof Error ? e.message : String(e));
    }
  };

  /* Chaque champ est relu au moment d'enregistrer : un identifiant devient
     une adresse, une adresse qui n'est pas du web est refusee en le disant. */
  //ms comment : Saves the links to the networks
  const enregistrerReseaux = async (): Promise<void> => {
    setMessageReseaux(null);
    const propres: Record<string, string> = {};
    for (const r of RESEAUX) {
      const brut = liens[r.id]?.trim() ?? '';
      if (!brut) continue;
      const url = adresseDuReseau(r, brut);
      if (!url) {
        setMessageReseaux(t.lienInvalide(r.nom));
        return;
      }
      propres[r.id] = url;
    }
    try {
      await enregistrerArtiste({ nom: nom.trim() || t.artisteSansNom, liens: propres });
      setLiens(Object.fromEntries(Object.entries(propres).map(([k, v]) => [k, adresseCourte(v)])));
      setMessageReseaux(t.reseauxEnregistres);
    } catch (e) {
      setMessageReseaux(e instanceof Error ? e.message : String(e));
    }
  };

  //ms comment : Takes a sound file
  const choisirFichier = (f: File | null): void => {
    setMessageDepot(null);
    if (!f) {
      setFichier(null);
      return;
    }
    /* L'EXTENSION DECIDE, PAS LE TYPE DECLARE. Chrome rend une chaine vide
       pour un FLAC et pour un AIFF, Firefox rend « application/octet-stream ».
       Filtrer sur le type aurait refuse un master parfaitement valide. */
    if (estSansPerteIllisible(f.name)) {
      setFichier(null);
      setMessageDepot(t.aiffRefuse);
      return;
    }
    if (!estAudioAccepte(f.name)) {
      setFichier(null);
      setMessageDepot(t.formatAudioRefuse);
      return;
    }
    /* LA TAILLE SE DIT AVANT L'ENVOI, ET AVEC SON CHIFFRE. Laisser partir
       120 Mo pour recevoir un refus du serveur, c'est faire attendre
       plusieurs minutes pour rien sur une connexion lente.

       ET POUR UN FICHIER SANS PERTE, ON DIT AUSSI COMBIEN DE MINUTES
       TIENDRAIENT. « 50 Mo maximum » ne veut rien dire quand on tient un WAV
       d'une heure ; « cinq minutes de WAV tiennent, votre fichier en fait
       soixante » se comprend tout de suite. */
    if (f.size > TAILLE_MAX) {
      setFichier(null);
      const plafond = TAILLE_MAX / (1024 * 1024);
      setMessageDepot(
        estSansPerte(f.name)
          ? t.sansPerteTropLourd(
              mo(f.size),
              mo(TAILLE_MAX),
              Math.floor(plafond / MO_PAR_MINUTE_WAV),
              Math.floor(plafond / MO_PAR_MINUTE_FLAC)
            )
          : t.audioTropLourd(mo(f.size), mo(TAILLE_MAX))
      );
      return;
    }
    setFichier(f);
    if (!titre.trim()) setTitre(f.name.replace(/\.[^.]+$/, '').slice(0, 120));
  };

  /* LA POCHETTE EST COMPRESSEE AU MOMENT DU CHOIX, PAS A L'ENVOI.

     Une image de quarante megaoctets met deux secondes a se reduire. Faites
     au moment du depot, ces deux secondes s'ajoutent a l'attente du fichier
     audio et paraissent une panne ; faites au choix, elles se passent pendant
     qu'on tape le titre. On en profite pour montrer tout de suite le resultat,
     ce qui est aussi la seule facon de verifier que la compression n'a pas
     abime l'image. */
  //ms comment : Takes a cover
  const prendrePochette = (f: File, avant: number): void => {
    setPochette((p) => {
      if (p) URL.revokeObjectURL(p.apercu);
      return { fichier: f, apercu: URL.createObjectURL(f), avant };
    });
  };

  //ms comment : Checks the picture and makes it lighter
  const choisirPochette = async (f: File): Promise<void> => {
    setMessageDepot(null);
    if (!f.type.startsWith('image/')) {
      setMessageDepot(t.formatImageRefuse);
      return;
    }
    try {
      const petite = await compresserPochette(f);
      prendrePochette(petite, f.size);
      setMessageDepot(t.pochetteCompressee(mo(f.size), mo(petite.size)));
    } catch {
      setMessageDepot(t.formatImageRefuse);
    }
  };

  //ms comment : Sends the sound, its wave and its cover
  const deposer = async (): Promise<void> => {
    if (!fichier || !titre.trim() || !nature || !droits) return;
    setMessageDepot(null);
    try {
      /* L'ordre : dessin, fichier, ligne. Le dessin d'abord parce qu'il se
         fait sur le fichier local et qu'il ne coute rien au reseau ; s'il
         echoue on continue sans lui. */
      setEtape('onde');
      const [onde, duree] = await Promise.all([calculerOnde(fichier), mesurerDuree(fichier)]);

      setEtape('envoi');
      setAvancement(0);
      const chemin = await deposerAudio(fichier, (a) =>
        setAvancement(Math.round((a.envoye / a.total) * 100))
      );

      setEtape('ligne');
      const cover = pochette ? await deposerPochette(pochette.fichier) : null;
      await creerSet({
        cover_path: cover,
        titre: titre.trim(),
        description: description.trim() || null,
        genre_ids: genres.length > 0 ? genres : null,
        audio_path: chemin,
        duree_s: duree,
        taille_o: fichier.size,
        onde,
        nature,
        droits_le: new Date().toISOString(),
        /* EN LIGNE DES LE DEPOT, SAUF SI ON A CHOISI PRIVE (ADR-144). Mika, le
           14 septembre 2026 : Alexandre avait depose son set et personne ne le
           voyait, faute d'avoir appuye sur Publier. Public reste le depart. */
        publie: publique,
      });

      setFichier(null);
      setTitre('');
      setDescription('');
      setGenres([]);
      if (pochette) URL.revokeObjectURL(pochette.apercu);
      setPochette(null);
      setNature(null);
      setDroits(false);
      setMessageDepot(publique ? t.mixtapeDeposee : t.sonDeposePrive);
      await recharger();
    } catch (e) {
      setMessageDepot(e instanceof Error ? e.message : String(e));
    } finally {
      setEtape('repos');
      setAvancement(null);
    }
  };

  if (!contributionsActives) {
    return (
      <>
      <EnTeteSite />
      <main className="credits sets-page">
        <header className="tete-affiche" data-fond="sapin">
          <AfficheDePage de="profil" />
          <h1>{t.monProfil}</h1>
          <p>{t.baseIndisponible}</p>
        </header>
        <PiedDePage />
      </main>
    </>
    );
  }

  if (!pret) {
    return (
      <>
      <EnTeteSite />
      <main className="credits sets-page">
        <header className="tete-affiche" data-fond="sapin">
          <AfficheDePage de="profil" />
          <h1>{t.monProfil}</h1>
          <p>{t.chargement}</p>
        </header>
        <PiedDePage />
      </main>
    </>
    );
  }

  if (!connecte) {
    return (
      <>
      <EnTeteSite />
      <main className="credits sets-page">
        <header className="tete-affiche" data-fond="sapin">
          <AfficheDePage de="profil" />
          <h1>{t.monProfil}</h1>
          <p>{t.connexionRequiseProfil}</p>
        </header>
        {/* LE BOUTON EST ICI, PAS SEULEMENT EN HAUT A DROITE. Depuis le menu
            on arrive sur cette page sans compte, et un texte qui dit
            « connectez-vous » sans rien a presser renvoie chercher ou. Il
            demande le panneau commun plutot que d'en dessiner un second. */}
        <p className="pf-connexion">
          <button
            type="button"
            className="sp-action"
            onClick={() => window.dispatchEvent(new Event('sonaa:connexion'))}
          >
            {t.seConnecter}
          </button>
        </p>
        <PiedDePage />
      </main>
    </>
    );
  }

  const occupe = etape !== 'repos';

  /* CHOISIR SA VILLE ICI ECRIT EN BASE, et rien d'autre au monde ne le fait.
     La confirmation est ecrite : une donnee personnelle qui change sans un
     mot laisse quelqu'un se demander si ca a pris. */
  //ms comment : Saves the city of the member
  const choisirVilleDattache = (v: Ville) => {
    setVilleAttache(v);
    setMessageVille(null);
    void enregistrerVilleDattache(v.id)
      .then(() => setMessageVille(t.villeDattacheEnregistree(v.name)))
      .catch((e: unknown) => {
        setVilleAttache(null);
        setMessageVille(e instanceof Error ? e.message : t.enregistrementImpossible);
      });
  };

  /* L'EFFACEMENT EST UN BOUTON, PAS UNE DEMANDE PAR COURRIEL. Une ville est
     un renseignement personnel : elle doit pouvoir etre retiree par la
     personne elle-meme, tout de suite, sans passer par personne. */
  //ms comment : Forgets the city of the member
  const effacerVilleDattache = () => {
    setVilleAttache(null);
    setMessageVille(null);
    void enregistrerVilleDattache(null)
      .then(() => setMessageVille(t.villeRetiree))
      .catch((e: unknown) =>
        setMessageVille(e instanceof Error ? e.message : t.effacementImpossible)
      );
  };

  const ecoutesTotales = sets.reduce((n, x) => n + (x.publie ? x.ecoutes : 0), 0);
  const faits = [
    villeAttache?.name ?? null,
    t.nMixtapes(sets.length),
    sets.some((x) => x.publie) ? t.nEcoutes(ecoutesTotales) : null,
  ].filter((x): x is string => Boolean(x));

  return (
    <>
      <EnTeteSite />
      <main className="credits sets-page pf">
      {/* ═══ L'EN-TETE ═══ Le portrait est la zone de depot de la photo,
          comme avant dans le bloc d'identite : on lache sur ce qu'on
          remplace. */}
      <header className="pf-tete tete-affiche" data-fond="sapin" data-titre="long">
          <AfficheDePage de="profil" />
        <ZoneDepot className="zd-avatar pf-portrait" accept={FORMATS_IMAGE} onFichier={(f) => void changerAvatar(f)}>
          {urlAvatar(avatarPath) ? (
            <img src={urlAvatar(avatarPath) ?? ''} alt="" />
          ) : (
            <span className="sp-avatar-vide" aria-hidden="true">
              {(nom.trim()[0] ?? '?').toUpperCase()}
            </span>
          )}
          <span className="zd-avatar-voile">{t.deposerOuCliquer}</span>
        </ZoneDepot>
        {/* PLUS DE SURTITRE « MON PROFIL » (ADR-125) : le menu du haut le dit
            deja, souligne ; le nom de l'artiste ouvre la page. */}
        <div className="pf-tete-mots">
          <h1 className="pf-nom">{nom.trim() || t.artisteSansNom}</h1>
          {faits.length > 0 && <p className="pf-faits">{faits.join(' · ')}</p>}
          <p className="pf-aide-photo">{t.photoLimite}</p>
          {moi && sets.some((x) => x.publie) && (
            <a className="pf-public" href={`#/mixtapes/a/${moi}`}>
              {t.voirMaPagePublique}
            </a>
          )}
        </div>
      </header>

      {/* LE MENU DU PROFIL.Voir `Onglet` plus haut pour le pourquoi. */}
      <nav className="pf-menu" aria-label={t.monProfil}>
        {ONGLETS.map((o) => (
          <a
            key={o.id}
            href={o.id === 'compte' ? '#/profil' : `#/profil/${o.id}`}
            className="pf-onglet"
            aria-current={onglet === o.id ? 'page' : undefined}
          >
            <FaIcon icon={o.icone} className="pf-onglet-icone" />
            {o.label}
          </a>
        ))}
      </nav>

      {onglet === 'compte' && (
      <div className="pf-grille">
      {/* ── L'identite publique ── */}
      <section className="fr-feuille fr-feuille-compacte">
        <div className="fr-entete-compacte">
          <h2 className="fr-titre">{t.identitePublique}</h2>
        </div>
        <div className="fr-corps">
          <div className="fr-champs fr-champs-egaux">
            <div className="fr-champ">
              <label className="fr-label" htmlFor="pf-nom">
                {t.nomDArtiste}
              </label>
              <input
                id="pf-nom"
                className="fr-entree"
                type="text"
                maxLength={60}
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder={t.nomDArtistePlaceholder}
              />
            </div>
            <div className="fr-champ">
              <label className="fr-label" htmlFor="pf-lieu">
                {t.lieuPublic}
              </label>
              <input id="pf-lieu" className="fr-entree" type="text" maxLength={80} value={lieu} onChange={(e) => setLieu(e.target.value)} placeholder={t.lieuExemple} />
              <span className="fr-aide">{t.lieuPublicAide}</span>
            </div>
            <div className="fr-champ fr-plein">
              <label className="fr-label" htmlFor="pf-bio">
                <span>{t.presentation}</span>
                <span className="fr-compteur">{bio.length} / 600</span>
              </label>
              {/* SIX LIGNES ET NON TROIS. La biographie de Mika en fait sept :
                  a trois lignes on ecrivait dans une meurtriere, en relisant
                  par un tiers a la fois. Six montrent presque tout d'un coup,
                  et la zone reste redimensionnable pour le reste. */}
              <textarea
                id="pf-bio"
                className="fr-entree"
                maxLength={600}
                rows={6}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
            <div className="fr-actions">
              <button type="button" className="fr-soumettre" onClick={() => void enregistrerProfil()}>
                {artiste ? t.enregistrer : t.creerMonProfil}
              </button>
              {messageProfil && <span className="fr-note-sombre" role="status">{messageProfil}</span>}
            </div>
          </div>
        </div>
      </section>

      {/* ── La ville d'attache ── */}
      <section className="fr-feuille fr-feuille-compacte">
        <div className="fr-entete-compacte">
          <h2 className="fr-titre">{t.votreVille}</h2>
        </div>
        <div className="fr-corps">
          <p className="fr-note-sombre">{t.villeAide}</p>
          <SelecteurVille
            villes={villes}
            choisie={villeAttache}
            onChoisir={choisirVilleDattache}
            etiquette={t.villeEtiquette}
            enDessous={
              <div className="sp-ville-pied">
                {villeAttache ? (
                  <>
                    <span className="fr-aide">{t.villeActuellement(villeAttache.name)}</span>
                    <button type="button" className="fr-secondaire" onClick={effacerVilleDattache}>
                      {t.retirerMaVille}
                    </button>
                  </>
                ) : (
                  <span className="fr-aide">{t.aucuneVilleEnregistree}</span>
                )}
              </div>
            }
          />
          {messageVille && <p className="fr-note-sombre" role="status">{messageVille}</p>}
        </div>
      </section>

      {/* ── La banniere et les reseaux ── */}
      <section className="fr-feuille fr-feuille-compacte pf-carte-large">
        <div className="fr-entete-compacte">
          <h2 className="fr-titre">{t.mesReseaux}</h2>
        </div>
        <div className="fr-corps">
          <p className="fr-note-sombre">{t.mesReseauxAide}</p>
          <div className="pf-banniere-bloc">
            <span className="fr-label">{t.banniere}</span>
            <ZoneDepot className="pf-banniere" accept={FORMATS_IMAGE} onFichier={(f) => void changerBanniere(f)}>
              {urlAvatar(banniere) ? <img src={urlAvatar(banniere) ?? ''} alt="" /> : null}
              <span className={banniere ? 'pf-banniere-voile' : 'pf-banniere-voile pf-banniere-vide'}>{t.deposerOuCliquer}</span>
            </ZoneDepot>
            <span className="fr-aide">{t.banniereAide}</span>
          </div>
          <div className="fr-champs fr-champs-egaux">
            {RESEAUX.map((r) => (
              <label key={r.id} className="fr-reseau-ligne">
                <FaIcon icon={r.icone} />
                <span>{r.nom}</span>
                <input
                  className="fr-entree"
                  type="text"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={300}
                  value={liens[r.id] ?? ''}
                  onChange={(e) => setLiens((x) => ({ ...x, [r.id]: e.target.value }))}
                  placeholder={r.id === 'site' ? t.siteExemple : r.id === 'ra' ? t.raExemple : t.identifiantExemple}
                  aria-label={r.nom}
                />
              </label>
            ))}
            <div className="fr-actions">
              <button type="button" className="fr-soumettre" onClick={() => void enregistrerReseaux()}>
                {t.enregistrer}
              </button>
              {messageReseaux && <span className="fr-note-sombre" role="status">{messageReseaux}</span>}
            </div>
          </div>
        </div>
      </section>
      </div>
      )}

      {onglet === 'stats' && <StatsArtiste />}

      {onglet === 'evenements' && (
      <>
      <MesSoirees moderateur={moderateur} />
      </>
      )}

      {onglet === 'sets' && (
      <>
      {/* ── Deposer ── */}
      <section className="affiches fr-feuille pf-depot-feuille">
        <div className="fr-grille-page">
          <div className="aff fr-affiche" data-fond="nuit" data-vue="true">
            <h2 className="fr-titre">{t.deposerUneMixtape}</h2>
            <p className="fr-chapo">{t.regleElectronique}</p>
            <ol className="fr-points">
              <li>{t.limitesDepot(mo(TAILLE_MAX))}</li>
              {stockage && (
                <li>
                  {stockage.plafond === null
                    ? t.stockageSansLimite(mo(stockage.utilise))
                    : t.stockageUtilise(mo(stockage.utilise), mo(stockage.plafond))}
                </li>
              )}
            </ol>
            <Motif nom="decks" haut />
          </div>
          <div className="fr-corps">
            <div className="fr-champs">
              <div className="fr-plein">
                <ZoneDepot className="fr-depot" accept={FORMATS_AUDIO} onFichier={(f) => choisirFichier(f)} disabled={occupe}>
                  <span className="fr-depot-titre">{fichier ? fichier.name : t.deposerLeFichier}</span>
                  <span className="fr-aide">
                    {fichier
                      ? `${mo(fichier.size)}${estSansPerte(fichier.name) ? ` · ${t.sansPerte}` : ''}`
                      : t.formatsAcceptes}
                  </span>
                </ZoneDepot>
              </div>

              <div className="fr-champ fr-plein">
                <label className="fr-label" htmlFor="pf-set-titre">
                  {t.titreDeLaMixtape}
                </label>
                <input
                  id="pf-set-titre"
                  className="fr-entree"
                  type="text"
                  maxLength={120}
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                />
              </div>
              {/* LE GENRE EST CE QUI RELIE LES DEUX MOITIES DU SITE. */}
              <div className="fr-plein">
                <ChampPochette
                  apercu={pochette?.apercu ?? null}
                  titre={titre}
                  artiste={nom}
                  occupe={occupe}
                  onFichier={(f) => void choisirPochette(f)}
                  onDessin={(f) => prendrePochette(f, f.size)}
                  onRetirer={() => {
                    if (pochette) URL.revokeObjectURL(pochette.apercu);
                    setPochette(null);
                  }}
                />
              </div>

              <div className="fr-plein">
                <ChoixDuSon nature={nature} onNature={setNature} publique={publique} onPublique={setPublique} />
              </div>

              <div className="fr-plein">
                <ChoixStyles choisis={genres} onChange={setGenres} max={GENRES_MAX} />
                {genres.length === 0 && fichier && <p className="pf-requis">{t.styleRequis}</p>}
              </div>

              <div className="fr-champ fr-plein">
                <label className="fr-label" htmlFor="pf-set-description">
                  {t.descriptionFacultative}
                </label>
                <textarea
                  id="pf-set-description"
                  className="fr-entree"
                  maxLength={2000}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <label className="fr-case fr-plein">
                <input type="checkbox" checked={droits} onChange={(e) => setDroits(e.target.checked)} />
                <span>{t.droitsSurLeSon}</span>
              </label>

              <div className="fr-actions">
                <button
                  type="button"
                  className="fr-soumettre"
                  disabled={!nature || !droits || !fichier || !titre.trim() || genres.length === 0 || occupe}
                  onClick={() => void deposer()}
                >
                  {etape === 'onde'
                    ? t.etapeOnde
                    : etape === 'envoi'
                      ? avancement === null
                        ? t.etapeEnvoi
                        : t.etapeEnvoiPourcent(avancement)
                      : etape === 'ligne'
                        ? t.etapeLigne
                        : t.deposer}
                </button>
                {messageDepot && <span className="fr-note-sombre" role="status">{messageDepot}</span>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Mes sets ── */}
      <section className="sets-bloc pf-carte">
        <h2>{t.mesMixtapes(sets.length)}</h2>
        {sets.length === 0 ? (
          <p className="sp-aide">{t.aucuneMixtapeDeposee}</p>
        ) : (
          <ul className="sp-liste">
            {sets.map((s) => (
              <li key={s.id} className="sp-item">
                <div className="sp-item-tete">
                  <div className="sp-item-titre">
                    {/* LA POCHETTE, OU LE PORTRAIT A DEFAUT : la page publique
                        des sons fait pareil, et un set sans pochette y montre
                        deja le visage de son auteur. Ici il restait un trou. */}
                    {(urlPochette(s.cover_path) ?? urlAvatar(avatarPath)) && (
                      <img
                        className="sp-pochette"
                        src={urlPochette(s.cover_path) ?? urlAvatar(avatarPath) ?? ''}
                        alt=""
                      />
                    )}
                    <div>
                    <h3>{s.titre}</h3>
                    <p className="sp-aide pf-item-faits">
                      <span className={s.publie ? 'pf-puce pf-puce-en-ligne' : 'pf-puce'}>{s.publie ? t.publie : t.brouillon}</span>
                      {s.duree_s ? mmss(s.duree_s) : t.dureeInconnue}
                      {s.publie ? ` · ${t.nEcoutes(s.ecoutes)}` : ''}
                    </p>
                    </div>
                  </div>
                  <div className="sp-item-actions">
                    <button onClick={() => setEnModif(enModif === s.id ? null : s.id)}>
                      {enModif === s.id ? t.annuler : t.modifier}
                    </button>
                    <button
                      onClick={() => {
                        void basculerPublication(s.id, !s.publie).then(recharger);
                      }}
                    >
                      {s.publie ? t.depublier : t.publier}
                    </button>
                    <button
                      className="sp-danger"
                      onClick={() => {
                        if (!window.confirm(t.confirmerSuppression(s.titre))) return;
                        void supprimerSet(s.id, s.audio_path).then(recharger);
                      }}
                    >
                      {t.supprimer}
                    </button>
                  </div>
                </div>
                {enModif === s.id ? (
                  <ModifierSet
                    set={s}
                    artiste={nom}
                    onFini={() => {
                      setEnModif(null);
                      void recharger();
                    }}
                    onAnnuler={() => setEnModif(null)}
                  />
                ) : (
                  <LecteurSet set={s} compact />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      </>
      )}
      <PiedDePage />
    </main>
    </>
  );
}
