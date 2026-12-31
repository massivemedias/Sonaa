/* LE BOUTON QUI ECRIT A SONAA, partout le meme : pied de page, aide et page de
 * Sonaa Studio. Voir docs/adr/ADR-153-ecrire-a-sonaa.md. La fenetre se charge au
 * premier clic, le pied est sur toutes les pages. */

import { Suspense, lazy, useState, type ReactNode } from 'react';
import { contributionsActives } from '../lib/config.ts';

//ms comment : The contact window, loaded when needed
const FenetreContact = lazy(() => import('../studio/Contact.tsx').then((m) => ({ default: m.FenetreContact })));

//ms comment : A button that opens the contact window; children = its words
export function BoutonContact({ className, children }: { readonly className?: string; readonly children: ReactNode }) {
  //ms comment : True when the window is open
  const [ouverte, setOuverte] = useState(false);
  /* SANS BASE (un build local sans ses variables), le courriel. */
  if (!contributionsActives) {
    return (
      <a className={className} href="mailto:bonjour@sonaa.ca">
        {children}
      </a>
    );
  }
  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOuverte(true)}>
        {children}
      </button>
      {ouverte && (
        <Suspense fallback={null}>
          <FenetreContact onFermer={() => setOuverte(false)} />
        </Suspense>
      )}
    </>
  );
}
