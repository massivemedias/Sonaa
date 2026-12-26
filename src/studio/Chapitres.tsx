/* LES CHAPITRES DE SONAA STUDIO : ses deux vues, le mur d'affiches, puis sa
 * fiche (ADR-136, ADR-141).
 *
 * RIEN N'EST REDESSINE : toutes les images sortent du logiciel, dans le theme
 * et la langue du visiteur. */

import type { ReactNode } from 'react';
import { langue, t } from '../langue/langue.ts';
import { useTheme } from '../lib/theme.ts';
import { MurDAffiches } from './Affiches.tsx';
import './studio.css';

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

export function Vues({ ecrans }: { readonly ecrans: readonly ('live' | 'track' | 'clips')[] }) {
  const theme = useTheme();
  const fichier = (ecran: string, bout = ''): string => `${import.meta.env.BASE_URL}studio/${ecran}-${theme}-${langue}${bout}.webp`;
  return (
    <div className="stu-mur">
      {ecrans.map((ecran) => (
        <figure key={ecran} className="stu-vue">
          <picture>
            <source media="(max-width: 720px)" srcSet={fichier(ecran, '-tel')} width={1080} height={1200} />
            <img src={fichier(ecran)} alt={t.studioEcrans[ecran].image} width={2160} height={1350} loading="lazy" decoding="async" />
          </picture>
          <figcaption>
            <strong>{t.studioEcrans[ecran].nom}</strong> {t.studioEcrans[ecran].detail}.
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Synthes, batteries, platines, effets, puis ce qu'il y a dans la boite. */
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
