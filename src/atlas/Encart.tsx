/* UN ENCART, la ou la page parle deja de ce qu'il vend. Voir lib/encarts.ts
 * et docs/adr/ADR-128-encarts-vendus-en-direct.md.
 *
 * PAS DE BOITE. L'encart est pose sur le fond, sous un filet, comme le reste
 * de l'affiche (ADR-125) : une mention en petites capitales, l'image de
 * l'annonceur, sa phrase. Il se distingue par le mot « Annonce », pas par un
 * cadre ni par une couleur collee sur un bord.
 *
 * L'AFFICHAGE COMPTE QUAND ON LE VOIT : la moitie de l'encart a l'ecran, une
 * fois par passage sur la page. Le clic compte au clic. */

import { useEffect, useMemo, useRef } from 'react';
import { langue, t } from '../langue/langue.ts';
import { ENCART_MAISON, choisirEncart, lienMarque, type Contexte, type Emplacement } from '../lib/encarts.ts';
import { mesurerEncart } from '../lib/mesure.ts';
import './encart.css';

//ms comment : What this component receives
interface Props {
  //ms comment : Where the advert is placed
  readonly emplacement: Emplacement;
  //ms comment : What surrounds it
  readonly contexte?: Contexte;
  //ms comment : Extra CSS class
  readonly className?: string;
}

//ms comment : An advert, chosen for its place
export function Encart({ emplacement, contexte = {}, className }: Props) {
  const { style, marque, ville } = contexte;
  //ms comment : The advert chosen
  const encart = useMemo(
    () => choisirEncart(emplacement, { style, marque, ville }),
    [emplacement, style, marque, ville],
  );
  const id = encart?.id ?? ENCART_MAISON;
  //ms comment : The element of the advert
  const racine = useRef<HTMLElement>(null);

  //ms comment : Counts the advert when it is really seen
  useEffect(() => {
    const el = racine.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          mesurerEncart(id, emplacement, 'affichage');
          obs.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [id, emplacement, style, marque, ville]);

  //ms comment : Counts a click
  const clic = () => mesurerEncart(id, emplacement, 'clic');
  const classes = `encart encart-${emplacement}${encart ? '' : ' encart-libre'}${className ? ` ${className}` : ''}`;

  if (!encart) {
    return (
      <aside ref={racine} className={classes} aria-label={t.encartLibreMention}>
        <p className="encart-mention">{t.encartLibreMention}</p>
        <p className="encart-libre-texte">
          {t.encartLibreTexte}{' '}
          <a href="#/annoncer" onClick={clic}>
            {t.encartLibreLien}
          </a>
        </p>
      </aside>
    );
  }

  const accroche = langue === 'en' ? encart.accroche.en : encart.accroche.fr;
  return (
    <aside ref={racine} className={classes} aria-label={t.encartMention(encart.annonceur)}>
      <p className="encart-mention">{t.encartMention(encart.annonceur)}</p>
      <a className="encart-lien" href={lienMarque(encart, emplacement)} target="_blank" rel="sponsored noopener noreferrer" onClick={clic}>
        {encart.image && (
          <img
            className="encart-image"
            src={`${import.meta.env.BASE_URL}${encart.image}`}
            alt={encart.annonceur}
            width={1200}
            height={400}
            loading="lazy"
            decoding="async"
          />
        )}
        <span className="encart-accroche">{accroche}</span>
      </a>
    </aside>
  );
}
