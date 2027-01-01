/* LE DECOMPTE AVANT L'OUVERTURE DE LA BETA. Voir
 * docs/adr/ADR-163-la-commande-et-le-decompte.md.
 *
 * Mika, le 31 decembre 2026 : « peut etre aussi le decompte avant l'ouverture de
 * la beta sur le site ». C'est lui qui ouvre, d'un clic, a 14 h : a zero, le
 * site ne promet pas l'heure exacte, il redemande a la base et les boutons
 * changent tout seuls. */

import { useEffect, useState } from 'react';
import { t } from '../langue/langue.ts';
import { demanderLaSortie, useSortieStudio } from '../lib/sortie-studio.ts';
import './decompte.css';

//ms comment : Opening of the beta, Saturday January 2, 2027 at 2 pm in Montreal
const OUVERTURE = Date.parse('2027-01-02T19:00:00Z');

//ms comment : The countdown before the beta opens; nothing once it is open
export function Decompte() {
  const sorti = useSortieStudio() !== null;
  //ms comment : Current time, in milliseconds
  const [la, setLa] = useState(() => Date.now());
  //ms comment : Counts the seconds, and asks the database again once the time has come
  useEffect(() => {
    if (sorti) return;
    const battement = setInterval(() => {
      setLa(Date.now());
      if (Date.now() >= OUVERTURE) void demanderLaSortie();
    }, 1000);
    return () => clearInterval(battement);
  }, [sorti]);
  if (sorti) return null;
  const mots = t.studioPage.decompte;
  const s = Math.max(0, Math.ceil((OUVERTURE - la) / 1000));
  if (s === 0) return <p className="dcp-quand">{mots.toutDeSuite}</p>;
  const parts = [Math.floor(s / 86_400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  return (
    <div className="dcp" role="timer" aria-label={mots.titre}>
      <ul>
        {parts.map((n, i) => (
          <li key={i}>
            <strong>{String(n).padStart(2, '0')}</strong>
            <span>{mots.unites[i]}</span>
          </li>
        ))}
      </ul>
      <p className="dcp-quand">{mots.quand}</p>
    </div>
  );
}
