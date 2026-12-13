/* LE MENU EMPLOIS, SEULEMENT A MONTREAL POUR L'INSTANT (13 decembre 2026).
 *
 * Mika : « pour l'instant cache ce menu pour tous les autres autre que
 * Montreal, mais mets-le a jour ». Les offres et la moisson continuent pour
 * tout le monde ; seule l'entree du menu se cache. La page reste ouverte a
 * qui en a le lien.
 *
 * La ville est celle du calendrier, trouvee de la meme facon (resoudreVille :
 * le lien, la session, le profil, la deduction). Tant qu'on ne sait rien, le
 * menu reste : le site est montrealais d'abord, et une entree qui apparait
 * puis disparait vaut mieux qu'une page vide pour la majorite. */

import { useEffect, useState } from 'react';
import { ouJeSuis } from './agenda.ts';
import { resoudreVille, type Ville } from './ville-active.ts';
import { toutesLesVilles, villeDattache, villeDeSession, villeDuLien } from './villes.ts';

/** Les villes ou le menu Emplois s'affiche. */
export const VILLES_EMPLOIS: readonly string[] = ['montreal'];

/** Vrai si la ville ouvre le menu Emplois. Null (ville inconnue) l'ouvre. */
export function emploisDansLaVille(ville: Pick<Ville, 'slug'> | null): boolean {
  if (!ville) return true;
  return VILLES_EMPLOIS.some((v) => ville.slug === v || ville.slug.startsWith(`${v}-`));
}

interface Fond {
  readonly villes: readonly Ville[];
  readonly profil: string | null;
  readonly deduite: Ville | null;
}

/* Une seule lecture par chargement de page : le menu est monte partout. */
let fond: Promise<Fond> | null = null;
function lireFond(): Promise<Fond> {
  fond ??= Promise.all([
    toutesLesVilles().catch(() => [] as Ville[]),
    villeDattache().catch(() => null),
    ouJeSuis(),
  ]).then(([villes, profil, ou]) => {
    const zone = ou.zone?.id ?? null;
    return { villes, profil, deduite: zone == null ? null : (villes.find((v) => v.ra_area_id === zone) ?? null) };
  });
  return fond;
}

/** Le menu Emplois doit-il s'afficher ici ? Relu a chaque changement d'adresse. */
export function useEmploisVisibles(): boolean {
  const [f, setF] = useState<Fond | null>(null);
  const [, setTic] = useState(0);
  useEffect(() => {
    let vivant = true;
    void lireFond().then((r) => vivant && setF(r));
    const suivre = (): void => setTic((n) => n + 1);
    window.addEventListener('hashchange', suivre);
    window.addEventListener('storage', suivre);
    return () => {
      vivant = false;
      window.removeEventListener('hashchange', suivre);
      window.removeEventListener('storage', suivre);
    };
  }, []);
  if (!f) return true;
  const { ville } = resoudreVille({
    slugDuLien: villeDuLien(),
    slugDeSession: villeDeSession(),
    villeDuProfil: f.profil,
    villeDeduite: f.deduite,
    connues: f.villes,
  });
  return emploisDansLaVille(ville);
}
