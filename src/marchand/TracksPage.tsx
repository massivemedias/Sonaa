/* LES TRACKS. Route #/boutique, chemin /boutique/.
 *
 * La section de vente, ouverte vide. Phase 0, 17 septembre 2026 : la porte
 * existe, la boutique n'est pas montee. C'est volontaire, et c'est dit a
 * l'ecran plutot que cache : une page qui promet « bientot » vaut mieux
 * qu'une entree de menu qui mene a une erreur, et elle donne aux moteurs de
 * recherche une adresse stable a apprendre des maintenant.
 *
 * TRACKS N'EST PAS MORCEAUX. Le corpus appelle « morceaux » les 2 382
 * references des genres, et il garde ce mot dans tout le code. « Tracks »
 * designe ici, et ici seulement, ce qu'un artiste met en vente. Les deux ne
 * se croisent jamais dans une meme liste. */

import { useEffect } from 'react';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import { t } from '../langue/langue.ts';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import '../atlas/credits.css';
import './tracks.css';

//ms comment : The page of the tracks to buy
export function TracksPage() {
  //ms comment : Sets the title of the tab
  useEffect(() => {
    document.title = `${t.laBoutique} · SONAA`;
  }, []);

  return (
    <>
      <EnTeteSite />
      <main className="credits">
        <header className="credits-head tete-affiche" data-fond="creme">
          <AfficheDePage de="mixtapes" />
          <h1>{t.laBoutique}</h1>
          <p className="credits-lede intro-page">{t.tracksChapeau}</p>
        </header>

        <div className="credits-body">
          <section className="tr-attente">
            <h2 className="tr-attente-titre">{t.tracksBientot}</h2>
            <p className="tr-attente-texte">{t.tracksBientotTexte}</p>
            <p>
              <a className="tr-lien" href="#/mixtapes">
                {t.lesTracks}
              </a>
            </p>
          </section>
        </div>

        <PiedDePage />
      </main>
    </>
  );
}
