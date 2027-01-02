/*ms comment : Filterable HTML comparison table listing all 257 electronic music genres (ADR-162) */
import { useEffect, useMemo, useState } from 'react';
import { FAMILIES, STRUCTURES, type Genre } from './structures.ts';
import { extraireOrigineCourte } from '../lib/motif-texte.ts';
import { langue, t } from '../langue/langue.ts';
import type { Motif } from '../lib/rythmes.ts';

//ms comment : Flat row representing one genre in the comparison table
interface LigneGenre {
  //ms comment : Genre record from the corpus
  readonly genre: Genre;
  //ms comment : Family index in FAMILIES
  readonly fi: number;
  //ms comment : Genre index in STRUCTURES[fi].genres
  readonly gl: number;
  //ms comment : Family display label
  readonly famille: string;
}

//ms comment : Precomputed flat list of all genres across the 14 families
const LIGNES: readonly LigneGenre[] = FAMILIES.flatMap((f, fi) =>
  (STRUCTURES[fi]?.genres ?? []).map((genre, gl) => ({ genre, fi, gl, famille: f.label }))
);

//ms comment : Renders the full 257-genre comparison table with optional client-side text filter
export function TableauGenres() {
  //ms comment : Search text entered by the visitor to filter rows
  const [filtre, setFiltre] = useState('');
  //ms comment : Lazily loaded rhythm origin strings keyed by genre ID
  const [origines, setOrigines] = useState<Readonly<Record<string, string>>>({});

  //ms comment : Loads rythmes.json on demand to display verified origin snippets without bloating entry JS
  useEffect(() => {
    let vivant = true;
    void import('../data/rythmes.json').then((mod) => {
      if (!vivant) return;
      const brut = mod.default as unknown as Record<string, Motif>;
      const carte: Record<string, string> = {};
      for (const [id, m] of Object.entries(brut)) {
        carte[id] = extraireOrigineCourte(m.racine?.[langue]);
      }
      setOrigines(carte);
    });
    return () => {
      vivant = false;
    };
  }, []);

  //ms comment : Rows matching the current filter text
  const visibles = useMemo(() => {
    const q = filtre.trim().toLowerCase();
    if (!q) return LIGNES;
    return LIGNES.filter((l) => {
      const origine = (origines[l.genre.id] ?? '').toLowerCase();
      return (
        l.genre.label.toLowerCase().includes(q) ||
        l.famille.toLowerCase().includes(q) ||
        origine.includes(q)
      );
    });
  }, [filtre, origines]);

  return (
    <section className="pv-tableau-section" aria-labelledby="pv-tableau-titre">
      <div className="pv-tableau-tete">
        <h2 id="pv-tableau-titre" className="pv-tableau-titre">
          {t.stylesTableauTitre}
        </h2>
        <input
          type="search"
          className="pv-tableau-filtre"
          value={filtre}
          onChange={(e) => setFiltre(e.target.value)}
          placeholder={t.stylesTableauFiltre}
          aria-label={t.stylesTableauFiltre}
        />
      </div>
      <div className="pv-tableau-cadre">
        <table className="pv-tableau-genres">
          <thead>
            <tr>
              <th scope="col">{t.stylesColGenre}</th>
              <th scope="col">{t.stylesColFamille}</th>
              <th scope="col">{t.stylesColAnnee}</th>
              <th scope="col">{t.stylesColBpm}</th>
              <th scope="col">{t.stylesColOrigine}</th>
            </tr>
          </thead>
          <tbody>
            {visibles.map((l) => (
              <tr key={l.genre.id}>
                <td>
                  <a href={`#/parcourir/${l.fi}/${l.gl}`}>{l.genre.label}</a>
                </td>
                <td>
                  <a href={`#/parcourir/${l.fi}`}>{l.famille}</a>
                </td>
                <td>{l.genre.annee > 0 ? l.genre.annee : '-'}</td>
                <td>{l.genre.bpmRange ? `${l.genre.bpmRange[0]}-${l.genre.bpmRange[1]}` : '-'}</td>
                <td>{origines[l.genre.id] ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
