/* LES CHAPITRES DE SONAA STUDIO : ses deux vues, le mur d'affiches, puis sa
 * fiche (ADR-136, ADR-141).
 *
 * RIEN N'EST REDESSINE : toutes les images sortent du logiciel, dans le theme
 * et la langue du visiteur. */

import type { ReactNode } from 'react';
import { t } from '../langue/langue.ts';
import { MurDAffiches } from './Affiches.tsx';
import { Ecran } from './Ecran.tsx';
import './studio.css';

//ms comment : A chapter of the page
export function Chapitre({ cle, children }: { readonly cle: 'vues' | 'synthes' | 'batteries' | 'platines' | 'effets'; readonly children: ReactNode }) {
  const mots = t.studioPage[cle];
  return (
    <section className="stu-chapitre stu-large" aria-labelledby={`stu-${cle}`}>
      <div className="stu-chapitre-tete">
        <h2 className="stu-chapitre-titre" id={`stu-${cle}`}>
          {mots.titre}
        </h2>
        <p>{mots.texte}</p>
      </div>
      {children}
    </section>
  );
}

//ms comment : Pictures of the app
export function Vues({ ecrans }: { readonly ecrans: readonly ('live' | 'track' | 'clips')[] }) {
  return (
    <div className="stu-mur">
      {ecrans.map((ecran) => (
        <figure key={ecran} className="stu-vue">
          <Ecran ecran={ecran} />
          <figcaption>
            <strong>{t.studioEcrans[ecran].nom}</strong> {t.studioEcrans[ecran].detail}.
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Synthes, batteries, platines, effets, puis ce qu'il y a dans la boite. */
//ms comment : Every chapter
export function ChapitresDuStudio() {
  return (
    <>
      <MurDAffiches />
      <section className="stu-chapitre stu-large" aria-labelledby="stu-boite">
        <h2 className="stu-chapitre-titre" id="stu-boite">
          {t.studioPage.boiteTitre}
        </h2>
        <dl className="stu-boite">
          {t.studioPage.boite.map(([mot, valeur]) => (
            <div key={mot}>
              <dt>{mot}</dt>
              <dd>{valeur}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
