/* @vitest-environment jsdom */
/* UNE PAGE SOUS /en/ S'OUVRE EN ANGLAIS, meme dans un navigateur francais. Un
 * import de chemins.ts qui revient a langue.ts casse cela sans un mot. */

import { expect, it, vi } from 'vitest';

it('une adresse /en/ donne l’anglais', async () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-CA']);
  window.history.replaceState(null, '', '/en/studio/');
  const { langue } = await import('./langue.ts');
  expect(langue).toBe('en');
});
