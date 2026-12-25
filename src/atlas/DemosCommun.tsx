/* CE QUE LE DEPOT, LE SUIVI ET LE RADAR DES DEMOS PARTAGENT. Dans son propre
   fichier pour que DemosPage et RadarLabels ne s'importent pas l'un
   l'autre. */

import { langue, t } from '../langue/langue.ts';
import { ErreurDemos } from '../lib/demos.ts';
import { LABEL_DE_STYLE } from './ChoixStyles.tsx';

export const jourDemo = (iso: string): string =>
  new Intl.DateTimeFormat(langue === 'en' ? 'en-CA' : 'fr-CA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

export const messageErreur = (e: unknown): string => t.demos.erreur[e instanceof ErreurDemos ? e.code : 'erreur'];

export const nomsDeStyles = (ids: readonly string[]): string => ids.map((id) => LABEL_DE_STYLE[id] ?? id).join(', ');

const ouvrirConnexion = (): void => {
  window.dispatchEvent(new Event('sonaa:connexion'));
};

export function DemandeConnexion({ texte }: { texte: string }) {
  return (
    <div className="em-vide">
      <p>{texte}</p>
      <p>
        <button type="button" className="an-envoyer" onClick={ouvrirConnexion}>
          {t.demos.seConnecter}
        </button>
      </p>
    </div>
  );
}
