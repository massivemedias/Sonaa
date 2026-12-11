/* @vitest-environment jsdom */

/* LE BOUTON REFRESH NE LANCE RIEN SANS ACCORD : il montre d'abord le cout
   estime, et seul Accepter part vers la passerelle. */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const lancer = vi.fn(async () => undefined);
vi.mock('../lib/refresh.ts', async (original) => ({
  ...(await original<typeof import('../lib/refresh.ts')>()),
  etatRefresh: async () => ({ passes: [], prs: [] }),
  lancerRefresh: lancer,
}));

const { RefreshAdmin } = await import('./RefreshAdmin.tsx');
const { estimerRefresh, PARTIES_REFRESH } = await import('../lib/refresh.ts');

/* Le total se lit dans le bareme, pas en dur : le chiffre ecrit ici (750 000)
   n'a pas suivi la baisse du 9 decembre 2026 et a bloque tous les
   deploiements jusqu'au 11. « 490 000 » ou « 490,000 » selon la langue. */
const total = String(estimerRefresh(PARTIES_REFRESH).jetons).replace(/\B(?=(\d{3})+$)/g, '\\D?');

describe('RefreshAdmin', () => {
  it('affiche le cout et attend Accepter', async () => {
    render(<RefreshAdmin />);
    await userEvent.click(screen.getByRole('button', { name: 'REFRESH' }));
    expect(screen.getByText(new RegExp(total))).toBeTruthy();
    expect(lancer).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /Accepter|Accept/ }));
    await waitFor(() => expect(lancer).toHaveBeenCalledWith(['labels', 'artistes', 'calendrier', 'emplois', 'festivals', 'lieux', 'styles']));
  });
});
