/* LE GESTE DE SONAA STUDIO : le telecharger, ou etre prevenu de sa sortie.
 * L'etat vient de src/lib/studio.ts, et de nulle part ailleurs. */

import { t } from '../langue/langue.ts';
import { lienPrevenir, TELECHARGEMENT_STUDIO } from '../lib/studio.ts';
import './studio.css';

export function GesteStudio() {
  return TELECHARGEMENT_STUDIO ? (
    <a className="stu-geste" href={TELECHARGEMENT_STUDIO.url}>
      {t.studioTelecharger(TELECHARGEMENT_STUDIO.version)}
    </a>
  ) : (
    <a className="stu-geste" href={lienPrevenir(t.studioPrevenirSujet)}>
      {t.studioPrevenir}
    </a>
  );
}
