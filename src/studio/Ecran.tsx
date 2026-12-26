/* UN ECRAN ENTIER DU LOGICIEL, dans le theme et la langue du visiteur : la
 * fenetre telle qu'elle est. Au telephone, un morceau de la meme, assez grand
 * pour se lire (scripts/captures-studio.ts). */

import { langue, t } from '../langue/langue.ts';
import { useTheme } from '../lib/theme.ts';

export function Ecran({ ecran }: { readonly ecran: 'live' | 'track' | 'clips' }) {
  const theme = useTheme();
  const fichier = (bout = ''): string => `${import.meta.env.BASE_URL}studio/${ecran}-${theme}-${langue}${bout}.webp`;
  return (
    <picture>
      <source media="(max-width: 720px)" srcSet={fichier('-tel')} width={1080} height={1200} />
      <img src={fichier()} alt={t.studioEcrans[ecran].image} width={2160} height={1350} loading="lazy" decoding="async" />
    </picture>
  );
}
