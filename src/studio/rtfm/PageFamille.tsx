/* LA PAGE D'UNE FAMILLE D'EFFETS : courte, sans affiches ni rubans (Mika, 31
 * decembre 2026). Une ligne par effet. Les trois sons d'un effet gardent la
 * meme place dans la boucle : on compare avec et sans au meme moment. */

import { useEffect } from 'react';
import { langue, t } from '../../langue/langue.ts';
import { EnTeteStudio } from '../BarreStudio.tsx';
import { FilAriane } from '../StudioPagesSeo.tsx';
import { dossierDuGuide } from './adresses.ts';
import { Signe } from './Blocs.tsx';
import type { Effet, Famille } from './familles.ts';
import { arreter, basculerTon, useSon } from './son.ts';
import './rtfm.css';

//ms comment : 0 for French, 1 for English
const L = langue === 'en' ? 1 : 0;

//ms comment : One effect: its face, what it does, its sounds and its settings
function UnEffet({ famille, effet }: { readonly famille: string; readonly effet: Effet }) {
  const s = useSon();
  const dossier = dossierDuGuide(famille);
  return (
    <section id={`rtfm-${effet.slug}`} className="rtfm-effet" aria-labelledby={`rtfm-t-${effet.slug}`}>
      <img
        className="rtfm-effet-face"
        src={`${dossier}images/${effet.slug}-${langue}.webp`}
        width={effet.image[0]}
        height={effet.image[1]}
        alt={effet.nom}
        loading="lazy"
        decoding="async"
      />
      <div>
        <h2 id={`rtfm-t-${effet.slug}`}>
          <img src={`${dossier}${effet.slug}.svg`} width={30} height={30} alt="" />
          {effet.nom}
        </h2>
        <p className="rtfm-effet-quoi">{effet.quoi[L]}</p>
        <div className="rtfm-effet-sons" role="group" aria-label={effet.boucle[L]}>
          <span>{effet.boucle[L]}</span>
          {effet.sons.map((x) => {
            const id = `${effet.slug}-${x.id}`;
            const joue = s.id === id;
            return (
              <button key={x.id} type="button" aria-pressed={joue} onClick={() => basculerTon(id, `${dossier}sons/${id}.mp3`, effet.slug)}>
                <Signe joue={joue} />
                {x.preset ?? (L ? 'Dry' : 'Sans')}
              </button>
            );
          })}
        </div>
        <dl>
          {effet.reglages.map(([nom, ...quoi]) => (
            <div key={nom}>
              <dt>{nom}</dt>
              <dd>{quoi[L]}</dd>
            </div>
          ))}
        </dl>
        <p className="rtfm-effet-astuce">{effet.astuce[L]}</p>
      </div>
    </section>
  );
}

//ms comment : The page of a family of effects
export default function PageFamille({ famille, effet }: { readonly famille: Famille; readonly effet?: string | undefined }) {
  //ms comment : Title of the tab
  useEffect(() => {
    document.title = `${famille.titre[L]}, RTFM | Sonaa Studio`;
    return arreter;
  }, [famille]);
  //ms comment : Goes to the effect asked by the address, or to the top
  useEffect(() => {
    if (effet) document.getElementById(`rtfm-${effet}`)?.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [effet]);
  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo rtfm rtfm-famille">
        <header className="rtfm-famille-tete">
          <FilAriane
            items={[
              { nom: 'SONAA', href: L ? '/en/' : '#/' },
              { nom: 'Sonaa Studio', href: '#/studio' },
              { nom: 'RTFM', href: '#/studio/rtfm' },
              { nom: famille.titre[L] },
            ]}
          />
          <h1>{famille.titre[L]}</h1>
          <p>{famille.phrase[L]}</p>
          <ul>
            {famille.effets.map((e) => (
              <li key={e.slug}>
                <a href={`#/studio/rtfm/${e.slug}`}>
                  <img src={`${dossierDuGuide(famille.slug)}${e.slug}.svg`} width={24} height={24} alt="" />
                  {e.nom}
                </a>
              </li>
            ))}
          </ul>
        </header>
        {famille.effets.map((e) => (
          <UnEffet key={e.slug} famille={famille.slug} effet={e} />
        ))}
        <p className="rtfm-famille-retour">
          <a className="rtfm-lien" href="#/studio/rtfm">
            {t.rtfm.retour}
          </a>
        </p>
      </main>
    </>
  );
}
