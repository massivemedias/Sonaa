/* LA NAVIGATION DU SITE, une seule, partout.

   Le défaut mesuré sur sonaa.ca : chaque page inventait son propre pied, avec
   un sous-ensemble différent de liens, et le pied de l'atlas mélangeait trois
   choses : un mode d'affichage (3D / colonnes), des vues (chronologie,
   chaleur, arbre, index) et des pages (à propos, crédits). L'index, chemin de
   première classe, se retrouvait après le séparateur, avec les pages annexes.
   La chronologie n'avait aucune sortie. L'index affirmait encore « données
   factices ».

   Ici, deux groupes, toujours les mêmes, dans le même ordre :
   les VUES d'abord (où l'on lit le corpus), les PAGES ensuite (où l'on
   s'informe). L'état actif est un attribut, pas une couleur seule. */

import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react';
import { t } from '../langue/langue.ts';
import { BadgePanier } from '../marchand/BadgePanier.tsx';
import { MARCHAND_ACTIF } from '../config.ts';
import { useEmploisVisibles } from '../lib/emplois-ville.ts';
import { SOUS_MENUS } from './sous-menus.ts';
import './site-nav.css';

type SiteCourant =
  | 'parcourir'
  | 'labels'
  | 'clubs'
  | 'emplois'
  | 'mixtapes'
  | 'tracks'
  | 'panier'
  | 'legal'
  | 'chronologie'
  | 'heatmap'
  | 'arbre'
  | 'index'
  | 'apropos'
  | 'credits'
  | 'propositions'
  | 'moderation'
  | 'calendrier'
  | 'news'
  | 'profil'
  | 'accueil'
  | 'autre';

/* ═══ DES MOTS, PLUS DES ICONES ═══
 *
 * Le menu du bureau a porte des icones avec le nom au survol, du 14 au
 * 17 septembre 2026. Il revient aux mots avec l'ouverture de la couche
 * marchande, et la raison est la : cinq portes se devinent en icones, sept ne
 * se devinent plus, et deux des nouvelles, Tracks et Panier, sont exactement
 * celles qu'un visiteur ne cherchera pas s'il doit deviner ce que le dessin
 * veut dire. Un panier se reconnait ; une section de vente qui s'appelle
 * Tracks, non.
 *
 * L'ordre suit ce qu'on vient chercher : ce qui se joue ce soir, ce qui se
 * dit aujourd'hui, d'ou ca vient, ce qui s'ecoute, ce qui s'achete. Puis, a
 * part, ce qui appartient au visiteur : son panier et son compte.
 *
 * SUR TELEPHONE, CETTE RANGEE N'EXISTE PAS. Sous 900 px c'est le menu
 * hamburger de l'en-tete qui porte toute la navigation, et cette rangee est
 * cachee par la feuille de style. Voir MenuHamburger.tsx et ADR-116. */
const VUES: readonly { href: string; id: SiteCourant; label: string }[] = [
  { href: '#/calendrier', id: 'calendrier', label: t.leCalendrier },
  { href: '#/news', id: 'news', label: t.leNews },
  { href: '#/parcourir', id: 'parcourir', label: t.lesStyles },
  /* LES LABELS, a cote des styles, depuis le 1er octobre 2026 : deux facons
     de ranger la meme musique, par son genre et par la maison qui l'a sortie.
     Voir LabelPage.tsx. */
  { href: '#/labels', id: 'labels', label: t.navLabels },
  { href: '#/clubs', id: 'clubs', label: t.clubsMenu },
  { href: '#/mixtapes', id: 'mixtapes', label: t.lesMixtapes },
  /* LES EMPLOIS, depuis le 7 decembre 2026 (ADR-130). */
  { href: '#/emplois', id: 'emplois', label: t.emplois.menu },
  /* TRACKS NE S'ANNONCE PAS TANT QUE RIEN NE SE VEND. Voir src/config.ts :
     la porte se ferme, la route et la page restent. */
  ...(MARCHAND_ACTIF ? [{ href: '#/tracks', id: 'tracks' as const, label: t.lesTracks }] : []),
];

/* CE QUI APPARTIENT AU VISITEUR, apres le separateur : son panier, son
   compte. « A propos » a quitte la rangee en meme temps que les icones : a
   sept mots la ligne est pleine, et cette page se rejoint depuis le pied,
   ou elle a toujours ete. */
const PAGES: readonly { href: string; id: SiteCourant; label: string }[] = [
  /* LE PANIER NON PLUS : un panier sans rien a y mettre est une porte qui
     ment. Voir src/config.ts. */
  ...(MARCHAND_ACTIF ? [{ href: '#/panier', id: 'panier' as const, label: t.lePanier }] : []),
  { href: '#/profil', id: 'profil', label: t.monProfil },
];

/* LES JEUX SONT SUPPRIMES depuis le 10 novembre 2026 : public/game/ et
   public/games/ n'avaient pas de rapport avec SONAA (Mika). */

/** Quelle porte du site une adresse ouvre. Exporte pour le menu hamburger,
    qui doit allumer la meme page que ce menu : une seule lecture des adresses. */
export function courantDuSite(hash: string): SiteCourant {
  if (hash.startsWith('#/index')) return 'index';
  if (hash.startsWith('#/profil')) return 'profil';
  /* La page des credits allume « A propos », d'ou l'on y arrive. */
  if (hash.startsWith('#/credits')) return 'apropos';
  if (hash.startsWith('#/a-propos')) return 'apropos';
  if (hash.startsWith('#/propositions')) return 'propositions';
  if (hash.startsWith('#/moderation')) return 'moderation';
  if (hash.startsWith('#/chronologie')) return 'chronologie';
  if (hash.startsWith('#/heatmap')) return 'heatmap';
  if (hash.startsWith('#/arbre')) return 'arbre';
  if (hash.startsWith('#/calendrier')) return 'calendrier';
  if (hash.startsWith('#/news')) return 'news';
  if (hash.startsWith('#/mixtapes')) return 'mixtapes';
  if (hash.startsWith('#/sets')) return 'mixtapes';
  if (hash.startsWith('#/tracks')) return 'tracks';
  if (hash.startsWith('#/panier')) return 'panier';
  if (hash.startsWith('#/conditions')) return 'legal';
  if (hash.startsWith('#/confidentialite')) return 'legal';
  if (hash.startsWith('#/mentions')) return 'legal';
  if (hash.startsWith('#/parcourir')) return 'parcourir';
  if (hash.startsWith('#/labels')) return 'labels';
  if (hash.startsWith('#/clubs')) return 'clubs';
  if (hash.startsWith('#/emplois')) return 'emplois';
  /* L'ADMINISTRATION N'EST AUCUNE PORTE DU MENU. Elle tombait dans le repli
     ci-dessous, et le menu soulignait « Styles » pendant qu'on gerait les
     membres (vu le 23 novembre 2026). */
  if (hash.startsWith('#/admin')) return 'autre';
  /* Sonaa Studio s'ouvre depuis l'accueil, il n'est pas dans le menu. */
  if (hash.startsWith('#/studio')) return 'autre';
  /* La racine est l'accueil, comme dans main.tsx : les deux doivent dire
     la meme chose, sinon le menu allume « Styles » sur la page d'accueil.
     L'accueil n'est pas dans le menu ; le logo y mene. */
  if (hash === '' || hash === '#' || hash === '#/' || hash.startsWith('#/accueil')) return 'accueil';
  if (hash.startsWith('#/')) return 'parcourir';
  return 'autre';
}

interface Props {
  /** overlay : chrome de l'atlas et des vues plein écran.
      page : pied des pages document. */
  variant: 'overlay' | 'page';
  /** Contrôle qui n'est pas une destination, collé aux vues (ex. 3D / colonnes). */
  extra?: ReactNode;
}

/* LE TEMPS D'OUVRIR, ET CELUI DE FERMER. Une souris qui traverse la barre ne
   deroule rien ; une fois un menu ouvert, le voisin s'ouvre tout de suite. En
   sortant, il reste le temps d'un geste un peu large. */
const DELAI_OUVRIR = 90;
const DELAI_FERMER = 180;

/** Quel sous-menu est ouvert. La souris et le clavier seulement : au doigt, un
    appui suit le lien, et la page porte ses propres onglets. */
function useSousMenu() {
  const [ouvert, setOuvert] = useState<SiteCourant | null>(null);
  const minuterie = useRef(0);
  const dans = useCallback((id: SiteCourant | null, delai: number): void => {
    window.clearTimeout(minuterie.current);
    if (delai === 0) setOuvert(id);
    else minuterie.current = window.setTimeout(() => setOuvert(id), delai);
  }, []);
  useEffect(() => () => window.clearTimeout(minuterie.current), []);
  useEffect(() => {
    if (!ouvert) return undefined;
    const auClavier = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') dans(null, 0);
    };
    window.addEventListener('keydown', auClavier);
    return () => window.removeEventListener('keydown', auClavier);
  }, [ouvert, dans]);
  return { ouvert, dans } as const;
}

/** Reprendre un reglage deja dans l'adresse : l'ancre ne change pas, donc le
    navigateur ne dit rien, et le clic serait mort. */
const redire = (href: string): void => {
  if (window.location.hash === href) window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: window.location.href, newURL: window.location.href }));
};

export function SiteNav({ variant, extra }: Props) {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const suivre = (): void => setHash(window.location.hash);
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);
  const courant = courantDuSite(hash);
  /* EMPLOIS : a Montreal seulement pour l'instant. Voir lib/emplois-ville.ts. */
  const emplois = useEmploisVisibles();
  const vues = emplois ? VUES : VUES.filter((v) => v.id !== 'emplois');

  const { ouvert, dans } = useSousMenu();

  /* LE PANIER PORTE SON COMPTE, les autres non : c'est la seule porte dont
     l'etat change sans qu'on la traverse. */
  const lien = (item: { href: string; id: SiteCourant; label: string }) => {
    const actif = item.id === courant;
    /* LE PIED DES PAGES N'A PAS DE SOUS-MENU : il est en bas, rien ne peut
       s'y derouler vers le bas. */
    const sous = variant === 'overlay' ? SOUS_MENUS[item.id] : undefined;
    const mot = (
      <a
        key={item.id}
        href={item.href}
        className="sitenav-lien"
        aria-current={actif ? 'page' : undefined}
        aria-expanded={sous ? ouvert === item.id : undefined}
        data-current={actif}
        onClick={() => dans(null, 0)}
      >
        {item.label}
        {/* LE COMPTE N'EST NI AFFICHE NI LU quand la vente est fermee : sans
            cette garde, l'entree disparaitrait du menu mais le crochet
            continuerait a ouvrir le stockage local a chaque rendu. Le panier
            garde ce qu'il contient, personne ne le regarde. */}
        {MARCHAND_ACTIF && item.id === 'panier' && <BadgePanier />}
      </a>
    );
    if (!sous) return mot;
    return (
      <span
        key={item.id}
        className="sitenav-porte"
        onPointerEnter={(e: PointerEvent) => {
          if (e.pointerType === 'mouse') dans(item.id, ouvert ? 0 : DELAI_OUVRIR);
        }}
        onPointerLeave={(e: PointerEvent) => {
          if (e.pointerType === 'mouse') dans(null, DELAI_FERMER);
        }}
        onFocus={(e: FocusEvent) => {
          if (e.target.matches(':focus-visible')) dans(item.id, 0);
        }}
        onBlur={(e: FocusEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget)) dans(null, 0);
        }}
      >
        {mot}
        {ouvert === item.id && (
          <span className="sitenav-sous" data-long={sous.length > 8 ? '1' : undefined}>
            {sous.map((s) => (
              <a
                key={s.href}
                href={s.href}
                className="sitenav-sous-lien"
                onClick={() => {
                  redire(s.href);
                  dans(null, 0);
                }}
              >
                {s.label}
              </a>
            ))}
          </span>
        )}
      </span>
    );
  };

  return (
    <nav className={`sitenav sitenav-${variant}`} aria-label={t.navigationDuSite}>
      {extra}
      {extra ? (
        <span className="sitenav-sep" aria-hidden="true">
          ·
        </span>
      ) : null}
      <span className="sitenav-groupe">
        {vues.map(lien)}
      </span>
      <span className="sitenav-sep" aria-hidden="true">
        ·
      </span>
      <span className="sitenav-groupe">
        {PAGES.map(lien)}
      </span>
      {/* LA LANGUE ET LE THEME ONT QUITTE CETTE RANGEE.
          Ils y etaient apres le separateur, ce qui etait juste sur le fond :
          ce sont des reglages, pas des destinations. Mais la rangee est celle
          des liens, et sur un ecran etroit ils tombaient a la ligne, seuls,
          sous le menu : deux reglages orphelins sur leur propre ligne, loin du
          seul autre reglage de la page, le compte. Ils sont maintenant a cote
          de lui, dans le coin haut droit. Voir AuthButton. */}
    </nav>
  );
}
