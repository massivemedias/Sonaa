/* READ THE FUCKIN' MANUAL ! Le mode d'emploi de Sonaa Studio (Mika,
 * 31 decembre 2026, ADR-155). Il vit dans Sonaa Studio : son menu est celui du
 * Studio (BarreStudio.tsx, ADR-156), et le fil dit ou l'on est.
 *
 * SON ACCUEIL EST FAIT D'IMAGES. La premiere version etait une liste de textes
 * en deux colonnes sous de grosses bandes : « c'est grossier, ca va pas, c'est
 * pas clair ». Le guide pret en grand, puis la vraie face de chaque plugin et
 * son nom, rien d'autre. */

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { AfficheDePage } from '../../design/AfficheDePage.tsx';
import { langue, t } from '../../langue/langue.ts';
import { EnTeteStudio } from '../BarreStudio.tsx';
import { captureDe, mesureDe } from '../plugins.ts';
import { FilAriane, FinStudio } from '../StudioPagesSeo.tsx';
import { GrandSon, UnBloc } from './Blocs.tsx';
import { chargerGuide, type GuideCharge } from './charger.ts';
import CATALOGUE from './donnees/catalogue.json';
import { aSonGuide, GUIDES_RTFM, type SlugGuide } from './guides.ts';
import { FAMILLES_RTFM, nomDuGuide, PLUGINS_RTFM, type PluginDuRtfm } from './registre.ts';
import { arreter } from './son.ts';
import './rtfm.css';

//ms comment : What each plugin is and what it is for, by its name
const FICHES = new Map(CATALOGUE.map((p) => [p.nom, p[langue]]));
//ms comment : Address of the manual
const ACCUEIL = '#/studio/rtfm';
//ms comment : Address of a guide
const adresse = (slug: string): string => `${ACCUEIL}/${slug}`;

//ms comment : Goes to a place of the page, gently
const descendre = (id: string, doux: boolean): void => {
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: doux && !calme ? 'smooth' : 'auto', block: 'start' });
};

//ms comment : Path back to the main page, for the home or a guide
function Fil({ slug }: { readonly slug?: SlugGuide }) {
  return (
    <FilAriane
      items={[
        { nom: 'SONAA', href: langue === 'en' ? '/en/' : '#/' },
        { nom: 'Sonaa Studio', href: '#/studio' },
        slug ? { nom: 'RTFM', href: ACCUEIL } : { nom: 'RTFM' },
        ...(slug ? [{ nom: nomDuGuide(slug) }] : []),
      ]}
    />
  );
}

//ms comment : A guide that is ready: the face of its plugin, large, a sound and the way in
function Vedette({ slug }: { readonly slug: SlugGuide }) {
  //ms comment : The guide, null while it loads
  const [guide, setGuide] = useState<GuideCharge['guide'] | null>(null);
  //ms comment : Loads the guide, for its sentence and its sound
  useEffect(() => {
    let la = true;
    void chargerGuide(slug, langue).then((g) => {
      if (la) setGuide(g.guide);
    });
    return () => {
      la = false;
      arreter();
    };
  }, [slug]);
  const nom = nomDuGuide(slug);
  return (
    <section className="rtfm-vedette" aria-labelledby={`rtfm-v-${slug}`}>
      <a href={adresse(slug)} tabIndex={-1} aria-hidden="true">
        <img src={captureDe(slug)} {...mesureDe(slug)} alt="" />
      </a>
      <div>
        <h2 id={`rtfm-v-${slug}`}>{nom}</h2>
        <p>{guide?.slogan}</p>
        <a className="stu-geste" href={adresse(slug)}>
          {t.rtfm.ouvrir(nom)}
        </a>
        <div className="rtfm-vedette-son">
          {guide && (
            <>
              <GrandSon slug={slug} son={guide.vedette} />
              <span>{guide.vedette.mot}</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

//ms comment : The drums with a tall and narrow face, shown whole and side by side
const PETITS: ReadonlySet<string> = new Set(['hat', 'clap', 'tom', 'cymbal', 'bell', 'perc']);

//ms comment : A plugin whose guide is not written yet: its face and its name
function Vignette({ p, demande }: { readonly p: PluginDuRtfm; readonly demande: boolean }) {
  const quoi = FICHES.get(p.nom)?.[0];
  const petit = PETITS.has(p.slug);
  //ms comment : The face, at half the size of its file
  const face = (
    <>
      <img src={`${import.meta.env.BASE_URL}studio/rtfm/faces/${p.slug}-${langue}.webp`} {...(petit ? { width: 120, height: 165 } : { width: 280, height: 108 })} alt="" loading="lazy" />
      <span>{p.nom}</span>
    </>
  );
  return (
    <li id={`rtfm-${p.slug}`} data-petit={petit ? '1' : undefined} data-demande={demande ? '1' : undefined}>
      {p.fiche ? (
        <a href={`#/studio/plugin/${p.fiche}`} title={quoi}>
          {face}
        </a>
      ) : (
        <div title={quoi}>{face}</div>
      )}
    </li>
  );
}

//ms comment : The home of the manual
function Accueil({ demande }: { readonly demande?: PluginDuRtfm | undefined }) {
  //ms comment : Title of the tab
  useEffect(() => {
    document.title = t.rtfm.titreSeo;
  }, []);
  //ms comment : Goes to the plugin asked by the app, or to the top
  useEffect(() => {
    if (demande) descendre('rtfm-suite', false);
    else window.scrollTo(0, 0);
  }, [demande]);
  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo rtfm">
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche rtfm-tete" data-fond="nuit">
            <AfficheDePage de="livre" />
            <Fil />
            <h1 lang="en">{t.rtfm.nom}</h1>
            <p>{t.rtfm.phrase}</p>
          </header>
        </div>
        <div className="stu-large rtfm-accueil">
          {GUIDES_RTFM.map((slug) => (
            <Vedette key={slug} slug={slug} />
          ))}
          <section id="rtfm-suite" className="rtfm-suite" aria-labelledby="rtfm-tous">
            <h2 id="rtfm-tous">{t.rtfm.tous}</h2>
            <p data-demande={demande ? '1' : undefined}>{demande ? t.rtfm.demande(demande.nom) : t.rtfm.tousTexte}</p>
            {FAMILLES_RTFM.map(([famille, plugins], i) => (
              <section key={famille} className="rtfm-famille" data-bande={(i % 7) + 1}>
                <h3>{t.studioPage.familles[famille]}</h3>
                <ul>
                  {plugins
                    .filter((p) => !aSonGuide(p.slug))
                    .map((p) => (
                      <Vignette key={p.slug} p={p} demande={p === demande} />
                    ))}
                </ul>
              </section>
            ))}
          </section>
        </div>
        <FinStudio />
      </main>
    </>
  );
}

//ms comment : Chapter being read
function useChapitre(charge: GuideCharge | null): string {
  //ms comment : Its name
  const [ici, setIci] = useState('');
  //ms comment : Looks at which chapter crosses the top third of the screen
  useEffect(() => {
    if (!charge) return;
    const guet = new IntersectionObserver(
      (vus) => {
        for (const v of vus) if (v.isIntersecting) setIci(v.target.id.slice('rtfm-'.length));
      },
      { rootMargin: '-28% 0px -70% 0px' }
    );
    /* l'affiche du haut n'a pas de nom : quand elle passe, aucun chapitre n'est lu */
    const tete = document.querySelector('.rtfm-tete');
    if (tete) guet.observe(tete);
    for (const c of charge.guide.chapitres) {
      const el = document.getElementById(`rtfm-${c.id}`);
      if (el) guet.observe(el);
    }
    return () => guet.disconnect();
  }, [charge]);
  return ici;
}

//ms comment : The guide of a plugin
function PageDuGuide({ slug, chapitre }: { readonly slug: SlugGuide; readonly chapitre?: string | undefined }) {
  //ms comment : The guide, null while it loads
  const [charge, setCharge] = useState<GuideCharge | null>(null);
  //ms comment : True once the page has opened: later moves are gentle
  const ouvert = useRef(false);
  const ici = useChapitre(charge);
  //ms comment : Loads the guide
  useEffect(() => {
    let la = true;
    ouvert.current = false;
    window.scrollTo(0, 0);
    void chargerGuide(slug, langue).then((g) => {
      if (la) setCharge(g);
    });
    return () => {
      la = false;
      arreter();
    };
  }, [slug]);
  //ms comment : Title of the tab
  useEffect(() => {
    if (charge) document.title = charge.guide.titreSeo;
  }, [charge]);
  //ms comment : Goes to the chapter of the address
  useEffect(() => {
    if (!charge) return;
    if (chapitre) descendre(`rtfm-${chapitre}`, ouvert.current);
    ouvert.current = true;
  }, [charge, chapitre]);
  //ms comment : Address of a chapter
  const vers = useCallback((id: string): string => `${adresse(slug)}/${id}`, [slug]);
  /* le lien du chapitre deja dans l'adresse ne change rien : on descend quand meme */
  //ms comment : Goes to a chapter even when the address does not change
  const auClic = (e: MouseEvent): void => {
    const a = e.target instanceof Element ? e.target.closest('a') : null;
    const id = a?.getAttribute('href')?.split(`${adresse(slug)}/`)[1];
    if (id) descendre(`rtfm-${id}`, true);
  };
  const guide = charge?.guide;
  return (
    <>
      <EnTeteStudio>
        {guide && (
          <details className="bst-liste rtfm-chapitres" name="bst">
            <summary>{t.rtfm.chapitres}</summary>
            <ol onClick={auClic}>
              {guide.chapitres.map((c) => (
                <li key={c.id}>
                  <a href={vers(c.id)}>{c.court}</a>
                </li>
              ))}
            </ol>
          </details>
        )}
      </EnTeteStudio>
      <main className="stu stu-seo rtfm" onClick={auClic}>
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche rtfm-tete" data-fond="sapin">
            <AfficheDePage de="escalier" />
            <Fil slug={slug} />
            <h1>{nomDuGuide(slug)}</h1>
            {guide && (
              <>
                <p className="rtfm-slogan">{guide.slogan}</p>
                <p>{guide.phrase}</p>
                <div className="rtfm-gestes-tete">
                  <GrandSon slug={slug} son={guide.vedette} />
                  <span>{guide.vedette.mot}</span>
                </div>
              </>
            )}
          </header>
        </div>
        <div className="stu-large rtfm-guide" aria-busy={!guide}>
          {guide && charge && (
            <>
              <nav className="rtfm-sommaire" aria-label={t.rtfm.chapitres}>
                <ol>
                  {guide.chapitres.map((c, i) => (
                    <li key={c.id} style={{ '--n': i } as CSSProperties}>
                      <a href={vers(c.id)} aria-current={ici === c.id ? 'location' : undefined}>
                        {c.court}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="rtfm-corps">
                {guide.chapitres.map((c) => (
                  <section key={c.id} id={`rtfm-${c.id}`} className="rtfm-chapitre" aria-labelledby={`rtfm-t-${c.id}`}>
                    <h2 id={`rtfm-t-${c.id}`}>{c.titre}</h2>
                    {c.blocs.map((b, i) => (
                      <UnBloc vers={vers} key={i} slug={slug} bloc={b} reglages={charge.reglages} />
                    ))}
                  </section>
                ))}
                <p className="rtfm-retour">
                  <a className="stu-geste" href={ACCUEIL}>
                    {t.rtfm.retour}
                  </a>
                </p>
              </div>
            </>
          )}
        </div>
        <FinStudio />
      </main>
    </>
  );
}

//ms comment : The manual: its home, or the guide of a plugin
export default function RtfmPage({ slug, chapitre }: { readonly slug?: string | undefined; readonly chapitre?: string | undefined }) {
  if (slug && aSonGuide(slug)) return <PageDuGuide key={slug} slug={slug} chapitre={chapitre} />;
  return <Accueil demande={PLUGINS_RTFM.find((p) => p.slug === slug)} />;
}
