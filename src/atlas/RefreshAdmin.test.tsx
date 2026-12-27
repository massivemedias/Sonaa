/* @vitest-environment jsdom */

/* LE BOUTON REFRESH NE LANCE RIEN SANS ACCORD : il montre d'abord le cout
   estime, et seul Accepter part vers la passerelle. */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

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
  it('affiche le cout et attend Accepter', async () => {
    render(<RefreshAdmin />);
    await userEvent.click(screen.getByRole('button', { name: 'REFRESH' }));
    expect(screen.getByText(/490\D?000/)).toBeTruthy();
    expect(lancer).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /Accepter|Accept/ }));
    await waitFor(() => expect(lancer).toHaveBeenCalledWith(['labels', 'artistes', 'calendrier', 'festivals', 'lieux', 'styles']));
  });
});
