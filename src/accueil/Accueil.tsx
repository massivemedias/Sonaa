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
 *   un mur de pochettes de l'atlas, en parallaxe (l'ouverture, voir
 *   MurDePochettes.tsx ; c'etait le spectre des styles jusqu'au
 *   10 octobre 2026, Mika : « j'aime pas la presentation de la premiere
 *   page, il faut quelque chose de plus attrayant »),
 *   les prochaines soirees de la ville,
 *   Track ID, un grand bouton qui ecoute sur place,
 *   les styles : les 219 noms qui defilent, puis les familles en pochettes,
 *   les dernieres sorties des labels,
 *   les news,
 *   les mixtapes.
 *
 * RIEN N'EST INVENTE POUR FAIRE JOLI : chaque bloc lit les memes donnees que
 * la page qu'il annonce, et un bloc qui n'a rien a montrer ne s'affiche pas. */

import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { Apparition } from '../design/mouvement.tsx';
import { FAMILIES } from '../atlas/structures.ts';
import { slug } from '../lib/chemins.ts';
import { langue, t } from '../langue/langue.ts';
import { ImageDeSoiree } from '../atlas/AfficheGeneree.tsx';
import { dateCourte, heureInsecable, quandEnLettres } from '../lib/date-soiree.ts';
import { heureLocale } from '../lib/villes.ts';
import { BoutonTrack } from '../reconnaitre/BoutonTrack.tsx';
import { setsPublics, urlPochette, type SetDJ } from '../lib/sets.ts';
import { SOURCES } from '../data/news-sources.ts';
import A_LA_UNE from '../data/sorties-a-la-une.json';
import { DefileDesStyles } from './DefileDesStyles.tsx';
import { MurDePochettes } from './MurDePochettes.tsx';
import { pochetteDeLaFamille } from './pochettes.ts';
import { useSoireesAVenir } from './soirees-a-venir.ts';
import '../atlas/calendrier.css';
import './accueil.css';
import { Encart } from '../atlas/Encart.tsx';

const Reconnaissance = lazy(() => import('../reconnaitre/Reconnaissance.tsx').then((m) => ({ default: m.Reconnaissance })));

const LOCALE = langue === 'fr' ? 'fr-CA' : 'en-CA';
const NOMBRE = new Intl.NumberFormat(LOCALE);

interface SortieUne {
  readonly titre: string;
  readonly artiste: string;
  readonly annee: number | null;
  readonly image: string | null;
  readonly url: string;
  readonly label: string;
  readonly slug: string;
}

interface ArticleNews {
  readonly source: string;
  readonly titre: string;
  readonly lien: string;
  readonly date: string | null;
  readonly image: string | null;
}

/** Une section de l'accueil : un numero, un titre, une phrase, une porte. */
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

export function Accueil() {
  useEffect(() => {
    document.title = `SONAA · ${t.accueilOnglet}`;
  }, []);

  const { ville, soirees, nVilles, sansVille } = useSoireesAVenir(10);
  const [ecoute, setEcoute] = useState(false);
  const [news, setNews] = useState<readonly ArticleNews[]>([]);
  const [mixtapes, setMixtapes] = useState<readonly SetDJ[]>([]);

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

  const nStyles = useMemo(() => FAMILIES.reduce((n, f) => n + f.count, 0), []);
  /* Le nombre de labels vient du petit fichier de l'accueil, pas de
     l'index entier, qui pese 370 Ko. */
  const nLabels = (A_LA_UNE as { labels: number }).labels;
  const sorties = (A_LA_UNE as { sorties: readonly SortieUne[] }).sorties;
  const fuseau = ville?.timezone ?? 'America/Toronto';

  return (
    <>
      <EnTeteSite />
      <main className="ac">
        {/* ═══ L'OUVERTURE ═══ Le mur de pochettes derriere, le titre
            devant, centre. Voir MurDePochettes.tsx. */}
        <section className="ac-hero" aria-labelledby="ac-titre">
          <MurDePochettes />
          <div className="ac-hero-voile" aria-hidden="true" />
          <div className="ac-hero-texte">
            <h1 className="ac-titre" id="ac-titre">
              <span className="ac-ligne">
                <span>{t.accueilTitre1}</span>
              </span>
              <span className="ac-ligne">
                <span>{t.accueilTitre2}</span>
              </span>
            </h1>
            <p className="ac-chapeau">{t.accueilChapeau}</p>
            {/* ═══ LES SEPT PORTES ═══ Tout le menu, dans l'ordre de la barre du
                haut, depuis le 14 novembre 2026. Mika : « il n'y a pas tout le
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
                { href: '#/calendrier', nom: t.leCalendrier, detail: ville ? t.accueilCeSoirA(ville.name) : t.accueilPorteVilles(nVilles) },
                { href: '#/news', nom: t.accueilPorteNewsNom, detail: t.accueilPorteNews },
                { href: '#/parcourir', nom: t.lesStyles, detail: t.accueilPorteStyles(nStyles) },
                { href: '#/labels', nom: t.navLabels, detail: t.accueilPorteLabels(NOMBRE.format(nLabels)) },
                { href: '#/clubs', nom: t.accueilPorteAtlasNom, detail: t.accueilPorteAtlas(nVilles) },
                { href: '#/mixtapes', nom: t.lesMixtapes, detail: t.accueilPorteMixtapes },
                { href: '#ac-trackid', nom: t.trackId, detail: t.accueilPorteTrackId },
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
          titre={t.accueilStylesTitre(nStyles, FAMILIES.length)}
          sous={t.accueilStylesSous}
          lien="#/parcourir"
          libelle={t.accueilOuvrirAtlas}
        >
          <DefileDesStyles />
          <ul className="ac-familles">
            {FAMILIES.map((f, i) => {
              const pochette = pochetteDeLaFamille(i);
              return (
                <Apparition as="li" i={i} key={f.id}>
                  <a href={`/styles/${slug(f.label)}/`} className="ac-famille" style={{ ['--teinte' as string]: f.hue }}>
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
            lien="#/mixtapes"
            libelle={t.accueilToutesLesMixtapes}
          >
            <ul className="ac-mixtapes">
              {mixtapes.map((m, i) => {
                const pochette = urlPochette(m.cover_path);
                return (
                  <Apparition as="li" i={i} key={m.id} className="ac-mixtape">
                    <a href={`#/mixtapes/${m.id}`}>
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
        {/* ═══ TRACK ID ═══ Une bande a part, plus sombre que la page : la
            question en grand a gauche, le bouton de Track ID a droite (le
            meme que sur Styles, en plus grand). Il remplace le grand rond au
            micro du 10 octobre, que Mika a trouve laid le jour meme. */}
        <section className="ac-ecoute" id="ac-trackid" aria-labelledby="ac-trackid-titre">
          <div className="ac-ecoute-dedans">
            <div className="ac-ecoute-mots">
              <h2 className="ac-ecoute-titre" id="ac-trackid-titre">
                {t.accueilTrackIdTitre}
              </h2>
              <p className="ac-ecoute-sous">{t.accueilTrackIdSous}</p>
            </div>
            <div className="ac-ecoute-bouton">
              <BoutonTrack onClick={() => setEcoute((x) => !x)} ouvert={ecoute} />
            </div>
          </div>
          {ecoute && (
            <div className="ac-ecoute-resultat">
              <Suspense fallback={null}>
                <Reconnaissance enLigne demarrer />
              </Suspense>
            </div>
          )}
        </section>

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
