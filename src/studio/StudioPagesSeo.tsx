/* PAGES SEO DE SONAA STUDIO : 12 guides, 7 familles et 52 fiches plugins.
 * Voir docs/adr/ADR-146-seo-complet-sonaa-studio.md.
 *
 * Meme grammaire visuelle que le site (ADR-142) : en-tete en affiche
 * (.tete-affiche + AfficheDePage), filets horizontaux facon .stu-boite,
 * vraies captures du logiciel sans cadre ni ombre, Ruban en fermeture.
 * Aucun libelle francais en dur : tout passe par t.studioSeo et t.studioPage. */

import { useEffect } from 'react';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { BoutonContact } from '../atlas/BoutonContact.tsx';
import { AfficheDePage, type FigureDePage } from '../design/AfficheDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { DISCORD_STUDIO, MENTION_VST } from '../lib/studio.ts';
import { EnTeteStudio } from './BarreStudio.tsx';
import { GesteStudio } from './GesteStudio.tsx';
import { captureDe, FAMILLES_STUDIO, mesureDe, nomDuPlugin, type FamilleStudio, type SlugPlugin } from './plugins.ts';
import { aSonGuide } from './rtfm/guides.ts';
import { Ruban } from './Ruban.tsx';
import {
  familleDuPlugin,
  GUIDES_STUDIO,
  guideParId,
  guidesPourPlugin,
  STYLES_PAR_FAMILLE_STUDIO,
  type GuideStudioId,
} from './seo-guides.ts';
import { TitreStudio } from './TitreStudio.tsx';
import './studio.css';
import './studio-seo.css';

//ms comment : Drawing at the top of each family page
const FIGURE_FAMILLE: Record<FamilleStudio, FigureDePage> = {
  synthes: 'styles',
  batteries: 'mixtapes',
  platines: 'labels',
  timbre: 'news',
  espace: 'atlas',
  dynamique: 'calendrier',
  outils: 'profil',
};

//ms comment : Background of each family page
const FOND_FAMILLE: Record<FamilleStudio, 'nuit' | 'sapin' | 'creme'> = {
  synthes: 'nuit',
  batteries: 'sapin',
  platines: 'creme',
  timbre: 'nuit',
  espace: 'sapin',
  dynamique: 'creme',
  outils: 'nuit',
};

//ms comment : The path back to the main page
export function FilAriane({ items }: { readonly items: readonly { readonly nom: string; readonly href?: string }[] }) {
  return (
    <nav className="stu-fil" aria-label={t.studioSeo.filArianeLabel}>
      {items.map((item, i) => (
        <span key={item.nom}>
          {i > 0 && <span aria-hidden="true"> / </span>}
          {item.href ? <a href={item.href}>{item.nom}</a> : <span aria-current="page">{item.nom}</span>}
        </span>
      ))}
    </nav>
  );
}

//ms comment : The bottom of these pages
export function FinStudio() {
  return (
    <>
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
    </>
  );
}

/** Sections de maillage sur la page principale /studio/ (guides, familles, FAQ). */
//ms comment : Guides, families and questions on the main page
export function SectionsSeoStudio() {
  const seo = t.studioSeo;
  return (
    <>
      <section className="stu-chapitre stu-large" aria-labelledby="stu-explorer">
        <div className="stu-chapitre-tete">
          <h2 className="stu-chapitre-titre" id="stu-explorer">
            {seo.explorerTitre}
          </h2>
          <p>{seo.explorerTexte}</p>
        </div>
        <dl className="stu-boite">
          {FAMILLES_STUDIO.map(([famille, plugins]) => (
            <div key={famille}>
              <dt>
                <a className="stu-seo-lien-fort" href={`#/studio/famille/${famille}`}>
                  {t.studioPage.familles[famille]}
                </a>
              </dt>
              <dd className="stu-seo-liste-liens">
                {plugins.map(([slug, nom]) => (
                  <a key={slug} href={`#/studio/plugin/${slug}`}>
                    {nom}
                  </a>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="stu-chapitre stu-large" aria-labelledby="stu-guides">
        <div className="stu-chapitre-tete">
          <h2 className="stu-chapitre-titre" id="stu-guides">
            {seo.guidesTitre}
          </h2>
          <p>{seo.guidesTexte}</p>
        </div>
        <ul className="stu-seo-guides">
          {GUIDES_STUDIO.map((g) => (
            <li key={g.id}>
              <a href={`#/studio/guide/${g.id}`}>
                <strong>{seo.guides[g.id].h1}</strong>
                <span>{seo.guides[g.id].description}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="stu-chapitre stu-large" aria-labelledby="stu-faq">
        <h2 className="stu-chapitre-titre" id="stu-faq">
          {seo.faqTitre}
        </h2>
        <dl className="stu-boite">
          {seo.faq.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.r}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="stu-chapitre stu-large" aria-labelledby="stu-contact">
        <div className="stu-chapitre-tete">
          <h2 className="stu-chapitre-titre" id="stu-contact">
            {t.contact.fin.titre}
          </h2>
          <p>{t.contact.fin.texte}</p>
        </div>
        <div className="stu-gestes">
          <BoutonContact className="stu-savoir">{t.contact.aide.ecrireBouton}</BoutonContact>
          <a className="stu-savoir" href={DISCORD_STUDIO} target="_blank" rel="noopener noreferrer">
            {t.contact.aide.discordBouton}
          </a>
          <a className="stu-savoir" href="#/studio/aide">
            {t.contact.aide.menu}
          </a>
          <a className="stu-savoir" href="#/studio/obtenir">
            {t.contact.commande.menu}
          </a>
        </div>
      </section>
    </>
  );
}

//ms comment : The page of a guide
export function StudioGuidePage({ id }: { readonly id: GuideStudioId }) {
  const def = guideParId(id) ?? GUIDES_STUDIO[0]!;
  const txt = t.studioSeo.guides[def.id];
  const autres = GUIDES_STUDIO.filter((g) => g.id !== def.id);
  const prefixe = langue === 'en' ? '/en' : '';

  //ms comment : Sets the title and goes to the top
  useEffect(() => {
    poserTitrePage(txt.titreSeo);
    window.scrollTo(0, 0);
  }, [txt.titreSeo]);

  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche" data-fond={def.fond ?? 'nuit'} data-titre="long">
            <AfficheDePage de={FIGURE_FAMILLE[def.famille]} />
            <FilAriane
              items={[
                { nom: 'SONAA', href: prefixe ? `${prefixe}/` : '#/' },
                { nom: 'Sonaa Studio', href: '#/studio' },
                { nom: txt.h1 },
              ]}
            />
            <h1>{txt.h1}</h1>
            <p>{txt.chapeau}</p>
            <div className="stu-seo-action">
              <GesteStudio />
            </div>
          </header>
        </div>

        <section className="stu-large stu-seo-corps">
          <div className="stu-seo-sections">
            {txt.sections.map((s) => (
              <article key={s.titre} className="stu-seo-section">
                <h2>{s.titre}</h2>
                <p>{s.texte}</p>
              </article>
            ))}
          </div>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.pluginsInclus}</h2>
          <div className="stu-seo-plugins-grille">
            {def.plugins.map((slug) => (
              <figure key={slug} className="stu-vue stu-seo-carte-plugin">
                <a href={`#/studio/plugin/${slug}`} className="stu-seo-img-lien">
                  <img
                    src={captureDe(slug)}
                    alt={`${nomDuPlugin(slug)}. ${t.studioPage.plugins[slug]}`}
                    {...mesureDe(slug)}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <figcaption>
                  <a href={`#/studio/plugin/${slug}`}>
                    <strong>{nomDuPlugin(slug)}</strong>
                  </a>{' '}
                  {t.studioPage.plugins[slug]}
                </figcaption>
              </figure>
            ))}
          </div>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.faqTitre}</h2>
          <dl className="stu-boite">
            {txt.faq.map((item) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.r}</dd>
              </div>
            ))}
          </dl>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.stylesLies}</h2>
          <p className="stu-seo-liens-rangee">
            {def.styles.map(([chemin, nom]) => (
              <a key={chemin} href={`${prefixe}${chemin}`}>
                {nom}
              </a>
            ))}
            <a href={`#/studio/famille/${def.famille}`}>{t.studioPage.familles[def.famille]}</a>
            <a href="#/studio">{t.studioSeo.retourStudio}</a>
          </p>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.guidesLies}</h2>
          <ul className="stu-seo-guides">
            {autres.slice(0, 6).map((g) => (
              <li key={g.id}>
                <a href={`#/studio/guide/${g.id}`}>
                  <strong>{t.studioSeo.guides[g.id].h1}</strong>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <FinStudio />
      </main>
    </>
  );
}

//ms comment : The page of a family of plugins
export function StudioFamillePage({ famille }: { readonly famille: FamilleStudio }) {
  const entree = FAMILLES_STUDIO.find(([f]) => f === famille) ?? FAMILLES_STUDIO[0];
  const plugins = entree[1];
  const txt = t.studioSeo.familles[famille];
  const prefixe = langue === 'en' ? '/en' : '';

  //ms comment : Sets the title and goes to the top
  useEffect(() => {
    poserTitrePage(txt.titreSeo);
    window.scrollTo(0, 0);
  }, [txt.titreSeo]);

  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche" data-fond={FOND_FAMILLE[famille]} data-titre="long">
            <AfficheDePage de={FIGURE_FAMILLE[famille]} />
            <FilAriane
              items={[
                { nom: 'SONAA', href: prefixe ? `${prefixe}/` : '#/' },
                { nom: 'Sonaa Studio', href: '#/studio' },
                { nom: t.studioPage.familles[famille] },
              ]}
            />
            <h1>{txt.h1}</h1>
            <p>{txt.chapeau}</p>
            <div className="stu-seo-action">
              <GesteStudio />
            </div>
          </header>
        </div>

        <section className="stu-large stu-seo-corps">
          <ul className="stu-seo-famille-liste">
            {plugins.map(([slug, nom]) => (
              <li key={slug} className="stu-seo-famille-item">
                <div className="stu-seo-famille-txt">
                  <h2>
                    <a href={`#/studio/plugin/${slug}`}>{nom}</a>
                  </h2>
                  <p>{t.studioPage.plugins[slug]}</p>
                  <a className="stu-seo-voir" href={`#/studio/plugin/${slug}`}>
                    {t.studioSeo.voirFiche}
                  </a>
                </div>
                <a href={`#/studio/plugin/${slug}`} className="stu-seo-img-lien">
                  <img
                    src={captureDe(slug)}
                    alt={`${nom}. ${t.studioPage.plugins[slug]}`}
                    {...mesureDe(slug)}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              </li>
            ))}
          </ul>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.faqTitre}</h2>
          <dl className="stu-boite">
            {txt.faq.map((item) => (
              <div key={item.q}>
                <dt>{item.q}</dt>
                <dd>{item.r}</dd>
              </div>
            ))}
          </dl>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.stylesLies}</h2>
          <p className="stu-seo-liens-rangee">
            {STYLES_PAR_FAMILLE_STUDIO[famille].map(([chemin, nom]) => (
              <a key={chemin} href={`${prefixe}${chemin}`}>
                {nom}
              </a>
            ))}
          </p>

          <h2 className="stu-seo-sous-titre">{t.studioSeo.toutesFamilles}</h2>
          <p className="stu-seo-liens-rangee">
            {FAMILLES_STUDIO.filter(([f]) => f !== famille).map(([f]) => (
              <a key={f} href={`#/studio/famille/${f}`}>
                {t.studioPage.familles[f]}
              </a>
            ))}
            <a href="#/studio">{t.studioSeo.retourStudio}</a>
          </p>
        </section>

        <FinStudio />
      </main>
    </>
  );
}

//ms comment : The page of a plugin
export function StudioPluginPage({ slug }: { readonly slug: SlugPlugin }) {
  const nom = nomDuPlugin(slug);
  const famille = familleDuPlugin(slug);
  const nomFamille = t.studioPage.familles[famille];
  const desc = t.studioPage.plugins[slug];
  const slogans = t.studioPage.slogans as Record<string, string | undefined>;
  const slogan = slogans[slug];
  const entree = FAMILLES_STUDIO.find(([f]) => f === famille) ?? FAMILLES_STUDIO[0];
  const voisins = entree[1].filter(([s]) => s !== slug);
  const guides = guidesPourPlugin(slug);
  const seo = t.studioSeo;
  const prefixe = langue === 'en' ? '/en' : '';

  //ms comment : Sets the title and goes to the top
  useEffect(() => {
    poserTitrePage(seo.pluginTitreSeo(nom, nomFamille));
    window.scrollTo(0, 0);
  }, [seo, nom, nomFamille]);

  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche" data-fond={FOND_FAMILLE[famille]}>
            <AfficheDePage de={FIGURE_FAMILLE[famille]} />
            <FilAriane
              items={[
                { nom: 'SONAA', href: prefixe ? `${prefixe}/` : '#/' },
                { nom: 'Sonaa Studio', href: '#/studio' },
                { nom: nomFamille, href: `#/studio/famille/${famille}` },
                { nom },
              ]}
            />
            <h1>{nom}</h1>
            <p>{slogan ? `${slogan} ${desc}` : `${desc} ${seo.pluginSousTitre(nom, nomFamille)}`}</p>
            <div className="stu-seo-action">
              <GesteStudio />
            </div>
          </header>
        </div>

        <section className="stu-large stu-seo-corps">
          <figure className="stu-vue stu-seo-capture-seule">
            <img src={captureDe(slug)} alt={`${nom}. ${desc}`} {...mesureDe(slug)} decoding="async" />
            <figcaption>
              <strong>{nom}</strong> {desc}
            </figcaption>
          </figure>

          {aSonGuide(slug) && (
            <p className="stu-seo-action">
              <a className="stu-geste" href={`#/studio/rtfm/${slug}`}>
                {t.rtfm.lireLeGuide(nom)}
              </a>
            </p>
          )}

          <h2 className="stu-seo-sous-titre">{seo.ficheTitre}</h2>
          <dl className="stu-boite">
            <div>
              <dt>{seo.ficheFamille}</dt>
              <dd>
                <a href={`#/studio/famille/${famille}`}>{nomFamille}</a>
              </dd>
            </div>
            <div>
              <dt>{seo.ficheSystemes}</dt>
              <dd>{seo.ficheSystemesVal}</dd>
            </div>
            <div>
              <dt>{seo.fichePlugins}</dt>
              <dd>{seo.fichePluginsVal}</dd>
            </div>
            <div>
              <dt>{seo.ficheExport}</dt>
              <dd>{seo.ficheExportVal}</dd>
            </div>
            <div>
              <dt>{seo.ficheLangues}</dt>
              <dd>{seo.ficheLanguesVal}</dd>
            </div>
            <div>
              <dt>{seo.ficheDispo}</dt>
              <dd>{seo.ficheDispoVal}</dd>
            </div>
          </dl>

          <h2 className="stu-seo-sous-titre">{seo.stylesLies}</h2>
          <p className="stu-seo-liens-rangee">
            {STYLES_PAR_FAMILLE_STUDIO[famille].map(([chemin, nom]) => (
              <a key={chemin} href={`${prefixe}${chemin}`}>
                {nom}
              </a>
            ))}
          </p>

          <h2 className="stu-seo-sous-titre">{seo.memeFamille}</h2>
          <p className="stu-seo-liens-rangee">
            {voisins.map(([s, n]) => (
              <a key={s} href={`#/studio/plugin/${s}`}>
                {n}
              </a>
            ))}
            <a href={`#/studio/famille/${famille}`}>{nomFamille}</a>
            <a href="#/studio">{seo.retourStudio}</a>
          </p>

          <h2 className="stu-seo-sous-titre">{seo.guidesLies}</h2>
          <ul className="stu-seo-guides">
            {guides.map((g) => (
              <li key={g.id}>
                <a href={`#/studio/guide/${g.id}`}>
                  <strong>{seo.guides[g.id].h1}</strong>
                  <span>{seo.guides[g.id].description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <FinStudio />
      </main>
    </>
  );
}
