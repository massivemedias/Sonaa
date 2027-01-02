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
import { NOM_DE_BOUTIQUE } from '../lib/affiliation.ts';
import {
  ENCART_MAISON,
  choisirEncart,
  choisirEncartAffilie,
  lienMarque,
  type Contexte,
  type Emplacement,
  type EncartAffilie,
} from '../lib/encarts.ts';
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

//ms comment : Returns the localized heading for a fallback affiliate insert
function titreAffilie(a: EncartAffilie): string {
  if (a.sorte === 'cours-outil' || a.sorte === 'marque-plugin' || a.sorte === 'marque-machine') {
    return t.encartAffilieTitreSujet[a.sorte](a.sujet ?? '');
  }
  return t.encartAffilieTitre[a.sorte];
}

//ms comment : An advert, chosen for its place
export function Encart({ emplacement, contexte = {}, className }: Props) {
  const { style, outil, marque, marqueNom, groupe, ville, page } = contexte;
  const outilNom = outil?.nom;
  const outilType = outil?.type;
  //ms comment : The direct advert chosen, if any
  const encart = useMemo(
    () => choisirEncart(emplacement, { style, marque, ville }),
    [emplacement, style, marque, ville],
  );
  //ms comment : Fallback affiliate advert when no direct advertiser is active
  const affilie = useMemo(
    () =>
      encart
        ? null
        : choisirEncartAffilie(
            emplacement,
            {
              style,
              outil: outilNom && outilType ? { nom: outilNom, type: outilType } : undefined,
              marque,
              marqueNom,
              groupe,
              ville,
              page,
            },
            langue,
          ),
    [encart, emplacement, style, outilNom, outilType, marque, marqueNom, groupe, ville, page],
  );
  const id = encart?.id ?? affilie?.id ?? ENCART_MAISON;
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
  }, [id, emplacement, style, outilNom, outilType, marque, marqueNom, groupe, ville, page]);

  //ms comment : Counts a click on the current insert
  const clic = () => mesurerEncart(id, emplacement, 'clic');
  //ms comment : Counts a click on a specific affiliate or house link
  const clicAction = (cible: string) => () => mesurerEncart(cible, emplacement, 'clic');
  const variante = encart ? '' : affilie ? ' encart-affilie' : ' encart-libre';
  const classes = `encart encart-${emplacement}${variante}${className ? ` ${className}` : ''}`;

  if (!encart && affilie) {
    const boutiquePrincipale = NOM_DE_BOUTIQUE[affilie.principal.boutique];
    const mention = t.encartAffilieMention(boutiquePrincipale);
    const libelleSecondaire = affilie.secondaire
      ? affilie.sorte === 'calendrier-sorties' && affilie.secondaire.boutique === 'reverb'
        ? t.encartAffilieSecondaireDj
        : t.encartAffilieSecondaire[affilie.secondaire.boutique]
      : '';
    return (
      <aside ref={racine} className={classes} aria-label={mention}>
        <div className="encart-corps">
          <a
            className="encart-visuel-lien"
            href={affilie.principal.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            aria-label={titreAffilie(affilie)}
            onClick={clicAction(affilie.principal.id)}
          >
            <img
              className="encart-visuel"
              src={`${import.meta.env.BASE_URL}${affilie.image}`}
              alt=""
              width={640}
              height={400}
              loading="lazy"
              decoding="async"
            />
          </a>
          <div className="encart-mots">
            <p className="encart-mention">{mention}</p>
            <p className="encart-titre">{titreAffilie(affilie)}</p>
            <p className="encart-texte">{t.encartAffilieTexte[affilie.sorte]}</p>
          </div>
          <div className="encart-gestes">
            <a
              className="encart-action"
              href={affilie.principal.url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={clicAction(affilie.principal.id)}
            >
              {t.encartAffilieBouton(boutiquePrincipale)}
            </a>
            {affilie.secondaire && (
              <a
                className="encart-secondaire"
                href={affilie.secondaire.url}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={clicAction(affilie.secondaire.id)}
              >
                {libelleSecondaire}
              </a>
            )}
          </div>
        </div>
        <p className="encart-avis">
          {t.encartAffilieAvis}
          {affilie.avecAmazon && ` ${t.amazonAvis}`}
          {' · '}
          <a href="#/annoncer" onClick={clicAction(ENCART_MAISON)}>
            {t.encartAnnoncerIci}
          </a>
        </p>
      </aside>
    );
  }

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
