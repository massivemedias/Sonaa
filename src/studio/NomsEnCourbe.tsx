/* LES NOMS DES PLUGINS SUIVENT LEUR BANDE, virage compris. Mika, le 26 decembre
 * 2026, devant les noms poses tout droit : « je veux que ca suive les colonnes
 * courbees, la ca depasse ». En Retro sur grand ecran seulement.
 *
 * LE TRAIT D'UNE BANDE EST DESSINE PAR LE CSS (retro.css, `::before`) : sa place
 * se relit ici a l'ecran, elle n'est ecrite qu'une fois. Un chemin passe au
 * milieu de la bande ; il porte les mots, la marque du plugin choisi, et la
 * surface qui prend la souris. */

import { useEffect, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { FAMILLES_STUDIO, type SlugPlugin } from './plugins.ts';

//ms comment : A band of the ribbon that carries names
interface Bande {
  /** Le milieu de la bande, du bord gauche jusqu'en haut de l'ouverture. */
  //ms comment : Path of the page or file
  readonly chemin: string;
  //ms comment : Its thickness
  readonly epaisseur: number;
  //ms comment : Body text
  readonly corps: number;
  /** Ou commence chaque nom sur le chemin, et sa longueur. */
  //ms comment : Number of places
  readonly places: readonly (readonly [debut: number, longueur: number])[];
}
//ms comment : What the mouse does on a name
export interface GestesDuNom {
  //ms comment : Chooses the plugin
  readonly onClick: () => void;
  //ms comment : Shows it for a moment
  readonly onPointerEnter: (e: PointerEvent) => void;
  //ms comment : Stops showing it
  readonly onPointerLeave: () => void;
}

/* L'air entre deux noms, en corps de texte : large, sauf si la place manque. */
//ms comment : Space between two names
const AIR = 1.7;

//ms comment : Measures the bands on the page
function relever(liste: HTMLUListElement): readonly Bande[] {
  const ouverture = liste.closest('.stu-ouverture');
  const pinceau = document.createElement('canvas').getContext('2d');
  if (!ouverture || !pinceau) return [];
  const cadre = ouverture.getBoundingClientRect();
  const barre = document.querySelector('.entete-site')?.getBoundingClientRect().height ?? 0;
  return [...liste.children].map((li, rang) => {
    const trait = getComputedStyle(li, '::before');
    const epaisseur = li.getBoundingClientRect().height;
    const x = cadre.width - parseFloat(trait.right) - epaisseur / 2;
    const y = cadre.height - parseFloat(trait.bottom) - epaisseur / 2;
    const rayon = parseFloat(trait.borderBottomRightRadius) - epaisseur / 2;
    const depart = (li.querySelector('.stu-famille-nom')?.getBoundingClientRect().right ?? 0) - cadre.left;
    /* le chemin s'arrete sous la barre du site */
    const fin = x - rayon + (Math.PI / 2) * rayon + (y - rayon) - barre - epaisseur / 2;

    const noms = FAMILLES_STUDIO[rang]?.[1] ?? [];
    let corps = Math.min(21, epaisseur * 0.36);
    pinceau.font = `500 100px ${getComputedStyle(li).fontFamily}`;
    const larges = noms.map(([, nom]) => pinceau.measureText(nom).width / 100);
    const total = larges.reduce((a, b) => a + b, 0) + AIR * (noms.length - 1);
    corps = Math.min(corps, (fin - depart) / total);
    let ici = depart;
    const places = larges.map((l): readonly [number, number] => {
      const place = [ici, l * corps] as const;
      ici += (l + AIR) * corps;
      return place;
    });
    return { chemin: `M0 ${y}H${x - rayon}A${rayon} ${rayon} 0 0 0 ${x} ${y - rayon}V0`, epaisseur, corps, places };
  });
}

//ms comment : The bands, measured again when the page changes
export function useBandes(liste: RefObject<HTMLUListElement | null>, enRuban: boolean): readonly Bande[] | null {
  //ms comment : The bands, null before the first measure
  const [bandes, setBandes] = useState<readonly Bande[] | null>(null);
  //ms comment : Follows the size of the page
  useEffect(() => {
    const ul = liste.current;
    const ouverture = ul?.closest('.stu-ouverture');
    if (!enRuban || !ul || !ouverture) return;
    let vivant = true;
    //ms comment : Measures them again
    const refaire = (): void => {
      if (vivant) setBandes(relever(ul));
    };
    const oeil = new ResizeObserver(refaire);
    oeil.observe(ouverture);
    void document.fonts.ready.then(refaire);
    return () => {
      vivant = false;
      oeil.disconnect();
    };
  }, [liste, enRuban]);
  return bandes;
}

//ms comment : Writes the names along a band
export function NomsEnCourbe({
  id,
  noms,
  bande: { chemin, epaisseur, corps, places },
  choisi,
  gestes,
}: {
  readonly id: string;
  readonly noms: readonly (readonly [SlugPlugin, string])[];
  readonly bande: Bande;
  readonly choisi: SlugPlugin;
  readonly gestes: (slug: SlugPlugin) => GestesDuNom;
}) {
  /* Les bouts ronds depassent du trait d'une demi-epaisseur : il commence dans le mot. */
  const retrait = corps * 0.1;
  return (
    <svg className="stu-courbe" fontSize={corps}>
      <path id={`bande-${id}`} className="stu-courbe-bande" d={chemin} strokeWidth={epaisseur} />
      {noms.map(([slug, nom], n) => {
        const [debut, longueur] = places[n] ?? [0, 0];
        const { onClick, ...survol } = gestes(slug);
        return (
          <g
            key={slug}
            className="stu-courbe-nom"
            role="button"
            tabIndex={0}
            aria-label={nom}
            aria-pressed={slug === choisi}
            style={{ transitionDelay: `${n * 22}ms` }}
            onClick={onClick}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              onClick();
            }}
            {...survol}
          >
            {/* la marque du nom choisi : un bout de la bande, courbe comme elle, aux bouts ronds */}
            <path
              d={chemin}
              strokeWidth={corps * 1.75}
              strokeDasharray={`${Math.max(0, longueur - 2 * retrait)} 99999`}
              strokeDashoffset={-(debut + retrait)}
            />
            <text dy="0.34em">
              <textPath href={`#bande-${id}`} startOffset={debut}>
                {nom}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
}
