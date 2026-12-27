/* RELIER SONAA STUDIO A SON COMPTE : #/studio/connexion?port=..&defi=..&etat=..
 * Voir docs/adr/ADR-144-tracks.md et supabase/functions/studio-connexion.
 *
 * Le logiciel ouvre cette page dans le navigateur. La personne, connectee ici,
 * dit oui ; la page demande un code et le rend au logiciel par 127.0.0.1, la
 * seule adresse ou elle accepte de l'envoyer. Le mot de passe ne passe jamais
 * par le logiciel. Rien ne part sans le clic : un lien piege n'obtient rien. */

import { useEffect, useState } from 'react';
import { EnTeteSite } from '../atlas/EnTeteSite.tsx';
import { PiedDePage } from '../atlas/PiedDePage.tsx';
import { t } from '../langue/langue.ts';
import { supabase } from '../lib/supabase.ts';
import { monArtiste } from '../lib/sets.ts';
import { useSession } from '../lib/useSession.ts';
import { lireDemande } from './demande-de-connexion.ts';
import { AfficheDePage } from '../design/AfficheDePage.tsx';
import '../atlas/credits.css';
import '../atlas/sets.css';

//ms comment : The page that links the app to an account
export function StudioConnexion() {
  const mots = t.studioConnexion;
  const { session, chargement } = useSession();
  //ms comment : What the app asked, read once
  const [demande] = useState(() => lireDemande(window.location.hash));
  //ms comment : Where the linking is
  const [etape, setEtape] = useState<'question' | 'envoi' | 'refuse' | 'rate'>('question');
  //ms comment : Name of the person signed in
  const [nom, setNom] = useState<string | null>(null);
  const compte = session?.user.id;
  //ms comment : Sets the title of the tab
  useEffect(() => {
    document.title = `${mots.titre} · SONAA`;
  }, [mots.titre]);
  //ms comment : Reads the name of the person
  useEffect(() => {
    if (!compte) return;
    void monArtiste()
      .then((a) => setNom(a?.nom ?? null))
      .catch(() => undefined);
  }, [compte]);

  //ms comment : Gives the app its access
  const relier = async (): Promise<void> => {
    if (!supabase || !demande) return;
    setEtape('envoi');
    const { data, error } = await supabase.functions.invoke<{ code?: string }>('studio-connexion', {
      body: { action: 'autoriser', defi: demande.defi },
    });
    if (error || !data?.code) return setEtape('rate');
    /* le logiciel repond lui-meme a cette adresse, avec la page de fin */
    window.location.replace(`http://127.0.0.1:${demande.port}/?${new URLSearchParams({ code: data.code, etat: demande.etat }).toString()}`);
  };

  const texte = !demande
    ? mots.lienAbime
    : etape === 'refuse'
      ? mots.refuse
      : etape === 'rate'
        ? mots.rate
        : chargement
          ? t.chargement
          : !session
            ? mots.connexion
            : etape === 'envoi'
              ? mots.enCours
              : mots.explication;
  const demander = demande && etape === 'question' && !chargement;
  return (
    <>
      <EnTeteSite />
      <main className="credits sets-page">
        <header className="tete-affiche" data-fond="nuit" data-titre="long">
          <AfficheDePage de="profil" />
          <h1>{demander && session ? mots.question(nom ?? session.user.email ?? '') : mots.titre}</h1>
          <p role="status">{texte}</p>
        </header>
        {demander && (
          <div className="sp-modif-actions">
            {session ? (
              <>
                <button type="button" className="sp-action" onClick={() => void relier()}>
                  {mots.oui}
                </button>
                <button type="button" className="sp-action sp-action-sobre" onClick={() => setEtape('refuse')}>
                  {mots.non}
                </button>
              </>
            ) : (
              <button type="button" className="sp-action" onClick={() => window.dispatchEvent(new Event('sonaa:connexion'))}>
                {t.seConnecter}
              </button>
            )}
          </div>
        )}
        <PiedDePage />
      </main>
    </>
  );
}
