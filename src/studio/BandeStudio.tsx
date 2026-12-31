/*ms comment : Single sober inline strip introducing Sonaa Studio on content pages (ADR-159) */
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { langue, t } from '../langue/langue.ts';
import { reprendreBeta } from '../lib/beta-studio.ts';
import { cheminDansLangue } from '../lib/chemins.ts';
import { contributionsActives } from '../lib/config.ts';
import { mesurerBandeStudio, type SortePageStudio } from '../lib/mesure.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import { NOM_STUDIO, estMobile, etatDuStudio, lienPrevenir } from '../lib/studio.ts';
import { useSession } from '../lib/useSession.ts';
import './bande-studio.css';

//ms comment : Existing beta sign-up modal loaded lazily only when a mobile visitor clicks the button
const FenetrePrevenir = lazy(() => import('./Prevenir.tsx').then((m) => ({ default: m.FenetrePrevenir })));

//ms comment : Props received by the contextual Sonaa Studio inline strip
interface BandeStudioProps {
  //ms comment : Content page category driving copy and cookie-free measurement
  readonly sorte: SortePageStudio;
  //ms comment : Optional style, label or machine name for tailored copy
  readonly sujet?: string | undefined;
  //ms comment : Optional label slug when the label accepts demos directly on SONAA
  readonly labelSlug?: string | undefined;
}

//ms comment : Returns localized contextual heading and body text for a strip kind
function texteDeLaBande(sorte: SortePageStudio, sujet?: string): { readonly titre: string; readonly texte: string } {
  switch (sorte) {
    case 'style':
      return { titre: t.bandeStudioStyleTitre(sujet), texte: t.bandeStudioStyleTexte };
    case 'calendrier':
      return { titre: t.bandeStudioSoireesTitre, texte: t.bandeStudioCalendrierTexte };
    case 'ville':
      return { titre: t.bandeStudioSoireesTitre, texte: t.bandeStudioCalendrierTexte };
    case 'club':
      return { titre: t.bandeStudioSoireesTitre, texte: t.bandeStudioClubTexte };
    case 'festival':
      return { titre: t.bandeStudioSoireesTitre, texte: t.bandeStudioFestivalTexte };
    case 'machine':
      return { titre: t.bandeStudioMachineTitre, texte: t.bandeStudioMachineTexte(sujet) };
    case 'label':
      return { titre: t.bandeStudioLabelTitre, texte: t.bandeStudioLabelTexte(sujet) };
    case 'news':
      return { titre: t.bandeStudioNewsTitre, texte: t.bandeStudioNewsTexte };
  }
}

//ms comment : Renders one flat editorial Sonaa Studio strip inside page content (never a popup)
export function BandeStudio({ sorte, sujet, labelSlug }: BandeStudioProps) {
  //ms comment : True when the mobile visitor opened the email-link dialog
  const [ouverte, setOuverte] = useState(false);
  //ms comment : True when returning from Google OAuth to complete beta sign-up
  const [retour, setRetour] = useState(false);
  //ms comment : DOM node observed for real impression measurement
  const racineRef = useRef<HTMLElement | null>(null);
  const { session, chargement } = useSession();
  const paquets = useSortieStudio();
  const sorti = paquets !== null;
  const mobile = typeof navigator !== 'undefined' && estMobile(navigator.userAgent, navigator.maxTouchPoints ?? 0);
  const lienStudio = cheminDansLangue('/studio/', langue);
  const lienDemo = labelSlug ? `#/labels/demos?label=${labelSlug}` : '#/labels/demos';
  const { titre, texte } = texteDeLaBande(sorte, sujet);

  //ms comment : Reopens the sign-up dialog on return from Google OAuth on phones
  useEffect(() => {
    if (!mobile || chargement || paquets || !reprendreBeta() || !session) return;
    setRetour(true);
    setOuverte(true);
  }, [mobile, chargement, paquets, session]);

  //ms comment : Counts one impression when at least half of the strip enters the viewport
  useEffect(() => {
    const el = racineRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          mesurerBandeStudio(sorte, 'affichage');
          obs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [sorte, sujet]);

  //ms comment : Counts a click on any action inside the strip
  const clic = (): void => mesurerBandeStudio(sorte, 'clic');

  return (
    <aside ref={racineRef} className="bande-studio" data-sorte={sorte} aria-label={t.bandeStudioRegion}>
      <div className="bs-mots">
        <p className="bs-etat">
          {NOM_STUDIO} · {etatDuStudio(langue, sorti)}
        </p>
        <p className="bs-titre">{titre}</p>
        <p className="bs-texte">{texte}</p>
      </div>
      <div className="bs-gestes">
        {mobile ? (
          contributionsActives ? (
            <button
              type="button"
              className="bs-action"
              aria-haspopup="dialog"
              onClick={() => {
                clic();
                setOuverte(true);
              }}
            >
              {t.bandeStudioMobileBouton}
            </button>
          ) : (
            <a className="bs-action" href={lienPrevenir(t.studioPrevenirSujet)} onClick={clic}>
              {t.bandeStudioMobileBouton}
            </a>
          )
        ) : (
          <a className="bs-action" href={lienStudio} onClick={clic}>
            {sorti ? t.bandeStudioEssayer : t.bandeStudioDecouvrir}
          </a>
        )}
        {sorte === 'label' && (
          <a className="bs-secondaire" href={lienDemo} onClick={clic}>
            {t.bandeStudioEnvoyerDemo}
          </a>
        )}
        {mobile && (
          <a className="bs-secondaire" href={lienStudio} onClick={clic}>
            {t.bandeStudioDecouvrir}
          </a>
        )}
      </div>
      {ouverte && (
        <Suspense fallback={null}>
          <FenetrePrevenir
            retour={retour}
            onFermer={() => {
              setOuverte(false);
              setRetour(false);
            }}
          />
        </Suspense>
      )}
    </aside>
  );
}
