/* LE CHOIX DU THEME : deux petites cases, a cote de la langue.
 *
 * Chacune porte les deux couleurs du theme qu'elle pose, le fond et ce qui
 * est allume. Deux cases et non une bascule, pour la meme raison que
 * ChoixLangue : on voit les deux possibilites et laquelle est la bonne. Les
 * mots ne se montrent que dans le menu du telephone, ou il y a la place. */

import { choisirTheme, useTheme, type Theme } from '../lib/theme.ts';
import { t } from '../langue/langue.ts';
import './choix-theme.css';

const THEMES: readonly { cle: Theme; nom: string; quoi: string }[] = [
  { cle: 'sombre', nom: t.themeSombre, quoi: t.themeSombreAide },
  { cle: 'retro', nom: t.themeRetro, quoi: t.themeRetroAide },
];

export function ChoixTheme() {
  const theme = useTheme();
  return (
    <div className="choixtheme" role="group" aria-label={t.choixDuTheme}>
      {THEMES.map((c) => (
        <button
          key={c.cle}
          type="button"
          className="choixtheme-bouton"
          data-de={c.cle}
          aria-pressed={theme === c.cle}
          aria-label={c.quoi}
          title={c.quoi}
          onClick={() => choisirTheme(c.cle)}
        >
          <span className="choixtheme-case" aria-hidden="true" />
          <span className="choixtheme-mot" aria-hidden="true">{c.nom}</span>
        </button>
      ))}
    </div>
  );
}
