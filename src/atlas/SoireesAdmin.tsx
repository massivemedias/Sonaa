/* LE PANNEAU DES SOIREES AJOUTEES A LA MAIN, dans l'administration.
 *
 * ═══ POURQUOI UN PANNEAU ET PAS UN BOUTON « SYNCHRONISER » ═══
 *
 * Mika demandait un bouton de synchronisation dans son profil. Il ne peut pas
 * exister sous cette forme : ce qui manque au calendrier vit sur Facebook,
 * dont l'API d'evenements est fermee depuis 2018. Resident Advisor, lui, est
 * deja interroge en direct. Ce panneau est l'endroit ou DEPOSER ce qu'on a
 * lu ailleurs.
 *
 * ═══ LE MEME FORMULAIRE QUE PARTOUT, A COTE DE LA LISTE ═══
 *
 * Mika, le 1er octobre 2026, devant l'ancien formulaire de huit champs bruts
 * colle a gauche : « je ne sais pas ou ajouter la soiree, et en desktop
 * c'est mal foutu, tout est a gauche alors qu'on a la place ». Le panneau
 * prend donc le formulaire commun, qui commence par le lien a coller
 * (FormulaireSoiree.tsx), et l'ecran se partage : ajouter a gauche, la liste
 * a droite, avec une recherche. Sur telephone, l'un sous l'autre.
 *
 * ═══ RESERVE AUX MODERATEURS, ET LA BASE LE SAIT ═══
 *
 * L'affichage ne protege rien : ce sont les politiques RLS qui refusent a qui
 * n'est pas moderateur de retirer la soiree d'un autre. */

import { useCallback, useEffect, useMemo, useState } from "react";
import { FormulaireSoiree } from "./FormulaireSoiree.tsx";
import { AfficheDeSoireeManuelle } from "./AfficheGeneree.tsx";
import { listerMembres } from "../lib/admin.ts";
import { toutesLesVilles } from "../lib/villes.ts";
import type { Ville } from "../lib/ville-active.ts";
import { quandEnLettres } from "../lib/affiche-insta.ts";
import { langue, t } from "../langue/langue.ts";
import {
  supprimerSoiree,
  toutesLesSoireesManuelles,
  type SoireeManuelle,
} from "../lib/soirees-manuelles.ts";
import "./calendrier.css";
import "./formulaire-soiree.css";

//ms comment : Name shown for each source
const NOM_DE_SOURCE: Record<string, string> = {
  facebook: "Facebook",
  eventbrite: "Eventbrite",
  lepointdevente: "Lepointdevente",
  ticketmaster: "Ticketmaster",
  shotgun: "Shotgun",
  "salles-mtl": t.sourceSalle,
  "salles-monde": t.sourceSalle,
  membre: t.sourceMembre,
  main: t.sourceMain,
};

//ms comment : Who added the events: everyone, the members, or us
type Provenance = "toutes" | "membres" | "passes";

//ms comment : Whether an event was added by a member
const estDeMembre = (s: SoireeManuelle): boolean =>
  Boolean(s.ajoutee_par) || s.source === "membre";

//ms comment : Text without accents nor capital letters
const sansAccents = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

//ms comment : The events added by hand, in the admin
export function SoireesAdmin() {
  //ms comment : Cities read from the database
  const [villes, setVilles] = useState<Ville[]>([]);
  /* `null` designe « Toutes les villes », pour voir d'un coup d'oeil ce que
     les membres ont depose hors de Montreal. Par defaut : Montreal. */
  //ms comment : City chosen, null for all
  const [ville, setVille] = useState<Ville | null>(null);
  //ms comment : True to show every city
  const [toutesVilles, setToutesVilles] = useState(false);
  //ms comment : Who added the events shown
  const [provenance, setProvenance] = useState<Provenance>("toutes");
  //ms comment : The events
  const [liste, setListe] = useState<SoireeManuelle[]>([]);
  //ms comment : Names of the members, by identifier
  const [nomsMembres, setNomsMembres] = useState<ReadonlyMap<string, string>>(new Map());
  //ms comment : Text searched
  const [terme, setTerme] = useState("");
  //ms comment : Message shown to the visitor
  const [message, setMessage] = useState<string | null>(null);

  //ms comment : Reads the cities
  useEffect(() => {
    void toutesLesVilles().then((v) => {
      setVilles(v);
      /* Montreal par defaut : c'est la ville de Mika, et celle dont il a
         constate les manques. */
      setVille(v.find((x) => x.slug === "montreal-ca") ?? v[0] ?? null);
    });
    void listerMembres()
      .then((membres) => {
        setNomsMembres(
          new Map(membres.map((m) => [m.user_id, m.artiste_nom ?? m.courriel])),
        );
      })
      .catch(() => undefined);
  }, []);

  //ms comment : Reads the data again
  const recharger = useCallback(() => {
    if (!toutesVilles && !ville) return;
    void toutesLesSoireesManuelles(toutesVilles ? null : ville?.id)
      .then(setListe)
      .catch((e: unknown) =>
        setMessage(e instanceof Error ? e.message : t.lectureImpossible),
      );
  }, [ville, toutesVilles]);

  //ms comment : Loads the data when the page opens
  useEffect(recharger, [recharger]);

  //ms comment : Cities by identifier
  const villesParId = useMemo(
    () => new Map(villes.map((v) => [v.id, v])),
    [villes],
  );

  //ms comment : Events to come that match the search
  const aVenirBrut = useMemo(() => {
    const maintenant = Date.now();
    const cherche = sansAccents(terme.trim());
    return liste
      .filter((s) => new Date(s.debut).getTime() >= maintenant)
      .filter(
        (s) =>
          !cherche ||
          sansAccents(`${s.titre} ${s.lieu ?? ""} ${s.note ?? ""}`).includes(cherche),
      );
  }, [liste, terme]);

  //ms comment : Number of events added by members
  const nMembres = useMemo(
    () => aVenirBrut.filter(estDeMembre).length,
    [aVenirBrut],
  );
  const nPasses = aVenirBrut.length - nMembres;

  //ms comment : Events left after the filter
  const aVenir = useMemo(() => {
    if (provenance === "membres") return aVenirBrut.filter(estDeMembre);
    if (provenance === "passes") return aVenirBrut.filter((s) => !estDeMembre(s));
    return aVenirBrut;
  }, [aVenirBrut, provenance]);

  //ms comment : Says who added an event
  const origineDe = (s: SoireeManuelle): string => {
    if (estDeMembre(s)) {
      const qui = s.ajoutee_par ? (nomsMembres.get(s.ajoutee_par) ?? null) : null;
      return t.ajouteeParMembre(qui);
    }
    const base = t.ajouteeParPasse(NOM_DE_SOURCE[s.source] ?? s.source);
    return s.note ? `${base} (${s.note.replace(/\.$/, "")})` : base;
  };

  //ms comment : Removes an event
  const retirer = (s: SoireeManuelle): void => {
    setMessage(null);
    void supprimerSoiree(s.id)
      .then(recharger)
      .catch((e: unknown) =>
        setMessage(e instanceof Error ? e.message : t.enregistrementImpossible),
      );
  };

  return (
    <div className="ev-colonnes">
      <section className="sets-bloc ev-bloc">
        <h2>{t.ajouterUneSoiree}</h2>
        <p className="ev-intro">{t.soireesAdminIntro}</p>
        <FormulaireSoiree
          villeInitiale={ville}
          onAjoutee={() => {
            setMessage(t.soireeAjoutee);
            recharger();
          }}
        />
        {message && (
          <p className="fs-bilan ev-ajoutee" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="sets-bloc ev-bloc">
        <h2>
          {t.soireesAjouteesMain}
          {aVenir.length > 0 && (
            <span className="ev-compte">{aVenir.length}</span>
          )}
        </h2>
        <div className="ev-filtres">
          <label className="fs-champ">
            <span>{t.villeLibelle}</span>
            <select
              value={toutesVilles ? "toutes" : (ville?.id ?? "")}
              onChange={(e) => {
                if (e.target.value === "toutes") {
                  setToutesVilles(true);
                } else {
                  setToutesVilles(false);
                  setVille(villes.find((v) => v.id === e.target.value) ?? null);
                }
              }}
            >
              <option value="toutes">{t.toutesLesVilles}</option>
              {villes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <label className="fs-champ">
            <span>{t.provenanceLibelle}</span>
            <select
              value={provenance}
              onChange={(e) => {
                const p = e.target.value as Provenance;
                setProvenance(p);
                /* Si on filtre les membres et qu'il n'y en a aucun dans la
                   ville choisie, on elargit a toutes les villes. */
                if (p === "membres" && nMembres === 0 && !toutesVilles) {
                  setToutesVilles(true);
                }
              }}
            >
              <option value="toutes">{t.provenanceToutes(aVenirBrut.length)}</option>
              <option value="membres">{t.provenanceMembres(nMembres)}</option>
              <option value="passes">{t.provenancePasses(nPasses)}</option>
            </select>
          </label>
          <label className="fs-champ">
            <span>{t.chercherUneSoiree}</span>
            <input
              type="search"
              value={terme}
              onChange={(e) => setTerme(e.target.value)}
            />
          </label>
        </div>
        {aVenir.length === 0 ? (
          <p className="ev-vide">{t.aucuneSoireeDansLaVille}</p>
        ) : (
          <ul className="ev-rangees">
            {aVenir.map((s) => {
              const villeSoiree = villesParId.get(s.ville_id);
              return (
                <li key={s.id} className="ev-rangee">
                  {/* L'affiche, ou le jour dessine du calendrier (ADR-125). */}
                  <span className="ev-rangee-affiche">
                    <AfficheDeSoireeManuelle
                      soiree={s}
                      fuseau={villeSoiree?.timezone ?? ville?.timezone ?? "America/Toronto"}
                      variante="ligne"
                    />
                  </span>
                  <div className="ev-texte">
                    <span className="ev-quand">
                      {quandEnLettres(
                        s.debut,
                        villeSoiree?.timezone ?? ville?.timezone ?? "America/Toronto",
                        langue,
                      )}
                    </span>
                    <strong className="ev-titre">{s.titre}</strong>
                    <span className="ev-ou">
                      {[
                        toutesVilles ? villeSoiree?.name : null,
                        s.lieu,
                        origineDe(s),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      {!s.publiee && <> · {t.soireeDepubliee}</>}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="fs-secondaire ev-retirer"
                    onClick={() => retirer(s)}
                  >
                    {t.retirerCourt}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
