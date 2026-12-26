/* LE GESTE DE SONAA STUDIO : le telecharger, ou etre prevenu de sa sortie.
 * L'etat vient de src/lib/studio.ts, et de nulle part ailleurs. */

import { Suspense, lazy, useState } from 'react';
import { t } from '../langue/langue.ts';
import { contributionsActives } from '../lib/config.ts';
import { lienPrevenir, TELECHARGEMENT_STUDIO } from '../lib/studio.ts';
import './studio.css';

const FenetrePrevenir = lazy(() => import('./Prevenir.tsx').then((m) => ({ default: m.FenetrePrevenir })));

export function GesteStudio() {
  const [ouverte, setOuverte] = useState(false);
  if (TELECHARGEMENT_STUDIO) {
    return (
      <a className="stu-geste" href={TELECHARGEMENT_STUDIO.url}>
        {t.studioTelecharger(TELECHARGEMENT_STUDIO.version)}
      </a>
    );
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
