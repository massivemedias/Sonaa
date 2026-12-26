/* LA POCHETTE D'UN SON, au depot comme a la modification : la deposer, la
   faire dessiner (AssistantPochette), ou la retirer. */

import { Suspense, lazy, useState } from 'react';
import { ZoneDepot } from '../atlas/ZoneDepot.tsx';
import { FORMATS_IMAGE } from '../lib/sets.ts';
import { t } from '../langue/langue.ts';

const AssistantPochette = lazy(() => import('./AssistantPochette.tsx').then((m) => ({ default: m.AssistantPochette })));

interface Props {
  readonly apercu: string | null;
  readonly titre: string;
  readonly artiste: string;
  readonly occupe: boolean;
  /** Un fichier choisi par la personne, encore a compresser. */
  readonly onFichier: (f: File) => void;
  /** Une pochette dessinee ici, prete a deposer. */
  readonly onDessin: (f: File) => void;
  readonly onRetirer: () => void;
}

export function ChampPochette({ apercu, titre, artiste, occupe, onFichier, onDessin, onRetirer }: Props) {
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
