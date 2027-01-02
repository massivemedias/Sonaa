/*ms comment : Two swatch buttons switching between dark and cream Retro modes */
import { choisirModeTheme, useModeTheme, type ModeTheme } from '../lib/theme.ts';
import { t } from '../langue/langue.ts';
import './choix-theme.css';

//ms comment : Available theme mode choices shown side by side
const MODES: readonly { readonly cle: ModeTheme; readonly nom: string; readonly aide: string }[] = [
  { cle: 'sombre', nom: t.themeSombre, aide: t.themeSombreAide },
  { cle: 'clair', nom: t.themeClair, aide: t.themeClairAide },
];

//ms comment : Renders the theme swatch selector for the top bar and mobile menu
export function ChoixTheme() {
  const mode = useModeTheme();
  return (
    <div className="choixtheme" role="group" aria-label={t.choixDuTheme}>
      {MODES.map((c) => (
        <button
          key={c.cle}
          type="button"
          className="choixtheme-bouton"
          data-de={c.cle}
          aria-pressed={mode === c.cle}
          aria-label={c.aide}
          title={c.aide}
          onClick={() => choisirModeTheme(c.cle)}
        >
          <span className="choixtheme-case" aria-hidden="true" />
          <span className="choixtheme-mot" aria-hidden="true">{c.nom}</span>
        </button>
      ))}
    </div>
  );
}
