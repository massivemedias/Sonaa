/* @vitest-environment jsdom */

/* L'ONGLET NOUVEAUTES : il lit les propositions de la PR de refresh, et
   n'envoie au Worker que les choix de Mika. Verifie sans reseau, la
   passerelle remplacee par des fonctions qui notent ce qu'on leur demande. */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

//ms comment : Stands for the sending of the answers
const garder = vi.fn(async () => 1);
vi.mock('../lib/refresh.ts', () => ({
  etatRefresh: async () => ({ passes: [], prs: [{ numero: 7, titre: 'Refresh du 2026-11-29', adresse: 'https://github.com/x/7', branche: 'refresh/2026-11-29-0101' }] }),
  lirePropositions: async (branche: string) => ({
    branche,
    chemin: 'docs/refresh/2026-11-29.json',
    propositions: [
      { id: 'festival-rave-x', categorie: 'festival', nom: 'Rave X', ville: 'Lyon', pays: 'France', pourquoi: 'Nouveau en 2026.', source: 'https://ravex.fr', garde: null },
      { id: 'style-lento', categorie: 'style', nom: 'Lento', ville: null, pays: null, pourquoi: 'Micro-genre lent.', source: 'https://ra.co/lento', garde: null },
    ],
  }),
  garderPropositions: garder,
}));

//ms comment : The component to test, loaded after the stand-ins
const { NouveautesAdmin } = await import('./NouveautesAdmin.tsx');

describe('NouveautesAdmin', () => {
  it('range les propositions par categorie et envoie les choix', async () => {
    render(<NouveautesAdmin />);
    await waitFor(() => expect(screen.getByText('Rave X')).toBeTruthy());
    expect(screen.getByText('Lento')).toBeTruthy();
    const [garderRave] = screen.getAllByLabelText(/Garder|Keep/);
    const [, ecarterLento] = screen.getAllByLabelText(/Écarter|Drop/);
    await userEvent.click(garderRave!);
    await userEvent.click(ecarterLento!);
    await userEvent.click(screen.getByRole('button'));
    expect(garder).toHaveBeenCalledWith('refresh/2026-11-29-0101', 'docs/refresh/2026-11-29.json', { 'festival-rave-x': true, 'style-lento': false });
  });
});
