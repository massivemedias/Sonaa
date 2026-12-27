/* L'ASSISTANT QUI DESSINE UNE POCHETTE. Voir dessins.ts et ADR-144.
 *
 * On dit a quoi ressemble le son, ou on choisit un dessin et un fond, et six
 * propositions se dessinent. Un clic en prend une : elle va tout de suite dans
 * la case de la pochette. Le titre s'ecrit dessus, et le suit tant que le
 * formulaire est ouvert. */

import { useEffect, useRef, useState } from 'react';
import { t } from '../langue/langue.ts';
import { FIGURES, FONDS, NOMS_DES_FONDS, composer, fabriquer, policesPretes, proposer, type Figure, type Fond, type Pochette } from './dessins.ts';
import './pochette.css';

//ms comment : Number of covers offered at once
const PROPOSITIONS = 6;
//ms comment : A new random number to draw from
const nouvelleGraine = (): number => crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;

//ms comment : What this component receives
interface Props {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Called with the cover that is taken
  readonly onPrendre: (f: File) => void;
}

//ms comment : One cover offered
function Vignette({ p, titre, artiste, numero, choisie, onChoisir }: { p: Pochette; titre: string; artiste: string; numero: number; choisie: boolean; onChoisir: () => void }) {
  //ms comment : Where it is drawn
  const toile = useRef<HTMLCanvasElement>(null);
  //ms comment : Draws it
  useEffect(() => {
    const ctx = toile.current?.getContext('2d');
    if (!ctx) return;
    let vivant = true;
    composer(ctx, p, 360, titre, artiste);
    /* une deuxieme fois quand la police du titre est la */
    if (titre.trim()) void policesPretes().then(() => vivant && composer(ctx, p, 360, titre, artiste));
    return () => {
      vivant = false;
    };
  }, [p, titre, artiste]);
  return (
    <button type="button" className="poch-proposition" aria-pressed={choisie} aria-label={t.pochetteAssistant.proposition(numero, t.pochetteAssistant.figures[p.figure] ?? '')} onClick={onChoisir}>
      <canvas ref={toile} width={360} height={360} />
    </button>
  );
}

//ms comment : The helper that draws covers
export function AssistantPochette({ titre, artiste, onPrendre }: Props) {
  const mots = t.pochetteAssistant;
  //ms comment : Random number of the covers shown
  const [graine, setGraine] = useState(nouvelleGraine);
  //ms comment : Words typed to describe the cover
  const [phrase, setPhrase] = useState('');
  //ms comment : Shape chosen, null for any
  const [figure, setFigure] = useState<Figure | null>(null);
  //ms comment : Background chosen, null for any
  const [fond, setFond] = useState<Fond | null>(null);
  //ms comment : True to write the title on it
  const [avecTitre, setAvecTitre] = useState(true);
  //ms comment : Cover chosen
  const [choisie, setChoisie] = useState<Pochette | null>(null);
  const ecrit = avecTitre ? titre : '';
  const propositions = proposer(graine, PROPOSITIONS, phrase, figure, fond);

  /* Celle qui est prise se refait quand le titre change : une pochette avec
     l'ancien titre dessus serait fausse sans que rien ne le dise. */
  //ms comment : The latest action to do with the cover
  const prendre = useRef(onPrendre);
  prendre.current = onPrendre;
  //ms comment : Draws the chosen cover again when the title changes
  useEffect(() => {
    if (!choisie) return;
    let vivant = true;
    const attente = setTimeout(() => {
      void fabriquer(choisie, ecrit, artiste).then((f) => vivant && prendre.current(f));
    }, 250);
    return () => {
      vivant = false;
      clearTimeout(attente);
    };
  }, [choisie, ecrit, artiste]);

  return (
    <div className="poch" role="group" aria-label={mots.titre}>
      <label className="sp-label">
        {mots.question}
        <input
          type="text"
          maxLength={160}
          value={phrase}
          placeholder={mots.exemple}
          onChange={(e) => setPhrase(e.target.value)}
          /* Entree redessine, au lieu d'envoyer un formulaire autour. */
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            setGraine(nouvelleGraine());
          }}
        />
      </label>
      <div className="poch-choix">
        <label className="poch-liste">
          {mots.dessins}
          <select value={figure ?? ''} onChange={(e) => setFigure((e.target.value || null) as Figure | null)}>
            <option value="">{mots.auHasard}</option>
            {FIGURES.map((f) => (
              <option key={f} value={f}>
                {mots.figures[f]}
              </option>
            ))}
          </select>
        </label>
        <div className="poch-fonds" role="group" aria-label={mots.couleurs}>
          <span>{mots.couleurs}</span>
          <div>
            {NOMS_DES_FONDS.map((f) => (
              <button
                key={f}
                type="button"
                className="poch-fond"
                aria-pressed={fond === f}
                aria-label={mots.fonds[f]}
                title={mots.fonds[f]}
                style={{ background: FONDS[f].fond }}
                onClick={() => setFond(fond === f ? null : f)}
              />
            ))}
          </div>
        </div>
      </div>
      <p className="sp-aide">{mots.ecrire}</p>
      <div className="poch-grille">
        {propositions.map((p, i) => (
          <Vignette key={p.graine} p={p} titre={ecrit} artiste={artiste} numero={i + 1} choisie={choisie?.graine === p.graine} onChoisir={() => setChoisie(p)} />
        ))}
      </div>
      <div className="poch-pied">
        <button type="button" className="sp-action sp-action-sobre" onClick={() => setGraine(nouvelleGraine())}>
          {mots.dautres}
        </button>
        <label className="poch-case">
          <input type="checkbox" checked={avecTitre} onChange={(e) => setAvecTitre(e.target.checked)} />
          {mots.avecTitre}
        </label>
      </div>
    </div>
  );
}
