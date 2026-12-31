/* READ THE FUCKIN' MANUAL ! Un site dans le site (Mika, 31 decembre 2026) :
 * « avec un fil d'Ariane, on peut revenir a l'accueil, on garde toujours le menu
 * de sonaa.ca ». Voir docs/adr/ADR-155-rtfm.md.
 *
 * Sa barre reste collee sous celle du site : le mot RTFM ramene a son accueil,
 * ses sept familles sont son menu, toujours en vue (Mika, le meme jour : « je
 * ne vois pas le menu, c'est cense etre un sous site »), et le fil dit ou l'on
 * est. Sur un ecran etroit, une seule liste porte tous les plugins. */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { EnTeteSite } from '../../atlas/EnTeteSite.tsx';
import { AfficheDePage } from '../../design/AfficheDePage.tsx';
import { langue, t } from '../../langue/langue.ts';
import { FilAriane, FinStudio } from '../StudioPagesSeo.tsx';
import { GrandSon, plat, UnBloc } from './Blocs.tsx';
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

//ms comment : The bar of the manual, under the bar of the site
function Barre({ slug, chapitres }: { readonly slug?: SlugGuide; readonly chapitres?: readonly { readonly id: string; readonly court: string }[] }) {
  //ms comment : The bar, to close its lists
  const barre = useRef<HTMLDivElement>(null);
  //ms comment : Closes the open list
  const fermer = useCallback((sauf?: EventTarget | null): void => {
    barre.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach((d) => {
      if (!(sauf instanceof Node && d.contains(sauf))) d.open = false;
    });
  }, []);
  //ms comment : A click elsewhere or Escape closes the lists
  useEffect(() => {
    //ms comment : Click elsewhere
    const auClic = (e: globalThis.PointerEvent): void => fermer(e.target);
    //ms comment : Escape
    const auClavier = (e: globalThis.KeyboardEvent): void => {
      if (e.key === 'Escape') fermer();
    };
    document.addEventListener('pointerdown', auClic);
    document.addEventListener('keydown', auClavier);
    return () => {
      document.removeEventListener('pointerdown', auClic);
      document.removeEventListener('keydown', auClavier);
    };
  }, [fermer]);
  //ms comment : Clock that closes a family once the mouse has left
  const minuterie = useRef(0);
  //ms comment : Stops the clock at the end
  useEffect(() => () => window.clearTimeout(minuterie.current), []);
  //ms comment : Opens a family under the mouse, like the menu of the site
  const auSurvol = (e: PointerEvent<HTMLDetailsElement>): void => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(minuterie.current);
    fermer(e.currentTarget);
    e.currentTarget.open = true;
  };
  //ms comment : Closes it a little after the mouse has left
  const auDepart = (e: PointerEvent<HTMLDetailsElement>): void => {
    if (e.pointerType === 'mouse') minuterie.current = window.setTimeout(() => fermer(), 180);
  };
  //ms comment : A click of the mouse keeps the family open; the keyboard and the finger open and close it
  const auMot = (e: MouseEvent<HTMLElement>): void => {
    if (e.detail > 0 && window.matchMedia('(hover: hover)').matches) e.preventDefault();
  };
  //ms comment : Links to the plugins of a family
  const liens = (plugins: readonly PluginDuRtfm[]) =>
    plugins.map((p) => (
      <a key={p.slug} href={adresse(p.slug)} data-pret={aSonGuide(p.slug) ? '1' : undefined} aria-current={p.slug === slug ? 'page' : undefined}>
        {p.nom}
      </a>
    ));
  return (
    <div className="rtfm-barre" ref={barre}>
      <div className="stu-large">
        <a className="rtfm-mot" href={ACCUEIL} aria-current={slug ? undefined : 'page'}>
          RTFM
        </a>
        <nav className="rtfm-familles" aria-label={t.rtfm.menu}>
          {FAMILLES_RTFM.map(([famille, plugins]) => (
            <details
              key={famille}
              className="rtfm-liste"
              name="rtfm"
              data-ici={plugins.some((p) => p.slug === slug) ? '1' : undefined}
              onPointerEnter={auSurvol}
              onPointerLeave={auDepart}
            >
              <summary onClick={auMot}>{t.studioPage.familles[famille]}</summary>
              <div onClick={() => fermer()}>{liens(plugins)}</div>
            </details>
          ))}
        </nav>
        <FilAriane
          items={[
            { nom: 'SONAA', href: langue === 'en' ? '/en/' : '#/' },
            { nom: 'Sonaa Studio', href: '#/studio' },
            slug ? { nom: 'RTFM', href: ACCUEIL } : { nom: 'RTFM' },
            ...(slug ? [{ nom: nomDuGuide(slug) }] : []),
          ]}
        />
        {chapitres && (
          <details className="rtfm-liste rtfm-liste-chapitres" name="rtfm">
            <summary>{t.rtfm.chapitres}</summary>
            <ol onClick={() => fermer()}>
              {chapitres.map((c) => (
                <li key={c.id}>
                  <a href={`${adresse(slug ?? '')}/${c.id}`} onClick={() => descendre(`rtfm-${c.id}`, true)}>
                    {c.court}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        )}
        <details className="rtfm-liste rtfm-liste-tous" name="rtfm">
          <summary>{t.rtfm.plugins}</summary>
          <div onClick={() => fermer()}>
            {FAMILLES_RTFM.map(([famille, plugins]) => (
              <div key={famille}>
                <strong>{t.studioPage.familles[famille]}</strong>
                {liens(plugins)}
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}

//ms comment : One plugin of the home page
function Ligne({ p, demande }: { readonly p: PluginDuRtfm; readonly demande: boolean }) {
  const [quoi, usage] = FICHES.get(p.nom) ?? [];
  const pret = aSonGuide(p.slug);
  return (
    <li id={`rtfm-${p.slug}`} data-demande={demande ? '1' : undefined}>
      <h3>{pret ? <a href={adresse(p.slug)}>{p.nom}</a> : p.nom}</h3>
      <div>
        {demande && <p className="rtfm-demande">{t.rtfm.demande(p.nom)}</p>}
        {quoi && <p>{quoi}</p>}
        {usage && <p className="rtfm-petit">{usage}</p>}
      </div>
      <p className="rtfm-etat">
        {pret ? <a href={adresse(p.slug)}>{t.rtfm.pret}</a> : <span>{t.rtfm.bientot}</span>}
        {!pret && p.fiche && (
          <a href={`#/studio/plugin/${p.fiche}`} aria-label={`${t.rtfm.fiche}, ${p.nom}`}>
            {t.rtfm.fiche}
          </a>
        )}
      </p>
    </li>
  );
}

//ms comment : The home of the manual
function Accueil({ demande }: { readonly demande?: string | undefined }) {
  //ms comment : Words typed
  const [mots, setMots] = useState('');
  //ms comment : Title of the tab
  useEffect(() => {
    document.title = t.rtfm.titreSeo;
  }, []);
  //ms comment : Goes to the plugin asked by the app, or to the top
  useEffect(() => {
    if (demande) descendre(`rtfm-${demande}`, false);
    else window.scrollTo(0, 0);
  }, [demande]);
  const cherche = plat(mots.trim());
  const familles = useMemo(
    () =>
      FAMILLES_RTFM.map(([famille, plugins]) => [famille, plugins.filter((p) => !cherche || plat([p.nom, ...(FICHES.get(p.nom) ?? [])].join(' ')).includes(cherche))] as const).filter(
        ([, p]) => p.length > 0
      ),
    [cherche]
  );
  return (
    <>
      <EnTeteSite />
      <main className="stu stu-seo rtfm">
        <Barre />
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche rtfm-tete" data-fond="nuit">
            <AfficheDePage de="livre" />
            <h1 lang="en">{t.rtfm.nom}</h1>
            <p>{t.rtfm.phrase}</p>
            <div className="rtfm-gestes-tete">
              {GUIDES_RTFM.map((slug) => (
                <a key={slug} className="stu-geste" href={adresse(slug)}>
                  {t.rtfm.ouvrir(nomDuGuide(slug))}
                </a>
              ))}
            </div>
          </header>
        </div>
        <section className="stu-large rtfm-accueil" aria-labelledby="rtfm-tous">
          <div className="rtfm-accueil-tete">
            <h2 className="stu-chapitre-titre" id="rtfm-tous">
              {t.rtfm.tous}
            </h2>
            <p>{t.rtfm.tousTexte}</p>
            <label className="rtfm-recherche">
              <span>{t.rtfm.chercher}</span>
              <input type="search" value={mots} onChange={(e) => setMots(e.target.value)} autoComplete="off" spellCheck={false} />
            </label>
          </div>
          <div aria-live="polite">{familles.length === 0 && <p>{t.rtfm.rien}</p>}</div>
          {familles.map(([famille, plugins]) => (
            <section key={famille} className="rtfm-famille" data-bande={(FAMILLES_RTFM.findIndex(([f]) => f === famille) % 7) + 1}>
              <h2>{t.studioPage.familles[famille]}</h2>
              <ul>
                {plugins.map((p) => (
                  <Ligne key={p.slug} p={p} demande={p.slug === demande} />
                ))}
              </ul>
            </section>
          ))}
        </section>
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
      <EnTeteSite />
      <main className="stu stu-seo rtfm" onClick={auClic}>
        <Barre slug={slug} {...(guide ? { chapitres: guide.chapitres } : {})} />
        <div className="stu-seo-tete-cadre">
          <header className="tete-affiche rtfm-tete" data-fond="sapin">
            <AfficheDePage de="escalier" />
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
  return <Accueil demande={PLUGINS_RTFM.find((p) => p.slug === slug)?.slug} />;
}
