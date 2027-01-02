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
 * TOUT EST ICI, ET ICI SEULEMENT : l'accueil n'a que le nom, la sortie, une
 * image et un bouton « En savoir plus » (Mika, le 26 decembre 2026, ADR-141).
 *
 * RIEN N'EST REDESSINE : toutes les images sortent du logiciel, dans le theme
 * et la langue du visiteur. */

import { Suspense, lazy, useEffect, useState } from 'react';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { langue, t } from '../langue/langue.ts';
import { ancreCourante } from '../lib/chemins.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { etatDuStudio, MENTION_VST, NOM_STUDIO } from '../lib/studio.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import { EnTeteStudio } from './BarreStudio.tsx';
import { Chapitre, ChapitresDuStudio, Vues } from './Chapitres.tsx';
import { GesteStudio } from './GesteStudio.tsx';
import { Familles, RangeeDAppareils, useProgramme } from './Programme.tsx';
import { Ruban } from './Ruban.tsx';
import { SectionsSeoStudio, StudioFamillePage, StudioGuidePage, StudioPluginPage } from './StudioPagesSeo.tsx';
import { familleEstValide, guideParId, pluginDeLAdresse, type GuideStudioId } from './seo-guides.ts';
import { Decompte } from './Decompte.tsx';
import { TitreStudio } from './TitreStudio.tsx';
import type { FamilleStudio, SlugPlugin } from './plugins.ts';
import './studio.css';

/* LES ADRESSES DU MENU : #/studio/synthes descend au chapitre des synthes, et
   #/studio remonte en haut (src/atlas/sous-menus.ts). */
//ms comment : Goes to the chapter named in the address
const allerAuChapitre = (glisser: boolean): void => {
  const cle = /^#\/studio\/([a-z]+)/.exec(ancreCourante())?.[1];
  const doux = glisser && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = doux ? 'smooth' : 'auto';
  const chapitre = cle ? document.getElementById(`stu-${cle}`) : null;
  if (chapitre) chapitre.scrollIntoView({ behavior });
  else if (glisser) window.scrollTo({ top: 0, behavior });
};

/* LE LIEN DE DESABONNEMENT DE CHAQUE ENVOI : #/studio/stop/<jeton>. */
//ms comment : The window to leave the list, loaded when needed
const FenetreStop = lazy(() => import('./Prevenir.tsx').then((m) => ({ default: m.FenetreStop })));
/* SONAA STUDIO DEMANDE UN COMPTE : #/studio/connexion (ADR-144). */
//ms comment : The page that links the app, loaded when needed
const StudioConnexion = lazy(() => import('./StudioConnexion.tsx').then((m) => ({ default: m.StudioConnexion })));
/* SA LICENCE, POUR ACHETER OU LIBERER UN ORDINATEUR : #/studio/licence (ADR-151). */
//ms comment : Page of the licence, loaded when needed
const LicenceStudio = lazy(() => import('./LicenceStudio.tsx').then((m) => ({ default: m.LicenceStudio })));

//ms comment : The help page, loaded when needed
const AideStudio = lazy(() => import('./AideStudio.tsx').then((m) => ({ default: m.AideStudio })));
//ms comment : The order page, loaded when needed
const ObtenirStudio = lazy(() => import('./ObtenirStudio.tsx').then((m) => ({ default: m.ObtenirStudio })));
//ms comment : The page of the first track, loaded when needed
const PremierMorceau = lazy(() => import('./PremierMorceau.tsx').then((m) => ({ default: m.PremierMorceau })));
/* LE MODE D'EMPLOI, READ THE FUCKIN' MANUAL : #/studio/rtfm (ADR-155). */
//ms comment : The manual, loaded when needed
const RtfmPage = lazy(() => import('./rtfm/RtfmPage.tsx'));

//ms comment : Every page under the studio
type SousRouteStudio =
  | { readonly genre: 'principal' }
  | { readonly genre: 'aide' }
  | { readonly genre: 'obtenir' }
  | { readonly genre: 'morceau' }
  | { readonly genre: 'connexion' }
  | { readonly genre: 'licence' }
  | { readonly genre: 'rtfm'; readonly slug?: string | undefined; readonly chapitre?: string | undefined }
  | { readonly genre: 'guide'; readonly id: GuideStudioId }
  | { readonly genre: 'famille'; readonly famille: FamilleStudio }
  | { readonly genre: 'plugin'; readonly slug: SlugPlugin };

//ms comment : Page asked by the address
const lireSousRoute = (): SousRouteStudio => {
  const hash = ancreCourante();
  if (hash.startsWith('#/studio/connexion')) return { genre: 'connexion' };
  if (hash.startsWith('#/studio/licence')) return { genre: 'licence' };
  if (/^#\/studio\/aide(?:\/|$|\?)/.test(hash)) return { genre: 'aide' };
  if (/^#\/studio\/obtenir(?:\/|$|\?)/.test(hash)) return { genre: 'obtenir' };
  if (/^#\/studio\/morceau(?:\/|$|\?)/.test(hash)) return { genre: 'morceau' };
  const rtfm = /^#\/studio\/rtfm(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?)?(?:\/|$|\?)/.exec(hash);
  if (rtfm) return { genre: 'rtfm', slug: rtfm[1], chapitre: rtfm[2] };
  const guide = /^#\/studio\/guide\/([a-z0-9-]+)(?:\/|$|\?)/.exec(hash)?.[1];
  if (guide && guideParId(guide)) return { genre: 'guide', id: guide as GuideStudioId };
  const famille = /^#\/studio\/famille\/([a-z-]+)(?:\/|$|\?)/.exec(hash)?.[1];
  if (famille && familleEstValide(famille)) return { genre: 'famille', famille };
  const plugin = /^#\/studio\/plugin\/([a-z-]+)(?:\/|$|\?)/.exec(hash)?.[1];
  const slug = plugin && pluginDeLAdresse(plugin);
  if (slug) return { genre: 'plugin', slug };
  return { genre: 'principal' };
};

//ms comment : Key to leave the list found in the address, or null
const jetonDuStop = (): string | null => /^#\/studio\/stop\/([0-9a-f-]{36})$/i.exec(ancreCourante())?.[1] ?? null;

//ms comment : The top of the page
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
              <Decompte />
              <GesteStudio />
            </div>
          </div>
          <Familles programme={programme} />
        </div>
      </div>
      <RangeeDAppareils programme={programme} />
    </section>
  );
}

//ms comment : Chooses the page to show
export function StudioPage() {
  //ms comment : Page shown
  const [vue, setVue] = useState<SousRouteStudio>(lireSousRoute);
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reacts when the value changes
    const auChangement = (): void => {
      setVue(lireSousRoute());
    };
    window.addEventListener('hashchange', auChangement);
    return () => window.removeEventListener('hashchange', auChangement);
  }, []);
  if (vue.genre === 'connexion') {
    return (
      <Suspense fallback={null}>
        <StudioConnexion />
      </Suspense>
    );
  }
  if (vue.genre === 'licence') {
    return (
      <Suspense fallback={null}>
        <LicenceStudio />
      </Suspense>
    );
  }
  if (vue.genre === 'aide' || vue.genre === 'obtenir' || vue.genre === 'morceau') {
    return <Suspense fallback={null}>{vue.genre === 'aide' ? <AideStudio /> : vue.genre === 'obtenir' ? <ObtenirStudio /> : <PremierMorceau />}</Suspense>;
  }
  if (vue.genre === 'rtfm') {
    return (
      <Suspense fallback={null}>
        <RtfmPage slug={vue.slug} chapitre={vue.chapitre} />
      </Suspense>
    );
  }
  if (vue.genre === 'guide') {
    return (
      <Suspense fallback={null}>
        <StudioGuidePage id={vue.id} />
      </Suspense>
    );
  }
  if (vue.genre === 'famille') {
    return (
      <Suspense fallback={null}>
        <StudioFamillePage famille={vue.famille} />
      </Suspense>
    );
  }
  if (vue.genre === 'plugin') {
    return (
      <Suspense fallback={null}>
        <StudioPluginPage slug={vue.slug} />
      </Suspense>
    );
  }
  return <PageDuStudio />;
}

//ms comment : The main page of Sonaa Studio
function PageDuStudio() {
  //ms comment : Key to leave the list, null for none
  const [stop, setStop] = useState(jetonDuStop);
  const sorti = useSortieStudio() !== null;
  //ms comment : Sets the answer-first title, again when the downloads open
  useEffect(() => {
    const etat = etatDuStudio(langue, sorti);
    poserTitrePage(
      langue === 'en'
        ? `Free DAW for Mac & Windows: ${NOM_STUDIO} (${etat}) · SONAA`
        : `DAW gratuit Mac et Windows : ${NOM_STUDIO} (${etat}) · SONAA`
    );
  }, [sorti]);
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reacts when the value changes
    const auChangement = (): void => {
      setStop(jetonDuStop());
      if (ancreCourante().startsWith('#/studio')) allerAuChapitre(true);
    };
    allerAuChapitre(false);
    window.addEventListener('hashchange', auChangement);
    return () => window.removeEventListener('hashchange', auChangement);
  }, []);
  return (
    <>
      <EnTeteStudio />
      <main className="stu">
        <Ouverture />
        <Chapitre cle="vues">
          <Vues ecrans={['live']} />
          <Vues ecrans={['track', 'clips']} />
        </Chapitre>
        <ChapitresDuStudio />
        <SectionsSeoStudio />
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
      {stop && (
        <Suspense fallback={null}>
          <FenetreStop jeton={stop} onFermer={() => setStop(null)} />
        </Suspense>
      )}
    </>
  );
}
