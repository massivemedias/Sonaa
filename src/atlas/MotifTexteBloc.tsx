/*ms comment : Readable plain-text drum pattern block with optional audio playback (ADR-162) */
import { useEffect, useState } from 'react';
import { formaterMotifTexte, legendeMotifTexte } from '../lib/motif-texte.ts';
import type { Motif } from '../lib/rythmes.ts';
import { langue, t } from '../langue/langue.ts';

//ms comment : Props received by the plain-text drum pattern block
interface Props {
  //ms comment : Genre ID used to look up the drum pattern inside rythmes.json
  readonly genreId: string;
  //ms comment : Display label used in the heading (e.g. "Drum and Bass" or "Techno")
  readonly label: string;
}

//ms comment : Lazily loads a genre drum pattern from rythmes.json and displays it as aligned plain text
export function MotifTexteBloc({ genreId, label }: Props) {
  //ms comment : Resolved pattern object for the requested genre
  const [motif, setMotif] = useState<Motif | null>(null);

  //ms comment : Loads the pattern on demand when the genre changes
  useEffect(() => {
    let vivant = true;
    setMotif(null);
    void import('../data/rythmes.json').then((mod) => {
      if (!vivant) return;
      const brut = mod.default as unknown as Record<string, Motif>;
      setMotif(brut[genreId] ?? null);
    });
    return () => {
      vivant = false;
    };
  }, [genreId]);

  if (!motif) return null;
  const grille = formaterMotifTexte(motif, langue);
  const legende = legendeMotifTexte(langue);
  const deuxPoints = langue === 'fr' ? ' : ' : ': ';

  return (
    <section className="pv-motif-bloc" aria-labelledby={`pv-motif-${genreId}`}>
      <h3 id={`pv-motif-${genreId}`} className="pv-motif-titre">
        {label}
        {deuxPoints}
        {t.motifBatterieTitre}
      </h3>
      <p className="pv-motif-resume">
        {motif.bpm} BPM · {motif.mesure} · {motif.resume[langue]}
      </p>
      <div className="pv-motif-cadre">
        <pre className="pv-motif-pre">{grille}</pre>
      </div>
      <p className="pv-motif-legende">{legende}</p>
    </section>
  );
}
