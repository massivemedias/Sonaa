/*ms comment : Lightweight router for /clubs/ and /festivals/ that lazy-loads MapLibre only for the full Atlas (ADR-165) */
import { Suspense, lazy, useEffect, useState } from 'react';
import { LIEUX_ET_FESTIVALS, type LieuOuFestival } from '../data/lieux-et-festivals.ts';
import { ESPACES_A_LOUER, IDS_DEPLACES_VERS_ESPACES } from '../data/espaces-a-louer.ts';
import { FicheLieuPage } from './FicheLieuPage.tsx';
import { Festivals2027Page } from './Festivals2027Page.tsx';
import type { FiltreFestivals2027 } from '../lib/festivals-2027-chemins.ts';

//ms comment : Full interactive Atlas with MapLibre loaded only when no single venue/festival or 2027 slice is requested
const AtlasLieux = lazy(() =>
  import('./AtlasLieux.tsx').then((module) => ({ default: module.AtlasLieux }))
);

//ms comment : Every place: clubs, venues, festivals and spaces for rent
const LIEUX: readonly LieuOuFestival[] = [
  ...LIEUX_ET_FESTIVALS.filter((l) => !IDS_DEPLACES_VERS_ESPACES.has(l.id)),
  ...ESPACES_A_LOUER,
];

//ms comment : Reads the requested single club or festival from the current hash URL
function lireLieuDuHash(hash: string): LieuOuFestival | null {
  const i = hash.indexOf('?');
  if (i < 0) return null;
  const q = new URLSearchParams(hash.slice(i + 1));
  const id = q.get('festival') ?? q.get('lieu');
  return id ? (LIEUX.find((l) => l.id === id) ?? null) : null;
}

//ms comment : Reads a 2027 festival country or month filter from the hash query string
function lireFiltre2027DuHash(hash: string): FiltreFestivals2027 | null {
  const q = new URLSearchParams(hash.split('?')[1] ?? '');
  const pays = q.get('pays2027');
  if (pays && /^[A-Z]{2}$/.test(pays)) return { genre: 'pays', code: pays };
  const mois = q.get('mois2027');
  if (mois && /^\d{4}-\d{2}$/.test(mois)) return { genre: 'mois', mois };
  return null;
}

//ms comment : Wrapper rendering a dedicated page for a single venue/festival, 2027 slice, or the lazy-loaded Atlas otherwise
export function LieuxPage() {
  //ms comment : Single venue or festival targeted by the current URL
  const [lieuDedie, setLieuDedie] = useState<LieuOuFestival | null>(() => lireLieuDuHash(window.location.hash));
  //ms comment : 2027 festival country or month filter targeted by the current URL
  const [filtre2027, setFiltre2027] = useState<FiltreFestivals2027 | null>(() => lireFiltre2027DuHash(window.location.hash));

  //ms comment : Keeps dedicated page in sync with hash navigation
  useEffect(() => {
    const suivre = (): void => {
      setLieuDedie(lireLieuDuHash(window.location.hash));
      setFiltre2027(lireFiltre2027DuHash(window.location.hash));
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);

  if (lieuDedie) return <FicheLieuPage lieu={lieuDedie} tousLieux={LIEUX} />;
  if (filtre2027) return <Festivals2027Page filtre={filtre2027} />;
  return (
    <Suspense fallback={null}>
      <AtlasLieux />
    </Suspense>
  );
}
