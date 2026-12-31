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
import { ancreCourante } from '../lib/chemins.ts';
import { NOM_STUDIO } from '../lib/studio.ts';
import { SOUS_MENUS } from './sous-menus.ts';
import './site-nav.css';

//ms comment : The parts of the site
type SiteCourant =
  | 'parcourir'
  | 'labels'
  | 'clubs'
  | 'studio'
  | 'rtfm'
  | 'tracks'
  | 'boutique'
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
//ms comment : The links of the menu, in order
const VUES: readonly { href: string; id: SiteCourant; label: string }[] = [
  /* SONAA STUDIO EN PREMIER, le 26 decembre 2026 (Mika, ADR-139). */
  { href: '#/studio', id: 'studio', label: NOM_STUDIO },
  /* RTFM, le mode d'emploi du Studio, « disponible partout » (Mika, ADR-155). */
  { href: '#/studio/rtfm', id: 'rtfm', label: 'RTFM' },
  { href: '#/calendrier', id: 'calendrier', label: t.leCalendrier },
  { href: '#/news', id: 'news', label: t.leNews },
  { href: '#/parcourir', id: 'parcourir', label: t.lesStyles },
  /* LES LABELS, a cote des styles, depuis le 1er octobre 2026 : deux facons
     de ranger la meme musique, par son genre et par la maison qui l'a sortie.
     Voir LabelPage.tsx. */
  { href: '#/labels', id: 'labels', label: t.navLabels },
  { href: '#/clubs', id: 'clubs', label: t.clubsMenu },
  /* TRACKS : les mixtapes et les morceaux (Mika, 26 decembre 2026, ADR-144). */
  { href: '#/tracks', id: 'tracks', label: t.lesTracks },
  /* LA BOUTIQUE NE S'ANNONCE PAS TANT QUE RIEN NE SE VEND. Voir src/config.ts :
     la porte se ferme, la route et la page restent. */
  ...(MARCHAND_ACTIF ? [{ href: '#/boutique', id: 'boutique' as const, label: t.laBoutique }] : []),
];

/* CE QUI APPARTIENT AU VISITEUR, apres le separateur : son panier, son
   compte. « A propos » a quitte la rangee en meme temps que les icones : a
   sept mots la ligne est pleine, et cette page se rejoint depuis le pied,
   ou elle a toujours ete. */
//ms comment : The links about the visitor, after the line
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
//ms comment : Part of the site for an address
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
  if (/^#\/(tracks|mixtapes|sets)/.test(hash)) return 'tracks';
  if (hash.startsWith('#/boutique')) return 'boutique';
  if (hash.startsWith('#/panier')) return 'panier';
  if (hash.startsWith('#/conditions')) return 'legal';
  if (hash.startsWith('#/confidentialite')) return 'legal';
  if (hash.startsWith('#/mentions')) return 'legal';
  if (hash.startsWith('#/parcourir')) return 'parcourir';
  if (hash.startsWith('#/labels')) return 'labels';
  if (hash.startsWith('#/clubs')) return 'clubs';
  /* L'ADMINISTRATION N'EST AUCUNE PORTE DU MENU. Elle tombait dans le repli
     ci-dessous, et le menu soulignait « Styles » pendant qu'on gerait les
     membres (vu le 23 novembre 2026). */
  if (hash.startsWith('#/admin')) return 'autre';
  if (hash.startsWith('#/studio/rtfm')) return 'rtfm';
  if (hash.startsWith('#/studio')) return 'studio';
  /* La racine est l'accueil, comme dans main.tsx : les deux doivent dire
     la meme chose, sinon le menu allume « Styles » sur la page d'accueil.
     L'accueil n'est pas dans le menu ; le logo y mene. */
  if (hash === '' || hash === '#' || hash === '#/' || hash.startsWith('#/accueil')) return 'accueil';
  if (hash.startsWith('#/')) return 'parcourir';
  return 'autre';
}

//ms comment : What this component receives
interface Props {
  /** overlay : chrome de l'atlas et des vues plein écran.
      page : pied des pages document. */
  //ms comment : Over the site map, or at the bottom of a page
  variant: 'overlay' | 'page';
  /** Contrôle qui n'est pas une destination, collé aux vues (ex. 3D / colonnes). */
  //ms comment : Something put next to the links
  extra?: ReactNode;
}

/* LE TEMPS D'OUVRIR, ET CELUI DE FERMER. Une souris qui traverse la barre ne
   deroule rien ; une fois un menu ouvert, le voisin s'ouvre tout de suite. En
   sortant, il reste le temps d'un geste un peu large. */
//ms comment : Wait before a submenu opens, in milliseconds
const DELAI_OUVRIR = 90;
//ms comment : Wait before a submenu closes, in milliseconds
const DELAI_FERMER = 180;

/** Quel sous-menu est ouvert. La souris et le clavier seulement : au doigt, un
    appui suit le lien, et la page porte ses propres onglets. */
//ms comment : Opens and closes the submenus
function useSousMenu() {
  //ms comment : Submenu open
  const [ouvert, setOuvert] = useState<SiteCourant | null>(null);
  //ms comment : Clock of the wait
  const minuterie = useRef(0);
  //ms comment : Opens or closes after a wait
  const dans = useCallback((id: SiteCourant | null, delai: number): void => {
    window.clearTimeout(minuterie.current);
    if (delai === 0) setOuvert(id);
    else minuterie.current = window.setTimeout(() => setOuvert(id), delai);
  }, []);
  //ms comment : Stops the clock at the end
  useEffect(() => () => window.clearTimeout(minuterie.current), []);
  //ms comment : Escape closes the submenu
  useEffect(() => {
    if (!ouvert) return undefined;
    //ms comment : Reacts to a key of the keyboard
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
//ms comment : Asks for the same address again
const redire = (href: string): void => {
  if (window.location.hash === href) window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: window.location.href, newURL: window.location.href }));
};

//ms comment : The menu of the site
export function SiteNav({ variant, extra }: Props) {
  //ms comment : Address of the page
  const [hash, setHash] = useState(ancreCourante);
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
    const suivre = (): void => setHash(ancreCourante());
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);
  const courant = courantDuSite(hash);

  const { ouvert, dans } = useSousMenu();

  /* LE PANIER PORTE SON COMPTE, les autres non : c'est la seule porte dont
     l'etat change sans qu'on la traverse. */
  //ms comment : Draws a link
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
        {VUES.map(lien)}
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
