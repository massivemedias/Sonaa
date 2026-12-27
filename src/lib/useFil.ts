/* Le fil des propositions : chargement, votes, identité de l'appelant.

   Partagé par #/propositions et #/moderation, qui affichent le même fil
   filtré différemment. Le vote optimiste vit ici, pas dans les pages : c'est
   la partie délicate, et elle ne doit exister qu'une fois. */

import { useCallback, useEffect, useState } from 'react';
import { contributionsActives } from './supabase.ts';
import {
  listerPropositions,
  mesVotes,
  monPseudonyme,
  retirerVote,
  suisJeModerateur,
  voter,
  type Proposition,
  type ProposalStatus,
} from './proposals.ts';
import { monArtiste } from './sets.ts';
import { useSession } from './useSession.ts';

//ms comment : What the list of suggestions gives
export interface Fil {
  //ms comment : Proposals of the visitors
  readonly propositions: Proposition[];
  //ms comment : Votes of the person signed in
  readonly votes: Map<string, number>;
  //ms comment : Name shown for that person
  readonly pseudonyme: string | null;
  /* Le nom d'artiste, quand la personne s'en est donne un dans son profil.
     Le pseudonyme reste ce que le public voit sur chaque proposition ; ce
     nom-ci ne sert qu'a se reconnaitre soi-meme, et il n'est jamais envoye
     avec une proposition. */
  //ms comment : Name
  readonly nom: string | null;
  //ms comment : True for a moderator
  readonly moderateur: boolean;
  //ms comment : True when the visitor is logged in
  readonly connecte: boolean;
  //ms comment : True while loading
  readonly chargement: boolean;
  //ms comment : Error message, if any
  readonly erreur: string | null;
  //ms comment : Changes the error shown
  readonly setErreur: (m: string | null) => void;
  //ms comment : Reads the list again
  readonly recharger: () => void;
  //ms comment : Votes for or against
  readonly cliquerVote: (p: Proposition, valeur: 1 | -1) => void;
}

//ms comment : Reads and follows the suggestions
export function useFil(options: {
  statut: ProposalStatus | 'toutes';
  genreId?: string | null;
}): Fil {
  const { statut, genreId } = options;
  const { session } = useSession();
  //ms comment : The suggestions
  const [propositions, setPropositions] = useState<Proposition[]>([]);
  //ms comment : Votes of the person signed in
  const [votes, setVotes] = useState<Map<string, number>>(new Map());
  //ms comment : Name shown for that person
  const [pseudonyme, setPseudonyme] = useState<string | null>(null);
  //ms comment : Real name of that person
  const [nom, setNom] = useState<string | null>(null);
  //ms comment : Whether the visitor is a moderator
  const [moderateur, setModerateur] = useState(false);
  //ms comment : True while the list loads
  const [chargement, setChargement] = useState(true);
  //ms comment : Error shown to the visitor, if any
  const [erreur, setErreur] = useState<string | null>(null);

  //ms comment : Reads the data again
  const recharger = useCallback(() => {
    if (!contributionsActives) {
      setChargement(false);
      return;
    }
    setChargement(true);
    void (async () => {
      try {
        const liste = await listerPropositions({
          statut,
          ...(genreId ? { genreId } : {}),
        });
        setPropositions(liste);
        setVotes(await mesVotes(liste.map((p) => p.id)));
        setErreur(null);
      } catch (e) {
        setErreur(e instanceof Error ? e.message : 'Lecture impossible.');
      } finally {
        setChargement(false);
      }
    })();
  }, [statut, genreId]);

  //ms comment : Loads the data when the page opens
  useEffect(recharger, [recharger]);

  //ms comment : Reads the names of the person signed in
  useEffect(() => {
    if (!session) {
      setPseudonyme(null);
      setNom(null);
      setModerateur(false);
      return;
    }
    void monPseudonyme().then(setPseudonyme);
    void suisJeModerateur().then(setModerateur);
    /* Le profil peut ne pas exister : personne n'est oblige de se donner un
       nom pour proposer une track. On retombe alors sur le pseudonyme. */
    void monArtiste().then((a) => setNom(a?.nom ?? null));
  }, [session]);

  /* Vote optimiste : l'écran bouge au clic, l'écriture suit, et l'état
     revient exactement en arrière si elle échoue. Attendre la réponse du
     serveur donne l'impression que le clic n'a pas pris, et se fait cliquer
     deux fois, ce qui produit ensuite un vote qu'on n'a pas voulu. */
  //ms comment : Shows the vote at once, then saves it
  const cliquerVote = useCallback(
    (p: Proposition, valeur: 1 | -1) => {
      if (!session) {
        setErreur(
          'Il faut être connecté pour voter. Déposez une proposition depuis la fiche d’un genre pour recevoir un lien de connexion.'
        );
        return;
      }
      const ancien = votes.get(p.id) ?? 0;
      /* Recliquer le même sens retire le vote : c'est le geste attendu, et
         il évite d'avoir à chercher un bouton « annuler ». */
      const nouveau = ancien === valeur ? 0 : valeur;
      const delta = nouveau - ancien;
      if (delta === 0) return;

      //ms comment : Changes the vote on the screen
      const appliquer = (v: number, d: number) => {
        setVotes((carte) => {
          const copie = new Map(carte);
          if (v === 0) copie.delete(p.id);
          else copie.set(p.id, v);
          return copie;
        });
        setPropositions((liste) =>
          liste.map((x) => (x.id === p.id ? { ...x, score: x.score + d } : x))
        );
      };

      appliquer(nouveau, delta);

      void (async () => {
        try {
          if (nouveau === 0) await retirerVote(p.id);
          else await voter(p.id, nouveau);
          setErreur(null);
        } catch (e) {
          appliquer(ancien, -delta);
          setErreur(e instanceof Error ? e.message : 'Vote impossible.');
        }
      })();
    },
    [session, votes]
  );

  return {
    propositions,
    votes,
    pseudonyme,
    nom,
    moderateur,
    connecte: session !== null,
    chargement,
    erreur,
    setErreur,
    recharger,
    cliquerVote,
  };
}
