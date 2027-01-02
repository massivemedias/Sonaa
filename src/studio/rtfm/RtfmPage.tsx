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
import { guetterLaPresence, useMurLarge } from '../Affiches.tsx';
import { Motif } from '../Motifs.tsx';
import { captureDe, mesureDe } from '../plugins.ts';
import { FilAriane, FinStudio } from '../StudioPagesSeo.tsx';
import { Face, GrandSon, UnBloc } from './Blocs.tsx';
import { chargerGuide, type GuideCharge } from './charger.ts';
import { familleDe, FAMILLES } from './familles.ts';
import PageFamille from './PageFamille.tsx';
import { Dessin } from './Dessins.tsx';
import CATALOGUE from './donnees/catalogue.json';
import { aSaPage, aSonGuide, GUIDES_RTFM, type SlugGuide } from './guides.ts';
import { FAMILLES_RTFM, nomDuGuide, PLUGINS_RTFM, type PluginDuRtfm } from './registre.ts';
import type { Chapitre } from './modele.ts';
import { arreter } from './son.ts';
import './rtfm.css';
import { dossierDuGuide } from './adresses.ts';

//ms comment : What each plugin is and what it is for, by its name
const FICHES = new Map(CATALOGUE.map((p) => [p.nom, p[langue]]));
//ms comment : Address of the manual
const ACCUEIL = '#/studio/rtfm';
//ms comment : Address of a guide
const adresse = (slug: string): string => `${ACCUEIL}/${slug}`;

//ms comment : The printed manual: language code, its name in its own language, its file
const LIVRES = [
  ['fr', 'Français', 'sonaa-studio-manuel-fr.pdf'],
  ['en', 'English', 'sonaa-studio-manual-en.pdf'],
  ['es', 'Español', 'sonaa-studio-manual-es.pdf'],
] as const;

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
        <h2 id={`rtfm-v-${slug}`}>
          <img src={`${dossierDuGuide(slug)}logo.svg`} width={48} height={48} alt="" />
          {nom}
        </h2>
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

//ms comment : A plugin whose guide is not written yet: its face and its name
function Vignette({ p, demande }: { readonly p: PluginDuRtfm; readonly demande: boolean }) {
  const quoi = FICHES.get(p.nom)?.[0];
  //ms comment : The face, at half the size of its file
  const face = (
    <>
      <img src={`${import.meta.env.BASE_URL}studio/rtfm/faces/${p.slug}-${langue}.webp`} width={280} height={108} alt="" loading="lazy" />
      <span>{p.nom}</span>
    </>
  );
  return (
    <li id={`rtfm-${p.slug}`} data-demande={demande ? '1' : undefined}>
      {aSaPage(p.slug) ? (
        <a href={adresse(p.slug)} title={quoi}>
          {face}
        </a>
      ) : p.fiche ? (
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
            <div className="rtfm-livres">
              <strong id="rtfm-livres">{t.rtfm.livre}</strong>
              <ul aria-labelledby="rtfm-livres">
                {LIVRES.map(([code, nom, fichier]) => (
                  <li key={code}>
                    <a href={`${import.meta.env.BASE_URL}studio/rtfm/${fichier}`} download={fichier} lang={code} hrefLang={code}>
                      {nom}
                    </a>
                  </li>
                ))}
              </ul>
              <span>{t.rtfm.livrePoids}</span>
            </div>
          </header>
        </div>
        <div className="stu-large rtfm-accueil">
          {GUIDES_RTFM.map((slug) => (
            <Vedette key={slug} slug={slug} />
          ))}
          <ul className="rtfm-familles-liens">
            {FAMILLES.map((f) => (
              <li key={f.slug}>
                <a href={adresse(f.slug)}>
                  <strong>{f.titre[langue === 'en' ? 1 : 0]}</strong>
                  {f.effets.map((e) => e.nom).join(', ')}
                </a>
              </li>
            ))}
          </ul>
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

//ms comment : Letters of a title, for the size of the big words; capitals are wider
const lettres = (mots: string): CSSProperties => ({ '--lettres': mots.length * (mots === mots.toUpperCase() ? 1.15 : 1) }) as CSSProperties;

/** L'affiche du plugin, la meme que sur la page du Studio, avec son vrai logo. */
//ms comment : The poster at the top of a guide
function AfficheDuHaut({ slug, guide }: { readonly slug: SlugGuide; readonly guide: GuideCharge['guide'] }) {
  const mur = useMurLarge();
  //ms comment : The element of the poster
  const boite = useRef<HTMLElement>(null);
  //ms comment : Draws the ribbon only near the screen
  useEffect(() => (boite.current ? guetterLaPresence(boite.current) : undefined), []);
  const { motif, capture, fond } = guide.affiche;
  const nom = nomDuGuide(slug);
  const dessin = <Motif nom={motif} haut={!mur} />;
  const face = (
    <div className="aff-face">
      <img src={`${import.meta.env.BASE_URL}studio/affiches/${capture}-${langue}.webp`} alt="" {...mesureDe(capture)} decoding="async" />
    </div>
  );
  return (
    <header ref={boite} className={`rtfm-tete rtfm-haut aff${mur ? ' aff-large' : ''}`} data-fond={fond} data-plugin={slug} style={lettres(nom)}>
      {mur && dessin}
      <div className="aff-mots">
        <Fil slug={slug} />
        <h1 className="aff-nom">{nom}</h1>
        <p className="aff-slogan">{guide.slogan}</p>
        <p className="aff-detail">{guide.phrase}</p>
        <div className="rtfm-premier">
          <GrandSon slug={slug} son={guide.vedette} />
        </div>
      </div>
      {mur ? face : (
        <div className="aff-scene">
          {dessin}
          {face}
        </div>
      )}
    </header>
  );
}

/** Un chapitre, une affiche : son grand mot, sa phrase, son dessin, ce qu'il y a
    a savoir, et le plugin qui sort par le bord. */
//ms comment : The poster of a chapter
function AfficheDuChapitre({ slug, charge, chapitre, vers }: { readonly slug: SlugGuide; readonly charge: GuideCharge; readonly chapitre: Chapitre; readonly vers: (id: string) => string }) {
  //ms comment : The element of the poster
  const boite = useRef<HTMLElement>(null);
  //ms comment : Draws the ribbon only near the screen
  useEffect(() => (boite.current ? guetterLaPresence(boite.current) : undefined), []);
  const { fond = 'brun', dessin, seule = false } = charge.guide.affiche.chapitres[chapitre.id] ?? {};
  /* la premiere phrase va sous le slogan, comme sur les affiches du Studio */
  const suite = chapitre.blocs.filter((b) => b.type !== 'image' && b.type !== 'film');
  const [premier, ...reste] = suite;
  const phrase = premier?.type === 'texte' ? premier.p : [];
  return (
    <section
      ref={boite}
      id={`rtfm-${chapitre.id}`}
      className="aff rtfm-affiche"
      data-fond={fond}
      data-seule={seule || undefined}
      data-dessin={dessin}
      aria-labelledby={`rtfm-t-${chapitre.id}`}
      style={lettres(chapitre.titre)}
    >
      <div className="aff-mots">
        <h2 id={`rtfm-t-${chapitre.id}`} className="aff-nom">
          {chapitre.titre}
        </h2>
        <p className="aff-slogan">{chapitre.slogan}</p>
        {phrase.map((p) => (
          <p key={p} className="aff-detail">
            {p}
          </p>
        ))}
      </div>
      {dessin && <Dessin nom={dessin} />}
      <div className="rtfm-dedans">
        {(phrase.length ? reste : suite).map((b, i) => (
          <UnBloc vers={vers} key={i} slug={slug} bloc={b} reglages={charge.reglages} />
        ))}
      </div>
      <Face slug={slug} blocs={chapitre.blocs} />
    </section>
  );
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
      <main className="stu stu-seo rtfm rtfm-lecture" onClick={auClic}>
        <div className="affiches" aria-busy={!guide}>
          {guide && charge ? (
            <>
              <AfficheDuHaut slug={slug} guide={guide} />
              <nav className="aff-bande rtfm-sommaire" aria-label={t.rtfm.chapitres}>
                <div className="stu-large">
                  <img src={`${dossierDuGuide(slug)}logo.svg`} width={30} height={30} alt="" />
                  <span>{nomDuGuide(slug)}</span>
                  <ol>
                    {guide.chapitres.filter((c) => !c.sous).map((c) => (
                      <li key={c.id}>
                        <a href={vers(c.id)} aria-current={ici === c.id ? 'location' : undefined}>
                          {c.court}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
              <div className="aff-mur">
                {guide.chapitres.map((c) => (
                  <AfficheDuChapitre vers={vers} key={c.id} slug={slug} charge={charge} chapitre={c} />
                ))}
              </div>
              <p className="stu-large rtfm-retour">
                <a className="rtfm-lien" href={ACCUEIL}>
                  {t.rtfm.retour}
                </a>
              </p>
            </>
          ) : (
            <header className="rtfm-tete rtfm-haut aff aff-large" data-fond="brun" style={lettres(nomDuGuide(slug))}>
              <div className="aff-mots">
                <Fil slug={slug} />
                <h1 className="aff-nom">{nomDuGuide(slug)}</h1>
              </div>
            </header>
          )}
        </div>
        <FinStudio />
      </main>
    </>
  );
}

//ms comment : The manual: its home, or the guide of a plugin
export default function RtfmPage({ slug, chapitre }: { readonly slug?: string | undefined; readonly chapitre?: string | undefined }) {
  //ms comment : The family of effects of this address, if any
  const famille = slug ? familleDe(slug) : undefined;
  if (famille) return <PageFamille famille={famille} effet={slug === famille.slug ? undefined : slug} />;
  if (slug && aSonGuide(slug)) return <PageDuGuide key={slug} slug={slug} chapitre={chapitre} />;
  return <Accueil demande={PLUGINS_RTFM.find((p) => p.slug === slug)} />;
}
