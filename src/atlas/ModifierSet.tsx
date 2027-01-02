/* MODIFIER UN SET DEJA DEPOSE.

   CE QUI MANQUAIT. On pouvait publier, depublier et supprimer, mais pas
   corriger. Une faute dans un titre obligeait a tout redeposer, c'est-a-dire
   a renvoyer un gigaoctet pour une lettre.

   LE BOUTON D'ENREGISTREMENT NE S'ALLUME QUE SI QUELQUE CHOSE A CHANGE. Un
   bouton toujours actif ne dit pas s'il reste du travail a valider ; celui-ci
   repond a la question « ai-je oublie d'enregistrer » sans qu'on ait a la
   poser. On compare aux valeurs d'origine, pas a un drapeau leve a la
   premiere frappe : revenir soi-meme au texte de depart eteint le bouton,
   ce qui est la verite.

   LE FICHIER AUDIO NE SE REMPLACE PAS ICI. Changer l'audio changerait la
   duree, la forme d'onde et le compte d'ecoutes : ce n'est plus une
   modification, c'est un autre set. */

import { useState } from 'react';
import {
  GENRES_MAX,
  compresserPochette,
  deposerPochette,
  modifierSet,
  urlPochette,
  type Nature,
  type SetDJ,
} from '../lib/sets.ts';
import { ChoixStyles } from './ChoixStyles.tsx';
import { ChampPochette } from '../pochette/ChampPochette.tsx';
import { ChoixDuSon } from './ChoixDuSon.tsx';
import { t } from '../langue/langue.ts';
import '../design/formulaire-retro.css';

//ms comment : What this component receives
interface Props {
  //ms comment : The mixtape
  readonly set: SetDJ;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Called when it is over
  readonly onFini: () => void;
  //ms comment : Called when the person cancels
  readonly onAnnuler: () => void;
}

//ms comment : Whether two lists are the same
const memesListes = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i]);

//ms comment : The form to change a mix or a track
export function ModifierSet({ set, artiste, onFini, onAnnuler }: Props) {
  //ms comment : Title typed
  const [titre, setTitre] = useState(set.titre);
  //ms comment : Description typed
  const [description, setDescription] = useState(set.description ?? '');
  //ms comment : Track list typed
  const [tracklist, setTracklist] = useState(set.tracklist ?? '');
  //ms comment : Styles chosen
  const [genres, setGenres] = useState<string[]>([...(set.genre_ids ?? [])]);
  //ms comment : A track or a mix
  const [nature, setNature] = useState<Nature>(set.nature ?? 'mixtape');
  //ms comment : New cover, with its preview
  const [pochette, setPochette] = useState<{ fichier: File; apercu: string } | null>(null);
  //ms comment : True when the cover is removed
  const [pochetteRetiree, setPochetteRetiree] = useState(false);
  //ms comment : True while something is running
  const [occupe, setOccupe] = useState(false);
  //ms comment : Message shown to the visitor
  const [message, setMessage] = useState<string | null>(null);

  const change =
    titre.trim() !== set.titre ||
    description.trim() !== (set.description ?? '') ||
    tracklist.trim() !== (set.tracklist ?? '') ||
    !memesListes(genres, set.genre_ids ?? []) ||
    nature !== (set.nature ?? 'mixtape') ||
    pochette !== null ||
    pochetteRetiree;

  const apercuCourant = pochette?.apercu ?? (pochetteRetiree ? null : urlPochette(set.cover_path));

  //ms comment : Takes a new cover
  const prendrePochette = (f: File): void => {
    setPochette((p) => {
      if (p) URL.revokeObjectURL(p.apercu);
      return { fichier: f, apercu: URL.createObjectURL(f) };
    });
    setPochetteRetiree(false);
  };

  //ms comment : Checks the picture and makes it lighter
  const choisirPochette = async (f: File): Promise<void> => {
    setMessage(null);
    if (!f.type.startsWith('image/')) {
      setMessage(t.formatImageRefuse);
      return;
    }
    try {
      const petite = await compresserPochette(f);
      prendrePochette(petite);
    } catch {
      setMessage(t.formatImageRefuse);
    }
  };

  //ms comment : Saves the form
  const enregistrer = async (): Promise<void> => {
    if (!titre.trim()) {
      setMessage(t.titreRequis);
      return;
    }
    setOccupe(true);
    setMessage(null);
    try {
      const cover = pochette
        ? await deposerPochette(pochette.fichier)
        : pochetteRetiree
          ? null
          : set.cover_path;
      await modifierSet(
        set.id,
        {
          titre: titre.trim(),
          nature,
          description: description.trim() || null,
          genre_ids: genres.length > 0 ? genres : null,
          cover_path: cover,
          tracklist: tracklist.trim() || null,
        },
        set.cover_path
      );
      if (pochette) URL.revokeObjectURL(pochette.apercu);
      onFini();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setOccupe(false);
    }
  };

  return (
    <div className="fr-feuille fr-feuille-compacte sp-modif">
      <div className="fr-corps">
        <div className="fr-champs">
          <div className="fr-champ fr-plein">
            <label className="fr-label" htmlFor={`modif-titre-${set.id}`}>
              {t.titreDeLaMixtape}
            </label>
            <input
              id={`modif-titre-${set.id}`}
              className="fr-entree"
              type="text"
              maxLength={120}
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
            />
          </div>

          <div className="fr-plein">
            <ChampPochette
              apercu={apercuCourant}
              titre={titre}
              artiste={artiste}
              occupe={occupe}
              onFichier={(f) => void choisirPochette(f)}
              onDessin={prendrePochette}
              onRetirer={() => {
                if (pochette) URL.revokeObjectURL(pochette.apercu);
                setPochette(null);
                setPochetteRetiree(true);
              }}
            />
          </div>

          <div className="fr-plein">
            <ChoixDuSon nature={nature} onNature={setNature} />
          </div>

          <div className="fr-plein">
            <ChoixStyles choisis={genres} onChange={setGenres} max={GENRES_MAX} />
          </div>

          <div className="fr-champ fr-plein">
            <label className="fr-label" htmlFor={`modif-desc-${set.id}`}>
              {t.descriptionFacultative}
            </label>
            <textarea
              id={`modif-desc-${set.id}`}
              className="fr-entree"
              maxLength={2000}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* LA TRACKLIST, une ligne par morceau ; un temps en tete de ligne
              devient un lien vers cet instant sur la page de la mixtape. */}
          <div className="fr-champ fr-plein">
            <label className="fr-label" htmlFor={`modif-tracks-${set.id}`}>
              {t.tracklistFacultative}
            </label>
            <textarea
              id={`modif-tracks-${set.id}`}
              className="fr-entree"
              maxLength={6000}
              rows={8}
              value={tracklist}
              onChange={(e) => setTracklist(e.target.value)}
              placeholder={t.tracklistExemple}
            />
            <span className="fr-aide">{t.tracklistAide}</span>
          </div>

          <div className="fr-actions">
            <button type="button" className="fr-soumettre" disabled={!change || occupe} onClick={() => void enregistrer()}>
              {occupe ? t.etapeLigne : t.enregistrer}
            </button>
            <button type="button" className="fr-secondaire" onClick={onAnnuler}>
              {t.annuler}
            </button>
            {change && !occupe && <span className="fr-aide">{t.changementsNonEnregistres}</span>}
          </div>

          {message && <p className="fr-erreur fr-plein" role="alert">{message}</p>}
        </div>
      </div>
    </div>
  );
}
