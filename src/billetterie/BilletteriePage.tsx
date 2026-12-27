/* LA BILLETTERIE, une seule route pour sept ecrans. Voir
 * docs/adr/ADR-129-billetterie.md.
 *
 *   #/billets/<evenement>[?code=X]     acheter (l'identifiant avec ou sans
 *                                      tirets ; sans, il tient dans un QR)
 *   #/billets/<evenement>?integre=1    le meme, dans le site d'un organisateur
 *   #/billets/<evenement>?ref=X        le meme, par un lien de suivi
 *   #/billets/merci?session=&compte=   le retour du paiement
 *   #/billets/p/<commande>             payer sur son telephone une vente
 *                                      composee par la porte
 *   #/billets/retrouver                recevoir de nouveau ses billets
 *   #/billet/<code>                    un billet et son code QR
 *   #/organisateur                     l'espace de l'organisateur
 *   #/porte/<evenement>/<cle>          le scan a la porte
 *
 * La porte et l'achat integre s'affichent sans l'en-tete ni le pied du
 * site : la porte a besoin de tout l'ecran, et l'achat integre vit dans le
 * site de quelqu'un d'autre.
 *
 * Aucune de ces pages n'est pre-rendue ni indexee : ce sont des pages de
 * transaction, pas de contenu. */

import { useEffect, useState } from 'react';
import { t } from '../langue/langue.ts';
import { codeValide, compteValide, uuidDeLAdresse, uuidValide } from '../lib/billetterie.ts';
import { sessionValide } from '../lib/stripe-session.ts';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { AchatBillets, MerciBillets, PayerALaPorte } from './AchatBillets.tsx';
import { BilletVue, Retrouver } from './BilletVue.tsx';
import { Organisateur } from './Organisateur.tsx';
import { Porte } from './Porte.tsx';
import '../atlas/credits.css';
import './billetterie.css';

//ms comment : Cuts the address into its parts
function lire(hash: string): { parts: string[]; q: URLSearchParams } {
  const [chemin = '', requete = ''] = hash.replace(/^#\//, '').split('?');
  return { parts: chemin.split('/').filter(Boolean), q: new URLSearchParams(requete) };
}

//ms comment : Chooses the page to show
function ecran(hash: string) {
  const { parts, q } = lire(hash);
  if (parts[0] === 'organisateur') return <Organisateur />;
  if (parts[0] === 'billet' && codeValide(parts[1])) return <BilletVue code={parts[1]} />;
  if (parts[0] === 'porte' && uuidValide(parts[1]) && parts[2]) return <Porte evenement={parts[1]} cle={parts[2]} />;
  if (parts[0] === 'billets' && parts[1] === 'retrouver') return <Retrouver />;
  if (parts[0] === 'billets' && parts[1] === 'p') {
    const commande = uuidDeLAdresse(parts[2]);
    if (commande) return <PayerALaPorte commande={commande} />;
  }
  if (parts[0] === 'billets' && parts[1] === 'merci') {
    const session = q.get('session');
    const compte = q.get('compte');
    if (sessionValide(session) && compteValide(compte)) return <MerciBillets session={session} compte={compte} />;
  }
  const id = parts[0] === 'billets' ? uuidDeLAdresse(parts[1]) : null;
  if (id) return <AchatBillets key={id} id={id} code={q.get('code')} lien={q.get('ref')} integre={q.get('integre') === '1'} />;
  return <p className="bil-note">{t.bil.introuvable}</p>;
}

//ms comment : The ticket pages
export function BilletteriePage() {
  //ms comment : Address of the page
  const [hash, setHash] = useState(window.location.hash);
  //ms comment : Follows the address
  useEffect(() => {
    //ms comment : Reads the address again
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
  const { parts, q } = lire(hash);
  const nu = parts[0] === 'porte' || q.get('integre') === '1';
  if (nu)
    return (
      <main className="credits billetterie billetterie-nue">
        <div className="credits-body">{ecran(hash)}</div>
      </main>
    );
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
