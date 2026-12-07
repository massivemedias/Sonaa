/* LA PORTE : #/porte/<evenement>/<cle>. Voir docs/adr/ADR-129-billetterie.md.
 *
 * Le portier ouvre le lien que l'organisateur lui a donne. Trois onglets :
 * Scanner, Liste, Vendre.
 *
 * LA LISTE est gardee dans le telephone : une cave de club n'a souvent pas
 * de reseau. Chaque scan est decide sur cette liste, tout de suite, puis
 * envoye a la base ; hors reseau, il attend et part au retour du reseau.
 * Toutes les quinze secondes, la page envoie ce qui attend et ne redemande
 * que ce qui a change depuis la derniere liste : deux portes, ou plus,
 * voient les entrees l'une de l'autre. La base reste juge : un billet
 * scanne a deux portes en meme temps hors reseau ne compte qu'une fois.
 *
 * LA CAMERA passe par BarcodeDetector la ou il existe (Chrome sur Android)
 * et par notre propre lecteur ailleurs (Safari sur iPhone, voir
 * src/lib/qr-lecture.ts). Un lecteur de codes branche au telephone ou a
 * l'ordinateur tape le lien puis Entree : le champ de saisie le recoit.
 *
 * LA LISTE se cherche par nom ou par la fin du code, pour la personne qui
 * a perdu son telephone ; les billets d'une meme commande entrent ensemble.
 *
 * VENDRE : la vente a la porte, quand l'organisateur l'a ouverte. Le
 * portier encaisse lui-meme (comptant ou son terminal) ; SONAA ne prend
 * rien sur cette vente. L'acheteur peut aussi payer en ligne sur son
 * telephone : le code QR de la page de vente est la. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../langue/langue.ts';
import {
  annulerHorsReseau,
  billetsDeLaCommande,
  chercherDansListe,
  codeLu,
  compteParType,
  fusionnerListe,
  lienDeVente,
  scannerHorsReseau,
  type ActionPorte,
  type BilletDeLaListe,
  type Resultat,
} from '../lib/billetterie.ts';
import { ErreurBillets, annulerEnLigne, garderPorte, listePorte, porteGardee, scannerEnLigne, vendreALaPorte, type PorteGardee } from '../lib/billets.ts';
import { lireQR } from '../lib/qr-lecture.ts';
import { CodeQR, argent, heure } from './commun.tsx';

interface Detecteur {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
}
type ConstructeurDetecteur = new (o: { formats: string[] }) => Detecteur;
const DetecteurNatif = (globalThis as unknown as { BarcodeDetector?: ConstructeurDetecteur }).BarcodeDetector;

type Onglet = 'scan' | 'liste' | 'vente';
/** `porte` : un billet valide, mais pas pour cette porte. */
type Issue = Resultat | 'porte';

interface Verdict {
  readonly issue: Issue;
  readonly billet: BilletDeLaListe | null;
  /** Les billets de la meme commande qui ne sont pas encore entres. */
  readonly autres: number;
  /** Combien viennent d'entrer d'un coup. */
  readonly groupe: number;
}

/* Les reglages de cette porte, dans ce telephone : les types qu'elle
   laisse entrer (vide : tous) et le son. */
interface Reglages {
  readonly types: readonly string[];
  readonly son: boolean;
}
const cleReglages = (evenement: string): string => `sonaa-porte-reglages-${evenement}`;
function lireReglages(evenement: string): Reglages {
  try {
    const r = JSON.parse(localStorage.getItem(cleReglages(evenement)) ?? 'null') as Reglages | null;
    if (r && Array.isArray(r.types)) return { types: r.types.filter((x) => typeof x === 'string'), son: r.son !== false };
  } catch {
    /* rien : les reglages par defaut */
  }
  return { types: [], son: true };
}

/* Un bip, sans fichier son : aigu pour entrer, deux graves pour un refus.
   Safari n'ouvre le son qu'apres un geste : le bouton Scanner le prepare. */
let audio: AudioContext | null = null;
function preparerSon(): void {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    audio = null;
  }
}
function bip(ok: boolean): void {
  if (!audio) return;
  const a = audio;
  (ok ? [880] : [220, 220]).forEach((f, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'square';
    o.frequency.value = f;
    const t0 = a.currentTime + i * 0.18;
    g.gain.setValueAtTime(0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
    o.connect(g).connect(a.destination);
    o.start(t0);
    o.stop(t0 + 0.16);
  });
}

const cleAction = (a: ActionPorte): string => `${a.code}|${a.quand}|${a.action ?? 'entre'}`;
const SYNCHRO = 15000;

export function Porte({ evenement, cle }: { evenement: string; cle: string }) {
  const [p, setP] = useState<PorteGardee>(() => {
    const g = porteGardee();
    return g && g.evenement === evenement && g.cle === cle ? g : { evenement, cle, portier: g?.portier ?? '', liste: null, majA: null, enAttente: [] };
  });
  const pRef = useRef(p);
  pRef.current = p;
  const [reglages, setReglages] = useState<Reglages>(() => lireReglages(evenement));
  const [onglet, setOnglet] = useState<Onglet>('scan');
  const [refus, setRefus] = useState(false);
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [saisie, setSaisie] = useState('');
  const [camera, setCamera] = useState(false);
  const [cameraRefusee, setCameraRefusee] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const dernier = useRef<{ code: string; a: number } | null>(null);
  const envoiEnCours = useRef(false);

  const changer = useCallback((f: (x: PorteGardee) => PorteGardee) => {
    const y = f(pRef.current);
    pRef.current = y;
    garderPorte(y);
    setP(y);
  }, []);

  const regler = (r: Reglages): void => {
    setReglages(r);
    try {
      localStorage.setItem(cleReglages(evenement), JSON.stringify(r));
    } catch {
      /* rien : les reglages valent pour cette visite */
    }
  };

  /* La liste : complete la premiere fois, puis seulement ce qui a change.
     Trente secondes de recouvrement couvrent l'horloge et les envois en vol. */
  const charger = useCallback(
    async (complete = false) => {
      const avant = pRef.current.liste;
      const depuis = !complete && avant?.maintenant ? new Date(Date.parse(avant.maintenant) - 30000).toISOString() : null;
      try {
        const l = await listePorte(evenement, cle, depuis);
        changer((x) => {
          const base = l.complete === false && x.liste ? x.liste.billets : [];
          return { ...x, liste: { ...l, billets: fusionnerListe(base, l.billets, x.enAttente) }, majA: new Date().toISOString() };
        });
        setRefus(false);
      } catch (e) {
        if (e instanceof ErreurBillets && e.statut === 403) setRefus(true);
      }
    },
    [evenement, cle, changer]
  );

  /* Les entrees et les annulations gardees partent dans l'ordre ; la
     premiere qui echoue faute de reseau arrete l'envoi. */
  const vider = useCallback(async () => {
    if (envoiEnCours.current || !navigator.onLine) return;
    const file = pRef.current.enAttente;
    if (file.length === 0) return;
    envoiEnCours.current = true;
    const faits = new Set<string>();
    for (const a of file) {
      const s = { evenement, cle, code: a.code, portier: pRef.current.portier, quand: a.quand };
      try {
        if (a.action === 'annule') await annulerEnLigne(s);
        else await scannerEnLigne(s);
        faits.add(cleAction(a));
      } catch (e) {
        if (e instanceof ErreurBillets && e.statut === 400) faits.add(cleAction(a));
        else break;
      }
    }
    envoiEnCours.current = false;
    if (faits.size > 0) changer((x) => ({ ...x, enAttente: x.enAttente.filter((a) => !faits.has(cleAction(a))) }));
  }, [evenement, cle, changer]);

  useEffect(() => {
    document.title = `${t.bil.porteTitre} · SONAA`;
    void vider().then(() => charger());
    const enfin = (): void => {
      setEnLigne(true);
      void vider().then(() => charger());
    };
    const coupe = (): void => setEnLigne(false);
    window.addEventListener('online', enfin);
    window.addEventListener('offline', coupe);
    const minuteur = window.setInterval(() => {
      if (document.visibilityState === 'visible' && navigator.onLine) void vider().then(() => charger());
    }, SYNCHRO);
    return () => {
      window.removeEventListener('online', enfin);
      window.removeEventListener('offline', coupe);
      window.clearInterval(minuteur);
    };
  }, [charger, vider]);

  const montrer = useCallback(
    (v: Verdict) => {
      setVerdict(v);
      const ok = v.issue === 'entre';
      if ('vibrate' in navigator) navigator.vibrate(ok ? 80 : [60, 60, 60]);
      if (reglages.son) bip(ok);
    },
    [reglages.son]
  );

  /* Faire entrer un code. Inconnu dans la liste mais avec du reseau : la
     base tranche (un billet achete il y a dix secondes n'y est pas encore). */
  const entrer = useCallback(
    async (code: string) => {
      const x = pRef.current;
      const liste = x.liste?.billets ?? [];
      const b = liste.find((y) => y.code === code);
      if (b && b.statut === 'valide' && !b.scanne && reglages.types.length > 0 && !reglages.types.includes(b.type)) {
        montrer({ issue: 'porte', billet: b, autres: 0, groupe: 0 });
        return;
      }
      const quand = new Date().toISOString();
      const local = scannerHorsReseau(liste, code, x.portier, quand);
      if (local.resultat === 'inconnu' && navigator.onLine) {
        try {
          const r = await scannerEnLigne({ evenement, cle, code, portier: x.portier, quand });
          const billet: BilletDeLaListe | null = r.type ? { code, type: r.type, nom: r.nom ?? '', statut: r.resultat === 'annule' ? 'annule' : 'valide', scanne: r.scanne, par: r.par } : null;
          montrer({ issue: r.resultat, billet, autres: 0, groupe: 0 });
          if (r.resultat === 'entre') void charger();
          return;
        } catch {
          /* la decision locale tient */
        }
      }
      montrer({ issue: local.resultat, billet: local.billet, autres: local.resultat === 'entre' ? billetsDeLaCommande(local.liste, code).length : 0, groupe: 0 });
      if (local.resultat !== 'entre') return;
      changer((y) => ({ ...y, liste: y.liste ? { ...y.liste, billets: local.liste } : y.liste, enAttente: [...y.enAttente, { code, quand, action: 'entre' }] }));
      void vider();
    },
    [evenement, cle, reglages.types, montrer, changer, vider, charger]
  );

  const entrerGroupe = (code: string): void => {
    const x = pRef.current;
    let liste = x.liste?.billets ?? [];
    const actions: ActionPorte[] = [];
    const quand = new Date().toISOString();
    for (const autre of billetsDeLaCommande(liste, code)) {
      if (reglages.types.length > 0 && !reglages.types.includes(autre.type)) continue;
      const r = scannerHorsReseau(liste, autre.code, x.portier, quand);
      if (r.resultat !== 'entre') continue;
      liste = r.liste;
      actions.push({ code: autre.code, quand, action: 'entre' });
    }
    changer((y) => ({ ...y, liste: y.liste ? { ...y.liste, billets: liste } : y.liste, enAttente: [...y.enAttente, ...actions] }));
    montrer({ issue: 'entre', billet: verdict?.billet ?? null, autres: 0, groupe: actions.length + 1 });
    void vider();
  };

  const annuler = (code: string): void => {
    const quand = new Date().toISOString();
    changer((y) => ({
      ...y,
      liste: y.liste ? { ...y.liste, billets: annulerHorsReseau(y.liste.billets, code) } : y.liste,
      enAttente: [...y.enAttente, { code, quand, action: 'annule' }],
    }));
    setVerdict(null);
    void vider();
  };

  const scanner = useCallback(
    (lu: string) => {
      const code = codeLu(lu);
      if (!code) {
        montrer({ issue: 'inconnu', billet: null, autres: 0, groupe: 0 });
        return;
      }
      /* La camera relit le meme code plusieurs fois par seconde. */
      const maintenant = Date.now();
      if (dernier.current && dernier.current.code === code && maintenant - dernier.current.a < 3000) return;
      dernier.current = { code, a: maintenant };
      void entrer(code);
    },
    [entrer, montrer]
  );
  const scannerRef = useRef(scanner);
  scannerRef.current = scanner;

  /* La camera, image par image. On ne lit que le carre du milieu, celui du
     viseur : le code y est plus grand, et la lecture plus rapide. */
  useEffect(() => {
    if (!camera) return;
    let flux: MediaStream | null = null;
    let actif = true;
    const natif = DetecteurNatif ? new DetecteurNatif({ formats: ['qr_code'] }) : null;
    const toile = document.createElement('canvas');
    const ctx = toile.getContext('2d', { willReadFrequently: true });
    void (async () => {
      try {
        flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        const v = video.current;
        if (!v || !actif) return;
        v.srcObject = flux;
        await v.play();
        while (actif) {
          let lu: string | null = null;
          if (v.readyState >= 2 && v.videoWidth > 0) {
            if (natif) lu = (await natif.detect(v).catch(() => []))[0]?.rawValue ?? null;
            else if (ctx) {
              const cote = Math.min(v.videoWidth, v.videoHeight);
              const k = Math.min(1, 600 / cote);
              toile.width = toile.height = Math.round(cote * k);
              ctx.drawImage(v, (v.videoWidth - cote) / 2, (v.videoHeight - cote) / 2, cote, cote, 0, 0, toile.width, toile.height);
              lu = lireQR(ctx.getImageData(0, 0, toile.width, toile.height));
            }
          }
          if (lu && actif) scannerRef.current(lu);
          await new Promise((r) => setTimeout(r, natif ? 200 : 100));
        }
      } catch {
        setCamera(false);
        setCameraRefusee(true);
      }
    })();
    return () => {
      actif = false;
      flux?.getTracks().forEach((x) => x.stop());
    };
  }, [camera]);

  if (refus) return <p className="bil-alerte">{t.bil.porteCleRefusee}</p>;

  const liste = p.liste;
  const billets = liste?.billets ?? [];
  const valides = billets.filter((b) => b.statut === 'valide');
  const entres = valides.filter((b) => b.scanne).length;
  const typesConnus = [...new Set(valides.map((b) => b.type))].sort((a, b) => a.localeCompare(b, 'fr'));

  return (
    <article className="bil-porte">
      <header className="bil-tete">
        <h1>{liste?.titre ?? t.bil.porteTitre}</h1>
        {liste && <p className="bil-lieu">{liste.lieu}</p>}
        <p className="bil-compte">
          <strong>{entres}</strong> / {valides.length}
          <span>{t.bil.porteCompteur(entres, valides.length)}</span>
        </p>
        <p className={enLigne ? 'bil-note' : 'bil-alerte'}>
          {enLigne ? (p.majA ? t.bil.porteListeDu(heure(p.majA)) : '') : t.bil.porteHorsReseau}
          {p.enAttente.length > 0 && ` ${t.bil.porteAttente(p.enAttente.length)}`}
        </p>
      </header>

      <nav className="bil-onglets" aria-label={t.bil.porteTitre}>
        {(['scan', 'liste', 'vente'] as const).map((o) => (
          <button key={o} type="button" aria-current={onglet === o ? 'page' : undefined} onClick={() => setOnglet(o)}>
            {t.bil.porteOnglets[o]}
          </button>
        ))}
      </nav>

      {verdict && onglet !== 'vente' && (
        <div className={`bil-verdict bil-verdict-${verdict.issue}`} role="status" aria-live="assertive">
          <strong>{verdict.groupe > 1 ? t.bil.porteGroupeEntre(verdict.groupe) : verdict.issue === 'porte' ? t.bil.porteMauvaisePorte : t.bil.porteResultats[verdict.issue]}</strong>
          {verdict.billet && (
            <span>
              {verdict.billet.type} · {verdict.billet.nom}
              {verdict.issue === 'deja' && verdict.billet.scanne ? ` · ${t.bil.porteDeja(heure(verdict.billet.scanne), verdict.billet.par ?? null)}` : ''}
            </span>
          )}
          {verdict.issue === 'entre' && verdict.groupe === 0 && verdict.billet && (
            <span className="bil-verdict-actions">
              {verdict.autres > 0 && (
                <button type="button" className="bil-bouton-discret" onClick={() => entrerGroupe(verdict.billet?.code ?? '')}>
                  {t.bil.porteFaireEntrerAutres(verdict.autres)}
                </button>
              )}
              <button type="button" className="bil-lien" onClick={() => annuler(verdict.billet?.code ?? '')}>
                {t.bil.porteAnnulerEntree}
              </button>
            </span>
          )}
        </div>
      )}

      {onglet === 'scan' && (
        <section className="bil-porte-scan">
          <button
            type="button"
            className="bil-bouton"
            onClick={() => {
              preparerSon();
              setCameraRefusee(false);
              setCamera((c) => !c);
            }}
          >
            {camera ? t.bil.porteArreter : t.bil.porteCamera}
          </button>
          {camera && (
            <div className="bil-viseur">
              <video ref={video} muted playsInline />
            </div>
          )}
          {cameraRefusee && <p className="bil-alerte">{t.bil.porteCameraRefusee}</p>}
          <form
            className="bil-saisie"
            onSubmit={(e) => {
              e.preventDefault();
              dernier.current = null;
              scanner(saisie);
              setSaisie('');
            }}
          >
            <label className="bil-champ">
              <span>{t.bil.porteSaisie}</span>
              <input value={saisie} inputMode="text" autoCapitalize="off" autoComplete="off" spellCheck={false} onChange={(e) => setSaisie(e.target.value)} />
            </label>
            <button type="submit" className="bil-bouton-discret">
              {t.bil.porteValider}
            </button>
          </form>
          <p className="bil-note">{t.bil.porteLecteurExterne}</p>
        </section>
      )}

      {onglet === 'liste' && <ListeDeLaPorte billets={billets} entrer={(c) => void entrer(c)} annuler={annuler} titre={liste?.titre ?? ''} />}

      {onglet === 'vente' && <VenteALaPorte evenement={evenement} cle={cle} portier={p.portier} liste={liste} enLigne={enLigne} apres={() => void charger()} />}

      <details className="bil-reglages">
        <summary>{t.bil.porteReglages}</summary>
        <label className="bil-champ">
          <span>{t.bil.portePortier}</span>
          <input maxLength={60} value={p.portier} onChange={(e) => changer((x) => ({ ...x, portier: e.target.value }))} />
        </label>
        {typesConnus.length > 1 && (
          <fieldset className="bil-cases">
            <legend>{t.bil.porteTypesDeLaPorte}</legend>
            {typesConnus.map((ty) => (
              <label key={ty}>
                <input
                  type="checkbox"
                  checked={reglages.types.length === 0 || reglages.types.includes(ty)}
                  onChange={(e) => {
                    const tous = reglages.types.length === 0 ? typesConnus : reglages.types;
                    const l = e.target.checked ? [...tous, ty] : tous.filter((x) => x !== ty);
                    regler({ ...reglages, types: l.length === typesConnus.length ? [] : [...new Set(l)] });
                  }}
                />
                {ty}
              </label>
            ))}
          </fieldset>
        )}
        <label className="bil-case">
          <input type="checkbox" checked={reglages.son} onChange={(e) => regler({ ...reglages, son: e.target.checked })} />
          {t.bil.porteSon}
        </label>
        <p>
          <button type="button" className="bil-lien" onClick={() => void vider().then(() => charger(true))}>
            {t.bil.porteCharger}
          </button>
        </p>
      </details>
    </article>
  );
}

function ListeDeLaPorte({ billets, entrer, annuler, titre }: { billets: readonly BilletDeLaListe[]; entrer: (code: string) => void; annuler: (code: string) => void; titre: string }) {
  const [q, setQ] = useState('');
  const [impression, setImpression] = useState(false);
  const trouves = useMemo(() => chercherDansListe(billets, q), [billets, q]);
  const parType = useMemo(() => compteParType(billets), [billets]);

  useEffect(() => {
    if (!impression) return;
    const fini = (): void => setImpression(false);
    window.addEventListener('afterprint', fini);
    window.print();
    return () => window.removeEventListener('afterprint', fini);
  }, [impression]);

  return (
    <section className="bil-porte-liste">
      <table className="bil-par-type">
        <tbody>
          {parType.map((x) => (
            <tr key={x.type}>
              <th scope="row">{x.type}</th>
              <td>
                {x.entres} / {x.total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <label className="bil-champ">
        <span>{t.bil.porteChercher}</span>
        <input type="search" value={q} autoComplete="off" spellCheck={false} onChange={(e) => setQ(e.target.value)} />
      </label>
      {q.trim() && trouves.length === 0 && <p className="bil-note">{t.bil.porteAucun}</p>}
      <ul className="bil-personnes">
        {trouves.map((b) => (
          <li key={b.code}>
            <span className="bil-personne-nom">{b.nom}</span>
            <span className="bil-note">
              {b.type} · {b.code.slice(-6)}
              {b.source === 'invite' ? ` · ${t.bil.porteInvite}` : ''}
            </span>
            <span className="bil-personne-etat">{b.statut !== 'valide' ? t.bil.porteResultats.annule : b.scanne ? t.bil.porteEntreA(heure(b.scanne)) : ''}</span>
            {b.statut === 'valide' &&
              (b.scanne ? (
                <button type="button" className="bil-lien" onClick={() => annuler(b.code)}>
                  {t.bil.porteAnnulerEntree}
                </button>
              ) : (
                <button type="button" className="bil-bouton-discret" onClick={() => entrer(b.code)}>
                  {t.bil.porteFaireEntrer}
                </button>
              ))}
          </li>
        ))}
      </ul>
      <p>
        <button type="button" className="bil-lien" onClick={() => setImpression(true)}>
          {t.bil.porteImprimer}
        </button>
      </p>
      {impression && (
        <table className="bil-impression">
          <caption>{titre}</caption>
          <thead>
            <tr>
              <th scope="col">{t.bil.nom}</th>
              <th scope="col">{t.bil.porteType}</th>
              <th scope="col">{t.bil.porteCode}</th>
              <th scope="col">{t.bil.porteOnglets.scan}</th>
            </tr>
          </thead>
          <tbody>
            {billets
              .filter((b) => b.statut === 'valide')
              .slice()
              .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
              .map((b) => (
                <tr key={b.code}>
                  <td>{b.nom}</td>
                  <td>{b.type}</td>
                  <td>{b.code.slice(-6)}</td>
                  <td>{b.scanne ? heure(b.scanne) : ''}</td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function VenteALaPorte({
  evenement,
  cle,
  portier,
  liste,
  enLigne,
  apres,
}: {
  evenement: string;
  cle: string;
  portier: string;
  liste: PorteGardee['liste'];
  enLigne: boolean;
  apres: () => void;
}) {
  const types = liste?.types ?? [];
  const [type, setType] = useState('');
  const [quantite, setQuantite] = useState(1);
  const [nom, setNom] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState<{ montant: number; billets: number } | null>(null);
  const [erreur, setErreur] = useState('');
  const choisi = types.find((x) => x.id === type) ?? null;
  const lienAchat = lienDeVente(evenement);

  const vendre = async (): Promise<void> => {
    if (!choisi || envoi) return;
    setEnvoi(true);
    setErreur('');
    try {
      const r = await vendreALaPorte({ evenement, cle, type: choisi.id, quantite, nom, portier });
      setRecu(r);
      setNom('');
      setQuantite(1);
      apres();
    } catch (x) {
      setErreur(x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);
    }
    setEnvoi(false);
  };

  return (
    <section className="bil-porte-vente">
      {!liste?.vente_porte ? (
        <p className="bil-note">{t.bil.porteVenteFermee}</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void vendre();
          }}
        >
          <fieldset className="bil-cases">
            <legend>{t.bil.porteVenteType}</legend>
            {types.map((x) => (
              <label key={x.id}>
                <input type="radio" name="type" value={x.id} disabled={x.restant <= 0} checked={type === x.id} onChange={() => setType(x.id)} />
                {x.nom} · {x.prix === 0 ? t.bil.gratuit : argent(x.prix)}
                {x.restant <= 0 ? ` · ${t.bil.complet}` : x.restant <= 20 ? ` · ${t.bil.restant(x.restant)}` : ''}
              </label>
            ))}
          </fieldset>
          <label className="bil-champ">
            <span>{t.bil.porteVenteQuantite}</span>
            <select value={quantite} onChange={(e) => setQuantite(Number(e.target.value))}>
              {Array.from({ length: Math.max(1, Math.min(10, choisi?.restant ?? 10)) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="bil-champ">
            <span>{t.bil.porteVenteNom}</span>
            <input maxLength={120} value={nom} onChange={(e) => setNom(e.target.value)} />
          </label>
          {choisi && <p className="bil-total">{t.bil.porteVenteAEncaisser(argent(choisi.prix * quantite))}</p>}
          <button type="submit" className="bil-bouton" disabled={!choisi || envoi || !enLigne}>
            {t.bil.porteVenteValider}
          </button>
          {!enLigne && <p className="bil-note">{t.bil.porteVenteReseau}</p>}
          {recu && (
            <p className="bil-ok" role="status">
              {t.bil.porteVenteFaite(recu.billets, argent(recu.montant))}
            </p>
          )}
          {erreur && (
            <p className="bil-alerte" role="alert">
              {erreur}
            </p>
          )}
          <p className="bil-note">{t.bil.porteVenteNote}</p>
        </form>
      )}
      <h2>{t.bil.porteVenteEnLigne}</h2>
      <p className="bil-note">{t.bil.porteVenteEnLigneNote}</p>
      <div className="bil-qr-cadre bil-qr-petit">
        <CodeQR texte={lienAchat} />
      </div>
    </section>
  );
}
