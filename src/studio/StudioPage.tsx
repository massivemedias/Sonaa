/* LA PAGE DE SONAA STUDIO. Voir docs/adr/ADR-136-page-sonaa-studio.md.
 *
 * Mika, le 25 decembre 2026 : « bientot disponible sur Mac et Windows, et mets
 * tous les plugins interessants la-dedans, fais une belle page attirante ».
 * Puis, devant une affiche sur aplat jaune : « pourquoi tu continues pas dans
 * un trip de l'image 1 », l'accueil en Retro et son ruban.
 *
 * ELLE OUVRE DONC COMME L'ACCUEIL : le nom sur la nuit, puis les sept familles
 * de plugins, qui sont en Retro les sept bandes du meme ruban, et la rangee
 * d'appareils du logiciel (Programme.tsx).
 *
 * L'ACCUEIL MONTRE LES MEMES CHOSES depuis le 26 decembre 2026 (ADR-139) : tout
 * ce qui est commun vit dans Programme.tsx et Chapitres.tsx.
 *
 * RIEN N'EST REDESSINE : toutes les images sortent du logiciel, dans le theme
 * et la langue du visiteur. */

import { useEffect } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { etatDuStudio, MENTION_VST, NOM_STUDIO } from '../lib/studio.ts';
import { Chapitre, ChapitresDuStudio, Vues } from './Chapitres.tsx';
import { GesteStudio } from './GesteStudio.tsx';
import { Familles, RangeeDAppareils, useProgramme } from './Programme.tsx';
import { Ruban } from './Ruban.tsx';
import { TitreStudio } from './TitreStudio.tsx';
import './studio.css';

/* LES ADRESSES DU MENU : #/studio/synthes descend au chapitre des synthes, et
   #/studio remonte en haut (src/atlas/sous-menus.ts). */
const allerAuChapitre = (glisser: boolean): void => {
  const cle = /^#\/studio\/([a-z]+)/.exec(window.location.hash)?.[1];
  const doux = glisser && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = doux ? 'smooth' : 'auto';
  const chapitre = cle ? document.getElementById(`stu-${cle}`) : null;
  if (chapitre) chapitre.scrollIntoView({ behavior });
  else if (glisser) window.scrollTo({ top: 0, behavior });
};

function Ouverture() {
  const programme = useProgramme();
  return (
    <section className="stu-affiche">
      <div className="stu-ouverture">
        <div className="stu-colonne">
          <div className="stu-tete">
            <TitreStudio niveau={1} />
            <div className="stu-mots">
              <p className="stu-phrase">{t.studioPage.phrase}</p>
              <GesteStudio />
            </div>
          </div>
          <Familles programme={programme} />
        </div>
      </div>
      <RangeeDAppareils programme={programme} pressee />
    </section>
  );
}

export function StudioPage() {
  useEffect(() => {
    document.title = `${NOM_STUDIO}, ${etatDuStudio(langue)} · SONAA`;
    const auChangement = (): void => {
      if (window.location.hash.startsWith('#/studio')) allerAuChapitre(true);
    };
    allerAuChapitre(false);
    window.addEventListener('hashchange', auChangement);
    return () => window.removeEventListener('hashchange', auChangement);
  }, []);
  return (
    <>
      <EnTeteSite />
      <main className="stu">
        <Ouverture />
        <Chapitre cle="vues">
          <Vues ecrans={['live']} />
          <Vues ecrans={['track', 'clips']} />
        </Chapitre>
        <ChapitresDuStudio />
        <div className="stu-fin">
          <Ruban />
          <div className="stu-large">
            <div className="stu-tete">
              <TitreStudio niveau={2} />
              <GesteStudio />
            </div>
          </div>
        </div>
        <p className="stu-large stu-mention" lang="en">
          {MENTION_VST}
        </p>
        <PiedDePage />
      </main>
    </>
  );
}
