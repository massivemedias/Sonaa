/* LE GESTE DE SONAA STUDIO : le telecharger, ou etre prevenu de sa sortie.
 * L'etat vient de src/lib/studio.ts, et de nulle part ailleurs. */

import { Suspense, lazy, useState } from 'react';
import { t } from '../langue/langue.ts';
import { contributionsActives } from '../lib/config.ts';
import { EVENEMENT_CONNEXION } from '../lib/porte-ecoute.ts';
import { lienPrevenir, systemeDe, TELECHARGEMENT_STUDIO, type Systeme, type Telechargement } from '../lib/studio.ts';
import { useSession } from '../lib/useSession.ts';
import './studio.css';

const FenetrePrevenir = lazy(() => import('./Prevenir.tsx').then((m) => ({ default: m.FenetrePrevenir })));

/* TELECHARGER DEMANDE UN COMPTE (ADR-145) : sans session, le bouton ouvre le
   panneau de connexion, qui dit pourquoi ; la connexion faite, le meme bouton
   telecharge. Un build sans base n'a pas de comptes : il telecharge. */
function Telecharger({ paquets }: { readonly paquets: Telechargement }) {
  const { session } = useSession();
  const [pris, setPris] = useState<Systeme | null>(null);
  const ici = systemeDe(navigator.userAgent, navigator.maxTouchPoints);
  const ordre: readonly Systeme[] = ici === 'windows' ? ['windows', 'mac'] : ['mac', 'windows'];
  const entre = session !== null || !contributionsActives;
  return (
    <div className="stu-paquets">
      {ordre.map((s, i) => {
        const classe = i === 0 || ici === null ? 'stu-geste' : 'stu-autre';
        return entre ? (
          <a key={s} className={classe} href={paquets[s]} onClick={() => setPris(s)}>
            {t.studioTelecharger[s]}
          </a>
        ) : (
          <button key={s} type="button" className={classe} onClick={() => window.dispatchEvent(new CustomEvent(EVENEMENT_CONNEXION, { detail: t.studioCompte }))}>
            {t.studioTelecharger[s]}
          </button>
        );
      })}
      <p className="stu-note" role="status">
        {!entre ? t.studioCompte : pris === 'windows' ? t.studioWindows : pris === 'mac' ? t.studioApres : t.studioVersion(paquets.version)}
      </p>
    </div>
  );
}

export function GesteStudio() {
  const [ouverte, setOuverte] = useState(false);
  if (TELECHARGEMENT_STUDIO) {
    return <Telecharger paquets={TELECHARGEMENT_STUDIO} />;
  }
  /* SANS BASE (un build local sans ses variables), l'ancien courriel. */
  if (!contributionsActives) {
    return (
      <a className="stu-geste" href={lienPrevenir(t.studioPrevenirSujet)}>
        {t.studioPrevenir}
      </a>
    );
  }
  return (
    <>
      <button type="button" className="stu-geste" aria-haspopup="dialog" onClick={() => setOuverte(true)}>
        {t.studioPrevenir}
      </button>
      {ouverte && (
        <Suspense fallback={null}>
          <FenetrePrevenir onFermer={() => setOuverte(false)} />
        </Suspense>
      )}
    </>
  );
}
