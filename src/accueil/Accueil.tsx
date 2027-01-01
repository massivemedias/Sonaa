/* L'ACCUEIL : UNE PORTE, ET TOUTES LES PIECES EN DESSOUS.
 *
 * Mika, le 8 octobre 2026 : « le site a besoin d'amour, c'est pas agreable.
 * Il faut une page d'accueil, et au scroll on voit toutes les pages, et quand
 * on clique tout a une page dediee. Il faut un effet wow quand on arrive ».
 *
 * La racine ouvrait le calendrier depuis le 7 septembre 2026. Le calendrier
 * garde son adresse (#/calendrier) et sa place en tete du menu ; la racine
 * devient une page qui montre, de haut en bas, un extrait vivant de chaque
 * section, chacun avec sa porte vers la page entiere :
 *
 *   le ruban, dont les sept bandes sont les sept portes du site (l'ouverture),
 *   Sonaa Studio en entier (AnnonceStudio.tsx) : le nom dans l'ouverture, puis
 *   ses ecrans, ses plugins et sa fiche. Mika, le 26 decembre 2026 : « je veux
 *   que tu mettes en premiere page et premier lien toutes les infos de Sonaa
 *   Studio » (ADR-139),
 *   les prochaines soirees de la ville,
 *   les styles : les 219 noms qui defilent, puis les familles en pochettes,
 *   les dernieres sorties des labels,
 *   les news,
 *   les mixtapes.
 *
 * RIEN N'EST INVENTE POUR FAIRE JOLI : chaque bloc lit les memes donnees que
 * la page qu'il annonce, et un bloc qui n'a rien a montrer ne s'affiche pas. */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { Apparition } from '../design/mouvement.tsx';
import RESUME_STYLES from '../data/resume-styles.json';
import { cheminDansLangue, slug } from '../lib/chemins.ts';
import { poserTitrePage } from '../lib/seo-tete.ts';
import { langue, t } from '../langue/langue.ts';
import { ImageDeSoiree } from '../atlas/AfficheGeneree.tsx';
import { dateCourte, heureInsecable, quandEnLettres } from '../lib/date-soiree.ts';
import { heureLocale } from '../lib/villes.ts';
import { ancreDuSet, setsPublics, urlPochette, type SetDJ } from '../lib/sets.ts';
import { SOURCES } from '../data/news-sources.ts';
import A_LA_UNE from '../data/sorties-a-la-une.json';
import { AnnonceStudio } from './AnnonceStudio.tsx';
import { DefileDesStyles } from './DefileDesStyles.tsx';
import { GesteStudio } from '../studio/GesteStudio.tsx';
import { NomStudio } from '../studio/NomStudio.tsx';
import { Decompte } from '../studio/Decompte.tsx';
import { TitreStudio } from '../studio/TitreStudio.tsx';
import { pochetteDeLaFamille } from './pochettes.ts';
import { useSoireesAVenir } from './soirees-a-venir.ts';
import '../atlas/calendrier.css';
import './accueil.css';
import { Encart } from '../atlas/Encart.tsx';


//ms comment : Way of writing dates and numbers
const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';
//ms comment : Writes a number in the language of the page
const NOMBRE = new Intl.NumberFormat(LOCALE);

//ms comment : The latest release of a label, for the front page
interface SortieUne {
  //ms comment : Title
  readonly titre: string;
  //ms comment : Artist name
  readonly artiste: string;
  //ms comment : Year
  readonly annee: number | null;
  //ms comment : Picture
  readonly image: string | null;
  //ms comment : Web address
  readonly url: string;
  //ms comment : Name shown
  readonly label: string;
  //ms comment : Short name used in the web address
  readonly slug: string;
}

//ms comment : One article of the news
interface ArticleNews {
  //ms comment : Where this comes from
  readonly source: string;
  //ms comment : Title
  readonly titre: string;
  //ms comment : Web link
  readonly lien: string;
  //ms comment : Date
  readonly date: string | null;
  //ms comment : Picture
  readonly image: string | null;
}

/** Une section de l'accueil : un numero, un titre, une phrase, une porte. */
//ms comment : One part of the home page: a title, a sentence and a link
function Section({
  id,
  titre,
  sous,
  lien,
  libelle,
  children,
}: {
  readonly id: string;
  readonly titre: string;
  readonly sous: string;
  readonly lien: string;
  readonly libelle: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="ac-section" id={id} aria-labelledby={`${id}-titre`}>
      <Apparition className="ac-section-tete">
        <div className="ac-section-mots">
          <h2 className="ac-section-titre" id={`${id}-titre`}>
            {titre}
          </h2>
          <p className="ac-section-sous">{sous}</p>
        </div>
        <a className="ac-porte" href={lien}>
          {libelle}
          <span aria-hidden="true"> →</span>
        </a>
      </Apparition>
      {children}
    </section>
  );
}

//ms comment : The home page
export function Accueil() {
  //ms comment : Sets the title of the tab
  useEffect(() => {
    poserTitrePage(`SONAA · ${t.accueilOnglet}`);
  }, []);

  const { ville, soirees, nVilles, sansVille } = useSoireesAVenir(10);
  //ms comment : Articles shown
  const [news, setNews] = useState<readonly ArticleNews[]>([]);
  //ms comment : Mixes shown
  const [mixtapes, setMixtapes] = useState<readonly SetDJ[]>([]);

  //ms comment : Reads the news and the mixes
  useEffect(() => {
    let vivant = true;
    void fetch(`${import.meta.env.BASE_URL}news.json`)
      .then((r) => (r.ok ? r.json() : { articles: [] }))
      .then((d: { articles?: ArticleNews[] }) => vivant && setNews((d.articles ?? []).slice(0, 5)))
      .catch(() => undefined);
    void setsPublics()
      .then((s) => vivant && setMixtapes(s.slice(0, 4)))
      .catch(() => undefined);
    return () => {
      vivant = false;
    };
  }, []);

  //ms comment : Number of styles
  const nStyles = useMemo(() => RESUME_STYLES.familles.reduce((n, f) => n + f.count, 0), []);
  /* Le nombre de labels vient du petit fichier de l'accueil, pas de
     l'index entier, qui pese 370 Ko. */
  const nLabels = (A_LA_UNE as { labels: number }).labels;
  const sorties = (A_LA_UNE as { sorties: readonly SortieUne[] }).sorties;
  const fuseau = ville?.timezone ?? 'America/Toronto';

  return (
    <>
      <EnTeteSite />
      <main className="ac">
        {/* ═══ L'OUVERTURE ═══ Sonaa Studio, en premiere page depuis le
            26 decembre 2026 (ADR-139). */}
        <section className="ac-hero" aria-labelledby="ac-titre">
          <div className="ac-hero-texte">
            <div className="stu-tete">
              <TitreStudio niveau={1} id="ac-titre" />
              <div className="stu-mots">
                <p className="stu-phrase">{t.studioPage.phrase}</p>
                <Decompte />
                {/* TOUT LE RESTE EST SUR SA PAGE (Mika, le 26 decembre 2026). */}
                <div className="stu-gestes">
                  <GesteStudio />
                  <a className="stu-savoir" href="#/studio">
                    {t.studioSavoir}
                  </a>
                </div>
              </div>
            </div>
            {/* ═══ LES SEPT PORTES ═══ Tout le menu, dans l'ordre de la barre du
                haut, depuis le 14 novembre 2026, Sonaa Studio en tete. Mika : « il n'y a pas tout le
                menu directement en entrant, il le faut » : News et l'atlas
                manquaient. Mika, le 10 octobre 2026 : « axe le site
                comme une plateforme d'atterrissage pour la musique
                electronique : les styles, les labels, les mix haute qualite,
                Track ID, le calendrier ». Chaque porte dit ce qu'il y a
                derriere, en chiffres quand il y en a. Depuis le 28 octobre 2026, de
                simples liens separes d'un filet, sans icone ni carte de verre :
                la grille de cinq cartes a icone etait la signature d'un gabarit
                (ADR-112). */}
            <ul className="ac-portes">
              {[
                { href: '#/studio', nom: <NomStudio />, detail: t.studioPorte },
                { href: '#/calendrier', nom: t.leCalendrier, detail: ville ? t.accueilCeSoirA(ville.name) : t.accueilPorteVilles(nVilles) },
                { href: '#/news', nom: t.accueilPorteNewsNom, detail: t.accueilPorteNews },
                { href: '#/parcourir', nom: t.lesStyles, detail: t.accueilPorteStyles(nStyles) },
                { href: '#/labels', nom: t.navLabels, detail: t.accueilPorteLabels(NOMBRE.format(nLabels)) },
                { href: '#/clubs', nom: t.accueilPorteAtlasNom, detail: t.accueilPorteAtlas(nVilles) },
                { href: '#/tracks', nom: t.lesTracks, detail: t.accueilPorteMixtapes },
              ].map((p, i) => (
                <li key={p.href} style={{ ['--rang' as string]: i }}>
                  <a className="ac-porte-lien" href={p.href}>
                    <span className="ac-porte-nom">{p.nom}</span>
                    <span className="ac-porte-detail">{p.detail}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <AnnonceStudio />

        {/* ═══ LES SOIREES ═══ Chaque affiche glisse dans son cadre pendant
            que la carte traverse l'ecran (voir accueil.css). */}
        <Section
          id="ac-soirees"
          titre={t.accueilSoireesTitre}
          sous={ville ? t.accueilSoireesSous(ville.name) : t.accueilSoireesSansVille}
          lien="#/calendrier"
          libelle={t.accueilToutLeCalendrier}
        >
          {soirees && soirees.length > 0 ? (
            <ul className="ac-rangee ac-soirees">
              {soirees.map((s, i) => (
                <Apparition as="li" i={i} key={s.id} className="ac-soiree">
                  <a href="#/calendrier">
                    <span className="ac-cadre">
                      <ImageDeSoiree soiree={s} fuseau={fuseau} variante="carte" className="ac-soiree-affiche" />
                    </span>
                    {/* LE JOUR ET L'HEURE, EN DEUX, depuis le 15 novembre 2026.
                        Mika : « difficile a lire, la date et l'heure ». Une seule
                        ligne en capitales espacees se coupait en « 16 » et
                        « H 30 ». Le jour court en petit, l'heure en grand et
                        insecable ; la phrase entiere reste pour les lecteurs
                        d'ecran. */}
                    {(() => {
                      const h = s.debut ? heureLocale(s.debut, fuseau) : null;
                      return (
                        <span className="ac-soiree-quand" aria-label={quandEnLettres(s, h, fuseau, LOCALE, false)}>
                          <span className="ac-soiree-jour" aria-hidden="true">{dateCourte(s.debut ?? s.date, fuseau, LOCALE)}</span>
                          {h && <span className="ac-soiree-heure" aria-hidden="true">{heureInsecable(h)}</span>}
                        </span>
                      );
                    })()}
                    <span className="ac-soiree-titre">{s.titre}</span>
                    {s.lieu && <span className="ac-soiree-lieu">{s.lieu}</span>}
                  </a>
                </Apparition>
              ))}
            </ul>
          ) : sansVille || (soirees && soirees.length === 0) ? (
            <p className="ac-vide">
              <a className="ac-geste" href="#/calendrier">
                {t.heroChoisirVille}
              </a>
            </p>
          ) : (
            <ul className="ac-rangee ac-soirees" aria-hidden="true">
              {Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="ac-soiree ac-fantome" />
              ))}
            </ul>
          )}
        </Section>

        <Encart emplacement="accueil" className="ac-encart" />

        {/* ═══ LES STYLES ═══ Les 219 noms qui defilent (voir
            DefileDesStyles.tsx), puis les quatorze familles, chacune sur la
            pochette de son genre majeur. */}
        <Section
          id="ac-styles"
          titre={t.accueilStylesTitre(nStyles, RESUME_STYLES.familles.length)}
          sous={t.accueilStylesSous}
          lien="#/parcourir"
          libelle={t.accueilOuvrirAtlas}
        >
          <DefileDesStyles />
          <ul className="ac-familles">
            {RESUME_STYLES.familles.map((f, i) => {
              const pochette = pochetteDeLaFamille(i);
              return (
                <Apparition as="li" i={i} key={f.id}>
                  <a href={cheminDansLangue(`/styles/${slug(f.label)}/`, langue)} className="ac-famille" style={{ ['--teinte' as string]: f.hue }}>
                    {pochette && <img className="ac-famille-image" src={pochette} alt="" loading="lazy" decoding="async" />}
                    <span className="ac-famille-nom">{f.label}</span>
                    <span className="ac-famille-n">{t.accueilNStyles(f.count)}</span>
                  </a>
                </Apparition>
              );
            })}
          </ul>
        </Section>

        {/* ═══ LES LABELS ═══ Les dernieres sorties, voir
            scripts/lib/actu-labels.ts (sortiesALaUne). */}
        {sorties.length > 0 && (
          <Section id="ac-labels" titre={t.accueilLabelsTitre} sous={t.accueilLabelsSous} lien="#/labels" libelle={t.labelTousLesLabels}>
            <ul className="ac-rangee ac-sorties">
              {sorties.map((s, i) => (
                <Apparition as="li" i={i} key={s.url} className="ac-sortie">
                  <a href={`#/labels/${s.slug}`}>
                    {s.image ? <img src={s.image} alt="" loading="lazy" /> : <span className="ac-sortie-vide" aria-hidden="true" />}
                    <span className="ac-sortie-titre">{s.titre}</span>
                    <span className="ac-sortie-artiste">{s.artiste}</span>
                    <span className="ac-sortie-label">{s.label}</span>
                  </a>
                </Apparition>
              ))}
            </ul>
          </Section>
        )}

        {/* ═══ LES MIXTAPES ═══ */}
        {mixtapes.length > 0 && (
          <Section
            id="ac-mixtapes"
            titre={t.accueilMixtapesTitre}
            sous={t.accueilMixtapesSous}
            lien="#/tracks"
            libelle={t.accueilToutesLesMixtapes}
          >
            <ul className="ac-mixtapes">
              {mixtapes.map((m, i) => {
                const pochette = urlPochette(m.cover_path);
                return (
                  <Apparition as="li" i={i} key={m.id} className="ac-mixtape">
                    <a href={ancreDuSet(m)}>
                      {pochette ? <img src={pochette} alt="" loading="lazy" /> : <span className="ac-sortie-vide" aria-hidden="true" />}
                      <span className="ac-mixtape-titre">{m.titre}</span>
                      {m.artiste_nom && <span className="ac-mixtape-artiste">{m.artiste_nom}</span>}
                    </a>
                  </Apparition>
                );
              })}
            </ul>
          </Section>
        )}
        {/* ═══ LES NEWS ═══ Les cinq dernieres, la premiere en grand ; le titre ouvre l'article dans
            la page News, comme la-bas. */}
        {news.length > 0 && (
          <Section id="ac-news" titre={t.leNews} sous={t.accueilNewsSous} lien="#/news" libelle={t.accueilToutesLesNews}>
            <ul className="ac-news">
              {news.map((a, i) => (
                <Apparition as="li" i={i} key={a.lien} className={i === 0 ? 'ac-article ac-article-une' : 'ac-article'}>
                  <a href={`#/news/lire?u=${encodeURIComponent(a.lien)}`}>
                    {a.image && (
                      <span className="ac-cadre">
                        <img src={a.image} alt="" loading="lazy" />
                      </span>
                    )}
                    <span className="ac-article-source">{SOURCES.find((x) => x.id === a.source)?.nom ?? a.source}</span>
                    <span className="ac-article-titre">{a.titre}</span>
                  </a>
                </Apparition>
              ))}
            </ul>
          </Section>
        )}

        <PiedDePage />
      </main>
    </>
  );
}
