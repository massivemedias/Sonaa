/* LE MENU DE SONAA STUDIO, un site dans le site (Mika, 31 decembre 2026 : « je
 * voulais sonaa studio et qu'il soit comme un sous site avec son propre
 * menu »). Voir docs/adr/ADR-156-sonaa-studio-sous-site.md.
 *
 * La barre de sonaa.ca reste en haut et ne porte que le mot Sonaa Studio. Tout
 * ce qui est au Studio est ici, sur chacune de ses pages : ses familles, ses
 * effets, le RTFM, l'aide, la beta. Le mot est un lien, son menu s'ouvre tout
 * seul (« le lien direct, avec des menus deroulants auto », 25 decembre 2026).
 * Sous 1000 px, une seule liste porte tout. */

import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { t } from '../langue/langue.ts';
import { ancreCourante } from '../lib/chemins.ts';
import { NOM_STUDIO } from '../lib/studio.ts';
import { FAMILLES_STUDIO, PLUGINS, type FamilleStudio } from './plugins.ts';
import { GUIDES_RTFM } from './rtfm/guides.ts';
import { nomDuGuide } from './rtfm/registre.ts';
import './barre-studio.css';

//ms comment : One link of the menu
interface Lien {
  //ms comment : Address
  readonly href: string;
  //ms comment : Word shown
  readonly nom: string;
}
//ms comment : One word of the bar and what opens under it
interface Mot extends Lien {
  //ms comment : Its name, to know which one is lit
  readonly id: string;
  //ms comment : Columns of the menu, each with its title or none
  readonly colonnes: readonly { readonly titre?: Lien; readonly liens: readonly Lien[] }[];
}

//ms comment : The families of effects, together under one word
const EFFETS: readonly FamilleStudio[] = ['timbre', 'espace', 'dynamique', 'outils'];
//ms comment : Links to the plugins of a family
const plugins = (famille: FamilleStudio): readonly Lien[] =>
  (FAMILLES_STUDIO.find(([f]) => f === famille)?.[1] ?? []).map(([slug, nom]) => ({ href: `#/studio/plugin/${slug}`, nom }));
//ms comment : Link to the page of a family
const page = (famille: FamilleStudio): Lien => ({ href: `#/studio/famille/${famille}`, nom: t.studioPage.familles[famille] });

//ms comment : The menu of Sonaa Studio
const MOTS: readonly Mot[] = [
  ...(['synthes', 'batteries', 'platines'] as const).map((f): Mot => ({ id: f, ...page(f), colonnes: [{ liens: plugins(f) }] })),
  { id: 'effets', href: '#/studio/effets', nom: t.studioPage.effets.titre, colonnes: EFFETS.map((f) => ({ titre: page(f), liens: plugins(f) })) },
  {
    id: 'rtfm',
    href: '#/studio/rtfm',
    nom: 'RTFM',
    colonnes: [{ liens: [{ href: '#/studio/rtfm', nom: t.rtfm.retour }, ...GUIDES_RTFM.map((s) => ({ href: `#/studio/rtfm/${s}`, nom: nomDuGuide(s) }))] }],
  },
  {
    id: 'aide',
    href: '#/studio/aide',
    nom: t.contact.aide.menu,
    colonnes: [{ liens: [{ href: '#/studio/morceau', nom: t.premierMorceau.menu }, { href: '#/studio/aide', nom: t.contact.aide.installer }] }],
  },
];
//ms comment : The order page, at the end of the bar
const OBTENIR: Lien = { href: '#/studio/obtenir', nom: t.contact.commande.menu };

//ms comment : Which word is lit for an address
const motDe = (hash: string): string => {
  const [, page = '', nom = ''] = /^#\/studio\/([a-z]+)(?:\/([a-z0-9-]+))?/.exec(hash) ?? [];
  if (page === '') return 'studio';
  if (page === 'morceau') return 'aide';
  if (page !== 'famille' && page !== 'plugin') return page;
  const famille = page === 'famille' ? nom : FAMILLES_STUDIO.find(([, p]) => p.some(([s]) => s === nom))?.[0];
  return EFFETS.some((f) => f === famille) ? 'effets' : (famille ?? '');
};

//ms comment : Wait before a menu opens, then before it closes, in milliseconds
const DELAIS = { ouvrir: 90, fermer: 180 } as const;

//ms comment : The bar of Sonaa Studio; children: the chapters of a guide, on a narrow screen
export function BarreStudio({ children }: { readonly children?: ReactNode }) {
  //ms comment : Address of the page
  const [hash, setHash] = useState(ancreCourante);
  //ms comment : Menu open under a word
  const [ouvert, setOuvert] = useState<string | null>(null);
  //ms comment : Clock of the waits
  const minuterie = useRef(0);
  //ms comment : The bar, to close its lists
  const barre = useRef<HTMLElement>(null);
  //ms comment : Opens or closes a menu after a wait
  const dans = useCallback((id: string | null, delai: number): void => {
    window.clearTimeout(minuterie.current);
    if (delai === 0) setOuvert(id);
    else minuterie.current = window.setTimeout(() => setOuvert(id), delai);
  }, []);
  //ms comment : Closes everything, except the list just touched
  const fermer = useCallback(
    (sauf?: EventTarget | null): void => {
      dans(null, 0);
      barre.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((d) => {
        if (!(sauf instanceof Node && d.contains(sauf))) d.open = false;
      });
    },
    [dans]
  );
  //ms comment : Follows the address; Escape or a click elsewhere closes the lists
  useEffect(() => {
    //ms comment : New address
    const suivre = (): void => {
      setHash(ancreCourante());
      fermer();
    };
    //ms comment : Click elsewhere
    const auClic = (e: globalThis.PointerEvent): void => {
      if (!(e.target instanceof Node && barre.current?.contains(e.target))) fermer();
    };
    //ms comment : Escape
    const auClavier = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') fermer();
    };
    window.addEventListener('hashchange', suivre);
    document.addEventListener('pointerdown', auClic);
    document.addEventListener('keydown', auClavier);
    return () => {
      window.clearTimeout(minuterie.current);
      window.removeEventListener('hashchange', suivre);
      document.removeEventListener('pointerdown', auClic);
      document.removeEventListener('keydown', auClavier);
    };
  }, [fermer]);
  const ici = motDe(hash);
  //ms comment : Draws the links of a menu
  const menu = (mot: Mot) =>
    mot.colonnes.map((c, i) => (
      <div key={c.titre?.href ?? i}>
        {c.titre && (
          <a className="bst-titre" href={c.titre.href}>
            {c.titre.nom}
          </a>
        )}
        {c.liens.map((l) => (
          <a key={l.href} href={l.href} aria-current={hash === l.href ? 'page' : undefined}>
            {l.nom}
          </a>
        ))}
      </div>
    ));
  return (
    <nav className="bst" aria-label={NOM_STUDIO} ref={barre}>
      <div className="stu-large">
        <a className="bst-nom" href="#/studio" aria-current={ici === 'studio' ? 'page' : undefined}>
          {NOM_STUDIO}
        </a>
        <div className="bst-mots">
          {MOTS.map((mot) => (
            <div
              key={mot.id}
              className="bst-porte"
              onPointerEnter={(e: PointerEvent) => {
                if (e.pointerType === 'mouse') dans(mot.id, ouvert ? 0 : DELAIS.ouvrir);
              }}
              onPointerLeave={(e: PointerEvent) => {
                if (e.pointerType === 'mouse') dans(null, DELAIS.fermer);
              }}
              onFocus={(e: FocusEvent) => {
                if (e.target.matches(':focus-visible')) dans(mot.id, 0);
              }}
              onBlur={(e: FocusEvent) => {
                if (!e.currentTarget.contains(e.relatedTarget)) dans(null, 0);
              }}
            >
              <a
                className="bst-mot"
                href={mot.href}
                aria-current={ici === mot.id ? 'page' : undefined}
                aria-expanded={mot.colonnes.length > 0 ? ouvert === mot.id : undefined}
                onClick={() => dans(null, 0)}
              >
                {mot.nom}
              </a>
              {ouvert === mot.id && mot.colonnes.length > 0 && (
                <div className="bst-sous" data-large={mot.colonnes.length > 1 ? '1' : undefined} onClick={() => dans(null, 0)}>
                  {menu(mot)}
                </div>
              )}
            </div>
          ))}
          <a className="bst-mot bst-obtenir" href={OBTENIR.href} aria-current={ici === 'obtenir' ? 'page' : undefined}>
            {OBTENIR.nom}
          </a>
        </div>
        {children}
        <details className="bst-liste bst-tout" name="bst">
          <summary>{t.studioPage.menu}</summary>
          <div onClick={(e) => e.target instanceof Element && e.target.closest('a') && fermer()}>
            {MOTS.map((mot) => (
              <a key={mot.id} href={mot.href} aria-current={ici === mot.id ? 'page' : undefined}>
                {mot.nom}
              </a>
            ))}
            <a className="bst-obtenir" href={OBTENIR.href} aria-current={ici === 'obtenir' ? 'page' : undefined}>
              {OBTENIR.nom}
            </a>
            <p>
              {PLUGINS.map(([slug, nom]) => (
                <a key={slug} href={`#/studio/plugin/${slug}`} aria-current={hash === `#/studio/plugin/${slug}` ? 'page' : undefined}>
                  {nom}
                </a>
              ))}
            </p>
          </div>
        </details>
      </div>
    </nav>
  );
}

//ms comment : The top of every page of Sonaa Studio: the bar of the site, then its own
export function EnTeteStudio({ children }: { readonly children?: ReactNode }) {
  return (
    <>
      <EnTeteSite />
      <BarreStudio>{children}</BarreStudio>
    </>
  );
}
