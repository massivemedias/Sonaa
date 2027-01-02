/* AJOUTER UNE SOIREE : LE LIEN D'ABORD, LA FICHE ENSUITE.
 *
 * Mika, le 1er octobre 2026 : « que ce soit simple et clair pour les gens
 * de rajouter quelque chose. Si quelqu'un passe un lien Facebook, ca va
 * chercher toutes les infos et complete par defaut, et l'utilisateur peut
 * modifier bien sur. »
 *
 * Le formulaire commence donc par UNE case : le lien. « Remplir » le fait
 * lire par la passerelle (voir src/lib/lire-soiree.ts), et la fiche s'ouvre
 * deja remplie, affiche comprise. Ce que la page n'a pas donne reste vide et
 * le dit (« a completer ») : Facebook, par exemple, ne donne jamais l'heure.
 * Sans lien, « Remplir a la main » ouvre la meme fiche, vide.
 *
 * LE MEME FORMULAIRE VIT A DEUX ENDROITS : dans le profil, a plat, et dans
 * la feuille « Ajouter » du calendrier (AjouterSoiree.tsx). Une seule
 * ecriture, pour que les deux ne divergent pas.
 *
 * Ce qui est verrouille l'est par la base, pas par l'ecran : un membre ne
 * peut deposer qu'une soiree « membre » a son nom, vingt par jour au plus.
 * Voir la migration soirees_des_membres.
 *
 * L'HEURE EST CELLE DE LA SALLE : la date est construite dans le fuseau de
 * la ville choisie (instantLocal), jamais par `new Date('...T22:00')`. */

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { toutesLesVilles } from '../lib/villes.ts';
import type { Ville } from '../lib/ville-active.ts';
import { ajouterSoiree, lireSoireeDuLien, type SoireeLueReponse, type SoireeManuelle } from '../lib/soirees-manuelles.ts';
import { compresserPochette, deposerPochette, urlPochette } from '../lib/sets.ts';
import { instantLocal } from '../lib/heure-locale.ts';
import { t } from '../langue/langue.ts';
import '../design/formulaire-retro.css';
import './formulaire-soiree.css';

//ms comment : What this component receives
interface Props {
  /** La ville proposee d'office ; celle de la page, ou Montreal. */
  //ms comment : City chosen at the start
  readonly villeInitiale: Ville | null;
  //ms comment : Called when a party has been added
  readonly onAjoutee: (s: SoireeManuelle) => void;
  /** Present dans la feuille du calendrier, qui se ferme. */
  //ms comment : Called when the person cancels
  readonly onAnnuler?: () => void;
}

//ms comment : An empty form
const VIDE = {
  titre: '',
  jour: '',
  heure: '',
  lieu: '',
  adresse: '',
  artistes: '',
  genres: '',
  lien: '',
  description: '',
  prix: '',
  organisateur: '',
};
//ms comment : The fields of the form
type Champs = typeof VIDE;

//ms comment : Name shown for each source
const NOM_DE_SOURCE: Record<string, string> = {
  facebook: 'Facebook',
  ra: 'Resident Advisor',
  eventbrite: 'Eventbrite',
  lepointdevente: 'Lepointdevente',
  ticketmaster: 'Ticketmaster',
  shotgun: 'Shotgun',
};

/** « Montreal, QC », « Montréal » et « montreal » designent la meme ville. */
//ms comment : City name reduced to compare
const cleDeVille = (s: string): string =>
  s
    .split(',')[0]!
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

//ms comment : Turns a picture received as text into a file
function fichierDeBase64(d: { type: string; base64: string }): File {
  const binaire = atob(d.base64);
  const octets = new Uint8Array(binaire.length);
  for (let i = 0; i < binaire.length; i += 1) octets[i] = binaire.charCodeAt(i);
  const ext = d.type === 'image/png' ? 'png' : d.type === 'image/webp' ? 'webp' : 'jpg';
  return new File([octets], `affiche.${ext}`, { type: d.type });
}

//ms comment : Where the reading of the link is
type Lecture =
  | { readonly k: 'repos' }
  | { readonly k: 'lecture' }
  | { readonly k: 'lue'; readonly r: SoireeLueReponse }
  | { readonly k: 'echec' };

//ms comment : The form to add an event
export function FormulaireSoiree({ villeInitiale, onAjoutee, onAnnuler }: Props) {
  //ms comment : Cities read from the database
  const [villes, setVilles] = useState<Ville[]>([]);
  //ms comment : City chosen
  const [ville, setVille] = useState<Ville | null>(villeInitiale);
  //ms comment : Link pasted
  const [lienColle, setLienColle] = useState('');
  //ms comment : State of the reading of the link
  const [lecture, setLecture] = useState<Lecture>({ k: 'repos' });
  //ms comment : True when the fields are shown
  const [ficheOuverte, setFicheOuverte] = useState(false);
  //ms comment : What the fields hold
  const [form, setForm] = useState<Champs>({ ...VIDE });
  //ms comment : True when the extra fields are shown
  const [details, setDetails] = useState(false);
  //ms comment : Poster chosen, with its preview
  const [affiche, setAffiche] = useState<{ fichier: File; apercu: string } | null>(null);
  //ms comment : Message shown to the visitor
  const [message, setMessage] = useState<string | null>(null);
  //ms comment : True while something is running
  const [occupe, setOccupe] = useState(false);
  const idLien = useId();
  //ms comment : The form of the link
  const formLien = useRef<HTMLFormElement>(null);

  //ms comment : Reads the cities
  useEffect(() => {
    void toutesLesVilles().then((v) => {
      setVilles(v);
      setVille((avant) => avant ?? v.find((x) => x.slug === 'montreal-ca') ?? v[0] ?? null);
    });
  }, []);

  //ms comment : Frees the preview when the poster changes
  useEffect(
    () => () => {
      if (affiche) URL.revokeObjectURL(affiche.apercu);
    },
    [affiche]
  );

  //ms comment : Writes a field
  const champ = (k: keyof Champs) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  //ms comment : Takes a poster
  const choisirAffiche = (f: File | null): void => {
    if (!f) return;
    setAffiche({ fichier: f, apercu: URL.createObjectURL(f) });
  };

  //ms comment : Reads the event behind the link
  const lire = async (): Promise<void> => {
    const lien = lienColle.trim();
    if (!lien) return;
    setLecture({ k: 'lecture' });
    setMessage(null);
    try {
      const r = await lireSoireeDuLien(lien);
      setForm({
        titre: r.titre ?? '',
        jour: r.jour ?? '',
        heure: r.heure ?? '',
        lieu: r.lieu ?? '',
        adresse: r.adresse ?? '',
        artistes: r.artistes.join(', '),
        genres: r.genres.join(', '),
        lien,
        description: r.description ?? '',
        prix: r.prix ?? '',
        organisateur: r.organisateur ?? '',
      });
      setDetails(Boolean(r.prix || r.organisateur));
      if (r.ville) {
        const trouvee = villes.find((v) => cleDeVille(v.name) === cleDeVille(r.ville ?? '') || cleDeVille(v.name_ascii) === cleDeVille(r.ville ?? ''));
        if (trouvee) setVille(trouvee);
      }
      if (r.afficheDonnees) choisirAffiche(fichierDeBase64(r.afficheDonnees));
      setLecture({ k: 'lue', r });
      setFicheOuverte(true);
    } catch {
      setLecture({ k: 'echec' });
      setForm((f) => ({ ...f, lien }));
      setFicheOuverte(true);
    }
  };

  //ms comment : Cuts a list written with commas
  const decouper = (x: string): string[] =>
    x
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  //ms comment : Saves the form
  const enregistrer = async (): Promise<void> => {
    if (!ville) return;
    if (!form.titre.trim() || !form.jour || !form.heure) {
      setMessage(t.ilFautTitreEtDate);
      return;
    }
    setOccupe(true);
    setMessage(null);
    try {
      let chemin: string | null = null;
      if (affiche) chemin = await deposerPochette(await compresserPochette(affiche.fichier));
      const debut = instantLocal(form.jour, form.heure, ville.timezone ?? 'America/Toronto');
      const s = await ajouterSoiree({
        ville_id: ville.id,
        titre: form.titre.trim(),
        debut: debut.toISOString(),
        lieu: form.lieu.trim() || null,
        adresse: form.adresse.trim() || null,
        artistes: decouper(form.artistes),
        genres: decouper(form.genres),
        lien: form.lien.trim() || null,
        affiche: urlPochette(chemin),
        description: form.description.trim() || null,
        prix: form.prix.trim() || null,
        organisateur: form.organisateur.trim() || null,
        source: 'membre',
      });
      setForm({ ...VIDE });
      setAffiche(null);
      setLienColle('');
      setLecture({ k: 'repos' });
      setFicheOuverte(false);
      setOccupe(false);
      onAjoutee(s);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : t.enregistrementImpossible);
      setOccupe(false);
    }
  };

  /* CE QUE LA LECTURE A DIT, en une ligne au-dessus de la fiche. */
  //ms comment : What the reading found, in one line
  const bilan = useMemo((): { texte: string; ton: 'ok' | 'attention' } | null => {
    if (lecture.k === 'echec') return { texte: t.lectureImpossibleLien, ton: 'attention' };
    if (lecture.k !== 'lue') return null;
    const r = lecture.r;
    if (r.deja) return { texte: t.dejaAuCalendrier, ton: 'attention' };
    if (r.lisible === false || !r.titre) return { texte: t.pageIllisible, ton: 'attention' };
    return { texte: t.ficheRemplie(NOM_DE_SOURCE[r.source] ?? t.laPage), ton: 'ok' };
  }, [lecture]);

  const lue = lecture.k === 'lue';
  //ms comment : Whether a field is still empty after the reading
  const manque = (v: string): boolean => lue && !v.trim();

  return (
    <div className="fr-feuille fr-feuille-compacte">
      <div className="fr-corps">
        <div className="fs">
          <form
            ref={formLien}
            className="fs-lien"
            onSubmit={(e) => {
              e.preventDefault();
              void lire();
            }}
          >
            <label className="fr-label" htmlFor={idLien}>
              {t.collerLeLien}
            </label>
            <div className="fs-lien-rangee">
              <input
                id={idLien}
                className="fr-entree"
                type="url"
                inputMode="url"
                value={lienColle}
                placeholder="https://www.facebook.com/events/…"
                onChange={(e) => setLienColle(e.target.value)}
                onPaste={(e) => {
                  /* COLLER SUFFIT : la lecture part toute seule, on ne demande
                     pas un second geste a qui vient de dire ce qu'il voulait. */
                  const colle = e.clipboardData.getData('text').trim();
                  if (/^https?:\/\//.test(colle)) {
                    e.preventDefault();
                    setLienColle(colle);
                    window.setTimeout(() => formLien.current?.requestSubmit(), 0);
                  }
                }}
              />
              <button type="submit" className="fr-soumettre" disabled={!lienColle.trim() || lecture.k === 'lecture'}>
                {lecture.k === 'lecture' ? t.lectureDeLaPage : t.remplir}
              </button>
            </div>
            <p className="fr-aide">{t.lienAide}</p>
            {!ficheOuverte && (
              <button type="button" className="fr-lien-texte fs-lien-main" onClick={() => setFicheOuverte(true)}>
                {t.remplirALaMain}
              </button>
            )}
          </form>

          {ficheOuverte && (
            <form
              className="fs-fiche"
              onSubmit={(e) => {
                e.preventDefault();
                void enregistrer();
              }}
            >
              {bilan && (
                <p className="fs-bilan" data-ton={bilan.ton} role="status">
                  {bilan.texte}
                </p>
              )}

              <div className="fs-grille">
                {/* L'AFFICHE A GAUCHE, EN GRAND : c'est ce qui dit le plus vite si
                    la lecture a pris la bonne soiree. */}
                <div className="fs-affiche">
                  {affiche ? (
                    <img className="fs-affiche-image" src={affiche.apercu} alt="" />
                  ) : (
                    <span className="fs-affiche-vide" aria-hidden="true" />
                  )}
                  <div className="fs-affiche-actions">
                    <label className="fr-secondaire">
                      {affiche ? t.changerLAffiche : t.choisirUneAffiche}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        onChange={(e) => choisirAffiche(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    {affiche && (
                      <button type="button" className="fr-lien-texte" onClick={() => setAffiche(null)}>
                        {t.retirerLAffiche}
                      </button>
                    )}
                  </div>
                </div>

                <div className="fs-champs">
                  <label className="fr-champ">
                    <span className="fr-label">{t.titreLibelle}</span>
                    <input className="fr-entree" type="text" value={form.titre} maxLength={200} required onChange={champ('titre')} />
                  </label>

                  <div className="fs-deux">
                    <label className="fr-champ">
                      <span className="fr-label">{t.dateLibelle}</span>
                      <input className="fr-entree" type="date" value={form.jour} required onChange={champ('jour')} />
                    </label>
                    <label className="fr-champ" data-manque={manque(form.heure)}>
                      <span className="fr-label">
                        {t.heureLibelle}
                        {manque(form.heure) && <em className="fs-manque">{t.aCompleter}</em>}
                      </span>
                      <input className="fr-entree" type="time" value={form.heure} required onChange={champ('heure')} />
                    </label>
                  </div>
                  {manque(form.heure) && <p className="fs-note">{t.heureAVerifier}</p>}

                  <div className="fs-deux">
                    <label className="fr-champ">
                      <span className="fr-label">{t.villeLibelle}</span>
                      <select
                        className="fr-entree"
                        value={ville?.id ?? ''}
                        onChange={(e) => setVille(villes.find((v) => v.id === e.target.value) ?? null)}
                      >
                        {villes.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="fr-champ" data-manque={manque(form.lieu)}>
                      <span className="fr-label">
                        {t.salleLibelle}
                        {manque(form.lieu) && <em className="fs-manque">{t.aCompleter}</em>}
                      </span>
                      <input className="fr-entree" type="text" value={form.lieu} maxLength={120} onChange={champ('lieu')} />
                    </label>
                  </div>

                  <label className="fr-champ">
                    <span className="fr-label">{t.adresseLibelle}</span>
                    <input className="fr-entree" type="text" value={form.adresse} maxLength={200} onChange={champ('adresse')} />
                  </label>

                  <label className="fr-champ">
                    <span className="fr-label">{t.artistesSepares}</span>
                    <input className="fr-entree" type="text" value={form.artistes} onChange={champ('artistes')} />
                  </label>

                  <label className="fr-champ">
                    <span className="fr-label">{t.stylesSepares}</span>
                    <input className="fr-entree" type="text" value={form.genres} onChange={champ('genres')} />
                  </label>

                  <label className="fr-champ">
                    <span className="fr-label">{t.lienBillets}</span>
                    <input className="fr-entree" type="url" inputMode="url" value={form.lien} onChange={champ('lien')} />
                  </label>

                  <label className="fr-champ">
                    <span className="fr-label">{t.annonceLibelle}</span>
                    <textarea className="fr-entree" value={form.description} rows={4} maxLength={2000} onChange={champ('description')} />
                  </label>

                  <details className="fs-details" open={details} onToggle={(e) => setDetails((e.target as HTMLDetailsElement).open)}>
                    <summary>{t.prixEtOrganisateur}</summary>
                    <div className="fs-deux">
                      <label className="fr-champ">
                        <span className="fr-label">{t.prixLibelle}</span>
                        <input className="fr-entree" type="text" value={form.prix} maxLength={80} onChange={champ('prix')} />
                      </label>
                      <label className="fr-champ">
                        <span className="fr-label">{t.organisateurLibelle}</span>
                        <input className="fr-entree" type="text" value={form.organisateur} maxLength={160} onChange={champ('organisateur')} />
                      </label>
                    </div>
                  </details>
                </div>
              </div>

              <div className="fr-actions">
                <button type="submit" className="fr-soumettre" disabled={occupe}>
                  {occupe ? t.enregistrementEnCours : t.ajouterLaSoiree}
                </button>
                <button
                  type="button"
                  className="fr-secondaire"
                  onClick={() => {
                    setFicheOuverte(false);
                    setForm({ ...VIDE });
                    setAffiche(null);
                    setLecture({ k: 'repos' });
                    onAnnuler?.();
                  }}
                >
                  {t.annuler}
                </button>
              </div>
              {message && (
                <p className="fr-erreur" role="status">
                  {message}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
