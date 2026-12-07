/* LA BILLETTERIE, une seule route pour quatre ecrans. Voir
 * docs/adr/ADR-129-billetterie.md.
 *
 *   #/billets/<evenement>          acheter
 *   #/billets/merci?session=&compte=   le retour du paiement
 *   #/billet/<code>                un billet et son code QR
 *   #/organisateur                 l'espace de l'organisateur
 *   #/porte/<evenement>/<cle>      le scan a la porte
 *
 * Aucune de ces pages n'est pre-rendue ni indexee : ce sont des pages de
 * transaction, pas de contenu. */

import { useEffect, useState } from 'react';
import { t } from '../langue/langue.ts';
import { codeValide, compteValide, uuidValide } from '../lib/billetterie.ts';
import { sessionValide } from '../lib/stripe-session.ts';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { AchatBillets, MerciBillets } from './AchatBillets.tsx';
import { BilletVue } from './BilletVue.tsx';
import { Organisateur } from './Organisateur.tsx';
import { Porte } from './Porte.tsx';
import '../atlas/credits.css';
import './billetterie.css';

function ecran(hash: string) {
  const [chemin = '', requete = ''] = hash.replace(/^#\//, '').split('?');
  const parts = chemin.split('/').filter(Boolean);
  const q = new URLSearchParams(requete);
  if (parts[0] === 'organisateur') return <Organisateur />;
  if (parts[0] === 'billet' && codeValide(parts[1])) return <BilletVue code={parts[1]} />;
  if (parts[0] === 'porte' && uuidValide(parts[1]) && parts[2]) return <Porte evenement={parts[1]} cle={parts[2]} />;
  if (parts[0] === 'billets' && parts[1] === 'merci') {
    const session = q.get('session');
    const compte = q.get('compte');
    if (sessionValide(session) && compteValide(compte)) return <MerciBillets session={session} compte={compte} />;
  }
  if (parts[0] === 'billets' && uuidValide(parts[1])) return <AchatBillets key={parts[1]} id={parts[1]} />;
  return <p className="bil-note">{t.bil.introuvable}</p>;
}

export function BilletteriePage() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const suivre = (): void => setHash(window.location.hash);
    window.addEventListener('hashchange', suivre);
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => {
      window.removeEventListener('hashchange', suivre);
      robots.remove();
    };
  }, []);
  return (
    <>
      <EnTeteSite />
      <main className="credits billetterie">
        <div className="credits-body">{ecran(hash)}</div>
        <PiedDePage />
      </main>
    </>
  );
}
