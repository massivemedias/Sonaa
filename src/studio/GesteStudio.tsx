/* LE GESTE DE SONAA STUDIO : le telecharger, ou etre prevenu de sa sortie.
 * L'etat vient de src/lib/studio.ts, et de nulle part ailleurs. */

import { Suspense, lazy, useState } from 'react';
import { t } from '../langue/langue.ts';
import { contributionsActives } from '../lib/config.ts';
import { lienPrevenir, systemeDe, TELECHARGEMENT_STUDIO, type Systeme, type Telechargement } from '../lib/studio.ts';
import './studio.css';

//ms comment : The small window, loaded when needed
const FenetrePrevenir = lazy(() => import('./Prevenir.tsx').then((m) => ({ default: m.FenetrePrevenir })));

/* TELECHARGEMENT DIRECT EN 1 CLIC (Mika, 26 decembre 2026, ADR-145 mis a jour) :
   le fichier part tout de suite sur le site, sans mur de connexion. Le compte
   est demande une seule fois a la premiere ouverture du logiciel. */
//ms comment : The buttons to download the app
function Telecharger({ paquets }: { readonly paquets: Telechargement }) {
  //ms comment : System whose file was taken
  const [pris, setPris] = useState<Systeme | null>(null);
  const ici = systemeDe(navigator.userAgent, navigator.maxTouchPoints);
  const ordre: readonly Systeme[] = ici === 'windows' ? ['windows', 'mac'] : ['mac', 'windows'];
  return (
    <div className="stu-paquets">
      {ordre.map((s, i) => {
        const classe = i === 0 || ici === null ? 'stu-geste' : 'stu-autre';
        return (
          <a key={s} className={classe} href={paquets[s]} onClick={() => setPris(s)}>
            {t.studioTelecharger[s]}
          </a>
        );
      })}
      <p className="stu-note" role="status">
        {pris === 'windows' ? t.studioWindows : pris === 'mac' ? t.studioApres : t.studioVersion(paquets.version)}
      </p>
    </div>
  );
}

//ms comment : The main button: download, or be told of the release
export function GesteStudio() {
  //ms comment : True when the small window is open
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
