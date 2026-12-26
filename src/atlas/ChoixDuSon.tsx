/* MORCEAU OU MIXTAPE, ET QUI PEUT L'ECOUTER (ADR-144). Des boutons radio du
   navigateur, avec leur explication a cote : la touche fleche et le lecteur
   d'ecran marchent sans rien ecrire. Sans `onPublique` (la modification), il
   ne reste que la nature : rendre public ou prive est deja un bouton de la
   liste. */

import { useId } from 'react';
import type { Nature } from '../lib/sets.ts';
import { t } from '../langue/langue.ts';

interface Choix<T> {
  readonly valeur: T;
  readonly nom: string;
  readonly aide: string;
}
const NATURES: readonly Choix<Nature>[] = [
  { valeur: 'morceau', nom: t.natureMorceau, aide: t.natureMorceauAide },
  { valeur: 'mixtape', nom: t.natureMixtape, aide: t.natureMixtapeAide },
];
const ECOUTES: readonly Choix<boolean>[] = [
  { valeur: true, nom: t.visibilitePublic, aide: t.visibilitePublicAide },
  { valeur: false, nom: t.visibilitePrive, aide: t.visibilitePriveAide },
];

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

interface Props {
  readonly nature: Nature | null;
  readonly onNature: (n: Nature) => void;
  readonly publique?: boolean;
  readonly onPublique?: (v: boolean) => void;
}

export function ChoixDuSon({ nature, onNature, publique, onPublique }: Props) {
  return (
    <>
      <Radios question={t.choisirNature} choix={NATURES} valeur={nature} onChange={onNature} />
      {onPublique && <Radios question={t.quiPeutEcouter} choix={ECOUTES} valeur={publique ?? true} onChange={onPublique} />}
    </>
  );
}
