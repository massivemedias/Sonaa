/* UN ARTICLE DES NEWS, LU DANS SONAA, DEPUIS SON FLUX.
 *
 * Mika, le 14 septembre 2026 : « quand je clique je veux rester sur SONAA ».
 * Puis, le 21 septembre : « ne jamais aller chercher le corps sur la page du
 * magazine ». Les deux tiennent ensemble par le FLUX : c'est le canal que
 * l'editeur publie lui-meme pour etre repris, et ce qu'il y met dit ce qu'il
 * accepte qu'on montre.
 *
 * DEUX CAS, ET LA DIFFERENCE EST CELLE DE L'EDITEUR, PAS LA NOTRE.
 * 1. Le flux porte l'article entier, images comprises : on l'affiche entier.
 *    Attack, Gearnews et Midnight Rebels sont dans ce cas.
 * 2. Le flux ne porte qu'un extrait : on affiche l'extrait, et un bouton qui
 *    se voit mene chez lui. CDM est dans ce cas.
 * Dans les deux, le nom du magazine et le lien vers l'original sont en tete
 * ET en pied : on ne doit jamais avoir a chercher d'ou vient ce qu'on lit.

 *
 * LE TEXTE RESTE DANS LA LANGUE DU MAGAZINE. Il etait traduit en francais
 * par Claude a la demande, jusqu'au 3 octobre 2026, ou Mika a coupe la
 * traduction (voir ADR-095).
 *
 * CETTE PAGE N'EST PAS INDEXABLE, et c'est voulu : le texte est celui d'un
 * autre, l'adresse qui fait autorite est la sienne. On le dit aux moteurs par
 * un noindex et un canonique, poses tant que la vue est ouverte. */

import { useEffect, useState } from 'react';
import { t } from '../langue/langue.ts';

//ms comment : Address of our Cloudflare worker
const PASSERELLE = 'https://sonaa-sets.massivemedias.workers.dev';

//ms comment : One piece of the article
interface Morceau {
  //ms comment : Paragraph, title, quote or picture
  readonly t: 'p' | 'h2' | 'h3' | 'quote' | 'img';
  //ms comment : Its text, or the address of the picture
  readonly x: string;
  /* LES DIMENSIONS DECLAREES PAR LE FLUX, quand il les donne. Elles ne
     servent PAS a dimensionner l'image, la feuille de style s'en charge :
     elles servent au navigateur a reserver la bonne place avant que l'image
     arrive, donc a ne pas faire sauter le texte sous elle. */
  //ms comment : Width given by the magazine
  readonly w?: number;
  //ms comment : Height given by the magazine
  readonly h?: number;
}

//ms comment : Answer of the service
interface Reponse {
  //ms comment : True when something was found
  readonly trouve: boolean;
  //ms comment : True when the whole text is there
  readonly integral: boolean;
  //ms comment : Body text
  readonly corps: readonly Morceau[];
  //ms comment : True when it was translated
  readonly traduit: boolean;
  //ms comment : Where this comes from
  readonly source?: string;
}

//ms comment : What this component receives
interface Props {
  //ms comment : Web address
  readonly url: string;
  //ms comment : Title
  readonly titre: string | null;
  //ms comment : Where this comes from
  readonly source: string | null;
  //ms comment : Picture
  readonly image: string | null;
  /** L'identifiant de la source dans la table, pour retrouver son flux. */
  //ms comment : Identifier of the magazine
  readonly idSource: string | null;
}

/* LE NOINDEX ET LE CANONIQUE VIVENT LE TEMPS DE LA VUE. Poses au montage,
   retires au demontage : sans cela, la page des news garderait le canonique
   d'un article apres qu'on l'a refermee. */
//ms comment : Tells the search engines to look at the original
function useSignauxDeMoteur(url: string): void {
  //ms comment : Adds the signals, and removes them at the end
  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, follow';
    const canonique = document.createElement('link');
    canonique.rel = 'canonical';
    canonique.href = url;
    const ancien = document.head.querySelector('link[rel="canonical"]');
    if (ancien) ancien.remove();
    document.head.append(robots, canonique);
    return () => {
      robots.remove();
      canonique.remove();
      if (ancien) document.head.append(ancien);
    };
  }, [url]);
}

//ms comment : An article read on our site
export function LectureArticle({ url, titre, source, image, idSource }: Props) {
  //ms comment : The article, or where the reading is
  const [etat, setEtat] = useState<Reponse | 'chargement' | 'panne'>('chargement');

  const site = (() => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  })();
  const nomSource = source ?? site;

  useSignauxDeMoteur(url);

  //ms comment : Reads the article
  useEffect(() => {
    let vivant = true;
    setEtat('chargement');
    window.scrollTo(0, 0);
    if (!idSource) {
      setEtat('panne');
      return;
    }
    const adresse = `${PASSERELLE}/api/article-flux?source=${encodeURIComponent(idSource)}&lien=${encodeURIComponent(url)}`;
    fetch(adresse)
      .then((r) => (r.ok ? (r.json() as Promise<Reponse>) : Promise.reject(new Error(String(r.status)))))
      .then((rep) => {
        if (!vivant) return;
        setEtat(rep);
      })
      .catch(() => {
        if (vivant) setEtat('panne');
      });
    return () => {
      vivant = false;
    };
  }, [url, idSource]);

  //ms comment : Sets the title of the tab
  useEffect(() => {
    document.title = `${titre ?? site} · SONAA`;
  }, [titre, site]);

  const lu = typeof etat === 'object' ? etat : null;
  const blocs = lu?.corps ?? [];

  /* UNE PHOTO, PAS DEUX. Mika, le 23 septembre 2026, sur un article de
     MusicTech ou la meme image se suivait deux fois : celle du flux, en
     tete, puis la premiere du corps, qui est presque toujours la meme photo
     sous une autre adresse (taille, CDN). Deux regles : l'image de tete
     s'efface quand le corps ouvre sur une image, et une adresse deja vue
     dans le corps n'y est pas rendue une seconde fois. */
  //ms comment : Address of a picture without its size, to avoid doubles
  const cle = (u: string) => u.split('?')[0]?.replace(/-\d+x\d+(?=\.\w+$)/, '') ?? u;
  const corpsOuvreSurImage = blocs.slice(0, 2).some((m) => m.t === 'img');
  const imageDeTete = image && !corpsOuvreSurImage && !blocs.some((m) => m.t === 'img' && cle(m.x) === cle(image)) ? image : null;
  const vues = new Set<string>();
  const blocsSansDoublon = blocs.filter((m) => {
    if (m.t !== 'img') return true;
    const k = cle(m.x);
    if (vues.has(k)) return false;
    vues.add(k);
    return true;
  });

  const versLaSource = (
    <a className="lecture-source-lien" href={url} target="_blank" rel="noreferrer noopener">
      {t.lireSur(site)}
    </a>
  );

  return (
    <article className="lecture">
      <p className="lecture-retour">
        <a href="#/news">{t.retourAuxNews}</a>
      </p>

      {/* LA SOURCE EN TETE : on doit savoir chez qui on lit avant de lire. */}
      <p className="news-sur">
        <span className="news-source">{nomSource}</span>
      </p>
      <h1 className="lecture-titre">{titre ?? site}</h1>
      <p className="lecture-haut-lien">{versLaSource}</p>

      {imageDeTete && <img className="lecture-image" src={imageDeTete} alt="" referrerPolicy="no-referrer" />}

      {etat === 'chargement' && <p className="news-note">{t.articleEnLecture}</p>}
      {etat === 'panne' && <p className="news-note">{t.articleIllisible}</p>}
      {lu && !lu.trouve && <p className="news-note">{t.articleHorsFlux}</p>}


      {blocsSansDoublon.map((m, i) => {
        if (m.t === 'img')
          return (
            <img
              key={i}
              className="lecture-figure"
              src={m.x}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              {...(m.w !== undefined && m.h !== undefined ? { width: m.w, height: m.h } : {})}
            />
          );
        if (m.t === 'h2') return <h2 key={i}>{m.x}</h2>;
        if (m.t === 'h3') return <h3 key={i}>{m.x}</h3>;
        if (m.t === 'quote') return <blockquote key={i}>{m.x}</blockquote>;
        return <p key={i}>{m.x}</p>;
      })}

      {/* L'EXTRAIT LE DIT, ET LE BOUTON SE VOIT. Un extrait qui s'arrete sans
          rien annoncer se lit comme un article coupe. */}
      {lu && lu.trouve && !lu.integral && (
        <div className="lecture-suite">
          <p className="lecture-suite-mot">{t.extraitSeulement}</p>
          <a className="lecture-suite-bouton" href={url} target="_blank" rel="noreferrer noopener">
            {t.lireLaSuiteSur(nomSource)}
          </a>
        </div>
      )}

      <p className="lecture-source">{versLaSource}</p>
    </article>
  );
}
