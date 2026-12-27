/* MORCEAU OU MIXTAPE, ET QUI PEUT L'ECOUTER (ADR-144). Des boutons radio du
   navigateur, avec leur explication a cote : la touche fleche et le lecteur
   d'ecran marchent sans rien ecrire. Sans `onPublique` (la modification), il
   ne reste que la nature : rendre public ou prive est deja un bouton de la
   liste. */

import { useId } from 'react';
import type { Nature } from '../lib/sets.ts';
import { t } from '../langue/langue.ts';

//ms comment : One answer among several
interface Choix<T> {
  //ms comment : Value
  readonly valeur: T;
  //ms comment : Name
  readonly nom: string;
  //ms comment : Sentence that explains it
  readonly aide: string;
}
//ms comment : A track or a mix
const NATURES: readonly Choix<Nature>[] = [
  { valeur: 'morceau', nom: t.natureMorceau, aide: t.natureMorceauAide },
  { valeur: 'mixtape', nom: t.natureMixtape, aide: t.natureMixtapeAide },
];
//ms comment : Public or private
const ECOUTES: readonly Choix<boolean>[] = [
  { valeur: true, nom: t.visibilitePublic, aide: t.visibilitePublicAide },
  { valeur: false, nom: t.visibilitePrive, aide: t.visibilitePriveAide },
];

//ms comment : A question with its answers, one at a time
function Radios<T>({ question, choix, valeur, onChange }: { question: string; choix: readonly Choix<T>[]; valeur: T | null; onChange: (v: T) => void }) {
  const nom = useId();
  return (
    <fieldset className="sp-radios">
      <legend>{question}</legend>
      {choix.map((c) => (
        <label key={c.nom} className="sp-case">
          <input type="radio" name={nom} checked={valeur === c.valeur} onChange={() => onChange(c.valeur)} />
          <span>
            <strong>{c.nom}</strong> {c.aide}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

//ms comment : What this component receives
interface Props {
  //ms comment : Nature of the piece: mixtape or production
  readonly nature: Nature | null;
  //ms comment : Called when the nature changes
  readonly onNature: (n: Nature) => void;
  //ms comment : True when it is public
  readonly publique?: boolean;
  //ms comment : Called when public or private changes
  readonly onPublique?: (v: boolean) => void;
}

//ms comment : Asks what the sound is and who may hear it
export function ChoixDuSon({ nature, onNature, publique, onPublique }: Props) {
  return (
    <>
      <Radios question={t.choisirNature} choix={NATURES} valeur={nature} onChange={onNature} />
      {onPublique && <Radios question={t.quiPeutEcouter} choix={ECOUTES} valeur={publique ?? true} onChange={onPublique} />}
    </>
  );
}
