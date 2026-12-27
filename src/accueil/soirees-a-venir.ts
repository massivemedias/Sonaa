/* LES PROCHAINES SOIREES DE LA VILLE, POUR L'ACCUEIL.
 *
 * La meme ville que le calendrier, trouvee de la meme facon (le lien, la
 * session, le profil, la deduction : voir resoudreVille), et la meme
 * requete, a l'identique : quatre-vingt-dix jours, huit pages. Ce n'est pas
 * de la paresse. La racine lance cette requete pour Montreal avant meme que
 * le bundle arrive (voir le fragment `precharge` de scripts/prerender.ts) ;
 * une requete identique reprend cette promesse au lieu d'en refaire une, et
 * la passerelle garde les pages une heure pour le calendrier qui suivra. */

import { useEffect, useMemo, useState } from 'react';
import { agenda, ouJeSuis, type Soiree } from '../lib/agenda.ts';
import { fenetreDe } from '../lib/fenetre-agenda.ts';
import { resoudreVille, type Ville } from '../lib/ville-active.ts';
import { soireesManuelles } from '../lib/soirees-manuelles.ts';
import { sansDoublons } from '../lib/sans-doublons.ts';
import { toutesLesVilles, villeDattache, villeDeSession, villeDuLien } from '../lib/villes.ts';

//ms comment : The next events and the city they are in
export interface SoireesAVenir {
  //ms comment : City
  readonly ville: Ville | null;
  /** Null tant que rien n'est arrive. */
  //ms comment : Parties
  readonly soirees: readonly Soiree[] | null;
  //ms comment : Number of cities in the calendar
  readonly nVilles: number;
  /** Vrai quand on sait qu'aucune ville ne peut etre deduite. */
  //ms comment : True when no city is chosen
  readonly sansVille: boolean;
}

//ms comment : Gives the next events of the visitor's city
export function useSoireesAVenir(combien: number): SoireesAVenir {
  //ms comment : Cities read from the database
  const [villes, setVilles] = useState<Ville[]>([]);
  //ms comment : City kept in the account
  const [idProfil, setIdProfil] = useState<string | null>(null);
  //ms comment : Area guessed from the connection
  const [zone, setZone] = useState<number | null>(null);
  //ms comment : True once the guess is done
  const [deduction, setDeduction] = useState(false);
  //ms comment : Events, null while they load
  const [soirees, setSoirees] = useState<readonly Soiree[] | null>(null);
  //ms comment : City asked by the address
  const [slugLien] = useState(() => villeDuLien());
  //ms comment : City chosen in this visit
  const [slugSession] = useState(() => villeDeSession());

  //ms comment : Reads the cities, the account and the guess
  useEffect(() => {
    let vivant = true;
    void toutesLesVilles().then((v) => vivant && setVilles(v));
    void villeDattache().then((id) => vivant && setIdProfil(id));
    void ouJeSuis().then((ou) => {
      if (!vivant) return;
      setZone(ou.zone?.id ?? null);
      setDeduction(true);
    });
    return () => {
      vivant = false;
    };
  }, []);

  //ms comment : City that matches the guessed area
  const deduite = useMemo(() => (zone == null ? null : (villes.find((v) => v.ra_area_id === zone) ?? null)), [villes, zone]);
  //ms comment : City kept among all these answers
  const { ville } = useMemo(
    () => resoudreVille({ slugDuLien: slugLien, slugDeSession: slugSession, villeDuProfil: idProfil, villeDeduite: deduite, connues: villes }),
    [slugLien, slugSession, idProfil, deduite, villes]
  );

  //ms comment : Reads the events when the city is known
  useEffect(() => {
    if (!ville?.ra_area_id) return;
    let vivant = true;
    const { du, au } = fenetreDe('suite', null, new Date());
    void Promise.all([agenda({ zone: ville.ra_area_id, du, au, pages: 8 }), soireesManuelles(ville.id, du, au).catch(() => [])]).then(([r, mains]) => {
      if (!vivant) return;
      const ajoutees: Soiree[] = mains.map((m) => ({
        id: `main:${m.id}`,
        titre: m.titre,
        date: m.debut,
        debut: m.debut,
        lieu: m.lieu,
        artistes: m.artistes,
        genres: m.genres,
        affiche: m.affiche,
        lien: m.lien ?? '',
        interesses: 0,
      }));
      const tout = sansDoublons([...(r?.soirees ?? []), ...ajoutees], ville.timezone).sort((a, b) => a.date.localeCompare(b.date));
      /* LES AFFICHES D'ABORD : une rangee de cartes sans image ressemble a
         une liste d'attente. Celles qui en ont passent devant, dans l'ordre
         des dates, et les autres completent s'il en manque. */
      const avec = tout.filter((s) => s.affiche);
      const sans = tout.filter((s) => !s.affiche);
      setSoirees([...avec, ...sans].slice(0, combien).sort((a, b) => a.date.localeCompare(b.date)));
    });
    return () => {
      vivant = false;
    };
  }, [ville, combien]);

  return { ville, soirees, nVilles: villes.length, sansVille: deduction && villes.length > 0 && !ville };
}
