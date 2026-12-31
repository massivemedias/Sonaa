/* L'AIDE DE SONAA STUDIO, #/studio/aide. Voir docs/adr/ADR-154-ecrire-a-sonaa.md.
 *
 * Installer, puis ce qui coince le plus souvent, puis ecrire. Le mode d'emploi
 * des plugins a ses pages a lui : ici, rien que ce qui empeche de commencer. */

import { useEffect } from 'react';
import { BoutonContact } from '../atlas/BoutonContact.tsx';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { t } from '../langue/langue.ts';
import { DISCORD_STUDIO } from '../lib/studio.ts';
import { EnTeteStudio } from './BarreStudio.tsx';
import { FilAriane, FinStudio } from './StudioPagesSeo.tsx';
import './aide-studio.css';

//ms comment : The help page of Sonaa Studio
export function AideStudio() {
  const mots = t.contact.aide;
  const seo = t.studioSeo;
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
          <header className="tete-affiche" data-fond="sapin">
            <AfficheDePage de="profil" />
            <FilAriane items={[{ nom: 'SONAA', href: '#/' }, { nom: 'Sonaa Studio', href: '#/studio' }, { nom: mots.titre }]} />
            <h1>{mots.titre}</h1>
            <p>{mots.chapeau}</p>
          </header>
        </div>
        <section className="stu-large stu-seo-corps">
          <h2 className="stu-seo-sous-titre">{mots.installer}</h2>
          <div className="aid-systemes">
            {mots.etapes.map((s) => (
              <section key={s.nom}>
                <h3>{s.nom}</h3>
                <ol className="aid-etapes">
                  {s.suite.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
          <dl className="stu-boite">
            <div>
              <dt>{seo.ficheSystemes}</dt>
              <dd>{seo.ficheSystemesVal}</dd>
            </div>
            <div>
              <dt>{seo.fichePlugins}</dt>
              <dd>{seo.fichePluginsVal}</dd>
            </div>
          </dl>

          <h2 className="stu-seo-sous-titre">{t.premierMorceau.titre}</h2>
          <p className="aid-texte">{t.premierMorceau.chapeau}</p>
          <a className="stu-geste" href="#/studio/morceau">
            {t.premierMorceau.demo}
          </a>

          <h2 className="stu-seo-sous-titre">{mots.manuelTitre}</h2>
          <p className="aid-texte">{mots.manuelTexte}</p>
          <a className="stu-geste" href="#/studio/rtfm">
            {mots.manuelBouton}
          </a>

          <h2 className="stu-seo-sous-titre">{mots.pannesTitre}</h2>
          <dl className="stu-boite">
            {mots.pannes.map((p) => (
              <div key={p.q}>
                <dt>{p.q}</dt>
                <dd>{p.r}</dd>
              </div>
            ))}
          </dl>

          <h2 className="stu-seo-sous-titre">{mots.ecrireTitre}</h2>
          <p className="aid-texte">{mots.ecrireTexte}</p>
          <BoutonContact className="stu-geste">{mots.ecrireBouton}</BoutonContact>

          <h2 className="stu-seo-sous-titre">{mots.discordTitre}</h2>
          <p className="aid-texte">{mots.discordTexte}</p>
          <a className="stu-geste" href={DISCORD_STUDIO} target="_blank" rel="noopener noreferrer">
            {mots.discordBouton}
          </a>
        </section>
        <FinStudio />
      </main>
    </>
  );
}
