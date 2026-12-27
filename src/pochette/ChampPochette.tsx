/* LA POCHETTE D'UN SON, au depot comme a la modification : la deposer, la
   faire dessiner (AssistantPochette), ou la retirer. */

import { Suspense, lazy, useState } from 'react';
import { ZoneDepot } from '../atlas/ZoneDepot.tsx';
import { FORMATS_IMAGE } from '../lib/sets.ts';
import { t } from '../langue/langue.ts';

//ms comment : The helper that draws covers, loaded when needed
const AssistantPochette = lazy(() => import('./AssistantPochette.tsx').then((m) => ({ default: m.AssistantPochette })));

//ms comment : What this component receives
interface Props {
  //ms comment : Picture shown now
  readonly apercu: string | null;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : True while a picture is sent
  readonly occupe: boolean;
  /** Un fichier choisi par la personne, encore a compresser. */
  //ms comment : Called with the chosen file
  readonly onFichier: (f: File) => void;
  /** Une pochette dessinee ici, prete a deposer. */
  //ms comment : Called with a cover drawn here
  readonly onDessin: (f: File) => void;
  //ms comment : Called to remove it
  readonly onRetirer: () => void;
}

//ms comment : The field to choose a cover
export function ChampPochette({ apercu, titre, artiste, occupe, onFichier, onDessin, onRetirer }: Props) {
  //ms comment : True when the helper is open
  const [assistant, setAssistant] = useState(false);
  return (
    <div className="sp-pochette-champ">
      <p className="sp-label">{t.pochette}</p>
      <ZoneDepot
        className="zd-pochette"
        accept={FORMATS_IMAGE}
        disabled={occupe}
        onFichier={(f) => {
          setAssistant(false);
          onFichier(f);
        }}
      >
        {apercu ? (
          <img className="zd-apercu" src={apercu} alt="" />
        ) : (
          <>
            <p className="zd-titre">{t.deposerUnePochette}</p>
            <p className="zd-aide">{t.pochetteAide}</p>
          </>
        )}
      </ZoneDepot>
      <div className="sp-pochette-gestes">
        {!assistant && (
          <button type="button" className="sp-action sp-action-sobre" disabled={occupe} onClick={() => setAssistant(true)}>
            {t.pochetteDessiner}
          </button>
        )}
        {apercu && (
          <button
            type="button"
            className="sp-lien"
            onClick={() => {
              setAssistant(false);
              onRetirer();
            }}
          >
            {t.retirerLaPochette}
          </button>
        )}
      </div>
      {assistant && (
        <Suspense fallback={null}>
          <AssistantPochette titre={titre} artiste={artiste} onPrendre={onDessin} />
        </Suspense>
      )}
    </div>
  );
}
