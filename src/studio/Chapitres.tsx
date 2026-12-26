/* LES CHAPITRES DE SONAA STUDIO : ses captures par famille, puis sa fiche. Sur
 * sa page et sur l'accueil (ADR-136, ADR-139).
 *
 * RIEN N'EST REDESSINE : toutes les images sortent du logiciel, dans le theme
 * et la langue du visiteur. */

import type { ReactNode } from 'react';
import { langue, t } from '../langue/langue.ts';
import { useTheme } from '../lib/theme.ts';
import { captureDe, mesureDe, nomDuPlugin, type NomDeCapture, type SlugPlugin } from './plugins.ts';
import './studio.css';

/** Une rangee de captures de meme hauteur : chacune prend une part de la
    largeur a la mesure de sa forme. */
function Rangee({ noms, muette = false }: { readonly noms: readonly NomDeCapture[]; readonly muette?: boolean }) {
  const theme = useTheme();
  return (
    <div className={muette ? 'stu-mur stu-mur-serre' : 'stu-mur'}>
      {noms.map((nom) => {
        const slug = nom.replace(/-grand$/, '') as SlugPlugin;
        const m = mesureDe(nom);
        return (
          <figure key={nom} className={nom.endsWith('-grand') ? 'stu-vue' : 'stu-vue stu-vue-piste'} style={{ flexGrow: m.width / m.height }}>
            <img src={captureDe(nom, theme)} alt={`${nomDuPlugin(slug)}. ${t.studioPage.plugins[slug]}`} {...m} loading="lazy" decoding="async" />
            {!muette && (
              <figcaption>
                <strong>{nomDuPlugin(slug)}</strong> {t.studioPage.plugins[slug]}
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}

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
      <Chapitre cle="synthes">
        <Rangee noms={['limbo-grand']} />
        <Rangee noms={['wave-grand', 'tandem-grand']} />
        <Rangee noms={['bass']} />
        <Rangee noms={['touch-grand', 'vintage']} />
        <Rangee noms={['arp-grand', 'patch-grand']} />
      </Chapitre>
      <Chapitre cle="batteries">
        <Rangee noms={['drum-box-grand']} />
        <Rangee noms={['cargo-grand']} />
        <Rangee noms={['kick', 'snare', 'hat', 'clap']} muette />
        <Rangee noms={['tom', 'cymbal', 'bell', 'perc']} muette />
      </Chapitre>
      <Chapitre cle="platines">
        <Rangee noms={['decks-grand']} />
        <Rangee noms={['sampler-grand', 'editor-grand']} />
      </Chapitre>
      <Chapitre cle="effets">
        <Rangee noms={['filter-grand', 'disto-grand']} />
        <Rangee noms={['reverb-grand', 'multiband-grand']} />
        <Rangee noms={['comp-grand', 'hell-grand']} />
      </Chapitre>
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
