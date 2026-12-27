/* LES BILLETS D'UNE SOIREE, sur sa fiche du calendrier. Voir
 * docs/adr/ADR-129-billetterie.md.
 *
 * Si l'organisateur vend sur SONAA, un bouton mene a l'achat. Sinon, une
 * ligne discrete lui propose de le faire, avec la soiree deja remplie.
 * Rien de tout cela tant que BILLETTERIE_ACTIVE est faux. */

import { useEffect, useState } from 'react';
import { BILLETTERIE_ACTIVE } from '../config.ts';
import { t } from '../langue/langue.ts';
import type { Soiree } from '../lib/agenda.ts';
import { evenementPublic } from '../lib/billets.ts';

//ms comment : The button to buy tickets on our site
export function BoutonBillets({ soiree, ville, aVenir }: { soiree: Soiree; ville: string; aVenir: boolean }) {
  //ms comment : Identifier of the sale, null when there is none
  const [id, setId] = useState<string | null>(null);
  //ms comment : Looks for a sale for this event
  useEffect(() => {
    if (!BILLETTERIE_ACTIVE) return;
    let vivant = true;
    evenementPublic({ soiree: soiree.id }).then(
      (r) => vivant && setId(r.evenement?.id ?? null),
      () => undefined
    );
    return () => {
      vivant = false;
    };
  }, [soiree.id]);

  if (!BILLETTERIE_ACTIVE) return null;
  if (id)
    return (
      <a className="cal-fiche-billets" href={`#/billets/${id}`}>
        {t.bil.ficheAcheter}
      </a>
    );
  if (!aVenir) return null;
  const q = new URLSearchParams({ soiree: soiree.id, titre: soiree.titre, ville, lieu: soiree.lieu ?? '', debut: soiree.debut ?? soiree.date });
  return (
    <a className="mav-ouvrir" href={`#/organisateur?${q.toString()}`}>
      {t.bil.ficheVendre}
    </a>
  );
}
