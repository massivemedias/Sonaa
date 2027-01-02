/* @vitest-environment jsdom */

/* LE BOUTON REFRESH EST GRATUIT : il part en un clic sans confirmation de cout,
   affiche la mention 0 jeton IA, et desactive le lancement si rien n'est coche. */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

//ms comment : Stands for the start of the search
const lancer = vi.fn(async () => undefined);
vi.mock('../lib/refresh.ts', async (original) => ({
  ...(await original<typeof import('../lib/refresh.ts')>()),
  etatRefresh: async () => ({ passes: [], prs: [] }),
  lancerRefresh: lancer,
}));

//ms comment : The component to test, loaded after the stand-ins
const { RefreshAdmin } = await import('./RefreshAdmin.tsx');

describe('RefreshAdmin', () => {
  beforeEach(() => {
    lancer.mockClear();
  });

  it('affiche la mention gratuite et lance en un clic', async () => {
    render(<RefreshAdmin />);
    expect(screen.getByText(/0 jeton|0 AI/i)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'REFRESH' }));
    await waitFor(() =>
      expect(lancer).toHaveBeenCalledWith(['labels', 'artistes', 'calendrier', 'festivals', 'lieux', 'styles'])
    );
  });

  it('desactive le bouton si tout est decoche et envoie seulement les choix coches', async () => {
    render(<RefreshAdmin />);
    const bouton = screen.getByRole('button', { name: 'REFRESH' }) as HTMLButtonElement;
    await userEvent.click(screen.getByRole('button', { name: /Tout décocher|Clear all/i }));
    expect(bouton.disabled).toBe(true);
    await userEvent.click(screen.getByLabelText(/Styles/));
    await userEvent.click(screen.getByLabelText(/Labels/));
    expect(bouton.disabled).toBe(false);
    await userEvent.click(bouton);
    await waitFor(() => expect(lancer).toHaveBeenCalledWith(['labels', 'styles']));
  });
});
