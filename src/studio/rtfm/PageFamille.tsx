/* LA PAGE D'UNE FAMILLE D'EFFETS : un manuel complet, sans affiches ni rubans
 * (Mika, 31 decembre 2026). Un effet a l'ecran a la fois, choisi en haut. Ses
 * trois sons gardent la meme place dans la boucle : on compare avec et sans. */

import { useEffect } from "react";
import { langue, t } from "../../langue/langue.ts";
import { EnTeteStudio } from "../BarreStudio.tsx";
import { FilAriane } from "../StudioPagesSeo.tsx";
import { dossierDuGuide } from "./adresses.ts";
import { Signe } from "./Blocs.tsx";
import type { Effet, Famille } from "./familles.ts";
import { MANUELS, type Manuel } from "./manuel.ts";
import { FaceReperee } from "./Reperes.tsx";
import { arreter, basculerTon, useSon } from "./son.ts";
import "./rtfm.css";
import { TUTOS } from "./tutos.ts";

//ms comment : 0 for French, 1 for English
const L = langue === "en" ? 1 : 0;

//ms comment : Words of the manual
const MOTS = {
  debut: ["Pour commencer", "First steps"],
  reglages: ["Tous les réglages", "Every setting"],
  recettes: ["Recettes", "Recipes"],
  tutos: ["Comment faire", "How to"],
  effets: ["Les plugins", "The plugins"],
} as const;
//ms comment : Above this many settings, only the first part starts open
const LONG = 45;

//ms comment : One part of the screen and its settings
function UnGroupe({
  groupe,
  ouvert,
}: {
  readonly groupe: Manuel["groupes"][number];
  readonly ouvert: boolean;
}) {
  return (
    <details className="rtfm-groupe" open={ouvert}>
      <summary>
        <h4>{groupe.titre[L]}</h4>
        <span aria-hidden="true">{groupe.reglages.length}</span>
      </summary>
      <dl>
        {groupe.reglages.map((r) => (
          <div key={r.nom[0]}>
            <dt>{r.nom[L]}</dt>
            <dd>
              {r.quoi[L]}
              {r.usage && <em>{r.usage[L]}</em>}
              {r.choix && (
                <ul>
                  {r.choix.map((c) => (
                    <li key={c.nom}>
                      <b>{L === 1 ? (c.nomEn ?? c.nom) : c.nom}</b> {c.quoi[L]}
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

//ms comment : One effect: its sounds, its face with arrows, then its manual
function UnEffet({
  famille,
  effet,
  montre,
}: {
  readonly famille: string;
  readonly effet: Effet;
  readonly montre: boolean;
}) {
  const s = useSon();
  const dossier = dossierDuGuide(famille);
  const manuel = MANUELS[effet.slug];
  const court =
    (manuel?.groupes.reduce((n, g) => n + g.reglages.length, 0) ?? 0) <= LONG;
  return (
    <section
      id={`rtfm-${effet.slug}`}
      className="rtfm-effet"
      aria-labelledby={`rtfm-t-${effet.slug}`}
      hidden={!montre}
    >
      <div className="rtfm-effet-haut">
        <div>
          <h2 id={`rtfm-t-${effet.slug}`}>
            <img
              src={`${dossier}${effet.slug}.svg`}
              width={30}
              height={30}
              alt=""
            />
            {effet.nom}
          </h2>
          <p className="rtfm-effet-quoi">{effet.quoi[L]}</p>
          {/* A tool that changes no sound has nothing to play */}
          <div
            hidden={effet.sons.length === 0}
            className="rtfm-effet-sons"
            role="group"
            aria-label={effet.boucle[L]}
          >
            <span>{effet.boucle[L]}</span>
            {effet.sons.map((x) => {
              const id = `${effet.slug}-${x.id}`;
              const joue = s.id === id;
              return (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={joue}
                  onClick={() =>
                    basculerTon(id, `${dossier}sons/${id}.mp3`, effet.slug)
                  }
                >
                  <Signe joue={joue} />
                  {x.preset ?? (L ? "Dry" : "Sans")}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          {manuel && (
            <>
              <h3>{MOTS.debut[L]}</h3>
              <ol>
                {manuel.debut.map((d) => (
                  <li key={d[0]}>{d[L]}</li>
                ))}
              </ol>
            </>
          )}
          <p className="rtfm-effet-astuce">{effet.astuce[L]}</p>
        </div>
      </div>
      <FaceReperee
        effet={effet.slug}
        src={`${dossier}images/${effet.slug}-${langue}.webp`}
        largeur={effet.image[0]}
        nom={effet.nom}
      />
      {TUTOS[effet.slug] && (
        <>
          <h3>{MOTS.tutos[L]}</h3>
          {TUTOS[effet.slug]?.map((tuto) => (
            <article
              key={tuto.titre[0]}
              className="rtfm-tuto"
              data-image={tuto.image ? "1" : undefined}
            >
              <div>
                <h4>{tuto.titre[L]}</h4>
                <ol>
                  {tuto.pas.map((p) => (
                    <li key={p[0]}>{p[L]}</li>
                  ))}
                </ol>
              </div>
              {tuto.image && (
                <img
                  src={`${dossier}images/${tuto.image[0]}-${langue}.webp`}
                  width={tuto.image[1]}
                  height={336}
                  loading="lazy"
                  alt={`${effet.nom}, ${tuto.titre[L]}`}
                />
              )}
            </article>
          ))}
        </>
      )}
      {manuel && (
        <>
          <h3>{MOTS.reglages[L]}</h3>
          {manuel.groupes.map((g, i) => (
            <UnGroupe key={g.titre[0]} groupe={g} ouvert={court || i === 0} />
          ))}
          <h3>{MOTS.recettes[L]}</h3>
          <dl className="rtfm-recettes">
            {manuel.recettes.map(([nom, quoi]) => (
              <div key={nom[0]}>
                <dt>{nom[L]}</dt>
                <dd>{quoi[L]}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}

//ms comment : The page of a family of effects
export default function PageFamille({
  famille,
  effet,
}: {
  readonly famille: Famille;
  readonly effet?: string | undefined;
}) {
  //ms comment : Title of the tab
  useEffect(() => {
    document.title = `${famille.titre[L]}, RTFM | Sonaa Studio`;
    return arreter;
  }, [famille]);
  //ms comment : The effect on screen: the one of the address, else the first
  const courant = effet ?? famille.effets[0]?.slug;
  //ms comment : A change of effect stops the sound and starts again from the top
  useEffect(() => {
    arreter();
    window.scrollTo(0, 0);
  }, [courant]);
  return (
    <>
      <EnTeteStudio />
      <main className="stu stu-seo rtfm rtfm-famille">
        <header className="rtfm-famille-tete">
          <FilAriane
            items={[
              { nom: "SONAA", href: L ? "/en/" : "#/" },
              { nom: "Sonaa Studio", href: "#/studio" },
              { nom: "RTFM", href: "#/studio/rtfm" },
              { nom: famille.titre[L] },
            ]}
          />
          <h1>{famille.titre[L]}</h1>
          <p>{famille.phrase[L]}</p>
          <nav aria-label={MOTS.effets[L]}>
            <ul>
              {famille.effets.map((e) => (
                <li key={e.slug}>
                  <a
                    href={`#/studio/rtfm/${e.slug}`}
                    aria-current={e.slug === courant ? "page" : undefined}
                  >
                    <img
                      src={`${dossierDuGuide(famille.slug)}${e.slug}.svg`}
                      width={24}
                      height={24}
                      alt=""
                    />
                    {e.nom}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        {famille.effets.map((e) => (
          <UnEffet
            key={e.slug}
            famille={famille.slug}
            effet={e}
            montre={e.slug === courant}
          />
        ))}
        <p className="rtfm-famille-retour">
          <a className="rtfm-lien" href="#/studio/rtfm">
            {t.rtfm.retour}
          </a>
        </p>
      </main>
    </>
  );
}
