/* Les trois portes d'entrée de la contribution, au bas de la fiche de genre.

   « Donner son avis » n'apparaît que sur les filiations débattues : sur un
   rattachement établi, la question ne se pose pas, et un bouton qui invite à
   contester ce qui fait consensus fabriquerait du doute au lieu d'en
   recueillir.

   RIEN ICI NE CHARGE LE CLIENT SUPABASE. La disponibilité se lit dans
   lib/config.ts, deux variables d'environnement ; la modale et le comptage
   n'arrivent qu'à l'ouverture. Sans cette précaution, les 224 ko du client
   étaient imposés à quiconque ouvrait une fiche pour écouter une track. */

import { lazy, Suspense, useEffect, useState } from 'react';
import { contributionsActives, PROPOSITIONS_OUVERTES } from '../lib/config.ts';
import { compterEnAttenteLeger } from '../lib/compte.ts';
import type { ProposalKind } from '../lib/proposals.ts';
import './contribute.css';
import { t } from '../langue/langue.ts';

//ms comment : The form, loaded only when opened
const ContributeDialog = lazy(() =>
  import('./ContributeDialog.tsx').then((m) => ({ default: m.ContributeDialog }))
);

//ms comment : What this component receives
interface Props {
  //ms comment : Identifier of the style
  readonly genreId: string;
  //ms comment : Name of the style
  readonly genreLabel: string;
  /** Vrai quand la fiche porte le badge « filiation débattue ». */
  //ms comment : True when the origin of the style is debated
  readonly filiationDebattue: boolean;
}

/* LE BROUILLON VENU DE LA RECHERCHE. Quand une recherche ne trouve rien, le
   texte cherché est mis de côté : c'est presque toujours « artiste titre », et
   le retaper serait absurde. On le pose dans le champ artiste, qui est le
   premier, et la personne répartit.

   Il est consommé une seule fois : une proposition suivante ne doit pas
   hériter d'une recherche oubliée. */
//ms comment : Text already typed in the search, given to the form
const brouillonDeLaRecherche = (
  kind: ProposalKind,
  genreId: string
): {
  brouillonInitial: {
    kind: 'track';
    genreId: string;
    artist: string;
    title: string;
    url: string;
    justification: string;
  };
} | null => {
  if (kind !== 'track') return null;
  let texte: string | null = null;
  try {
    texte = sessionStorage.getItem('sonaa-proposition-brouillon');
    if (texte) sessionStorage.removeItem('sonaa-proposition-brouillon');
  } catch {
    /* Navigation privée : le formulaire part vide, ce qui reste mieux que rien. */
  }
  if (!texte) return null;
  return {
    brouillonInitial: { kind: 'track', genreId, artist: texte, title: '', url: '', justification: '' }
  };
};

//ms comment : The buttons to propose something for a style
export function ContributeActions({ genreId, genreLabel, filiationDebattue }: Props) {
  /* Fermees pour l'instant : voir lib/config.ts. Rien n'est rendu, rien n'est
     charge. */
  if (!PROPOSITIONS_OUVERTES) return null;

  //ms comment : Form open
  const [ouverte, setOuverte] = useState<ProposalKind | null>(null);
  //ms comment : Number of proposals waiting
  const [enAttente, setEnAttente] = useState(0);

  /* Le compteur est la seule chose qui touche au réseau avant tout clic.
     Il passe par compterEnAttenteLeger, un fetch sans dépendance : le SDK
     n'arrive qu'avec la modale. Son échec est silencieux, un compteur
     absent ne doit jamais abîmer une fiche de genre. */
  //ms comment : Counts the proposals waiting
  useEffect(() => {
    if (!contributionsActives) return;
    let vivant = true;
    void compterEnAttenteLeger(genreId).then((n) => {
      if (vivant) setEnAttente(n);
    });
    return () => {
      vivant = false;
    };
  }, [genreId, ouverte]);

  if (!contributionsActives) return null;

  return (
    <section className="contrib-actions" aria-label="Contribuer">
      <h4>Contribuer</h4>
      <div className="contrib-actions-liste">
        <button className="contrib-bouton" onClick={() => setOuverte('track')}>
          {t.proposerUneTrack}
        </button>
        <button className="contrib-bouton" onClick={() => setOuverte('genre_edit')}>
          {t.signalerUneCorrection}
        </button>
        {filiationDebattue && (
          <button className="contrib-bouton" onClick={() => setOuverte('filiation')}>
            Donner son avis
          </button>
        )}
      </div>

      {enAttente > 0 && (
        <span className="contrib-compteur">
          {enAttente === 1
            ? '1 proposition en attente sur ce genre, '
            : `${enAttente} propositions en attente sur ce genre, `}
          <a href={`#/propositions?genre=${genreId}`}>{t.aSoutenirOuContester}</a>.
        </span>
      )}

      {ouverte && (
        <Suspense fallback={null}>
          <ContributeDialog
            kind={ouverte}
            genreId={genreId}
            genreLabel={genreLabel}
            /* LE BROUILLON VENU DE LA RECHERCHE. Quand une recherche ne trouve
               rien, le texte cherché est mis de côté : c'est presque toujours
               « artiste titre », et le retaper serait absurde. On le pose dans
               le champ artiste, qui est le premier, et la personne répartit.
               Il est consommé une seule fois : une proposition suivante ne
               doit pas hériter d'une recherche oubliée. */
            {...(brouillonDeLaRecherche(ouverte, genreId) ?? {})}
            onClose={() => setOuverte(null)}
          />
        </Suspense>
      )}
    </section>
  );
}
