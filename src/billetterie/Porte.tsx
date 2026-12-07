/* LA PORTE : #/porte/<evenement>/<cle>. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Le portier ouvre le lien que l'organisateur lui a donne. La page charge
 * la liste des billets et la garde dans le telephone : une cave de club n'a
 * souvent pas de reseau. Chaque scan est decide sur cette liste, tout de
 * suite, puis envoye a la base ; hors reseau, il attend et part au retour
 * du reseau. La base reste juge : un billet scanne a deux portes en meme
 * temps hors reseau ne compte qu'une fois, a la premiere heure.
 *
 * LA CAMERA passe par BarcodeDetector (Chrome sur Android, et la plupart
 * des navigateurs de bureau). Ou il manque (Safari), le portier scanne avec
 * l'appareil photo : le billet s'ouvre sur SONAA avec un bouton « Valider
 * l'entree », parce que la porte est gardee dans ce telephone. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../langue/langue.ts';
import { codeLu, scannerHorsReseau, type Resultat } from '../lib/billetterie.ts';
import { ErreurBillets, garderPorte, listePorte, porteGardee, scannerEnLigne, type PorteGardee } from '../lib/billets.ts';
import { heure } from './commun.tsx';

interface Detecteur {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}
type ConstructeurDetecteur = new (o: { formats: string[] }) => Detecteur;
const Detecteur = (globalThis as unknown as { BarcodeDetector?: ConstructeurDetecteur }).BarcodeDetector;

interface Verdict {
  readonly resultat: Resultat;
  readonly detail: string;
}

export function Porte({ evenement, cle }: { evenement: string; cle: string }) {
  const [p, setP] = useState<PorteGardee>(() => {
    const g = porteGardee();
    return g && g.evenement === evenement && g.cle === cle ? g : { evenement, cle, portier: g?.portier ?? '', liste: null, majA: null, enAttente: [] };
  });
  const [refus, setRefus] = useState(false);
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [saisie, setSaisie] = useState('');
  const [camera, setCamera] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const dernier = useRef<{ code: string; a: number } | null>(null);

  const changer = useCallback((f: (x: PorteGardee) => PorteGardee) => {
    setP((x) => {
      const y = f(x);
      garderPorte(y);
      return y;
    });
  }, []);

  const charger = useCallback(async () => {
    try {
      const liste = await listePorte(evenement, cle);
      changer((x) => ({ ...x, liste, majA: new Date().toISOString() }));
      setRefus(false);
    } catch (e) {
      if (e instanceof ErreurBillets && e.statut === 403) setRefus(true);
    }
  }, [evenement, cle, changer]);

  /* Les entrees gardees hors reseau partent des que le reseau revient. */
  const vider = useCallback(async () => {
    const g = porteGardee();
    if (!g || g.enAttente.length === 0 || !navigator.onLine) return;
    const restent: { code: string; quand: string }[] = [];
    for (const s of g.enAttente) {
      try {
        await scannerEnLigne({ evenement, cle, code: s.code, portier: g.portier, quand: s.quand });
      } catch {
        restent.push(s);
      }
    }
    changer((x) => ({ ...x, enAttente: restent }));
  }, [evenement, cle, changer]);

  useEffect(() => {
    document.title = `${t.bil.porteTitre} · SONAA`;
    void charger();
    const enfin = (): void => {
      setEnLigne(true);
      void vider().then(charger);
    };
    const coupe = (): void => setEnLigne(false);
    window.addEventListener('online', enfin);
    window.addEventListener('offline', coupe);
    const minuteur = window.setInterval(() => void vider(), 30000);
    return () => {
      window.removeEventListener('online', enfin);
      window.removeEventListener('offline', coupe);
      window.clearInterval(minuteur);
    };
  }, [charger, vider]);

  const scanner = useCallback(
    (lu: string) => {
      const code = codeLu(lu);
      if (!code) {
        setVerdict({ resultat: 'inconnu', detail: '' });
        return;
      }
      /* La camera relit le meme code plusieurs fois par seconde. */
      const maintenant = Date.now();
      if (dernier.current && dernier.current.code === code && maintenant - dernier.current.a < 3000) return;
      dernier.current = { code, a: maintenant };
      const quand = new Date().toISOString();
      const liste = p.liste?.billets ?? [];
      const local = scannerHorsReseau(liste, code, p.portier, quand);
      const detail = local.billet ? `${local.billet.type} · ${local.billet.nom}${local.resultat === 'deja' && local.billet.scanne ? ` · ${t.bil.porteDeja(heure(local.billet.scanne), local.billet.par ?? null)}` : ''}` : '';
      setVerdict({ resultat: local.resultat, detail });
      if ('vibrate' in navigator) navigator.vibrate(local.resultat === 'entre' ? 80 : [60, 60, 60]);
      if (local.resultat !== 'entre') return;
      changer((x) => ({ ...x, liste: x.liste ? { ...x.liste, billets: local.liste } : x.liste, enAttente: [...x.enAttente, { code, quand }] }));
      /* Envoye tout de suite ; garde en attente si le reseau manque. */
      scannerEnLigne({ evenement, cle, code, portier: p.portier, quand }).then(
        () => changer((x) => ({ ...x, enAttente: x.enAttente.filter((s) => s.code !== code) })),
        () => undefined
      );
    },
    [p, evenement, cle, changer]
  );

  /* La camera, image par image. */
  useEffect(() => {
    if (!camera || !Detecteur) return;
    let flux: MediaStream | null = null;
    let actif = true;
    const detecteur = new Detecteur({ formats: ['qr_code'] });
    void (async () => {
      try {
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (!video.current || !actif) return;
        video.current.srcObject = flux;
        await video.current.play();
        while (actif && video.current) {
          const lus = await detecteur.detect(video.current).catch(() => []);
          const premier = lus[0];
          if (premier) scanner(premier.rawValue);
          await new Promise((r) => setTimeout(r, 250));
        }
      } catch {
        setCamera(false);
      }
    })();
    return () => {
      actif = false;
      flux?.getTracks().forEach((x) => x.stop());
    };
  }, [camera, scanner]);

  if (refus) return <p className="bil-alerte">{t.bil.porteCleRefusee}</p>;
  const billets = p.liste?.billets ?? [];
  const entres = billets.filter((b) => b.scanne && b.statut === 'valide').length;

  return (
    <article className="bil-porte">
      <header className="bil-tete">
        <h1>{p.liste?.titre ?? t.bil.porteTitre}</h1>
        {p.liste && <p className="bil-lieu">{p.liste.lieu}</p>}
        <p className="bil-compte">{t.bil.porteCompteur(entres, billets.filter((b) => b.statut === 'valide').length)}</p>
      </header>

      <label className="bil-champ">
        <span>{t.bil.portePortier}</span>
        <input maxLength={60} value={p.portier} onChange={(e) => changer((x) => ({ ...x, portier: e.target.value }))} />
      </label>

      {verdict && (
        <div className={`bil-verdict bil-verdict-${verdict.resultat}`} role="status" aria-live="assertive">
          <strong>{t.bil.porteResultats[verdict.resultat]}</strong>
          {verdict.detail && <span>{verdict.detail}</span>}
        </div>
      )}

      {Detecteur ? (
        <>
          <button type="button" className="bil-bouton" onClick={() => setCamera((c) => !c)}>
            {camera ? t.bil.porteArreter : t.bil.porteCamera}
          </button>
          {camera && <video ref={video} className="bil-video" muted playsInline />}
        </>
      ) : (
        <p className="bil-note">{t.bil.porteSansCamera}</p>
      )}

      <form
        className="bil-saisie"
        onSubmit={(e) => {
          e.preventDefault();
          scanner(saisie);
          setSaisie('');
        }}
      >
        <label className="bil-champ">
          <span>{t.bil.porteSaisie}</span>
          <input value={saisie} inputMode="text" autoCapitalize="off" autoComplete="off" onChange={(e) => setSaisie(e.target.value)} />
        </label>
        <button type="submit" className="bil-bouton-discret">
          {t.bil.porteValider}
        </button>
      </form>

      {!enLigne && <p className="bil-alerte">{t.bil.porteHorsReseau}</p>}
      {p.enAttente.length > 0 && <p className="bil-note">{t.bil.porteAttente(p.enAttente.length)}</p>}
      <p className="bil-note">
        {p.majA ? t.bil.porteListeDu(heure(p.majA)) : ''}{' '}
        <button type="button" className="bil-lien" onClick={() => void vider().then(charger)}>
          {t.bil.porteCharger}
        </button>
      </p>
    </article>
  );
}
