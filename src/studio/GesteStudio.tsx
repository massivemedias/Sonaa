/* LE GESTE DE SONAA STUDIO : le telecharger, ou etre prevenu de sa sortie.
 * L'etat vient de src/lib/sortie-studio.ts, et de nulle part ailleurs. */

import { Suspense, lazy, useEffect, useState } from 'react';
import { t } from '../langue/langue.ts';
import { reprendreBeta } from '../lib/beta-studio.ts';
import { contributionsActives } from '../lib/config.ts';
import { lienPrevenir, systemeDe, VENTE_STUDIO, type Systeme, type Telechargement } from '../lib/studio.ts';
import { useSortieStudio } from '../lib/sortie-studio.ts';
import { useSession } from '../lib/useSession.ts';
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
      {VENTE_STUDIO && (
        <a className="stu-autre" href="#/studio/licence">
          {t.studioPage.licence.acheter}
        </a>
      )}
      <p className="stu-note" role="status">
        {pris === 'windows' ? t.studioWindows : pris === 'mac' ? t.studioApres : t.studioVersion(paquets.version)}
      </p>
    </div>
  );
}

/* SUR LA PAGE DE COMMANDE (ADR-164), le compte vient d'abord, meme une fois la
   beta ouverte, et les fichiers ensuite. Ailleurs, les fichiers partent tout de
   suite, comme Mika l'a voulu le 26 decembre 2026. */
//ms comment : The main button: download, or be told of the release; commande: words of the order button, on the order page only
export function GesteStudio({ commande }: { readonly commande?: { readonly bouton: string; readonly fait: string } }) {
  //ms comment : True when the small window is open
  const [ouverte, setOuverte] = useState(false);
  //ms comment : True when the visitor comes back from Google to finish the sign-up
  const [retour, setRetour] = useState(false);
  //ms comment : True once the order is placed
  const [fait, setFait] = useState(false);
  const { session, chargement } = useSession();
  const paquets = useSortieStudio();
  /* LE RETOUR DE GOOGLE (ADR-149) : la page a ete quittee, la fenetre se
     rouvre et finit l'inscription. Sans session, Google a ete refuse : rien
     ne s'ouvre. Le premier bouton de la page qui lit la marque l'efface. */
  //ms comment : Opens the window again after Google
  useEffect(() => {
    if (chargement || (paquets && !commande) || !reprendreBeta() || !session) return;
    setRetour(true);
    setOuverte(true);
  }, [chargement, session, paquets, commande]);
  if (paquets && !commande) return <Telecharger paquets={paquets} />;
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
      {paquets && (session || fait) ? (
        <Telecharger paquets={paquets} />
      ) : commande && fait ? (
        <p className="cmd-fait" role="status">
          {commande.fait}
        </p>
      ) : (
        <button type="button" className="stu-geste" aria-haspopup="dialog" onClick={() => setOuverte(true)}>
          {commande?.bouton ?? t.studioPrevenir}
        </button>
      )}
      {ouverte && (
        <Suspense fallback={null}>
          <FenetrePrevenir
            retour={retour}
            onFait={() => setFait(true)}
            onFermer={() => {
              setOuverte(false);
              setRetour(false);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
