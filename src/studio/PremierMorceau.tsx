/* TA PREMIERE TRACK (« ton premier morceau » le premier jour), #/studio/morceau (Mika, 31 decembre 2026 : « on fait
 * ca ! », puis, pour le film, « il nous faut ca a mort ! »). Voir
 * docs/adr/ADR-158-premier-morceau.md.
 *
 * Le film d'une minute en haut, puis les memes gestes un par un. Les images
 * sortent du meme tournage que le film : ce qu'on lit est ce qu'on vient de voir. */

import { useEffect } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { EnTeteStudio } from './BarreStudio.tsx';
import { FilAriane, FinStudio } from './StudioPagesSeo.tsx';
import './premier-morceau.css';

//ms comment : Where the film and the pictures of this page are
const DOSSIER = '/studio/premier/';

//ms comment : The page that leads to a first track
export function PremierMorceau() {
  const mots = t.premierMorceau;
  //ms comment : Sets the title and goes to the top
  useEffect(() => {
    document.title = mots.titreSeo;
    window.scrollTo(0, 0);
  }, [mots.titreSeo]);
  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche" data-fond="nuit">
            <AfficheDePage de="escalier" />
            <FilAriane items={[{ nom: 'SONAA', href: '#/' }, { nom: 'Sonaa Studio', href: '#/studio' }, { nom: mots.titre }]} />
            <h1>{mots.titre}</h1>
            <p>{mots.chapeau}</p>
          </header>
        </div>
        <section className="stu-large stu-seo-corps">
          <video className="pmo-film" src={`${DOSSIER}film-${langue}.mp4`} poster={`${DOSSIER}film-${langue}.webp`} width={1920} height={1080} controls playsInline preload="none" aria-label={mots.film} />
          <ol className="pmo-etapes">
            {mots.etapes.map((e) => (
              <li key={e.image}>
                <div className="pmo-mots">
                  <h2>{e.nom}</h2>
                  <p>{e.texte}</p>
                </div>
                <img src={`${DOSSIER}${e.image}-${langue}.webp`} alt={e.alt} width={1200} height={750} loading="lazy" decoding="async" />
              </li>
            ))}
          </ol>
          <h2 className="stu-seo-sous-titre">{mots.suiteTitre}</h2>
          <dl className="stu-boite">
            {mots.suite.map((s) => (
              <div key={s.q}>
                <dt>{s.q}</dt>
                <dd>{s.r}</dd>
              </div>
            ))}
          </dl>
          <p className="stu-seo-liens-rangee">
            <a href="#/studio/rtfm">{t.contact.aide.manuelBouton}</a>
            <a href="#/studio/aide">{t.contact.aide.menu}</a>
          </p>
        </section>
        <FinStudio />
      </main>
    </>
  );
}
