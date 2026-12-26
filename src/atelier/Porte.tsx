/* LA PORTE DE L'ATELIER : il ne se telecharge et ne s'affiche que pour un
 * compte administrateur. Ce qu'il change ne quitte jamais son navigateur. */

import { lazy, Suspense, useEffect, useState } from 'react';
import { suisJeModerateur } from '../lib/proposals.ts';
import { useSession } from '../lib/useSession.ts';

const Atelier = lazy(() => import('./Atelier.tsx').then((m) => ({ default: m.Atelier })));

export function PorteAtelier() {
  const { session } = useSession();
  const qui = session?.user.id ?? null;
  const [admin, setAdmin] = useState<string | null>(null);
  useEffect(() => {
    if (!qui) return;
    let la = true;
    void suisJeModerateur().then((oui) => {
      if (la) setAdmin(oui ? qui : null);
    });
    return () => {
      la = false;
    };
  }, [qui]);
  if (!qui || admin !== qui) return null;
  return (
    <Suspense fallback={null}>
      <Atelier />
    </Suspense>
  );
}
